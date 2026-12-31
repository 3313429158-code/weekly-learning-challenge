'use strict'
// Each turn is a fictional customer message, translation, reply, translation, two alternatives with coaching, and one vocabulary anchor.
const trade15=[
 ['询盘','镜片能装上吗','Alex','先确认尺寸和规格，再谈价格。',[
 ["Will this lens fit my laser cutter?","这个镜片适合我的激光切割机吗？","Could you confirm the diameter and focal length of your current lens?","能确认一下现用镜片的直径和焦距吗？","Our most popular lens should fit.","畅销程度不能说明尺寸匹配。","What is your target price?","先确认规格，报价才能对应到型号。","confirm"],
 ["It's 20 mm across. Is that enough?","直径是 20 毫米，这样够了吗？","Thanks. I still need the focal length. A photo of the label would help.","谢谢，还需要焦距。拍一张标签会有帮助。","Yes, diameter is the only thing we need.","还缺焦距等信息。","Please measure the diameter again.","直径已经给出，别让买家重复测量。","photo"],
 ["The label is missing. Can I send the model number?","标签丢了，我可以发型号吗？","Yes, please send it. I'll check the specifications before recommending a lens.","可以，请发来。我会先核对规格，再推荐镜片。","No need. I'll ship the 20 mm lens today.","还没核实匹配情况，也没有确认订单。","Yes, every model uses the same lens.","不同型号不能一概而论。","send"]]],
 ['报价','单价里含运费吗','Maya','练习把商品金额、运费和总价说清楚。',[
 ["Could you quote 50 nozzles at your listed price of $2 each?","请按标价每个 2 美元报 50 个喷嘴的价格。","The unit price is $2. That's $100 for 50 pieces, excluding shipping.","单价 2 美元，50 个共 100 美元，运费另计。","The total is $100 delivered.","尚未核运费，不能承诺包邮。","The unit price is $100 for 50 pieces.","unit price 指单件价格，100 美元是货款合计。","unit"],
 ["How much would shipping cost?","运费要多少钱？","Could you share the destination country and postal code so I can check?","能提供目的国和邮编吗？我查一下运费。","Shipping is always the same worldwide.","目的地会影响运费。","The price is still $2 per piece.","单价没有回答运输费用。","destination"],
 ["Your shipping quote says $18. What's the total before tax?","运费报价是 18 美元，税前合计多少？","The total before tax is $118, including $18 for shipping.","含 18 美元运费，税前共 118 美元。","The total is $118 plus shipping.","118 美元已含运费，再加会重复计算。","The total is $118, including all taxes.","客户问的是税前价，不要擅自承诺包税。","total"]]],
 ['议价','能再便宜一点吗','Leo','买家想降价，先核对可比条件。',[
 ["Your price is higher than another supplier's. Can you match it?","你们比另一家贵，能给同价吗？","Could we compare the specifications and see whether both prices include shipping?","可以先对比规格和两边的价格是否含运费吗？","Their products must be lower quality.","没有依据，不要评价同行质量。","I'll beat any price you find.","还没核成本就承诺最低价，风险太大。","price"],
 ["The specifications are the same. What if I buy more?","规格相同，多买些呢？","What quantity do you have in mind? I'll check our volume pricing.","您打算买多少？我来核实批量价格。","Yes, any quantity qualifies for half price.","尚未确认阶梯价。","Please send the specifications again.","对方问的是数量与价格的关系。","quantity"],
 ["We could take 200. Is a 10% discount possible?","可以拿 200 件，能优惠 10% 吗？","I'll check whether we can offer that discount for 200 pieces and get back to you.","我会核实 200 件能否给这个折扣，再答复您。","The discount is approved. Please pay now.","模拟情境没有给出审批结果。","We only offer discounts on orders of 500 or more.","对话中没有 500 件起的政策，别自行设定门槛。","discount"]]],
 ['打样','先试一个样品','Nina','区分样品费、寄送费和批量订单。',[
 ["Can I test one sample before placing a bulk order?","大批量下单前能先试一个样品吗？","Which model would you like to test? I'll check sample availability.","您想试哪个型号？我查一下有没有样品。","I'll send a price list for bulk orders.","没有回应先打样的需求。","We can send a free sample if you cover shipping.","还没有确认样品和寄送费用。","sample"],
 ["Model B. Is it ready to ship?","B 型号，现在能发吗？","I'll check our stock and confirm the earliest dispatch date.","我会查库存并确认最早发货日期。","It should arrive tomorrow.","现货和送达日期都未确认。","How many pieces will you order after testing?","客户已指定型号，先解答库存问题。","stock"],
 ["Can the sample fee be deducted from my next order?","样品费能从下次订单中抵扣吗？","I'll check our policy on crediting the sample fee toward a bulk order.","我会核实样品费抵扣批量货款的政策。","Your next order will be free.","抵扣样品费和免单含义不同。","Yes, we have already refunded it.","没有发生退款，客户问的是后续抵扣。","fee"]]],
 ['催货','赶得上周五吗','Sam','分清生产、发货和实际送达时间。',[
 ["Has production started on my custom parts?","我定制的配件开始生产了吗？","Could you share your order number so I can check the production status?","能发一下订单号吗？我来查生产进度。","Your parcel is already in transit.","没查订单就声称在途，信息不可靠。","We usually make these parts.","对方需要这笔订单的具体进度。","production"],
 ["You said it would ship on Friday. Will I have it on Friday?","你说周五发货，那周五能收到吗？","Friday is the planned dispatch date. Delivery will take additional time.","周五是计划发货日，送达还需要运输时间。","Yes, dispatch and delivery mean the same thing.","dispatch 是发出，delivery 在此处指送达。","It will definitely arrive on Thursday.","送达时间早于计划发货日。","delivery"],
 ["Can you let me know as soon as it leaves?","发出后能马上告诉我吗？","I'll send you the tracking number as soon as the carrier provides it.","承运商提供物流单号后我就发给您。","I'll send the invoice number as soon as it's ready.","发票号一般无法用于物流追踪。","Please wait until it arrives.","对方想在发出时收到通知。","tracking"]]],
 ['物流','包裹卡住了','Rosa','解释物流停更，不猜测丢件原因。',[
 ["My parcel hasn't moved for four days. Is it lost?","包裹四天没更新，是丢了吗？","I'm sorry for the wait. I'll ask the carrier to trace the parcel.","抱歉让您久等了。我会请承运商追查包裹。","Four days means it's definitely lost.","物流停更不能直接判定丢失。","Just place a new order.","没有先解决原订单的问题。","parcel"],
 ["The latest scan says it's being held by customs. What should I do?","最新记录显示海关暂扣，怎么办？","Please check for a notice from customs. I'll also ask what documents are needed.","请看一下有没有收到海关通知。我也会询问需要什么文件。","Ignore all notices and wait.","可能错过补交文件的期限。","I'll guarantee release by noon.","放行时间不由卖家单方面决定。","customs"],
 ["They've asked for the commercial invoice. Can you help?","他们要商业发票，你能帮忙吗？","I'll verify the order details and send you the commercial invoice.","我会核对订单信息，把商业发票发给您。","A screenshot of our chat is the same thing.","聊天截图不能等同于商业发票。","I'll put a lower value on the invoice.","单据要如实反映成交信息。","invoice"]]],
 ['售后','有一件破损了','Ben','礼貌回应，收集证据并核对处理方案。',[
 ["One of the lenses arrived cracked.","有一片镜片到货时就裂了。","I'm sorry about the damage. Could you send photos of the lens and the packaging?","很抱歉镜片破损了。能提供镜片和包装的照片吗？","You must have broken it yourself.","没有证据时不能归责买家。","All our lenses are perfect.","没有回应实际的损坏情况。","damage"],
 ["Here are the photos. Only one of the six is damaged.","照片发来了，六片里只有一片坏了。","Thanks. I'll check whether we can replace the damaged lens.","谢谢，我来核实能否补发这片破损的镜片。","Please send the same photos again.","客户已提供照片。","I'll cancel all six items.","只有一片损坏，也没收到整单取消请求。","replace"],
 ["I'd prefer a refund for that one lens. Is that possible?","我更想退这一片的钱，可以吗？","I'll check the refund amount for that lens and confirm the next steps.","我会核实这一片的退款金额，并确认后续步骤。","I've refunded the entire order.","没有退款凭证，且买家只要求退一片。","We'll ship six more tomorrow.","与客户明确提出的退款需求不符。","refund"]]],
 ['付款','订金和尾款','Iris','根据模拟报价单核对金额和付款节点。',[
 ["The quotation says a 30% deposit on $800. How much is that?","报价单写着 800 美元付 30% 订金，是多少钱？","The deposit is $240, which is 30% of $800.","订金是 240 美元，即 800 美元的 30%。","The deposit is $560.","560 美元是剩下的 70%。","You need to pay $800 as the deposit.","报价单约定的是部分预付。","deposit"],
 ["It says the balance is due before dispatch. When do I pay the rest?","上面写着发货前结清尾款，那剩下的钱什么时候付？","The remaining payment of $560 is due before dispatch.","剩余 560 美元需要在发货前支付。","The balance is due after delivery.","把发货前改成了收货后。","You owe another $800 before dispatch.","需要扣掉 240 美元的订金。","payment"],
 ["I've paid the deposit. Could you send me proof of payment?","订金已付，能给我付款凭证吗？","Once we've confirmed the payment, I'll send you a receipt for the deposit.","确认到账后，我会把订金收据发给您。","The original quotation proves you paid.","报价单只能说明报价，不能证明已付款。","Your tracking number is your receipt.","物流编号不等于收款凭证。","receipt"]]]
]

