const A=Astronomy, observer=new A.Observer(40.758,-73.9855,20)
const field=document.getElementById('stars'),sky=field.getContext('2d')
function skyAt(date){
 const W=1920,H=1080,rad=Math.PI/180
 const rotation=A.Rotation_EQJ_HOR(date,observer)
 const pitch=8*rad,f=960/Math.tan(49*rad)
 function dot(az,alt,mag,color){
  if(alt<2)return
  let a=(az-185)*rad,b=alt*rad,d=Math.cos(a)*Math.cos(b),z=Math.cos(pitch)*d+Math.sin(pitch)*Math.sin(b)
  if(z<=0)return
  let x=W/2+f*Math.sin(a)*Math.cos(b)/z,y=H*.62-f*(Math.cos(pitch)*Math.sin(b)-Math.sin(pitch)*d)/z-f*Math.tan(pitch)
  if(x<0||x>W||y<0||y>H*.605)return
  let power=Math.min(1,Math.max(0,(4.6-mag)/4))*Math.min(1,(alt-2)/14)
  if(power<.065)return
  sky.fillStyle=color;sky.globalAlpha=power*.94
  sky.beginPath();sky.arc(x,y,.64+1.35*power,0,Math.PI*2);sky.fill()
  if(power>.48){let light=sky.createRadialGradient(x,y,0,x,y,11*power);light.addColorStop(0,color);light.addColorStop(1,'transparent');sky.fillStyle=light;sky.globalAlpha=power*.42;sky.fillRect(x-12,y-12,24,24)}
 }
 for(let [ra,dec,m,ci] of stars){
  let v=A.VectorFromSphere(new A.Spherical(dec,ra*15,1),date)
  let p=A.HorizonFromVector(A.RotateVector(rotation,v),'normal')
  dot(p.lon,p.lat,m,ci>.9?'#ffcf9c':ci<.15?'#c2dcff':'#fff9e5')
 }
 for(let name of ['Mercury','Venus','Mars','Jupiter','Saturn']){
 let e=A.Equator(name,date,observer,true,true),p=A.Horizon(date,observer,e.ra,e.dec,'normal')
 dot(p.azimuth,p.altitude,A.Illumination(name,date).mag,name==='Mars'?'#ffab76':'#fff1cd')
 }
}
field.width=1920;field.height=1080;let stamp=''
function updateSky(){
 let now=Date.now(),preview=demo||now<Date.UTC(2026,11,31,21,38),time=preview?goal:now,key=Math.floor(time/60000)
 if(stamp===key)return
 stamp=key;sky.clearRect(0,0,1920,1080);skyAt(new Date(time))
}
updateSky();setInterval(updateSky,500)
