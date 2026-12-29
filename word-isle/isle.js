'use strict'
const extraGames=[
 ['fish','月湾夜钓','看中文，钓起游动的英文鱼'],
 ['star','星轨拼词','沿相邻星星拼出单词'],
 ['rail','句子列车','排列车厢，还原英文例句'],
 ['lens','错字侦探','找出混进单词的错误字母'],
 ['scale','真假快判','左滑判错，右滑判对'],
 ['radio','听写电台','听整句，补上缺少的单词']
]
let shelf=0,selection='chapter',chain=0
function fx(name){
 if(!state.sound||state.volume===0||studioSession?.recording)return
 try{
 const ctx=audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)()
 if(ctx.state==='suspended')ctx.resume()
 const sweep=(f,to,d=.1,vol=.06,t=0,shape='sine')=>{
 vol*= (state.volume??70)/80
 let a=ctx.currentTime+t,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=shape;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(to,a+d)
 g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(vol,a+.008);g.gain.exponentialRampToValueAtTime(.0001,a+d)
 o.connect(g);g.connect(ctx.destination);o.start(a);o.stop(a+d+.01)
 }
 switch(name){
 case 'page':sweep(850,312,.055,.035,0,'triangle');sweep(410,280,.058,.025,.032);break
 case 'launch':sweep(340,1100,.215,.05,0,'triangle');sweep(1410,1680,.19,.023,.116);break
 case 'tap':sweep(460,270,.07,.035);break
 case 'flip':sweep(220,710,.095,.044,0,'triangle');break
 case 'bubble':sweep(360,1380,.15,.085);sweep(570,1620,.1,.045,.067);break
 case 'strike':sweep(162,36,.2,.09,0,'triangle');sweep(890,100,.10,.033,0,'sawtooth');break
 case 'key':sweep(1190,1180,.31,.04);sweep(2300,2320,.2,.016,.025);break
 case 'miss':sweep(380,240,.13,.042,0,'triangle');sweep(245,180,.18,.032,.09);break
 case 'combo':sweep(635,1270,.17,.055);sweep(1150,1820,.22,.04,.08);sweep(2022,2380,.25,.018,.145);break
 case 'feed':sweep(490,850,.14,.075,0,'triangle');sweep(850,440,.26,.055,.102,'triangle');break
 case 'win':sweep(160,62,.33,.05,0,'triangle');for(let j=0;j<6;j++)sweep(550+j*165,900+j*201,.25,.024,j*.048);sweep(1670,1660,.52,.026,.31);break
 default:sweep(532,820,.14,.052);sweep(1120,1230,.19,.028,.058)
 }
 }catch{}
}
function confetti(big=false){
 if(!box.open||!box.animate||!hasMotion())return
 let wrap=document.createElement('div');wrap.className='confetti';wrap.setAttribute('aria-hidden','true')
 wrap.style.top=box.scrollTop+'px';wrap.style.height=box.clientHeight+'px'
 box.append(wrap)
 for(let i=0;i<(big?43:13);i++){
 let p=document.createElement('i'),side=Math.random()*2-1
 p.style.background=['#ffd039','#fa6962','#40ceab','#b98df7','#50bfe7'][i%5]
 wrap.append(p)
 let x=side*box.clientWidth*.55,h=box.clientHeight
 p.animate([{transform:'translate(0,0)'},{transform:'translate('+x*.66+'px,-'+(h*(.18+.3*Math.random()))+'px) rotate(160deg)',offset:.42,opacity:1},{transform:'translate('+x+'px,'+h*.65+'px) rotate(500deg)',opacity:0}],{duration:(big?950:530)+Math.random()*250,easing:'ease-out',fill:'forwards'})
 }
 setTimeout(()=>wrap.remove(),1400)
}
function markAnswer(ok,cue='hit'){
 if(run){run.combo=ok?(run.combo||0)+1:0;chain=run.combo}
 let combo=ok&&chain>=3&&chain%3===0
 fx(ok?combo?'combo':cue:'miss')
 let id=seq
 setTimeout(()=>{
 if(id!==seq||!box.open||!run||!box.animate)return
 if(!ok){if(hasMotion())box.animate([{translate:'-4px 0'},{translate:'4px 0'},{translate:'-3px 0'},{translate:'0 0'}],{duration:180});return}
 if(combo)confetti()
 let label=document.createElement('span');label.className='earn';label.textContent=combo?chain+' 连击！':'+2';label.style.top=(box.scrollTop+50)+'px'
 box.append(label);setTimeout(()=>label.remove(),810)
 },0)
}
function celebrate(win){
 fx(win?'win':'miss')
 let id=seq;if(win)setTimeout(()=>{if(seq===id)confetti(true)},0)
}
function switchSky(){state.night=!state.night;save();draw();fx('key')}
function daily(){
 let d=state.daily[day()]||{count:0}
 panel('每日宝箱','chest',`<div class="stack center">${iconWrap(d.taken?'star':'chest',68)}<h2>今天独立答对 ${d.count} 个词</h2><div class="progressbar" style="min-height:15px"><i style="width:${Math.min(d.count*12.5,100)}%"></i></div><p>每天答对 8 个不同的词，领取 20 金币和 2 条小鱼。</p>${btn(d.taken?'今天已领取':d.count>=8?'打开宝箱':'还差 '+(8-d.count)+' 个词','claimDaily()','',d.taken||d.count<8?'disabled':'')}${btn('进入游戏厅','arcade(0)')}${due().length?btn('复习到期词 · '+due().length,'openDue()','green'):''}</div>`)
}
function claimDaily(){let d=state.daily[day()];if(!d||d.count<8||d.taken)return;d.taken=true;state.coins+=20;state.food+=2;save();draw();daily();celebrate(true)}
function arcade(which=shelf){
 seq++;stopVoice();run=null;shelf=which;if(!wordList().length)selection='chapter'
 let chooser=`<div class="topicline between"><b>第 ${pad(topic()+1)} 章 · ${themes[topic()]}</b><button class="textbtn" onclick="chapters(true)">换章节</button></div>${sourceTabs()}<div class="tabs band space">${['夜游集市 · 6','小猫冒险 · 4','经典练习 · 8'].map((name,i)=>`<button onclick="arcade(${i})" class="${i===shelf?'on':''}">${name}</button>`).join('')}</div>`
 let view=shelf===0?`<div class="grid special">${extraGames.map(([ic,n,d],i)=>`<button class="tile adventure a${[1,3,0,2,3,1][i]}" onclick="festivalInfo(${i})">${icon(ic,42)}<b>${n}</b><span class="muted">${d}</span>${state.stars[i]?'<i class="medal">'+icon('star',22)+'</i>':''}</button>`).join('')}</div><p class="center muted mt">集市奖章 ${Object.keys(state.stars).length} / 6</p>`:shelf===1?arcadeShelf():`<div class="grid classic">${games.map(([ic,n,d],i)=>`<button class="tile" onclick="start(${i},false,null,true)">${icon(ic,30)}<b>${n}</b><span class="muted">${d}</span></button>`).join('')}</div>`
 panel('游戏厅','pad',chooser+view+talkLink()+travelLink(),1)
}
function festivalInfo(i){
 let [ic,name]=extraGames[i]
 let desc=['点中意思相符的鱼。鱼会在水里来回游动，可以随时让它们停住。','从第一个字母出发，依次点相邻的星星。上下左右都能走，每颗星只能踩一次。','根据中文排列车厢，按原句顺序拼好后发车。点击已选车厢可把它放回。','有一个字母被人偷偷换掉了。先点出错字母，再选出正确的替换字母。','判断单词与中文是否匹配。点按钮、左右滑动或用键盘方向键都可以。','点击收音机听英文例句，写出缺失的单词。可以慢放或切换成看中文填词。'][i]
 if(!wordList().length)selection='chapter'
 panel(name,ic,`<div class="letter center a${i%4}">${icon(ic,58)}<p class="mt">${desc}</p></div>${sourceTabs(i)}<p class="center muted space">${poolName()} · 每局最多 ${[8,4,4,6,8,6][i]} 题 · 独立答对 75% 获奖章</p><div class="stack">${btn('开始游戏','festival('+i+')','')}${btn('回游戏厅','arcade(0)')}</div>`,1)
}
function setPool(i,k){selection=sources[k];if(i===-1)arcade();else if(i>=6)intro(i-6);else festivalInfo(i)}
const wordVariants={analyse:['analyze'],wellbeing:['well-being'],behaviour:['behavior'],offence:['offense'],enrol:['enroll'],artefact:['artifact'],civilisation:['civilization'],dispatch:['despatch'],harbour:['harbor']}
function accepts(w,s){return [w.en,...(wordVariants[w.en]||[])].includes(s.trim().toLowerCase())}
function festival(i){
 seq++;stopVoice();fx('flip')
 let items=selectedWords().slice(0,[8,4,4,6,8,6][i])
 if(!items.length){arcade(0);msg('这组已经练完了，换一组试试');return}
 run={extra:true,special:true,review:isReview(),i,n:0,hits:0,gain:0,items,pool:items,wrong:new Set(),combo:0,best:0,still:!hasMotion()}
 fairTurn()
}
function fairPanel(content){
 let r=run,[ic,name]=extraGames[r.i]
 panel(name,ic,`<div class="row fairhud"><b>${r.n} / ${r.items.length}</b><div class="progressbar"><i style="width:${100*r.n/r.items.length}%"></i></div><span class="tag">${r.combo} 连击</span></div>${content}`,1)
}
function fairTurn(){
 let r=run;stopVoice()
 if(r.n===r.items.length)return finishFair()
 r.w=r.items[r.n];r.assist=false;r.busy=false;r.chosen=[];r.index=-1
 let w=r.w,candidates=shuffle(words.filter(v=>v.topic===w.topic&&v!==w&&v.meaning!==w.meaning))
 r.options=shuffle([w,...candidates.slice(0,3)])
 let title=`<div class="center fairtitle"><b>${w.cn}</b> ${soundButton(w)}</div>`
 if(r.i===0){
 fairPanel(title+`<div id="pond" class="pond ${r.still?'still':''}"><div class="pier">${cat(43)}</div>${r.options.map((v,k)=>`<button class="swimmer swim${k}" onclick="fishPick(${k},this)">${icon('fish',33)}<b>${v.en}</b></button>`).join('')}</div><button id="drift" class="textbtn wide mt" onclick="drift()">${r.still?'让鱼游起来':'让鱼停下'}</button>`)
 }else if(r.i===1){
 makeStars(r)
 fairPanel(title+`<div class="constellation"><div class="assembly" id="letters"></div><div id="starField" style="--side:${r.side}"></div></div><div class="between mt">${btn('撤回','takeBack()')}${btn('提示一步','starHelp()','green')}${btn('看答案','fairCheck(false)')}</div>`)
 showStars()
 }else if(r.i===2){
 let s=w.s.replace('_',w.en).split(' '),chunks=[]
 for(let j=0;j<s.length;){let len=s.length>8&&s.length-j>2?2:1;chunks.push(s.slice(j,j+len).join(' '));j+=len}
 r.solution=chunks;r.tiles=shuffle(chunks)
 if(r.tiles.join(' ')===chunks.join(' '))r.tiles.reverse()
 fairPanel(`<div class="center space"><b>${w.zh}</b></div><div class="train"><span id="engine">${icon('rail',43)}</span></div><div id="cars" class="cars"></div><div id="depot" class="cars"></div><div class="row mt">${btn('听原句','trainHelp()','soft flex')}${btn('发车','dispatchTrain()','flex')}</div><button class="textbtn wide mt" onclick="fairCheck(false)">看原句</button>`)
 arrange()
 }else if(r.i===3){
 let p=Math.floor(Math.random()*w.en.length);r.fault=p
 let alpha=shuffle([...'abcdefghijklmnopqrstuvwxyz'].filter(a=>a!==w.en[p]&&!accepts(w,w.en.slice(0,p)+a+w.en.slice(p+1))))
 r.corrupt=w.en.slice(0,p)+alpha[0]+w.en.slice(p+1)
 r.replace=shuffle([w.en[p],...alpha.slice(1,4)])
 fairPanel(title+`<div class="clue"><p id="guide">找出被替换的字母</p><div class="typo">${[...r.corrupt].map((c,i)=>`<button id="sus${i}" onclick="suspect(${i})">${c}</button>`).join('')}</div><div id="fix"></div></div><button class="textbtn wide mt" onclick="fairCheck(false)">看答案</button>`)
 }else if(r.i===4){
 r.same=Math.random()<.5;r.fake=r.same?w:candidates[0]
 fairPanel(`<div class="verdict" id="swipe"><div>${cat(75)}</div><b class="bigword">${w.en}</b><p>${r.fake.meaning}</p></div><div class="row"><button class="btn soft flex" onclick="verdict(false)">不匹配</button><button class="btn green flex" onclick="verdict(true)">匹配</button></div><p class="center muted mt">左滑不匹配 · 右滑匹配</p>`)
 let sheet=$('#swipe'),x=0
 sheet.onpointerdown=e=>{x=e.clientX;sheet.setPointerCapture(e.pointerId)}
 sheet.onpointermove=e=>{if(sheet.hasPointerCapture(e.pointerId))sheet.style.translate=Math.max(-45,Math.min(45,e.clientX-x))+'px 0'}
 sheet.onpointerup=e=>{sheet.style.translate='';if(Math.abs(e.clientX-x)>43)verdict(e.clientX>x)}
 sheet.onpointercancel=()=>sheet.style.translate=''
 }else{
 fairPanel(`<div class="radio"><button onclick="listenLine(false)">${icon('radio',75)}<b>播放例句</b></button><button class="textbtn" onclick="listenLine(true)">慢速播放</button></div><p class="question">${w.s.replace('_','_____')}</p><p id="cnHint" class="muted center"><button class="textbtn" onclick="lineHint()">显示中文提示</button></p><form onsubmit="event.preventDefault();dictate()"><input class="typed entry mt" id="hearing" placeholder="输入听到的单词" aria-label="听写答案" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">${btn('确认听写','void 0','wide mt')}</form><button class="textbtn wide mt" onclick="fairCheck(false)">看答案</button>`)
 }
}
function drift(){run.still=!run.still;$('#pond').classList.toggle('still',run.still);$('#drift').textContent=run.still?'让鱼游起来':'让鱼停下'}
function fishPick(k,el){if(run.busy)return;el.classList.add('caught');fairCheck(run.options[k]===run.w,run.options[k].en+' · '+run.options[k].meaning)}
function neighbours(a,d){return [a-d,a+d,...(a%d?[a-1]:[]),...(a%d<d-1?[a+1]:[])].filter(v=>v>=0&&v<d*d)}
function makeStars(r){
 let w=r.w.en,d=r.side=Math.max(3,Math.ceil(Math.sqrt(w.length+1)))
 let path=[],tries=0
 function walk(t){
 if(++tries>1200)return false
 path.push(t);if(path.length===w.length)return true
 for(let v of shuffle(neighbours(t,d)))if(!path.includes(v)&&walk(v))return true
 path.pop();return false
 }
 if(!walk(Math.floor(Math.random()*d*d)))path=Array.from({length:w.length},(_,i)=>Math.floor(i/d)%2?i+d-1-2*(i%d):i)
 r.path=path;r.field=Array.from({length:d*d},()=>String.fromCharCode(97+Math.floor(Math.random()*26)))
 path.forEach((p,k)=>r.field[p]=w[k])
}
function showStars(){
 let r=run,a=r.chosen
 $('#letters').textContent=a.map(k=>r.field[k]).join('')+'·'.repeat(r.w.en.length-a.length)
 $('#starField').innerHTML=r.field.map((v,k)=>`<button class="${a.includes(k)?'shone':''}" ${a.includes(k)?'disabled':''} onclick="starpick(${k})">${v}</button>`).join('')
}
function starpick(k){let r=run,a=r.chosen;if(r.busy||a.includes(k))return
 if(a.length&&!neighbours(a[a.length-1],r.side).includes(k)){msg('只能走向上下左右相邻的星星');return}
 a.push(k);showStars();fx('tap')
 if(a.length===r.w.en.length)fairCheck(a.map(k=>r.field[k]).join('')===r.w.en,a.map(k=>r.field[k]).join(''))
}
function takeBack(){if(run.busy)return;run.chosen.pop();showStars();fx('tap')}
function starHelp(){let r=run;if(r.busy)return;r.assist=true
 let i=0;while(i<r.chosen.length&&r.chosen[i]===r.path[i])i++
 r.chosen=r.path.slice(0,i);starpick(r.path[i])
}
function arrange(){
 let r=run
 $('#cars').innerHTML=r.chosen.map(k=>`<button onclick="moveCar(${k})">${r.tiles[k]}</button>`).join('')||'<span class="muted">点下方车厢，组成一句话</span>'
 $('#depot').innerHTML=r.tiles.map((v,k)=>`<button class="tile" ${r.chosen.includes(k)?'disabled':''} onclick="moveCar(${k})">${v}</button>`).join('')
}
function moveCar(k){let r=run;if(r.busy)return;fx('tap');if(r.chosen.includes(k))r.chosen=r.chosen.filter(i=>i!==k);else r.chosen.push(k);arrange()}
function trainHelp(){run.assist=true;speak(run.w.id,true)}
function dispatchTrain(){let r=run;if(r.chosen.length!==r.tiles.length)return msg('还有车厢没接上');let guess=r.chosen.map(i=>r.tiles[i]).join(' '),ok=guess===r.solution.join(' ');if(ok)$('#engine').classList.add('go');fairCheck(ok,guess)}
function suspect(k){
 let r=run;if(r.busy)return
 if(k!==r.fault){$('#sus'+k).classList.add('badletter');return fairCheck(false)}
 fx('flip');$('#sus'+k).classList.add('found');$('#guide').textContent='找到了！换成哪个字母？'
 $('#fix').innerHTML=r.replace.map((c,j)=>`<button class="tile" onclick="correctLetter(${j})">${c}</button>`).join('')
}
function correctLetter(j){let r=run,c=r.replace[j];$('#sus'+r.fault).textContent=c;fairCheck(c===r.w.en[r.fault])}
function verdict(v){if(run.busy)return;$('#swipe').classList.add(v?'east':'west');fairCheck(v===run.same)}
function listenLine(slow){speak(run.w.id,true,slow)}
function lineHint(){run.assist=true;$('#cnHint').textContent=run.w.zh+' · '+run.w.meaning}
function dictate(){let s=$('#hearing').value;if(s.trim())fairCheck(accepts(run.w,s),s);else msg('请先写出缺失的单词')}
function fairCheck(ok,guess=''){
 let r=run,w=r.w;if(r.busy||r.finished)return;r.busy=true;stopVoice()
 let got=ok&&!r.assist;r.n++;record(w,ok,r.assist)
 if(got){r.hits++;r.gain+=2}else r.wrong.add(w.id)
 markAnswer(got,['bubble','key','flip','key','strike','hit'][r.i]);r.best=Math.max(r.best,r.combo)
 later(()=>{
 fairPanel(`<div class="answer ${got?'':'wrong'}"><b>${got?'答对了！ +2 金币':ok?'借助提示完成，稍后重练':'再记一次'}</b><p id="guess3"></p><p class="bigword">${w.en} ${soundButton(w)}</p><b>${w.cn}</b><p>${w.def}</p><p><b>${w.phrase}</b></p><p>${sentence(w)} <button aria-label="朗读例句" onclick="speak(${w.id},true)">${icon('sound',18)}</button></p><p class="muted">${w.zh}</p></div>${btn(r.n===r.items.length?'查看结果':'下一题','fairTurn()','mt wide','id="forward"')}`)
 if(!ok&&r.i===5&&guess)$('#guess3').insertAdjacentHTML?.('afterend',spellNote(w,guess))
 if(!ok&&guess)$('#guess3').textContent='你的答案　'+guess
 $('#forward').focus({preventScroll:true})
 },r.i===2&&ok?640:390)
}
function finishFair(){
 let r=run;if(r.finished)return;r.finished=true
 let win=r.hits>=Math.ceil(r.items.length*.75),first=win&&!state.stars[r.i]
 if(first){state.stars[r.i]=true;r.gain+=15;state.coins+=15}
 save();draw();celebrate(win)
 let [ic,n]=extraGames[r.i]
 panel(n,ic,`<div class="center stack">${iconWrap(win?'star':'cat',72)}<h2>${first?'获得「'+n+'」奖章':win?'闯关成功！':'再试一局吧'}</h2><b>答对 ${r.hits} / ${r.items.length} · 最长 ${r.best} 连击</b><p>${icon('coin')} +${r.gain} ${first?'（含首次获奖 15 金币）':''}</p>${cardSummary(r)}${r.wrong.size?btn('重练错词 · '+r.wrong.size,'retry()','green'):''}${btn('再玩一次','festival('+r.i+')','')}${btn('回游戏厅','arcade(0)')}</div>`,1)
}
document.addEventListener('keydown',e=>{if(!run?.extra||run.busy||run.finished||e.repeat)return
 if(run.i===4&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();verdict(e.key==='ArrowRight')}
})