// Two contexts per pair. A later session can retry a pair without changing the rest.
const pairs15=[
 ['quotation invoice','报价让客户决定是否下单，商业发票列明交易和结算信息。',
 "Before we choose a supplier, please send a price _ valid for 30 days.","选供应商前，请先发一份有效期 30 天的报价单。",
 "The commercial _ must show what the buyer actually paid.","商业发票应列明买家实际支付的金额。"],
 ['deposit refund','deposit 是先付出的订金，refund 是退回给买家的款项。',
 "We ask for a 20% _ before starting production.","开始生产前，我们会收取 20% 的订金。",
 "The store issued a full _ after I returned the faulty lamp.","我退回故障灯具后，商店给我全额退款。"],
 ['custom customs','单数 custom 可以表示习俗，海关用 customs，末尾的 s 要保留。',
 "Taking off your shoes indoors is a local _.","进屋脱鞋是当地的一种习俗。",
 "Our shipment cleared _ at the border yesterday.","我们的货物昨天在边境完成清关。"],
 ['repair replace','repair 是修好原件，replace 是换掉旧件。',
 "Can you _ this exact unit without swapping it for another one?","能修好这台原机，不换别的吗？",
 "It is beyond repair. We need to _ it with a new one.","它已经无法修复，需要换成新的。"],
 ['shipment delivery','shipment 可指一批货，delivery 常指把货送到收件人的过程或服务。',
 "The entire _ consists of six wooden crates.","这整批货共装了六个木箱。",
 "The courier attempted _ twice, but nobody was home.","快递员尝试送货两次，家里都没人。"],
 ['complain complaint','complain 是动词，名词 complaint 常和 file、make 连用。',
 "I'd like to _ about the delay.","我想投诉这次延误。",
 "We received a written _ about the packaging.","我们收到一份关于包装的书面投诉。"],
 ['product production','product 指做出来的产品，production 指生产过程。',
 "This is our best-selling _ this year.","这是我们今年最畅销的产品。",
 "Mass _ begins after the sample is approved.","样品获批后开始量产。"],
 ['profit margin','profit 可以用金额表示，profit margin 通常表示利润占销售额的比例。',
 "Sales were $100 and costs were $80, leaving a _ of $20.","销售额 100 美元，成本 80 美元，利润为 20 美元。",
 "Our profit _ rose from 15% to 20%.","我们的利润率从 15% 上升至 20%。"],
 ['adapt adopt','adapt to 是适应环境，adopt a policy 是采纳政策。',
 "It takes time to _ to a new climate.","适应新气候需要时间。",
 "The board voted to _ the proposal as written, without changes.","董事会投票决定原样采纳提案，不做改动。"],
 ['access assess','access 作名词是使用权，assess 是评估。',
 "Only staff have _ to this database.","只有员工有权使用这个数据库。",
 "We need to _ the risks before deciding.","做决定前要先评估风险。"],
 ['desert dessert','desert 是沙漠，甜点 dessert 中间有两个 s。',
 "Very little rain falls in this sandy _.","这片沙漠降水极少。",
 "We ordered ice cream for _.","我们点了冰激凌当甜点。"],
 ['efficient effective','efficient 强调少用时间和资源，effective 强调能达到目的。',
 "The new motor delivers the same power using less electricity. It is more energy-_.","新电机用更少的电提供相同功率，能效更高。",
 "The treatment was _ against the infection, even though it took months.","虽然用时数月，这种治疗还是对感染起了作用。"],
 ['expand extend','expand into 指拓展到新市场，extend by 可以指把期限延长多久。',
 "The company plans to _ into three new markets.","公司计划开拓三个新市场。",
 "Can you _ the deadline by two days?","可以把截止日期延后两天吗？"],
 ['import export','从本国视角看，import 是从国外买入，export 是卖到国外。',
 "For the country buying the grain from abroad, the grain is an _.","对从海外买入谷物的国家而言，谷物是进口商品。",
 "For the country selling the grain overseas, the grain is an _.","对把谷物卖到海外的国家而言，谷物是出口商品。"],
 ['domestic international','domestic 在本国内，international 跨越国界。',
 "The flight stays within one country, so it is a _ flight.","这趟航班全程在一个国家境内，属于国内航班。",
 "A flight from China to Brazil is an _ flight.","从中国到巴西的航班是国际航班。"],
 ['receipt recipient','receipt 是收据，recipient 是收到东西的人。',
 "Keep your sales _ as proof of purchase.","请保留销售收据作为购买凭证。",
 "The _ must sign for the parcel in person.","收件人必须亲自签收包裹。"]
]
const stat15=k=>state.arcStats[k]||0
function speak15(s,el){speak(0,el,true,null,null,.9,s)}
function person15(i){return '<span class="avatar15 hue'+i%4+'">'+trade15[i][2][0]+'</span>'}
function tradeList15(stars=false){
 leaveSession()
 let list='',n=0
 trade15.forEach(([tag,name,who,desc,rows],i)=>{
  const hits=stat15('deal'+i)
  if(!stars)list+=`<button class="thread15" onclick="deal15(${i})">${person15(i)}<span><b>${tag} · ${name}</b><small>${who}　${hits?'最佳 '+(hits-1)+'/3':stat15('turn'+i)?'继续对话':'3 轮对话'}</small></span><span>›</span></button>`
  else rows.forEach((row,j)=>{
   if(!stat15('line'+i+'-'+j))return
   n++;list+=`<article class="paper12"><div class="between"><b>${tag} · ${name}</b>${saveLine15(i,j,true)}</div><details class="history15"><summary>客户原话</summary><p>${row[0]}</p>${row[1]}</details>${reply15(i,j)}<p class="muted">${coaching15[i][j]}</p></article>`
  })
 })
 panel('外贸英语模拟','book',`<div class="stack"><div class="between"><button class="textbtn" onclick="town15()">‹ 猫咪小镇</button><button class="textbtn" onclick="tradeList15(${!stars})">${stars?'所有对话':'收藏话术'} →</button></div>
 ${stars?'':`<div class="dock15">${picture15(17)}<b>千帆商港 · 客户消息</b><span>模拟练习，内容不会发给客户</span></div>`}
 <div class="${stars?'stack':'threads15'}">${stars&&!n?'<p>还没收藏话术。答题后点星星，可以把英文回复和译文留在这里。</p>':list}</div></div>`)
}
function saveLine15(i,j,list=false){
 let saved=!!stat15('line'+i+'-'+j)
 return `<button class="textbtn" aria-pressed="${saved}" onclick="starLine15(${i},${j},this,${list})">${saved?'★ 已收藏':'☆ 收藏话术'}</button>`
}
function starLine15(i,j,el,list){
 const k='line'+i+'-'+j
 state.arcStats[k]=+!stat15(k);save();sfx('tick')
 if(list)return tradeList15(true)
 el.outerHTML=saveLine15(i,j)
}
function listen15(i,j,a){
 return `<button class="play13 listen14" aria-label="${a?'朗读回复':'朗读客户消息'}" onclick="speak15(trade15[${i}][4][${j}][${a}],this)">${icon('sound',18)}${a?'听回复':'听原句'}</button>`
}
function reply15(i,j){
 let row=trade15[i][4][j]
 return `<p class="en15" lang="en">${row[2]}</p><div class="between"><p class="muted">${row[3]}</p>${listen15(i,j,2)}</div>`
}
function deal15(i){
 leaveSession()
 const [tag,name,who,desc,rows]=trade15[i],j=Math.min(2,Math.floor(stat15('turn'+i))),row=rows[j]
 const r=run={side:true,trade:true,i,j,options:shuffle([2,4,6]),busy:false}
 panel(tag+' · '+who,'book',`<div class="stack">
 <div class="between"><button class="textbtn" onclick="tradeList15()">‹ 客户消息</button><span>${name} · ${j+1}/3</span></div>
 ${j?`<details class="history15"><summary>前面的对话</summary>${rows.slice(0,j).map(q=>`<p>${who}　${q[0]}</p><p>我　${q[2]}</p>`).join('')}</details>`:''}
 <div class="bubble15"><div class="between"><b>${person15(i)} ${who}</b>${listen15(i,j,0)}</div><p lang="en" class="en15">${row[0]}</p><details><summary>查看译文</summary>${row[1]}</details></div>
 <div id="answer15" class="stack"><b>选一句合适的回复</b>
 ${r.options.map((k,x)=>`<button class="option15" onclick="judgeDeal15(${x})"><span>${'ABC'[x]}</span><span lang="en">${row[k]}</span></button>`).join('')}</div></div>`)
 sfx('page')
}
function judgeDeal15(x){
 const r=run
 if(!r?.trade||r.busy||!r.options[x])return
 r.busy=true;stopVoice()
 const {i,j}=r,row=trade15[i][4][j],k=r.options[x],ok=k===2,w=lex14.get(row[8]),id=i*3+j
 const first=ok&&!stat15('paid'+id)
 if(first){state.arcStats['paid'+id]=1;state.coins+=2;state.points++;if(state.points%5===0)state.food++}
 state.days[day()]=true
 const score=Math.min(j,stat15('score'+i))+(ok?1:0)
 state.arcStats['score'+i]=j===2?0:score
 state.arcStats['turn'+i]=(j+1)%3
 if(j===2)state.arcStats['deal'+i]=Math.max(score+1,stat15('deal'+i))
 save();drawHeader();sfx(ok?'yes':'no')
 const el=$('#answer15')
 el.innerHTML=`<div class="coach15" role="status"><b>${ok?'回复合适'+(first?' · +2 金币':''):'再斟酌一下'}</b>
 ${ok?`<p>${coaching15[i][j]}</p>`:`<p class="wrong15" lang="en">${row[k]}</p><p>${row[k+1]}</p>`}</div>
 <article class="reply15"><div class="between"><b>参考回复</b>${saveLine15(i,j)}</div>${reply15(i,j)}</article>
 <div class="between"><span>${w.en} · ${({unit:"单位，单件",total:"合计",sample:"样品",confirm:"确认",deposit:"订金"})[w.en]||w.meaning}</span>${soundButton(w)}</div>
 ${j===2?`<p>本轮独立选对 ${score} / 3 · 最佳 ${stat15('deal'+i)-1} / 3</p><div class="grid">${btn('再练一次','deal15('+i+')')}${btn('客户消息','tradeList15()','green')}</div>`:btn('下一条消息','deal15('+i+')','green')}`
 el.scrollIntoView({block:'nearest'})
}


