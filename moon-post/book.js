(()=>{
'use strict';
const pages=moonPages, moods=moonMoods,storeKey='moonyuan.bookmarks.v1';
let stars=[],volatile=false,mode=-1,index=0;
const byID=id=>pages.findIndex(row=>row[0]===id);
function loadStars(){
 try{
 const saved=JSON.parse(localStorage.getItem(storeKey)??'[]');if(!Array.isArray(saved)||!saved.every(n=>byID(n)!==-1))throw Error();
 stars=Array.from(new Set(saved.filter(n=>byID(n)!==-1)));volatile=false
 }catch{volatile=true}
}
loadStars();
function daily(){
 const d=new Date(),n=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)-20816;
 const k=((n%pages.length)+pages.length)%pages.length;
 return (k*7+24)%pages.length
}
function markButton(){
 let saved=stars.includes(pages[index][0]);
 return '<button data-do="bookmark" class="mark '+(saved?'chosen':'')+'" aria-pressed="'+saved+'"><i>'+icon('heart')+'</i>'+(saved?'已收藏':'收藏')+'</button>'
}
const showStar=()=>{const e=$('[data-do="bookmark"]');if(e){e.outerHTML=markButton();$('[data-do="bookmark"]').focus({preventScroll:true})}};
function toggle(){
 // Apply the action shown on this page, even if another tab just saved the same bookmark.
 const id=pages[index][0],keep=!stars.includes(id);
 if(!volatile)loadStars();
 stars=keep?[id,...stars.filter(n=>n!==id)]:stars.filter(n=>n!==id);
 if(!volatile)try{localStorage.setItem(storeKey,JSON.stringify(stars))}catch{volatile=true}
 showStar();if(volatile)warn('当前浏览器限制存储，书签仅本次有效。')
}
function book(){
 if(!volatile)loadStars();
 const [id,bookName,sentence,note,english]=pages[index],category=Math.floor(index/6);
 const serial=mode<0?index+1:index%6+1;
 const moodButtons=moods.map((m,i)=>'<button data-do="shelf'+i+'" aria-pressed="'+(mode===i)+'">'+m+'</button>').join('');
 const intro='<div class="book-art">'+title('月光书签')+'<div>'+button('pageToday','今日一页',mode===-1&&index===daily()?'is-today':'','star')+button('pageAll','全部目录')+'</div></div>';
 const source='<a href="'+moonSources[id]+'" rel="noreferrer noopener" target="_blank" aria-label="查看出处 '+bookName+'">'+bookName+'</a>';
 const version=english?'<details class="original"><summary>英文原文节选</summary><div lang="en">'+english.split(' / ').join('<br>')+'</div></details>':'';
 const pageText='<section class="reading"><div class="pagenum"><span>'+moods[category]+(english?' · 本站译文':'')+'</span><span>'+(mode<0?'全册':'本组')+' '+serial+' / '+(mode<0?pages.length:6)+'</span></div>'+
 '<blockquote>'+sentence+'</blockquote><div class="book-source">'+source+'</div>'+version+
 '<div class="aside-note"><span><i>'+icon('mail')+'</i>喵桑写给你</span><p>'+note+'</p></div></section>';
 const footer='<div class="book-controls">'+markButton()+button('pageBack','上一页')+button('pageNext','下一页','next')+'</div>';
 openView(intro+'<div class="book-in"><div class="moods" role="group" aria-label="按心情阅读">'+moodButtons+'</div>'+pageText+footer+'</div>','book')
}
function show(i,newMode=-1){
 index=i;mode=newMode;book()
}
function listTable(saved){
 if(!volatile)loadStars();
 let rows=saved?stars.map(byID):pages.map((_,i)=>i);
 let items=rows.map(i=>{
 let [,name,line]=pages[i];return ((!saved&&i%6===0)?'<h3>'+moods[Math.floor(i/6)]+'</h3>':'')+
 '<button class="listed-page" data-do="pickpage'+i+'"><span>'+line+'</span><small>'+(stars.includes(pages[i][0])?'♥　':'')+name+'</small></button>'
 }).join('');
 openView(title(saved?'收藏的书签':'月光书签目录')+'<div class="listnav">'+button('pageCurrent','回到书页')+button(saved?'pageAll':'pageSaved',saved?'全部目录':'只看收藏 · '+stars.length)+button('pageToday','今日一页')+'</div>'+ (items?'<div class="catalogue" tabindex="0" role="region" aria-label="书签列表">'+items+'</div>':'<p>读到喜欢的句子时，点一下书页下方的爱心。</p>'),'booklist')
}
function flip(step){
 const start=mode<0?0:mode*6,len=mode<0?pages.length:6;
 index=start+(index-start+len+step)%len;book()
}
function libraryWithPages(){
 if(!volatile)loadStars();
 library();
 const header=content.querySelector('.hint');
 header.insertAdjacentHTML('afterend','<div class="saved-tabs">'+button('pageSaved','收藏的书签 · '+stars.length,'','heart')+button('readbook','月光书签')+'</div><h3 class="saved-title">收藏的信 · '+favorites.length+'</h3>');
 if(volatile)header.textContent=temporary?'这次对信件和书签收藏的更改只在当前页面有效。':'信件收藏保存在当前浏览器里。书签的更改只在当前页面有效。'
}
Object.assign(commands,{
 readbook:()=>show(daily()),
 library:libraryWithPages,
 pageNext:()=>flip(1),pageBack:()=>flip(-1),pageCurrent:book,
 pageToday:()=>show(daily()),pageAll:()=>listTable(false),pageSaved:()=>listTable(true),bookmark:toggle
});
moods.forEach((_,i)=>commands['shelf'+i]=()=>{if(mode===i)show(index);else show(i*6,i)});
pages.forEach((_,i)=>commands['pickpage'+i]=()=>show(i));
function link(){
 if(panel.open)return;
 if(location.hash==='#book')commands.readbook();
 if(location.hash==='#contents')commands.pageAll();
 if(location.hash==='#sail')show(byID(30));
 if(location.hash==='#compare')show(byID(26),0);
}
link();window.addEventListener('hashchange',link)
})();
