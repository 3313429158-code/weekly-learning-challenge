'use strict'
const scripts=`1|日常出行|How do you usually get to work or school?|你平时怎么去上班或上学？|commute · 通勤|avoid the rush hour · 避开高峰|I usually commute by bus. If I leave just ten minutes earlier, I can avoid the rush hour and get a seat by the window.|说出交通方式，再补一个选择它的理由。|0
1|独自旅行|Do you prefer travelling alone or with friends?|你喜欢独自旅行还是结伴出行？|plan an itinerary · 安排行程|at my own pace · 按自己的节奏|I prefer travelling alone. I can plan an itinerary that suits me and explore each place at my own pace. Last weekend I spent an entire afternoon in one museum.|说出偏好，举一次具体经历。|1
1|喜欢的食物|Do you like trying new dishes?|你喜欢尝试新菜吗？|seasonal ingredients · 时令食材|recommend a dish · 推荐一道菜|Yes, especially when I travel. I often ask the waiter to recommend a dish made with seasonal ingredients. That's how I discovered pumpkin soup last autumn.|给出回答，再说一次尝试新菜的经历。|3
1|晴天与雨天|What do you usually do on rainy days?|下雨天你一般做什么？|check the forecast · 看天气预报|stay indoors · 待在室内|I check the forecast before I make any plans. If it's going to rain all day, I stay indoors and make tea. I find the sound of rain quite relaxing.|回答做什么，再描述一下感受。|2
2|值得重游的地方|Describe a place you would like to visit again. Say where it is, what you did there and why you would go back.|描述一处想重游的地方。它在哪儿，你做过什么，为什么想再去？|a scenic trail · 风景优美的小径|reach the summit · 到达山顶|Last spring I visited a mountain near my hometown. A friend and I followed a scenic trail through a forest. We stopped for lunch beside a stream and watched tiny fish swimming around our feet. We didn't reach the summit because it started raining. I'd love to go back on a clear day and see the whole valley from the top.|先讲地点和经历，再用一个没完成的小心愿结尾。|4
2|一次计划变化|Describe a time when you had to change your plans. Say what changed, what you did and how you felt.|讲一次计划临时改变的经历，说明原因、做法和感受。|a flight delay · 航班延误|miss a connection · 误了转机|Last summer a flight delay nearly made me miss a connection. I was nervous because I had never changed a booking in English. I went to the airline desk and explained the situation. The assistant found a later flight and gave me a meal voucher. In the end, I was proud that I'd handled it on my own.|从原计划讲到意外、解决过程和感受变化。|1
2|学会一项技能|Describe a skill you learned recently. Explain how you learned it, what was difficult and how it has helped you.|描述最近学会的一项技能。你是怎么学的，难点在哪里，有什么帮助？|get feedback · 得到反馈|build confidence · 建立信心|I recently learned how to give short presentations in English. At first I read every word from a script and barely looked up. I started recording myself and asked a friend for feedback. She suggested using just three keywords on each slide. That small change helped me build confidence and speak more naturally.|用前后对比说明练习方法带来的改变。|7
2|难忘的庆典|Describe a festival you enjoyed. Say who you went with, what you saw and what made it memorable.|描述一次喜欢的节庆活动。和谁去了，看到什么，为什么难忘？|watch a parade · 看游行|a market stall · 集市摊位|I went to a lantern festival with my cousin last winter. We meant to watch a parade, but we got distracted by a little market stall. An elderly woman showed us how to make paper rabbits. Mine had one ear much longer than the other. I still keep it on my desk because it reminds me of how much we laughed that evening.|选一个有画面感的小细节，解释它为什么令人难忘。|9
3|旅游与环境|How can cities attract tourists while protecting the environment?|城市如何兼顾吸引游客与保护环境？|public transport · 公共交通|reduce emissions · 减少排放|Cities could include public transport in the price of a visitor pass. That would make it easier to explore without renting a car. It could also reduce emissions, particularly in busy historic areas where the streets are narrow.|提出一个措施，解释它怎样同时解决两个问题。|5
3|线上教育|Can online courses replace classroom teaching?|在线课程能取代课堂教学吗？|flexible schedule · 灵活的时间安排|immediate feedback · 即时反馈|Only in some cases. Online courses offer a flexible schedule, which helps people who work full time. But when students are learning a practical skill, immediate feedback from a teacher can make a real difference. I'd combine the two approaches.|说明适用范围，再举一个例外。|6
3|科技与工作|How might automation change the way people work?|自动化可能怎样改变人们的工作方式？|routine tasks · 日常重复工作|acquire new skills · 学习新技能|Automation can save time on routine tasks such as checking stock levels. That leaves more time to help customers. The challenge is that workers may need to acquire new skills, so employers should provide training during working hours.|说明收益、潜在困难和解决办法。|7
3|野生动物保护|Why should governments protect wildlife habitats?|政府为什么应该保护野生动物栖息地？|preserve biodiversity · 保护生物多样性|in the long run · 从长远看|Protecting habitats helps preserve biodiversity. Take wetlands, for example. They provide a home for birds and also absorb water during storms. In the long run, protecting them can benefit nearby communities as well as wildlife.|先给观点，再用一个例子展示两方面的好处。|8`.split('\n').map(line=>line.split('|'))
function talkLink(){
 return '<button class="micDoor" onclick="studio()">'+icon('radio',38)+'<span><b>小猫口语电台</b><small>雅思 Part 1–3 · 12 道情境题</small></span><i class="chev"></i></button>'
}
let studioSession=null,bandPart=1
function studio(p=bandPart){
 closeStudio();seq++;stopVoice();run=null;bandPart=p
 panel('小猫口语电台','radio',`<div class="stack"><div class="tabs band">${[1,2,3].map(i=>`<button class="${p===i?'on':''}" onclick="studio(${i})">Part ${i}</button>`).join('')}</div>
 <p class="muted">${['','日常问答 · 试着用两三句话回答。','话题陈述 · 可以先准备 1 分钟，再讲 1–2 分钟。','观点讨论 · 先给观点，再加理由和例子。'][p]} 以下为原创练习题。</p>
 ${scripts.map(([part,title,q],i)=>+part===p?`<button class="voiceRow" onclick="tune(${i})">${tripPic(+scripts[i][8])}<span><b>${title}${state.spoken?.[i]?' ✓':''}</b><small>${q.split('.')[0]}${p===2?'…':''}</small></span></button>`:'').join('')}
 ${btn('今日航线','voyage()')}</div>`,3)
}
function closeStudio(){
 const s=studioSession
 if(!s)return
 studioSession=null
 $('#myTake')?.pause()
 clearInterval(s.interval);clearInterval(s.prep)
 if(s.rec?.state==='recording')s.rec.stop()
 s.stream?.getTracks().forEach(t=>t.stop())
 if(s.url)URL.revokeObjectURL(s.url)
 duck(false)
}
function tune(i){
 closeStudio();seq++;stopVoice();run=null
 let [p,title,q,cn,a,b,example,tip,station]=scripts[i],s=studioSession={i,max:[0,35,120,60][p]}
 panel(title,'radio',`<div class="stack talkRoom">
 ${tripPic(+station,'stripPic',cat(56)+'<span class="onair">PART '+p+'</span>')}
 <div class="between"><b>听一听，再用自己的话回答</b><button class="textbtn" onclick="cast(2)">${icon('sound',20)} 听题</button></div>
 <h3 lang="en">${q}</h3><details><summary>中文提示和可用表达</summary><p>${cn}</p><p>${a}</p><p>${b}</p></details>
 <div class="recZone"><div class="between"><b id="recordState" role="status">最长 ${s.max} 秒</b>${+p===2?'<button class="textbtn" id="prep" onclick="prepareTalk()">准备 60 秒</button>':''}<span class="voiceBars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>
 <button class="btn green wide" id="rec" onclick="recordTalk()">录下我的回答</button>
 <div id="listenBack"></div><p class="muted">录音只在当前页面回放，离开本题即清除。也可以不录音，直接开口练习。</p></div>
 <details><summary>示范片段与自查</summary><p lang="en">${example}</p><div class="row"><button class="textbtn" onclick="cast(6)">${icon('sound',22)} 听示范</button><button class="textbtn" onclick="cast(6,true)">慢速</button></div><p>${tip}</p>
 ${['我回答了题目中的问题','我说出了具体细节','我尝试用了一个新表达'].map(k=>'<label><input type="checkbox"> '+k+'</label>').join('')}</details>
 <div class="row">${btn('换一题','studio()','soft flex')}${btn('练完打卡','stampTalk()','flex')}</div></div>`,3)
}
function cast(k,slow=false){
 let s=studioSession
 if(!s)return
 if(s.recording||s.pending)return msg('请先结束录音')
 $('#myTake')?.pause()
 sayText(scripts[s.i][k],slow)
}
function prepareTalk(){
 let s=studioSession
 if(!s||s.recording||s.pending)return
 clearInterval(s.prep);let end=Date.now()+60000
 $('#prep').textContent='重新计时';$('#recordState').textContent='准备 60 秒'
 s.prep=setInterval(()=>{
 if(studioSession!==s)return
 let t=Math.ceil((end-Date.now())/1000)
 $('#recordState').textContent=t>0?'准备 '+t+' 秒':'准备好了，试试开口吧'
 if(t<=0){clearInterval(s.prep);fx('key')}
 },250)
}
function finishTake(s){
 if(!s.recording)return
 s.recording=false;clearInterval(s.interval)
 if(s.rec?.state==='recording')s.rec.stop()
 s.stream?.getTracks().forEach(t=>t.stop())
 if(s===studioSession){
  $('#rec').disabled=true;$('#rec').classList.remove('hot');$('#recordState').textContent='正在整理录音…'
 }
 duck(false)
}
function micError(s){
 if(s!==studioSession)return
 clearInterval(s.interval);s.recording=false;s.pending=false
 s.stream?.getTracks().forEach(t=>t.stop())
 $('#recordState').textContent='录音不可用，可以直接跟读示范。'
 $('#rec').disabled=false;$('#rec').textContent='重试录音';$('#rec').classList.remove('hot');duck(false)
}
async function recordTalk(){
 let s=studioSession
 if(!s||s.pending)return
 if(s.recording)return finishTake(s)
 clearInterval(s.prep);stopVoice();$('#myTake')?.pause()
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return micError(s)
 s.pending=true;$('#rec').disabled=true;$('#recordState').textContent='等待麦克风权限…'
 try{
 let stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(s!==studioSession||document.hidden){
  stream.getTracks().forEach(t=>t.stop());return micError(s)
 }
 s.stream=stream
 let recorder=s.rec=new MediaRecorder(stream),parts=[]
 recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
 recorder.onerror=()=>micError(s)
 recorder.onstop=()=>{
  if(s!==studioSession)return
  clearInterval(s.interval);stream.getTracks().forEach(t=>t.stop());s.recording=false;duck(false)
  if(!parts.length)return micError(s)
  if(s.url)URL.revokeObjectURL(s.url)
  s.url=URL.createObjectURL(new Blob(parts,{type:recorder.mimeType||parts[0].type}))
  $('#listenBack').innerHTML='<audio controls playsinline id="myTake" aria-label="回听我的回答"></audio>'
  const track=$('#myTake');track.src=s.url;track.onplay=()=>{stopVoice();duck(true)};track.onpause=track.onended=()=>duck(false)
  $('#recordState').textContent='听听自己的回答';$('#rec').textContent='再录一次';$('#rec').disabled=false;$('#rec').classList.remove('hot')
 }
 duck(true);recorder.start();s.pending=false;s.recording=true
 let end=Date.now()+s.max*1000
 $('#rec').disabled=false;$('#rec').textContent='结束录音';$('#rec').classList.add('hot')
 function update(){
  if(s!==studioSession||!s.recording)return
  let t=Math.ceil((end-Date.now())/1000)
  $('#recordState').textContent='录音中 · 剩 '+Math.max(t,0)+' 秒'
  if(t<=0)finishTake(s)
 }
 s.interval=setInterval(update,250);update()
 }catch{micError(s)}
}
function stampTalk(){
 const s=studioSession
 if(!s)return
 if(s.recording||s.pending)return msg('请先结束录音')
 state.spoken??={};state.spoken[s.i]=day();state.days[day()]=true;save()
 studio();fx('key');msg('本题已练习，打卡成功')
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&studioSession){finishTake(studioSession);$('#myTake')?.pause()}
})
window.addEventListener?.('pagehide',()=>{if(studioSession)studio();shore?.pause()})
