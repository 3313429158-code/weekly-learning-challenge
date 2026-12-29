(()=>{
'use strict';
const groups=[
 ['教学设计',50,15,[
 ['找准卡点','你发现学生会把字母加法和乘法混在一起，就把两种写法放到同一组题里，专门练区别。'],
 ['拆解难题','遇到分数应用题，你先让学生找准单位“1”，再用线段图把数量关系画出来。'],
 ['设计闯关练习','你把单词复习做成配对、消消乐和双向翻译，还安排错题重练。'],
 ['验证复习效果','挑一道常错题，隔一周换个情境再考一次，记下学生能不能独立讲清楚。',true]]],
 ['电商运营',22,32,[
 ['规划商品规格','你会把相近的型号拆成规格，逐一对照图片、名称和价格，方便上架时直接使用。'],
 ['倒推折前价','打八折前，你会用目标成交价除以 0.8，再核对买家最后看到的价格。'],
 ['核算报价','你会把采购价、平台费用、运费和汇率一起考虑，再决定报价还有多少利润空间。'],
 ['复盘一次选品','给一款新品留一周时间，记录曝光、咨询和成交，再决定要不要做下一款。',true]]],
 ['视觉判断',78,32,[
 ['实物审图','你能看出支架悬空、环的粗细不对、透视不一致。发现图片会误导买家时，你决定撤掉它。'],
 ['建立视觉规范','你为不同店铺区分首图背景，还明确了字重、标尺线和标志的位置。'],
 ['判断版面好不好用','你要求学习资料留足答题区，把教师版解析紧跟在题目后面。你考虑到了做题和讲题时各自的需要。'],
 ['做一次试读','把同一页做成两个版式，找人试读，记下哪个地方最容易漏看，再改一遍。',true]]],
 ['AI 协作',19,54,[
 ['把想法变成网页','你把“想让背单词有意思一点”拆成题型、音效、计分和错题重练，再和 AI 一起做成能玩的网页。'],
 ['把经验写成模板','你把反复用到的主图和资料排版要求整理成可重复使用的规则，下一次就能接着做。'],
 ['检查交付结果','你会追问链接能不能直接打开、表格里能不能复制规格名。你把验收放在实际使用的那一步。'],
 ['串起一套流程','选一个商品，把素材、成本、作图和上架资料连起来跑通一次，记录哪一步还得手动做。',true]]],
 ['沟通表达',81,54,[
 ['讲清复杂费用','客户需要补运费时，你知道要分别说清已付运费、税费、差额和预计时效。'],
 ['按对象调整语气','给客户的英文要简短客气，给家长的反馈要自然具体，给同事的汇报则只留关键数据。'],
 ['给出具体反馈','你会指出学生在哪一步没想清楚就答了，也会指出一张图究竟是哪一处结构有问题。'],
 ['整理双语话术','选三个常见询盘，各写一版能直接发给客户的中英文回复，留好可以替换的信息。',true]]]
];
const key='moonyuan.skillnotes.v1';
let notes=[],branch=0,selected='',failed=false;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const valid=n=>n&&typeof n.id==='string'&&/^[a-z0-9]{5,50}$/.test(n.id)&&Number.isInteger(n.b)&&groups[n.b]&&typeof n.s==='string'&&n.s.trim()&&n.s.length<=30&&typeof n.msg==='string'&&n.msg.trim()&&n.msg.length<=500&&typeof n.d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(n.d)&&n.d>='1900-01-01'&&Number.isFinite(Date.parse(n.d))&&new Date(n.d+'T00:00:00Z').toISOString().slice(0,10)===n.d&&n.d<=today();
function readNotes(){
 const a=JSON.parse(localStorage.getItem(key)??'[]');
 if(!Array.isArray(a)||!a.every(valid)||new Set(a.map(n=>n.id)).size!==a.length)throw Error();
 return a
}
function loadNotes(){
 try{notes=readNotes();failed=false}
 catch{notes=[];failed=true}
}
function persist(a){
 try{
 if(failed)throw Error();
 const before=readNotes();
 if(JSON.stringify(before)!==JSON.stringify(notes)){warn('其他页面更新了记录。请先复制刚写的内容，再重新打开技能树。');return false}
 localStorage.setItem(key,JSON.stringify(a));notes=a;return true
 }catch{warn('浏览器无法保存。请先复制这段文字，以免丢失。');return false}
}
function entries(b){
 let m=new Map(groups[b][3].map(([s,desc,goal])=>[s,{s,desc,goal:!!goal,list:[]}]));
 for(let n of notes)if(n.b===b){
 if(!m.has(n.s))m.set(n.s,{s:n.s,desc:'',goal:false,list:[]});
 m.get(n.s).list.push(n)
 }
 return [...m.values()].map(x=>({...x,lit:!x.goal||x.list.length>0}))
}
const total=b=>entries(b).filter(x=>x.lit).length;
const totalAll=()=>groups.reduce((a,_,b)=>a+total(b),0);
const control=(cmd,t,style='')=>'<button type="button" class="'+style+'" data-growth="'+cmd+'">'+t+'</button>';
function overview(){
 const count=totalAll();
 openView('<div class="g-head"><div>'+title('我的技能树')+'<div id="summary">已点亮 '+count+' 项技能　·　新添 '+notes.length+' 条记录</div></div>'+control('history','成长足迹','g-link')+'</div>'+
 '<div class="g-layout"><div class="grove" aria-label="选择技能方向">'+groups.map(([name,x,y],i)=>'<button class="crown" style="left:'+x+'%;top:'+y+'%;--my:'+((y-1.65)*1.26)+'%" data-growth="branch:'+i+'" aria-pressed="'+(i===branch)+'">'+name+'<span>'+total(i)+' 项点亮</span></button>').join('')+'</div>'+
 '<div class="leaves" aria-live="polite"></div></div>'+(failed?'<div class="store-warning">此浏览器无法读取原有记录，暂时只能查看初始技能。</div>':''),'growth wide');
 renderBranch()
}
function renderBranch(){
 const data=entries(branch);
 $('.leaves').innerHTML='<div class="branch-head"><h3>'+groups[branch][0]+'</h3>'+control('add','＋ 记一笔','record')+'</div><div class="leaf-list">'+data.map((item,i)=>{
 let open=selected?item.s===selected:i===0;
 return '<details '+(open?'open':'')+' class="'+(item.lit?'lit':'unlit')+'"><summary><i>'+icon('star')+'</i><span>'+esc(item.s)+'</span><small>'+(item.list.length?item.list.length+' 条记录':item.lit?'已点亮':'待点亮')+'</small></summary>'+
 (item.desc&&(!item.goal||!item.lit)?'<p>'+item.desc+'</p>':'')+
 (item.list.length?'<div class="excerpt"><small>最近一次 · '+item.list[0].d+'</small><p>'+esc(item.list[0].msg)+'</p></div>':'')+
 control('note:'+i,item.lit?'给这项技能记一笔':'我做到了，点亮它','g-link')+'</details>'
 }).join('')+'</div><div class="g-caption">点树冠换方向，点星星看自己做过的事。</div>';
 $('.leaves').scrollTop=0
}
function editor(index=-1,old=null){
 let b=old?.b??branch,s=old?.s??entries(b)[index]?.s;
 openView(title(old?'修改这次记录':'今天，我又做到了')+
 '<form id="growthForm"><div class="field-pair"><label>方向<select id="area">'+groups.map(([name],i)=>'<option value="'+i+'" '+(i===b?'selected':'')+'>'+name+'</option>').join('')+'</select></label><label>日期<input type="date" required id="when" min="1900-01-01" max="'+today()+'" value="'+(old?.d??today())+'"></label></div>'+
 '<label>技能<select id="chooseSkill"></select></label><label id="newLabel" hidden>新技能名称<input id="newName" placeholder="比如，剪辑短视频" maxlength="30"></label>'+
 '<label>这次做了什么？<textarea id="moment" required maxlength="500" placeholder="哪怕只是一件小事，也可以记在这里。">'+esc(old?.msg??'')+'</textarea></label>'+
 '<div class="hint">记录只保存在当前设备的这个浏览器里。换设备前，可以在「成长足迹」里导出备份。</div>'+
 actions(control(old?'history':'back','取消'),'<button class="main" type="submit">保存记录</button>')+'</form>','growth');
 const choices=$('#chooseSkill'),area=$('#area'),name=$('#newName'),desc=$('#moment');
 function custom(){
 const flag=!choices.value;$('#newLabel').hidden=!flag;name.required=flag;name.disabled=!flag
 }
 function setOptions(v){
 choices.innerHTML=entries(+area.value).map(x=>'<option value="'+esc(x.s)+'">'+esc(x.s)+(x.lit?'':' · 待点亮')+'</option>').join('')+'<option value="">＋ 添加新技能</option>';
 if(v!=null)choices.value=v;custom()
 }
 setOptions(s);
 for(const select of [area,choices])select.dataset.initial=select.value;
 area.onchange=()=>setOptions();choices.onchange=custom;
 $('#growthForm').onsubmit=e=>{
 e.preventDefault();let a=+area.value,skill=(choices.value||name.value).trim(),msg=desc.value.trim();
 if(!skill||!msg){warn('写下技能和一件具体的小事吧。');return}
 const row={id:old?.id||Date.now().toString(36)+Math.random().toString(36).slice(2,9),b:a,s:skill,msg,d:$('#when').value};
 if(!valid(row)){warn('请检查日期和内容。');return}
 const newStar=!entries(a).some(x=>x.s===skill&&x.lit);
 if(!persist([row,...notes.filter(n=>n.id!==row.id)].sort((a,b)=>b.d.localeCompare(a.d))))return;
 branch=a;selected=skill;overview();
 let leaf=$('.leaves details[open]');if(leaf)leaf.scrollIntoView({block:'nearest'});
 warn(newStar?'点亮啦！现在有 '+totalAll()+' 项技能。':'记下来了，又多了一件你做到的事。')
 }
}
function history(){
 openView(title('成长足迹')+'<div class="hint">起点有 15 项技能。每次记录都会留在这里，同一项技能可以反复积累。</div>'+
 actions(control('back','回到技能树'),control('add','＋ 记一笔','main'))+
 '<div class="log">'+(notes.length?notes.map(n=>'<section><small>'+n.d+'　·　'+groups[n.b][0]+'</small><h3>'+esc(n.s)+'</h3><p>'+esc(n.msg)+'</p>'+control('edit:'+n.id,'修改','g-link')+control('ask:'+n.id,'删除','g-link')+'</section>').join(''):'<p>下一次做成一件小事，来这里记下第一笔吧。</p>')+'</div>'+
 '<div class="hint">记录保存在这个浏览器里，清除网站数据会丢失。备份包含你写的内容，请自己保管。</div>'+
 actions(notes.length?control('export','导出备份'):'',control('import','导入备份'))+'<input hidden type="file" accept=".json,application/json" id="recover">','growth');
 $('#recover').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 try{
 if(f.size>10000000)throw Error();
 const raw=await f.text();
 if(!panel.open||!e.target.isConnected)return;
 const data=JSON.parse(raw);
 if(data.type!=='moon-post-growth-v1'||!Array.isArray(data.notes)||!data.notes.every(valid))throw Error();
 let ids=new Set(notes.map(n=>n.id)),extra=[];
 for(const {id,d,b,s,msg} of data.notes){if(!ids.has(id)){extra.push({id,d,b,s,msg});ids.add(id)}}
 if(!extra.length){warn('这些记录都已经在足迹里了。');return}
 if(persist([...notes,...extra].sort((a,b)=>b.d.localeCompare(a.d)))){history();warn('已合并 '+extra.length+' 条记录。')}
 }catch{warn('文件格式不匹配，请选择技能树导出的备份。')}
 }
}
function backup(){
 let current;
 try{current=readNotes()}catch{warn('暂时读不到成长记录，未导出备份。');return}
 if(JSON.stringify(current)!==JSON.stringify(notes)){
  notes=current;history();warn('成长足迹有更新，请核对后再导出。');return
 }
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({type:'moon-post-growth-v1',notes},null,2)],{type:'application/json'}));
 a.download='月亮邮局_成长足迹_'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
