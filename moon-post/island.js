(()=>{
'use strict';
const places=[
 ['情绪灯塔','calm',30,25],['幸福博物馆','museum',67,25],['内心剧场','stage',18,52],['夸夸树','proud',50,54],['晚安日记','night',82,52],['童年小屋','child',29,76],['未来航线','future',72,76]
];
const rooms=['家人的牵挂','恋爱纪念馆','猫咪花园','生活收藏柜','实现的愿望'];
const examples=['有什么小事，让你感觉有人惦记着你？','把一个值得记住的相处瞬间留下来。','今天小猫做了什么让你笑出来的事？','哪样东西是你用自己赚的钱买下的？','有没有一件从前很想做的事，如今已经做到了？'];
const routes=[['英语森林','听一段英文，把听懂的一句话记下来。'],['财富港湾','翻一翻本月的账单，挑一笔很值得的花费。'],['智慧书屋','读两页喜欢的书，夹上一张书签。'],['创造工坊','做一个自己愿意每天用的小工具。'],['自由旅行岛','在地图上收藏一个想去的地方。'],['健康花园','选一个不赶时间的晚上，出门走一走。'],['心灵灯塔','试着把一次“都行”换成自己的真实偏好。']];
const questions=['今天有什么让我感到幸福？','今天有什么值得肯定自己？','明天有哪件小事可以期待？'];
const pad=n=>String(n).padStart(2,'0');
const stampDay=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const today=()=>stampDay(new Date());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keyI='moonyuan.isle.v1';
let rows=[],snap=null,blocked=false,month=today().slice(0,7),season=Math.floor(((new Date().getMonth()+1)%12)/3),cat=0,lastCard=-1;
const kinds={memory:5,letter:1,good:1,goal:7,diary:1,cats:1};
function valid(r){
 return r&&typeof r.id==='string'&&/^[a-z0-9]{5,44}$/.test(r.id)&&Object.prototype.hasOwnProperty.call(kinds,r.kind)&&Number.isInteger(r.group)&&r.group>=0&&r.group<kinds[r.kind]&&typeof r.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&r.date>='1900-01-01'&&stampDay(new Date(r.date+'T12:00:00'))===r.date&&typeof r.done==='boolean'&&Array.isArray(r.text)&&r.text.length===({diary:3,goal:2,cats:2}[r.kind]||1)&&r.text.every(x=>typeof x==='string'&&x.length<=(r.kind==='cats'?14:2000))&&r.text.some(s=>s.trim())
}
function verify(arr){
 if(!Array.isArray(arr)||!arr.every(valid)||new Set(arr.map(r=>r.id)).size!==arr.length)throw Error();
}
function read(){
 try{snap=localStorage.getItem(keyI);const a=JSON.parse(snap??'[]');verify(a);rows=a;blocked=false}catch{blocked=true}
}
function write(a){
 try{
 if(blocked)throw Error();
 if(localStorage.getItem(keyI)!==snap){warn('另一个页面改过记录，请复制文字后重新打开小岛。');return false}
 verify(a);let data=JSON.stringify(a);localStorage.setItem(keyI,data);snap=data;rows=a;return true
 }catch{warn('保存失败，请先复制文字，检查浏览器存储空间或权限。');return false}
}
const entries=(k,g)=>rows.filter(r=>r.kind===k&&(g==null||g===r.group)).sort((a,b)=>b.date.localeCompare(a.date));
const one=id=>rows.find(r=>r.id===id);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
function make(kind,group,text,date=today(),old){return {id:old?.id||uid(),kind,group,text,date,done:old?.done||false}}
function save(r){return write([r,...rows.filter(x=>x.id!==r.id)])}
const btn=(a,t,c='')=>'<button type="button" data-isle="'+a+'" class="'+c+'">'+t+'</button>';
const prime=(a,t)=>btn(a,t,'ia');
const line=(...b)=>'<div class="ir">'+b.join('')+'</div>';
const hint=t=>'<p class="ih">'+t+'</p>';
const words=t=>'<p class="iw">'+esc(t)+'</p>';
const tile=(a,t)=>btn(a,t,'it');
const stack=(...s)=>'<div class="istack">'+s.join('')+'</div>';
function view(name,body,back='map',skin=''){
 openView('<div class="inav">'+btn('map','心灵小岛','plain')+(back!=='map'?btn(back,'返回上页','plain'):'')+'</div>'+title(name)+body,'isle '+skin);
}
function island(){
 read();
 let names=['冬雪','春花','夏萤','秋叶','晴夜'],sky=season===4?'':Array.from({length:16},(_,i)=>'<b style="left:'+(i*23%97)+'%;top:'+(i*43%95)+'%;animation-delay:-'+i*.87+'s"></b>').join('');
 openView('<div class="is-top">'+title('心灵小岛')+btn('season',names[season]+' · 换景','plain')+btn('archive','备份','plain')+'</div>'+
 '<div class="is-map landscape'+season+'"><div aria-hidden="true" class="weather">'+sky+'</div>'+places.map(([n,a,x,y])=>'<button style="left:'+x+'%;top:'+y+'%" data-isle="'+a+'"><span>'+n+'</span></button>').join('')+'</div>'+
 '<div class="is-short">'+btn('calm','想被安慰')+btn('museum','看看我拥有的')+btn('future','往前走一步')+'</div>'+
 (blocked?hint('当前浏览器无法读取记录，暂时无法保存。'):''),'isle atlas')
}
const weatherWords=['下雪了','花瓣飘来了','萤火虫出来了','落叶飘过海面','今晚很晴朗'];
const care=[
 ['我又在和别人比了','你看见别人拥有一样你也很想要的东西。心里酸一下，很能理解。','我羡慕的是哪一个具体的瞬间？','比如她有一整个不用赶路的周末。','我也能给自己留一点什么？','比如周六留一个小时，不安排任务。','你可以为自己争取想要的生活。允许这份羡慕提醒你，你也有愿望。'],
 ['觉得自己哪儿都不够好','今天是不是有一件事不顺，心里那句“我什么都做不好”就冒出来了？我们把范围缩小一点。','具体是哪一步没做好？','只写这一次发生的事。','如果是好朋友遇到它，你会怎么说？','把这句话也留给自己。','还有很多次你做到了。想看看吗？去花树下，那里留着一些具体的事。'],
 ['很怕别人不喜欢我','你珍惜这段关系，所以会留意一个表情、一句话。我们可以暂时允许自己不知道对方怎么想。','我亲眼看见、亲耳听见了什么？','比如，对方只回了一个“好”。','除了我担心的解释，还有别的可能吗？','也可以只写“我还不知道”。','如果这件事很重要，找一个双方方便的时候，问清楚那句话的意思。'],
 ['在意伴侣的态度','想被在乎，想得到回应，都可以说出口。现在先听一听你自己的声音。','刚才的哪件事让我有点难过？','比如，说好的电话没有打来。','我真正想要的是什么？','比如，临时有事能提前告诉我。','可以试着说“今晚没等到电话，我有点失落。如果下次计划有变，你能提前跟我说一声吗？”换成你自己的话就好。'],
 ['一直后悔刚才说的话','那段对话已经重播了好几次吧。我们只回看一次，看看有没有一件事需要照顾。','我担心造成了什么影响？','说错了事实，还是仅仅有点尴尬？','有必要补充一句吗？','如果需要，就把那一句写下来。','如果确实有误会，可以澄清一次。如果只是说得不够漂亮，那就允许这次聊天有一点笨拙。'],
 ['想到未来就很慌','心里同时挂着好几件大事的时候，先挑最占地方的那一件。','眼下最担心的一件事是什么？','先写一句就好。','这周我能试的最小一步是什么？','可以小到只约一个想事情的时间。','要把这一步留下来的话，可以去「未来航线」。也可以先在这里歇一歇。']
];
function calm(){
 view('情绪灯塔','<p>现在，哪一句最像你的心情？</p>'+stack(tile('rest:0','我什么也不想做，陪我看看海'),tile('rest:1','有点想哭，先别跟我讲道理'),...care.map((a,i)=>tile('reflect:'+i,a[0])))+hint('也可以找一个你信得过的人，说一句“今天我想有人陪一会儿”。'))
}
function reflect(i){
 let [n,t,a,b,c,d,last]=care[i];
 view(n,words(t)+'<div id="unfold">'+line(prime('unfold:'+i,'陪我理一理'),btn('rest:0','安静待一会儿'))+'</div>','calm')
}
const field=(lab,hold,value='',limit=2000)=>'<label>'+esc(lab)+'<textarea autocomplete="off" spellcheck="false" maxlength="'+limit+'" placeholder="'+esc(hold)+'">'+esc(value)+'</textarea></label>';
function unfold(i){
 let [, ,a,b,c,d]=care[i];$('#unfold').innerHTML=field(a,b,'',400)+field(c,d,'',400)+hint('不用填完。这里的字只留在这一页，离开就清空。')+line(prime('finish:'+i,'想到这里就好'),btn('rest:0','先歇歇'));$('#unfold').scrollIntoView({block:'nearest'})
}
function finish(i){
 const list=[['museum','看看我拥有的'],['proud','去夸夸树下'],['stage','换一种想法'],['stage','去内心剧场'],['rest:0','陪我看海'],['future','去未来航线']];
 let vals=[...content.querySelectorAll('textarea')].map(e=>e.value.trim());
 $('#unfold').innerHTML=(vals[1]?'<div class="inote">'+words(vals[1])+'</div>':'')+words(care[i][6])+line(prime(...list[i]),btn('map','到这里就好'))
}
function rest(n){
 view(n?'想哭也可以':'陪你坐一会儿','<div class="sea"><img src="bay.png" alt="猫咪邮差陪你看夜色里的海湾"></div>'+words(n?'不用急着解释。这里可以安静一会儿。':'月亮还在。暂时没有要完成的事。')+line(btn('surf',ocean?'关掉海浪声':'听听海浪声'),btn('cats','去摸摸猫')),'calm','quiet')
}
const plays=[
 ['她这么优秀，他会更喜欢她吗？','看到一个很出色的女生，你下意识开始给自己挑毛病。','我会不会被比下去？','我看见了她的优点。那和我们两个人最近的相处，有什么直接关系吗？',[
 ['想想最近的一件小事','把目光放回两个人身上。最近哪一刻你感到被认真听见？如果想不出来，你希望下次有什么不同？','reflect:3','说说我的需要'],['我现在只想被肯定','没有谁需要赢过另一个人，才配被好好对待。树下有几张写着你真实经历的小卡片。','proud','去抽一张卡']]],
 ['发完消息，对方还没回','过了一阵，你又打开了聊天框。','一定是我刚才哪句话说得不好。','目前只知道消息还没有回复。猜测先放在一旁，要不要先做完刚才的事？',[
 ['我想等一等','把手机放在够不着的地方，去洗个脸或听一会儿海。想回来时再回来。','rest:0','看海'],['我想确认安排','如果确实在等一个决定，可以问“我需要安排明天的时间，今晚方便确认吗？” 然后你也可以照常做计划。','calm','再聊一会儿']]],
 ['今天做错了一件事','交完东西才发现漏了一处，心里突然很慌。','大家会不会觉得我不行？','先找找影响了谁，补上那一处，再决定是否需要解释。',[
 ['可以补救','一句“这里我漏看了，已经补上，麻烦看这版”就能把修正交代清楚。下次检查时也知道要看哪一处了。','proud','记住我解决的事'],['暂时改不了','给明天的自己写下能做的第一步。今晚这件事想到这里，已经很够了。','night','写进晚安日记']]],
 ['别人好像都走得比我快','朋友分享了近况。你替她高兴，心里却也有点空。','我是不是已经来不及了？','如果没有人知道你的选择，你还想要她正在过的那种生活吗？',[
 ['我也想试试','好呀。选一个你真正好奇的方向，先试一次。想改变主意时随时可以改。','future','选一条航线'],['我只是怕落后','那就先不添新计划。想想今天过得最自在的十分钟，那里面也许藏着你想保留的生活。','museum','收藏这一刻']]]
];
function stage(){view('内心剧场',hint('选一幕，让两只小猫说说心里话。')+stack(...plays.map((x,i)=>tile('act:'+i,x[0]))))}
function act(i,choice){
 const [t,s,a,b,paths]=plays[i];
 const end=paths[choice];
 view(t,'<p>'+s+'</p><div class="idialog"><b>担心的小猫</b>'+words(a)+'</div><div class="idialog blue"><b>想陪你想想的小猫</b>'+words(b)+'</div>'+(end?'<h3>'+end[0]+'</h3>'+words(end[1])+line(prime(end[2],end[3]),btn('act:'+i,'试试另一条路')):stack(...paths.map((x,j)=>tile('act:'+i+':'+j,x[0])))),'stage')
}
const porch=()=>'<div class="porch"><img src="porch.png" alt="夜色下坐在门廊的小女孩和两只猫咪"><button aria-label="摸摸左边的猫" data-isle="petcat:0"></button><button aria-label="摸摸右边的猫" data-isle="petcat:1"></button><div class="tiny" aria-live="polite"></div></div>';
const roomsRoute={memory:'museum',good:'proud',letter:'child',goal:'future',diary:'night',cats:'cats'};
const returnTo=(k,g)=>k==='memory'?'room:'+g:k==='goal'?'track:'+g:roomsRoute[k];
function records(k,g){
 return entries(k,g).map(r=>'<section class="irec"><small>'+r.date+(k==='goal'?(r.done?' · 已抵达':' · 途中'):'')+'</small>'+words(r.text[0])+(r.text[1]?'<div class="step">下一步 · '+esc(r.text[1])+'</div>':'')+line(k==='goal'?btn('done:'+r.id,r.done?'再出发':'点亮这段航程'):'',btn('edit:'+r.id,'修改','plain'),btn('remove:'+r.id,'删除','plain'))+'</section>').join('')
}
function museum(){
 view('幸福博物馆',porch()+hint('今天想把哪一刻放进来？可以只写一句。')+stack(...rooms.map((t,i)=>tile('room:'+i,t+'<small>'+entries('memory',i).length+' 件</small>')))+line(btn('lucky','随手翻一件'),btn('cats','和小猫玩')))
}
function room(i){view(rooms[i],words(examples[i])+line(prime('new:memory:'+i,'收藏这一刻'),i===2?btn('cats','去猫咪花园'):'')+records('memory',i),'museum')}
function lucky(){
 let memories=entries('memory');
 if(!memories.length){warn('还没有藏品。挑一个房间，记下第一件吧。');return}
 const r=memories[Math.floor(Math.random()*memories.length)];
 view(rooms[r.group],'<div class="inote"><small>'+r.date+'</small>'+words(r.text[0])+'</div>'+line(btn('room:'+r.group,'进展厅'),memories.length>1?prime('lucky','再翻一件'):''),'museum')
}
const nick=i=>entries('cats')[0]?.text[i]||['金色小猫','奶油小猫'][i];
function cats(){
 view('猫咪花园',porch()+'<div id="catbar">'+[0,1].map(i=>btn('selectcat:'+i,esc(nick(i)),i===cat?'ia':'')).join('')+'</div><div id="catwords" class="inote" role="status">'+esc(nick(cat))+'正等你陪它玩。</div>'+line(btn('petcat:'+cat,'摸摸头'),btn('feed:'+cat,'喂点零食'),btn('toy:'+cat,'逗猫棒'))+line(btn('names','给它们取名','plain'),btn('room:2','猫咪纪念册','plain')),'museum')
}
let pat=0;
function pet(i,what){
 const sayings={petcat:['把小脑袋靠了过来。','舒服得眯起了眼睛。','翻了个身，把小爪子搭在你手上。'],feed:['舔舔胡须，开心地打了个滚。','把最后一粒零食叼到垫子上。'],toy:['悄悄压低身子，扑到了羽毛！','蹦了起来，又假装什么都没发生。']};
 cat=i;let t=sayings[what];let s=nick(i)+t[pat++%t.length];
 if($('#catbar')){cats();$('#catwords').textContent=s}else if($('.porch'))warn(s);
 const tip=$('.porch .tiny');if(tip){tip.style.left=i?'78%':'60%';tip.textContent=what==='feed'?'好香！':what==='toy'?'喵！':'♥';tip.animate?.([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-32px)'}],{duration:1250,fill:'forwards'})}
}
function child(){
 view('童年小屋',porch()+'<div id="little">'+words('如果小时候的你刚被拿来和别人比较，她最想听你说什么？')+'</div>'+line(btn('cuddle','抱抱她'),prime('new:letter:0','给她写封信'))+records('letter',0))
}
const reassurances=['你不用赢过谁。今天我来接你回家。','你已经很努力了。现在想跟小猫玩一会儿吗？','就算今天答错了题，回家也有你最喜欢的那个位置。','我听见你说委屈了。我愿意听你慢慢说完。'];
let cuddle=0;
const cards=[
 ['你有把难题拆小的耐心','发现学生会混淆字母加法和乘法，你把它们放进同一组练习，让区别看得见。'],
 ['你的眼睛很会找细节','你能指出一张产品图里支点、粗细和透视哪里不对，也愿意舍掉一张容易让人误会的图。'],
 ['你会替读者多想一步','你特意给学生留出答题空间，让老师在每道题后面就能看到解析。'],
 ['你能把复杂的事说清楚','运费、税费、已付金额和差额，你会分别核对，再用简短的英文解释给客户。'],
 ['你会给想法找一个出口','从“我想有个能开解自己的地方”，到眼前这座小岛，你在一点点说清楚自己需要什么。'],
 ['你在学着看见自己','你留意到，羡慕别人的时候容易忽略自己的生活。能把这点说出来，就是很细致的观察。'],
 ['你能独立安排工作和课堂','从下班到备课，你在两种很不一样的工作中切换。今天如果累了，这份辛苦值得被看见。']
];
function proud(){
 let pool=[...cards,...entries('good').map(r=>['我亲手记下的 · '+r.date,r.text[0]]),...entries('diary').filter(r=>r.text[1]).map(r=>['那晚我肯定了自己 · '+r.date,r.text[1]]),...entries('goal').filter(r=>r.done).map(r=>['我完成的航程 · '+routes[r.group][0],r.text[0]])];
 try{let skill=JSON.parse(localStorage.getItem('moonyuan.skillnotes.v1')||'[]');if(Array.isArray(skill))for(let x of skill)if(x&&typeof x.s==='string'&&typeof x.msg==='string')pool.push(['我练过的技能 · '+x.s,x.msg])}catch{}
 let n=Math.floor(Math.random()*pool.length);if(n===lastCard)n=(n+1)%pool.length;lastCard=n;
 view('夸夸树','<div class="proof"><i>'+icon('star')+'</i><h3>'+esc(pool[n][0])+'</h3>'+words(pool[n][1])+'</div>'+line(btn('proud','再摘一颗星'),prime('new:good:0','夸自己一句'))+hint('树上也会长出技能树的经历、完成的航程和日记里对自己的肯定。')+records('good',0))
}
function future(){
 const lit=entries('goal').filter(r=>r.done);
 view('未来航线','<p>哪一件事，让你有一点期待？</p><div class="coast">'+routes.map(([n],i)=>{
 let a=entries('goal',i),d=a.filter(r=>r.done).length;
 return tile('track:'+i,'<i class="'+(d?'goldstar':'empty')+'">'+icon('star')+'</i>'+n+'<small>'+(a.length?(d?'已完成 '+d+' / '+a.length:'途中 '+a.length):'选个愿望')+'</small>')
 }).join('')+'</div>'+hint(lit.length?'已经完成 '+lit.length+' 段航程。休息几天，星星也不会熄灭。':'没有截止日期。愿望可以改，也可以慢慢靠近。'))
}
function track(i){view(routes[i][0],hint('可以从这里试试')+words(routes[i][1])+line(prime('new:goal:'+i,'写下我的愿望'))+records('goal',i),'future')}
function night(){
 const diaries=entries('diary'),dots=diaries.filter(r=>r.date.startsWith(month)),cur=diaries.find(r=>r.date===today());
 let [y,m]=month.split('-').map(Number),days=new Date(y,m,0).getDate(),first=(new Date(y,m-1,1).getDay()+6)%7;
 let cells='<div class="calendar">'+['一','二','三','四','五','六','日'].map(d=>'<small>'+d+'</small>').join('')+'<div style="display:none"></div>';
 for(let i=0;i<first;i++)cells+='<span></span>';
 for(let i=1;i<=days;i++){
 const date=month+'-'+pad(i),has=dots.find(r=>r.date===date);
 cells+='<button aria-label="'+date+(has?' 已记录':'')+'" '+(date>today()?'disabled':'')+' data-isle="day:'+date+'" class="'+(has?'glint ':'')+(date===today()?'now':'')+'">'+(has?'<i>'+icon('star')+'</i>':'')+i+'</button>'
 }
 view('晚安日记','<div class="starmonth">'+btn('month:-1','上月')+'<strong>'+y+' 年 '+m+' 月</strong>'+(month<today().slice(0,7)?btn('month:1','下月'):'<span>本月</span>')+'</div>'+cells+'</div>'+hint('一颗星记一天。点亮过的日期可以重读，空白的日子也可以补记。')+line(prime('day:'+today(),cur?'重读今天':'写下今天'),btn('diaries','所有日记 · '+diaries.length)),'map','quiet')
}
function day(d){
 const items=entries('diary').filter(r=>r.date===d);month=d.slice(0,7);
 if(!items.length){editor('diary',0,null,d);return}
 view(d,items.map(r=>'<section class="irec">'+r.text.map((t,i)=>t?'<h3>'+questions[i]+'</h3>'+words(t):'').join('')+line(btn('edit:'+r.id,'修改'),btn('remove:'+r.id,'删除'))+'</section>').join(''),'night')
}
function diaries(){let a=entries('diary');view('所有日记',a.length?stack(...[...new Set(a.map(r=>r.date))].map(d=>tile('day:'+d,d+'　'+esc(a.find(r=>r.date===d).text.find(Boolean).slice(0,15))))):words('还没有日记。只写一句也很好。'),'night')}
const labels={memory:'记下一刻',good:'今天我想夸自己',letter:'给小时候的我',goal:'下一段航程',diary:'晚安日记',cats:'给它们取名'};
function editor(k,g,old=null,d=today()){
 const back=returnTo(k,g),v=old?.text||[];
 let fields=k==='diary'?questions.map((t,i)=>field(t,['一件很小的事也算。','今天我做到了……','哪怕是一顿早餐。'][i],v[i],800)).join(''):
 k==='goal'?field('我的愿望',routes[g][0]+' · 写下想做的一件事',v[0],180)+field('下一步（可选）','一个十分钟也能试试的小动作',v[1],250):
 k==='cats'?['左边的金色小猫','右边的奶油小猫'].map((t,i)=>'<label>'+t+'<input type="text" value="'+esc(v[i])+'" maxlength="14" autocomplete="off" placeholder="'+nick(i).replace(/[&<>"']/g,'')+'"></label>').join(''):
 field(k==='memory'?rooms[g]:k==='letter'?'亲爱的小朋友，':'今天的我，值得被夸一夸',k==='memory'?examples[g]:k==='letter'?'那时候，你一定很想有人告诉你……':'比如，今天我为自己拒绝了一件不想做的事。',v[0]);
 view(labels[k],'<form id="iform">'+(k==='cats'?'':k==='diary'?hint((old?.date||d)+'　·　任选一句就能亮起一颗星。'):'<label>日期<input type="date" min="1900-01-01" max="'+today()+'" required value="'+(old?.date||d)+'"></label>')+fields+hint('只保存在本机当前浏览器。共用设备时，请留意隐私。')+line(btn(back,'取消'),'<button type="submit" class="ia">'+(k==='diary'?'保存星星':'保存')+'</button>')+'</form>',back);
 const form=$('#iform');form.onsubmit=e=>{
 e.preventDefault();const a=[...form.querySelectorAll('textarea,input[type=text]')].map(x=>x.value.trim()),date=form.querySelector('input[type=date]')?.value||old?.date||d;
 if(!a.some(Boolean)||k==='goal'&&!a[0]){warn(k==='goal'?'写下一个想做的愿望吧。':'请先写下一点内容。');return}
 if(!save(make(k,g,a,date,old)))return;
 if(k==='diary'){month=date.slice(0,7);night();warn('这一天，有一颗星星了。')}else{go(back);warn('在这台设备上收好了。')}
 }
}
function remove(id){
 const r=one(id);if(!r)return;
 view('要删除这条记录吗？',hint('删除后无法从当前浏览器找回。')+line(btn(returnTo(r.kind,r.group),'保留'),prime('erase:'+id,'确认删除')),returnTo(r.kind,r.group))
}
function archive(){
 view('小岛备份',words('小岛里有 '+rows.filter(r=>r.kind!=='cats').length+' 条记录。')+hint('保存位置是当前浏览器的网站数据。没有密码保护，共用设备的人可能看到。清理浏览器数据前，记得导出。')+hint('备份包含小岛记录和猫咪昵称，请把文件保存在自己的设备上。技能树请在「成长足迹」里另行备份。')+line(rows.length?prime('backup','导出备份'):'',btn('restore','导入备份'))+'<input type="file" id="idata" accept=".json,application/json" hidden><div id="confirmImport"></div>');
 $('#idata').onchange=async e=>{
 const f=e.target.files[0],target=$('#confirmImport');e.target.value='';if(!f)return;
 target.replaceChildren();
 try{
 if(f.size>12000000)throw Error();const a=JSON.parse(await f.text());if(a.type!=='moon-island-v1')throw Error();verify(a.rows);
 const add=a.rows.filter(x=>!one(x.id)&&(x.kind!=='cats'||!entries('cats').length)).map(({id,kind,group,date,done,text})=>({id,kind,group,date,done,text}));
 if(!add.length){warn('没有新记录，原有内容已保留。');return}
 target.innerHTML=hint('将新增 '+add.length+' 条记录。相同编号的记录保留本机版本。')+'<button class="ia" type="button">确认合并</button>';
 target.querySelector('button').onclick=()=>{if(write([...rows,...add])){archive();warn('已合并备份。')}}
 }catch{warn('无法读取，请选择小岛导出的 JSON 备份。')}
 }
}
function backup(){
 const a=document.createElement('a');a.download='月亮邮局_小岛备份_'+today()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({type:'moon-island-v1',rows})],{type:'application/json'}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function go(q){
 const [cmd,p,v]=q.split(':'),i=Number(p);
 const pick={map:island,calm,museum,stage,proud,night,child,future,cats,lucky,diaries,archive,backup,
 season:()=>{season=(season+1)%5;island();warn(weatherWords[season])},
 reflect:()=>reflect(i),unfold:()=>unfold(i),finish:()=>finish(i),rest:()=>rest(i),
 surf:async()=>{await sound();const el=panel.querySelector('[data-isle="surf"]');if(el)el.textContent=ocean?'关掉海浪声':'听听海浪声'},
 act:()=>act(i,v),room:()=>room(i),track:()=>track(i),
 petcat:()=>pet(i,'petcat'),feed:()=>pet(i,'feed'),toy:()=>pet(i,'toy'),selectcat:()=>{cat=i;cats()},
 cuddle:()=>{$('#little').innerHTML='<div class="inote">'+words(reassurances[cuddle++%reassurances.length])+'</div>';$('.porch').classList.add('embrace')},
 names:()=>editor('cats',0,entries('cats')[0]),
 day:()=>day(p),month:()=>{let [y,m]=month.split('-').map(Number);month=stampDay(new Date(y,m-1+i,1)).slice(0,7);night()},
 new:()=>editor(p,Number(v)),edit:()=>{const r=one(p);if(r)editor(r.kind,r.group,r)},
 done:()=>{const r=one(p);if(r&&save({...r,done:!r.done})){track(r.group);warn(r.done?'下一段路，慢慢来。':'海面上又亮起一盏灯。')}},
 remove:()=>remove(p),erase:()=>{const r=one(p);if(r&&write(rows.filter(x=>x.id!==p)))go(returnTo(r.kind,r.group))},
 restore:()=>$('#idata').click()
 };if(Object.prototype.hasOwnProperty.call(pick,cmd))pick[cmd]()
}
panel.addEventListener('click',e=>{
 const b=e.target.closest('[data-isle]');if(!b)return;go(b.dataset.isle)
});

function dirty(){
 const f=$('#iform');return f&&Array.from(f.querySelectorAll('textarea,input')).some(t=>t.value!==t.defaultValue)
}
function testLeave(){return !dirty()||window.confirm('还没有保存，要放弃刚写的内容吗？')}
panel.addEventListener('click',e=>{
 if(!dirty())return;let b=e.target.closest('[data-isle],[data-do=close]');
 if((b||e.target===panel)&&!testLeave()){e.preventDefault();e.stopImmediatePropagation()}
},true);
panel.addEventListener('cancel',e=>{if(!testLeave())e.preventDefault()});
commands.island=island;
function direct(){
 const h=location.hash.substring(1);
 if(!panel.open&&(h==='island'||places.some(p=>p[1]===h))){read();if(h==='island')island();else go(h)}
}
direct();window.addEventListener('hashchange',direct)
})();
