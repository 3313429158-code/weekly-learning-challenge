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
const defaults=()=>({topic:0,decks:{},reverse:false,levels:Array(themes.length).fill(0),coins:0,sound:true,showIPA:true,miss:{},due:{},seen:{},fav:{},times:{},days:{},scarf:0,unlocked:[0],buddy:0,meals:[0,0,0],food:1,points:0,bests:{}})
let state=defaults(),storage=true,run=null,nav=0,tab='all',query='',bookTheme=0,bookUnit=-1,notice,audioCtx,voice,seq=0
const key='wordIslet.atlas.640.1'
state=loadProfile()
while(state.levels.length<studyGroups.length)state.levels.push(0)
if(!studyGroups[state.topic])state.topic=0
const day=()=>{let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function save(){return persist()}
const topic=()=>state.topic, progress=()=>state.levels[topic()], current=()=>Math.min(4,progress()), group=()=>words.filter(w=>w.topic===topic()), pad=x=>String(x).padStart(2,'0')
const unit=()=>studyGroups[topic()]
const activeTheme=()=>unit().theme
const themeName=()=>topicNames[activeTheme()]
const nextUnit=()=>groupsFor(activeTheme()).find(g=>g.unit===unit().unit+1)
const nextGroupAction=()=>nextUnit()?'chooseTopic('+nextUnit().id+',false)':'chapters()'
const themeSeen=t=>topicWords(t).filter(w=>state.seen[w.id]).length
const themeStages=t=>groupsFor(t).reduce((sum,g)=>sum+state.levels[g.id],0)
const shuffle=arr=>{let a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const due=()=>words.filter(w=>!state.skip[w.id]&&state.due[w.id]?.date<=day()), errors=()=>words.filter(w=>state.miss[w.id])
const btn=(title,action,kind='soft',extra='')=>'<button class="btn '+kind+'" onclick="'+action+'" '+extra+'>'+title+'</button>'
function msg(t){clearTimeout(notice);(box.open?box:document.body).append(toast);toast.textContent=t;toast.className='show';notice=setTimeout(()=>toast.className='',2600)}

// Keep answer text out of listening and dictation prompts, including accessible names.
const phonetic=w=>`<span class="ipa" lang="${state.accent?'en-US':'en-GB'}-fonipa" dir="ltr">/${activeIPA(w)}/</span>`
const wordFace=w=>`<span class="word-face"><span lang="en-GB">${w.en}</span>${phonetic(w)}</span>`
const soundButton=(w,withIPA=true)=>`<button type="button" class="pronounce" aria-label="朗读单词" title="播放${state.accent?'美式':'英式'}发音" aria-pressed="false" onclick="speak(${w.id},this)">${withIPA?phonetic(w):''}${icon('sound',21)}</button>`
const headword=w=>`<div class="headword"><h3 lang="en-GB">${w.en}</h3>${soundButton(w)}</div>`
function ipaSwitch(){
  return `<button type="button" class="ipa-switch" role="switch" aria-checked="${state.showIPA}" onclick="toggleIPA(this)">${state.accent?"美式":"英式"}音标<span aria-hidden="true"></span></button>`
}
function toggleIPA(button){
  state.showIPA=!state.showIPA
  box.classList.toggle('no-ipa',!state.showIPA)
  button.setAttribute('aria-checked',String(state.showIPA))
  save()
}
const scarves=[['莓果红','#ff6351','#ad4d32',0],['薄荷绿','#64efbb','#25785e',25],['晴空蓝','#68ceff','#305ab4',60],['葡萄紫','#cf96ff','#71479e',120],['星芒金','#ffef53','#ed8118',200]]
function cat(size,index=state.scarf,id=state.buddy,hat=worn14(id)){
let [,front,side]=scarves[index]
let kitty=icon('cat',size)
if(id===1)kitty=kitty.replaceAll('#392934','#1e1f32').replaceAll('#fffdf0','#70718a').replaceAll('#ffe1ad','#565471').replaceAll('#ffb842','#4b475c').replaceAll('#ec7832','#383349')
if(id===2)kitty=kitty.replaceAll('#ffb842','#ffe9bf').replaceAll('#ec7832','#ebbc91').replaceAll('#ffe1ad','#fff1d3')
return hat14(kitty.replaceAll('#ff6351',front).replaceAll('#ad4d32',side),hat)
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
header.innerHTML='<button class="brand" onclick="home()">'+cat(44)+'词屿冒险</button><nav>'+['冒险地图','游戏厅','单词本'].map((n,i)=>'<button class="nav '+(nav===i?'on':'')+'" onclick="'+['home()','arcade()','book()'][i]+'">'+icon(['map','pad','book'][i],25)+n+'</button>').join('')+'</nav><div class="row right"><button class="square friend" title="我的小猫" aria-label="我的小猫" onclick="cottage()">'+icon('heart',23)+(state.food?'<i></i>':'')+'</button><button class="pill"  title="用金币给小猫换围巾" aria-label="金币、衣橱与冒险记录" onclick="records()">'+icon('coin',25)+state.coins+'</button><button class="square" title="切换答题音效" aria-label="答题音效" aria-pressed="'+state.sound+'" onclick="toggleSound()">'+icon(state.sound?'sound':'mute',24)+'</button></div>'
}
function toggleSound(){state.sound=!state.sound;if(state.sound&&!fxLevel())state.fxLevel=55;setFxUI();showAmbient();applyWorld();ping();msg('答题音效已'+(state.sound?'开启':'关闭'))}
function isDusk(){
  const hour=new Date().getHours()
  return state.dusk??(hour>=18||hour<6)
}
function skySwitch(){
  const night=isDusk(),name=night?'切换到白天':'切换到夜景'
  return '<button class="panel sky-switch" onclick="changeSky()" aria-label="'+name+'" title="'+name+'">'+icon(night?'sun':'moon',26)+'</button>'
}
function changeSky(){
  state.dusk=!isDusk()
  save();draw();sfx(state.dusk?'heart':'drop')
  world.querySelector('.sky-switch')?.focus({preventScroll:true})
}
function lanterns(){
  return '<i class="meteor"></i>'+Array.from({length:14},(_,j)=>'<i class="firefly" style="left:'+(5+(j*137)%89)+'%;top:'+(41+(j*23)%32)+'%;animation-delay:'+(-j*.7)+'s"></i>').join('')
}
function draw(){
applyWorld();world.classList.toggle('dusk',isDusk())
header.classList.toggle('dusk',isDusk())
drawHeader()
let p=progress(),c=current(),g=games[c]
world.innerHTML=`<section class="scene" aria-label="关卡地图">${worldLayers()}<span class="meadow-life" aria-hidden="true"><i class="butterfly"></i><i class="butterfly peach"></i><i class="butterfly aqua"></i><i class="stream"></i>${isDusk()?lanterns():''}</span>${[[6,58],[22,52],[40,43],[56,66],[72,39],[80,54],[90,43],[22,70],[41,61],[63,52]].map(([x,y],i)=>'<i class="glint" style="left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.43+'s"></i>').join('')}${[[14,62],[31,49],[49,58],[67,45],[84,41]].map(([x,y],i)=>{
let locked=i>p,done=i<p
return `<button class="stage ${locked?'locked':done?'done':'current'}" style="left:${x}%;top:${y}%" onclick="openStage(${i})" aria-label="第${i+1}关 ${games[i][1]} ${locked?'未解锁':done?'已完成':'开始'}">${i===c?'<span class="pet">'+cat(80)+'</span>':''}<span class="disc">${icon(games[i][0],45)}<span class="badge">${locked?icon('lock',28):done?icon('star',30):''}</span></span><span class="label">${games[i][1]}</span></button>`
}).join('')}</section>
<button class="panel chapter" onclick="chapters()"><div class="between"><span class="eyebrow">词屿 · 主题 ${pad(activeTheme()+1)}</span><span class="switch">换主题 <i class="chev"></i></span></div><h1>${themeName()}</h1><span class="world-title">${lands[activeTheme()][0]}</span><div class="unit-line"><b>${unit().name}</b><span>第 ${unit().unit+1}/${groupsFor(activeTheme()).length} 组</span></div><div class="row"><div class="progress">${[0,1,2,3,4].map(i=>'<i class="'+(i<p?'lit':'')+'"></i>').join('')}</div><span class="count">${p}/5</span></div></button>
${dayBadge()}<div class="map-study">${skySwitch()}${ambienceButton()}<button class="panel card-launch" onclick="openCards(topic())">${icon('pair',30)}<span>${state.decks[topic()]?'继续背词':'背词卡'}</span></button></div>
<div class="panel mission row">${icon(p===5?'chest':'flag',48)}<div class="questtext"><h2>${p===5?'本组宝箱已开启':'第 '+pad(c+1)+' 关 · '+g[1]}</h2><p>${p===5?'已完成本组 8 个词的挑战':g[3]+' · 8 词'}</p></div>${btn(p===5?(nextUnit()?'下一组':'换主题'):'开始闯关',p===5?nextGroupAction():'openStage('+c+')','primary')}</div>`
}
function home(){let from=run?.landFrom;seq++;stopVoice();run=null;nav=0;document.body.append(toast);toast.className='';box.close();draw();if(from!=null)stageLanding(from)}
box.addEventListener('cancel',e=>{e.preventDefault();home()})
box.addEventListener('click',e=>{if(e.target===box){let b=box.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)home()}})
function panel(name,sprite,body,which=0,withIPA=false){
stopBreeze()
box.classList.remove('paused-game')
document.body.append(toast);toast.className=''
if(nav!==which){nav=which;drawHeader()}
box.classList.toggle('no-ipa',!state.showIPA)
box.innerHTML=`<div class="modalhead between"><h2 class="row" id="title">${icon(sprite,30)}${name}</h2>${withIPA?ipaSwitch():''}${run&&!run.tour&&!run.side?fxButton():''}<button class="square close" aria-label="返回地图" onclick="home()">×</button></div><div class="content">${body}</div>`
if(!box.open)box.showModal();box.scrollTop=0
}
function chooseTopic(i,a){state.topic=i;save();home();if(a)arcade()}
function openStage(i){
if(i>progress())return panel(games[i][1],games[i][0],`<div class="stack center">${iconWrap('lock',44)}<h3>第 ${pad(i+1)} 关尚未解锁</h3><p>${games[i][3]}。先通过上一关，或去游戏厅单独试玩。</p>${btn('挑战第 '+(progress()+1)+' 关','start('+progress()+',true)','')}${btn('自由试玩','start('+i+')')}</div>`)
start(i,true)
}
const iconWrap=(s,n)=>'<div class="center">'+icon(s,n)+'</div>'
function arcade(){playroom(0)}
function records(){
let t=state.times[topic()+'-0']
panel('冒险记录','coin',`<div class="grid">${[['可用金币',state.coins],['练过的词',Object.keys(state.seen).length+' / '+words.length],['通关数',state.levels.reduce((a,b)=>a+b,0)+' / '+(themes.length*5)],['学习天数',Object.keys(state.days).length+' 天']].map(([n,v])=>'<div class="tile center"><span class="muted">'+n+'</span><b>'+v+'</b></div>').join('')}</div>${dressRoom()}<div class="stack mt"><p>本组消消乐最快纪录　<b>${t?t+' 秒':'暂无'}</b></p><p class="muted">答对得 2 金币，每关首次通关再得 10 金币。答错会收入错词本，复习答对后移出。学习进度保存在当前浏览器。</p>${btn('查看待复习词 · '+due().length,"openDue()","")}</div>`)
}
function canRetire13(r,w){
 if(r.plan==='two')return r.m===7&&!r.wrong.has(w.id)
 return true
}
function openDue(){book('due')}
function openThemeBook(t,g=-1){book('all',t,g)}
function book(t='all',theme=-1,groupId=-1){
  seq++;stopVoice();run=null;tab=t;query='';bookTheme=theme;bookUnit=groupId
  panel('单词本','book',`<div class="between book-head"><button class="textbtn" onclick="daily()">今日计划</button>${accentButton()}<button class="textbtn" onclick="backupScreen()">存档管理</button></div><div class="tabs" id="filters"></div><div class="book-selects space"><label>学习主题<select id="book-theme" onchange="setBookTheme(Number(this.value))" aria-label="选择学习主题"><option value="-1">全部 ${words.length} 词</option>${topicNames.map((name,i)=>`<option value="${i}" ${bookTheme===i?'selected':''}>${name} · ${topicWords(i).length} 词</option>`).join('')}</select></label><label>学习小组<select id="book-unit" onchange="bookUnit=Number(this.value);listWords()" aria-label="选择学习小组"></select></label></div><input id="search" type="search" autocomplete="off" class="entry" placeholder="搜索英文、中文、搭配或音标" aria-label="搜索单词" oninput="query=this.value;listWords()"><div id="summary" class="space"></div><section id="list"></section>`,2,true)
  if(bookTheme===-1)$('#book-theme').value='-1'
  listWords()
}
function setBookTheme(t){bookTheme=t;bookUnit=-1;listWords()}
function filterWords(pool=words){return pool.filter(w=>(bookTheme===-1||themeFor(w.topic)===bookTheme)&&(bookUnit===-1||w.topic===bookUnit)&&({all:true,miss:!!state.miss[w.id],due:!state.skip[w.id]&&state.due[w.id]?.date<=day(),fav:!!state.fav[w.id],skip:!!state.skip[w.id]})[tab]&&(w.en+' '+w.cn+' '+w.phrase+' '+w.ipa+' '+usIPA[w.id]+' '+phraseCN[w.id]).includes(query.trim().toLowerCase().replaceAll('/','')))}
function favourite(i){
 state.fav[i]=!state.fav[i];save()
 const button=box.querySelector('[aria-label="收藏 '+words[i].en+'"]')
 if(button&&tab!=='fav'){button.style.filter=state.fav[i]?'none':'grayscale(1) opacity(.45)';button.setAttribute('aria-pressed',String(state.fav[i]));sfx(state.fav[i]?'heart':'undo')}
 else listWords(bookPage)
}
let bookPage=0
const bookOrder=topicNames.flatMap((_,i)=>groupsFor(i)).flatMap(g=>words.slice(g.id*8,g.id*8+8))
function changePage(n){stopVoice();listWords(n);box.scrollTop=0}
function listWords(page=0){
  stopVoice()
  $('#book-unit').innerHTML=bookTheme===-1?'<option value="-1">所有小组</option>':`<option value="-1">本主题全部 ${topicWords(bookTheme).length} 词</option>${groupsFor(bookTheme).map(g=>`<option value="${g.id}">${g.unit+1}. ${g.name} · 8 词</option>`).join('')}`
  $('#book-unit').disabled=bookTheme===-1;$('#book-unit').value=String(bookUnit)
  $('#filters').innerHTML=Object.entries({all:'词库',miss:'错词 '+errors().length,due:'待复习 '+due().length,fav:'收藏',skip:'跳过'}).map(([k,l])=>`<button class="${tab===k?'on':''}" onclick="tab='${k}';listWords()">${l}</button>`).join('')
  let list=filterWords(bookOrder),label=bookTheme===-1?'全部主题':bookUnit===-1?topicNames[bookTheme]:studyGroups[bookUnit].name
  $('#summary').innerHTML=`<div class="between"><span class="muted">${label} · ${list.length} 词</span>${list.length?btn('随机复习 '+Math.min(list.length,8)+' 词','review()','green'):''}</div>${tab==='due'?'<p class="muted mt">按正确率和答题用时调整复习间隔。错词可立即重练。</p>':''}`
  if(tab==='miss'&&difficult13().length)$('#summary').innerHTML+=drillLink13()
  const pageSize=40,pages=Math.ceil(list.length/pageSize)
  bookPage=Math.max(0,Math.min(page,pages-1))
  const pager=pages<2?'':`<div class="atlas-tabs pager"><button onclick="changePage(${bookPage-1})" ${bookPage?'':'disabled'}>上一页</button><select aria-label="跳转页码" onchange="changePage(Number(this.value))">${Array.from({length:pages},(_,i)=>`<option value="${i}" ${i===bookPage?'selected':''}>第 ${i+1} / ${pages} 页</option>`).join('')}</select><button onclick="changePage(${bookPage+1})" ${bookPage+1<pages?'':'disabled'}>下一页</button></div>`
  list=list.slice(bookPage*pageSize,bookPage*pageSize+pageSize)
  const wordArticle=w=>`<article class="listword"><div class="between">${headword(w)}<button aria-label="收藏 ${w.en}" aria-pressed="${!!state.fav[w.id]}" class="miniicon" onclick="favourite(${w.id})" style="filter:${state.fav[w.id]?'none':'grayscale(1) opacity(.45)'}">${icon('star',24)}</button></div>${w.cn} ${state.miss[w.id]?'<span class="no mini">错过 '+state.miss[w.id]+' 次</span>':''}<details><summary>${w.phrase}</summary><p>${w.def}</p><p>${sentence(w)}</p><p class="muted">${w.zh}</p>${knowledge(w)}${deepNote(w)}</details></article>`
  const blocks=[...new Set(list.map(w=>studyGroups[w.topic]))].map(g=>{
    let subset=list.filter(w=>w.topic===g.id)
    if(!subset.length)return ''
    return `<section class="word-group"><div class="between group-head"><div><b>${bookTheme===-1?topicNames[g.theme]+' · ':''}${g.name}</b><p class="muted">${subset.length} 词 · 练过 ${subset.filter(w=>state.seen[w.id]).length}/${subset.length}</p></div>${tab==='all'?'<div class="row book-actions">'+btn(state.decks[g.id]?'继续背':'背词卡','openCards('+g.id+')','soft')+btn('去闯关','chooseTopic('+g.id+',false)','gold')+'</div>':''}</div>${subset.map(wordArticle).join('')}</section>`
  }).join('')
  $('#list').innerHTML=list.length?pager+blocks+pager+'<a class="credits" href="NOTICE.txt" target="_blank" rel="noopener">英美音标数据说明</a>':'<p class="center muted mt">'+({miss:'这里暂时没有错词。',due:'今天暂时没有待复习的词。',skip:'暂时没有跳过的词。',fav:'点单词旁边的星星就能收藏。',all:'没有找到匹配的词，试试切换到全部主题。'})[tab]+'</p>'
}
function review(){start(4,false,shuffle(filterWords()).slice(0,8))}
function sentence(w,inline=true){return '<span lang="en-GB">'+w.s.replace('_','<b class="highlight">'+w.en+'</b>')+'</span>'+(inline?' '+exampleButton(w):'')}
function exampleLine(w,prefix=''){return '<div class="example-line"><b>'+prefix+w.phrase+' · '+phraseCN[w.id]+'</b>'+exampleButton(w)+'</div><p>'+sentence(w,false)+'</p>'}
function record(w,correct,assisted=false){
let i=w.id,d=day(),s=state.due[i]
traceAnswer(w,correct&&!assisted)
if(!correct||assisted){state.miss[i]=(state.miss[i]||0)+1;state.due[i]={level:-1,date:d}}
else{
state.coins+=2;state.points++;if(state.points%5===0)state.food++

if(run.review&&canRetire13(run,w)){if(run.plan==='two')run.cleared.push(i);delete state.miss[i]}
}
save();drawHeader()
}
function start(mode,story=false,custom=null,plan=null){
seq++;stopVoice()
let pool=custom||group(),items=shuffle(pool),types=mode===4?(custom?shuffle([2,3,7,3,7,2,3,7]):[2,3,1,2,3,1,7,7]):items.map(()=>mode)
run={mode,story,plan,review:!!custom,pool,items,types,n:0,hits:0,wrong:new Set(),started:Date.now(),gain:0,round:0,busy:false,flips:0,penalty:0}
prepareDaily(run);startWatch();if(mode===0||mode===5)board();else question()
}
function gamePanel(body,withIPA=true){
let r=run,g=games[r.mode],total=r.items.length
panel(r.plan==='two'?'错词再挑战':r.plan==='read'?'读后测验':r.plan!=null?'今日练习':r.review?'复习挑战':(r.story?'<span class="stage-num">第 '+pad(r.mode+1)+' 关 · </span>':'')+g[1],g[0],`<div class="row"><div class="progressbar"><i id="bar" style="width:${r.n/total*100}%"></i></div><b id="counter">${r.n} / ${total}</b><span class="tag" id="streak">${r.story?(r.mode===0?'主线':'答对 6 题通关'):r.plan==='two'?(r.n<r.pool.length?'先辨义':'再默写'):r.review?'复习':'自由练习'}</span></div>${body}`,r.story?0:r.review?2:1,withIPA)
}
function later(f,ms){let id=seq;setTimeout(()=>{if(seq===id&&run)f()},ms)}
function board(){
let r=run,blind=r.mode===5,part=r.items.slice(r.round*4,r.round*4+4)
r.deck=shuffle(part.flatMap(w=>[{w,en:true},{w,en:false}]));r.first=null;r.busy=false
gamePanel(`<div class="between space"><span class="muted">${blind?'翻开词卡，找出中英文配对':'依次点选配对的英文和中文'}</span><b class="mini">第 ${r.round+1} / 2 轮</b></div><div class="grid tiles">${r.deck.map((v,i)=>`<button class="tile ${blind?'back':''}" id="card${i}" onclick="pick(${i})" aria-label="${blind?'卡片 '+(i+1):v.en?v.w.en:v.w.meaning}">${blind?icon('star',24):v.en?wordFace(v.w):v.w.meaning}</button>`).join('')}</div><div class="between mt"><span id="feedback" class="muted" aria-live="polite">每次匹配成功获得 2 金币</span><b id="clock"></b></div>`)
clock()
}
function clock(){if(run&&$('#clock'))$('#clock').textContent=run.mode===5?run.flips+' 次翻牌':((Date.now()-run.started)/1000+run.penalty).toFixed(1)+' s'}
setInterval(clock,120)
function pick(i){
let r=run,a=r.first,v=r.deck[i],el=$('#card'+i),blind=r.mode===5
if(r.busy||el.disabled)return
function cover(k){let b=$('#card'+k);b.className='tile'+(blind?' back':'');if(blind){b.innerHTML=icon('star',24);b.ariaLabel='卡片 '+(k+1)}}
if(a===i){if(!blind){cover(i);r.first=null}return}
if(blind){r.flips++;el.innerHTML=v.en?wordFace(v.w):v.w.meaning;el.ariaLabel=v.en?v.w.en:v.w.meaning}
el.className='tile selected'
if(blind)animateNode(el,[{transform:'perspective(400px) rotateY(75deg)'},{transform:'perspective(400px) rotateY(-6deg)',offset:.78},{transform:'none'}],222)
if(a===null){r.first=i;sfx(blind?'flip':'tick');return}
let u=r.deck[a],other=$('#card'+a)
if(!blind&&u.en===v.en){cover(a);r.first=i;sfx('tick');return}
let ok=v.w.id===u.w.id;r.busy=true;sfx(ok?'match':'no')
for(let b of [el,other])b.className='tile '+(ok?'good':'bad')
if(ok){
matched(other,el);glitter(el);glitter(other);r.n++;r.gain+=2;record(v.w,true);if(!r.wrong.has(v.w.id))r.hits++
$('#feedback').innerHTML=`${v.w.en} ${phonetic(v.w)} · ${v.w.meaning}  +2`
$('#counter').textContent=r.n+' / 8';$('#bar').style.width=r.n*12.5+'%'
}else{
if(!blind){let w=u.en?u.w:v.w;r.wrong.add(w.id);record(w,false);r.penalty+=1;$('#feedback').innerHTML=`${w.en} ${phonetic(w)} 意为「${w.meaning}」  +1 秒`}
else $('#feedback').textContent='记住它们的位置，再翻两张'
}
later(()=>{r.first=null;r.busy=false
if(ok){for(let b of [el,other]){b.className='tile hidden';b.disabled=true}
if(r.n===8)finish();else if(r.n===4){r.round++;board()}}
else{cover(a);cover(i)}},ok?390:blind?1080:760)
}
const closePairs=[["similarity","parallel"],["apparent","potential"],["tentative","potential"],["infancy","adolescence","adulthood"],["expense","overheads"],["quotation","specification"],["renewable","sustainable"],["pollution","contamination"],["precision","accuracy"],["flexibility","coordination"],["suggest","argue"],["apparent","evident"],["furthermore","likewise"],["demonstrate","establish","indicate"],["examine","evaluate","identify"],["tendency","preference"],["petition","consultation"],["commission","allowance"],["refund","deposit"],["advocate","policy"],["strain","recovery"],["quotation","invoice"],["stagnate","recover"],["decrease","increase"],["consensus","referendum"],["surcharge","warranty"],["implication","premise"]]
const distinctClue=(w,v)=>!closePairs.some(pair=>pair.includes(w.en)&&pair.includes(v.en))
// Translated context disambiguates short example frames with several plausible completions.
function usageClue(w){return w.id>=640?'<p class="usage-clue">'+w.zh+'</p>':''}
function question(test=false){
stopVoice();if(run.plan==='new'&&!test){run.busy=true;return newPreview(run.items[run.n])}
startWatch()
let r=run,w=r.items[r.n],m=r.types[r.n]
r.busy=false;r.assist=false;r.w=w;r.m=m
let body='<div class="between space"><span class="tag">'+games[m][1]+'</span><span class="muted">'+themes[w.topic]+'</span></div>'
if(m===1||m===7){
let letters=shuffle([...w.en]);if(letters.join('')===w.en)letters.reverse()
r.letters=letters;r.order=[]
body+=`<div class="center stack"><div><div class="bigword prompt">${w.cn} ${soundButton(w,m===1)}</div><p class="muted">${m===1?'点击字母或用键盘输入，共 '+w.en.length+' 个字母':w.phrase.replace(new RegExp('\\b'+w.en+'(?=s?\\b)','i'),'_____')}</p></div>
<input id="entry" class="entry typed" ${m===1?'readonly':''} inputmode="text" placeholder="${m===1?'点击下方字母':'输入英文单词'}" aria-label="拼写答案" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
${m===1?'<div class="keys">'+letters.map((ch,i)=>`<button class="tile" id="key${i}" onclick="typeChar(${i})">${ch}</button>`).join('')+'</div>':''}
<div class="between"><button class="textbtn" onclick="hint()">提示</button>${m===1?'<button class="textbtn" onclick="undo()">退一格</button>':''}<button class="textbtn" onclick="answer(-1)">看答案</button></div><p class="muted" id="hint"></p>${btn('确认拼写','submitWord()','wide')}</div>`
}else{
let opts=shuffle([w,...shuffle(words.filter(v=>v.topic===w.topic&&v.id!==w.id&&(m!==3||distinctClue(w,v)))).slice(0,3)])
if(m===6)body+='<div class="center"><button class="tile" onclick="speak('+w.id+',this)">'+icon('sound',40)+'<b>点击播放英语发音</b></button><p id="listen" class="mt"><button class="textbtn" onclick="reveal()">听不到？显示单词</button></p></div>'
else body+=`<p class="muted">${m===2?'哪个词符合下面的英文解释？':'选出最符合语境的单词'}</p><div class="question">${m===2?w.def:w.s.replace('_','<span class="highlight">_____</span>')}</div>${m===3?usageClue(w):''}`
body+=`<div class="grid mt">${opts.map((v,i)=>`<button class="tile" id="opt${i}" onclick="answer(${v.id})">${m===6?v.meaning:wordFace(v)}</button>`).join('')}</div><p class="center mt"><button class="textbtn" onclick="answer(-1)">还不认识，看看答案</button></p>`
}
gamePanel(body,m!==7&&m!==6)
if(m===7&&innerWidth>760)$('#entry').focus()
}
function typeChar(i){let r=run;if(r.busy||r.order.includes(i))return;sfx('tick');r.order.push(i);$('#key'+i).disabled=true;$('#key'+i).classList.add('used');$('#entry').value+=r.letters[i];animateNode($('#entry'),[{borderColor:'#68b789',background:'#eafae9'},{background:'#fff'}],200)}
function undo(){let i=run.order.pop();if(i===undefined)return;sfx('undo');$('#key'+i).disabled=false;$('#key'+i).classList.remove('used');$('#entry').value=$('#entry').value.slice(0,-1)}
function reveal(){run.assist=true;$('#listen').innerHTML=wordFace(run.w)+'答题后将加入错词本'}
function hint(){let r=run;r.assist=true;let input=$('#entry').value.toLowerCase(),k=0;while(k<input.length&&input[k]===r.w.en[k])k++;$('#hint').innerHTML=(r.m===7?phonetic(r.w)+'　':'')+'正确开头为 '+r.w.en.slice(0,k+1)+'…  使用提示后此词需重练'}
const alternateSpellings={enrol:'enroll',civilisation:'civilization',harbour:'harbor',catalogue:'catalog',customise:'customize',scrutinise:'scrutinize',synthesise:'synthesize',contextualise:'contextualize',marginalise:'marginalize',scepticism:'skepticism',practise:'practice',summarise:'summarize',centre:'center',licence:'license',labour:'labor',rumour:'rumor',programme:'program',theatre:'theater',defence:'defense',organise:'organize',criticise:'criticize',recognise:'recognize',emphasise:'emphasize',cancelled:'canceled',honour:'honor',neighbour:'neighbor',authorise:'authorize',authorised:'authorized',minimise:'minimize',counselling:'counseling',grey:'gray',aluminium:'aluminum',specialised:'specialized',tyre:'tire',apologise:'apologize',colourful:'colorful',neighbourhood:'neighborhood',instalment:'installment',resume:'résumé',analyse:'analyze',wellbeing:'well-being',offence:'offense',behaviour:'behavior',enrolment:'enrollment',memorise:'memorize',urbanisation:'urbanization',prioritise:'prioritize',mechanisation:'mechanization',fertiliser:'fertilizer',artefact:'artifact',ageing:'aging',marginalised:'marginalized',judgement:'judgment',enquiry:'inquiry',dispatch:'despatch',reoffend:'re-offend'}
const correctWord=(v,en)=>v===en||v===alternateSpellings[en]
function submitWord(){if(!run||run.busy)return;let v=$('#entry').value.trim().toLowerCase(),w=run.w;if(!v)return msg('请先拼出单词');run.guess=v;answer(correctWord(v,w.en)?w.id:-2)}
document.addEventListener('keydown',e=>{
if(!run||run.side||run.special||run.tour||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
if($('#entry')&&!run.busy){
if(e.key==='Enter'){e.preventDefault();submitWord()}
else if(run.m===1&&e.key==='Backspace'){e.preventDefault();undo()}
else if(run.m===1&&/^[a-z]$/i.test(e.key)){e.preventDefault();let i=run.letters.findIndex((a,i)=>a===e.key.toLowerCase()&&!run.order.includes(i));if(i>=0)typeChar(i)}
}else if($('#next')&&e.key==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();next()}
else if(/^[1-4]$/.test(e.key)&&$('#opt0'))$('#opt'+(Number(e.key)-1))?.click()
})
function answer(id){
let r=run;if(r.busy)return;r.busy=true;stopVoice()
let w=r.w,ok=id===w.id,full=ok&&!r.assist
if(full){r.hits++;r.gain+=2}else r.wrong.add(w.id)
r.n++;record(w,ok,r.assist);sfx(full?'yes':ok||id===-1?'page':'no')
gamePanel(`<div class="answer mt ${full?'':'wrong'}"><div class="between"><div class="correctmark">${full?'答对了！ +2 金币':ok?'提示后答对，稍后再练':id===-1?'把这个词记下来':'再记一次'}</div>${icon(full?'star':'book',30)}</div>
${!ok&&id>=0?'<p>你选了 '+words[id].en+' '+phonetic(words[id])+' · '+words[id].meaning+'</p>':''}${id===-2?'<p id="guess" style="overflow-wrap:anywhere"></p>':''}
${headword(w)}<b>${w.cn}</b><p>${w.def}</p>${exampleLine(w,'搭配　')}<p class="muted">${w.zh}</p></div>${btn(r.n===r.items.length?'查看结果':'下一题','next()','wide mt','id="next"')}`)
if(full)glitter($('.correctmark'));if(id===-2)spellFeedback(r.guess,w.en)
$('#next').focus({preventScroll:true})
}
function spellFeedback(guess,answer){
  const el=$('#guess')
  el.textContent='你的拼写　'
  let n=0
  while(n<guess.length&&guess[n]===answer[n])n++
  el.append(document.createTextNode(guess.slice(0,n)))
  const miss=document.createElement('mark')
  miss.textContent=guess[n]||'＿';el.append(miss,document.createTextNode(guess.slice(n+1)))
  const tip=document.createElement('small')
  tip.textContent=n===answer.length?'末尾多写了字母':'第 '+(n+1)+' 位应为 '+answer[n]
  el.append(tip)
}
function next(){stopVoice();if(run.n===run.items.length)finish();else question()}
function retry(){let a=run.wrong.size?[...run.wrong].map(i=>words[i]):run.pool;start(4,false,shuffle(a))}
function replay(){let r=run;start(r.mode,r.story,r.review?r.pool:null)}
function finish(){
if(['two','read'].includes(run.plan))return complete13(run)
let r=run,g=games[r.mode],first=r.story&&progress()===r.mode,win=r.mode===0||r.mode===5||r.hits>=Math.ceil(.75*r.items.length),p=topic()
r.busy=true
if(first&&win){r.landFrom=progress();state.levels[p]++;state.coins+=10;r.gain+=10}
let stat='独立答对 '+r.hits+' / '+r.items.length
if(r.mode===0||r.mode===5){
let score=r.mode===0?+((Date.now()-r.started)/1000+r.penalty).toFixed(1):r.flips,k=p+'-'+r.mode,unit=r.mode===0?' 秒':' 次翻牌'
state.times[k]=Math.min(score,state.times[k]||Infinity)
stat='本轮 '+score+unit+' · 最佳 '+state.times[k]+unit
}
save();draw();if(!win)ping(false)
let title=r.plan!=null?'本轮完成':r.review?'复习完成':win?r.story?r.mode===4?'宝箱开启！':'闯关成功！':'练习完成':'再接再厉'
let desc=r.plan!=null?'今日新词 '+logToday().newIds.length+' / '+state.goal+' · 到期 '+due().length+' 词':r.story&&!win?'独立答对至少 6 题即可通关，提示题需重练。':first&&win?r.mode===4?(nextUnit()?'本组已完成，继续探索本主题下一组！':'本组已完成，可以选择其他主题！'):'已解锁「'+games[r.mode+1][1]+'」':r.review?'独立答对的词已移出错词本。':'本轮练习已记录。'
let actions=''
if(r.wrong.size)actions+=btn('重练本轮错词 · '+r.wrong.size,'retry()','green')
if(r.plan!=null)actions+=btn('返回今日计划','daily()','green')
if(r.story&&win)actions+=btn(r.mode<4?'进入下一关':nextUnit()?'进入下一组':'选择其他主题',r.mode<4?'openStage('+(r.mode+1)+')':nextGroupAction(),'')
if(r.plan==null)actions+=btn(r.story&&!win?'重新挑战':'再玩一次','replay()',r.story&&!win?'':'soft')+btn(r.review?'返回单词本':r.story?'返回地图':'返回游戏厅',r.review?'book(tab,bookTheme,bookUnit)':r.story?'home()':'arcade()')
gamePanel(`<div class="center result mt">${icon(win?r.mode===4?'chest':'star':'cat',64)}<h2>${title}</h2><p class="space"><b>${stat}　${icon('coin',21)} +${r.gain}</b></p><p class="muted">${desc}</p></div><div class="stack mt">${actions}</div>`,false)
if(win)celebrate()
}

