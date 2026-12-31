'use strict'
const sideNames=[
 ['heart','猫咪餐厅','读英文订单，配齐食材'],['gem','单词农场','选种、浇水、收获'],['slime','地牢探险','用拼写打开宝库'],['map','环游世界','旅行场景对话'],['book','月亮邮局','用英语回复来信'],['spell','魔法合成','组合词根和词缀'],['quill','英文侦探','根据线索破案'],['chest','主题首领','挑战本主题词汇'],['pair','易混词辨析','比较意思相近的词']
]
const kitchen=[
 ['Could I have apple juice with a little honey?','苹果蜂蜜汁','apple juice honey'],
 ['I would like some tea with lemon and fresh mint.','薄荷柠檬茶','tea lemon mint'],
 ['Please bring me bread with an egg and a slice of tomato.','番茄鸡蛋吐司','bread egg tomato'],
 ['A bowl of rice with chicken and garlic, please.','蒜香鸡肉饭','rice chicken garlic'],
 ['I would love coffee with milk but no sugar.','牛奶咖啡，不加糖','coffee milk','sugar'],
 ['Could you make a salad with potato, carrot and onion?','土豆胡萝卜洋葱沙拉','potato carrot onion'],
 ['I would like some fish with lemon and pepper.','柠檬胡椒鱼','fish lemon pepper'],
 ['May I have chocolate ice cream?','巧克力冰淇淋','chocolate cream'],
 ['Could I get orange juice without sugar?','橙汁，不加糖','orange juice','sugar'],
 ['Please give me a bowl of beef and tomato soup.','番茄牛肉汤','beef tomato'],
 ['Please add corn and chicken to my rice.','玉米鸡肉饭','corn chicken rice'],
 ['I would like tea with milk but no honey.','奶茶，不加蜂蜜','tea milk','honey']
]
const ingredients=[...new Set(kitchen.flatMap(q=>q[2].split(' ')).concat(['sugar','salt','grape','wheat']))].map(e=>words.find(w=>w.en===e))
const foodLabel={cream:'奶油',juice:'果汁',chicken:'鸡肉',rice:'米饭',beef:'牛肉',pepper:'胡椒',orange:'橙子',egg:'鸡蛋'}
const foodName=w=>foodLabel[w.en]||w.meaning
function sideShelf(){
  return `<div class="side-cards">${sideNames.map(([ic,n,d],k)=>`<button class="tile side-k${k}" onclick="sideStart(${k})">${k===0||k===1||k===4?'<i class="shop-shot"></i>':icon(ic,32)}<b>${n}</b><small>${d}</small></button>`).join('')}</div>`
}
function sideStart(i){
  leaveSession()
  if(i===1)return farm()
  if(i===0){run={side:true,i:0,orders:shuffle(kitchen).slice(0,4),n:0,hits:0,gain:0,axis:0};return order12()}
  if(i===2||i===7)return dungeonIntro(i)
  return stories(i)
}
function lifePanel(i,html){
  panel(sideNames[i][1],sideNames[i][0],`<div class="between side-bar"><button class="textbtn" onclick="playroom(3)">‹ 岛上生活</button><span>${icon('coin',22)} ${state.coins}</span>${fxButton()}</div>${html}`,1,true)
}
function order12(){
  const r=run
  if(!r?.side||r.i!==0)return
  if(r.n===4)return sideEnd(4)
  const [line,zh,items,exclude]=r.orders[r.n]
  r.needs=items.split(' ');r.chosen=new Set();r.busy=false
  const required=ingredients.filter(w=>r.needs.includes(w.en)||w.en===exclude)
  r.choices=shuffle([...required,...shuffle(ingredients.filter(w=>!required.includes(w))).slice(0,6-required.length)])
  lifePanel(0,`<div class="cafe12"><div class="speech12" lang="en">${line}</div>${cat(60,0,(r.n+1)%3)}</div>
  <div class="between space"><b>第 ${r.n+1} / 4 单</b><span>选出 ${r.needs.length} 种食材</span></div>
  <div class="three12 order-set">${r.choices.map((w,j)=>`<button class="tile" aria-pressed="false" onclick="selectFood(${j},this)">${foodName(w)}</button>`).join('')}</div>
  <div id="serve12" class="space">${btn('上菜','serve12()','wide','disabled id="serve-button"')}</div>`)
  startWatch()
}
function selectFood(j,el){
  const r=run;if(!r?.side||r.busy)return
  if(r.chosen.has(j))r.chosen.delete(j)
  else if(r.chosen.size===r.needs.length)return msg('先点一下已选食材，可以换掉它')
  else r.chosen.add(j)
  el.setAttribute('aria-pressed',r.chosen.has(j));sfx('tick')
  $('#serve-button').disabled=r.chosen.size!==r.needs.length
}
function serve12(){
  const r=run;if(!r?.side||r.busy||r.chosen.size!==r.needs.length)return
  r.busy=true
  const selected=[...r.chosen].map(j=>r.choices[j].en)
  const right=r.choices.filter(w=>r.needs.includes(w.en))
  const pass=right.length===r.needs.length&&right.every(w=>selected.includes(w.en))
  right.forEach(w=>{record(w,selected.includes(w.en));if(selected.includes(w.en))r.gain+=2})
  if(pass){r.hits++;state.garden.orders=(state.garden.orders||0)+1;save()}
  const zh=r.orders[r.n++][1]
  sfx(pass?'match':'page')
  if(pass)glitter($('.cafe12'))
  $('#serve12').innerHTML=`<div class="paper12"><b>${pass?'客人很满意！':'再看一眼订单'}　${zh}</b><p>${right.map(w=>w.en+' · '+foodName(w)).join('　')}</p></div>${btn(r.n===4?'打烊结算':'下一单','order12()','green mt wide')}`
  $('#serve12').scrollIntoView({block:'nearest'})
}
const seeds=['小麦','番茄','胡萝卜','玉米','葡萄','苹果']
function crops12(){return state.garden.plots??=Array(6).fill(null)}
function cropArt(index,stage){
  const hue=['#ffdb65','#fa654c','#ff9e3e','#ffe34f','#ae87ec','#ed3c54'][index]
  return `<svg viewBox="0 0 32 32" aria-hidden="true" stroke="#4b303b" stroke-width="1.4" shape-rendering="crispEdges"><ellipse cx="16" cy="26" rx="13" ry="4" fill="#754326"/>
    ${stage===0?'<path d="M13 27L12 22H19V26Z" fill="#ffda8f"/>':`<path d="M15 27V${stage>1?8:18}H17V27Z" fill="#a9cc4f"/><path d="M16 21Q3 22 3 12Q13 11 16 21M16 19Q18 9 29 10Q28 19 16 19" fill="#77ce56"/>${stage>1?'<path d="M16 12Q5 5 10 2Q16 2 16 12M16 11Q20 2 25 3Q26 8 16 11" fill="#98e156"/>':''}${stage===3?'<path d="M8 6H18V10H22V18H17V21H11V18H6V10H8Z" fill="'+hue+'"/><path d="M10 10H13V13H10Z" fill="#fff6b0" stroke="none"/>':''}`}</svg>`
}
function farm(selected=-1){
  leaveSession()
  const plots=crops12()
  const tiles=plots.map((p,i)=>`<button class="plot12" aria-label="${i+1} 号田 ${p?seeds[p[0]]:'空地'}" onclick="farm(${i})">${p?cropArt(...p):'＋'}<small>${p?p[1]===3?'收获':seeds[p[0]]+' '+p[1]+'/3':'空地'}</small></button>`).join('')
  const crop=plots[selected]
  const body=selected<0?'点空地播种，答对三题浇水，成熟后收获小鱼。作物不会枯萎。':crop?`<div class="between"><b>${seeds[crop[0]]} · ${crop[1]}/3</b>${crop[1]===3?btn('收获 · 小鱼 +1','harvest('+selected+')','green'):btn('答题浇水','waterAsk('+selected+')','')}</div>`:`<div class="three12">${seeds.map((name,i)=>btn(name,'plant('+selected+','+i+')')).join('')}</div>`
  lifePanel(1,`<div class="farm12"><div class="fields">${tiles}</div></div><div class="between space"><b>${unit().name}</b><small>累计收获 ${state.garden.yield||0} 株</small></div>${body}`)
}
function plant(i,k){
  if(crops12()[i])return
  crops12()[i]=[k,0];save();sfx('drop');farm(i)
}
function harvest(i){
  if(crops12()[i]?.[1]!==3)return
  state.garden.yield=(state.garden.yield||0)+1;state.food++;crops12()[i]=null
  save();drawHeader();farm();sfx('level');glitter($('.fields'));msg('已收获，小鱼 +1')
}
function waterAsk(i){
  const p=crops12()[i];if(!p||p[1]>=3)return
  const w=group()[(i*3+p[1]+(state.garden.yield||0))%8]
  run={side:true,i:1,w,plot:i,axis:0,busy:false,pool:group()}
  run.opts=distract(w,4)
  lifePanel(1,`<div class="paper12 center"><b>给${seeds[p[0]]}浇水 · ${p[1]}/3</b><h2>${w.en} ${soundButton(w)}</h2></div>
  <div class="grid mt">${run.opts.map((v,k)=>btn(v.meaning,'waterCheck('+k+')','tile')).join('')}</div><div id="plant-result" role="status"></div>`)
  startWatch()
}
function waterCheck(k){
  const r=run;if(!r?.side||r.busy)return
  r.busy=true
  let ok=r.w===r.opts[k]
  record(r.w,ok)
  if(ok){crops12()[r.plot][1]++;save();sfx('water');farm(r.plot);glitter($('.fields'),false,true)}
  else{sfx('page');$('#plant-result').innerHTML=`<div class="paper12 mt">${headword(r.w)}${r.w.cn}${exampleLine(r.w)}<p>${r.w.zh}</p></div>${btn('再试一次','waterAsk('+r.plot+')','green mt wide')}`}
}