function pairMenu15(){
 leaveSession()
 const total=pairs15.filter((_,i)=>stat15('duo'+i)===2).length
 const list=pairs15.map(([pair],i)=>{
  const p=pair.split(' ').map(x=>lex14.get(x)),status=stat15('duo'+i),wrong=p.some(w=>state.miss[w.id])
  return {rank:wrong?0:status===1?1:status===2?3:2,html:`<button class="tile duo15" onclick="duel15(${i})"><b>${p[0].en} / ${p[1].en}</b><small>${wrong?'错词本有记录':status===2?'双向通过':status===1?'再试一次':'两个语境'}</small></button>`}
 })
 panel('易混词对决','pair',`<div class="stack"><div class="between"><button class="textbtn" onclick="town15()">‹ 小镇</button><span>双向通过 ${total} / ${pairs15.length}</span></div>
 <p class="muted">一组两句，全部选对才通过。错词优先，选错的词保留在错词本里，等你专项复习。</p><div class="grid">${list.sort((a,b)=>a.rank-b.rank).map(o=>o.html).join('')}</div>
 ${btn('原版随机辨析','sideStart(8)')}</div>`)
}
function duel15(i){
 leaveSession()
 run={side:true,duel:true,axis:0,i,n:0,hits:0,order:shuffle([0,1]),pool:pairs15[i][0].split(' ').map(w=>lex14.get(w))}
 askPair15()
}
function askPair15(){
 const r=run
 if(!r?.duel||r.n>1)return
 const p=pairs15[r.i],index=r.order[r.n]
 r.w=r.pool[index];r.s=p[2+index*2];r.zh=p[3+index*2];r.busy=false
 panel('易混词对决','pair',`<div class="stack"><div class="between"><button class="textbtn" onclick="pairMenu15()">‹ 选词组</button><span>第 ${r.n+1} / 2 句</span></div>
 <div class="letter14"><p lang="en">${r.s.replace('_','<span class="blank14">　　　</span>')}</p></div>
 <div id="answer15" class="grid">${shuffle(r.pool).map(w=>`<button class="btn soft" onclick="judgePair15(${w.id})">${w.en}</button>`).join('')}</div></div>`,0,true)
 startWatch()
}
function judgePair15(id){
 const r=run
 if(!r?.duel||r.busy||!r.pool.some(w=>w.id===id))return
 r.busy=true
 const ok=r.w.id===id
 if(ok)r.hits++
 if(++r.n===2)state.arcStats['duo'+r.i]=Math.max(stat15('duo'+r.i),r.hits===2?2:1)
 record(r.w,ok);sfx(ok?'yes':'no')
 $('.letter14').innerHTML=`<p lang="en">${r.s.replace('_','<strong>'+r.w.en+'</strong>')}</p>${r.zh}`
 const el=$('#answer15');el.className='stack'
 el.innerHTML=`<div class="coach15"><b>${ok?'选对了 · +2 金币':'你选了 '+words[id].en+'，这里用 '+r.w.en}</b><p>${pairs15[r.i][1]}</p></div>
 ${r.pool.map(w=>`<div class="between"><span><b>${w.en}</b> · ${w.meaning}</span>${soundButton(w)}</div>`).join('')}
 ${r.n===1?btn('另一句','askPair15()','green'):`<b>本轮 ${r.hits} / 2 · ${r.hits===2?'双向通过':'再练练这组'}</b>
 <div class="grid">${btn('选词组','pairMenu15()')}${r.hits<2?btn('重新挑战','duel15('+r.i+')','green'):btn('下一组','duel15('+((r.i+1)%pairs15.length)+')','green')}</div>`}`
}
function week15(){
 const today=day(),buckets=Array.from({length:8},()=>[])
 for(let w of words){
  const date=state.due[w.id]?.date
  if(!state.skip[w.id]&&Number.isInteger(date)&&date<=today+7)buckets[Math.max(0,date-today)].push(w)
 }
 return buckets.map(group=>group.sort((a,b)=>statMiss15(b)-statMiss15(a)||state.due[a.id].date-state.due[b.id].date))
}
const statMiss15=w=>state.miss[w.id]||0
function calendar15(d=0,page=0){
 leaveSession()
 const days=week15(),pool=days[d],max=Math.max(1,...days.map(a=>a.length)),later=days.slice(1).reduce((n,a)=>n+a.length,0)
 const bars=days.map((a,j)=>`<button aria-pressed="${d===j}" onclick="calendar15(${j})"><b>${a.length}</b><span><i style="height:${100*a.length/max}%"></i></span><small>${j?j===1?'明天':dateLabel(day()+j).slice(5).replace('-','/'):'今天'}</small></button>`).join('')
 const shown=pool.slice(page*8,page*8+8)
 panel('复习日历','book',`<div class="stack"><div class="between"><button class="textbtn" onclick="daily()">‹ 今日计划</button><b>未来 7 天 · ${later} 词</b></div>
 <div class="week15">${bars}</div><p class="muted">今天含逾期词。柱子按当前复习日期统计，练习后会重新排期。</p>
 <div class="between"><b>${dateLabel(day()+d)} · ${pool.length} 词</b><span>错词 ${pool.filter(w=>state.miss[w.id]).length}</span></div>
 ${d===0&&pool.length?btn('复习本页 '+shown.length+' 词','reviewDay15('+page+')','green'):''}
 ${!pool.length?`<div class="paper12 center">${cat(52)}<p>${d?'这天暂时没有安排。':'今天的到期词已清空。'}</p></div>`:shown.map(w=>`<div class="between calendarword15"><div><b>${w.en}</b> ${state.miss[w.id]?'<small>错词</small>':''}<p>${w.cn}</p></div>${soundButton(w)}</div>`).join('')}
 ${pool.length>8?`<div class="between">${btn('上一页','calendar15('+d+','+(page-1)+')','soft',page?'':'disabled')}<span>${page+1} / ${Math.ceil(pool.length/8)}</span>${btn('下一页','calendar15('+d+','+(page+1)+')','soft',pool.length>(page+1)*8?'':'disabled')}</div>`:''}
 ${btn('返回小镇','town15()')}</div>`,2,true)
}
function reviewDay15(page){
 const pool=week15()[0].slice(8*page,8*page+8)
 if(!pool.length)return calendar15()
 start(4,false,pool,'due')
}


