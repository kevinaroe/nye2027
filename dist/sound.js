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
function setSound(on){
 enabled=on;soundButton.textContent=on?'Sound on':'Enable sound'
 soundButton.setAttribute('aria-pressed',String(on))
 if(!on){stopFX();stopMusic()}
}
const song=document.getElementById('music')
let mode='',attempt=0
function stopMusic(){
 attempt++;mode='';document.getElementById('stopSong').hidden=true
 song.pause()
 if(song.readyState)song.currentTime=0
 document.body.classList.remove('retry')
}
function playMusic(check){
 if(mode===(check?'check':'full')&&!song.paused&&!song.ended)return
 stopMusic()
 const token=attempt
 mode=check?'check':'full';document.getElementById('stopSong').hidden=!check
 function failed(){
  if(token!==attempt)return
  setSound(false)
  soundButton.textContent='Retry sound'
  document.body.classList.add('retry')
 }
 try{
  if(song.error)song.load()
  const started=song.play()
  if(started)started.catch(failed)
 }catch(e){failed()}
}
document.getElementById('stopSong').onclick=()=>{stopMusic();stopFX()}
song.onended=()=>{mode='';document.getElementById('stopSong').hidden=true;if(demo&&party)tick()}
soundButton.onclick=async()=>{
 if(enabled){setSound(false);return}
 setSound(true)
 if(party&&!demo)liveStarted=true
 if(party||!demo)playMusic(!party)
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   bus=ac.createGain();bus.gain.value=.18;bus.connect(ac.destination)
   hiss=makeEffect(true);booms=[makeEffect(false),makeEffect(false),makeEffect(false)]
  }
  await ac.resume()
  if(enabled&&!party&&mode==='check')shoot(0,false,.8)
 }catch{if(enabled)soundButton.textContent='Music only'}
}