function dungeonIntro(i){
  const boss=i===7,full=themeStages(activeTheme())===groupsFor(activeTheme()).length*5
  const label=boss?lands[activeTheme()][0]+' · 守护兽':'地下宝库'
  lifePanel(i,`<div class="side-scene monster12">${icon(boss?'slime':'chest',78)}<h2>${label}</h2></div>
    <p class="space">${boss?'从当前主题抽取 10 词，轮流闯过释义、填空、默写。独立答对 8 题获胜。'+(full?'全主题已通关，胜利可得守护徽章。':'完成本主题所有关卡后开启正式挑战，现在可试炼。'):'探索当前组的 8 层地牢。看中文和搭配拼写，答错掉一颗心。带着至少一颗心到达终点即可开启宝箱。'}</p>
    ${btn(boss?full?'挑战守护兽':'先试炼':'带上三颗心出发','enterDungeon('+i+')','wide green')}`)
}
function enterDungeon(i){
  const boss=i===7,pool=shuffle(boss?topicWords(activeTheme()):group())
  run={side:true,i,pool,items:pool.slice(0,boss?10:8),n:0,hits:0,hearts:3,gain:0,wrong:new Set()}
  dungeonFloor()
}
function dungeonFloor(){
  const r=run;if(!r||!r.side)return
  if(r.n===r.items.length||!r.hearts)return sideEnd(r.items.length)
  r.busy=false
  const boss=r.i===7,w=r.w=r.items[r.n],m=boss?r.n%3:2
  r.axis=m===2?1:0
  r.opts=shuffle([w,...shuffle(deckWords(w.topic).filter(v=>v.id!==w.id&&distinctClue(w,v))).slice(0,3)])
  const ask=m<2?`<div class="question">${m===0?w.def:w.s.replace('_','_____')}</div>${m===1?usageClue(w):''}<div class="grid">${r.opts.map((v,j)=>btn(wordFace(v),'dungeonCheck('+j+')','tile')).join('')}</div>`:
    `<form class="stack mt" onsubmit="event.preventDefault();dungeonCheck(-1)"><b>${w.cn}</b><p>${gap(w)}</p><input class="entry typed" id="dungeon-in" aria-label="输入英文" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="拼出完整单词"><button class="btn green">${boss?'发动攻击':'开门'}</button></form>`
  lifePanel(r.i,`<div class="between fight12">${cat(55)}<span>第 ${r.n+1} / ${r.items.length} ${boss?'题':'层'}<br>${icon('heart',20)} × ${r.hearts}　${r.hits} 次命中</span>${icon(boss?'slime':'door',55)}</div><div id="duel12">${ask}${btn('看答案','dungeonCheck(-2)','textbtn mt')}</div>`)
  startWatch()
}
function dungeonCheck(j){
  const r=run;if(!r?.side||r.busy)return
  const w=r.w,v=j===-1?$('#dungeon-in').value.trim().toLowerCase():''
  if(j===-1&&!v)return msg('请先输入英文')
  r.busy=true
  const ok=j===-1?correctWord(v,w.en):r.opts[j]===w
  if(ok){r.hits++;r.gain+=2}else{r.hearts--;r.wrong.add(w.id)}
  record(w,ok);sfx(ok?'strike':'page');r.n++
  if(ok)glitter($('.fight12'))
  $('#duel12').innerHTML=`<article class="paper12 mt"><b>${ok?'命中 · +2 金币':'记下这个词 · 失去一颗心'}</b>${headword(w)}${w.cn}${exampleLine(w)}<p class="muted">${w.zh}</p></article>${btn(r.n===r.items.length||!r.hearts?'查看结果':'继续前进','dungeonFloor()','wide mt green')}`
}
const scripts12={
3:`伦敦 · 车站|Would you like a single or a return ticket?|A return, please. I'll be back on Friday.|The seats are by the window.|The train was blue.|single 是单程票，return 是往返票。
悉尼 · 海关|Do you have any food to declare?|Yes, I have two sealed packets of tea.|Gate six, I think.|I'm here for a week.|declare 指向海关申报物品。
罗马 · 酒店|What name is the reservation under?|It's under Lin, L-I-N.|The room is upstairs.|I'd like a late checkout.|问预订登记在哪个名字下。
巴黎 · 餐厅|Would you like the dressing on the side?|Yes, in a little bowl, please.|I'll take the table by the door.|My jacket is over there.|on the side 指酱料另外放。
温哥华 · 问路|Take the second left after the bridge. Where do you turn?|At the second street on the left after crossing.|Before the bridge, on the right.|At the first street after crossing.|先过桥，再找左边第二个路口。
新加坡 · 机场|Your flight has been moved from gate 8 to 18. Where do you go?|Gate 18.|Gate 8.|The arrivals hall.|from A to B 表示由 A 改到 B。
爱丁堡 · 咖啡馆|We're out of oat milk. Would almond milk work?|Yes, almond milk is fine.|Oat milk only, so almond milk is fine.|I'd like it here at noon yesterday.|be out of 表示用完了，work 表示合适。
东京 · 柜台|Could you put your bag on the scale?|Sure. Is it within the weight limit?|Yes, I can read the map.|My bags are green.|scale 在这里指秤。`,
4:`询盘 · 规格|Could you confirm the diameter before I order?|It is 20 mm across. I'll attach a drawing.|We offer two shipping methods.|The carton weighs 2 kg.|diameter 是直径，不能只报重量。
报价 · 运费|Does the price include freight?|No, shipping is quoted separately.|The lead time is three days.|The sample is in stock.|freight 是运费，separately 表示另计。
出货 · 交期|Can you dispatch by Friday? Arrival next week is fine.|Yes, the parcel will leave our warehouse on Thursday.|We'll start making it next Monday.|We don't know the colour.|dispatch 是发出，和送达不是一回事。
售后 · 破损|Two parts arrived damaged. Can you help?|I'm sorry. Could you send photos of the parts and packaging?|We cannot read your address.|Order two more right away.|先回应问题，再确认损坏和包装情况。
打样 · 库存|Is the sample available now?|Yes, we have three in stock.|It costs ten dollars to ship.|The box is small.|in stock 表示现货可用。
月光 · 邀约|Can we move our walk back an hour, from six to seven?|Seven works for me. See you by the lake.|Yes, I'll be there at five.|I saw the moon yesterday.|结合具体时间判断是推迟一小时。
校园 · 借书|Could you return my book by Tuesday?|I'll bring it to class on Monday.|I'll keep it until next Friday.|The film starts at noon.|by 表示不迟于指定时间。
展会 · 约见|Tuesday is fully booked. Can we meet the following day?|Wednesday morning works for me.|Let's stick to Tuesday.|How about Monday, the day before?|the following day 是次日。`,
5:`形容词 · 无法预测的|predict + able → predictable，加哪个前缀反转意思？|un + predict + able|re + predict + able|over + predict + able|unpredictable · un- 表否定。
动词 · 重新写|write 前加哪个词缀表示重新做？|re + write|un + write|mis + write|rewrite · re- 表再次。
名词 · 失业|选择表示失业状态的组合。|un + employ + ment|re + employ + ment|employ + er|unemployment · -ment 可构成表示状态的名词。
形容词 · 可持续的|选择表示能够持续的构词方式。|sustain + able|sustain + ed|un + sustain + able|sustainable · -able 表示能够。
名词 · 生物多样性|选择表示生命种类丰富的合成词。|bio + diversity|geo + diversity|bio + graphy|biodiversity · bio- 表示生命。
动词 · 误解|understand 前加什么表示理解错？|mis + understand|re + understand|pre + understand|misunderstand · mis- 表错误。
形容词 · 无家可归的|home 后加什么表示缺少？|home + less|home + ly|home + made|homeless · -less 表缺少。
名词 · 合作|operate 去掉末尾 e，再加前后缀。|co + operat + ion|re + operat + ion|operat + or|cooperation · co- 表共同，-ion 构成名词。
副词 · 准确地|accurate 后加什么表示方式？|accurate + ly|in + accurate|accurate + ness|accurately · -ly 常把形容词变为副词。
形容词 · 跨国的|national 前加什么表示国家之间？|inter + national|intra + national|non + national|international · inter- 表示在……之间。`,
6:`档案室 · 钥匙|The key vanished at 8. Mia left at 7. Leo arrived at 9. Ada stayed from 6 to 10. Who was there at 8?|Ada|Mia|Leo|vanish 是消失。只有 Ada 的在场时间覆盖八点。
码头 · 货箱|The missing crate is neither red nor wooden. Which one fits?|A blue metal crate|A red metal crate|A blue wooden crate|neither…nor… 两项都要排除。
花园 · 足迹|Who crossed after the rain? The fresh footprints cover the wet leaves.|The person whose prints are on top|The person who left before it rained|Someone who never entered|足印在湿叶上，说明踩下时叶子已经湿了。
邮局 · 密信|Only the envelope with a torn corner and no stamp carries the code.|Torn and unstamped|Torn and stamped|Intact and unstamped|torn 是撕破的，unstamped 是没贴邮票的。
车站 · 时刻|The train left 15 minutes late. It was due at 8:40. When did it leave?|8:55|8:25|9:05|due 表示原定时间。
灯塔 · 信号|The keeper sends two flashes for danger and three for help. We saw a pair.|Danger|Help|No signal|a pair 指两个。
画室 · 失窃|The thief wore gloves. No one but Ben wore gloves. Who took the painting?|Ben|Ava|There is no clue|no one but 表示除了某人外无人。
山谷 · 回声|The cabin lies west of the river and north of the bridge. Which way from the bridge on the river?|Northwest|Northeast|Southwest|west 向西，north 向北。`,
8:`影响|The storm may ___ tomorrow's flight.|affect|effect|affection|affect 作动词表示影响，effect 常作名词表示结果。
建议|Could you give me some ___ on this essay?|advice|advise|advisable|advice 是不可数名词，advise 是动词。
数量|The ___ of applicants rose sharply.|number|amount|extent|applicants 是可数名词复数，用 number。
经济|We need a more ___ way to heat the room.|economical|economic|economy|economical 指节省的，economic 常表示与经济有关。
确保|Please ___ that all the doors are locked.|ensure|assure|insure|ensure 确保事情发生，assure 常接人，insure 常指投保。
价格|Fuel prices are expected to ___ next week.|rise|raise|arise|rise 不及物，raise 需要宾语，arise 常指问题出现。
适应|It took me months to ___ to the new climate.|adapt|adopt|adept|adapt to 适应，adopt 采纳，adept 擅长的。
收发|May I ___ your pen for a minute?|borrow|lend|rent|借入用 borrow，借出用 lend。
比较|The new model uses ___ energy than the old one.|less|fewer|few|energy 不可数，用 less。
准时|The train arrived at six sharp, exactly ___ time.|on|by|at|on time 准时，in time 来得及。
动词|We must ___ the cause of the delay.|identify|identity|identical|identify 是动词，identity 是名词，identical 是形容词。
敏感|My skin is very ___ to sunlight.|sensitive|sensible|sensory|sensitive 敏感，sensible 明智，sensory 感官的。
效率|The new engine wastes less fuel, so it is more ___.|efficient|effective|sufficient|efficient 侧重资源利用，effective 侧重达到目标。
推断|Writers imply a meaning. Readers ___ it.|infer|imply|refer|imply 暗示，infer 根据线索推断。
费用|The extra charge is not included ___ the price.|in|on|with|be included in 表示被包含在内。
雇佣|The company is looking to ___ two engineers.|hire|fire|retire|hire 雇用，fire 解雇，retire 退休。`
}
function stories(i){
  run={side:true,i,n:0,hits:0,gain:0,items:shuffle(scripts12[i].split('\n').map(s=>s.split('|'))).slice(0,5)}
  storyQuestion()
}
function storyQuestion(){
  let r=run
  if(r.n===5)return sideEnd(5)
  r.busy=false
  const [name,q,...tail]=r.items[r.n]
  r.options=shuffle(tail.slice(0,3));r.correct=tail[0];r.explain=tail[3]
  lifePanel(r.i,`<div class="story12 story${r.i}"><b>${name} · ${r.n+1}/5</b></div>
  <p class="q12">${q}</p><div class="stack">${r.options.map((s,i)=>`<button class="tile option12" onclick="storyJudge(${i},this)">${s}</button>`).join('')}</div><div id="story-feedback" role="status"></div>`)
}
function storyJudge(i,el){
  const r=run;if(!r?.side||r.busy)return
  r.busy=true
  const ok=r.options[i]===r.correct
  if(ok){r.hits++;state.coins+=2;r.gain+=2;state.points++;if(state.points%5===0)state.food++;glitter(el)}
  state.days[day()]=true;save();drawHeader();sfx(ok?'yes':'page')
  r.n++
  $('#story-feedback').innerHTML=`<div class="paper12 mt"><b>${ok?'答对了 · +2 金币':'参考答案 · '+r.correct}</b><p>${r.explain}</p></div>${btn(r.n===5?'查看结果':'下一题','storyQuestion()','green wide mt')}`
  $('#story-feedback').scrollIntoView({block:'nearest'})
}
function sideEnd(n){
  let r=run;if(!r||r.finished)return
  r.finished=true;r.busy=true
  const pass=r.i===2?r.hearts>0:r.hits>=Math.ceil(.75*n)
  let bonus=''
  if(pass&&r.i===7&&themeStages(activeTheme())===groupsFor(activeTheme()).length*5){
    state.arcStats['badge'+activeTheme()]=1;bonus='已获得「'+lands[activeTheme()][0]+'」守护徽章'
  }
  const k='side'+r.i
  state.arcStats[k]=Math.max(state.arcStats[k]||0,r.hits)
  save();draw()
  lifePanel(r.i,`<div class="center stack mt"><div class="prize">${icon(pass?'chest':'book',68)}</div><h2>${pass?'完成挑战！':'再来一次吧'}</h2><p>${r.hits} / ${n} ${r.i===0?'单':'题'} · +${r.gain} 金币</p><b>${bonus}</b>
  ${r.wrong?.size?btn('重练错词','retry()','green'):''}
  ${btn('再玩一次','sideStart('+r.i+')','')}${btn('岛上生活','playroom(3)')}</div>`)
  if(pass)celebrate()
}

