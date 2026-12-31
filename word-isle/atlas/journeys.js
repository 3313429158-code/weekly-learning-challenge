'use strict'
const routes=[
  ['star','星轨连线','单词与英文释义','先点左边的单词，再点右边的英文解释。每轮连成四条星轨，共两轮。选错可以再试，首次配对正确才得分。'],
  ['flag','落日列车','重组英文例句','对照中文和标出的目标词，将车票按词库原句的顺序排好。点已选车票可放回。每局四站，提示会放入下一张正确车票。'],
  ['fish','月湾听钓','听读音，钓单词','点喇叭听单词，钓起拼写对应的小鱼。可以重复播放，也可以切换成中文线索。每局八条鱼，不限时。'],
  ['gem','魔药工坊','找错并修复拼写','药方里有一个字母写错了。对照中文和发音，点出错误位置，再选正确字母。每局八瓶药水。']
]
const scene=(i,detail=false)=>'<div aria-hidden="true" class="panorama vista'+i+(detail?' detailed':'')+'"><div class="vista-art"></div>'+Array.from({length:detail?11:6},(_,j)=>'<i style="--x:'+((j*37+13)%94)+'%;--y:'+((j*19+7)%86)+'%;--lag:'+(-j*.43)+'s"></i>').join('')+(detail?'<div class="hiker">'+cat(48)+'</div><div class="scenery-fx"><b></b><b></b><b></b></div>':'')+'</div>'
const bestKey=i=>'tour:'+topic()+':'+i
function playroom(tabId=0){
  seq++;stopVoice();run=null
  const carousel='<div class="route-list">'+routes.map(([ic,title,sub],i)=>`<button class="route-tile" onclick="tourIntro(${i})">${scene(i)}<span class="route-title">${icon(ic,23)}${title}</span><span class="route-sub">${sub}</span>${state.bests[bestKey(i)]===(i===1?4:8)?'<span class="route-medal">'+icon('star',24)+'</span>':''}</button>`).join('')+'</div>'
  const classic='<div class="grid classic">'+games.map(([ic,n,d],i)=>`<button class="tile" onclick="start(${i})">${icon(ic,34)}<b>${n}</b><span class="muted">${d}</span></button>`).join('')+'</div>'
  panel('游戏厅','pad',`<div class="lobby"><div class="topicline between"><b>${themeName()} · ${unit().name}</b><button class="textbtn" onclick="chapters(true)">换主题</button></div>
  <div class="tour-tabs">${['环岛奇遇','小猫冒险','经典练习'].map((n,i)=>'<button aria-pressed="'+(i===tabId)+'" onclick="playroom('+i+')">'+n+'</button>').join('')}</div>
  ${[carousel,arcadeShelf(),classic][tabId]}
  <div class="mixer">${fxButton()}<label for="fx-volume">音效音量</label><input id="fx-volume" type="range" max="100" step="5" value="${state.sound?fxLevel():0}" oninput="fxSlider(this.value)" onchange="sfx('yes')"><small>朗读独立</small></div></div>`,1)
}
function tourIntro(i){
  seq++;stopVoice();run=null;sfx('page')
  const [ic,n,desc,rules]=routes[i],max=i===1?4:8,best=state.bests[bestKey(i)]
  panel(n,ic,`${scene(i,true)}<div class="tour-rules"><b>${themes[topic()]}</b><p>${rules}</p>
  <div class="between"><span>${icon('coin',19)} 答对 75% 通关 · 每题 +2</span><span>${best===undefined?'首次出发':'最佳 '+best+' / '+max}</span></div></div>
  <div class="row">${btn('回游戏厅','arcade()','soft flex')}${btn('开始挑战','tourStart('+i+')','flex')}</div>`,1)
}
function tourStart(i){
  seq++;stopVoice()
  const pool=shuffle(group())
  run={tour:true,i,pool,items:pool.slice(0,i===1?4:8),n:0,hits:0,gain:0,streak:0,max:0,busy:false,wrong:new Set(),assisted:false}
  sfx(['page','rail','water','drop'][i]);tourTurn()
}
function tourHUD(){
  let r=run
  return `<div class="tour-hud">${fxButton()}<div class="progressbar"><i style="width:${100*r.n/r.items.length}%"></i></div><b>${r.n} / ${r.items.length}</b><span>${icon('coin',20)} +${r.gain}</span><button class="textbtn" onclick="arcade()">游戏厅</button></div>`
}
function tourTurn(){
  let r=run;if(!r?.tour||r.finished)return
  r.found=false
  if(r.n===r.items.length)return tourEnd()
  stopVoice();r.busy=false;r.assisted=false;r.w=r.items[r.n]
  const [ic,n]=routes[r.i]
  let content=[starBoard,railBoard,fishBoard,brewBoard][r.i](r)
  panel(n,ic,`<div class="tour" data-trip="${r.i}">${tourHUD()}${scene(r.i,true)}${content}<div id="verdict" role="status"></div></div>`,1,r.i!==2)
  if(r.i===1)railPaint()
}
function tourScore(w,ok){
  const r=run
  r.n++
  if(ok){r.hits++;r.streak++;r.max=Math.max(r.max,r.streak);r.gain+=2}
  else {r.wrong.add(w.id);r.streak=0}
  if(r.i!==0||ok)record(w,ok)
  $('.tour-hud').outerHTML=tourHUD()
}
function tourAnswer(ok,el){
  const r=run;if(!r?.tour||r.busy||r.finished)return
  r.busy=true;stopVoice()
  const good=ok&&!r.assisted,w=r.w
  tourScore(w,good)
  if(ok){el?.classList.add('hit');glitter(el||$('.hiker'),false,r.i===2);$('.hiker').classList.add('hop')}
  else el?.classList.add('oops')
  if(ok)$('.panorama').classList.add('solved')
  if(ok&&r.i===2)sfx('water')
  if(ok&&r.i===1)sfx('rail')
  if(ok&&r.i===3)sfx('drop')
  if(!ok||good)ping(good)
  later(()=>{
    const show=good?'答对了！ +2 金币':ok?'借助提示完成，稍后再练':'再记一次'
    const action=r.n===r.items.length?'查看结果':'下一题'
    const detail=r.i===1&&!ok?'<p class="muted">请按例句原文排序，其他语序也可能成立。</p>':''
    panel(routes[r.i][1],routes[r.i][0],`<div class="tour-hud-wrap">${tourHUD()}</div><div class="answer ${good?'':'wrong'}"><div class="between"><b>${show}</b><b>${r.streak>1?'连击 × '+r.streak:''}</b></div>${headword(w)}<b>${w.cn}</b><p>${w.phrase}</p><p>${sentence(w)}</p><p class="muted">${w.zh}</p>${detail}</div>${btn(action,'tourTurn()','wide mt','id="tour-next"')}`,1,true)
    $('#tour-next').focus({preventScroll:true})
  },motionOK()?460:80)
}
function tourEnd(){
  const r=run;if(!r?.tour||r.finished)return
  r.finished=true;r.busy=true;stopVoice()
  const total=r.items.length,k=bestKey(r.i),won=r.hits>=Math.ceil(total*.75)
  state.bests[k]=Math.max(state.bests[k]||0,r.hits)
  save();draw()
  const [ic,n]=routes[r.i]
  panel(n,ic,`<div class="center tour-recap">${scene(r.i,true)}<div class="prize">${icon(r.hits===total?'star':won?'chest':'book',54)}</div>
  <h2>${r.hits===total?'完美通关！':won?'挑战成功！':'再试一次吧'}</h2><p>独立答对 ${r.hits} / ${total}　${icon('coin',21)} +${r.gain}</p>
  <p class="muted">最长连击 ${r.max} 次 · 本组最佳 ${state.bests[k]} / ${total}</p></div>
  <div class="stack mt">${r.wrong.size?btn('重练本轮错词 · '+r.wrong.size,'retry()','green'):''}${btn('再玩一次','tourStart('+r.i+')','')}${btn('回游戏厅','arcade()')}</div>`,1)
  if(won)celebrate();else sfx('page')
}
// Four fixed rows align the SVG connections even when definitions wrap.
function starBoard(r){
  r.left=r.items.slice(r.n,r.n+4);r.right=shuffle(r.left);r.chosen=undefined
  if(r.right.every((a,i)=>a===r.left[i]))r.right.reverse()
  r.linked=new Set()
  return `<div class="between star-tip"><b>先点单词，再点释义</b><span>第 ${1+r.n/4} / 2 轮</span></div>
  <div class="starmap"><svg id="lines" viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true"></svg>${r.left.map((w,j)=>`<button id="l${j}" onclick="starChoose(${j})">${wordFace(w)}</button><button id="r${j}" onclick="starConnect(${j})">${r.right[j].def}</button>`).join('')}</div>`
}
function starChoose(j){
  const r=run;if(r.busy||r.linked.has(j))return
  if(r.chosen!=null)$('#l'+r.chosen).classList.remove('aim')
  r.chosen=j;$('#l'+j).classList.add('aim');sfx('tick')
}
function starConnect(j){
  const r=run;if(r.busy||$('#r'+j).disabled)return
  const k=r.chosen;if(k==null)return msg('请先点左边的英文单词')
  const w=r.left[k],b=$('#r'+j),a=$('#l'+k),v=$('#verdict')
  if(w.id!==r.right[j].id){
    if(!r.wrong.has(w.id))record(w,false)
    r.busy=true;r.wrong.add(w.id);b.classList.add('oops');r.streak=0;ping(false)
    v.textContent=w.en+' · '+w.meaning+'，再试试'
    later(()=>{b.classList.remove('oops');r.busy=false},430);return
  }
  r.linked.add(k);r.chosen=undefined
  const color=['#8251c9','#197962','#b25f23','#376ad9'][k]
  for(const el of [a,b]){el.disabled=true;el.className='linked';el.style.borderColor=color}
  $('#lines').insertAdjacentHTML('beforeend',`<path d="M0 ${50+100*k} C42 ${50+100*k} 58 ${50+100*j} 100 ${50+100*j}" stroke="${color}" pathLength="1"/>`)
  const good=!r.wrong.has(w.id)
  tourScore(w,good);glitter(b);sfx(good?'yes':'page')
  v.innerHTML=headword(w)+'<b>'+w.meaning+(good?'　+2':'　已加入错词本')+'</b>'
  if(r.linked.size===4){r.busy=true;v.insertAdjacentHTML('beforeend',btn(r.n===8?'查看结果':'下一轮','tourTurn()','wide mt'));v.scrollIntoView({block:'nearest',behavior:motionOK()?'smooth':'instant'})}
}
function ticketParts(w){
  const tokens=w.s.replace('_',w.en).split(/\s+/)
  const count=Math.min(6,Math.max(3,Math.ceil(tokens.length/2)))
  const parts=[]
  for(let i=0;i<count;i++)parts.push(tokens.slice(Math.round(i*tokens.length/count),Math.round((i+1)*tokens.length/count)).join(' '))
  return parts
}
function railBoard(r){
  r.line=[];r.correct=ticketParts(r.w);r.tickets=shuffle(r.correct)
  if(r.tickets.join(' ')===r.correct.join(' '))r.tickets.reverse()
  return `<div class="tour-prompt"><b>${r.w.zh}</b><p>按原句排序 · ${r.w.en} ${soundButton(r.w)}</p></div>
    <div id="carriages"><div class="rails"></div><div class="tickets"></div></div>
    <div class="between rail-tools"><button class="textbtn" onclick="railHint()">提示下一段</button><button class="textbtn" onclick="railReset()">清空重排</button></div>
    ${btn('发车','railCheck()','wide','id="depart" disabled')}`
}
function railPaint(){
  const r=run
  $('.rails').innerHTML=r.line.map((i,j)=>'<button onclick="railRemove('+j+')">'+r.tickets[i]+'</button>').join('')||'<span>按顺序点下方车票</span>'
  $('.tickets').innerHTML=r.tickets.map((s,i)=>'<button '+(r.line.includes(i)?'disabled':'')+' onclick="railAdd('+i+')">'+s+'</button>').join('')
  $('#depart').disabled=r.line.length!==r.correct.length
}
function railAdd(i){if(run.busy||run.line.includes(i))return;run.line.push(i);sfx('tick');railPaint()}
function railRemove(j){if(run.busy)return;run.line.splice(j,1);sfx('tick');railPaint()}
function railReset(){if(run.busy)return;run.line=[];sfx('page');railPaint()}
function railHint(){
  const r=run;if(r.busy)return
  let k=0;while(k<r.line.length&&r.tickets[r.line[k]]===r.correct[k])k++
  if(k===r.correct.length)return msg('车票已排好，可以发车')
  r.assisted=true;r.line.length=k
  railAdd(r.tickets.findIndex((t,i)=>t===r.correct[k]&&!r.line.includes(i)))
  $('#verdict').textContent='已补上下一段，本题不计分'
}
function railCheck(){
  const r=run;if(r.busy||r.line.length!==r.correct.length)return
  tourAnswer(r.line.map(i=>r.tickets[i]).join(' ')===r.correct.join(' '),$('.rails'))
}
function fishBoard(r){
  r.options=distract(r.w,4)
  return `<div class="fish-call"><button class="btn" onclick="hearFish()">${icon('sound',22)} 听单词</button><button class="textbtn" onclick="fishClue()">看中文线索</button></div>
  <p id="catch-clue" class="center" aria-live="polite">听读音，点对应的小鱼</p>
  <div class="grid fishing">${r.options.map((w,j)=>`<button class="tile" onclick="fishPick(${j},this)"><span class="minnow">${icon('fish',43)}</span><b>${w.en}</b></button>`).join('')}</div>`
}
function fishClue(){if(!run.busy)$('#catch-clue').textContent=run.w.cn}
function hearFish(){
  if(run.busy)return
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){fishClue();return msg('当前设备无法朗读，已切为中文线索')}
  speak(run.w.id)
  const v=voice
  v.onerror=e=>{if(voice===v&&$('#catch-clue')&&!['canceled','interrupted'].includes(e.error)){fishClue();msg('朗读不可用，已切为中文线索')}}
}
function fishPick(i,el){tourAnswer(run.options[i].id===run.w.id,el)}
const lookalikes={a:'eo',b:'dp',c:'sk',d:'bt',e:'ia',f:'pv',g:'jk',h:'kn',i:'ey',j:'gi',k:'cg',l:'ir',m:'nw',n:'mt',o:'ua',p:'bf',q:'gk',r:'ln',s:'cz',t:'df',u:'oa',v:'wf',w:'vu',x:'sc',y:'ie',z:'sx'}
function brewBoard(r){
  let en=r.w.en
  r.spot=Math.floor(Math.random()*en.length)
  r.rightLetter=en[r.spot]
  const fake=shuffle([...lookalikes[r.rightLetter]])[0]
  const other=shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter(c=>c!==r.rightLetter&&c!==fake))
  r.mixture=shuffle([r.rightLetter,...other.slice(0,2)])
  const scrambled=en.slice(0,r.spot)+fake+en.slice(r.spot+1)
  return `<div class="tour-prompt"><b>${r.w.cn}</b> ${soundButton(r.w)}</div>
    <p class="center" id="prescription">点出药方中唯一写错的字母</p>
    <div class="formula">${[...scrambled].map((c,j)=>'<button aria-label="第 '+(j+1)+' 个字母 '+c+'" onclick="brewSpot('+j+',this)">'+c+'</button>').join('')}</div>
    <div id="remedy"></div>`
}
function brewSpot(j,el){
  const r=run;if(r.busy||r.found)return
  if(j!==r.spot)return tourAnswer(false,el)
  r.found=true;sfx('drop');el.classList.add('found');el.textContent='?'
  $('#prescription').textContent='位置找对了，选一个字母补上'
  $('#remedy').innerHTML=r.mixture.map(c=>'<button class="tile" onclick="brewFix(this)">'+c+'</button>').join('')
}
function brewFix(el){
  const r=run;if(!r.found||r.busy)return
  const ok=el.textContent===r.rightLetter
  if(ok)$('.formula .found').textContent=r.rightLetter
  tourAnswer(ok,el)
}
