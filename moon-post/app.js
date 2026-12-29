const $=s=>document.querySelector(s), panel=$('dialog'), content=$('article'), key='moonyuan.collections.v1';
let day,stamp,favorites=[],temporary=false,petTimer,toastTimer,lastPet=0,hugIndex=0,draw,topic;
try{favorites=JSON.parse(localStorage.getItem(key)||'[]').filter(x=>Number.isInteger(x)&&letters[x])}catch{temporary=true}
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
[[22,13,9],[36,22,12],[52,34,7],[60,12,9],[5,43,13],[45,50,11],[49,64,8],[83,22,11],[56,74,9],[17,68,9],[94,76,10],[12,20,8]].forEach(([x,y,w],j)=>{
 $('#stars').insertAdjacentHTML('beforeend',icon('star'));$('#stars').lastChild.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'px;animation-delay:-'+(j*.7)+'s'
});
function button(cmd,txt,cls='',sym=''){return '<button class="'+cls+'" data-do="'+cmd+'">'+(sym?'<i>'+icon(sym)+'</i>':'')+txt+'</button>'}
const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>';
const title=t=>'<h2 id="modalTitle" tabindex="-1">'+t+'</h2>';
const tag=(t,s='star')=>'<div class="stamp"><i>'+icon(s)+'</i>'+t+'</div>';
function openView(html,kind=''){
 $('.speech').classList.remove('visible');$('.toast').classList.remove('visible');
 panel.className=kind;content.innerHTML=html;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('#modalTitle').focus({preventScroll:true});
}
function warn(s){let t=$('.toast');(panel.open?panel:document.body).append(t);t.textContent=s;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),2600)}
function saveLabel(){let b=favorites.includes(draw);return button('save',b?'已收藏':'收藏这封信',b?'chosen':'','heart')}
function letter(i){
 draw=i;let [name,a,b,x,y]=letters[i];
 openView(tag(i===day?stamp:'月亮邮局 · 随机来信','mail')+title(name)+'<div class="letter"><p>亲爱的媛媛，</p><p>'+x+'</p><p>'+y+'</p><p>'+a+b+'</p></div><div class="sign">你的猫咪邮差　喵桑</div>'+actions(saveLabel(),button('draw','再拆一封','main','shuffle')))
}
function save(){
 let exists=favorites.includes(draw);
 favorites=exists?favorites.filter(x=>x!==draw):[draw,...favorites];
 try{localStorage.setItem(key,JSON.stringify(favorites));temporary=false}catch{temporary=true}
 $('[data-do=save]').outerHTML=saveLabel();$('[data-do=save]').focus({preventScroll:true});
 if(temporary)warn('浏览器不允许保存，收藏仅本次有效')
}
function library(){
 openView(tag('月亮邮局','heart')+title('我的收藏')+'<p class="hint">'+(temporary?'当前浏览器限制了存储，收藏仅本次有效。':'收藏保存在这台设备的当前浏览器里。')+'</p>'+
 (favorites.length?'<div class="entries">'+favorites.map(i=>{let [name,a,b,x,y]=letters[i];return '<details class="entry"><summary>'+name+'</summary><div class="letter"><p>亲爱的媛媛，</p><p>'+x+'</p><p>'+y+'</p><p>'+a+b+'</p><div class="sign">你的猫咪邮差　喵桑</div></div>'+button('remove-'+i,'取消收藏')+'</details>'}).join('')+'</div>':'<p>还没有收进来的信。读到哪一句刚好说中了你的心事，就点一下信末的爱心吧。</p>')+actions(button('today','读今日来信','main','mail')))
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
function pop(i,b){
 if(b.disabled)return;
 b.disabled=true;b.classList.add('gone');left--;
 $('#reply').textContent=pairs[i][1];$('#count').textContent=left?'还剩 '+left+' 颗泡泡。':'全都戳破啦，送你满天星星。';
 if(!left){$('.play').innerHTML='<i class="big" style="grid-column:1/-1;color:#ffdf9e">'+icon('star')+'</i>';$('#again').innerHTML=actions(button('game','再玩一次','', 'shuffle'),button('close','回到海边'))}
}
const pets=['喵～今天也有一封信等你。','摸摸我的头，今天的辛苦分我一半。','不想说话的话，就一起看海。','邮差偷偷夹带了一点猫毛。','今天的鱼干和拥抱，各分你一半。','我的小挎包里，还有一颗星星给你。'];
function pet(){
 clearTimeout(petTimer);let el=$('.speech');el.textContent=pets[lastPet++%pets.length];el.classList.add('visible');petTimer=setTimeout(()=>el.classList.remove('visible'),3500)
}
let audio,ocean=false;
async function sound(){
 try{
 if(!audio){
 audio=new (window.AudioContext||window.webkitAudioContext)();
 const buf=audio.createBuffer(2,Math.floor(audio.sampleRate*8),audio.sampleRate);
 for(let k=0;k<2;k++){let data=buf.getChannelData(k);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1}
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),wave=audio.createOscillator(),depth=audio.createGain();
 source.buffer=buf;source.loop=true;filter.type='lowpass';filter.frequency.value=570;gain.gain.value=.16;wave.frequency.value=.115;depth.gain.value=.105;wave.connect(depth).connect(gain.gain);source.connect(filter).connect(gain).connect(audio.destination);wave.start();source.start()
 }
 if(ocean)await audio.suspend();else await audio.resume();ocean=audio.state==='running';
 let b=$('#sound');b.setAttribute('aria-pressed',String(ocean));b.title=ocean?'关闭海浪声':'听海浪';b.setAttribute('aria-label',b.title);b.innerHTML='<i>'+icon(ocean?'on':'muted')+'</i>';warn(ocean?'海浪声已开启':'海浪声已关闭')
 }catch{warn('这个浏览器暂时无法播放海浪声')}
}
const commands={library,sound,today:()=>{calendar();letter(day)},draw:()=>letter((draw+1+Math.floor(Math.random()*(letters.length-1)))%letters.length),save,pet,topics:showTopics,hug,more:()=>talk(true),bottle,send,game:play,close:()=>panel.close()};
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(!b)return;
 let [cmd,n]=b.dataset.do.split('-');
 if(cmd==='topic'){topic=+n;talk()}
 else if(cmd==='remove'){favorites=favorites.filter(x=>x!==+n);try{localStorage.setItem(key,JSON.stringify(favorites))}catch{temporary=true}library()}
 else if(cmd==='pop'){pop(+n,b)}
 else commands[cmd]?.()
});
panel.addEventListener('close',()=>{content.replaceChildren();$('.toast').classList.remove('visible');document.body.append($('.toast'))});
panel.addEventListener('click',e=>{if(e.target===panel&&!$('textarea')?.value){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
