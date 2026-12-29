'use strict'
const $=q=>document.querySelector(q), box=$('#box'), world=$('#world'), header=$('header'),toast=$('#toast')
const games=[
 ['pair','单词消消乐','找出英文和中文配对','消除全部中英文词卡'],
 ['spell','字母拼图','按顺序拼出对应单词','用打乱的字母拼出单词'],
 ['gem','同义寻宝','从英文释义找出单词','读英文解释，选出对应单词'],
 ['quill','语境填空','补全雅思话题例句','从上下文判断缺失的词'],
 ['chest','宝箱挑战','综合挑战，解锁宝箱','混合题型，最后两题默写'],
 ['book','记忆翻牌','记住卡背后的单词与释义','翻开并配对所有卡片'],
 ['sound','听音辨词','听英语，选出中文意思','点击喇叭可重复听音'],
 ['star','单词默写','根据中文和搭配默写','不用字母提示，试着拼出来']]
const defaults=()=>({topic:0,levels:Array(themes.length).fill(0),coins:0,sound:true,miss:{},due:{},seen:{},fav:{},times:{},days:{},scarf:0,unlocked:[0],buddy:0,meals:[0,0,0],food:1,points:0,bests:{},routes:{},routeScore:{},cards:{},night:false,stars:{},daily:{}})
let state=defaults(),storage=true,run=null,nav=0,tab='all',query='',scope='here',notice,audioCtx,voice,seq=0
const key='wordIslet.study.1'
try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storage=false}
while(state.levels.length<themes.length)state.levels.push(0)
const day=()=>{let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{if(storage)msg('浏览器禁止存储，进度仅在本次打开时有效');storage=false}}
const topic=()=>state.topic, progress=()=>state.levels[topic()], current=()=>Math.min(4,progress()), group=()=>words.filter(w=>w.topic===topic()), pad=x=>String(x).padStart(2,'0')
const shuffle=arr=>{let a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const due=()=>words.filter(w=>state.due[w.id]?.date<=day()), errors=()=>words.filter(w=>state.miss[w.id])
const btn=(title,action,kind='soft',extra='')=>'<button class="btn '+kind+'" onclick="'+action+'" '+extra+'>'+title+'</button>'
function msg(t){clearTimeout(notice);(box.open?box:document.body).append(toast);toast.textContent=t;toast.className='show';notice=setTimeout(()=>toast.className='',2600)}
function ping(ok=true){fx(ok?'hit':'miss')}
function stopVoice(){let active=voice;voice=null;if(active){window.speechSynthesis?.cancel();duck(false)}}
function speak(id,line=false,slow=false){let w=words[id];sayText(line?w.s.replace('_',w.en):w.en,slow)}
const soundButton=(w)=>'<button class="miniicon" aria-label="朗读单词" onclick="speak('+w.id+')">'+icon('sound',23)+'</button>'
const scarves=[['莓果红','#ff6351','#ad4d32',0],['薄荷绿','#64efbb','#25785e',25],['晴空蓝','#68ceff','#305ab4',60],['葡萄紫','#cf96ff','#71479e',120],['星芒金','#ffef53','#ed8118',200]]
function cat(size,index=state.scarf,id=state.buddy){
let [,front,side]=scarves[index]
let kitty=icon('cat',size)
if(id===1)kitty=kitty.replaceAll('#392934','#1e1f32').replaceAll('#fffdf0','#70718a').replaceAll('#ffe1ad','#565471').replaceAll('#ffb842','#4b475c').replaceAll('#ec7832','#383349')
if(id===2)kitty=kitty.replaceAll('#ffb842','#ffe9bf').replaceAll('#ec7832','#ebbc91').replaceAll('#ffe1ad','#fff1d3')
return kitty.replaceAll('#ff6351',front).replaceAll('#ad4d32',side)
}
function dress(i){
let price=scarves[i][3]
if(!state.unlocked.includes(i)){
if(state.coins<price)return msg('还差 '+(price-state.coins)+' 金币')
state.coins-=price;state.unlocked.push(i)
}
state.scarf=i;save();draw();ping();records()
}
function dressRoom(){
return `<div class="between mt"><h3>小猫衣橱</h3><b>${icon('coin',20)} ${state.coins}</b></div><p class="muted">用闯关金币给小猫换一条围巾。</p><div class="wardrobe">${scarves.map(([color,,,price],i)=>`<button class="tile ${state.scarf===i?'selected':''}" onclick="dress(${i})" ${state.scarf===i?'disabled':''}>${cat(44,i)}<b>${color}</b><span class="muted">${state.scarf===i?'穿戴中':state.unlocked.includes(i)?'穿戴':price+' 金币'}</span></button>`).join('')}</div>`
}
function drawHeader(){
header.innerHTML='<button class="brand" onclick="home()">'+cat(44)+'词屿冒险</button><nav>'+['冒险地图','今日航线','游戏厅','单词本'].map((n,pos)=>{let i=[0,3,1,2][pos];return '<button class="nav '+(nav===i?'on':'')+'" onclick="'+['home()','arcade()','book()','voyage()'][i]+'">'+icon(['map','pad','book','flag'][i],25)+n+'</button>'}).join('')+'</nav><div class="row right"><button class="square friend" title="我的小猫" aria-label="我的小猫" onclick="petRoom()">'+icon('heart',23)+(state.food?'<i></i>':'')+'</button><button class="pill"  title="用金币给小猫换围巾" aria-label="金币、衣橱与冒险记录" onclick="records()">'+icon('coin',25)+state.coins+'</button><button class="square" title="声音与动画" aria-label="声音与动画" onclick="prefs()">'+icon(state.sound?'sound':'mute',24)+'</button></div>'
}
function toggleSound(){state.sound=!state.sound;save();drawHeader();ping();msg('答题音效已'+(state.sound?'开启':'关闭'))}
function draw(){
document.body.classList.toggle("calm",!!state.calm)
document.body.classList.toggle("dusk",state.night)
drawHeader()
let p=progress(),c=current(),g=games[c]
world.innerHTML=`<div class="skyTools">${tripPortal()}<button class="square" aria-label="切换昼夜" title="切换昼夜" onclick="switchSky()">${icon(state.night?'star':'moon',26)}</button><button class="square" aria-label="每日任务" title="每日任务" onclick="daily()">${icon('chest',28)}${(state.daily[day()]?.count||0)>=8&&!state.daily[day()]?.taken?'<i></i>':''}</button></div><section class="scene" aria-label="关卡地图">${fleet()}${[[6,58],[22,52],[40,43],[56,66],[72,39],[80,54],[90,43],[22,70],[41,61],[63,52]].map(([x,y],i)=>'<i class="glint" style="left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.43+'s"></i>').join('')}${[[14,62],[31,49],[49,58],[67,45],[84,41]].map(([x,y],i)=>{
let locked=i>p,done=i<p
return `<button class="stage ${locked?'locked':done?'done':'current'}" style="left:${x}%;top:${y}%" onclick="openStage(${i})" aria-label="第${i+1}关 ${games[i][1]} ${locked?'未解锁':done?'已完成':'开始'}">${i===c?'<span class="pet">'+cat(80)+'</span>':''}<span class="disc">${icon(games[i][0],45)}<span class="badge">${locked?icon('lock',28):done?icon('star',30):''}</span></span><span class="label">${games[i][1]}</span></button>`
}).join('')}</section>
<button class="panel chapter" onclick="chapters()"><div class="between"><span class="eyebrow">IELTS · 第 ${pad(topic()+1)} 章</span><span class="switch">换章节 <i class="chev"></i></span></div><h1>${themes[topic()]}</h1><div class="row"><div class="progress">${[0,1,2,3,4].map(i=>'<i class="'+(i<p?'lit':'')+'"></i>').join('')}</div><span class="count">${p}/5</span></div></button>
<div class="panel mission row">${icon(p===5?'chest':'flag',48)}<div class="questtext"><h2>${p===5?'本章宝箱已开启':'第 '+pad(c+1)+' 关 · '+g[1]}</h2><p>${p===5?'已完成本章 8 个词的挑战':g[3]+' · 8 词'}</p></div>${btn(p===5?'切换章节':'开始闯关',p===5?'chapters()':'openStage('+c+')','primary')}</div>`
}
function home(){closeStudio();seq++;stopVoice();run=null;nav=0;document.body.append(toast);toast.className='';box.close();draw()}
box.addEventListener('cancel',e=>{e.preventDefault();home()})
box.addEventListener('click',e=>{if(e.target===box){let b=box.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)home()}})
function panel(name,sprite,body,which=0){
document.body.append(toast);toast.className=''
if(nav!==which){nav=which;drawHeader()}
box.innerHTML=`<div class="modalhead between"><h2 class="row" id="title">${icon(sprite,30)}${name}</h2><button class="square close" aria-label="返回地图" onclick="home()">×</button></div><div class="content">${body}</div>`
if(!box.open)box.showModal();box.scrollTop=0
}
function chapters(arc=false,part=Math.floor(topic()/10)){
panel('选择章节','map',`<div class="tabs band">${[0,1,2,3,4].map(x=>`<button class="${part===x?'on':''}" onclick="chapters(${arc},${x})">${pad(x*10+1)}–${(x+1)*10}</button>`).join('')}</div><p class="muted mt">50 章 · 400 词 · 250 关</p><div class="grid mt">${themes.map((t,i)=>Math.floor(i/10)!==part?'':`<button class="tile ${topic()===i?'selected':''}" onclick="chooseTopic(${i},${arc})"><b>${pad(i+1)} · ${t}</b><span class="muted">${state.levels[i]===5?'宝箱已开启':state.levels[i]+' / 5 关'}</span></button>`).join('')}</div>`)
}
function chooseTopic(i,a){selection="chapter";state.topic=i;save();home();if(a)arcade()}
function openStage(i){
if(i>progress())return panel(games[i][1],games[i][0],`<div class="stack center">${iconWrap('lock',44)}<h3>第 ${pad(i+1)} 关尚未解锁</h3><p>${games[i][3]}。先通过上一关，或去游戏厅单独试玩。</p>${btn('挑战第 '+(progress()+1)+' 关','start('+progress()+',true)','')}${btn('自由试玩','start('+i+')')}</div>`)
start(i,true)
}
const iconWrap=(s,n)=>'<div class="center">'+icon(s,n)+'</div>'
function records(){
let t=state.times[topic()+'-0']
panel('冒险记录','coin',`<div class="grid">${[['可用金币',state.coins],['练过的词',Object.keys(state.seen).length+' / '+words.length],['通关数',state.levels.reduce((a,b)=>a+b,0)+' / '+(themes.length*5)],['学习天数',Object.keys(state.days).length+' 天']].map(([n,v])=>'<div class="tile center"><span class="muted">'+n+'</span><b>'+v+'</b></div>').join('')}</div>${dressRoom()}<div class="stack mt"><p>本章消消乐最快纪录　<b>${t?t+' 秒':'暂无'}</b></p><p class="muted">答对得 2 金币，每关首次通关再得 10 金币。答错会收入错词本，复习答对后移出。学习进度保存在当前浏览器。</p>${btn('查看待复习词 · '+due().length,"openDue()","")}</div>`)
}
function openDue(){book('due')}
function book(t='all'){run=null;tab=t;query='';scope=tab==='all'?'here':'all';panel('单词本','book',`<div class="tabs" id="filters"></div><div class="row space"><input id="search" type="search" class="entry" placeholder="搜索单词或中文释义" aria-label="搜索单词" oninput="query=this.value;listWords()"><button class="btn soft" id="range" onclick="scope=scope==='here'?'all':'here';listWords()"></button></div><div id="summary"></div><section id="list"></section>`,2);listWords()}
function filterWords(){return words.filter(w=>(scope==='all'||w.topic===topic())&&({all:true,miss:!!state.miss[w.id],due:state.due[w.id]?.date<=day(),fav:!!state.fav[w.id]})[tab]&&(w.en+' '+w.cn).includes(query.trim().toLowerCase()))}
function favourite(i){state.fav[i]=!state.fav[i];save();listWords()}
function listWords(){
$('#range').textContent=scope==='here'?'本章 ▾':'全书 ▾'
$('#filters').innerHTML=Object.entries({all:'词库',miss:'错词 '+errors().length,due:'待复习 '+due().length,fav:'收藏'}).map(([k,l])=>`<button class="${tab===k?'on':''}" onclick="book('${k}')">${l}</button>`).join('')
let list=filterWords()
$('#summary').innerHTML=`<div class="between"><span class="muted">${scope==='here'?themes[topic()]:'全部章节'} · ${list.length} 词</span>${list.length?btn('开始复习','review()','green'):''}</div>${tab==='due'?'<p class="muted mt">初次答对后，按 1、3、7、14、30 天的间隔复习。错词可立即重练。</p>':''}`
$('#list').innerHTML=list.length?list.map(w=>`<article class="listword"><div class="between"><h3>${w.en} ${soundButton(w)}</h3><button aria-label="收藏 ${w.en}" class="miniicon" onclick="favourite(${w.id})" style="filter:${state.fav[w.id]?'none':'grayscale(1) opacity(.45)'}">${icon('star',24)}</button></div>${w.cn} ${state.miss[w.id]?'<span class="no mini">错过 '+state.miss[w.id]+' 次</span>':''}<details><summary>${w.phrase}</summary><p>${w.def}</p><p>${sentence(w)} <button class="miniicon" aria-label="朗读例句" onclick="speak(${w.id},true)">${icon('sound',18)}</button></p><p class="muted">${w.zh}</p></details></article>`).join(''):'<p class="center muted mt">'+({miss:'这里暂时没有错词。',due:'今天暂时没有待复习的词。',fav:'点单词旁边的星星就能收藏。',all:'没有找到匹配的词，试试切换到全书。'})[tab]+'</p>'
}
function review(){start(4,false,shuffle(filterWords()).slice(0,8))}
function sentence(w){return w.s.replace('_','<b class="highlight">'+w.en+'</b>')}
function record(w,correct,assisted=false,independent=true){
let i=w.id,d=day(),s=state.due[i]
state.seen[i]=true;state.days[d]=true
if(!correct||assisted){state.miss[i]=(state.miss[i]||0)+1;state.due[i]={level:-1,date:d}}
else{
state.coins+=2
if(!independent){save();drawHeader();return}
let tally=state.daily[d]??={ids:{},count:0}
if(!tally.ids[i]){tally.ids[i]=1;tally.count++}
state.points++;practicePassport(w);if(state.points%5===0)state.food++
if((!s||s.date<=d)&&(!state.miss[i]||run.review)){let level=Math.min((s?.level??-1)+1,4);state.due[i]={level,date:d+[1,3,7,14,30][level]}}
if(run.review)delete state.miss[i]
}
save();drawHeader()
}
function start(mode,story=false,custom=null,free=false){
seq++;stopVoice()
let source=free?selection:'chapter'
let pool=custom||(free?selectedWords().slice(0,8):group())
if(!pool.length){arcade();msg('这组已经练完了，换一组试试');return}
let items=shuffle(pool),types=mode===4?(custom?shuffle([2,3,7,3,7,2,3,7]):[2,3,1,2,3,1,7,7]):items.map(()=>mode)
run={mode,story,source,free,review:!!custom||(free&&isReview()),pool,items,types,n:0,hits:0,wrong:new Set(),started:Date.now(),gain:0,round:0,busy:false,flips:0,penalty:0}
if(mode===0||mode===5)board();else question()
}
function gamePanel(body){
let r=run,g=games[r.mode],total=r.items.length
if(r.sailing)return panel('今日航线','flag','<div class="row"><div class="progressbar"><i style="width:'+r.n*100/total+'%"></i></div><b>'+r.n+' / '+total+'</b><span class="tag">'+(r.n>r.count||r.n===r.count&&!r.busy?'错词再练':'随时可续')+'</span></div>'+body,3)
panel(r.review&&!r.free?'复习挑战':(r.story?'第 '+pad(r.mode+1)+' 关 · ':'')+g[1],g[0],`<div class="row"><div class="progressbar"><i id="bar" style="width:${r.n/total*100}%"></i></div><b id="counter">${r.n} / ${total}</b><span class="tag" id="streak">${r.story?(r.mode===0?'主线':'答对 6 题通关'):r.review?'复习':'自由练习'}</span></div>${body}`,r.story?0:r.review&&!r.free?2:1)
}
function later(f,ms){let id=seq;setTimeout(()=>{if(seq===id&&run)f()},ms)}
function cardLabel(v){
 if(v.en)return v.w.en
 let w=v.w
 if(run.deck.some(o=>o.w!==w&&o.w.meaning===w.meaning)){
  return w.meaning+'（'+themes[w.topic]+'）'
 }
 return w.meaning
}
function board(){
let r=run,blind=r.mode===5,part=r.items.slice(r.round*4,r.round*4+4)
r.deck=shuffle(part.flatMap(w=>[{w,en:true},{w,en:false}]));r.first=null;r.busy=false
gamePanel(`<div class="between space"><span class="muted">${blind?'翻开词卡，找出中英文配对':'依次点选配对的英文和中文'}</span><b class="mini">第 ${r.round+1} / ${Math.ceil(r.items.length/4)} 轮</b></div><div class="grid tiles">${r.deck.map((v,i)=>`<button class="tile ${blind?'back':''}" id="card${i}" onclick="pick(${i})" aria-label="${blind?'卡片 '+(i+1):cardLabel(v)}">${blind?icon('star',24):cardLabel(v)}</button>`).join('')}</div><div class="between mt"><span id="feedback" class="muted" aria-live="polite">配对得 2 金币，错后重配不计入每日和旅行进度</span><b id="clock"></b></div>`)
clock()
}
function clock(){if(run&&$('#clock'))$('#clock').textContent=run.mode===5?run.flips+' 次翻牌':((Date.now()-run.started)/1000+run.penalty).toFixed(1)+' s'}
setInterval(clock,120)
function pick(i){
let r=run,a=r.first,v=r.deck[i],el=$('#card'+i),blind=r.mode===5
if(r.busy||el.disabled)return
function cover(k){let b=$('#card'+k);b.className='tile'+(blind?' back':'');if(blind){b.innerHTML=icon('star',24);b.ariaLabel='卡片 '+(k+1)}}
if(a===i){if(!blind){cover(i);r.first=null}return}
if(blind){fx("flip");el.classList.add("turning");r.flips++;el.textContent=cardLabel(v);el.ariaLabel=el.textContent}
el.className='tile selected'+(blind?' turning':'')
if(a===null){r.first=i;return}
let u=r.deck[a],other=$('#card'+a)
if(!blind&&u.en===v.en){cover(a);r.first=i;return}
let ok=v.w.id===u.w.id;r.busy=true;markAnswer(ok,blind?"flip":"hit")
for(let b of [el,other])b.className='tile '+(ok?'good':'bad')
if(ok){
r.n++;r.gain+=2;record(v.w,true,false,!r.wrong.has(v.w.id));if(!r.wrong.has(v.w.id))r.hits++
$('#feedback').textContent=v.w.en+' · '+v.w.meaning+'  +2'
$('#counter').textContent=r.n+' / '+r.items.length;$('#bar').style.width=r.n*100/r.items.length+'%'
}else{
if(!blind){let w=u.en?u.w:v.w;r.wrong.add(w.id);record(w,false);r.penalty+=1;$('#feedback').textContent=w.en+' 意为「'+w.meaning+'」  +1 秒'}
else $('#feedback').textContent='记住它们的位置，再翻两张'
}
later(()=>{r.first=null;r.busy=false
if(ok){for(let b of [el,other]){b.className='tile hidden';b.disabled=true}
if(r.n===r.items.length)finish();else if(r.n===4){r.round++;board()}}
else{cover(a);cover(i)}},ok?310:blind?1080:760)
}
function question(){
stopVoice()
let r=run,w=r.items[r.n],m=r.types[r.n]
r.busy=false;r.assist=false;r.w=w;r.m=m
let body='<div class="between space"><span class="tag">'+games[m][1]+'</span><span class="muted">'+themes[w.topic]+'</span></div>'
if(m===1||m===7){
let letters=shuffle([...w.en]);if(letters.join('')===w.en)letters.reverse()
r.letters=letters;r.order=[]
body+=`<div class="center stack"><div><div class="bigword">${w.cn} ${soundButton(w)}</div><p class="muted">${m===1?'点击字母或用键盘输入，共 '+w.en.length+' 个字母':w.phrase.replace(new RegExp(w.en,'i'),'_____')}</p></div>
<input id="entry" class="entry typed" ${m===1?'readonly':''} inputmode="text" placeholder="${m===1?'点击下方字母':'输入英文单词'}" aria-label="拼写答案" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
${m===1?'<div class="keys">'+letters.map((ch,i)=>`<button class="tile" id="key${i}" onclick="typeChar(${i})">${ch}</button>`).join('')+'</div>':''}
<div class="between"><button class="textbtn" onclick="hint()">提示</button>${m===1?'<button class="textbtn" onclick="undo()">退一格</button>':''}<button class="textbtn" onclick="answer(-1)">看答案</button></div><p class="muted" id="hint"></p>${btn('确认拼写','submitWord()','wide')}</div>`
}else{
let opts=shuffle([w,...shuffle(words.filter(v=>v.topic===w.topic&&v.id!==w.id&&!(m===3&&['renewable','sustainable'].includes(v.en)&&['renewable','sustainable'].includes(w.en)))).slice(0,3)])
if(m===6)body+='<div class="center"><button class="tile" onclick="speak('+w.id+')">'+icon('sound',40)+'<b>点击播放英语发音</b></button><p id="listen" class="mt"><button class="textbtn" onclick="reveal()">听不到？显示单词</button></p></div>'
else body+=`<p class="muted">${m===2?'哪个词符合下面的英文解释？':'选出最符合语境的单词'}</p><div class="question">${m===2?w.def:w.s.replace('_','<span class="highlight">_____</span>')}</div>`
body+=`<div class="grid mt">${opts.map((v,i)=>`<button class="tile" id="opt${i}" onclick="answer(${v.id})">${m===6?v.meaning:v.en}</button>`).join('')}</div><p class="center mt"><button class="textbtn" onclick="answer(-1)">还不认识，看看答案</button></p>`
}
gamePanel(body)
if(m===7&&innerWidth>760)$('#entry').focus()
}
function typeChar(i){let r=run;if(r.busy||r.order.includes(i))return;fx("tap");r.order.push(i);$('#key'+i).disabled=true;$('#key'+i).classList.add('used');$('#entry').value+=r.letters[i]}
function undo(){let i=run.order.pop();if(i===undefined)return;$('#key'+i).disabled=false;$('#key'+i).classList.remove('used');$('#entry').value=$('#entry').value.slice(0,-1)}
function reveal(){run.assist=true;$('#listen').textContent=run.w.en+' · 答题后将加入错词本'}
function hint(){let r=run;r.assist=true;let input=$('#entry').value.toLowerCase(),k=0;while(k<input.length&&input[k]===r.w.en[k])k++;$('#hint').textContent='正确开头为 '+r.w.en.slice(0,k+1)+'…  使用提示后此词需重练'}
function submitWord(){let v=$('#entry').value.trim().toLowerCase(),w=run.w;if(!v)return msg('请先拼出单词');run.guess=v;answer(accepts(w,v)?w.id:-2)}
document.addEventListener('keydown',e=>{
if(!run||run.special||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
if($('#entry')){
if(e.key==='Enter'){e.preventDefault();submitWord()}
else if(run.m===1&&e.key==='Backspace'){e.preventDefault();undo()}
else if(run.m===1&&/^[a-z]$/i.test(e.key)){e.preventDefault();let i=run.letters.findIndex((a,i)=>a===e.key.toLowerCase()&&!run.order.includes(i));if(i>=0)typeChar(i)}
}else if($('#next')&&e.key==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();next()}
else if(/^[1-4]$/.test(e.key)&&$('#opt0'))$('#opt'+(Number(e.key)-1)).click()
})
function answer(id){
let r=run;if(!r||r.busy)return;r.busy=true;stopVoice()
let w=r.w,ok=id===w.id,full=ok&&!r.assist
if(full){r.hits++;r.gain+=2}else r.wrong.add(w.id)
r.n++;record(w,ok,r.assist);progressSail(r,w,full);markAnswer(full)
gamePanel(`<div class="answer mt ${full?'':'wrong'}"><div class="between"><div class="correctmark">${full?'答对了！ +2 金币':ok?'提示后答对，稍后再练':id===-1?'把这个词记下来':'再记一次'}</div>${icon(full?'star':'book',30)}</div>
${!ok&&id>=0?'<p>你选了 '+words[id].en+' · '+words[id].meaning+'</p>':''}${id===-2?'<p id="guess" style="overflow-wrap:anywhere"></p>'+spellNote(w,r.guess):''}
<div class="between"><p class="bigword">${w.en} ${soundButton(w)}</p><button class="textbtn" onclick="favHere(${w.id},this)">${state.fav[w.id]?'★ 已收藏':'☆ 收藏'}</button></div><b>${w.cn}</b><p>${w.def}</p><p><b>搭配　${w.phrase}</b></p><p>${sentence(w)} <button class="miniicon" aria-label="朗读例句" onclick="speak(${w.id},true)">${icon('sound',18)}</button></p><p class="muted">${w.zh}</p></div>${btn(r.n===r.items.length?'查看结果':'下一题','next()','wide mt','id="next"')}`)
if(id===-2)$('#guess').textContent='你的拼写　'+r.guess
$('#next').focus({preventScroll:true})
}
function next(){stopVoice();if(run.n===run.items.length){if(run.sailing)endSail();else finish()}else question()}
function retry(){let a=run.wrong.size?[...run.wrong].map(i=>words[i]):run.pool;start(4,false,shuffle(a))}
function replay(){let r=run;start(r.mode,r.story,r.review&&!r.free?r.pool:null,r.free)}
function finish(){
let r=run,g=games[r.mode],first=r.story&&progress()===r.mode,win=r.mode===0||r.mode===5||r.hits>=Math.ceil(.75*r.items.length),p=topic()
r.busy=true
if(first&&win){state.levels[p]++;state.coins+=10;r.gain+=10}
let stat='独立答对 '+r.hits+' / '+r.items.length
if(r.mode===0||r.mode===5){
let score=r.mode===0?+((Date.now()-r.started)/1000+r.penalty).toFixed(1):r.flips,k=(r.source==='chapter'?p:r.source+'-'+r.items.length)+'-'+r.mode,unit=r.mode===0?' 秒':' 次翻牌'
state.times[k]=Math.min(score,state.times[k]||Infinity)
stat='本轮 '+score+unit+' · 最佳 '+state.times[k]+unit
}
save();draw();celebrate(win)
let title=r.review?'复习完成':win?r.story?r.mode===4?'宝箱开启！':'闯关成功！':'练习完成':'再接再厉'
let desc=r.story&&!win?'独立答对至少 6 题即可通关，提示题需重练。':first&&win?r.mode===4?'本章已完成，去下一章看看吧！':'已解锁「'+games[r.mode+1][1]+'」':r.review?'独立答对的词已移出错词本。':'本轮练习已记录。'
let actions=''
if(r.wrong.size)actions+=btn('重练本轮错词 · '+r.wrong.size,'retry()','green')
if(r.story&&win)actions+=btn(r.mode<4?'进入下一关':'选择其他章节',r.mode<4?'openStage('+(r.mode+1)+')':'chapters()','')
actions+=btn(r.story&&!win?'重新挑战':'再玩一次','replay()',r.story&&!win?'':'soft')+btn(r.review&&!r.free?'返回单词本':r.story?'返回地图':'返回游戏厅',r.review&&!r.free?'book()':r.story?'home()':'arcade()')
gamePanel(`<div class="center result mt">${icon(win?r.mode===4?'chest':'star':'cat',64)}<h2>${title}</h2><p class="space"><b>${stat}　${icon('coin',21)} +${r.gain}</b></p><p class="muted">${desc}</p>${cardSummary(r)}</div><div class="stack mt">${actions}</div>`)
}
if(!storage)msg('此浏览器仅能在本次打开期间保存进度')
