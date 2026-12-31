'use strict'
// All legacy word and group IDs stay in place. Snapshot the exact source before the first new write.
let baseline=null,loadProblem='',inbox=null
const memoryDefaults=()=>({edition:13,page13:0,classicDone:false,goal:20,journal:{},skills:{},skip:{},gifts:{},room:{},garden:{},arcStats:{},accent:0,ambience:false})
function loadProfile(){
  let result={...defaults(),...memoryDefaults()}
  try{
    baseline=localStorage.getItem(key)
    if(baseline){
      let data=JSON.parse(baseline)
      if(!Array.isArray(data.levels)||data.edition>13)throw Error()
      Object.assign(result,data,{edition:13})
      if(data.edition===12&&!localStorage.getItem(key+'.pre13'))localStorage.setItem(key+'.pre13',baseline)
      if(!data.edition&&!localStorage.getItem(key+'.pre12'))localStorage.setItem(key+'.pre12',baseline)
    }
  }catch{storage=false;loadProblem='未能读取或备份原存档，已停止写入，请先检查浏览器存储空间。'}
  return result
}
function persist(){
  if(!storage)return false
  try{
    if(localStorage.getItem(key)!==baseline){
      loadProblem='另一页已更改进度。本页暂停写入，可先导出本页进度，再刷新。'
      storage=false;msg(loadProblem);return false
    }
    const raw=JSON.stringify(state)
    localStorage.setItem(key,raw);baseline=raw;return true
  }catch{storage=false;loadProblem='浏览器无法写入进度，请导出存档。';msg(loadProblem);return false}
}
function leaveSession(){seq++;run=null;stopVoice();cardSession=null}
function dateLabel(d=day()){return new Date(d*86400000).toISOString().slice(0,10)}
function snapshot(){
  const payload={app:'word-isle-atlas',version:13,date:dateLabel(),progress:state}
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}))
  const a=document.createElement('a');a.href=url;a.download='WordIsle-'+dateLabel()+'.json'
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)
}
function validateProfile(data){
  const must=b=>{if(!b)throw Error('Invalid progress')}
  const num=(n,max=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=max
  const arr=(a,test,max=words.length)=>Array.isArray(a)&&a.length<=max&&a.every(test)
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)
  const boolean=x=>typeof x==='boolean'
  const idx=n=>num(n,words.length-1)
  must(obj(data)&&num(data.topic,studyGroups.length-1)&&arr(data.levels,n=>num(n,5),studyGroups.length)&&data.levels.length>data.topic)
  must(num(data.coins)&&num(data.buddy,2)&&num(data.scarf,4)&&arr(data.meals,n=>num(n),3)&&data.meals.length===3)
  must(arr(data.unlocked,n=>num(n,4),5)&&data.unlocked.includes(data.scarf))
  const t={...defaults(),...memoryDefaults()}
  for(let k of Object.keys(t).concat(['fxLevel','dusk']))if(Object.hasOwn(data,k))t[k]=data[k]
  for(let k of ['food','points'])must(num(t[k]))
  for(let k of ['reverse','sound','showIPA','ambience'])must(boolean(t[k]))
  must([20,40,60,100].includes(t.goal)&&num(t.accent,1)&&num(t.fxLevel??0,100)&&boolean(t.dusk??true)&&[12,13].includes(t.edition))
  t.edition=13
  must(boolean(t.classicDone)&&num(t.page13,14))
  function checkMap(k,fn,limit=words.length){
    must(obj(t[k]))
    for(let [s,v] of Object.entries(t[k]))must(String(+s)===s&&num(+s,limit-1)&&fn(v,+s))
  }
  for(let k of ['seen','fav','skip'])checkMap(k,boolean)
  for(let k of ['days','gifts'])checkMap(k,boolean,100000)
  checkMap('miss',v=>num(v))
  checkMap('due',v=>obj(v)&&num(v.level+1,5)&&num(v.date,100000))
  checkMap('skills',v=>arr(v,x=>num(x),9)&&v.length===9)
  checkMap('decks',(v,id)=>{
    const valid=x=>idx(x)&&words[x].topic===id
    return obj(v)&&v.id===id&&arr(v.queue,valid,8)&&v.queue.length>0&&arr(v.again,valid,8)&&num(v.index,v.queue.length)&&num(v.round)&&boolean(v.reverse)&&boolean(v.revealed??false)
  },studyGroups.length)
  checkMap('journal',v=>obj(v)&&arr(v.newIds,idx)&&arr(v.reviews,idx)&&num(v.ok)&&num(v.total)&&num(v.time),100000)
  for(let k of ['times','bests','arcStats']){
    must(obj(t[k]))
    for(let [s,v] of Object.entries(t[k]))must(/^[a-zA-Z0-9:-]{1,36}$/.test(s)&&Number.isFinite(v)&&v>=0&&v<1e12)
  }
  must(obj(t.room)&&obj(t.garden))
  checkExtras(t,must,num,arr)
  while(t.levels.length<studyGroups.length)t.levels.push(0)
  return t
}
function backupScreen(){
  classicSource=null
  leaveSession();inbox=null
  const entries=localKeys13()
  panel('存档管理','book',`<div class="stack"><p>进度仅保存在当前浏览器。换设备、清理缓存前，请下载备份。存档包含学习记录、金币、房间和农场。</p>
  <div class="paper12">${profileSummary(state)}</div>${loadProblem?'<p class="no">'+loadProblem+'</p>':''}
  ${btn('下载完整存档','snapshot()','green')}
  <label class="btn soft">选择存档文件<input type="file" accept=".json,application/json" hidden onchange="readBackup(this.files[0])"></label><div class="paper12 bridge13"><b>以前用过早期版？</b><p>160、320、400、480 词版另有存档。先比对，再决定是否合并。</p>${btn('检查早期版存档','classic13()','wide soft')}</div>${entries}${btn('返回今日计划','daily()')}</div>`)
}
function profileSummary(d){return '练过 '+Object.values(d.seen).filter(Boolean).length+' 词 · '+d.levels.reduce((a,b)=>a+b,0)+' 关 · '+d.coins+' 金币'}
function previewLocal(suffix){
  try{previewProfile(JSON.parse(localStorage.getItem(key+suffix)))}catch{msg('本地备份无效，原进度未改变')}
}
async function readBackup(file){
  if(!file)return
  const turn=seq
  try{
    if(file.size>4000000)throw Error()
    const p=JSON.parse(await file.text());if(turn!==seq||!box.open)return
    if(p.app!=='word-isle-atlas'||![12,13].includes(p.version))throw Error()
    previewProfile(p.progress)
  }catch{msg('文件无效或版本不兼容，原进度未改变')}
}
function previewProfile(d){
  classicSource=null
  inbox=validateProfile(d)
  panel('确认恢复','book',`<div class="stack"><div class="paper12">当前 · ${profileSummary(state)}</div><div class="paper12">将恢复 · ${profileSummary(inbox)}</div>
  <p>恢复将替换本机进度。当前存档会先保留一份，之后可以在存档管理中回退。</p>${btn('取消，保留当前进度','backupScreen()','green')}${btn('确认替换','applyProfile()')}</div>`)
}
function applyProfile(){
  if(!inbox||!storage)return msg('当前无法写入，请先导出本页进度')
  try{
    if(localStorage.getItem(key)!==baseline)throw Error()
    localStorage.setItem(key+'.undo',JSON.stringify(state))
    const raw=JSON.stringify(inbox)
    localStorage.setItem(key,raw);baseline=raw;state=inbox;inbox=null;home();msg('存档恢复成功')
  }catch{msg('无法安全恢复，原进度未替换')}
}
const ranks=['陌生','模糊','熟悉','掌握','长期记忆'],axes=['释义','拼写','听力']
function rankOf(w){return Math.min(4,Math.max(0,(state.due[w.id]?.level??-1)+1))}
function logToday(){
  return state.journal[day()]??={newIds:[],reviews:[],total:0,ok:0,time:0}
}
function touchWord(i,card=false){
  const log=logToday(),d=day()
  if(!state.seen[i]&&!log.newIds.includes(i))log.newIds.push(i)
  else if(!log.newIds.includes(i)&&!log.reviews.includes(i))log.reviews.push(i)
  state.days[d]=true;state.seen[i]=true
  if(card&&!state.due[i])state.due[i]={level:-1,date:d}
}
function startWatch(){if(run)run.watch=performance.now()}
function axisFor(r){
  if(r.axis!=null)return r.axis
  if(r.tour)return [0,0,2,1][r.i]
  if(r.special)return r.kind===2||r.kind===3&&r.n>=4?1:0
  return r.m===6?2:[1,7].includes(r.m)?1:0
}
function traceAnswer(w,ok){
  const d=day(),i=w.id,r=run,a=axisFor(r),stats=state.skills[i]??=Array(9).fill(0)
  const now=performance.now(),elapsed=Math.min(90000,Math.max(0,Math.round(now-(r.watch??now))))
  r.watch=now
  touchWord(i)
  const log=logToday();log.total++;log.ok+=+ok;log.time+=elapsed
  stats[a*2]++;stats[a*2+1]+=+ok
  stats[6]=elapsed;stats[7]=d;stats[8]=ok?stats[8]+1:0
  if(!ok)return
  const old=state.due[i]
  if((!old||old.date<=d)&&(!state.miss[i]||r.review&&canRetire13(r,w))){
    const accuracy=stats[a*2+1]/stats[a*2],slow=elapsed>(a===1?8500+900*w.en.length:a===2?14500:11000)
    let stage=Math.min((old?.level??-1)+1,4)
    if((accuracy<.65||slow)&&stage>0)stage--
    if(stats[8]>=3&&stage===0&&old?.level===0)stage=1
    const days=[1,3,7,14,30][stage]
    state.due[i]={level:stage,date:d+(slow?Math.max(1,Math.round(days*.6)):days)}
  }
}
function knowledge(w){
  const st=state.skills[w.id]||Array(9).fill(0)
  const next=state.due[w.id]?.date
  const line=axes.map((n,k)=>n+' '+(st[2*k]?st[2*k+1]+'/'+st[2*k]:'—')).join('　')
  return `<div class="memory-row"><span>${state.skip[w.id]?'已跳过':ranks[rankOf(w)]} · ${line}</span>
  <button class="textbtn" onclick="skipWord(${w.id},true)">${state.skip[w.id]?'恢复学习':'太简单了'}</button></div>${next!=null&&!state.skip[w.id]?'<small class="muted">下次复习 · '+(next<=day()?'今天':dateLabel(next))+'</small>':''}`
}
function skipWord(i,fromList=false){
  state.skip[i]=!state.skip[i];save()
  if(fromList){listWords(bookPage);return}
  if(cardSession&&cardSession.queue[cardSession.index]===i){
    const d=cardSession;d.index++;d.revealed=false
    if(d.index===d.queue.length&&!d.again.length){delete state.decks[d.id];save()}
    else storeDeck()
    renderCard()
  }
  msg('已跳过，单词本中可恢复')
}
function dayBadge(){
  const n=state.journal[day()]?.newIds.length||0
  return `<div class="dock12"><button class="panel" onclick="daily()">${icon('flag',25)}<span>今日计划<small>${n} / ${state.goal} 新词</small></span></button>
  <button class="panel" onclick="cottage()">${cat(31)}<span>猫咪小屋<small>${names[state.buddy]} · Lv.${1+Math.floor(state.meals[state.buddy]/3)}</small></span></button></div>`
}
function freshPool(){
  return [...group(),...topicWords(activeTheme()).filter(w=>w.topic!==topic()),...bookOrder.filter(w=>themeFor(w.topic)!==activeTheme())].filter(w=>!state.seen[w.id]&&!state.skip[w.id])
}
function scheduled(){
  return due().sort((a,b)=>(state.miss[b.id]||0)-(state.miss[a.id]||0)||state.due[a.id].date-state.due[b.id].date)
}
function drillLink13(){
  const n=Math.min(5,difficult13().length)
  return n?`<div class="paper12 review13"><b>错词再挑战 · ${n} 词</b><p>先辨义，再默写。两次都独立答对，才从本轮错词中移出。</p>${btn('开始两轮挑战','revisit13()','wide green')}</div>`:''
}
function daily(){
  leaveSession()
  const log=logToday(),num=log.newIds.length,left=Math.min(freshPool().length,Math.max(0,state.goal-num)),pool=scheduled()
  const hist=Array(5).fill(0),diary=Array.from({length:28},(_,i)=>{
    let d=day()-27+i,l=state.journal[d],count=l?l.newIds.length+l.reviews.length:0,v=count||(state.days[d]?1:0)
    return `<i title="${dateLabel(d)} · ${count?count+' 词':v?'有学习记录':'未学习'}" data-v="${v>=40?4:v>=20?3:v>=8?2:v?1:0}"></i>`
  }).join('')
  let skill=axes.map(()=>[0,0])
  for(let w of words)if(!state.skip[w.id]){
    hist[rankOf(w)]++
    const st=state.skills[w.id]
    if(st)skill.forEach((p,a)=>{p[0]+=st[a*2];p[1]+=st[a*2+1]})
  }
  const forgotten=pool.filter(w=>state.miss[w.id]).length
  panel('今日计划','flag',`<div class="stack plan12">
    <div class="paper12 plan-top"><div class="between"><div><b>${dateLabel()}　新词目标</b><h2>${num} <small>/ ${state.goal} 词</small></h2></div>${cat(62)}</div>
    <div class="progressbar"><i style="width:${Math.min(100,num/state.goal*100)}%"></i></div>
    <div class="choose12">${[20,40,60,100].map(g=>`<button aria-pressed="${state.goal===g}" onclick="state.goal=${g};save();daily()">${g} 词</button>`).join('')}</div></div>
    <div class="grid">${btn(left?'学新词 · '+Math.min(left,8):'新词已完成',"practicePlan('new')",'',left?'':'disabled')}${btn('到期复习 · '+pool.length,"practicePlan('due')",'green',pool.length?'':'disabled')}</div>
    <p class="muted">从「${themeName()}」当前组起学。到期词中有 ${forgotten} 个错词。答错当天重练，按正确率和用时调整复习间隔。</p>
    ${townLink15()}${drillLink13()}${invite14()}${readingLink()}
    ${num>=state.goal||state.gifts[day()]?btn(state.gifts[day()]?'重读今日猫咪来信':'拆开猫咪来信 · 领取小鱼','readLetter()','gold'):''}
    <div class="paper12"><div class="between"><b>今日报告</b><span>独立答对 ${log.ok}/${log.total}</span></div>
    <p>复习 ${log.reviews.length} 词 · 平均作答 ${log.total?(log.time/log.total/1000).toFixed(1)+' 秒':'—'}</p>
    <div class="heat12">${diary}</div><small>近 28 天 · 颜色越深，当天练习的不同单词越多</small><button class="textbtn" onclick="calendar15()">查看未来 7 天复习日历 →</button></div>
    <h3>专项练习</h3><div class="three12">${skill.map(([n,h],i)=>`<button class="tile" onclick="practicePlan(${i})">${axes[i]}<small>${n?Math.round(h/n*100)+'%':'未测试'}</small></button>`).join('')}</div>
    <div class="paper12"><b>记忆分布</b><div class="dist12">${hist.map((n,i)=>`<span>${ranks[i]}<b>${n}</b></span>`).join('')}</div><small>陌生含未学词。太简单的词不再进入自动计划，仍可在原组闯关。</small></div>
    <div class="grid">${btn('易混词对决','pairMenu15()','soft')}${btn('查看跳过的词',"book('skip')")}</div>
    ${btn('备份与恢复进度','backupScreen()','green')}${loadProblem?'<p class="no">'+loadProblem+'</p>':''}</div>`,2)
}
function readLetter(){
  const n=day(),log=logToday()
  if(!state.gifts[n]&&log.newIds.length<state.goal)return
  if(!state.gifts[n]){state.gifts[n]=true;state.food+=2;save();drawHeader();sfx('level')}
  const notes=['我在窗边听到你读英语了。明天再来读一小段给我听吧。','遇到难词先在旁边画颗星，回头再看时，我会陪着你。','你今天又给小岛添了一点光，晚风里都是新学会的词。','我在花园里留了个位置，等你来种下一颗种子。','背到这里辛苦啦。今晚的月亮很好看，抬头看看吧。']
  panel('猫咪来信','heart',`<article class="paper12 letter12">${cat(74)}<h3>给今天的你</h3><p>今天你学了 ${log.newIds.length} 个新词。${notes[n%notes.length]}</p><b>${names[state.buddy]}　·　小鱼 × 2 已送达</b></article>${btn('收好信，回到小屋','cottage()','wide mt')}`)
}
function practicePlan(mode){
  const fresh=mode==='new',dueOnly=mode==='due'
  const ratio=(w,a)=>{let s=state.skills[w.id];return s?(s[a*2+1]+1)/(s[a*2]+2):.5}
  const pool=(fresh?freshPool():dueOnly?scheduled():bookOrder.filter(w=>state.seen[w.id]&&!state.skip[w.id]).sort((x,y)=>ratio(x,mode)-ratio(y,mode))).slice(0,fresh?Math.min(8,state.goal-logToday().newIds.length):8)
  if(!pool.length&&!fresh&&!dueOnly)pool.push(...group().filter(w=>!state.skip[w.id]))
  if(!pool.length)return msg('没有可练习的词，请先学一组新词')
  start(4,false,pool,mode)
}
function prepareDaily(r){
  if(r.plan==null)return
  if(r.plan==='read'||r.plan==='two')return build13(r)
  r.types=r.items.map(w=>{
    if(r.plan==='new')return 2
    if(r.plan!=='due')return [2,7,6][r.plan]
    const s=state.skills[w.id]||Array(9).fill(0)
    const scores=axes.map((_,j)=>(s[j*2+1]+1)/(s[j*2]+2))
    return [2,7,6][scores.indexOf(Math.min(...scores))]
  })
}
function newPreview(w){
  panel('今日新词','book',`<div class="stack"><div class="between"><b>${themes[w.topic]}</b>${run.n+1} / ${run.items.length}</div>
   <article class="recall-sheet unfold"><div class="focus-word"><h2>${w.en}</h2>${soundButton(w)}</div><div class="recalled"><h3>${w.cn}</h3><p>${w.def}</p><div class="context">${exampleLine(w)}<p class="muted">${w.zh}</p>${deepNote(w,true)}</div></div></article>
   ${btn('记好了，测一下','question(true)','green')}${btn('太简单了，跳过','skipPreview()')}</div>`,2,true)
}
function skipPreview(){
  state.skip[run.items[run.n].id]=true;save()
  run.items.splice(run.n,1);run.types.splice(run.n,1)
  if(run.n>=run.items.length)return daily()
  question()
}

