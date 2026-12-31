'use strict'
const lands='风车原野 湖畔学院 云端工坊 花桥电车站 雪山温泉 白钟广场 红帆集市 樱花剧场 山顶议事厅 星镜花园 水渠长街 白石讲堂 麦穗山谷 珊瑚灯塔 橘瓦小镇 星环天文台 暮光城堡 千帆商港 浮空水晶岛 常青书院 森林瀑布 蜂蜜小屋 初雪山庄 蒸汽峡谷 灯火邮局 云上金殿 琉璃雪岛'.split(' ').map((n,i)=>[n,'leaf petal mist leaf snow leaf mist petal leaf petal mist leaf leaf mist petal star leaf mist star leaf mist leaf snow mist petal star snow'.split(' ')[i]])
let ambientSource
function stopBreeze(){if(ambientSource){try{ambientSource.stop()}catch{}ambientSource=null}}
function seaToggle(){
  state.ambience=!state.ambience
  if(state.ambience&&!state.sound)toggleSound()
  save();applyWorld();showAmbient()
}
function showAmbient(){
  let b=world.querySelector('.ambient12')
  if(b){b.setAttribute('aria-pressed',String(!!state.ambience&&state.sound));b.title=state.ambience?'关闭环境声':'打开环境声'}
}
function applyWorld(){
  stopBreeze()
  if(!state.ambience||!state.sound||document.hidden||box.open)return
  const a=soundReady();if(!a?.createBuffer)return
  try{
    const t=activeTheme(),shore=[2,4,6,10,13,17,20].includes(t),len=8,d=a.createBuffer(1,len*a.sampleRate,a.sampleRate),samples=d.getChannelData(0)
    let last=0
    for(let i=0;i<samples.length;i++){
      const phase=2*Math.PI*i/samples.length
      last=.978*last+.022*(Math.random()*2-1)
      samples[i]=last*(.26+.13*Math.sin((shore?2:1)*phase)+.065*Math.sin(phase*3))
    }
    const f=a.createBiquadFilter(),out=a.createGain()
    f.type='lowpass';f.frequency.value=(shore?1650:420)+(t%5)*115
    out.gain.value=isDusk() ? .38 : .55
    const src=a.createBufferSource();src.buffer=d;src.loop=true;src.connect(f);f.connect(out);out.connect(fxOut);src.start();ambientSource=src
  }catch{stopBreeze()}
}
document.addEventListener('visibilitychange',applyWorld)
function worldLayers(){
  const i=activeTheme(),[title,type]=lands[i]
  const bg=i?`<span class="vista12" style="background-image:url(lands${Math.floor(i/9)}.webp);background-position:${[.65,50,99.35][i%3]}% ${[.65,50,99.35][Math.floor(i%9/3)]}%"></span>`:''
  return bg+`<span class="weather12 ${type}" aria-hidden="true">${Array.from({length:16},(_,j)=>`<i style="left:${(j*43+i*3)%98}%;animation-delay:-${(j*7.95)%13}s;animation-duration:${8+(j*17)%7}s;top:${type==='star'?j*19%53:-2}%"></i>`).join('')}</span>`
}
function ambienceButton(){return `<button class="panel sky-switch ambient12" title="环境声" aria-label="地图环境声" aria-pressed="${!!state.ambience&&state.sound}" onclick="seaToggle()"><svg viewBox="0 0 24 24" width="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M3 8h8a3 3 0 1 0-3-3M3 12h15a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3"/></svg></button>`}
function activeIPA(w){return state.accent?usIPA[w.id]:w.ipa}
function accentButton(){return `<button class="textbtn accent12" title="切换音标和朗读口音" onclick="toggleAccent()">${state.accent?'美音':'英音'} ⇄</button>`}
function toggleAccent(){
  stopVoice();state.accent=1-state.accent;save()
  if(box.querySelector('.recall-sheet'))renderCard()
  else{const b=box.querySelector('.accent12');if(b)b.outerHTML=accentButton();const ipa=box.querySelector('.ipa-switch');if(ipa)ipa.outerHTML=ipaSwitch();listWords(bookPage)}
}
const notes12={
 habitat:['habit- 居住 · inhabit / inhabitant','home','无直接反义，比较 habitat loss','Roads can split a habitat in two.','Is this its natural habitat?','We source paper that protects forest habitats.'],
 conserve:['con- 共同 + serv- 保持 · conservation','preserve','waste','Rainwater tanks help conserve water.','Let’s conserve our energy.','Switch off idle machines to conserve power.'],
 sustainable:['sustain + -able · sustainability','viable','unsustainable','Growth must be sustainable in the long term.','Is that pace sustainable?','Can you suggest more sustainable packaging?'],
 beneficial:['bene- 好 · benefit / beneficiary','helpful','harmful','Public parks are beneficial to health.','Would that be beneficial for you?','A longer trial may be beneficial to both sides.'],
 reliable:['rely + -able · reliability','dependable','unreliable','Estimates require reliable data.','Is this train reliable?','We need a reliable delivery date.'],
 negotiate:['negotiate → negotiation / negotiator','bargain','比较 accept without discussion','Small firms often negotiate as a group.','Can we negotiate the price?','Could we negotiate a shorter lead time?'],
 mitigate:['mitigate → mitigation / mitigating','alleviate','aggravate','Trees help mitigate the effects of heat.','How can we mitigate the risk?','We use foam inserts to mitigate shipping damage.'],
 ambiguous:['ambi- 两边 · ambiguity / ambiguously','unclear','unambiguous','Ambiguous questions can skew results.','That last line sounds ambiguous.','The return policy is ambiguous about postage.'],
 equitable:['equ- 平等 · equity / equitably','fair','inequitable','Funding should be equitable across districts.','Does that split seem equitable?','We proposed an equitable division of costs.'],
 irreversible:['ir- 不 + reversible · reverse / reversal','permanent','reversible','The loss of a species is irreversible.','Is the change irreversible?','Please confirm the artwork before irreversible engraving.'],
 resilient:['resilient → resilience / resiliently','adaptable','fragile','Diverse economies are often more resilient.','She’s much more resilient than I thought.','Local stock makes our supply chain more resilient.'],
 consolidate:['solid- 坚固 · consolidation','combine','split','Sleep helps consolidate new memories.','Can we consolidate these lists?','Can we consolidate the two orders into one shipment?'],
 viable:['vi- 生命 + -able · viability','workable','unviable','Rail is a viable alternative to flying.','Is that still viable?','Express delivery is viable for small parcels.'],
 implicitly:['implicit + -ly · imply / implication','indirectly','explicitly','The model implicitly assumes stable demand.','I trust her implicitly.','The quote implicitly assumes a full pallet.'],
 prevalent:['prevalent → prevalence','widespread','rare','This view is prevalent among younger voters.','Is it prevalent here?','This issue is more prevalent in older models.'],
 disparity:['dis- 不同 + par- 相等 · parity','gap','parity','The income disparity widened.','Why is there such a disparity?','Please explain the disparity between the two quotes.']
}
function deepNote(w,short=false){
 const a=notes12[w.en]
 return `${short?'':'<p class="phzh12">'+w.phrase+' · '+phraseCN[w.id]+'</p>'}${a?`<details class="insight12"><summary>词族与用法 · 写作 / 口语 / 商务</summary><p>${a[0]}</p><p>近义　${a[1]}　对照　${a[2]}</p>${a.slice(3).map((s,k)=>'<p><b>'+['写作','口语','商务'][k]+'</b>　'+s+'</p>').join('')}</details>`:''}`
}
draw()
if(!storage)msg(loadProblem||'进度暂时无法保存，请检查浏览器存储空间')
