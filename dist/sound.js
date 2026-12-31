// Generate short mono samples once on a remote press. The visual launch clock also cues audio.
const soundButton=document.getElementById('sound')
let ac,bus,hiss,booms=[],enabled=false,voices=new Set()
function makeEffect(launching){
 const rate=24000,b=ac.createBuffer(1,Math.floor(rate*(launching?.85:2.1)),rate)
 const out=b.getChannelData(0),noise=()=>Math.random()*2-1
 let low=0,mid=0
 for(let i=0;i<out.length;i++){
  const t=i/rate,n=noise()
  low+=.039*(n-low);mid+=.24*(n-mid)
  if(launching){
   const env=Math.sin(Math.PI*t/.85)
   out[i]=env*(.3*(n-mid)+.17*Math.sin(6.283*(780*t+560*t*t)))
  }else{
   const thud=Math.sin(6.283*(55*t+4.8*(1-Math.exp(-20*t))))
   out[i]=Math.min(1,t*550)*(.44*thud*Math.exp(-10*t)+1.32*low*Math.exp(-2.95*t)+.63*mid*Math.exp(-12*t)+.42*n*Math.exp(-68*t))
  }
 }
 if(!launching){
  for(let k=0;k<28;k++){
   let i=Math.round(rate*(.12+Math.random()**2*.98)),gain=.05+.19*Math.random()
   for(let j=0;j<700;j++)out[i+j]+=gain*noise()*Math.exp(-j/100)
  }
  for(let lag of [3211,6219,8861])for(let i=lag;i<out.length;i++)out[i]+=.19*out[i-lag]
 }
 for(let i=0;i<out.length;i++)out[i]=Math.tanh(out[i])
 return b
}
function stopFX(){
 for(let v of voices){try{v.stop()}catch{}}
 voices.clear()
}
function shoot(wait,instant,level=1){
 if(!enabled||!ac||ac.state!=='running')return
 let start=ac.currentTime+wait
 function sample(buffer,at,gain,rate){
  const src=ac.createBufferSource(),vol=ac.createGain()
  src.buffer=buffer;src.playbackRate.value=rate;vol.gain.value=gain*level
  src.connect(vol);vol.connect(bus);voices.add(src)
  src.onended=()=>{voices.delete(src);src.disconnect();vol.disconnect()}
  src.start(at)
 }
 if(!instant)sample(hiss,start,.14,1)
 sample(booms[Math.floor(Math.random()*booms.length)],start+(instant?0:.85),.76,.88+Math.random()*.22)
}
// Arm audio on a user gesture, but never audition the soundtrack.
// Decode the complete MP3 once into the SAME AudioContext as the fireworks.
// A single AudioBufferSourceNode then starts once per finale, without seeking,
// streaming/range requests, or HTMLMediaElement playback competing with FX.
const song=document.getElementById('music')
const stopSong=document.getElementById('stopSong')
let mode='',attempt=0,decodedMusic,musicLoad,musicVoice,musicStartedAt=0,musicStarts=0,musicEnds=0,lastAudioError=''
function audioStatus(){
 return {enabled,mode,starts:musicStarts,ends:musicEnds,position:musicVoice?Math.min(decodedMusic.duration,Math.max(0,ac.currentTime-musicStartedAt)):0,duration:decodedMusic?.duration||0,context:ac?.state||'not armed',error:lastAudioError}
}
function showAudioStatus(){
 const node=document.getElementById('audioDebug')
 if(node)node.textContent=JSON.stringify(audioStatus())
}
function stopMusic(){
 attempt++;mode='';stopSong.hidden=true
 const voice=musicVoice;musicVoice=null
 if(voice){voice.onended=null;try{voice.stop()}catch{}try{voice.disconnect()}catch{}}
 showAudioStatus()
}
function setSound(on){
 enabled=on;soundButton.textContent=on?'Sound on':'Enable sound'
 soundButton.setAttribute('aria-pressed',String(on))
 if(!on){stopFX();stopMusic()}
 showAudioStatus()
}
function audioFailure(error){
 lastAudioError=String(error?.message||error||'Audio unavailable')
 setSound(false);soundButton.textContent='Retry sound'
 document.body.classList.add('retry')
 showAudioStatus()
}
function prepareMusic(){
 if(decodedMusic)return Promise.resolve(decodedMusic)
 if(!musicLoad){
  musicLoad=fetch(song.getAttribute('src'),{cache:'force-cache'}).then(response=>{
   if(!response.ok)throw Error('Music download failed: '+response.status)
   return response.arrayBuffer()
  }).then(bytes=>new Promise((resolve,reject)=>ac.decodeAudioData(bytes,resolve,reject))).then(buffer=>{
   decodedMusic=buffer;showAudioStatus();return buffer
  }).catch(error=>{musicLoad=null;throw error})
 }
 return musicLoad
}
async function playMusic(){
 // The cue is claimed synchronously, before any async preparation. Repeated
 // ticks or visibility changes cannot start another source or reset its time.
 if(!enabled||mode==='full')return
 const token=++attempt;mode='full';stopSong.hidden=false;showAudioStatus()
 try{
  const buffer=await prepareMusic()
  if(token!==attempt||!enabled||mode!=='full')return
  if(ac.state!=='running')await ac.resume()
  if(token!==attempt||!enabled||mode!=='full')return
  const voice=ac.createBufferSource();voice.buffer=buffer
  voice.connect(ac.destination)
  musicVoice=voice;musicStartedAt=ac.currentTime
  voice.onended=()=>{
   if(musicVoice!==voice)return
   musicVoice=null;mode='';musicEnds++;stopSong.hidden=true
   voice.disconnect();showAudioStatus()
   if(demo&&party)tick()
  }
  voice.start();musicStarts++;showAudioStatus()
 }catch(error){if(token===attempt)audioFailure(error)}
}
stopSong.onclick=stopMusic
soundButton.onclick=async()=>{
 if(enabled){setSound(false);return}
 lastAudioError='';document.body.classList.remove('retry')
 setSound(true);soundButton.textContent='Loading sound…'
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   bus=ac.createGain();bus.gain.value=.18;bus.connect(ac.destination)
   hiss=makeEffect(true);booms=[makeEffect(false),makeEffect(false),makeEffect(false)]
  }
  // resume() must be called synchronously inside the user gesture.
  const resumed=ac.resume()
  const prepared=prepareMusic()
  await Promise.all([resumed,prepared])
  if(!enabled)return
  soundButton.textContent='Sound on';showAudioStatus()
  // Enabling sound during an already-running countdown finale may claim it;
  // the same cue guard is used by the timer. Enabling sound before zero is silent.
  if(party)cueMusic()
 }catch(error){if(enabled)audioFailure(error)}
}
