'use strict'
// Item positions are measured against the walking surface, in percent.
const props12=[
 ['奶油软垫',0,29,56,'<ellipse cx="16" cy="23" rx="14" ry="6" fill="#cc7156"/><ellipse cx="16" cy="20" rx="14" ry="6" fill="#ffb7aa"/><path d="M5 19Q15 26 27 19" stroke="#fff2bf" fill="none"/>'],
 ['薄荷盆栽',0,81,22,'<path d="M16 21V7M7 11L16 17L25 9" fill="none"/><path fill="#59c980" d="M13 13Q6 17 3 6Q12 4 13 13M16 9Q9 2 17 1Q25 2 16 9M19 13Q20 3 29 4Q29 14 19 13"/><path d="M7 16H25L22 29H10Z" fill="#e59055"/><path d="M7 16H25V20H7Z" fill="#ffdf97"/>'],
 ['毛线球',10,62,68,'<circle cx="15" cy="19" r="10" fill="#ed719b"/><path d="M6 16L19 27M8 12L23 23M14 16L20 11M18 20L24 15M21 27Q29 22 31 28" fill="none" stroke="#933a69"/>'],
 ['草莓沙发',45,18,28,'<rect x="3" y="9" width="26" height="17" rx="5" fill="#ff8f96"/><rect x="5" y="18" width="22" height="9" fill="#ffd1b1"/><path d="M3 28V17H8V28ZM24 28V17H29V28Z" fill="#cf6473"/><path d="M13 11H18V16H13Z" fill="#fffaee"/>'],
 ['星星立灯',36,71,27,'<path d="M15 8H17V28H15Z M10 27H22V29H10Z" fill="#efac55"/><path d="M11 3H21L27 16H5Z" fill="#ffd957"/><path d="M10 13L14 6" stroke="white"/>'],
 ['窗边书架',48,18,21,'<path d="M3 5H29V29H3Z" fill="#ab673d"/><path d="M6 8H26V16H6ZM6 19H26V26H6Z" fill="#5f3643"/><path d="M8 8H12V16H8ZM22 19H25V26H22Z" fill="#fcda53"/><path d="M12 7H16V16H12ZM8 22H19V26H8Z" fill="#8fdaeb"/><path d="M16 8H20V16H16Z" fill="#fb7d6f"/>'],
 ['小鱼缸',60,40,28,'<path d="M6 8H26L24 12Q34 30 16 30Q-1 30 8 12Z" fill="#b7f9ff"/><path d="M7 17H25Q28 28 16 28Q4 28 7 17" fill="#4cbce7" stroke="none"/><path d="M9 21L15 18L19 20L22 18V24L18 22L15 24Z" fill="#ff9347"/><path d="M11 13L10 15" stroke="white"/>'],
 ['蘑菇猫窝',85,77,38,'<path d="M6 12H26V28H6Z" fill="#ffdfa2"/><path d="M11 28V22Q16 13 21 22V28Z" fill="#75434a"/><path d="M2 16Q2 3 16 3Q30 3 30 16Z" fill="#fa6259"/><path d="M7 11H11M14 7H18M21 12H25" stroke="#fff2bd" stroke-width="3"/>'],
 ['逗猫棒',18,50,69,'<path d="M4 28L23 7Q29 5 27 16" fill="none"/><path d="M23 7L14 2L10 5L16 9Z" fill="#bd97ff"/><circle cx="26" cy="19" r="4" fill="#ffbf38"/>']
]
function mini(i){return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="#fff6dc" stroke="#482d3b" stroke-width="1.6" stroke-linejoin="round" shape-rendering="crispEdges">'+props12[i][4]+'</svg>'}
function checkExtras(t,must,num,arr){
  for(let [k,v] of Object.entries(t.room))must(String(+k)===k&&num(+k,props12.length-1)&&arr(v,x=>num(x,100),3)&&v.length===3&&num(v[2],1))
  const g=t.garden
  for(let k of Object.keys(g))must(['plots','yield','orders'].includes(k))
  for(let k of ['yield','orders'])must(num(g[k]??0))
  if(g.plots)must(arr(g.plots,x=>x===null||arr(x,n=>num(n),2)&&x.length===2&&x[0]<6&&x[1]<=3,6)&&g.plots.length===6)
}
let placing=-1
function homeProps(){
  for(let i=0;i<2;i++)state.room[i]??=[props12[i][2],props12[i][3],1]
  return state.room
}
function cottage(id=-1){
  leaveSession();placing=id
  const owned=homeProps(),b=state.buddy,level=1+Math.floor(state.meals[b]/3)
  const items=Object.keys(owned).filter(k=>owned[k][2]).map(k=>{
    const [x,y]=owned[k]
    return `<button class="piece12 ${+k===id?'pick12':''}" style="left:${x}%;top:${y}%;z-index:${y+1}" title="${props12[k][0]}" aria-label="移动${props12[k][0]}" onclick="event.stopPropagation();cottage(${k})">${mini(k)}</button>`
  }).join('')
  const shop=props12.map(([label,price],k)=>`<button class="item12 tile ${id===k?'selected':''}" onclick="shop12(${k})">${mini(k)}<b>${label}</b><small>${owned[k]?owned[k][2]?'移动':'摆放':price+' 金币'}</small></button>`).join('')
  panel('猫咪小屋','heart',`<div class="between room-bar"><b>${names[b]} · Lv.${level} ${level>=5?'星月守护者':level>=3?'追蝶小能手':'小小探险家'}</b><span>${icon('coin',20)} ${state.coins}　${icon('fish',21)} ${state.food}</span></div>
  <div class="attic12" id="attic"><div class="floor12 ${id>=0?'moving':''}" onclick="placeHere(event)">${items}</div>
  <button class="homecat12 ${id>=0?'ghost':''}" aria-label="摸摸${names[b]}" onclick="act12(0)">${cat(83)}${level>=3&&!worn14(b)?'<span class="crown">'+icon(level>=5?'gem':'star',23)+'</span>':''}</button></div>
  ${id<0?`<div class="row pet-tools">${btn('喂小鱼','feed12()','flex',state.food?'':'disabled')}${btn('陪它玩','act12(1)','soft flex')}${btn('换猫与围巾','petRoom()','soft flex')}</div><p class="muted pet-note" id="pet-note">点小猫摸摸头。喂食 3 次升级，Lv. 2 学会追蝶，Lv. 3 获得星冠，Lv. 5 获得宝石冠。</p>`:
  `<div class="between room-tools"><b>${props12[id][0]}</b>${btn('收起','putAway()')}${btn('完成','cottage()','green')}</div><p class="muted">点地板空位挪动，也可以用方向键微调。</p>`}
  ${id<0?`<div class="mailbar14">${invite14()}${btn('旅行衣橱','outfit14()','soft')}</div>`:''}
  ${id<0?`<div class="townbar15">${townLink15()}</div>`:''}
  <div class="between"><b>家具铺</b><button class="textbtn" onclick="playroom(3)">去餐厅和农场 →</button></div><div class="furniture12">${shop}</div>`)
}
function shop12(i){
  const [label,price,x,y]=props12[i],data=homeProps()
  if(!data[i]){
    if(state.coins<price)return msg('还差 '+(price-state.coins)+' 金币，去闯关赚取吧')
    panel('家具铺','coin',`<div class="stack center"><div class="showpiece">${mini(i)}</div><h2>${label}</h2><p>花 ${price} 金币购买，购买后可随时移动或收起。</p>${btn('购买并摆放','purchase12('+i+')','green')}${btn('返回小屋','cottage()')}</div>`)
    return
  }
  data[i][2]=1;save();cottage(i)
}
function purchase12(i){
  const [,price,x,y]=props12[i]
  if(state.room[i]||state.coins<price)return
  state.coins-=price;state.room[i]=[x,y,1];save();drawHeader();sfx('match');cottage(i)
}
function putAway(){if(placing<0)return;state.room[placing][2]=0;save();cottage()}
function placeHere(e){
  if(placing<0)return
  const r=e.currentTarget.getBoundingClientRect()
  move12((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)
}
function move12(x,y){
  const clip=(n,lo,hi)=>Math.round(Math.max(lo,Math.min(n,hi)))
  state.room[placing]=[clip(x,10,90),clip(y,12,91),1];save();sfx('tick');cottage(placing)
}
document.addEventListener('keydown',e=>{
  if(placing<0||!box.open||!box.querySelector('.floor12')||!/^Arrow/.test(e.key))return
  e.preventDefault();let [x,y]=state.room[placing]
  move12(x+(e.key==='ArrowLeft'?-2:e.key==='ArrowRight'?2:0),y+(e.key==='ArrowUp'?-3:e.key==='ArrowDown'?3:0))
})
function act12(action){
  const c=$('.homecat12'),n=$('#pet-note'),b=state.buddy
  if(!c||!n)return
  c.classList.remove('curl','chase','stretch','nuzzle')
  void c.offsetWidth
  c.onanimationend=e=>{if(e.target===c)c.classList.remove('chase','stretch','nuzzle')}
  const chasing=action&&state.meals[b]>=3
  c.classList.add(chasing?'chase':action?'stretch':'nuzzle')
  if(chasing&&!$('#attic').querySelector('.butterfly'))$('#attic').insertAdjacentHTML('beforeend','<i aria-hidden="true" class="butterfly"></i>')
  n.textContent=names[b]+(chasing?'跑过去追蝴蝶了！':action?'伸了个懒腰。再喂 '+(3-state.meals[b])+' 次解锁追蝶。':'蹭了蹭你的手。呼噜呼噜……')
  sfx(action?'flip':'purr');if(!action)glitter(c)
}
function feed12(){
  if(state.food<=0)return
  state.food--;const count=++state.meals[state.buddy]
  save();draw();cottage()
  const c=$('.homecat12')
  arcTo($('#attic'),$('.floor12'),c,'treat',icon('fish',34),400,67)
  c.classList.add('nuzzle');sfx(count%3?'purr':'level')
  $('#pet-note').textContent=count%3?'吃饱啦！离升级还差 '+(3-count%3)+' 条小鱼。':'升级啦！现在是 Lv.'+(count/3+1)
  if(!(count%3))glitter(c,true)
}

