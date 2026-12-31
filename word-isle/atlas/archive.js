'use strict'
// Only read the older site's own public save format. The old key is never modified.
const classicKey='wordIslet.study.1'
let classicSource=null
function translateClassic(raw,primary){
  const old=JSON.parse(raw)
  const n=old.levels?.length
  if(![20,40,50,60].includes(n))throw Error('unknown layout')
  const mixed=n===60&&('routeScore' in old||'sail' in old||'routes' in old)
  const map=n===50||n===40?old400Map.slice(0,n*8):Array.from({length:mixed?160:n*8},(_,i)=>i)
  const core=(n===40||n===50||mixed)?20:n
  for(const k of ['seen','fav','miss','due'])if(!old[k]||Object.keys(old[k]).some(x=>String(+x)!==x||!Number.isInteger(+x)||+x<0||+x>=n*8))throw Error()
  // Do not require retired games to use the current score schema.
  const transferable={...defaults(),...memoryDefaults()}
  for(const field of ['levels','seen','fav','due','miss','coins','points','days','food','unlocked','meals']){
    if(Object.hasOwn(old,field))transferable[field]=old[field]
  }
  const src=validateProfile(transferable),m=validateProfile(JSON.parse(JSON.stringify(primary)))
  let changes=0
  for(let [j,id] of map.entries()){
    if(src.seen[j]&&!m.seen[id]){m.seen[id]=true;changes++}
    if(src.fav[j]&&!m.fav[id]){m.fav[id]=true;changes++}
    if(src.due[j]&&!m.due[id]){
      m.due[id]={date:src.due[j].date,level:src.due[j].level};changes++
    }
    if(src.miss[j]&&!(m.skills[id]&&!m.miss[id])&&src.miss[j]>(m.miss[id]||0)){
      m.miss[id]=src.miss[j];m.due[id]={date:day(),level:-1};changes++
    }
  }
  for(let [d,v] of Object.entries(src.days))if(v&&!m.days[d]){m.days[d]=true;changes++}
  for(let j=0;j<core;j++)if(src.levels[j]>m.levels[j]){m.levels[j]=src.levels[j];changes++}
  for(let k of ['coins','food','points'])if(src[k]>m[k]){m[k]=src[k];changes++}
  src.meals.forEach((v,k)=>{if(v>m.meals[k]){m.meals[k]=v;changes++}})
  for(let v of src.unlocked)if(!m.unlocked.includes(v)){m.unlocked.push(v);changes++}
  if(primary.classicDone)changes=0
  m.classicDone=true
  return {m:validateProfile(m),src,changes,core,count:map.length,n}
}
function brief13(d){
  return `<span>练过 ${Object.values(d.seen).filter(Boolean).length} 词 · ${d.levels.reduce((a,b)=>a+b,0)} 关<br>${d.coins} 金币 · ${d.food} 条小鱼<br>收藏 ${Object.values(d.fav).filter(Boolean).length} · 错词 ${Object.values(d.miss).filter(Boolean).length}</span>`
}
function classic13(){
  leaveSession();classicSource=null;inbox=null
  const back=btn('返回存档管理','backupScreen()','green')
  let report,groups
  try{
    let raw=localStorage.getItem(classicKey)
    if(!raw)report=`<p>这个浏览器没找到早期版的本地记录。请在当初使用的设备和浏览器里打开本页检查。微信、Safari 和 Chrome 可能各有一份记录。</p>${back}`
    else{
      const record=JSON.parse(raw)
      if(Array.isArray(record?.levels))groups=record.levels.length
      let {m,src,changes,core,count,n}=translateClassic(raw,state)
      report=`<b>早期版 · ${n*8} 词</b><div class="paper12">${brief13(src)}</div>
        <div class="recover13"><div><b>当前地图</b>${brief13(state)}</div><div><b>${state.classicDone?'曾经合并':'合并后预计'}</b>${brief13(state.classicDone?state:m)}</div></div>
        <p class="muted">能按英文对应 ${count} 个词。只同步内容相同的前 ${core} 组关卡，其他关卡和早期小游戏记录留在旧版。收藏合并，已复习消除的错词不再加入，金币、小鱼、喂食次数和关卡取较大值，不累加。保留当前选猫、地图及未完成的词卡。</p>
        ${state.classicDone?'<p class="shield13">这份地图存档已合并过早期记录，无需重复操作。</p>':changes?`<p class="shield13">只从当前浏览器读取，旧版原件不动。确认后会先备份当前进度，可在存档管理中撤回。</p>${btn('确认合并到当前地图','merge13()','gold')}`:'<p>没有需要补入的新进度。</p>'}${back}`
      if(changes){inbox=m;classicSource=raw}
    }
  }catch{report='<p>读到了早期记录，但'+(groups==null?'未找到完整的关卡表':![20,40,50,60].includes(groups)?'暂未收录这份 '+groups+' 组词表':'这份 '+groups+' 组记录中有字段未通过检查')+'。已停止合并，两份原件都保留。</p>'+back}
  panel('检查早期版存档','book','<div class="stack">'+report+'</div>',2)
}
function merge13(){
  if(!inbox||!classicSource||state.classicDone)return
  try{
    if(localStorage.getItem(classicKey)!==classicSource)throw Error()
  }catch{return msg('早期版记录有变化，请返回重新检查')}
  classicSource=null;applyProfile()
}
function localKeys13(){
  const list=[['.pre13','升级到本版前的存档'],['.pre12','更早的地图存档'],['.undo','最近导入或合并前的存档']]
  let html=''
  for(const [suffix,name] of list){
    try{if(localStorage.getItem(key+suffix))html+=btn('查看'+name,"previewLocal('"+suffix+"')",'soft')}catch{}
  }
  return html
}
