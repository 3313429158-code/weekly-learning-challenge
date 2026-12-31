'use strict'
// IDs in this list are permanent. Each line is also a stand-alone context question.
const mail14=[
 [0,1,'被风吹跑的帽子',
 ['wind rain snow','The _ blew my hat straight off my head.','风一下子就把我的帽子吹跑了。'],
 ['stream cloud branch','It landed in a shallow _ and floated away.','帽子落进一条浅浅的小溪，顺水漂走了。'],
 ['bridge garden curtain','I caught it under the little wooden _ that crosses the water.','我在横跨小溪的木桥下捞到了它。']],
 [3,2,'靠窗的座位',
 ['ticket basket lamp','I bought a one-way _ to the flower market.','我买了一张去花市的单程票。'],
 ['seat train suitcase','On the tram, I gave up my _ to an old lady who was standing.','在电车上，我把座位让给了一位站着的老奶奶。'],
 ['flower branch chair','She tucked a tiny pink _ behind my ear.','她在我耳后别了一朵粉色小花。']],
 [6,0,'一篮草莓',
 ['stall station seat','At the market, I stopped at a fruit _ with a striped awning.','在市场里，我停在一个撑着条纹遮阳篷的水果摊前。'],
 ['basket fountain roof','I filled a wicker _ with strawberries.','我把一个柳条篮装满了草莓。'],
 ['price shore tide','The _ was so low that I bought another kilo.','价格太低了，我又买了一公斤。']],
 [7,1,'幕布后的小演员',
 ['theatre coast forest','Tonight I went to the _ to see a play.','今晚我去剧院看了场戏。'],
 ['curtain luggage envelope','When the red velvet _ rose, a kitten walked onstage.','红丝绒幕布升起时，一只小猫走上了舞台。'],
 ['applause rain fog','The audience burst into _ when she took a bow.','她鞠躬谢幕时，观众掌声雷动。']],
 [9,2,'喷泉里的小船',
 ['garden cabin platform','The roses in the _ are in full bloom.','花园里的玫瑰全开了。'],
 ['fountain lighthouse telescope','In the middle, a stone _ sprays water high into the air.','正中央有一座石头喷泉，水柱喷得老高。'],
 ['leaf stone scarf','I picked a green _ from a tree and sailed it like a tiny boat.','我从树上摘下一片绿叶，当小船放进水里。']],
 [12,0,'麦田里的早餐',
 ['wheat ink milk','The farmer grows _ for the village bakery.','农夫种小麦，供给村里的面包店。'],
 ['flour seed honey','At the mill, we ground the grain into fine white _.','我们在磨坊把谷粒磨成了细白的面粉。'],
 ['bread breakfast milk','By noon, we had baked our first loaf of _.','到了中午，我们烤出了第一条面包。']],
 [13,1,'雾中的光',
 ['fog wind wave','The _ was so thick that I could hardly see my own paws.','雾浓得我连自己的爪子都快看不清了。'],
 ['lighthouse waterfall forest','A tall _ on the cliff guides boats safely past the rocks.','悬崖上的灯塔为船只指路，帮它们避开礁石。'],
 ['beam rope drop','I followed its narrow _ of light back to the village.','我循着那束细细的光回到了村里。']],
 [17,2,'小船到港了',
 ['harbour hill market','Our boat sailed into the _ just before dark.','天黑前，我们的小船驶进了港湾。'],
 ['anchor umbrella window','We dropped the _ to keep the boat in place.','我们抛下锚，把船固定在原地。'],
 ['cargo applause fog','The crew began to unload the _ from the ship next to us.','隔壁船上的船员开始卸货了。']],
 [15,0,'有尾巴的星星',
 ['sunset harvest breakfast','At _, the sun slipped below the hills.','日落时，太阳滑到了山后。'],
 ['telescope kitchen postcard','I looked through a _ to see the rings of Saturn.','我透过望远镜看到了土星环。'],
 ['comet planet moon','Then I spotted a _ with a long, glowing tail.','接着，我发现了一颗拖着发光长尾的彗星。']],
 [20,1,'林间来客',
 ['trail blanket bench','I followed a narrow hiking _ into the woods.','我沿着一条狭窄的徒步小径走进树林。'],
 ['squirrel fish deer','A _ with a bushy tail ran up a tree carrying a nut.','一只尾巴蓬松的松鼠叼着坚果爬上树。'],
 ['waterfall flower path','I could hear the roar of the _ long before I saw the water tumbling down the cliff.','还没看见水从崖上飞落，我就听见了瀑布的轰鸣。']],
 [22,2,'屋檐下的雪',
 ['snow wheat flour','By morning, ten centimetres of fresh _ had fallen overnight.','早晨起来，昨夜的新雪已经积了十厘米厚。'],
 ['scarf ticket lamp','I wrapped a woollen _ around my neck and went outside.','我围好羊毛围巾，走到屋外。'],
 ['roof stream door','A little snow slid off the _ and landed on my nose.','屋顶滑下一小团雪，正好落在我的鼻尖。']],
 [24,0,'寄给你的信',
 ['photo seat theatre','I took a _ of the three of us with my camera.','我用相机拍了一张我们三个的合影。'],
 ['envelope station harbour','I slipped the picture into an _ and sealed the flap.','我把照片装进信封，封好了口。'],
 ['stamp bridge planet','I stuck a postage _ in the top right corner. See you at home!','我在右上角贴了张邮票。家里见！']]
]
const lex14=new Map(words.map(w=>[w.en,w]))
const hats14=[
 [0,'不戴头饰',''],
 [1,'新芽','<path fill="#81de77" d="M8 3V0H5V-2H3V1H5V2H7V3M8 1V-1H10V-2H13V0H11V1H9V3H8Z"/>'],
 [3,'樱桃结','<path fill="#fc6686" d="M7 1L4-1H2V4H4L7 2L10 4H12V-1H10L7 1Z"/><path fill="#ffea8b" d="M6 0H8V3H6Z"/>'],
 [6,'海军帽','<path fill="#fffbed" d="M3 1V-1H5V-2H11V-1H13V1H12V3H4V1Z"/><path fill="#4876af" d="M4 1H12V3H4Z"/><path stroke="none" fill="#f29932" d="M7-1H9V1H7Z"/>'],
 [12,'星月巫师','<path fill="#8460c4" d="M1 3V2H4V0H6V-3H8V-5H12V-4H10V-2H11V0H12V2H15V3Z"/><path fill="#ffbb4e" d="M4 1H12V2H4Z"/><path fill="#fff782" stroke="none" d="M7-2H8V-3H9V-2H10V-1H9V0H8V-1H7Z"/>']
]
function inbox14(i){
  const n=state.arcStats['mail'+i]
  return Number.isInteger(n)&&n>=0&&n<=3?n:0
}
function count14(){return mail14.filter((_,i)=>inbox14(i)===3).length}
function worn14(id){
  const h=state.arcStats['cap'+id]
  return Number.isInteger(h)&&hats14[h]?.[0]<=count14()?h:0
}
function hat14(svg,h){
  if(!hats14[h]?.[2])return svg
  return svg.replace('<svg ','<svg style="overflow:visible" ').replace('</svg>','<g stroke="#392934" stroke-width=".8" stroke-linejoin="round">'+hats14[h][2]+'</g></svg>')
}
function outfit14(b=state.buddy){
  leaveSession()
  panel('旅行衣橱','star',`<section class="stack"><div class="row tabs14">${names.map((n,i)=>`<button aria-pressed="${i===b}" onclick="outfit14(${i})">${cat(39,state.scarf,i)}${n}</button>`).join('')}</div>
  <div class="between"><b>给${names[b]}换头饰</b><span>已收集 ${count14()} / 12 张</span></div>
  <div class="caps14">${hats14.map(([need,title],i)=>`<button class="tile ${worn14(b)===i?'selected':''}" onclick="putOn14(${b},${i})" ${need>count14()?'disabled':''}>${cat(55,state.scarf,b,i)}<b>${title}</b><small>${need>count14()?need+' 张解锁':worn14(b)===i?'佩戴中':'选择'}</small></button>`).join('')}</div>
  <p class="muted">每只猫可以戴不同的头饰。到小屋切换同行伙伴，地图上也能看到新装扮。</p>
  <div class="grid">${btn('猫咪小屋','cottage()')}${btn('收明信片','album14()','green')}</div></section>`)
}
function putOn14(b,h){
  if(!names[b]||!hats14[h]||hats14[h][0]>count14())return
  const key14='cap'+b,old=state.arcStats[key14]
  state.arcStats[key14]=h
  if(!save()){if(old==null)delete state.arcStats[key14];else state.arcStats[key14]=old;return msg(loadProblem)}
  sfx('heart');draw();outfit14(b)
}
function picture14(i){
  const t=mail14[i][0]
  return `<span class="scene14" aria-hidden="true" style="background-image:url(lands${Math.floor(t/9)}.webp);background-position:${[.65,50,99.35][t%3]}% ${[.65,50,99.35][Math.floor(t%9/3)]}%"></span>`
}
function invite14(){
  const next=hats14.find(h=>h[0]>count14())
  return `<button class="invite14" onclick="album14()"><span class="env14" aria-hidden="true">${icon('heart',16)}</span><span><b>猫咪邮局 · ${count14()} / 12</b><small>${next?'再收 '+(next[0]-count14())+' 张解锁「'+next[1]+'」':'明信片集齐啦，去看看吧'}</small></span><span aria-hidden="true">›</span></button>`
}
function album14(){
  leaveSession();sfx('page')
  const list=mail14.map((m,i)=>`<button class="card14" onclick="open14(${i})">${picture14(i)}<span class="sender14">${cat(40,state.scarf,m[1])}</span><span class="label14">${pad(i+1)} · ${lands[m[0]][0]}</span>
  <span class="title14"><b>${m[2]}</b><small>${inbox14(i)===3?'已收藏 · 重读':inbox14(i)?'继续 · '+inbox14(i)+'/3':names[m[1]]+' 寄来'}</small></span></button>`).join('')
  panel('猫咪邮局','heart',`<div class="stack"><div class="between"><b>明信片册 · ${count14()} / 12</b><button class="textbtn" onclick="outfit14()">旅行衣橱 →</button></div>
  <p class="muted">选一张明信片，帮小猫补全 3 句话。首次答对得 2 金币，答错的词会收进错词本。</p><div class="album14">${list}</div>${btn('回猫咪小屋','cottage()')}</div>`)
}
function line14(i,n){
  const [opts,en,zh]=mail14[i][3+n],w=lex14.get(opts.split(' ')[0])
  return {opts:opts.split(' '),w,en,zh}
}
function hero14(i,done){
  const [t,b,title]=mail14[i]
  return `<div class="cover14">${picture14(i)}<div class="postmark14">${pad(i+1)}<small>${lands[t][0]}</small></div>
   <div class="traveller14">${cat(73,state.scarf,b)}</div><span class="caption14">${names[b]} 寄自${lands[t][0]}<b>${title}</b></span>${done?'<span class="seal14">已收藏</span>':''}</div>`
}
function open14(i){
  if(!mail14[i])return
  leaveSession()
  const n=inbox14(i)
  if(n===3)return collected14(i)
  const {opts,w,en,zh}=line14(i,n),retry=state.arcStats['retry'+i]===n+1
  run={side:true,postal:true,axis:0,i,n,w,busy:false,retry,choices:shuffle(opts)}
  sfx('flip')
  panel('猫咪邮局','heart',`<section class="stack"><div class="between"><button class="textbtn" onclick="album14()">‹ 明信片册</button><b>第 ${n+1} / 3 句</b></div>
    ${hero14(i,false)}
    <div class="letter14"><p lang="en">${en.replace('_','<span class="blank14">　　　</span>')}</p><div id="cue14" role="status">${retry?zh:'选出最合适的单词'}</div></div>
    <div class="opts14">${run.choices.map((x,j)=>`<button class="btn soft" lang="en" onclick="guess14(${j},this)">${x}</button>`).join('')}</div>
    <div id="result14" role="status"></div></section>`)
  startWatch()
}
function guess14(j,el){
  const r=run
  if(!r?.postal||r.busy||!r.choices[j]||el.disabled||r.n!==inbox14(r.i))return
  const {i,n,w}=r,{en,zh}=line14(i,n),ok=r.choices[j]===w.en
  if(!ok){
    el.disabled=true;el.classList.add('miss14')
    if(!r.retry){state.arcStats['retry'+i]=n+1;r.retry=true;record(w,false)}
    $('#cue14').textContent='再试试 · '+zh
    sfx('no');return
  }
  r.busy=true;state.arcStats['mail'+i]=n+1;delete state.arcStats['retry'+i]
  if(!r.retry)record(w,true);else save()
  sfx('yes')
  $('.letter14').innerHTML=`<p lang="en">${en.replace('_','<strong>'+w.en+'</strong>')}</p><div>${zh}</div>`
  $('.opts14').innerHTML=''
  $('#result14').innerHTML=`<div class="stack"><div class="between"><div><b lang="en">${w.en}</b> ${soundButton(w)}<p>${w.cn} · ${r.retry?'已订正':'+2 金币'}</p></div>${listen14(i,n)}</div>
   <p class="muted">${notes14[i][n]}</p>${btn(n===2?'盖章收藏':'下一句',n===2?'collected14('+i+',true)':'open14('+i+')','green')}</div>`
  $('#result14').scrollIntoView({block:'nearest'})
}
function listen14(i,n){return `<button class="play13 listen14" onclick="speak14(${i},${n},this)" aria-label="朗读第 ${n+1} 句">${icon('sound',18)} 听整句</button>`}
function speak14(i,n,el){
  const {en,w}=line14(i,n)
  speak(w.id,el,true,null,null,.9,en.replace('_',w.en))
}
function collected14(i,fresh=false){
  if(inbox14(i)!==3)return
  leaveSession();sfx(fresh?'stamp':'page')
  const next=hats14.find(h=>h[0]===count14())
  const another=mail14.findIndex((_,j)=>inbox14(j)<3)
  const rows=[0,1,2].map(n=>{
    const {en,w,zh}=line14(i,n)
    return `<div class="read14"><p lang="en">${en.replace('_',`<button class="word13" onclick="speak(${w.id},this)">${w.en}</button>`)}</p><div class="between"><span>${zh}</span>${listen14(i,n)}</div></div>`
  }).join('')
  panel('猫咪邮局','heart',`<div class="stack ${fresh?'fresh14':''}">${hero14(i,true)}
    ${fresh&&next?btn('解锁「'+next[1]+'」· 去试戴','outfit14('+mail14[i][1]+')','green'):''}
    <div class="letter14">${rows}</div>
    <div class="grid">${btn('明信片册','album14()')}${another<0?btn('旅行衣橱','outfit14()','green'):btn('下一封信','open14('+another+')','green')}</div></div>`)
}
// Keep the gloss in the sense used by the sender.
const notes14=[
 ['a gust of wind · 一阵风','a shallow stream · 一条浅浅的小溪','a wooden bridge · 一座木桥'],
 ['a one-way ticket · 一张单程票','give up my seat · 让座','a pink flower · 一朵粉色小花'],
 ['a fruit stall · 一个水果摊','a wicker basket · 一个柳条篮','a low price · 低价'],
 ['go to the theatre · 去剧院看戏','a velvet curtain · 丝绒幕布','burst into applause · 突然鼓起掌来'],
 ['a rose garden · 玫瑰园','a stone fountain · 一座石头喷泉','a green leaf · 一片绿叶'],
 ['grow wheat · 种小麦','grind grain into flour · 把谷物磨成面粉','a loaf of bread · 一条面包'],
 ['thick fog · 浓雾','a lighthouse on the cliff · 悬崖上的灯塔','a beam of light · 一束光'],
 ['sail into the harbour · 驶进港湾','drop anchor · 抛锚','unload the cargo · 卸货'],
 ['at sunset · 日落时分','look through a telescope · 用望远镜观察','the tail of a comet · 彗尾'],
 ['a hiking trail · 一条徒步小径','a squirrel with a bushy tail · 一只尾巴蓬松的松鼠','the roar of a waterfall · 瀑布的轰鸣声'],
 ['fresh snow · 新雪','a woollen scarf · 羊毛围巾','slide off the roof · 从屋顶滑落'],
 ['take a photo · 拍照','seal an envelope · 封好信封','a postage stamp · 一张邮票']
]