commands.growth=()=>{loadNotes();selected='';overview()};
panel.addEventListener('click',e=>{
 const t=e.target.closest('[data-growth]');if(!t)return;
 const [action,v]=t.dataset.growth.split(':'),n=notes.find(x=>x.id===v);
 if(action==='branch'){
 branch=+v;selected='';panel.querySelectorAll('.crown').forEach(el=>el.setAttribute('aria-pressed',String(el===t)));renderBranch()
 }else if(action==='history')history();
 else if(action==='back')overview();
 else if(action==='add')editor();
 else if(action==='note')editor(+v);
 else if(action==='edit'&&n)editor(-1,n);
 else if(action==='ask'&&n)openView(title('删除这次记录？')+'<p>'+esc(n.s)+' · '+n.d+'</p><p class="hint">如果这是新技能的最后一条记录，对应的星星也会一起移除。最初的 15 项技能会保留。</p>'+actions(control('history','保留'),control('delete:'+n.id,'确认删除','main')),'growth');
 else if(action==='delete'&&n){if(persist(notes.filter(x=>x.id!==v))){selected='';history()}}
 else if(action==='export')backup();
 else if(action==='import')$('#recover').click()
})
})();
if(location.hash==='#skills')commands.growth();
window.addEventListener('hashchange',()=>{if(location.hash==='#skills'&&!panel.open)commands.growth()});
