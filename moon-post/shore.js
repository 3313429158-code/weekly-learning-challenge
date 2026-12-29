(()=>{
'use strict';
const root=document.documentElement;
function themeLabel(){
 const dark=root.dataset.shore==='night',toggle=$('#theme');
 toggle.title=dark?'切换到白天':'切换到夜晚';
 toggle.setAttribute('aria-label',toggle.title);
 $('meta[name="theme-color"]').content=dark?'#334b65':'#cee6e8'
}
function switchShore(){
 root.dataset.shore=root.dataset.shore==='night'?'day':'night';
 themeLabel();
 try{localStorage.setItem('moonyuan.shore.v1',root.dataset.shore)}catch{}
}
themeLabel();
let redraw=0;
function waveStatus(){
 const info=$('#waveInfo');
 if(!info){clearInterval(redraw);return}
 const left=Math.max(0,Math.ceil((stopAt-Date.now())/1000));
 info.textContent=!ocean?'轻轻的海浪声，想听的时候再打开。':stopAt?
 '还有 '+Math.floor(left/60)+' 分 '+String(left%60).padStart(2,'0')+' 秒，海浪会慢慢安静下来。':'海浪声正在播放。';
 const b=$('#waveToggle');
 b.textContent=ocean?'暂停海浪声':'播放海浪声';
 for(const btn of content.querySelectorAll('[data-minutes]')){
  btn.setAttribute('aria-pressed',String(ocean&&Number(btn.dataset.minutes)===Number(info.dataset.chosen)))
 }
}
let minutes=0;
function audioMenu(){
 const times=[0,10,20,30].map(n=>'<button type="button" data-minutes="'+n+'">'+(n?n+' 分钟':'不限时')+'</button>').join('');
 openView(title('听海浪')+'<img class="wave-art" src="shore-night.webp" alt="小猫陪你看海"><p id="waveInfo" data-chosen="'+(stopAt?minutes:0)+'"></p>'+
 '<label class="wave-level">音量<input type="range" min="1" max="28" value="'+Math.round(volume*100)+'"></label>'+
 '<h3>播放多久</h3><div class="times">'+times+'</div><p class="hint">选好时长就会开始播放。关掉这个窗口，也能接着听。</p>'+
 actions('<button id="waveToggle" type="button" class="main"></button>',button('close','回到海边')),'wave-sheet');
 const info=$('#waveInfo');
 $('.wave-level input').oninput=e=>{volume=Number(e.target.value)/100;setVolume()};
 content.querySelectorAll('[data-minutes]').forEach(b=>b.onclick=async()=>{
  if(!ocean&&!await sound(true))return;
  minutes=Number(b.dataset.minutes);
  setSleep(minutes);info.dataset.chosen=String(minutes);waveStatus()
 });
 $('#waveToggle').onclick=async()=>{
  if(await sound()){
   minutes=0;info.dataset.chosen='0';waveStatus()
  }
 };
 clearInterval(redraw);waveStatus();redraw=setInterval(waveStatus,1000)
}
Object.assign(commands,{theme:switchShore,audioMenu});
const links={'#inbox':inbox,'#letter':commands.today,'#waves':audioMenu};
function visit(){if(!panel.open&&Object.prototype.hasOwnProperty.call(links,location.hash))links[location.hash]()}
visit();
window.addEventListener('hashchange',visit);
})();
