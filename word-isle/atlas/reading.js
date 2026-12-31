'use strict'
// The reading series uses the last fifteen groups in narrative order.
// Opening or listening to a page is intentionally independent from quiz progress.
const diaryGroup=i=>390+i
const diaryWords=i=>deckWords(diaryGroup(i))
let page13=0,cover13=false,bilingual13=false,slow13=false
function diaryPicture(i){
  const t=diaries[i][1]
  return `<span class="paper-img13" aria-hidden="true" style="background-image:url(lands${Math.floor(t/9)}.webp);background-position:${[.65,50,99.35][t%3]}% ${[.65,50,99.35][Math.floor(t%9/3)]}%"></span>`
}
function diarySummary(i){
  const best=state.arcStats['read'+i]
  return best!=null?'测验最佳 '+best+'/8':studyGroups[diaryGroup(i)].name+' · 8 词'
}
function readingLink(){
  const i=state.page13??0
  return `<button class="open13" onclick="library13()">${diaryPicture(i)}<span><small>环岛手记　·　15 篇双语短读</small><b>${diaries[i][0]}</b></span><span aria-hidden="true">›</span></button>`
}
function library13(section=-1){
  leaveSession()
  const list=diaries.map(([title],i)=>section!==-1&&Math.floor(i/4)!==section?'':`<button class="entry13" onclick="read13(${i})">${diaryPicture(i)}<span><small>${pad(i+1)}　${diarySummary(i)}</small><b>${title}</b></span>${state.arcStats['read'+i]===8?icon('star',20):'<span aria-hidden="true">›</span>'}</button>`).join('')
  panel('环岛手记','book',`<div class="between"><span class="muted">跟着皮普走一圈 · 120 词</span><button class="textbtn" onclick="daily()">今日计划</button></div>
  <div class="tabs13">${['全部','山海','旅途','市集','外贸'].map((n,i)=>`<button aria-pressed="${section===i-1}" onclick="library13(${i-1})">${n}</button>`).join('')}</div>
  <div class="shelf13">${list}</div>`,2)
}
function read13(i,reset=true){
  if(!diaries[i])return library13()
  leaveSession();page13=i
  if(reset){cover13=false;bilingual13=false}
  const rows=diaryWords(i).map((w,j)=>{
    const term=`<button class="word13" aria-expanded="false" aria-controls="note13-${w.id}" onclick="gloss13(${w.id},this)">${cover13?'·····':w.en}</button>`
    return `<section class="line13" id="line13-${w.id}"><div class="row13"><button class="play13" aria-label="朗读第 ${j+1} 句" onclick="speak(${w.id},this,true,null,null,slow13 ? .72 : .94)">${icon('sound',17)}</button>
    <div class="en13" lang="en">${w.s.replace('_',term)}</div></div>
    <p class="zh13" ${!bilingual13||cover13?'hidden':''}>${w.zh}</p>
    <div class="note13" id="note13-${w.id}" hidden></div></section>`
  }).join('')
  panel('环岛手记','book',`<div class="between read-nav13"><button class="textbtn" onclick="library13()">‹ 目录</button><span class="muted">${pad(i+1)} / 15 · ${diarySummary(i)}</span><button class="textbtn" onclick="read13(${i+1})">${i<14?'下一篇 ›':'回目录 ›'}</button></div>
  <div class="hero13">${diaryPicture(i)}<h2>${diaries[i][0]}</h2></div>
  <div class="tabs13 controls13"><button aria-pressed="false" id="listen13" onclick="play13(this)">▶ 连读</button><button aria-pressed="${slow13}" onclick="slow13=!slow13;read13(${i},false)">${slow13?'慢速':'常速'}</button><button aria-pressed="${bilingual13}" onclick="bilingual13=!bilingual13;cover13=false;read13(${i},false)">译文</button><button aria-pressed="${cover13}" onclick="cover13=!cover13;bilingual13=false;read13(${i},false)">遮词</button></div>
  <div class="muted explain13">${cover13?'先想一想，再点空格看答案。':'点标记的词看用法，点喇叭听单句。'}</div>
  <article class="paper12 reader13">${rows}</article>
  <div class="foot13">${btn('本篇词表','openThemeBook(26,'+diaryGroup(i)+')')}${btn('读后测验 · 8 题','quiz13('+i+')','green')}</div>`,2)
  const top=box.querySelector('.modalhead')?.offsetHeight
  if(top)box.querySelector('.controls13')?.style.setProperty('--reader-top',top+'px')
}
function gloss13(id,el){
  const w=words[id],note=$('#note13-'+id)
  note.hidden=!note.hidden
  el.setAttribute('aria-expanded',String(!note.hidden))
  el.textContent=cover13&&note.hidden?'·····':w.en
  if(note.hidden){stopVoice();return}
  note.innerHTML=`<div class="between"><b>${w.cn}</b>${soundButton(w)}<button class="textbtn" aria-pressed="${!!state.fav[id]}" onclick="readerStar13(${id},this)">${state.fav[id]?'已收藏':'收藏'}</button></div><p>${w.phrase} · ${phraseCN[id]}</p>${bilingual13?'':'<p>'+w.zh+'</p>'}`
}
function readerStar13(id,b){
  starCard(id,b)
  b.textContent=state.fav[id]?'已收藏':'收藏'
}
function play13(button){
  if(continuous13){stopVoice();return}
  stopVoice()
  const rows=diaryWords(page13),turn=seq
  let n=0,active=null
  function reset(){
    active?.classList.remove('now13');button.textContent='▶ 连读';button.setAttribute('aria-pressed','false')
    continuous13=null
  }
  function advance(){
    if(turn!==seq||!box.open||n===rows.length)return reset()
    active?.classList.remove('now13')
    let w=rows[n++];active=$('#line13-'+w.id)
    if(!active)return reset()
    active.classList.add('now13');active.scrollIntoView({block:'nearest'})
    speak(w.id,null,true,()=>{reset();msg('当前设备无法朗读，可以先用遮词练习')},advance,slow13 ? .72 : .94)
  }
  continuous13=reset;button.textContent='■ 停止';button.setAttribute('aria-pressed','true');advance()
}
function quiz13(i){
  leaveSession();state.page13=i;save()
  start(4,false,diaryWords(i),'read')
}
function difficult13(){return errors().filter(w=>!state.skip[w.id]).sort((a,b)=>state.miss[b.id]-state.miss[a.id]||(state.due[a.id]?.date??0)-(state.due[b.id]?.date??0))}
function revisit13(){
  const pool=difficult13().slice(0,5)
  if(!pool.length)return msg('目前没有需要重练的错词')
  leaveSession();start(4,false,pool,'two')
}
function build13(r){
  if(r.plan==='read'){
    r.diary=r.pool[0].topic-390
    r.types=[3,3,2,7,3,7,2,7]
  }else{
    r.types=r.items.map(()=>2).concat(r.items.map(()=>7))
    r.items=r.items.concat(r.items)
    r.cleared=[]
  }
}
function complete13(r){
  if(r.finished)return
  r.finished=true
  const two=r.plan==='two',i=r.diary
  if(!two){
    state.arcStats['read'+i]=Math.max(state.arcStats['read'+i]||0,r.hits)
    state.page13=r.hits===8?(i+1)%diaries.length:i
  }
  save();draw()
  const missed=r.pool.filter(w=>r.wrong.has(w.id))
  const title=two?'独立过两关 · '+r.cleared.length+' / '+r.pool.length:'读后测验 · '+r.hits+' / 8'
  const hint=two?'两次都答对的词已移出错词本，之后仍会安排复习。':diaries[i][0]+' · '+diarySummary(i)
  panel(two?'错词再挑战':'环岛手记','book',`<div class="stack center"><div>${icon(!missed.length?'chest':'book',54)}</div>
   <h2>${title}</h2><p class="muted">${hint}</p><b>本轮 +${r.gain} 金币</b>
   ${missed.length?'<article class="paper12"><b>再留意这 '+missed.length+' 个词</b>'+missed.map(w=>'<p>'+w.en+' · '+w.meaning+' '+soundButton(w,false)+'</p>').join('')+'</article>':''}
   ${difficult13().length?btn('错词再挑战','revisit13()','green'):''}
   ${two?btn('回到今日计划','daily()'):btn('回看原文','read13('+i+')')+btn(i<14?'读下一篇':'回到目录','read13('+(i+1)+')','green')}</div>`,2)
  if(!missed.length)celebrate()
}
