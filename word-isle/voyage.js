'use strict'
const hasMotion=()=>!state.calm&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function fleet(){
 return '<div class="farSky" aria-hidden="true"><i></i><i></i><i></i></div><div class="meteor" aria-hidden="true"></div>'
}
function daysInRow(){
 let d=day(),n=0
 if(!state.days[d])d--
 while(state.days[d--])n++
 return n
}
function diary(){
 let rows=Array.from({length:7},(_,k)=>{let d=day()-6+k;return {v:state.daily[d]?.count||0,day:d,label:k===6?'今天':'周'+'日一二三四五六'[new Date(d*86400000).getUTCDay()]}})
 let high=Math.max(...rows.map(x=>x.v),8)
 return '<div class="between"><b>近 7 天 · 每天独立答对的词</b><span class="tag">连续 '+daysInRow()+' 天</span></div><div class="week">'+rows.map(x=>'<div><b>'+x.v+'</b><div><i style="height:'+x.v*100/high+'%"></i></div>'+x.label+'</div>').join('')+'</div>'
}
function itinerary(count){
 const today=state.daily[day()]?.ids||{},here=topic()
 const priority=w=>state.miss[w.id]?0:state.due[w.id]?.date<=day()?1:!state.seen[w.id]?2:today[w.id]?4:3
 return words.slice().sort((a,b)=>{
 let ap=priority(a),bp=priority(b)
 if(ap!==bp)return ap-bp
 if(ap===0)return state.miss[b.id]-state.miss[a.id]||a.id-b.id
 if(ap===1||ap===3)return (state.due[a.id]?.date??0)-(state.due[b.id]?.date??0)||a.id-b.id
 return (a.topic!==here)-(b.topic!==here)||a.id-b.id
 }).slice(0,count)
}
function voyage(){
 seq++;stopVoice();run=null
 let t=state.routeSize||5,a=itinerary(t),c=a.filter(w=>state.miss[w.id]).length,d=a.filter(w=>!state.miss[w.id]&&state.due[w.id]?.date<=day()).length,n=a.filter(w=>!state.seen[w.id]&&!state.miss[w.id]&&!state.due[w.id]).length,done=state.daily[day()]?.count||0
 let plan=[[c,'错词'],[d,'到期'],[n,'新词'],[t-c-d-n,'巩固']].filter(([v])=>v).map(([v,k])=>v+' 个'+k).join(' · ')
 let pending=state.sail,ready=done>=8&&!state.daily[day()]?.taken
 panel('今日航线','flag',`<div class="stack">
 <div class="cruise"><div><b>今天已答对 ${done} 个词</b><p>${ready?'可以领宝箱啦':done>=8?'今日宝箱已领取':'再学 '+(8-done)+' 个不同的词领宝箱'}</p></div>${cat(62)}</div>
 ${ready?btn('领取每日宝箱','daily()','green'):''}
 ${pending?`<div class="resume"><b>上次练到 ${pending.n} / ${pending.ids.length} 题</b>${btn(pending.n===pending.ids.length?'查看结果':'继续上次练习','resumeSail()','')}</div><button class="textbtn" onclick="resetPlan()">放弃本轮，重新选词</button>`:`
 <div class="tabs band">${[3,5,8].map(v=>`<button class="${v===t?'on':''}" aria-pressed="${v===t}" onclick="routeSize(${v})">${v} 词 · 约 ${Math.ceil(v*.55)} 分钟</button>`).join('')}</div>
 <div class="center"><b>${plan}</b><p class="muted">先复习错词和到期词，再优先学本章新词。</p></div>
 <div class="row">${btn('先看词卡','deckStart()','soft flex')}${btn('直接挑战','sailNow()','flex')}</div>`}
 ${talkLink()}
 <div class="logbook">${diary()}</div>
 <div class="row">${btn('错词 · '+errors().length,"book('miss')","soft flex")}${btn('到期 · '+due().length,"book('due')","soft flex")}</div>
 </div>`,3)
}
function routeSize(n){state.routeSize=n;save();fx('tap');voyage()}
function resetPlan(){
 panel('重新选词','map','<div class="stack center"><p>已答题目的奖励和错词记录都会保留。要结束当前这轮练习吗？</p>'+btn('保留并返回','voyage()','')+btn('结束本轮','state.sail=null;save();voyage()')+'</div>',3)
}
function deckStart(){
 seq++;stopVoice();run={special:true,extra:true,deckView:true,items:itinerary(state.routeSize||5),n:0}
 showFace(false)
}
function showFace(back){
 let r=run,w=r.items[r.n];stopVoice();fx('flip')
 panel('航前词卡','book',`<div class="stack"><div class="between"><b>${r.n+1} / ${r.items.length}　${themes[w.topic]}</b><span class="tag">${state.miss[w.id]?'错过 '+state.miss[w.id]+' 次':state.seen[w.id]?'复习':'新词'}</span></div>
 <button class="studyCard ${back?'reverseFace':''}" onclick="showFace(${!back})"><strong>${w.en}</strong>${back?`<b>${w.cn}</b><span>${w.def}</span><span>${w.phrase}</span><span>${sentence(w)}</span><span class="muted">${w.zh}</span>`:`<span>${w.phrase}</span><small>先想一想，点卡片翻面</small>`}</button>
 <div class="between"><button class="textbtn" onclick="speak(${w.id})">${icon('sound',20)} 单词</button><button class="textbtn" onclick="speak(${w.id},true)">例句</button><button class="textbtn" onclick="favHere(${w.id},this)">${state.fav[w.id]?'★ 已收藏':'☆ 收藏'}</button></div>
 <div class="row">${btn('上一张','run.n--;showFace(false)','soft flex',r.n?'':'disabled')}${r.n+1===r.items.length?btn('开始挑战','sailNow(run.items)','flex'):btn('下一张','run.n++;showFace(false)','flex')}</div>${btn('回到今日航线','voyage()')}</div>`,3)
}
function favHere(id,el){state.fav[id]=!state.fav[id];el.textContent=state.fav[id]?'★ 已收藏':'☆ 收藏';fx('tap');save()}
function sailNow(list=itinerary(state.routeSize||5)){
 let ids=list.map(w=>w.id)
 state.sail={ids,types:list.map((w,i)=>state.miss[w.id]?1:state.seen[w.id]?[7,3,2][i%3]:[2,3,1][i%3]),n:0,count:ids.length,gain:0,hits:0,wrong:[],fixed:[],postcards:[]}
 save();resumeSail()
}
function resumeSail(){
 let p=state.sail
 if(!p)return voyage()
 seq++;stopVoice()
 run={...p,items:p.ids.map(i=>words[i]),mode:4,review:true,sailing:true,busy:false,wrong:new Set(p.wrong),types:[...p.types],fixed:[...p.fixed],postcards:[...p.postcards]}
 if(run.n===run.items.length)endSail();else question()
}
function progressSail(r,w,full){
 if(!r.sailing)return
 if(!full&&r.n<=r.count){
  r.items.push(w);r.types.push(7)
 }else if(full&&r.n>r.count){
  r.wrong.delete(w.id);r.fixed.push(w.id)
 }
 state.sail={ids:r.items.map(v=>v.id),types:r.types,n:r.n,count:r.count,gain:r.gain,hits:r.hits,wrong:[...r.wrong],fixed:r.fixed,postcards:r.postcards}
 save()
}
function endSail(){
 let r=run
 if(r.finished)return
 r.finished=true;state.sail=null;save();draw();celebrate(!r.wrong.size)
 let list=r.items.slice(0,r.count).map(w=>`<div class="between logline"><div><b>${w.en}</b> ${soundButton(w)} <p class="muted">${w.cn}</p></div><span class="tag">${r.wrong.has(w.id)?'待复习':r.fixed.includes(w.id)?'重练答对':'一次答对'}</span></div>`).join('')
 panel('航行日志','flag',`<div class="stack"><div class="cruise"><div><b>答对 ${r.count-r.wrong.size} / ${r.count} 词</b><p>重练答对 ${r.fixed.length} 词 · +${r.gain} 金币</p></div>${cat(60)}</div>${cardSummary(r)}${list}${r.wrong.size?btn('再练这 '+r.wrong.size+' 个词','retry()','green'):''}${btn('回到今日航线','voyage()','')}</div>`,3)
}
function spellNote(w,guess){
 let s=guess.trim().toLowerCase(),a=w.en
 if(accepts(w,s))return ''
 let k=0,e=0
 while(k<s.length&&k<a.length&&s[k]===a[k])k++
 while(e<s.length-k&&e<a.length-k&&s[s.length-1-e]===a[a.length-1-e])e++
 let bad=s.slice(k,s.length-e),good=a.slice(k,a.length-e)
 if(!good)return '<div class="typoNote">第 '+(k+1)+' 位起，多写了 '+bad.length+' 个字符<div>'+a.slice(0,k)+'<mark><s>'+(/^[a-z]+$/.test(bad)?bad.slice(0,20):'…')+'</s></mark>'+a.slice(k)+'</div></div>'
 let why=!bad?'漏写了':bad.length===2&&[...bad].reverse().join('')===good?'两个字母顺序反了，应该是':'这里应该写'
 return '<div class="typoNote">第 '+(k+1)+' 位起，'+why+' <strong>'+ good+'</strong><div>'+a.slice(0,k)+'<mark>'+(good||'')+'</mark>'+a.slice(a.length-e)+'</div></div>'
}
