const fs=require('fs'), vm=require('vm'), assert=require('assert/strict')
const html=fs.readFileSync('dist/index.html','utf8'), js=fs.readFileSync('dist/sound.js','utf8')
const goal=Date.UTC(2027,0,1,5)
const flush=()=>new Promise(resolve=>setImmediate(resolve))
function harness({slow=false}={}){
 let now=goal-3600000, audioClock=0, decode, downloads=0, sources=[], nodes={}
 const node=id=>nodes[id]??={style:{},classList:{remove(){},add(){}},setAttribute(){},getAttribute(){return 'nye2027-final.mp3'},children:Array.from({length:5},()=>({dataset:{},getContext:()=>({clearRect(){},drawImage(){}})}))}
 class FakeAudioContext{
  state='suspended';destination={};get currentTime(){return audioClock}
  resume(){this.state='running';return Promise.resolve()}
  createGain(){return {gain:{value:0},connect(){}}}
  createBuffer(channels,frames,rate){return {getChannelData:()=>new Float32Array(frames)}}
  decodeAudioData(bytes,ok){if(slow)decode=()=>ok({duration:148.824});else ok({duration:148.824})}
  createBufferSource(){const voice={started:0,stopped:0,connect(){},disconnect(){},start(){this.started++;sources.push(this)},stop(){this.stopped++}};return voice}
 }
 const ctx={Date:class extends Date{static now(){return now}},document:{getElementById:id=>id==='audioDebug'?null:node(id),body:node('body'),querySelector:node},window:{AudioContext:FakeAudioContext},fetch:async url=>{assert.equal(url,'nye2027-final.mp3');downloads++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}},clearTimeout(){},setTimeout(){},moveBall(){},animating:false,location:{search:''}}
 vm.createContext(ctx)
 vm.runInContext(js+'\n'+html.slice(html.indexOf('const $=id'),html.indexOf('const tiles='))+'function updatePair(){};'+html.slice(html.indexOf('let minute='),html.indexOf("$('watch').onclick"))+'tick()',ctx)
 const get=()=>vm.runInContext('audioStatus()',ctx)
 return {node,get,sources,downloads:()=>downloads,decode:()=>decode(),now:()=>now,
  tick(t){audioClock+=Math.abs(t-now)/1000;now=t;ctx.tick()},
  preview(){vm.runInContext('stopMusic();demo=Date.now()+10000;previewStarted=false;tick()',ctx);return now+10000},
  endPreview(){vm.runInContext('stopMusic();demo=0;previewStarted=false;tick()',ctx)},
  cue(){vm.runInContext('cueMusic();cueMusic();tick()',ctx)}
 }
}
async function main(){
 const h=harness()
 await h.node('sound').onclick()
 assert.equal(h.downloads(),1)
 assert.equal(h.sources.length,0,'arming sound must remain silent')
 for(let n=1;n<=5;n++)h.tick(h.now()+1000)
 assert.equal(h.sources.length,0,'no four-second audition')
 const zero=h.preview()
 h.tick(zero);await flush();assert.equal(h.sources.length,1)
 for(let n=1;n<=148;n++){
  h.tick(zero+n*1000);h.cue();await flush()
  assert.equal(h.sources.length,1,'no retrigger at '+n+'s')
  assert.equal(h.sources[0].stopped,0)
  assert.equal(h.get().starts,1)
  assert.equal(h.get().position,n)
 }
 h.sources[0].onended();h.tick(zero+149000)
 assert.equal(h.get().ends,1);assert.equal(h.sources.length,1)
 assert.equal(h.get().mode,'')
 h.tick(goal-1000);h.tick(goal);await flush()
 assert.equal(h.sources.length,2)
 for(let n=1;n<=148;n++){h.tick(goal+n*1000);h.cue();await flush();assert.equal(h.sources.length,2)}
 h.tick(goal-100);h.tick(goal);await flush();assert.equal(h.sources.length,2,'clock correction must not re-trigger')
 assert.equal(h.downloads(),1,'only one download/decode across both cues')
 h.sources[1].onended();h.tick(goal+150000);assert.equal(h.sources.length,2)
 console.log('Passed: silent arm, preview and midnight each start exactly once; 148 seconds uninterrupted, repeated ticks and clock corrections cannot restart.')
 const slow=harness({slow:true})
 const arming=slow.node('sound').onclick();await flush()
 const t=slow.preview();slow.tick(t);slow.cue();await flush()
 assert.equal(slow.sources.length,0)
 slow.tick(t+4000);slow.cue();slow.decode();await arming;await flush()
 assert.equal(slow.sources.length,1,'pending decode must not create multiple active voices')
 slow.tick(t+5000);slow.cue();await flush();assert.equal(slow.sources.length,1)
 slow.endPreview();assert.equal(slow.sources[0].stopped,1)
 console.log('Passed: delayed decode at +4s, repeated cue, explicit cancel.')
}
main().catch(e=>{console.error(e);process.exitCode=1})
