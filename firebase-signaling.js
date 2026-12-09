/* ShareWeb Stage 2: Firebase anonymous auth + room signaling for WebRTC.
   Actual file bytes travel over RTCDataChannel, not Firebase. */
(() => {
  'use strict';
  const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let app=null, auth=null, db=null, user=null, activeRoomRef=null, activeRoomCode='', answerListener=null;
  let celebrationListener=null;
  const seenCelebrations=new Set();
  const $ = id => document.getElementById(id);
  const say = (message, kind='info') => {
    if ($('sw-cloud-message')) $('sw-cloud-message').textContent=message;
    if (typeof showToast==='function') showToast(message,kind);
  };
  const status = (message,good=false) => {
    if (!$('sw-cloud-status')) return;
    $('sw-cloud-status').textContent=message;
    $('sw-cloud-status').className='text-[10px] rounded-full px-2 py-1 '+(good?'bg-emerald-500/15 text-emerald-300':'bg-slate-800 text-slate-300');
  };
  const makeCode = () => {
    const bytes=new Uint8Array(10); crypto.getRandomValues(bytes);
    return Array.from(bytes,b=>ALPHABET[b%ALPHABET.length]).join('');
  };
  const normalize = value => String(value||'').toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g,'').slice(0,10);
  const configReady = () => {
    const c=window.SHAREWEB_FIREBASE_CONFIG;
    return !!(c && c.apiKey && !c.apiKey.startsWith('PASTE_') && c.appId && !c.appId.startsWith('PASTE_') && c.databaseURL && !c.databaseURL.startsWith('PASTE_'));
  };
  async function ensureFirebase() {
    if (!window.firebase) throw new Error('Firebase SDK belum termuat. Periksa koneksi internet.');
    if (!configReady()) throw new Error('Isi firebase-config.js dengan API key, App ID, dan URL Realtime Database.');
    if (!app) {
      app=firebase.apps.length?firebase.app():firebase.initializeApp(window.SHAREWEB_FIREBASE_CONFIG);
      auth=firebase.auth(); db=firebase.database();
    }
    if (!auth.currentUser) await auth.signInAnonymously();
    user=auth.currentUser;
  }
  function bindCelebrations(ref) {
    if (activeRoomRef && celebrationListener) activeRoomRef.child('celebrations').off('child_added', celebrationListener);
    activeRoomRef=ref;
    celebrationListener=snap=>{
      const event=snap.val();
      if(!event || seenCelebrations.has(snap.key)) return;
      seenCelebrations.add(snap.key);
      // Perangkat penerima sudah menampilkan efek lokal; jangan tampilkan dua kali.
      if(user && event.from === user.uid) return;
      if(seenCelebrations.size>120) seenCelebrations.clear();
      const age=Date.now()-Number(event.createdAt||0);
      if(age<0 || age>20000) return; // Abaikan event lama saat perangkat baru bergabung.
      window.dispatchEvent(new CustomEvent('shareweb:celebration',{detail:event}));
    };
    ref.child('celebrations').on('child_added',celebrationListener);
  }
  async function publishCelebration(payload) {
    if(!activeRoomRef || !user) throw new Error('Ruang Firebase belum aktif.');
    const id='evt_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9);
    await activeRoomRef.child('celebrations').child(id).set({
      name:String(payload.name||'File diterima').slice(0,180),
      category:['image','video','audio','doc','other'].includes(payload.category)?payload.category:'other',
      status:payload.status==='error'?'error':'success',
      size:Number(payload.size)||0,
      from:user.uid,
      createdAt:firebase.database.ServerValue.TIMESTAMP
    });
    return id;
  }
  function resetPeer() {
    if(state.dataChannel){try{state.dataChannel.close();}catch(_){} state.dataChannel=null;}
    if(state.pc){try{state.pc.close();}catch(_){} state.pc=null;}
  }
  async function createRoom() {
    try {
      await ensureFirebase(); resetPeer(); initWebRTCPeer();
      const channel=state.pc.createDataChannel('shareweb-fast',{ordered:true});
      setupWebRTCDataChannel(channel); state.activePeerName='Perangkat Penerima';
      const code=makeCode(), ref=db.ref('rooms/'+code);
      activeRoomCode=code; bindCelebrations(ref);
      await ref.child('hostUid').set(user.uid);
      await ref.child('hostName').set(state.localDevice.name);
      await ref.child('createdAt').set(firebase.database.ServerValue.TIMESTAMP);
      await ref.child('status').set('waiting');
      const offer=await state.pc.createOffer();
      await state.pc.setLocalDescription(offer);
      await waitForIceComplete(state.pc,15000);
      await ref.child('offer').set({type:state.pc.localDescription.type,sdp:state.pc.localDescription.sdp});
      state.pc.addEventListener('connectionstatechange',()=>{ if(state.pc?.connectionState==='connected') ref.child('status').set('connected').catch(()=>{}); });
      if(answerListener) ref.child('answer').off('value',answerListener);
      answerListener=async snap=>{
        const answer=snap.val();
        if(!answer?.sdp || !state.pc || state.pc.signalingState!=='have-local-offer') return;
        try{await state.pc.setRemoteDescription(new RTCSessionDescription(answer));}
        catch(e){console.error(e);say('Jawaban koneksi tidak dapat diproses: '+e.message,'error');}
      };
      ref.child('answer').on('value',answerListener);
      ref.on('value',snap=>{
        const room=snap.val();
        if(room?.guestName){state.activePeerName=room.guestName;$('sw-room-help').textContent='Perangkat ditemukan: '+room.guestName+'. Menunggu koneksi P2P…';}
      });
      $('sw-room-code').textContent=code;
      $('sw-room-result').classList.remove('hidden');
      $('sw-copy-room').disabled=false;
      status('Menunggu penerima',true);
      say('Kode dibuat. Masukkan kode ini di perangkat penerima.','success');
    } catch(e){console.error(e);say(e.message||'Gagal membuat ruang.','error');}
  }
  async function joinRoom() {
    const code=normalize($('sw-join-code')?.value);
    if(code.length!==10){say('Kode harus terdiri dari 10 karakter.','warning');return;}
    try {
      await ensureFirebase();
      const ref=db.ref('rooms/'+code);
      // Klaim guestUid terlebih dahulu; rules mengizinkan klaim hanya pada ruang yang host-nya sudah ada.
      // Atomic set: database rules hanya menerima klaim pertama; klaim kedua ditolak.
      await ref.child('guestUid').set(user.uid);
      const host=(await ref.child('hostUid').once('value')).val();
      if(!host) throw new Error('Kode tidak ditemukan. Periksa kode pengirim.');
      activeRoomCode=code; bindCelebrations(ref);
      await ref.child('guestName').set(state.localDevice.name);
      await ref.child('status').set('connecting');
      const snap=await ref.once('value'), room=snap.val()||{};
      if(!room.offer?.sdp) throw new Error('Penawaran belum tersedia. Minta pengirim membuat kode baru.');
      state.activePeerName=room.hostName||'Perangkat Pengirim';
      resetPeer(); initWebRTCPeer();
      await state.pc.setRemoteDescription(new RTCSessionDescription(room.offer));
      const answer=await state.pc.createAnswer();
      await state.pc.setLocalDescription(answer);
      await waitForIceComplete(state.pc,15000);
      await ref.child('answer').set({type:state.pc.localDescription.type,sdp:state.pc.localDescription.sdp});
      state.pc.addEventListener('connectionstatechange',()=>{
        if(state.pc?.connectionState==='connected'){
          ref.child('status').set('connected').catch(()=>{});
          status('Terhubung',true);
        }
      });
      status('Menghubungkan…',true);
      say('Jawaban terkirim. Menyelesaikan koneksi langsung…','success');
    } catch(e){console.error(e);say(e.message||'Gagal bergabung ke ruang.','error');}
  }
  async function copyCode() {
    const code=activeRoomCode||$('sw-room-code')?.textContent||'';
    if(!code)return;
    if(typeof copyRawString==='function') await copyRawString(code,'Kode sambungan');
    else if(navigator.clipboard) await navigator.clipboard.writeText(code);
  }
  window.ShareWebFirebase={publishCelebration};
  document.addEventListener('DOMContentLoaded',()=>{
    $('sw-create-room')?.addEventListener('click',createRoom);
    $('sw-join-room')?.addEventListener('click',joinRoom);
    $('sw-copy-room')?.addEventListener('click',copyCode);
    $('sw-join-code')?.addEventListener('input',e=>e.target.value=normalize(e.target.value));
    if(!configReady()){status('Konfigurasi belum diisi');say('Isi firebase-config.js dengan konfigurasi aplikasi web dan URL Realtime Database.');return;}
    ensureFirebase().then(()=>{status('Firebase siap',true);say('Firebase siap. Buat kode sambungan atau gabung menggunakan kode perangkat lain.');})
      .catch(e=>{status('Belum terhubung');say(e.message,'warning');});
  });
})();
