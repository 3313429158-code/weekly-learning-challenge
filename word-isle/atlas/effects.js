'use strict'
// Short, non-musical UI effects. Speech has its own native output.
const motionOK=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
let fxOut
const fxLevel=()=>state.fxLevel??55
function soundReady(){
  if(!state.sound)return
  try{
    if(!audioCtx||audioCtx.state==='closed'){
      audioCtx=new(window.AudioContext||window.webkitAudioContext)()
      fxOut=audioCtx.createGain()
      fxOut.connect(audioCtx.destination)
    }
    if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
    fxOut.gain.value=fxLevel()/100
    return audioCtx
  }catch{}
}
function sfx(name){
  const a=soundReady()
  if(!a||!fxOut)return
  const tone=(start,end,ms,amp,delay=0,wave='sine')=>{
    const osc=a.createOscillator(),g=a.createGain(),t=a.currentTime+delay/1000,d=ms/1000
    osc.type=wave
    osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+d*.8)
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.006)
    g.gain.exponentialRampToValueAtTime(.0001,t+d)
    osc.connect(g);g.connect(fxOut);osc.start(t);osc.stop(t+d+.01)
  }
  const rustle=(len,freq,amp,lag=0)=>{
    const b=a.createBuffer(1,Math.floor(a.sampleRate*len),a.sampleRate),z=b.getChannelData(0)
    for(let i=0;i<z.length;i++)z[i]=(Math.random()*2-1)*(1-i/z.length)**2*amp
    const src=a.createBufferSource(),f=a.createBiquadFilter()
    src.buffer=b;f.type='bandpass';f.frequency.value=freq;src.connect(f);f.connect(fxOut)
    src.start(a.currentTime+lag/1000)
  }
  if(name==='tick'){tone(520,290,70,.11);rustle(.042,1600,.14)}
  if(name==='page'){rustle(.17,2500,.13);tone(330,610,90,.064)}
  if(name==='rail'){tone(220,90,82,.21,0,'triangle');rustle(.09,920,.2);rustle(.085,1600,.18,83)}
  if(name==='water'){rustle(.29,2600,.15);tone(390,1180,160,.14);tone(640,1510,130,.09,112)}
  if(name==='drop'){tone(360,920,130,.14);tone(710,1520,100,.072,58)}
  if(name==='no'){tone(255,112,245,.19,0,'triangle');tone(163,91,164,.12,90,'triangle')}
  if(name==='yes'||name==='win'){
    tone(830,1320,125,.17);tone(1490,1490,315,.108,65);tone(2990,2980,155,.034,67)
  }
  if(name==='win'){
    rustle(.48,4200,.15,60)
    for(let j=0;j<8;j++)tone(1250+Math.random()*1000,1650+Math.random()*1350,275,.048,100+48*j)
    tone(170,66,285,.14,0,'triangle')
  }
}
function fxSlider(n){
  state.fxLevel=+n
  state.sound=+n>0
  setFxUI()
}
function setFxUI(){
  if(fxOut)fxOut.gain.value=state.sound?fxLevel()/100:0
  save();drawHeader()
  for(let b of box.querySelectorAll('.fx-mute')){
    b.innerHTML=icon(state.sound?'sound':'mute',20)
    b.setAttribute('aria-pressed',String(state.sound))
  }
  const vol=$('#fx-volume')
  if(vol)vol.value=state.sound?fxLevel():0
}
function fxButton(){return '<button type="button" class="fx-mute" aria-label="游戏音效" aria-pressed="'+state.sound+'" onclick="toggleSound()">'+icon(state.sound?'sound':'mute',20)+'</button>'}
function ping(ok=true){sfx(ok?'yes':'no')}
function glitter(el,win=false,blue=false){
  if(!motionOK()||!box.open||!el||!el.animate)return
  const r=el.getBoundingClientRect(),b=box.getBoundingClientRect()
  let x=r.left+r.width/2-b.left+box.scrollLeft,y=r.top+r.height/2-b.top+box.scrollTop
  const layer=document.createElement('span');layer.className='fx-layer'
  layer.style.height=box.scrollHeight+'px';box.append(layer)
  const colors=blue?['#adfbff','#5bc8ff','#fbfeff']:['#ffbc32','#f57179','#ffeb64','#7cebc4','#ae8cff']
  for(let i=0;i<(win?42:12);i++){
    let s=document.createElement('i'),theta=Math.random()*Math.PI*2
    let dx=win?(Math.random()-.5)*b.width*1.1:Math.cos(theta)*(34+Math.random()*50)
    let vy=win?75+Math.random()*190:18+Math.random()*56
    let duration=win?900+Math.random()*430:410+Math.random()*210
    s.style.cssText='left:'+x+'px;top:'+y+'px;background:'+colors[i%colors.length]
    if(i%3===0)s.className='spark'
    layer.append(s)
    let frames=Array.from({length:15},(_,k)=>{
      let p=k/14,dy=win?-vy*3*p+(vy*3+175)*p*p:-vy*3*p+vy*3.8*p*p
      return {transform:'translate('+dx*p+'px,'+dy+'px) rotate('+Math.round(p*(i%2?360:-300))+'deg) scale('+(1.1-p*.65)+')',opacity:Math.min(1,(1-p)*3)}
    })
    s.animate(frames,{duration,fill:'forwards'})
  }
  setTimeout(()=>layer.remove(),1450)
}
function celebrate(){
  sfx('win')
  const el=box.querySelector('.prize, .result>.sprite, .center.stack>.sprite')
  if(el){el.classList.add('glory');glitter(el,true)}
}
document.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')&&state.sound&&(!audioCtx||audioCtx.state==='suspended'))soundReady()
},{passive:true})
