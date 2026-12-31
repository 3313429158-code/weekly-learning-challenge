'use strict'
// One illustrated tile per theme, with the same order as the vocabulary.
function postcard(i){
  if(i===26)return '<span class="postcard advanced" aria-hidden="true" style="background-position:99.35% 99.35%"></span>'
  if(i===25)return '<span class="postcard advanced" aria-hidden="true"></span>'
  if(i>=20)return `<span class="postcard plus" aria-hidden="true" style="--col:${(i-20)%3};--row:${Math.floor((i-20)/3)}"></span>`
  return `<span class="postcard" aria-hidden="true" style="--col:${i%4};--row:${Math.floor(i/4)}"></span>`
}
const collections=[
  ['全部',topicNames.map((_,i)=>i)],
  ['生活与自然',[0,3,4,12,13,14,20,21,22,26]],
  ['社会与职场',[5,6,7,8,16,17]],
  ['学习与科技',[1,2,9,15,18,23,24]],
  ['雅思写作',[10,11,19,25]]
]
function chapters(arc=false,filter=0){
  sfx('page')
  stopVoice()
  const total=Object.keys(state.seen).length
  panel('主题词库','map',`<div class="atlas">
    <div class="atlas-summary"><div><b>${topicNames.length} 个主题 · ${words.length} 词</b><p>共 ${studyGroups.length} 组，每组 8 词、5 关。</p></div>
    <div class="atlas-score"><span>练过</span><b>${total} <small>/ ${words.length}</small></b></div></div>
    <div class="atlas-tabs">${collections.map(([name],k)=>`<button aria-pressed="${filter===k}" onclick="chapters(${arc},${k})">${name}</button>`).join('')}</div>
    <div class="atlas-grid">${collections[filter][1].map(i=>{
      const n=themeSeen(i), max=topicWords(i).length, units=groupsFor(i), stars=units.filter(g=>state.levels[g.id]===5).length
      return `<button class="atlas-tile ${activeTheme()===i?'travelling':''}" onclick="themeGroups(${i},${arc},${filter})">
        ${postcard(i)}${activeTheme()===i?'<span class="journey">当前</span>':''}
        <span class="atlas-name">${state.arcStats["badge"+i]?icon("star",16):""}${topicNames[i]}</span>
        <span class="atlas-meta"><span>${n}/${max} 词</span><span>${icon('chest',17)} ${stars}/${units.length}</span></span>
        <span class="theme-meter"><i style="width:${100*n/max}%"></i></span></button>`
    }).join('')}</div></div>`,arc?1:0)
}
function themeGroups(t,arc=false,filter=0,page=activeTheme()===t?Math.floor(unit().unit/5):0){
  stopVoice()
  sfx('tick')
  const units=groupsFor(t), total=topicWords(t).length
  panel(topicNames[t],'map',`<div class="topic-guide">
    <div class="between guide-nav"><button class="textbtn" onclick="chapters(${arc},${filter})">全部主题</button>
    <button class="textbtn" onclick="openThemeBook(${t})">查看 ${total} 词</button></div>
    <div class="topic-print">${postcard(t)}<div><div class="guide-total">已练 <b>${themeSeen(t)}</b> / ${total} 词</div><div class="guide-counts">${icon('chest',24)} 已通关 ${units.filter(g=>state.levels[g.id]===5).length} / ${units.length} 组</div></div></div>
    <div class="between"><b class="muted">${lands[t][0]}</b>${activeTheme()===t?btn(state.arcStats["badge"+t]?"守护徽章 · 再战":"挑战主题首领","sideStart(7)","soft"):""}</div>${t===26?readingLink():''}<div class="atlas-tabs group-pages">${[0,1,2].map(k=>`<button aria-pressed="${page===k}" onclick="themeGroups(${t},${arc},${filter},${k})">${k*5+1}–${k*5+5} 组</button>`).join('')}</div>
    <div class="trails">${units.slice(5*page,5*page+5).map(g=>{
      const pool=words.filter(w=>w.topic===g.id), n=pool.filter(w=>state.seen[w.id]).length
      const here=g.id===topic(),done=state.levels[g.id]===5, ongoing=!!state.decks[g.id]
      return `<div class="trail ${here?'at':''}"><span class="trail-id">${done?icon('star',24):pad(g.unit+1)}</span>
      <div class="trail-info"><h3>${g.name} ${here?'<small>当前</small>':''}</h3>
      <p>${pool.slice(0,3).map(w=>w.en).join(' · ')} …</p>
      <div class="trail-bottom"><span>练过 ${n}/8 词</span><button onclick="openThemeBook(${t},${g.id})">词表</button></div></div>
      <div class="trail-links"><button class="btn soft" onclick="openCards(${g.id})">${ongoing?'继续背':'背词卡'}</button>
      <button class="btn" onclick="chooseTopic(${g.id},${arc})">${arc?'选这组':done?'再挑战':'去闯关'}</button></div></div>`
    }).join('')}</div></div>`,arc?1:0)
}
const deckWords=id=>words.filter(w=>w.topic===id)
let cardSession=null
function openCards(id,reset=false){
  seq++;run=null;stopVoice()
  if(topic()!==id){state.topic=id;save();draw()}
  const data=state.decks[id]
  cardSession=(!reset&&data)?data:{id,queue:deckWords(id).filter(w=>!state.skip[w.id]).map(w=>w.id),index:0,again:[],round:1,reverse:!!state.reverse}
  if(!cardSession.queue.length){book('skip',themeFor(id),id);msg('本组词已全部跳过，可展开搭配恢复学习');return}
  renderCard()
}
function storeDeck(){
  state.decks[cardSession.id]=cardSession
  save()
}
function swapCards(){
  stopVoice();sfx('flip')
  cardSession.reverse=!cardSession.reverse
  cardSession.revealed=false
  state.reverse=cardSession.reverse
  storeDeck();renderCard()
}
function markCard(known){
  const d=cardSession, id=d.queue[d.index]
  if(!d.revealed||id===undefined)return
  stopVoice();sfx(known?'match':'page');if(!known)d.again.push(id)
  touchWord(id,true)
  if(!known)state.due[id]={level:-1,date:day()}
  d.index++;d.revealed=false
  if(d.index===d.queue.length && d.again.length===0){delete state.decks[d.id];save()}
  else storeDeck()
  renderCard()
}
function cardRetry(){
  const d=cardSession
  d.queue=shuffle(d.again);d.index=0;d.round++;d.again=[];d.revealed=false
  storeDeck();renderCard()
}
function starCard(id,el){
  state.fav[id]=!state.fav[id];save();sfx(state.fav[id]?'heart':'undo');if(state.fav[id])glitter(el)
  el.setAttribute('aria-pressed',state.fav[id])
  msg(state.fav[id]?'已加入单词本收藏':'已取消收藏')
}
function revealCard(){
  if(!cardSession||cardSession.revealed)return
  sfx('flip');cardSession.revealed=true
  storeDeck();renderCard()
}
function trainDeck(id){
  const d=cardSession
  const pool=d.again.length?d.again.map(i=>words[i]):deckWords(id).filter(w=>!state.skip[w.id])
  bookTheme=themeFor(id);bookUnit=id;tab='all'
  if(pool.length)start(4,false,pool);else book('skip',themeFor(id),id)
}
function renderCard(){
  stopVoice()
  const d=cardSession, g=studyGroups[d.id],w=words[d.queue[d.index]]
  const n=d.queue.length
  let navline=`<div class="fc-nav"><button class="textbtn" onclick="themeGroups(${g.theme})">${topicNames[g.theme]}</button><span>${g.name}</span></div>`
  if(!w){
    let m=d.again.length
    panel('本轮回顾','book',navline+`<div class="fc-finish center"><div class="cat-review">${cat(72)}${icon(m?'book':'star',36)}</div>
      <h2>${m?'还有 '+m+' 个词想再看看':'这组词卡已完成！'}</h2>
      <p class="muted">第 ${d.round} 轮 · 自评记住 ${n-m} / ${n} 词</p>
      <div class="fc-words">${(m?d.again.map(i=>words[i]):deckWords(g.id)).map(v=>`<button onclick="speak(${v.id})">${v.en} ${icon('sound',16)}</button>`).join('')}</div></div>
      <div class="stack">${m?btn('再背这 '+m+' 词','cardRetry()',''):btn('进入本组闯关','chooseTopic('+g.id+',false)','')}
      ${btn(m?'只测这 '+m+' 词':'测一测本组词','trainDeck('+g.id+')','green')}
      ${btn(m?'返回主题':'重新背一遍',m?'themeGroups('+g.theme+')':'openCards('+g.id+',true)')}</div>`,2)
    return
  }
  let front=d.reverse&&!d.revealed
  panel('记忆卡','pair',navline+`<div class="fc-controls"><div class="fc-progress">${d.queue.map((id,k)=>`<i class="${k===d.index?'now':k>d.index?'':d.again.includes(id)?'again':'ok'}"></i>`).join('')}</div>
    <b>${d.index+1}/${n}</b><button class="face-switch" onclick="swapCards()">${d.reverse?'看中文想英文':'看英文想中文'} ⇄</button></div>
    <article class="recall-sheet ${d.revealed?'unfold':''}">
      <div class="card-art">${postcard(g.theme)}</div>
      <button class="save-word" aria-label="收藏本词" aria-pressed="${!!state.fav[w.id]}" onclick="starCard(${w.id},this)">${icon('star',28)}</button>
      <div class="focus-word"><h2 lang="${front?'zh-CN':'en-GB'}">${front?w.cn:w.en}</h2>
      ${front?'':soundButton(w)}</div>
      ${d.revealed?`<div class="recalled"><h3>${w.cn}</h3><p lang="en-GB">${w.def}</p><div class="context">${exampleLine(w)}<p class="muted">${w.zh}</p>${deepNote(w,true)}</div></div>`:
      `<button class="flip-card" onclick="revealCard()">${icon('pair',22)} 翻开答案</button>`}
    </article>
    ${d.revealed?`<div class="row self-score">${btn('再记一次','markCard(false)','soft flex')}${btn('记住了','markCard(true)','green flex')}</div>`:''}
    <div class="fc-footer"><button class="textbtn" onclick="skipWord(${w.id})">太简单了，跳过</button>${accentButton()}<button class="textbtn" onclick="openThemeBook(${g.theme},${g.id})">本组词表</button></div>`,2,!front)
}
document.addEventListener('keydown',e=>{
  if(!box.open||run||!cardSession||!box.querySelector('.recall-sheet')||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Space'&&!cardSession.revealed&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();revealCard()}
  if(cardSession.revealed&&['1','2'].includes(e.key)){e.preventDefault();markCard(e.key==='2')}
})

