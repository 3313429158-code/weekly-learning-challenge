'use strict'
const venues15=[['咖啡馆',3,'听音点单'],['花店',8,'记忆花园'],['海边别墅',16,'随身听']]
function picture15(t){
 return `<span class="scene14" aria-hidden="true" style="background-image:url(lands${Math.floor(t/9)}.webp);background-position:${[.65,50,99.35][t%3]}% ${[.65,50,99.35][Math.floor(t%9/3)]}%"></span>`
}
function building15(k){
 const roof=['#cf6043','#bd5784','#497fa9'][k],light=['#ff9464','#ff94bc','#7ed1e8'][k]
 const sign=[
 '<path fill="#fff5d1" d="M15 12H23V17H21V18H16V17H15Z M23 13H25V16H23"/><path d="M17 11V9M20 11V8" stroke="#fff6df" class="steam15"/>',
 '<path fill="#ffd8e2" d="M18 11V9H22V11H25V15H22V18H18V15H15V11Z"/><path fill="#ffbc31" d="M18 12H22V15H18Z"/>',
 '<path fill="#ffdb45" d="M18 11L20 7L22 11H26L23 14L24 18L20 16L16 18L17 14L14 11Z"/>'
 ][k]
 return `<svg viewBox="0 0 40 40" shape-rendering="crispEdges" aria-hidden="true" stroke="#4a3042" stroke-width="1" stroke-linejoin="round">
 <ellipse cx="20" cy="36" rx="19" ry="3" opacity=".25" stroke="none"/>
 <path fill="#fff0c1" d="M5 16H35V35H5Z"/><path fill="#9e5645" d="M4 33H36V36H4Z M26 4H31V14H26Z"/>
 <path fill="${roof}" d="M2 17V14H5V11H8V8H11V5H14V3H26V5H29V8H32V11H35V14H38V17Z"/>
 <path stroke="${light}" stroke-width="2" d="M7 13H33M11 9H29M15 5H25"/><path fill="#724351" d="M15 20H25V35H15Z"/>
 <path fill="#ffc960" d="M17 22H23V28H17Z M7 21H13V29H7Z M27 21H33V29H27Z"/>
 <path stroke="#fff6c3" stroke-width="2" d="M9 23V27 M29 23V27M19 24V26M22 31H23"/>
 <path fill="#ffedcc" d="M4 16H36L38 20H2Z"/><path fill="${roof}" stroke="none" d="M5 17H9V20H4ZM13 17H17V20H13ZM21 17H25V20H21ZM29 17H33L34 20H29Z"/>
 <path fill="#e3b07b" d="M14 34H26V36H14Z"/><path fill="#479b68" d="M1 34V31H3V29H7V31H10V35H1ZM30 35V32H32V30H36V32H39V35Z"/>
 <path stroke="${light}" stroke-width="2" d="M4 31H6M7 33H9M32 33H34M35 32H37"/>${sign}</svg>`
}
function learned15(){return words.filter(w=>state.seen[w.id])}
function townLink15(){
 return `<button class="way15" onclick="town15()">${building15(0)}<span><b>猫咪小镇</b><small>外贸英语 · 易混词 · 复习日历</small></span><span>›</span></button>`
}
function town15(){
 leaveSession()
 const n=learned15().length,next=venues15.find(v=>v[1]>n),deals=trade15.filter((_,i)=>stat15('deal'+i)).length
 panel('猫咪小镇','map',`<section class="stack">
 <div class="between"><b>练过 ${n} 词</b><button class="textbtn" onclick="cottage()">回猫咪小屋 ›</button></div>
 <div class="street15">${picture15(13)}${venues15.map(([title,need,desc],i)=>`<button class="house15 ${n<need?'sleep15':''}" onclick="enter15(${i})">${building15(i)}<b>${title}</b><small>${n<need?'还差 '+(need-n)+' 词':desc}</small></button>`).join('')}<div class="walker15">${cat(36)}</div></div>
 <p class="muted">${next?'再练 '+(next[1]-n)+' 个不同的词，就能开放'+next[0]+'。':'三家店都开门啦，点建筑就能进去。'}旧进度也算，不花金币。</p>
 <button class="dock15" onclick="tradeList15()">${picture15(17)}<b>外贸英语模拟　›</b><span>报价、议价、催货、售后 · 已练 ${deals}/8</span></button>
 <div class="grid hubs15"><button class="tile" onclick="pairMenu15()">${icon('pair',30)}<b>易混词对决</b><small>双向语境 · 16 组</small></button><button class="tile" onclick="calendar15()">${icon('book',30)}<b>复习日历</b><small>今天到期 ${due().length} 词</small></button></div>
 <div class="grid">${btn('今日计划','daily()') }${btn('猫咪邮局','album14()')}</div></section>`)
}
function enter15(k){
 const all=learned15(),left=venues15[k][1]-all.length
 if(left>0)return msg('再练 '+left+' 个不同的词开放'+venues15[k][0]+'，可以先做易混词对决')
 const pool=shuffle(all.filter(w=>!state.skip[w.id]))
 if(!pool.length)return msg('已学词全部设为跳过，可在单词本恢复')
 leaveSession();sfx('flip')
 if(!k)return cafe15(pool.slice(0,5))
 if(k===1)return flowers15(pool.slice(0,8))
 const fav=pool.filter(w=>state.fav[w.id])
 radio15([...fav,...pool.filter(w=>!state.fav[w.id])].slice(0,8))
}
function cafe15(pool){
 run={side:true,cafe:true,pool}
 panel('咖啡馆','sound',`<div class="stack"><div class="dock15">${picture15(21)}<b>${names[state.buddy]}的听力小单</b><span>从学过的词里听音辨义</span></div>
 <p>这单有 ${pool.length} 个词。听英文选中文，听不清可以重复播放。用文字提示的词会再安排复习。</p>
 ${btn('接单 · 听音辨词','serve15()','green')}${btn('回小镇','town15()')}</div>`)
}
function serve15(){if(run?.cafe)start(4,false,run.pool,2)}
function flower15(stage,i){
 const color=['#ff9b88','#ffda45','#ea96ff','#ff7da6'][i%4]
 return `<svg aria-hidden="true" viewBox="0 0 24 26" shape-rendering="crispEdges" stroke="#55374a" stroke-width="1">
 <path fill="#ce7550" d="M5 17H19V20H18V24H6V20H5Z"/><path d="M6 19H18" stroke="#ffca78"/>
 <g class="sprout15"><path stroke="#356646" stroke-width="2" d="M12 17V${stage?8:13}"/>
 <path fill="#63c576" d="M11 16H6V14H4V11H9V13H11ZM13 15V12H16V10H21V13H18V15Z"/>
 ${stage>0?stage===1?`<path fill="${color}" d="M9 5H15V10H9Z"/>`:`<path fill="${color}" d="M9 4V2H15V4H18V9H15V11H9V9H6V4Z"/><path fill="#fff89a" d="M10 5H14V8H10Z"/>`:''}
 ${stage>=3?'<path stroke="#f38a35" d="M3 3V7M1 5H5M21 1V5M19 3H23"/>':''}</g></svg>`
}
function flowers15(pool){
 run={side:true,garden15:true,pool}
 panel('花店 · 记忆花园','heart',`<div class="stack"><div class="between"><button class="textbtn" onclick="town15()">‹ 小镇</button><button class="textbtn" onclick="enter15(1)">换一批</button></div>
 <p class="muted">每盆花代表一个学过的词。复习后会从嫩芽变成花苞，熟悉后开花。点花看释义和下次复习时间。</p>
 <div class="plots15">${pool.map((w,i)=>`<button aria-pressed="false" onclick="pluck15(${i},this)">${flower15(rankOf(w),i)}<b>${w.en}</b><small>${ranks[rankOf(w)]}</small></button>`).join('')}</div>
 <div id="plant15" role="status"></div>${btn('查看复习日历','calendar15()','green')}</div>`,0,true)
}
function pluck15(i,el){
 if(!run?.garden15)return
 const w=run.pool[i],d=state.due[w.id]?.date
 stopVoice();sfx('drop')
 box.querySelectorAll('.plots15 button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
 $('#plant15').innerHTML=`<article class="paper12"><div class="between"><b>${w.cn}</b>${soundButton(w)}</div><p>${w.phrase} · ${phraseCN[w.id]}</p><div class="between"><small>下次复习 · ${d==null?'待安排':d<=day()?'今天':dateLabel(d)}</small><button class="textbtn" onclick="readerStar13(${w.id},this)">${state.fav[w.id]?'已收藏':'收藏'}</button></div></article>`
 $('#plant15').scrollIntoView({block:'nearest'})
}
function radio15(pool){
 run={side:true,radio:true,pool}
 panel('海边别墅 · 随身听','sound',`<div class="stack"><div class="between"><button class="textbtn" onclick="town15()">‹ 小镇</button><button class="textbtn" onclick="enter15(2)">换一批</button></div>
 <div class="dock15">${picture15(13)}<b>海风伴读</b><span>先读单词，再听例句 · 已学收藏词优先</span></div>
 <div class="grid">${btn('▶ 连续播放','stream15(this)','green','aria-pressed="false"')}${btn('常速','rate15(this)')}</div>
 ${pool.map((w,i)=>`<div id="sound15-${i}" class="paper12 track15"><div class="between"><b>${w.en} · ${w.meaning}</b>${soundButton(w)}</div><p class="en15" lang="en">${w.s.replace('_',w.en)}</p><div class="between"><small>${w.zh}</small>${exampleButton(w)}</div></div>`).join('')}</div>`,0,true)
}
function rate15(el){
 if(!run?.radio)return
 run.slow=!run.slow
 el.textContent=run.slow?'慢速':'常速'
}
function stream15(el){
 if(!run?.radio)return
 if(continuous13){stopVoice();return}
 stopVoice()
 let r=run,n=0,active
 const reset=()=>{continuous13=null;active?.classList.remove('now15');el.textContent='▶ 连续播放';el.setAttribute('aria-pressed','false')}
 const advance=()=>{
  if(run!==r||!box.open||n>=r.pool.length*2)return reset()
  const j=Math.floor(n/2),line=!!(n++%2)
  active?.classList.remove('now15')
  active=$('#sound15-'+j)
  if(!active)return reset()
  active.classList.add('now15');active.scrollIntoView({block:'nearest'})
  speak(r.pool[j].id,null,line,()=>{reset();msg('当前设备没有可用的朗读声音，可以先看双语例句')},advance,r.slow ? .7 : line ? .91 : .84)
 }
 continuous13=reset;el.textContent='■ 停止播放';el.setAttribute('aria-pressed','true');advance()
}

