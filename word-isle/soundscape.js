'use strict'
let shore=null,quietSea=false,seaBusy=false
function duck(value){
 quietSea=value
 if(shore)shore.volume=value?0:.46
 if(shore&&value)shore.pause()
 else if(shore&&state.sea&&shore.paused&&!document.hidden)seaStart()
}
function seaStart(){
 if(!state.sea||document.hidden||quietSea||!window.Audio||seaBusy)return
 if(!shore){shore=new Audio('surf.mp3');shore.loop=true;shore.volume=.46;shore.preload='none'}
 if(!shore.paused)return
 seaBusy=true
 Promise.resolve(shore.play()).catch(err=>{
  if(err.name==='NotAllowedError'||err.name==='AbortError')return
  state.sea=false;save();msg('海浪声暂时无法播放，其他功能仍可用')
 }).finally(()=>{seaBusy=false})
}
function wakeAudio(){
 if(state.sea&&!studioSession?.recording)seaStart()
 if(audioCtx?.state==='suspended'&&state.sound)audioCtx.resume().catch(()=>{})
}
document.addEventListener('pointerdown',wakeAudio,{passive:true})
document.addEventListener('keydown',wakeAudio)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopVoice();shore?.pause()}else seaStart()
})
function sayText(line,slow=false){
 stopVoice()
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return msg('设备暂不支持朗读，请看文字或换系统浏览器')
 try{
 let u=voice=new SpeechSynthesisUtterance(line)
 const accent=state.accent||'en-GB',voices=speechSynthesis.getVoices?.()||[]
 const match=voices.find(v=>v.lang.replace('_','-')===accent&&v.localService)||voices.find(v=>v.lang.replace('_','-')===accent)
 u.lang=accent
 if(match)u.voice=match
 u.rate=(state.pace||.92)*(slow ? .73 : 1)
 u.onend=()=>{if(voice===u){voice=null;duck(false)}}
 u.onerror=e=>{if(voice===u){voice=null;duck(false);if(!['canceled','interrupted'].includes(e.error))msg('设备没有可用的英语语音，请用文字提示或换系统浏览器')}}
 duck(true);speechSynthesis.speak(u)
 }catch{voice=null;duck(false);msg('设备暂时无法朗读，请使用文字提示')}
}
function prefs(){
 seq++;run=null;stopVoice()
 let switches=(items,choice,cmd)=>'<div class="tabs band">'+items.map(([v,name])=>'<button aria-pressed="'+(v===choice)+'" class="'+(v===choice?'on':'')+'" onclick="'+cmd+'(\''+v+'\')">'+name+'</button>').join('')+'</div>'
 panel('声音与动画','sound',`<div class="stack">
 <div class="between"><b>游戏音效</b>${btn(state.sound?'已开启':'已关闭','toggleSound();prefs()',state.sound?'green':'soft')}</div>
 <label class="mix">音量<input aria-label="音效音量" type="range" min="0" max="100" value="${state.volume??70}" oninput="state.volume=Number(this.value);this.nextElementSibling.textContent=this.value+'%'" onchange="save();fx('combo')"><span>${state.volume??70}%</span></label>
 <div class="between"><b>海浪环境声</b>${btn(state.sea?'已开启':'已关闭','toggleSea()',state.sea?'green':'soft')}</div>
 <div class="between"><b>英语朗读</b><button class="textbtn" onclick="sayText('We walked along a quiet trail by the sea.')">${icon('sound',22)} 试听</button></div>
 ${switches([['en-GB','英式'],['en-US','美式']],state.accent||'en-GB','setAccent')}
 ${switches([[.76,'舒缓'],[.92,'标准'],[1.08,'稍快']],state.pace||.92,'setPace')}
 <p class="muted">朗读使用设备语音，口音取决于已安装的语音包。朗读和录音时海浪声会暂停。</p>
 <div class="between"><b>减少动画</b>${btn(state.calm?'已开启':'跟随系统','changeMotion()',state.calm?'green':'soft')}</div>
 ${btn('完成','home()','')}</div>`)
}
function setAccent(v){state.accent=v;save();prefs()}
function setPace(v){state.pace=+v;save();prefs()}
function toggleSea(){state.sea=!state.sea;save();if(state.sea)seaStart();else shore?.pause();prefs()}
function changeMotion(){state.calm=!state.calm;save();draw();prefs()}
function buttonPulse(el){
 if(!el||!hasMotion()||!el.animate)return
 el.animate([{scale:'.95'},{scale:'1.025',offset:.6},{scale:'1'}],{duration:190,easing:'ease-out'})
}
document.addEventListener('click',e=>{
 let el=e.target.closest?.('button')
 if(!el||el.disabled)return
 buttonPulse(el)
 if(el.matches('.nav,.chapter,.stage,.station,.voiceRow,.micDoor,.tripPortal,.adventure,.classic .tile,.skyTools .square,.brand,.close,.wardrobe button,.tabs button,.pooloptions button'))fx('page')
 if(el.matches('.primary,.mission .btn'))fx('launch')
},true)
