'use strict'
const names=['橘子','黑大帅','喵萨']
const specials=[
 ['slime','草原讨伐','补全搭配，击退小怪','看中文，选出能补全搭配的词。每答对一次就能攻击，答错扣一颗心，错词会在本局再出现。击败三只小怪即可过关。'],
 ['bubbles','泡泡神射手','瞄准正确的中文气泡','看小猫举起的英语单词，点中对应的中文气泡，计时模式每题有 8 秒。连续答对可以累计连击，打中 6 个就能过关。'],
 ['blocks','落字工坊','接住字母，拼出单词','看中文和已拼出的部分，在三块落下的字母中接住下一块。选错或超时会损失一颗心。拼完 4 个词即可过关。'],
 ['door','钟楼逃脱','三道门，限时找钥匙','在 90 秒内打开三道门。先读英文释义，再根据语境填空，最后看中文默写。每道门需要两把钥匙，计时模式答错扣 5 秒，可重试。']
]
function petRoom(fed=false){
let b=state.buddy,n=state.meals[b],lvl=Math.floor(n/3)+1
let lines=['小鱼干收到了，呼噜呼噜～','蹭蹭你的手，再陪你背一组。','吃饱啦，下一关我来带路！']
panel('我的小猫','heart',`<div class="petScene">${fed?'<i class="fish-start"></i><div class="hearts">'+icon('heart',22)+'</div>':''}<div class="petCat">${cat(90)}</div></div>
<div class="between space"><h2>${names[b]} <small class="tag">Lv.${lvl}</small></h2><b>${icon('fish',30)} × ${state.food}</b></div>
<div class="row"><span class="muted">亲密度</span><div class="progressbar"><i style="width:${(n%3)*100/3}%"></i></div><b>${n%3} / 3</b></div>
<p class="center muted space" role="status">${fed?n%3===0?names[b]+' 升到 Lv.'+lvl+' 了！':lines[n%3]:'再答对 '+(5-state.points%5)+' 次获得一条小鱼。喂食 3 次升一级。'}</p>
<div class="row">${btn('喂一条鱼','feed()','flex',state.food?'':'disabled')}${btn('换围巾','records()','soft flex')}</div>
<button class="textbtn mt" onclick="cottage()">回猫咪小屋</button><h3 class="shelf">一起出发</h3><div class="cats">${names.map((name,i)=>`<button class="tile ${b===i?'selected':''}" onclick="companion(${i})">${cat(46,state.scarf,i)}<b>${name}</b><span class="muted">Lv.${1+Math.floor(state.meals[i]/3)}${b===i?' · 同行':''}</span></button>`).join('')}</div>`)
}
function companion(id){if(state.buddy===id)return;sfx('heart');state.buddy=id;save();draw();petRoom()}
function feed(){if(state.food<1)return;state.food--;state.meals[state.buddy]++;save();draw();petRoom(true);feedAnimation(state.meals[state.buddy]%3===0)}
function arcadeShelf(){
return `<div class="between shelf"><h3>小猫冒险</h3><button class="row" onclick="petRoom()">${icon('fish',26)} × ${state.food}</button></div><div class="grid special">${specials.map(([ic,name,d],i)=>`<button class="tile adventure a${i}" onclick="intro(${i})">${icon(ic,45)}<b>${name}</b><span class="muted">${d}</span></button>`).join('')}</div>`
}
function intro(i){
seq++;stopVoice();run=null
let [ic,name,d,desc]=specials[i]
panel(name,ic,`<div class="center letter a${i}">${icon(ic,60)}<h3 class="mt">${themes[topic()]}</h3></div><p class="space">${desc}</p><div class="stack">${btn(i?'开始挑战':'出发讨伐','playQuest('+i+',false)','')}${i?btn('不限时练习','playQuest('+i+',true)','green'):''}${btn('返回游戏厅','playroom(1)')}</div>`,1)
}
function playQuest(i,relax){
seq++;stopVoice()
let pool=shuffle(group()),total=[8,8,4,6][i]
run={special:true,kind:i,relax,pool,items:pool.slice(0,total),n:0,goal:total,hearts:3,streak:0,max:0,flaws:0,hits:0,wrong:new Set(),gain:0,food:state.food,busy:false,part:0,remain:90000,active:false,finished:false}
drawTurn()
}
function distract(w,k){return shuffle([w,...shuffle(run.pool.filter(a=>a.id!==w.id&&distinctClue(w,a))).slice(0,k-1)])}
function gap(w){return w.phrase.replace(new RegExp('\\b'+w.en+'(?=s?\\b)','i'),'<span class="blank">_____</span>')}
function hud(r){
let index=r.kind,heart=Array.from({length:3},(_,i)=>'<span style="opacity:'+(r.hearts>i?1:.2)+'">'+icon('heart',21)+'</span>').join('')
return `<div class="between hud"><span class="row">${[heart,'连击 × '+r.streak,heart,icon('key',28)+' '+r.n+' / 6'][index]}</span>${index!==3?'<b>'+r.n+' / '+r.goal+'</b>':''}${index&&!r.relax?'<button class="time" aria-label="暂停挑战" onclick="restQuest()"><span id="remaining"></span> Ⅱ</button>':'<b class="tag">'+(r.relax?'不限时':names[state.buddy])+'</b>'}</div>`
}
function drawTurn(){
let r=run
if(!r?.special||r.finished)return
if(r.hearts<=0||r.n>=r.goal||(!r.relax&&r.kind===3&&r.remain<=0))return endQuest()
startWatch();r.busy=false;r.paused=false;r.active=false
let i=r.kind,[ic,name]=specials[i],w=r.w=r.items[r.n],body='',timed=i>0&&!r.relax
r.options=distract(w,4)
let picks=()=>'<div class="grid">'+r.options.map((v,k)=>`<button class="tile option" onclick="judge(${k})"><small>${k+1}</small>${wordFace(v)}</button>`).join('')+'</div>'
if(i===0){
let foe=r.n<2?0:r.n<5?1:2,hp=[2,5,8][foe]-r.n
body=`<div class="battle"><div class="fighter">${cat(73)}</div><div class="foe foe${foe}"><span>${['青苔团','蓝莓团','熔岩团'][foe]} · ${hp} HP</span>${icon('slime',65+9*foe)}</div></div>
<div class="center space"><b>${w.cn}</b><div class="phrase">${gap(w)}</div></div>${picks()}`
}
if(i===1){
body=`<div class="water"><div class="pool">${r.options.map((v,k)=>`<button class="orb orb${k}" onclick="judge(${k})">${v.meaning}</button>`).join('')}</div><div class="launch">${cat(46)}${wordFace(w)}</div></div>`
r.remain=8000
}
if(i===2){
let n=r.part,left=w.en.length-n,len=left===3?3:2,target=w.en.slice(n,n+len),choices=new Set([target])
for(let v of shuffle(r.pool)){let start=Math.floor(Math.random()*(v.en.length-target.length+1));choices.add(v.en.slice(start,start+target.length));if(choices.size===3)break}
for(let part of ['th','re','al','con','ion','ing'])if(choices.size<3&&part.length===target.length)choices.add(part)
r.blocks=shuffle([...choices]);r.target=target
body=`<div class="center space"><h3 class="prompt">${w.cn} ${soundButton(w)}</h3><div class="assembly">${w.en.slice(0,n)}<span>${'·'.repeat(left)}</span></div></div><div class="shaft"><div class="falling">${r.blocks.map((v,k)=>`<button class="tile drop a${k}" onclick="judge(${k})">${v}</button>`).join('')}</div><div class="ledge"></div></div><p class="center muted mt">接住接下来的字母 · 可按 1、2、3</p>`
r.remain=5500
}
if(i===3){
let door=Math.floor(r.n/2)
body=`<div class="doors">${[0,1,2].map(k=>`<div class="${k<door?'past':k===door?'now':''}">${icon(k<door?'star':'door',48)}<b>${['释义门','语境门','拼写门'][k]}</b></div>`).join('')}</div><div class="question">${[w.def,w.s.replace('_','_____'),w.cn][door]}</div>${door===1?usageClue(w):''}${door===2?`<p class="muted space">${gap(w)}</p><form onsubmit="event.preventDefault();escapeWord()"><input class="entry typed" id="codeword" placeholder="拼出完整单词" aria-label="拼出完整单词" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">${btn('用单词开锁','void 0','mt wide')}</form>`:picks()}`
}
panel(name,ic,hud(r)+(timed?'<div class="countdown"><i id="sand"></i></div>':'')+body+'<div id="report" role="status"></div>',1,i!==3||r.n<4)
if(i===3&&r.n>=4&&innerWidth>760)$('#codeword').focus()
r.budget=[0,8000,5500,90000][i]
r.active=timed;r.last=performance.now()
if(timed){tickQuest();if(document.hidden)restQuest()}
}
function tickQuest(){
let r=run
if(!r?.special||!r.active||r.busy||r.paused||r.finished)return
let now=performance.now();r.remain=Math.max(0,r.remain-(now-r.last));r.last=now
if(!r.remain){r.active=false;if(r.kind===3){r.expired=true;endQuest()}else judge(-1);return}
$('#remaining').textContent=Math.ceil(r.remain/1000)+'s'
$('#sand').style.width=(100*r.remain/r.budget)+'%'
if(r.kind===2)$('.falling').style.top=(3+68*(1-r.remain/r.budget))+'%'
}
setInterval(tickQuest,50)
function restQuest(){
let r=run
if(!r?.special||!r.active||r.busy||r.paused||r.finished)return
r.paused=true;stopVoice();box.classList.add("paused-game")
let pause=document.createElement('div');pause.className='pause';pause.innerHTML=icon('cat',60)+'<h2>已暂停</h2>'+btn('继续冒险','resumeQuest()','')+btn('回游戏厅','playroom(1)');box.append(pause);pause.querySelector('button').focus()
}
function resumeQuest(){let r=run;if(!r?.paused)return;$('.pause').remove();box.classList.remove('paused-game');r.paused=false;r.last=performance.now();startWatch()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)restQuest()})
function escapeWord(){
let v=$('#codeword').value.trim().toLowerCase(),word=run.w.en
if(!v)return msg('请先输入单词')
judge(correctWord(v,word)?9:-2)
}
function judge(k){
let r=run
if(!r?.special||r.busy||r.paused||r.finished)return
if(r.active){tickQuest();if(r.busy||r.finished)return}
r.busy=true;r.active=false;stopVoice()
let i=r.kind,w=r.w,ok=k>=0&&(i===2?r.blocks[k]===r.target:k===9||r.options[k]?.id===w.id)
let nextBlock=ok&&i===2&&(r.part+=r.target.length)<w.en.length
if(i===1&&k>=0){
  const orb=$('.orb'+k)
  arcTo($('.water'),$('.launch'),orb,'droplet','',166,10)
  if(ok)orb.classList.add('burst')
  else orb.classList.add('shake')
  if(ok)later(()=>glitter(orb,false,true),125)
}
if(i===0){
  const foe=$('.foe'),cat=$('.fighter')
  const hit=ok?foe:cat
  arcTo($('.battle'),ok?cat:foe,hit,'bolt',icon(ok?'star':'slime',23),198,27)
  animateNode(ok?cat:foe,[{transform:'none'},{transform:'translate('+(ok?13:-13)+'px,-8px)'},{transform:'none'}],285)
  later(()=>{hit.classList.add('shake');if(ok)glitter(foe)},142)
  if(ok&&[1,4,7].includes(r.n))foe.classList.add('vanish')
}
if(i===2&&k>=0)$('.drop.a'+k).classList.add(ok?'pop':'shake')
if(i===3&&ok){$('.doors .now')?.classList.add(r.n%2?'open-lock':'first-key')}
sfx(nextBlock?'tick':!ok?'no':['strike','water','yes','key'][i])
if(nextBlock){later(drawTurn,200);return}
if(ok){
r.n++;r.hits++;r.gain+=2;r.streak++;r.max=Math.max(r.max,r.streak);r.part=0
record(w,true)
}else{
r.flaws++;r.streak=0;r.wrong.add(w.id);record(w,false)
if(i===0||i===2){r.hearts--;r.part=0;r.items.push(r.items.splice(r.n,1)[0])}
if(i===1)r.n++
if(i===3&&!r.relax)r.remain=Math.max(0,r.remain-5000)
}
let note=ok?['命中！','命中！连击 × '+r.streak,'拼对了！','获得钥匙！'][i]:(k===-1?'时间到了':i===3&&!r.relax?'答错了，扣 5 秒':'再记一次')
let review=!ok||r.relax||i===0
if(review){
let html=`<div class="answer ${ok?'':'wrong'}"><b>${note} ${ok?'+2 金币':''}</b>${headword(w)}<b>${w.cn}</b>${exampleLine(w)}<p class="muted">${w.zh}</p></div>`
if(ok&&i===0){$('#report').innerHTML='<div class="hitNote">'+(r.n===2||r.n===5||r.n===8?'击败小怪！':'命中！')+' '+w.phrase+'　+2</div>';later(drawTurn,740)}
else{
let last=!r.hearts||r.n===r.goal||i===3&&!r.relax&&r.remain===0
later(()=>{panel(specials[i][1],specials[i][0],html+btn(last?'查看结果':'继续挑战','advanceQuest()','wide mt'),1,true)},i===3&&ok?440:330)
}
}else{$('#report').innerHTML='<div class="hitNote">'+note+'　+2</div>';later(drawTurn,i===3?590:470)}
}
function advanceQuest(){if(!run?.special||!run.busy||run.finished)return;stopVoice();drawTurn()}
function endQuest(){
let r=run
if(r.finished)return
r.finished=true;r.active=false;stopVoice()
let i=r.kind,won=r.hits>=(i===1?6:r.goal),id=topic()+'q'+i+(r.relax?'free':'timed'),bonus=won?5:0
let score=i===1?r.max:i===3&&!r.relax?Math.ceil(r.remain/1000):r.hearts
if(won){state.bests[id]=Math.max(state.bests[id]||0,score);state.coins+=bonus;r.gain+=bonus}
save();draw();if(!won)ping(false)
let result=won?['草原守住了！','泡泡神射手！','拼词成功！','逃出钟楼！'][i]:r.expired||i===3?'钟声响了，再试一次':'差一点，再来一局'
let note=i===1?'最长连击 '+r.max+' 次':i===3&&!r.relax?'剩余 '+Math.ceil(r.remain/1000)+' 秒':'失误 '+r.flaws+' 次'
let best=state.bests[id]===undefined||i===3&&r.relax?'':' · 最佳 '+state.bests[id]+(i===1?' 连击':i===3?' 秒':' 颗心')
let actions=(r.wrong.size?btn('重练本轮错词 · '+r.wrong.size,'retry()','green'):'')+btn('再玩一次','playQuest('+i+','+r.relax+')','')+btn('回游戏厅','playroom(1)')
panel(specials[i][1],specials[i][0],`<div class="center stack">${iconWrap(won?'chest':'cat',68)}<h2>${result}</h2><b>完成 ${r.hits} / ${r.goal}　${icon('coin',24)} +${r.gain}　${icon('fish',28)} +${state.food-r.food}</b><p class="muted">${note}${best}</p>${actions}</div>`,1)
if(won)celebrate()
}
document.addEventListener('keydown',e=>{
let r=run
if(!r?.special||r.finished||r.busy||r.paused||e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
if(r.kind===3&&r.n>=4)return
if(/^[1-4]$/.test(e.key)&&!(r.kind===2&&e.key==='4')){e.preventDefault();judge(+e.key-1)}
})
