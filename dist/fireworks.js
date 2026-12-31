let launch=0,group=0,started=false
function finale(t,left){
 if(!party||left< -65){bursts.length=0;started=false;return}
 if(!started){launch=t;started=true;group=0}
 let age=-left,closing=age>55,peak=age<7||closing,fast=peak?460:980
 const tones=['255,185,73','255,92,95','120,183,255','255,213,130','214,132,255','255,202,102']
 if(t>=launch&&age<60){
 let count=closing?3:group===0?3:peak?2:1
 for(let j=0;j<count;j++){
 let x=(j+rand()*.65+.18)/count,y=.12+rand()*.36
 if(group===0){x=[.19,.8,.5][j];y=[.29,.27,.13][j]}
 let gold=group%4===0||closing
 let dots=Array.from({length:gold?128:85},(_,i)=>{
 let angle=i*2.399963,vel=(.12+.23*rand())*(gold?1.2:1)
 return [Math.cos(angle)*vel,Math.sin(angle)*vel,1.15+rand()*(gold?2:1.1),rand()*30]})
 shoot(j*.145,group===0&&j<2,1/Math.sqrt(count))
 bursts.push({x,y,dots,gold,t:t+j*145-(group===0&&j<2?850:0),color:tones[gold?0:Math.floor(rand()*6)]})
 }
 launch=t+fast;group++
 }
 g.save();g.globalCompositeOperation='lighter';g.lineCap='round'
 bursts=bursts.filter(o=>t-o.t<4100)
 for(let o of bursts){
 let u=(t-o.t)/1000-.85,X=o.x*w,Y=o.y*h,col='rgba('+o.color+','
 if(u<-.85)continue
 if(u<0){
 let p=-u/.85,x=X+p*h*.058,y=Y+p**1.6*(h-Y)
 glow(x,y,h*.017,'#ffd793');g.strokeStyle='#ffecc7';g.lineWidth=2
 g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y+12+p*34);g.stroke()
 for(let j=0;j<24;j++){g.fillStyle=col+(1-j/24)*rand()+')';g.fillRect(x+j*.47+rand()*3,y+j*(2+p*4),1.7,2)}continue
 }
 if(u<.32){g.globalAlpha=1-u/.32;glow(X,Y,h*.22,col+'.65)');glow(X,Y,h*.068,'#fffbea');g.globalAlpha=1}
 let drag=v=>1-Math.exp(-2.25*v),a=drag(u),v=Math.max(0,u-.13),b=drag(v)
 g.lineWidth=Math.max(1,h/750)
 for(let [dx,dy,life,seed] of o.dots){
 if(u>life)continue
 let alpha=(1-u/life)**1.12*(.79+.21*Math.cos(seed+u*28))
 let x=X+h*(dx*a+.009*u),y=Y+h*(dy*a+.052*u*u)
 g.strokeStyle=col+alpha+')';g.beginPath();g.moveTo(X+h*(dx*b+.009*v),Y+h*(dy*b+.052*v*v));g.lineTo(x,y);g.stroke()
 g.fillStyle='rgba(255,246,207,'+alpha+')';g.fillRect(x-1,y-1,2.5,2.5)
 if(o.gold&&u>.32){g.fillStyle=col+alpha*.65+')';for(let j=1;j<=4;j++){let k=Math.max(0,u-j*.065),f=drag(k);g.fillRect(X+h*(dx*f+.009*k)+Math.sin(seed*j)*2,Y+h*(dy*f+.052*k*k),1.6,1.6)}}
 }
 }
 g.restore()
}
