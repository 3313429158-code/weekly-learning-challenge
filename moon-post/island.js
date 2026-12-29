(()=>{
'use strict';
// Each destination is anchored just under its illustration on the square map.
// Hit areas extend up over the artwork, even with place names turned off.
const places=[
 ['情绪灯塔','calm',27,28,25,22,'想被安慰'],
 ['幸福博物馆','museum',66.3,28,23,19,'看看我拥有的'],
 ['看海','rest:0',87.5,15.2,18,17,'和邮差一起听海浪'],
 ['内心剧场','stage',16.8,51.5,25,19],
 ['夸夸树','proud',48.4,58.1,24,27],
 ['晚安日记','night',82,52,26,20],
 ['童年小屋','child',25.8,75.3,20,19],
 ['未来航线','future',71.5,75,20,19,'往前走一步'],
 ['猫咪花园','cats',48.5,94,20,21,'去摸摸猫']
];
let showNames=true,lastPlace;
function placeLink([name,route,x,y,width,height,detail]){
 return '<button type="button" aria-label="'+name+'" title="'+(detail||name)+'" style="left:'+x+'%;top:'+y+'%;width:'+width+'%;height:'+height+'%" data-isle="'+route+'"><span>'+name+'</span></button>'
}
function toggleLabels(){
 showNames=!showNames;
 const toggle=$('[data-isle="labels"]');
 $('.is-map').classList.toggle('bare',!showNames);
 toggle.textContent=showNames?'隐藏地名':'显示地名'
}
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
 read();scenery();
 const names=['冬雪','春花','夏萤','秋叶','晴夜'];
 const sky=season===4?'':Array.from({length:7},(_,i)=>'<b style="left:'+(6+i*23%88)+'%;top:'+(7+i*43%86)+'%;animation-delay:-'+i*1.37+'s"></b>').join('');
 openView('<div class="is-top">'+title('心灵小岛')+btn('labels',showNames?'隐藏地名':'显示地名','plain')+'</div>'+
 '<div role="group" aria-label="小岛地图" class="is-map landscape'+season+(showNames?'':' bare')+'"><div aria-hidden="true" class="weather">'+sky+'</div>'+places.map(placeLink).join('')+'</div>'+
 '<div class="is-short">'+btn('weekly','<i>'+icon('mail')+'</i>七日回信')+btn('season',names[season]+' · 换景')+btn('archive','备份')+'</div>'+
 (blocked?hint('当前浏览器无法读取记录，暂时无法保存。'):''),'isle atlas')
}
const weatherWords=['下雪了','花瓣飘来了','萤火虫出来了','落叶飘过海面','今晚很晴朗'];
const care=[
 ['我又在和别人比了','你看见别人拥有一样你也很想要的东西。心里酸一下，很能理解。','我羡慕的是哪一个具体的瞬间？','比如她有一整个不用赶路的周末。','我也能给自己留一点什么？','比如周六留一个小时，不安排任务。','你可以为自己争取想要的生活。允许这份羡慕提醒你，你也有愿望。'],
 ['觉得自己哪儿都不够好','今天是不是有一件事不顺，心里那句“我什么都做不好”就冒出来了？我们把范围缩小一点。','具体是哪一步没做好？','只写这一次发生的事。','如果是好朋友遇到它，你会怎么说？','把这句话也留给自己。','还有很多次你做到了。想看看吗？去花树下，那里留着一些具体的事。'],
 ['很怕别人不喜欢我','你珍惜这段关系，所以会留意一个表情、一句话。我们可以暂时允许自己不知道对方怎么想。','我亲眼看见、亲耳听见了什么？','比如，对方只回了一个“好”。','除了我担心的解释，还有别的可能吗？','也可以只写“我还不知道”。','如果这件事很重要，找一个双方方便的时候，问清楚那句话的意思。'],
 ['在意伴侣的态度','想被在乎，想得到回应，都可以说出口。现在先听一听你自己的声音。','刚才的哪件事让我有点难过？','比如，说好的电话没有打来。','我真正想要的是什么？','比如，临时有事能提前告诉我。','可以试着说“今晚没等到电话，我有点失落。如果下次计划有变，你能提前跟我说一声吗？”换成你自己的话就好。'],
 ['一直后悔刚才说的话','那段对话已经重播了好几次吧。我们只回看一次，看看有没有一件事需要照顾。','我担心造成了什么影响？','说错了事实，还是仅仅有点尴尬？','有必要补充一句吗？','如果需要，就把那一句写下来。','如果确实有误会，可以澄清一次。如果只是说得不够漂亮，那就允许这次聊天有一点笨拙。'],
 ['想到未来就很慌','心里同时挂着好几件大事的时候，先挑最占地方的那一件。','眼下最担心的一件事是什么？','先写一句就好。','这周我能试的最小一步是什么？','可以小到只约一个想事情的时间。','要把这一步留下来的话，可以去「未来航线」。也可以先在这里歇一歇。'],
 ['明明很幸福，为什么还会难过？','想起那些爱你的人，你觉得心里暖了一点。可今天受的委屈也还在。两种感受可以同时是真的，你不必再因为难过而责怪自己。','今天，哪一刻我最希望有人懂我？','比如，忙了一整天，还有人问我怎么没做得更好。','如果先不急着让自己开心，我想要什么？','想被听一听、抱一下，或者安安静静休息。','你可以对信任的人说：“今天有件事让我挺难受的，能听我说一会儿吗？先不用帮我想办法。” 如果现在不想开口，也可以在这儿坐坐。']
];
function calm(){
 view('情绪灯塔','<p>现在，哪一句最像你的心情？</p>'+stack(tile('reflect:6',care[6][0]),tile('rest:0','我什么也不想做，陪我看看海'),tile('rest:1','有点想哭，先别跟我讲道理'),...care.slice(0,6).map((a,i)=>tile('reflect:'+i,a[0])))+hint('也可以找一个你信得过的人，说一句“今天我想有人陪一会儿”。'))
}
function reflect(i){
 let [n,t]=care[i];
 view(n,words(t)+(i===0?stack(...mirrors.map((x,j)=>tile('mirror:'+j,x[0]))):'')+'<div id="unfold">'+line(prime('unfold:'+i,'陪我理一理'),btn('rest:0','安静待一会儿'))+'</div>','calm')
}
const mirrors=[
 ['我总在比较长相','她的照片很好看。你可以真心觉得她漂亮，也可以到这里就停下，把手机收好，不必马上打开自己的相册找缺点。','今天你最想留住哪个瞬间的自己？比如笑得眼睛弯起来，或者认真讲一件喜欢的事。','child','去抱抱小时候的我'],
 ['别人好像比我走得快','你可能拿一个人的收入、另一个人的学历、还有第三个人的生活，跟一个忙了一整天的自己比。先把这场比赛暂停一下。','如果今天没人知道你的进度，你还愿意为哪件事腾出半小时？','weekly','读一读这七天'],
 ['我羡慕别人被爱的方式','某个举动让你心里一动，也许你也很想有人提前为你安排一次约会，或主动问问你今天累不累。','把那一幕换成一句具体的愿望。“这周末，我想让你挑一家店，咱们一起去吃饭，好吗？”','reflect:3','想想我需要什么']
];
function mirror(i){
 const [n,a,b,where,label]=mirrors[i];
 view(n,words(a)+'<div class="inote">'+words(b)+'</div>'+line(prime(where,label),btn('rest:0','休息一会儿')),'reflect:0')
}
const field=(lab,hold,value='',limit=2000)=>'<label>'+esc(lab)+'<textarea autocomplete="off" spellcheck="false" maxlength="'+limit+'" placeholder="'+esc(hold)+'">'+esc(value)+'</textarea></label>';
function unfold(i,keyboard){
 let [, ,a,b,c,d]=care[i];$('#unfold').innerHTML=field(a,b,'',400)+field(c,d,'',400)+hint('不用填完。这里的字只留在这一页，离开就清空。')+line(prime('finish:'+i,'想到这里就好'),btn('rest:0','先歇歇'));$('#unfold').scrollIntoView({block:'nearest'});
 if(keyboard)$('#unfold textarea').focus()
}
function finish(i,keyboard){
 const list=[['museum','看看我拥有的'],['proud','去夸夸树下'],['stage','换一种想法'],['stage','去内心剧场'],['rest:0','陪我看海'],['future','去未来航线'],['rest:0','先陪我坐一会儿']];
 let vals=[...content.querySelectorAll('textarea')].map(e=>e.value.trim());
 $('#unfold').innerHTML=(vals[1]?'<div class="inote">'+words(vals[1])+'</div>':'')+words(care[i][6])+line(prime(...list[i]),btn('map','到这里就好'))
 if(keyboard){
  const result=$('#unfold');
  result.tabIndex=-1;
  result.focus()
 }
}
function rest(n){
 view(n?'想哭也可以':'陪你坐一会儿','<div class="sea"><img src="shore-night.webp" alt="猫咪邮差陪你看夜色里的海湾"></div>'+words(n?'不用急着解释。这里可以安静一会儿。':'月亮还在。暂时没有要完成的事。')+line(btn('surf',ocean?'关掉海浪声':'听听海浪声'),btn('cats','去摸摸猫')),'calm','quiet')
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
const porch=(hug=false)=>'<div class="porch"><img src="porch-night.webp" alt="夜色下坐在门廊的小女孩和两只猫咪"><button aria-label="摸摸左边的猫" data-isle="petcat:0"></button><button aria-label="摸摸右边的猫" data-isle="petcat:1"></button>'+(hug?'<button class="kid" aria-label="抱抱小女孩" data-isle="cuddle"></button>':'')+'<div class="tiny" aria-hidden="true"></div></div>';
const roomsRoute={memory:'museum',good:'proud',letter:'child',goal:'future',diary:'night',cats:'cats'};
const returnTo=(k,g)=>k==='memory'?'room:'+g:k==='goal'?'track:'+g:roomsRoute[k];
function records(k,g){
 return entries(k,g).map(r=>'<section class="irec"><small>'+r.date+(k==='goal'?(r.done?' · 已抵达':' · 途中'):'')+'</small>'+words(r.text[0])+(r.text[1]?'<div class="step">下一步 · '+esc(r.text[1])+'</div>':'')+line(k==='goal'?btn('done:'+r.id,r.done?'再出发':'点亮这段航程'):'',btn('edit:'+r.id,'修改','plain'),btn('remove:'+r.id,'删除','plain'))+'</section>').join('')
}
function museum(){
 view('幸福博物馆',porch()+hint('今天想把哪一刻放进来？可以只写一句。')+stack(...rooms.map((t,i)=>tile('room:'+i,t+'<small>'+entries('memory',i).length+' 件</small>')))+line(btn('lucky','随手翻一件'),btn('cats','和小猫玩')))
}
function room(i){view(rooms[i],words(examples[i])+line(prime('new:memory:'+i,'收藏这一刻'),i===2?btn('cats','去猫咪花园'):'')+records('memory',i),'museum')}
let lastLucky='';
function lucky(){
 let memories=entries('memory');
 if(!memories.length){warn('还没有藏品。挑一个房间，记下第一件吧。');return}
 const pick=memories.length>1?memories.filter(r=>r.id!==lastLucky):memories;
 const r=pick[Math.floor(Math.random()*pick.length)];lastLucky=r.id;
 view(rooms[r.group],'<div class="inote"><small>'+r.date+'</small>'+words(r.text[0])+'</div>'+line(btn('room:'+r.group,'进展厅'),memories.length>1?prime('lucky','再翻一件'):''),'museum')
}
const nick=i=>entries('cats')[0]?.text[i]||['金色小猫','奶油小猫'][i];
function cats(){
 view('猫咪花园',porch()+'<div id="catbar">'+[0,1].map(i=>btn('selectcat:'+i,esc(nick(i)),i===cat?'ia':'')).join('')+'</div><div id="catwords" class="inote" role="status"></div>'+line(btn('petcat:'+cat,'摸摸头'),btn('feed:'+cat,'喂点零食'),btn('toy:'+cat,'逗猫棒'))+line(btn('names','给它们取名','plain'),btn('room:2','猫咪纪念册','plain')),'museum');
 selectCat(cat)
}
// Update in place so the active control and the live status survive each interaction.
function selectCat(i,message){
 cat=i;
 document.querySelectorAll('#catbar button').forEach((b,n)=>{
  b.classList.toggle('ia',i===n);
  b.setAttribute('aria-pressed',String(i===n))
 });
 document.querySelectorAll('#catwords + .ir button').forEach(b=>{
  b.dataset.isle=b.dataset.isle.split(':')[0]+':'+i
 });
 $('#catwords').textContent=message||nick(cat)+'正等你陪它玩。'
}
let pat=0;
function pet(i,what){
 const sayings={petcat:['把小脑袋靠了过来。','舒服得眯起了眼睛。','翻了个身，把小爪子搭在你手上。'],feed:['舔舔胡须，开心地打了个滚。','把最后一粒零食叼到垫子上。'],toy:['悄悄压低身子，扑到了羽毛！','蹦了起来，又假装什么都没发生。']};
 cat=i;let t=sayings[what];let s=nick(i)+t[pat++%t.length];
 if($('#catbar'))selectCat(i,s);else if($('.porch'))warn(s);
 const tip=$('.porch .tiny');if(tip&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){tip.style.left=i?'78%':'60%';tip.textContent=what==='feed'?'好香！':what==='toy'?'喵！':'♥';tip.animate?.([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-32px)'}],{duration:1250,fill:'forwards'})}
}
function child(){
 view('童年小屋',porch(true)+'<div id="little" role="status">'+words('如果小时候的你刚被拿来和别人比较，她最想听你说什么？')+'</div>'+line(btn('cuddle','抱抱她'),prime('new:letter:0','给她写封信'))+records('letter',0))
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
 if(month>today().slice(0,7))month=today().slice(0,7);
 const diaries=entries('diary'),dots=diaries.filter(r=>r.date.startsWith(month)),cur=diaries.find(r=>r.date===today());
 let [y,m]=month.split('-').map(Number),days=new Date(y,m,0).getDate(),first=(new Date(y,m-1,1).getDay()+6)%7;
 let cells='<div class="calendar">'+['一','二','三','四','五','六','日'].map(d=>'<small>'+d+'</small>').join('')+'<div style="display:none"></div>';
 for(let i=0;i<first;i++)cells+='<span></span>';
 for(let i=1;i<=days;i++){
 const date=month+'-'+pad(i),has=dots.find(r=>r.date===date);
 const label=y+' 年 '+m+' 月 '+i+' 日'+(has?'，已记录':'');
 cells+='<button aria-label="'+label+'" '+(date===today()?'aria-current="date" ':'')+(date>today()?'disabled':'')+' data-isle="day:'+date+'" class="'+(has?'glint ':'')+(date===today()?'now':'')+'">'+(has?'<i>'+icon('star')+'</i>':'')+i+'</button>'
 }
 view('晚安日记','<div class="starmonth">'+(month>'1900-01'?btn('month:-1','上月'):'<span>一月</span>')+'<strong>'+y+' 年 '+m+' 月</strong>'+(month<today().slice(0,7)?btn('month:1','下月'):'<span>本月</span>')+'</div>'+cells+'</div>'+hint('一颗星记一天。点亮过的日期可以重读，空白的日子也可以补记。')+line(prime('day:'+today(),cur?'重读今天':'写下今天'),btn('diaries','全部 · '+diaries.length),btn('weekly','七日回信')),'map','quiet')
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
 const form=$('#iform');
 if(k==='diary'||k==='letter'){
 const key=draftKey(k,g,old,d);
 const values=[...form.querySelectorAll('textarea')];
 const date=form.querySelector('input[type=date]');
 const tip=document.createElement('div');tip.className='draftline';
 form.insertBefore(tip,form.firstChild);
 try{
 const previous=JSON.parse(sessionStorage.getItem(key)||'null');
 if(previous&&Array.isArray(previous.text)&&previous.text.length===values.length&&previous.text.every(t=>typeof t==='string'&&t.length<=2000)){
 form.dataset.draft=key;
 // Keep the stored draft intact until the writer decides what to do with it.
 const controls=[...values,form.querySelector('[type=submit]')];
 if(date)controls.push(date);
 controls.forEach(el=>el.disabled=true);
 tip.innerHTML='上次还有一份草稿。恢复后可以接着写。<button type="button" class="plain">恢复草稿</button><button type="button" class="plain">丢弃草稿</button>';
 const choices=tip.querySelectorAll('button');
 function resume(message){
  controls.forEach(el=>el.disabled=false);
  tip.textContent=message;
  values[0].focus()
 }
 choices[0].onclick=()=>{
  values.forEach((v,i)=>v.value=previous.text[i]);
  if(date&&goodDate(previous.date))date.value=previous.date;
  form.dataset.backed='1';
  resume('草稿已恢复，写好后记得保存。')
 };
 choices[1].onclick=()=>{
  if(!window.confirm('丢弃这份草稿后就找不回来了。确定丢弃吗？'))return;
  if(clearDraft())resume('草稿已丢弃。');
  else warn('暂时无法清除草稿，请先恢复并保存。')
 }
 }
 }catch{}
 form.addEventListener('input',()=>{
 const text=values.map(x=>x.value);
 if(!dirty()){
  delete form.dataset.backed;
  tip.textContent=clearDraft()?'':'旧草稿还在，重新打开时请留意。';
  return
 }
 delete form.dataset.backed;
 try{
  sessionStorage.setItem(key,JSON.stringify({text,date:date?.value||d}));
  form.dataset.draft=key;
  form.dataset.backed='1';
  tip.textContent='草稿已暂存，刷新后可以恢复。关闭标签页前，请记得保存。'
 }catch{tip.textContent='浏览器无法暂存草稿，请及时保存。'}
 })
 }
 form.onsubmit=e=>{
 e.preventDefault();const a=[...form.querySelectorAll('textarea,input[type=text]')].map(x=>x.value.trim()),date=form.querySelector('input[type=date]')?.value||old?.date||d;
 if(!a.some(Boolean)||k==='goal'&&!a[0]){warn(k==='goal'?'写下一个想做的愿望吧。':'请先写下一点内容。');return}
 if(!save(make(k,g,a,date,old)))return;
 const cleared=clearDraft();
 if(k==='diary'){month=date.slice(0,7);night()}else go(back);
 warn(!cleared?'记录已保存，但浏览器未能清除旧草稿。':k==='diary'?'这一天，有一颗星星了。':'在这台设备上收好了。')
 }
}
function remove(id){
 const r=one(id);if(!r)return;
 view('要删除这条记录吗？',hint('删除后无法从当前浏览器找回。')+line(btn(returnTo(r.kind,r.group),'保留'),prime('erase:'+id,'确认删除')),returnTo(r.kind,r.group))
}
const pk={rows:keyI,notes:'moonyuan.skillnotes.v1',letters:'moonyuan.collections.v1',marks:'moonyuan.bookmarks.v1',scenery:'moonyuan.scenery.v1'};
function scenery(){
 try{const s=localStorage.getItem(pk.scenery);if(s!=null&&/^[0-4]$/.test(s))season=Number(s)}catch{}
}
function setScenery(){
 season=(season+1)%5;let ok=true;
 try{localStorage.setItem(pk.scenery,String(season))}catch{ok=false}
 island();warn(weatherWords[season]+(ok?'':' · 本次有效'))
}
function weekly(){
 read();
 const now=new Date(),start=new Date(now);start.setDate(start.getDate()-6);
 const first=stampDay(start),last=stampDay(now),recent=date=>date>=first&&date<=last;
 const choices=[[],[],[]];
 const put=(which,day,label,txt)=>{if(txt?.trim()&&recent(day))choices[which].push({day,label,txt})};
 for(const r of rows){
 if(r.kind==='memory')put(0,r.date,rooms[r.group],r.text[0]);
 if(r.kind==='diary'){
 put(0,r.date,'晚安日记',r.text[0]);put(1,r.date,'晚安日记',r.text[1]);put(2,r.date,'晚安日记',r.text[2])
 }
 if(r.kind==='good')put(1,r.date,'夸夸树',r.text[0]);
 if(r.kind==='goal')put(r.done?1:2,r.date,r.done?'已经完成':'未来航线',r.text[0])
 }
 try{
 const skills=JSON.parse(localStorage.getItem(pk.notes)||'[]');
 for(let n of skills)if(n&&typeof n.s==='string'&&typeof n.msg==='string'&&typeof n.d==='string')put(1,n.d,n.s,n.msg)
 }catch{}
 const blocks=[
 ['你想留住的一个瞬间','有些当时只觉得平常的事，隔几天读起来，还能让人笑一下。'],
 ['你曾经这样肯定自己','怕自己做得不够好时，也听听那天的你怎么说。她也很了解你。'],
 ['有一件事，你曾经很期待','如果还喜欢它，就给它留点时间。如果已经改了主意，下一页可以写新的愿望。']
 ];
 const available=choices.map(a=>a.sort((x,y)=>y.day.localeCompare(x.day)));
 let count=available.reduce((a,b)=>a+b.length,0);
 let body='<div class="weekly-banner"><span>'+first.slice(5).replace('-',' 月 ')+' 日 — '+last.slice(5).replace('-',' 月 ')+' 日</span><b>致这七天的你</b></div>';
 if(!count){
 body+=words('媛媛，最近七天还没有可以寄回来的片段。没写下来的好日子，也一样算数。')+words('如果只想留下一句，今天有没有哪怕几分钟，你觉得做自己挺自在的？')+line(prime('day:'+last,'写下一句'),btn('rest:0','今天只想看海'))
 }else{
 body+=words('媛媛，我替你翻了翻这七天写下的话。挑几句，寄回给今天的你。');
 let idx=0;
 for(const a of available){
 const i=idx++;if(!a.length)continue;
 const show=r=>'<div class="echo">'+words(r.txt)+'<small>'+esc(r.day.slice(5))+' · '+esc(r.label)+'</small></div>';
 body+='<section class="weekpiece"><h3>'+blocks[i][0]+'</h3>'+show(a[0])+words(blocks[i][1])+(a.length>1?'<details><summary>再翻 '+(a.length-1)+' 个片段</summary>'+a.slice(1).map(show).join('')+'</details>':'')+'</section>'
 }
 body+='<p class="is-sign">你的猫咪邮差　喵桑</p>'+line(prime('day:'+last,'看看今天'),btn('museum','再去博物馆'))
 }
 view('七日回信',body+hint('按最近七天的日记、藏品、夸夸树、愿望和技能记录在本机整理。漂流瓶、灯塔和童年书信不会出现在这里。'),'map','weekly')
}
const goodDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&stampDay(new Date(d+'T12:00:00'))===d;
function cleanPack(pack){
 if(!pack||typeof pack!=='object')throw Error();
 if(pack.type==='moon-island-v1')pack={type:'moon-full-v1',rows:pack.rows,notes:[],letters:[],marks:[],scenery:null};
 if(pack.type==='moon-post-growth-v1')pack={type:'moon-full-v1',notes:pack.notes,rows:[],letters:[],marks:[],scenery:null};
 if(pack.type!=='moon-full-v1')throw Error();
 verify(pack.rows);
 const skills=pack.notes;
 if(!Array.isArray(skills)||!skills.every(n=>n&&typeof n.id==='string'&&/^[a-z0-9]{5,50}$/.test(n.id)&&Number.isInteger(n.b)&&n.b>=0&&n.b<5&&typeof n.s==='string'&&n.s.trim()&&n.s.length<=30&&typeof n.msg==='string'&&n.msg.trim()&&n.msg.length<=500&&goodDate(n.d)&&n.d<=today())||new Set(skills.map(n=>n.id)).size!==skills.length)throw Error();
 if(!Array.isArray(pack.letters)||!pack.letters.every(n=>Number.isInteger(n)&&n>=0&&n<letters.length)||!Array.isArray(pack.marks)||!pack.marks.every(n=>moonPages.some(a=>a[0]===n)))throw Error();
 if(pack.scenery!==null&&(!Number.isInteger(pack.scenery)||pack.scenery<0||pack.scenery>4))throw Error();
 return {type:'moon-full-v1',rows:pack.rows.map(({id,kind,group,date,done,text})=>({id,kind,group,date,done,text})),notes:skills.map(({id,d,b,s,msg})=>({id,d,b,s,msg})),letters:[...new Set(pack.letters)],marks:[...new Set(pack.marks)],scenery:pack.scenery}
}
const keys=Object.keys(pk);
const rawPack=()=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(pk[k])]));
function parsePack(raw){
 return cleanPack({type:'moon-full-v1',...Object.fromEntries(keys.map(k=>[k,JSON.parse(raw[k]??(k==='scenery'?'null':'[]'))]))})
}
function merged(local,other){
 const combined={type:'moon-full-v1',scenery:local.scenery??other.scenery};
 for(let k of ['rows','notes']){
 const ids=new Set(local[k].map(r=>r.id));let cats=local.rows.some(r=>r.kind==='cats');
 combined[k]=[...local[k],...other[k].filter(r=>{
 if(ids.has(r.id))return false;
 if(r.kind==='cats'){if(cats)return false;cats=true}
 return true
 })]
 }
 combined.notes.sort((a,b)=>b.d.localeCompare(a.d));
 for(let k of ['letters','marks'])combined[k]=[...new Set([...local[k],...other[k]])];
 return combined
}
function applyMerge(before,pack){
 const changed=[];
 try{
 if(JSON.stringify(rawPack())!==JSON.stringify(before))throw Error();
 for(const k of keys){
 const value=pack[k]===null?null:JSON.stringify(pack[k]);
 if(value!==before[k]&&value!==null&&!(before[k]===null&&value==='[]')){
 if(localStorage.getItem(pk[k])!==before[k])throw Error();
 localStorage.setItem(pk[k],value);changed.push([k,value])
 }
 }
 }catch{
 // Roll back only writes still owned by this import, never a newer edit from another tab.
 for(const [k,value] of changed.reverse()){
  try{
   if(localStorage.getItem(pk[k])!==value)continue;
   if(before[k]===null)localStorage.removeItem(pk[k]);else localStorage.setItem(pk[k],before[k])
  }catch{}
 }
 return false
 }
 favorites=pack.letters.slice();temporary=false;read();scenery();return true
}
function archive(){
 let pack;
 try{pack=parsePack(rawPack())}catch{view('邮局备份',words('暂时无法读取全部本机记录，未改动现有数据。请检查浏览器是否允许储存，并在原来的浏览器打开。'));return}
 view('邮局备份','<dl class="post-totals">'+['小岛记录（含昵称）','成长足迹','收藏的信','月光书签'].map((t,i)=>'<div><dt>'+t+'</dt><dd>'+pack[keys[i]].length+'</dd></div>').join('')+'</dl>'+
 hint('换设备前，先把草稿保存为正式记录，再导出备份。备份包含上面四类已保存的内容和小岛景色，不含未保存的草稿、临时收藏和漂流瓶。')+
 line(prime('backup','导出完整备份'),btn('restore','导入备份'))+
 '<input type="file" id="idata" accept=".json,application/json" hidden><div id="confirmImport"></div>'+
 hint('在新设备上打开小岛的「备份」，选择「导入备份」。也支持旧版小岛和技能树备份。相同编号、猫咪昵称和景色选择优先保留本机版本。')+
 hint('备份是可直接阅读的文件，包含日记和信件，请自己保管。记录只在当前浏览器保存，没有密码保护。'))
 $('#idata').onchange=async e=>{
 const f=e.target.files[0],target=$('#confirmImport');e.target.value='';if(!f)return;
 target.replaceChildren();
 try{
 if(f.size>16000000)throw Error();
 const raw=await f.text();
 if(!panel.open||!target.isConnected)return;
 const incoming=cleanPack(JSON.parse(raw)),before=rawPack(),local=parsePack(before),next=merged(local,incoming);
 const diff=keys.slice(0,4).map(k=>next[k].length-local[k].length);
 if(!diff.some(Boolean)&&next.scenery===local.scenery){warn('没有新的内容，本机记录已保留。');return}
 target.innerHTML='<div class="inote">'+words('将新增 '+diff[0]+' 条小岛记录、'+diff[1]+' 条成长足迹、'+diff[2]+' 封收藏来信及 '+diff[3]+' 枚书签。'+(next.scenery!==local.scenery?'还会恢复换景偏好。':''))+'<button type="button" class="ia">确认合并</button></div>';
 target.querySelector('button').onclick=()=>{
 if(!applyMerge(before,next)){warn('合并未完成，请检查存储空间或其他页面的修改。');return}
 archive();warn('已经合并，可以回小岛看看了。')
 }
 }catch{warn('无法读取，请选择月亮邮局导出的 JSON 备份。')}
 }
}
function backup(){
 try{
 const data=parsePack(rawPack()),a=document.createElement('a');
 a.download='月亮邮局_完整备份_'+today()+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }catch{warn('无法导出，请在原浏览器中检查记录和下载权限。')}
}
function go(q,keyboard=false){
 const [cmd,p,v]=q.split(':'),i=Number(p);
 const pick={map:island,calm,museum,stage,proud,night,child,future,cats,lucky,diaries,archive,backup,
 season:setScenery,weekly,labels:toggleLabels,
 mirror:()=>mirror(i),reflect:()=>reflect(i),unfold:()=>unfold(i,keyboard),finish:()=>finish(i,keyboard),rest:()=>rest(i),
 surf:async()=>{await sound();const el=panel.querySelector('[data-isle="surf"]');if(el)el.textContent=ocean?'关掉海浪声':'听听海浪声'},
 act:()=>act(i,v),room:()=>room(i),track:()=>track(i),
 petcat:()=>pet(i,'petcat'),feed:()=>pet(i,'feed'),toy:()=>pet(i,'toy'),selectcat:()=>selectCat(i),
 cuddle:()=>{$('#little').innerHTML='<div class="inote">'+words(reassurances[cuddle++%reassurances.length])+'</div>';$('.porch').classList.add('embrace')},
 names:()=>editor('cats',0,entries('cats')[0]),
 day:()=>day(p),month:()=>{let [y,m]=month.split('-').map(Number);month=stampDay(new Date(y,m-1+i,1)).slice(0,7);night();
  const nav=panel.querySelector('.starmonth [data-isle="month:'+i+'"]')||$('.starmonth button');
  nav.setAttribute('aria-label',nav.textContent+'，当前为'+$('.starmonth strong').textContent);
  nav.focus({preventScroll:true})},
 new:()=>editor(p,Number(v)),edit:()=>{const r=one(p);if(r)editor(r.kind,r.group,r)},
 done:()=>{const r=one(p);if(r&&save({...r,done:!r.done})){track(r.group);warn(r.done?'下一段路，慢慢来。':'海面上又亮起一盏灯。')}},
 remove:()=>remove(p),erase:()=>{const r=one(p);if(r&&write(rows.filter(x=>x.id!==p))){try{sessionStorage.removeItem(draftKey(r.kind,r.group,r,r.date))}catch{}go(returnTo(r.kind,r.group))}},
 restore:()=>$('#idata').click()
 };if(Object.prototype.hasOwnProperty.call(pick,cmd))pick[cmd]()
}
panel.addEventListener('click',e=>{
 const b=e.target.closest('[data-isle]');if(!b)return;
 if(b.closest('.is-map,.is-short'))lastPlace=b.dataset.isle;
 go(b.dataset.isle,e.detail===0);
 if(b.dataset.isle==='map'&&lastPlace){
  const anchor=Array.from(panel.querySelectorAll('[data-isle]')).find(el=>el.dataset.isle===lastPlace);
  anchor?.focus();
 }
});

function draftKey(k,g,old,d){return 'moonyuan.draft.'+k+'.'+(old?.id||(k==='diary'?d:'new'))}
function clearDraft(){
 const id=$('#iform')?.dataset?.draft;
 if(id)try{sessionStorage.removeItem(id);delete $('#iform').dataset.draft}catch{return false}
 return true
}
function dirty(){
 const f=$('#iform')||$('#growthForm');
 return f&&Array.from(f.querySelectorAll('textarea,input,select')).some(t=>
  !t.disabled&&t.value!==(t.dataset.initial??t.defaultValue))
}
function testLeave(){
 if(!dirty())return true;
 if(!window.confirm('还没有保存，要放弃刚写的内容吗？'))return false;
 if(!clearDraft())window.alert('浏览器未能清除旧草稿。重新打开时请留意。');
 return true
}
panel.addEventListener('click',e=>{
 if(!dirty())return;let b=e.target.closest('[data-isle],[data-growth],[data-do=close]');
 if(b&&!testLeave()){e.preventDefault();e.stopImmediatePropagation()}
 if(e.target===panel){e.stopImmediatePropagation()}
},true);
panel.addEventListener('cancel',e=>{if(!testLeave())e.preventDefault()});
window.addEventListener('beforeunload',e=>{if(dirty()&&!$('#iform')?.dataset?.backed){e.preventDefault();e.returnValue=''}});
commands.island=island;
function direct(){
 const h=location.hash.substring(1);
 if(!panel.open&&(h==='island'||['weekly','archive','cats','gentle'].includes(h)||places.some(p=>p[1]===h))){read();if(h==='island')island();else if(h==='gentle')reflect(6);else go(h)}
}
direct();window.addEventListener('hashchange',direct)
})();