const coaching15=[
 ['confirm the diameter and focal length 一次问清两项规格。','A photo … would help 语气委婉，给对方一个容易操作的办法。','before recommending 先核对再推荐，避免过早承诺适配。'],
 ['excluding shipping 表示运费另计，写在金额后面更醒目。','destination country 和 postal code 是核算运费的两个关键信息。','before tax 说明税费口径，including 明确运费已计入。'],
 ['compare the specifications 先核对规格，再看运费是否一致。','What quantity do you have in mind? 比直接追问预算更贴合买家这句询问。','check whether 和 get back to you 表示先核实再答复。'],
 ['check sample availability 先核实能否提供样品。','earliest dispatch date 只说明最早发货日，没有承诺签收时间。','credit the fee toward an order 指把费用抵到后续订单上。'],
 ['把索要订单号的原因放在 so I can 后面，方便买家理解。','planned dispatch date 指计划发出日期，和送达日期分开表达。','as soon as the carrier provides it 交代何时能提供单号。'],
 ['trace the parcel 是请物流方追查包裹，目前还无法判断是否丢件。','客户查通知，卖家问文件要求，双方下一步都很清楚。','commercial invoice 是商业发票，先核对订单再提供。'],
 ['先表达歉意，再具体说明需要哪两种照片。','the damaged lens 用单数，准确对应损坏的那一件。','for that lens 限定退款范围，confirm the next steps 留出核实时间。'],
 ['30% of $800 是 240 美元，订金用 deposit。','remaining payment 指未付尾款，before dispatch 是发货前。','once 引出前提条件，只有确认到账后才出具收据。']
]
