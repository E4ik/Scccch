const $ = s => document.querySelector(s);
const home=$('#home'), game=$('#game'), finish=$('#finish'), grid=$('#grid');
let size=5, max=25, next=1, start=0, tick=null, final=0;
const ranksKey = () => `schulte-ranks-${size}`;
function show(el){[home,game,finish].forEach(x=>x.classList.remove('active'));el.classList.add('active')}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function renderRanks(){
  const data=JSON.parse(localStorage.getItem(ranksKey())||'[]');
  $('#leaderboard').innerHTML=data.length?data.slice(0,10).map((r,i)=>`<div class="rank-row"><span><b class="badge">${badge(i)}</b> ${escapeHtml(r.name)}</span><span class="time">${r.time.toFixed(2)}s</span></div>`).join(''):'<div class="empty">尚未解鎖，第一名等你拿。</div>';
}
function badge(i){return ['🏆','🥈','🥉'][i]||`#${i+1}`}
function escapeHtml(s){return s.replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))}
function updateMode(){size=Number($('#sizeRange').value);max=size*size;$('#modeLabel').textContent=`${size} × ${size}`;$('#maxNumber').textContent=max;renderRanks()}
function startGame(){
  next=1; start=performance.now(); grid.style.gridTemplateColumns=`repeat(${size},1fr)`; grid.innerHTML='';
  shuffle([...Array(max)].map((_,i)=>i+1)).forEach(n=>{const d=document.createElement('button');d.className='cell';d.textContent=n;d.onclick=()=>tap(d,n);grid.appendChild(d)});
  $('#target').textContent=next; $('#progress').style.width='0%'; show(game); tick=setInterval(updateTimer,33); updateTimer();
}
function updateTimer(){ $('#timer').textContent=((performance.now()-start)/1000).toFixed(2)+'s' }
function tap(el,n){
  if(n!==next){el.classList.remove('wrong');void el.offsetWidth;el.classList.add('wrong');return}
  el.classList.add('hit'); next++; $('#progress').style.width=`${((next-1)/max)*100}%`;
  if(next>max){clearInterval(tick); final=(performance.now()-start)/1000; $('#finalTime').textContent=final.toFixed(2)+'s'; $('#rankText').textContent=`${size} × ${size} 完成，準備寫進你的傳說。`; show(finish)} else $('#target').textContent=next;
}
function saveRank(){
  const name=($('#playerName').value.trim()||'匿名高手').slice(0,14);
  const data=JSON.parse(localStorage.getItem(ranksKey())||'[]'); data.push({name,time:final,at:Date.now()}); data.sort((a,b)=>a.time-b.time); localStorage.setItem(ranksKey(),JSON.stringify(data.slice(0,20))); $('#playerName').value=''; renderRanks(); show(home);
}
$('#sizeRange').oninput=updateMode; $('#startBtn').onclick=startGame; $('#againBtn').onclick=startGame; $('#saveBtn').onclick=saveRank; $('#backBtn').onclick=()=>{clearInterval(tick);show(home)}; $('#endBtn').onclick=()=>{clearInterval(tick);show(home)}; updateMode();
