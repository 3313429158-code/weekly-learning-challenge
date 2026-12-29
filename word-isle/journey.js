'use strict'
// Each stop has a listening clue, a conversation and a ticket, notice or receipt to interpret.
const stops=`#花田车站|一只小猫跳上了花田列车，嘴里叼着一张没有地址的明信片。|车窗吹进一瓣花，它把花瓣夹进了票根里。|A petal landed on our ticket. We kept them both.
carriage|猫咪专用座位现在在哪一节车厢？|Your ticket says carriage five. We've moved the pet seats to carriage three, just behind carriage two.|Carriage 3|Carriage 5|Carriage 2|票上写五号，广播说宠物座位已移到三号。just behind 说明它在二号后面。
fare|你想知道带一只猫要额外付多少钱。|The standard ticket covers one adult.|Is there an extra fare for my cat?|Does the train have a dining carriage?|Where can I put my luggage?|extra fare 是额外车费，另外两句问的是餐车和行李。
transfer|选一条不需要换乘的路线。|Take the train to Flower Hill without having to transfer.|Lake Line · direct to Flower Hill|Pine Line · change at Lake Town|Sky Line · bus from West End|direct 表示直达。change 和 transfer 都可以表示换乘。
#晚霞机场|明信片上有一枚云朵邮戳。去晚霞机场找找它的来历。|小猫把爪子贴在玻璃上，飞机刚好从爪缝里穿过去。|A plane slipped between two tiny paws.
boarding|登机口临时改到了哪里？|Boarding was due to begin at gate eighteen. Please go to gate eighty instead. Boarding starts at six.|Gate 80|Gate 18|Gate 6|听清 eighteen 和 eighty。听到 instead，要改去八十号登机口，六点是时间。
aisle|你想坐靠过道的位置，方便起身。|Would you like a window seat?|Could I have an aisle seat instead?|A seat by the window would be perfect.|Is there a seat in the middle?|aisle 是过道，发音里的 s 不发音。window 和 middle 分别是窗边和中间。
allowance|你有一件 18 公斤的托运行李，选最便宜且不用补费的票。|Check the baggage allowance before choosing your ticket.|Plus · £55 · 20 kg|Light · £40 · 15 kg|Flex · £80 · 25 kg|15 公斤不够，20 和 25 公斤都够，55 英镑的票更便宜。
#雪松旅馆|雪下大了。前台说，曾有一位旅人把一封信留在壁炉旁。|我们在雪夜借宿，醒来时，窗上多了一排猫爪印。|We woke to tiny paw prints on the frosty window.
reception|房间钥匙要交到哪里？|You used to leave keys in the box by the lift. That box is broken, so please return them to reception. Breakfast is upstairs.|At reception|By the lift|Upstairs|过去放在电梯旁的箱子里，现在箱子坏了，要交给前台。
extend|你和小猫想多住一晚，房型不变。|Are you checking out this morning?|Could we extend our stay by one night?|Could we check out an hour earlier?|Could we move to a larger room?|extend our stay 表示延长住宿时间。by one night 表示多一晚。
complimentary|选出房费里已包含的项目。|Breakfast is complimentary. Parking costs £8 a day. The spa charges £12 per visit.|Breakfast|Parking|A spa visit|complimentary 在这里表示免费提供。停车和水疗都要另外收费。
#草莓猫咖|店里的猫把菜单翻到了甜点页，还用尾巴指了指一张旧照片。|草莓蛋糕留给你，窗边的午觉留给我。|You can have the strawberry cake. I'll take the sunny seat.
portion|现在两个人合点一份大的甜点要多少钱？|A small portion costs four pounds. A large one used to cost nine, but today it is seven pounds and is enough for two.|£7|£9|£4|只点一大份。九英镑是旧价，四英镑是小份价格。
substitute|想把牛奶换成燕麦奶，该怎么说？|What kind of milk would you like?|Could you substitute oat milk for dairy milk?|Could you substitute dairy milk for oat milk?|Could you add both kinds of milk?|substitute A for B 表示用 A 替换 B，想要的燕麦奶放在前面。
receipt|你点了一杯茶和两块蛋糕，找出正确的小票。|Check the receipt. Tea is £3 a cup and cake is £4 a slice.|1 tea + 2 cakes · £11|2 teas + 1 cake · £10|1 tea + 2 cakes · £14|receipt 是收据。3 加两份 4，一共 11 英镑。
#云镜山谷|旧照片里有一座像猫耳朵的山。沿着路标去找拍照的位置。|爬上去才发现，山谷里还藏着一片天空。|The lake held a second sky.
trail|今天哪条步道通往湖边？|The red trail is closed this morning. Take the blue trail for the lake. The green trail leads to the village.|Blue|Red|Green|红色步道关闭，蓝色通往湖边，绿色通往村庄。
summit|你想问离山顶还有多远。|Do you need help with the map?|How far is it to the summit?|How deep is the lake?|How old is this village?|summit 指山顶。how far 用来问距离。
altitude|找到海拔高于 1200 米、又低于 1500 米的拍照点。|Look for a viewpoint at an altitude above 1,200 metres but below 1,500 metres.|Cat Rock · 1,380 m|Lake View · 1,150 m|East Peak · 1,560 m|altitude 表示海拔。只有猫岩同时满足上下限。
#海风灯塔|猫岩背面刻着一盏灯。小猫听见了远处渡船的汽笛声。|灯塔每亮一次，小猫就眨一下眼。|The cat blinked in time with the lighthouse.
ferry|下一班渡船实际几点出发？|The nine fifteen ferry is delayed. It will now depart at nine fifty, and the crossing takes twenty minutes.|9:50|9:15|10:10|九点十五是原定时间，九点五十才出发。十点十分是预计到达时间。
visibility|船长说海上浓雾弥漫，怎么确认能见度？|There is heavy fog in the harbour.|How far can we see in this fog?|How deep is the water here?|How long is the ferry?|visibility 指能看清多远，how deep 问水深，how long 在这里问船有多长。
lighthouse|根据灯光规律，找到写信人标记的灯塔。|The lighthouse on the postcard flashes twice every ten seconds.|East · 2 flashes / 10 sec|West · 1 flash / 10 sec|North · 2 flashes / 5 sec|twice every ten seconds 是每十秒闪两次，次数和时间都要匹配。
#恐龙博物馆|灯塔管理员认出了那枚邮戳。照片里的老邮车正在博物馆展出。|远古巨兽和一只小猫，今天站在了同一张照片里。|A tiny cat and a giant dinosaur shared a frame.
admission|今天成人参观常设展要多少钱？|Adult admission normally costs twelve pounds. Today the permanent collection is free. Only the special exhibition costs five pounds.|£0|£12|£5|问的是今天的常设展。十二英镑是平日入场费，五英镑是特展票。
replica|你想知道眼前的恐龙蛋是不是复制品。|This egg was added to our display last week.|Is it a replica or the original?|Which floor is the cafe on?|Is the curator here today?|replica 是复制品，original 是原件。两者可以直接放在问句里对照。
specimen|寻找采集于 1900 年以前的植物标本。|Find a plant specimen collected before 1900.|Fern · 1892|Shell · 1874|Orchid · 1912|fern 是蕨类植物。贝壳不是植物，兰花的采集年份太晚。
#银河天文台|邮车里有一张星图。天文台在等一位能认出星星的访客。|我们数到第七颗星时，小猫已经睡着了。|By the seventh star, the cat was fast asleep.
observatory|天文台今晚最早什么时候可以入场？|The observatory usually opens at seven. Tonight the doors open at half past seven. The talk begins at eight.|7:30 pm|7:00 pm|8:00 pm|平时七点开门，今天改为七点半，八点才开始讲座。
constellation|你想请向导指出猎户座。|What would you like to see tonight?|Could you point out the constellation Orion?|Could you tell me when the moon rises?|Could I buy a ticket for tomorrow?|point out 表示指出，constellation 是星座，Orion 指猎户座。
lunar|按星图提示，查找研究月球的资料。|Pick the folder about the lunar surface.|Craters on the Moon|Storms on Mars|The rings of Saturn|lunar 指月球的。月面陨石坑符合线索，另外两个选项说的是火星和土星。
#萤火森林|星图上最后一颗星落在松树林。帐篷旁有个小小的绿色信箱。|我们关掉了手电筒，萤火虫替我们点起了灯。|We turned off our torches and the fireflies took over.
permission|应当去哪里领取露营许可？|You can pick up a map at the cafe. For written permission to camp, go to the ranger's office, not the shop by the lake.|The ranger's office|The cafe|The lakeside shop|咖啡店领地图，护林员办公室才办理书面许可。
nocturnal|你想问哪里可以看到夜间活动的动物。|Our guides run several nature walks.|Which walk is best for spotting nocturnal animals?|Which walk starts just after sunrise?|Which path is the shortest?|nocturnal 指夜间活动的，spot 在这里表示发现、看到。
designated|根据信箱上的留言，选择允许扎帐篷的位置。|Use only a designated camping area. Look for the tent symbol on the map.|Pine Field · tent symbol|River Bend · picnic symbol|Hilltop · camera symbol|designated 表示指定的。只有松林草地标有帐篷图标。
#星灯夜市|信箱里有一张夜市邀请函。信封上画的小猫，和你的旅伴长得一模一样。|明信片没有写地址，因为它要寄给走完这段路的你。|This postcard was waiting for you all along.
parade|今晚的游行最终从哪里出发？|The parade was supposed to start at the bridge. It will now start at the fountain and finish in the main square.|The fountain|The bridge|The main square|原定桥头出发，现改为喷泉旁。主广场是终点。
souvenir|想找一份能寄给朋友的旅行纪念品。|Can I help you find something?|Do you sell postcards I can send as souvenirs?|Where does the parade finish?|Can I pay for a ride here?|souvenir 指纪念品，postcards 是可以邮寄的明信片。
postpone|烟花表演推迟后，应该什么时候回来？|We had to postpone Friday's fireworks until Sunday. The Saturday concert will go ahead as planned.|Sunday|Friday|Saturday|postpone ... until Sunday 意为推迟到周日。周六如期举行的是音乐会。`.split('#').slice(1).map((s,i)=>{
 const [top,...lines]=s.trim().split('\n'),[name,intro,cn,en]=top.split('|')
 return {name,intro,cn,en,topic:i+40,steps:lines.map(l=>{let [term,ask,line,correct,b,c,note]=l.split('|');return {w:words.find(w=>w.en===term),ask,line,correct,choices:[correct,b,c],note}})}
})
function tripPic(i,cl='',contents=''){
 return `<div class="travelPic ${cl}" style="--col:${i%2*100}%;--row:${Math.floor(i/2)*25}%">${contents}</div>`
}
function stamps(){return Object.keys(state.cards).length}
function tripPortal(){
 return `<button class="tripPortal" onclick="travelDesk()">${icon('rail',29)}<b>小猫旅行社</b><span>${stamps()}/10</span></button>`
}
function practicePassport(w){
 if(w.topic<40||run?.trip)return
 let i=w.topic-40
 if(state.cards[i])return
 state.routes[w.id]=true
 if(islandCount(i)===8&&collect(i)){
  run.gain+=12
  let active=run
  active.postcards??=[]
  active.postcards.push(i)
  setTimeout(()=>{if(run===active)msg('收到「'+stops[i].name+'」明信片，+12 金币、+1 小鱼')},0)
 }
}
function cardSummary(r){
 if(!r.postcards?.length)return ''
 return '<p class="muted">收到'+r.postcards.map(i=>'「'+stops[i].name+'」').join('、')+'明信片，已含奖励 '+12*r.postcards.length+' 金币，另得 '+r.postcards.length+' 条小鱼。</p>'
}
function islandCount(i){return words.filter(w=>w.topic===i+40&&state.routes[w.id]).length}
function collect(i){
 if(state.cards[i])return false
 state.cards[i]={buddy:state.buddy,scarf:state.scarf};state.coins+=12;state.food++
 return true
}
function travelDesk(){
 seq++;stopVoice();run=null;fx('flip')
 let n=stamps()
 panel('小猫旅行社','rail',`<div class="between"><b>旅行手册</b><button class="textbtn" onclick="album()">明信片册 ${n}/10</button></div><p class="muted">任选一站，3 题答对 2 题收明信片。也可以在其他游戏里独立答对这一站的 8 个词。</p><div class="stationGrid mt">${stops.map((s,i)=>`<button class="station" onclick="arrive(${i})">${tripPic(i,'',state.cards[i]?'<span class="seal">已收集</span>':'')}<div class="stxt"><b>${s.name}</b><span>${state.cards[i]?icon('star',18):islandCount(i)+'/8 词'}</span></div></button>`).join('')}</div>${btn('回游戏厅','arcade()','wide mt soft')}`,1)
}
function arrive(i){
 seq++;stopVoice();run=null;let s=stops[i],score=state.routeScore[i]||0
 panel(s.name,'map',`<div class="stack">${tripPic(i,'bigPic',cat(62))}<p>${s.intro}</p><div class="between"><span class="tag">3 个任务 · 最佳 ${score}/3</span><button class="textbtn" onclick="travelDesk()">换一站</button></div>${btn(score?'再玩一次':'出发做任务','journeyStart('+i+')','')}${state.cards[i]?btn('查看明信片','viewCard('+i+')','green'):''}${btn('去游戏厅练这 8 个词','travelPractice('+i+')')}</div>`,1)
}
function travelPractice(i){selection='chapter';chooseTopic(40+i,true)}
function journeyStart(i){
 seq++;stopVoice()
 run={trip:true,special:true,extra:true,station:i,n:0,hits:0,wrong:new Set(),busy:false,combo:0,gain:0,finished:false}
 tripTask()
}
function tripSay(type,slow=false){
 let r=run,s=stops[r.station],t=s.steps[Math.min(2,r.n)]
 let line=type==='card'?s.en:type==='answer'?t.correct:t.line
 stopVoice();if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){msg('设备不支持朗读，可以展开原文');return}
 let u=voice=new SpeechSynthesisUtterance(line);u.lang='en-GB';u.rate=slow ? .64 : .9;u.onerror=()=>{if(voice===u)msg('没有可用的英语语音，可以查看文字')};window.speechSynthesis.speak(u)
}
function tripTask(){
 stopVoice();let r=run,i=r.station,s=stops[i],k=r.n
 if(k===3)return tripEnd()
 let t=s.steps[k]
 r.busy=false;r.options=shuffle(t.choices)
 let info=k===0?`<div class="radioLine"><button class="btn soft flex" onclick="tripSay('line')">${icon('sound',22)}听广播</button><button class="btn soft" onclick="tripSay('line',true)">慢放</button></div><details class="scriptText"><summary>查看英文原文</summary><p>${t.line}</p></details>`:`<div class="notice ${k===1?'talk':''}"><span>${t.line}</span><button aria-label="朗读" onclick="tripSay('line')">${icon('sound',24)}</button></div>`
 panel(s.name,'rail',`${tripPic(i,'stripPic',cat(46))}<div class="between space"><b>${['听广播找线索','替小猫接话','读提示做选择'][k]}</b><span class="tag">任务 ${k+1} / 3</span></div><h3 class="ask">${t.ask}</h3>${info}<div class="stack replies">${r.options.map((o,n)=>`<button class="tile" onclick="tripPick(${n})"><span>${'ABC'[n]}</span><b>${o}</b></button>`).join('')}</div>`,1)
}
function tripPick(k){
 let r=run;if(!r?.trip||r.busy||r.finished)return
 r.busy=true;stopVoice();let s=stops[r.station],t=s.steps[r.n],choice=r.options[k],ok=choice===t.correct
 if(ok){r.hits++;r.gain+=2}else r.wrong.add(t.w.id)
 if(r.n===2){
  state.routeScore[r.station]=Math.max(state.routeScore[r.station]||0,r.hits)
  r.earned=r.hits>=2&&collect(r.station)
 }
 record(t.w,ok);markAnswer(ok,'key')
 panel(s.name,'rail',`<div class="stack"><div class="answer ${ok?'':'wrong'}"><b>${ok?'拿到线索！ +2 金币':'线索藏在这里'}</b><p>${t.line} <button aria-label="朗读题目" onclick="tripSay('line')">${icon('sound',19)}</button></p>${ok?'':'<p class="muted">你选了 '+choice+'</p>'}<p><strong>${t.correct}</strong> <button onclick="tripSay('answer')" aria-label="朗读答案">${icon('sound',19)}</button></p><p>${t.note}</p></div><div class="topicline"><b>${t.w.en}</b> ${soundButton(t.w)}　${t.w.cn}<p class="muted">${t.w.phrase}</p></div>${btn(r.n===2?'结束本站':'继续旅行','tripNext()','wide')}</div>`,1)
}
function tripNext(){if(!run?.trip||!run.busy||run.finished)return;run.n++;tripTask()}
function tripEnd(){
 let r=run;if(r.finished)return;r.finished=true
 let i=r.station,s=stops[i],ok=r.hits>=2,first=r.earned
 draw();celebrate(ok)
 panel(s.name,'flag',`<div class="stack center">${tripPic(i,'bigPic',cat(66))}<h2>${first?'收到一张明信片！':ok?'本站任务完成！':'再找找线索'}</h2><b>答对 ${r.hits}/3　${icon('coin',20)} +${r.gain+(first?12:0)} ${first?icon('fish',25)+' +1':''}</b><p class="muted">${ok?s.cn:'答对 2 题即可收集明信片。'}</p>${state.cards[i]?btn('翻看明信片','viewCard('+i+')',''):''}${r.wrong.size?btn('重练错词 · '+r.wrong.size,'retry()','green'):''}${btn('再来一次','journeyStart('+i+')')}${btn('去其他站','travelDesk()')}</div>`,1)
}
function album(){
 seq++;stopVoice();run=null
 panel('明信片册','book',`<div class="between"><h3>收集进度 ${stamps()} / 10</h3><button class="textbtn" onclick="travelDesk()">继续旅行</button></div><p class="muted">${stamps()===10?'十站走完了！小猫把最后一枚星星留给了你。':'点开已盖章的明信片，翻到背面读小猫的来信。'}</p><div class="stationGrid mt">${stops.map((s,i)=>`<button class="station ${state.cards[i]?'':'undiscovered'}" onclick="${state.cards[i]?'viewCard':'arrive'}(${i})">${tripPic(i,'',state.cards[i]?cat(38,state.cards[i].scarf,state.cards[i].buddy):icon('lock',31))}<div class="stxt"><b>${s.name}</b></div></button>`).join('')}</div>`,1)
}
function viewCard(i,back=false){
 seq++;stopVoice();run={station:i,finished:true,special:true,extra:true,trip:true}
 let c=state.cards[i],s=stops[i]
 fx('flip')
 panel('来自'+s.name,'book',`<div class="stack"><button class="postcard" onclick="viewCard(${i},${!back})" aria-label="翻转明信片">${back?`<div class="reverse"><div class="between"><b>Dear friend,</b>${cat(57,c.scarf,c.buddy)}</div><p>${s.en}</p><p>${s.cn}</p><div class="signature">来自 ${names[c.buddy]}</div></div>`:tripPic(i,'bigPic',cat(72,c.scarf,c.buddy)+'<span class="postmark">词屿<br>'+pad(i+1)+'</span>')}</button><div class="between"><button class="textbtn" onclick="viewCard(${i},${!back})">${back?'看风景':'翻面读信'}</button><button class="textbtn" onclick="tripSay('card')">${icon('sound',20)} 听来信</button></div>${btn('明信片册','album()','green')}${btn('继续旅行','travelDesk()')}</div>`,1)
}
const sources=['chapter','all','miss','fav','due']
function wordList(which=selection){
 if(which==='chapter')return group()
 if(which==='all')return words
 if(which==='miss')return errors()
 if(which==='due')return due()
 return words.filter(w=>state.fav[w.id])
}
function poolName(){return [themes[topic()],'全书混合','我的错词','我的收藏','待复习'][sources.indexOf(selection)]}
function isReview(){return selection==='miss'||selection==='due'}
function selectedWords(){
 return shuffle(wordList())
}
function sourceTabs(i=-1){
 return `<div class="pooloptions" role="group" aria-label="选择词库">${sources.map((key,k)=>{let count=wordList(key).length;return `<button class="${selection===key?'chosen':''}" aria-pressed="${selection===key}" onclick="setPool(${i},${k})" ${count?'':'disabled'}>${['本章','全书','错词','收藏','到期'][k]} <small>${count}</small></button>`}).join('')}</div>`
}
function travelLink(){
 return `<button class="tripBanner between mt" onclick="travelDesk()">${icon('rail',30)}小猫旅行社 <span>明信片 ${stamps()} / 10</span></button>`
}
draw()
