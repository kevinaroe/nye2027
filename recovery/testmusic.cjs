const fs=require('fs'),vm=require('vm'),assert=require('assert')
let html=fs.readFileSync('dist/index.html','utf8'),js=fs.readFileSync('dist/sound.js','utf8')
let goal=Date.UTC(2027,0,1,5),now=goal-3600000,nodes={},plays=0
let el=id=>nodes[id]??={style:{},classList:{remove(){},add(){}},setAttribute(){},children:Array.from({length:5},()=>({dataset:{},getContext:()=>({clearRect(){},drawImage(){}})}))}
let song=el('music')
Object.assign(song,{play(){plays++;this.paused=false;return Promise.resolve()},pause(){this.paused=true},readyState:4})
const ctx={Date:class extends Date {static now(){return now}},document:{getElementById:el,body:el('body'),querySelector:el},clearTimeout(){},setTimeout(){},moveBall(){},animating:false,location:{search:''}}
vm.createContext(ctx)
vm.runInContext(js+'\n'+html.slice(html.indexOf('const $=id'),html.indexOf('const tiles='))+'function updatePair(){};'+html.slice(html.indexOf('let minute='),html.indexOf("$('watch').onclick"))+"setSound(true);tick()",ctx)
function tick(t){now=t;ctx.tick()}
vm.runInContext('playMusic(true);playMusic(true)',ctx);song.currentTime=5;song.ontimeupdate?.();assert(!song.paused);assert.equal(plays,1);el('stopSong').onclick()
assert(song.paused&&el('sound').textContent==='Sound on')
vm.runInContext('demo=Date.now()+10000',ctx)
let t=now+10000
tick(t);assert(!song.paused)
for(let n=1;n<149;n++){tick(t+n*1000);assert(!song.paused)}
song.onended();tick(t+149000);assert(song.paused)
tick(goal-1000);assert(song.paused)
tick(goal);assert(!song.paused)
for(let n=1;n<=148;n++){tick(goal+n*1000);assert(!song.paused)}
assert.equal(plays,3)
console.log('Passed: stop sample, preview through 148s, return to countdown, live zero and 148s uninterrupted')
tick(goal-100);tick(goal);assert.equal(plays,3);assert(!song.paused)
song.onended();tick(goal+150000);assert.equal(plays,3)
console.log("No duplicate playback after repeated triggers or clock correction")
