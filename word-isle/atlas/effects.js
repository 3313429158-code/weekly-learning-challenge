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
    audioMix()
    return audioCtx
  }catch{}
}
function sfx(name){
  const a=soundReady()
  if(!a||!fxOut||!fxLevel())return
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
  if(name==='stamp'){rustle(.11,860,.19);tone(166,49,139,.21,8,'triangle');tone(1460,1600,199,.063,128)}
  if(name==='tick'){tone(515,320,63,.085);rustle(.037,1280,.09)}
  if(name==='flip'){rustle(.095,1450,.16);tone(265,460,74,.081,24)}
  if(name==='match'){tone(525,1090,104,.13);tone(1370,1360,212,.078,68)}
  if(name==='strike'){rustle(.15,1140,.22);tone(270,86,135,.16,43,'triangle');tone(930,1250,151,.065,77)}
  if(name==='key'){rustle(.047,1540,.18);tone(1570,1150,75,.063);tone(685,830,158,.11,53)}
  if(name==='heart'){tone(415,880,112,.12);tone(1070,1230,134,.08,81)}
  if(name==='undo'){tone(345,210,61,.085)}
  if(name==='purr'||name==='level'){
    for(let j=0;j<10;j++)tone(135+27*Math.sin(j*.4),90,63,.075+Math.sin(j*.32)*.05,310+39*j,'triangle')
    rustle(.14,840,.2,298)
    if(name==='level'){tone(680,1500,250,.14,545);tone(1770,1785,290,.054,670)}
  }
  if(name==='page'){rustle(.17,2500,.13);tone(330,610,90,.064)}
  if(name==='rail'){tone(220,90,82,.21,0,'triangle');rustle(.09,920,.2);rustle(.085,1600,.18,83)}
  if(name==='water'){rustle(.29,2600,.15);tone(390,1180,160,.14);tone(640,1510,130,.09,112)}
  if(name==='drop'){tone(360,920,130,.14);tone(710,1520,100,.072,58)}
  if(name==='no'){tone(322,167,159,.105,0,'triangle');rustle(.069,540,.09,25)}
  if(name==='yes'||name==='win'){
    tone(670,1010,121,.13);tone(1290,1280,242,.081,56);tone(2140,2120,124,.015,62)
  }
  if(name==='win'){
    rustle(.43,2300,.10,60)
    for(let j=0;j<6;j++)tone(990+Math.random()*470,1450+Math.random()*490,245,.032,100+52*j)
    tone(170,66,285,.14,0,'triangle')
  }
}
function fxSlider(n){
  state.fxLevel=+n
  state.sound=+n>0
  setFxUI()
}
function setFxUI(){
  audioMix()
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
  const layer=document.createElement('span');layer.className='fx-layer';layer.setAttribute('aria-hidden','true')
  layer.style.height=(box.scrollHeight-1)+'px';box.append(layer)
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

// Keep speech in front of game sounds. A late end event must never stop a newer reading.
let readingButton, speechTimeout, continuous13=null
function audioMix(){
  if(!fxOut)return
  const v=state.sound?fxLevel()/100*(voice?.text?.length ? .12 : 1):0
  if(fxOut.gain.setTargetAtTime)fxOut.gain.setTargetAtTime(v,audioCtx.currentTime,.012)
  else fxOut.gain.value=v
}
function finishReading(u){
  if(u!==voice)return
  clearTimeout(speechTimeout)
  readingButton?.classList.remove('reading')
  readingButton?.setAttribute('aria-pressed','false')
  readingButton=null
  voice=null
  audioMix()
}
function stopVoice(){
  if(continuous13)continuous13()
  const old=voice
  if(!old)return
  finishReading(old)
  window.speechSynthesis?.cancel()
}
function speak(id,control=null,line=false,onFailure=null,onRead=null,customRate=null,customLine=null){
  if(control&&readingButton===control&&voice){stopVoice();return}
  if(!onRead)stopVoice()
  const synth=window.speechSynthesis
  function fallback(){
    if(onFailure)return onFailure()
    msg('英语朗读暂不可用，可以用系统浏览器再试')
  }
  if(!synth||!window.SpeechSynthesisUtterance)return fallback()
  const w=words[id]
  const target=w.en==='resume'&&w.cn.includes('简历')?'résumé':w.en
  const u=voice=new window.SpeechSynthesisUtterance(customLine??(line?w.s.replace('_',target):target))
  u.lang=state.accent?'en-US':'en-GB';u.rate=customRate??(line ? .9 : .84)
  const gb=synth.getVoices?.().find(v=>v.lang.toLowerCase().replace('_','-')===u.lang.toLowerCase())
  if(gb)u.voice=gb
  readingButton=control
  control?.classList.add('reading')
  control?.setAttribute('aria-pressed','true')
  audioMix()
  u.onend=()=>{if(u!==voice)return;finishReading(u);onRead?.()}
  u.onerror=e=>{
    if(u!==voice)return
    finishReading(u)
    if(onRead&&continuous13)continuous13()
    if(!['canceled','interrupted'].includes(e.error))fallback()
  }
  speechTimeout=setTimeout(()=>{if(voice===u){stopVoice();fallback()}},line?28000:10000)
  try{synth.speak(u)}catch{finishReading(u);fallback()}
}
function exampleButton(w){
  return `<button type="button" class="hear-example" aria-pressed="false" aria-label="朗读例句" title="朗读例句，再点停止" onclick="speak(${w.id},this,true)">${icon('sound',17)}<span>听例句</span></button>`
}
function animateNode(el,frames,ms,curve='ease-out'){
  if(motionOK()&&el?.animate)return el.animate(frames,{duration:ms,easing:curve})
}
// A small arc from the actual source to the actual hit target, even if the dialog scrolls.
function arcTo(zone,from,to,kind,content,ms,lift=0){
  if(!motionOK()||!zone?.animate||!from||!to)return
  const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),rect=zone.getBoundingClientRect()
  const x=a.left+a.width/2,y=a.top+a.height/2
  const dx=b.left+b.width/2-x,dy=b.top+b.height/2-y
  const obj=document.createElement('i')
  obj.className='flight '+kind;obj.innerHTML=content;obj.setAttribute('aria-hidden','true')
  obj.style.left=(x-rect.left-zone.clientLeft+zone.scrollLeft)+'px'
  obj.style.top=(y-rect.top-zone.clientTop+zone.scrollTop)+'px'
  zone.append(obj)
  const frames=Array.from({length:17},(_,k)=>{
    let t=k/16,h=Math.sin(t*Math.PI)
    return {transform:'translate(-50%,-50%) translate('+dx*t+'px,'+(dy*t-h*lift)+'px) rotate('+(kind==='treat'?270*t:20*h)+'deg) scale('+(.72+h*.52)+')',opacity:Math.min(t*10,1,(1-t)*9)}
  })
  obj.animate(frames,{duration:ms,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>obj.remove()
}
function matched(a,b){
  const grid=box.querySelector('.tiles')
  arcTo(grid,a,b,'match-glow',icon('star',19),280,16)
  animateNode($('#feedback'),[{transform:'translateY(5px)',opacity:.4},{transform:'none',opacity:1}],180)
}
function stageLanding(old){
  const pet=world.querySelector('.pet'),stages=world.querySelectorAll('.stage')
  if(!motionOK()||!pet?.animate||!stages[old]||old===current())return
  const a=stages[old].getBoundingClientRect(),b=stages[current()].getBoundingClientRect()
  const dx=a.x-b.x,dy=a.y-b.y
  pet.animate(Array.from({length:25},(_,j)=>{
    const t=j/24
    return {transform:'translate('+dx*(1-t)+'px,'+(dy*(1-t)-Math.min(58,b.height*.64)*Math.sin(Math.PI*t))+'px) rotate('+(7*Math.sin(2*t*Math.PI))+'deg)'}
  }),{duration:540,easing:'ease-in-out'})
}
function feedAnimation(levelUp){
  const area=box.querySelector('.petScene'),cat=box.querySelector('.petCat')
  arcTo(area,area?.querySelector?.('.fish-start'),cat,'treat',icon('fish',36),405,36)
  if(motionOK())cat?.animate?.([{transform:'none'},{transform:'translateY(-17px) rotate(-5deg)',offset:.56},{transform:'scale(1.08,.9)',offset:.78},{transform:'none'}],{duration:570,easing:'ease-in-out'})
  sfx(levelUp?'level':'purr')
}
