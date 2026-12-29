const $=s=>document.querySelector(s), panel=$('dialog'), content=$('article'), key='moonyuan.collections.v1';
let day,stamp,favorites=[],temporary=false,petTimer,toastTimer,lastPet=0,hugIndex=0,draw,topic;

function readFavorites(){
 const a=JSON.parse(localStorage.getItem(key)??'[]');
 if(!Array.isArray(a)||!a.every(x=>Number.isInteger(x)&&letters[x]))throw Error();
 return [...new Set(a)]
}
function refreshFavorites(){
 if(!temporary)try{favorites=readFavorites()}catch{temporary=true}
}
function setFavorite(index,keep){
 refreshFavorites();
 favorites=keep?[index,...favorites.filter(x=>x!==index)]:favorites.filter(x=>x!==index);
 if(!temporary)try{localStorage.setItem(key,JSON.stringify(favorites))}catch{temporary=true}
}
refreshFavorites();
function calendar(){
 let d=new Date(),m=d.getMonth()+1, n=d.getDate(),delta=Date.UTC(d.getFullYear(),m-1,n)/86400000-20816;
 day=(delta%letters.length+letters.length)%letters.length;
 stamp=m+' 月 '+n+' 日　·　星期'+'日一二三四五六'[d.getDay()];
 $('time').textContent=stamp;
 $('#quote').textContent=letters[day].slice(1,3).join('\n')
}
calendar();setInterval(calendar,60000);
window.addEventListener('pageshow',calendar);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)calendar()});

function button(cmd,txt,cls='',sym=''){return '<button class="'+cls+'" data-do="'+cmd+'">'+(sym?'<i>'+icon(sym)+'</i>':'')+txt+'</button>'}
const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>';
const title=t=>'<h2 id="modalTitle" tabindex="-1">'+t+'</h2>';
const tag=(t,s='star')=>'<div class="stamp"><i>'+icon(s)+'</i>'+t+'</div>';
// Some mobile keyboards shrink only the visual viewport, others resize the page.
const viewport=window.visualViewport;
let fieldFrame;
function fitEditor(){
 cancelAnimationFrame(fieldFrame);
 fieldFrame=requestAnimationFrame(()=>{
  const field=document.activeElement;
  const editing=panel.open&&panel.contains(field)&&field.matches('textarea,input:not([type=range]),select');
  if(viewport&&viewport.scale===1&&innerHeight-viewport.height>90&&panel.open&&
     (editing||panel.hasAttribute('data-keyboard'))){
   panel.style.setProperty('--visible-top',viewport.offsetTop+6+'px');
   panel.style.setProperty('--visible-height',Math.max(1,viewport.height-12)+'px');
   panel.setAttribute('data-keyboard','');
  }else panel.removeAttribute('data-keyboard');
  if(editing){
   const box=panel.getBoundingClientRect(),r=field.getBoundingClientRect();
   if(r.top<box.top||r.bottom>box.bottom)field.scrollIntoView({block:'center'});
  }
 });
}
window.addEventListener('resize',fitEditor);
viewport?.addEventListener('resize',fitEditor);
panel.addEventListener('focusin',fitEditor);
function openView(html,kind=''){
 panel.removeAttribute('data-keyboard');
 $('.speech').classList.remove('visible');$('.toast').classList.remove('visible');
 panel.className=kind;content.innerHTML=html;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('#modalTitle').focus({preventScroll:true});
}
function warn(s){let t=$('.toast');(panel.open?panel:document.body).append(t);t.textContent=s;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),2600)}

function saveLabel(){
 const saved=favorites.includes(draw);
 return '<button data-do="save" aria-pressed="'+saved+'" class="'+(saved?'chosen':'')+'"><i>'+icon('heart')+'</i>'+(saved?'已收藏':'收藏')+'</button>'
}
let folder=0;
const subjects=[['全部',[]],['在意一个人',[0,2,5,6,10,15,17,20,23,24]],['想被抱抱',[7,12,13,14,21,28,30]],['总拿自己比较',[1,3,9,16,19,25,26]],['想歇一歇',[4,8,11,18,22,27,29]]];
function inbox(){
 const returning=panel.open&&panel.classList.contains('letter-sheet');
 refreshFavorites();
 const shown=folder?subjects[folder][1]:letters.map((_,i)=>i);
 const groups=subjects.map(([name],i)=>'<button type="button" data-do="folder-'+i+'" aria-pressed="'+(i===folder)+'">'+name+'</button>').join('');
 const rows=shown.map(i=>'<button class="mail-row" data-do="letter-'+i+'"><span class="number">'+String(i+1).padStart(2,'0')+'</span><span>'+letters[i][0]+'</span>'+(i===day?'<small>今天</small>':'')+(favorites.includes(i)?'<i aria-label="已收藏">'+icon('heart')+'</i>':'')+'</button>').join('');
 openView(title('来信目录')+'<div class="mail-filters" role="group" aria-label="按心情选信">'+groups+'</div><div class="mail-rows">'+rows+'</div>'+actions(button('bottle','写给海浪'),button('today','拆开今日来信','main')),'inbox')
 if(returning){
  const row=content.querySelector('[data-do="letter-'+draw+'"]');
  if(row){
   row.focus({preventScroll:true});
   row.scrollIntoView({block:'nearest'});
  }
 }
}
function letter(i){
 refreshFavorites();draw=i;
 const [name,a,b,x,y]=letters[i];
 const top='<div class="paper-top">'+tag(i===day?stamp:'第 '+(i+1)+' 封信','mail')+button('inbox','来信目录','toc')+'</div>';
 openView(top+title(name)+'<div class="letter"><p>亲爱的媛媛，</p><p>'+x+'</p><p>'+y+'</p><p class="closing">'+a+b+'</p></div><div class="sign">你的猫咪邮差　喵桑</div>'+actions(saveLabel(),button('draw','再拆一封','main','shuffle')),'letter-sheet')
}
function save(){
 setFavorite(draw,!favorites.includes(draw));
 $('[data-do=save]').outerHTML=saveLabel();$('[data-do=save]').focus({preventScroll:true});
 if(temporary)warn('当前浏览器无法保存，收藏仅本页有效。')
}
function library(){
 refreshFavorites();
 openView(tag('月亮邮局','heart')+title('我的收藏')+'<p class="hint">'+(temporary?'当前浏览器限制了存储，收藏仅本次有效。':'收藏保存在这台设备的当前浏览器里。')+'</p>'+
 (favorites.length?'<div class="entries">'+favorites.map(i=>{let [name,a,b,x,y]=letters[i];return '<details class="entry"><summary>'+name+'</summary><div class="letter"><p>亲爱的媛媛，</p><p>'+x+'</p><p>'+y+'</p><p>'+a+b+'</p><div class="sign">你的猫咪邮差　喵桑</div></div>'+button('remove-'+i,'取消收藏')+'</details>'}).join('')+'</div>':'<p>还没有收进来的信。读到哪一句刚好说中了你的心事，就点一下信末的爱心吧。</p>')+actions(button('inbox','来信目录'),button('today','读今日来信','main','mail')))
}
function showTopics(){
 openView(tag('猫咪邮差陪你坐一会儿')+title('恋爱解忧室')+'<p>今天，哪句话最像你的心情？</p><div class="choices">'+button('hug','只想被哄哄','option selected','heart')+topicsList()+'</div>')
}
function topicsList(){return topics.map(([q],i)=>button('topic-'+i,q,'option','star')).join('')}
function talk(more=false){
 let [q,comfort,view,act]=topics[topic];
 openView(tag('恋爱解忧室','heart')+title(q)+'<p class="letter">'+comfort+'</p>'+(more?'<p>'+view+'</p>'+tag('想试试的话')+'<p>'+act+'</p>':'')+actions(button('topics','换个心事'),more?button('bottle','写给海浪','main'):button('more','陪我理一理','main'))+(more?'':'<div class="center" style="margin-top:14px">'+button('hug','我还想听点安慰')+'</div>'))
}
function hug(){
 let i=hugIndex++%hugs.length;
 openView('<div class="center"><i class="big">'+icon('love')+'</i>'+title('今天先抱抱你')+'<p class="letter">'+hugs[i]+'</p></div>'+actions(button('topics','返回解忧室'),button('hug','再抱一下','main','heart')))
}
function bottle(){
 openView(tag('心事漂流瓶')+title('写给今晚的海')+'<p>想发又犹豫的消息，或者说不出口的话，都可以先写在这里。</p><textarea autocomplete="off" spellcheck="false" aria-label="想对海浪说的话" placeholder="其实，我一直很想说……" maxlength="3000"></textarea><div class="hint">仅在当前页面暂留。放漂或关闭后清空，不会发送给任何人。</div>'+actions(button('close','先不写了'),button('send','让它漂走','main')))
 let b=$('[data-do=send]'),a=$('textarea');b.disabled=true;a.oninput=()=>b.disabled=!a.value.trim()
}
function send(){
 if(!$('textarea')?.value.trim())return;
 $('textarea').value='';
 openView('<div class="center"><i class="big sailing">'+icon('bottle')+'</i>'+title('海浪接住了')+'<p class="letter">刚才写下的字已经清空了。<br>此刻不用想出答案，陪小猫听一会儿海吧。</p></div>'+actions(button('bottle','再写一个'),button('close','回到海边','main')))
}
const pairs=[['怕打扰','发一条有分寸的邀请，然后给彼此空间。'],['想太多','还没有答案的地方，先留白。'],['怕冷场','停一下，喝口水，话题也可以由对方来接。'],['怕拒绝','就算听到拒绝，你依然值得温柔相待。'],['怪自己','先看看事情的全貌，再决定自己要承担哪部分。'],['等消息','手指休息一会儿。晚一点再看也来得及。'],['不够好','你不必赢过谁，才有资格被爱。'],['想讨好','轮到你说说自己真正喜欢什么啦。'],['怕做错','做错了可以改，今天不用每一步都完美。'],['好委屈','你可以直说，这件事让我有点难过。'],['好想他','可以想念，也可以继续今天的安排。'],['有点累','今天可以把一件不着急的事挪到明天。']];
let left,active;
function play(){
 left=6;active=pairs.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,6);
 openView(tag('烦恼泡泡机')+title('戳一戳，让它散开')+'<p id="count">还有 6 颗泡泡，挑一颗试试。</p><div class="play">'+active.map(i=>button('pop-'+i,pairs[i][0],'bubble')).join('')+'</div><div id="reply" class="center" aria-live="polite">不计时，慢慢玩就好。</div><div id="again"></div>','night')
}
function pop(i,b,keyboard){
 if(b.disabled)return;
 b.disabled=true;b.classList.add('gone');left--;
 $('#reply').textContent=pairs[i][1];$('#count').textContent=left?'还剩 '+left+' 颗泡泡。':'最后一颗也飘走了。';
 if(!left){$('.play').innerHTML='<i class="big" style="grid-column:1/-1;color:#ffdf9e">'+icon('star')+'</i>';$('#again').innerHTML=actions(button('game','再玩一次','', 'shuffle'),button('close','回到海边'))}
 if(keyboard){
  const next=left?$('.bubble:not(:disabled)'):$('#again button');
  next?.focus()
 }
}
const pets=['喵～今天也有一封信等你。','摸摸我的头，今天的辛苦分我一半。','不想说话的话，就一起看海。','邮差偷偷夹带了一点猫毛。','今天的鱼干和拥抱，各分你一半。','我的小挎包里，还有一颗星星给你。'];
function pet(){
 clearTimeout(petTimer);let el=$('.speech');el.textContent=pets[lastPet++%pets.length];el.classList.add('visible');petTimer=setTimeout(()=>el.classList.remove('visible'),3500)
}
let audio,ocean=false,wavesGain,stopAt=0,stopTimer=0,volume=.12,changingAudio=false;
function syncSpeaker(){
 const b=$('#sound');
 b.dataset.playing=String(ocean);b.title=ocean?'海浪声与定时':'听海浪';b.setAttribute('aria-label',b.title);
 b.innerHTML='<i>'+icon(ocean?'on':'muted')+'</i>';
 const surf=panel.querySelector('[data-isle="surf"]');
 if(surf)surf.textContent=ocean?'关掉海浪声':'听听海浪声'
}
function setVolume(){
 if(!audio||!wavesGain)return;
 const t=audio.currentTime,g=wavesGain.gain;
 g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(volume,t+.14);
 if(stopAt){
  const rest=(stopAt-Date.now())/1000;
  if(rest<=0){g.cancelScheduledValues(t);g.setValueAtTime(0,t);return}
  if(rest>.2)g.setValueAtTime(volume,t+Math.max(.15,rest-5));
  g.linearRampToValueAtTime(0,t+Math.max(.16,rest))
 }
}
function setSleep(minutes){
 clearTimeout(stopTimer);stopAt=minutes?Date.now()+minutes*60000:0;
 if(stopAt)stopTimer=setTimeout(checkSleep,minutes*60000);
 setVolume()
}
function checkSleep(){
 if(stopAt&&stopAt<=Date.now())sound(false);
}
async function sound(play=!ocean){
 if(changingAudio)return false;
 changingAudio=true;
 try{
 if(!audio){
  if(!play)return true;
  audio=new (window.AudioContext||window.webkitAudioContext)();
  const buf=audio.createBuffer(2,Math.floor(audio.sampleRate*8),audio.sampleRate);
  for(let k=0;k<2;k++){const data=buf.getChannelData(k);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1}
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),wave=audio.createOscillator(),depth=audio.createGain();
  wavesGain=audio.createGain();wavesGain.gain.value=0;
  source.buffer=buf;source.loop=true;filter.type='lowpass';filter.frequency.value=570;gain.gain.value=.95;wave.frequency.value=.115;depth.gain.value=.64;
  wave.connect(depth);depth.connect(gain.gain);source.connect(filter).connect(gain).connect(wavesGain).connect(audio.destination);wave.start();source.start()
 }
 if(play){await audio.resume();setVolume()}else{await audio.suspend();setSleep(0)}
 ocean=audio.state==='running';syncSpeaker();
 if(ocean!==play)throw Error();
 return true
 }catch{warn('这个浏览器暂时无法播放海浪声');return false}
 finally{changingAudio=false}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSleep()});
window.addEventListener('pageshow',checkSleep);
const commands={inbox,library,sound,today:()=>{calendar();letter(day)},draw:()=>letter((draw+1+Math.floor(Math.random()*(letters.length-1)))%letters.length),save,pet,topics:showTopics,hug,more:()=>talk(true),bottle,send,game:play,close:()=>panel.close()};
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(!b)return;
 let [cmd,n]=b.dataset.do.split('-');
 if(cmd==='topic'){topic=+n;talk()}
 else if(cmd==='remove'){setFavorite(+n,false);commands.library()}
 else if(cmd==='letter')letter(+n)
 else if(cmd==='folder'){folder=+n;inbox();$('[data-do="folder-'+n+'"]').focus({preventScroll:true})}
 else if(cmd==='pop'){pop(+n,b,e.detail===0)}
 else commands[cmd]?.()
});
function leaveBottle(){
 return !content.querySelector('[data-do=send]')||!content.querySelector('textarea')?.value.trim()||
  window.confirm('关闭后，漂流瓶里的字会被清空。确定关闭吗？');
}
panel.addEventListener('cancel',e=>{if(!leaveBottle())e.preventDefault()});
panel.addEventListener('click',e=>{
 if(e.target.closest('[data-do=close]')&&!leaveBottle()){
  e.preventDefault();e.stopPropagation()
 }
});
panel.addEventListener('close',()=>{if(panel.open)return;panel.removeAttribute('data-keyboard');content.replaceChildren();$('.toast').classList.remove('visible');document.body.append($('.toast'))});
panel.addEventListener('click',e=>{if(e.target===panel&&!$('textarea')?.value){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
