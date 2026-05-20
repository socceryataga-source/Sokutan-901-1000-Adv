(()=>{
  const data=Array.isArray(window.QUIZ_DATA)?window.QUIZ_DATA:[];
  const $=id=>document.getElementById(id);
  const appTitle=$('appTitle'),menuScreen=$('menuScreen'),quizScreen=$('quizScreen'),resultScreen=$('resultScreen'),startNo=$('startNo'),endNo=$('endNo'),rangeInfo=$('rangeInfo'),startBtn=$('startBtn'),backMenuBtn=$('backMenuBtn'),resultMenuBtn=$('resultMenuBtn'),retryBtn=$('retryBtn'),progressText=$('progressText'),progressFill=$('progressFill'),questionNumber=$('questionNumber'),jpText=$('jpText'),enText=$('enText'),choices=$('choices'),feedback=$('feedback'),nextBtn=$('nextBtn'),prevBtn=$('prevBtn'),scoreText=$('scoreText'),resultDetail=$('resultDetail');
  const ids=data.map(q=>q.id);
  const minId=ids.length?Math.min(...ids):1;
  const maxId=ids.length?Math.max(...ids):100;
  let quizItems=[],currentIndex=0,lastConfig={start:minId,end:maxId,mode:'ordered'},history=[];
  if(window.QUIZ_TITLE)appTitle.textContent=window.QUIZ_TITLE;

  function getMode(){const checked=document.querySelector('input[name="mode"]:checked');return checked?checked.value:'ordered'}
  function updateModeStyle(){document.querySelectorAll('.mode-option').forEach(label=>label.classList.remove('selected'));const checked=document.querySelector('input[name="mode"]:checked');if(checked)checked.closest('.mode-option').classList.add('selected')}
  function parseNumber(value,fallback){const normalized=String(value).replace(/[０-９]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-0xFEE0)).replace(/[^0-9]/g,'');const n=Number(normalized);return Number.isFinite(n)&&normalized!==''?n:fallback}
  function clampRange(commit=true){let s=parseNumber(startNo.value,minId),e=parseNumber(endNo.value,maxId);s=Math.max(minId,Math.min(maxId,Math.floor(s)));e=Math.max(minId,Math.min(maxId,Math.floor(e)));if(s>e)[s,e]=[e,s];const count=data.filter(q=>q.id>=s&&q.id<=e).length;rangeInfo.textContent=`${s}〜${e}の${count}問を出題します。`;if(commit){startNo.value=s;endNo.value=e}return{start:s,end:e,count}}
  function shuffle(array){const a=[...array];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function showScreen(screen){[menuScreen,quizScreen,resultScreen].forEach(el=>el.classList.add('hidden'));screen.classList.remove('hidden')}
  function startQuiz(config=null){const range=config||clampRange(true);const mode=config?config.mode:getMode();let items=data.filter(q=>q.id>=range.start&&q.id<=range.end).sort((a,b)=>a.id-b.id);if(mode==='random')items=shuffle(items);if(!items.length){rangeInfo.textContent='指定範囲に問題がありません。';return}lastConfig={start:range.start,end:range.end,mode};quizItems=items;currentIndex=0;history=quizItems.map(()=>({status:'unanswered',selected:null}));showScreen(quizScreen);renderQuestion()}
  function renderQuestion(){const q=quizItems[currentIndex];const total=quizItems.length;const state=history[currentIndex]||{status:'unanswered',selected:null};progressText.textContent=`${currentIndex+1} / ${total}`;progressFill.style.width=`${((currentIndex+1)/total)*100}%`;questionNumber.textContent=`No. ${q.id}`;jpText.innerHTML=q.jp;enText.textContent=q.en;prevBtn.disabled=currentIndex===0;feedback.className='feedback hidden';feedback.textContent='';nextBtn.classList.toggle('answered',state.status!=='unanswered');nextBtn.textContent=state.status==='unanswered'?(currentIndex+1===total?'結果を見る（未回答のまま終了）':'次へ（スキップ）'):(currentIndex+1===total?'結果を見る':'次へ');choices.innerHTML='';q.choices.forEach((choice,index)=>{const btn=document.createElement('button');btn.className='choice-btn';btn.type='button';btn.dataset.index=String(index);btn.innerHTML=`<span class="choice-mark">${['①','②','③','④'][index]}</span> ${escapeHTML(choice)}`;btn.addEventListener('click',()=>answerQuestion(index));choices.appendChild(btn)});applyStateToQuestion()}
  function applyStateToQuestion(){const q=quizItems[currentIndex];const state=history[currentIndex];const buttons=choices.querySelectorAll('.choice-btn');if(state.status==='unanswered')return;buttons.forEach((btn,idx)=>{btn.disabled=true;if(idx===q.answer)btn.classList.add('correct');if(state.status==='wrong'&&idx===state.selected)btn.classList.add('wrong');if(state.status==='correct'&&idx===state.selected)btn.classList.add('selected')});if(state.status==='correct'){feedback.className='feedback ok';feedback.textContent='正解です。'}else if(state.status==='wrong'){feedback.className='feedback ng';feedback.textContent=`不正解です。正解は ${['①','②','③','④'][q.answer]} ${q.choices[q.answer]} です。`}else if(state.status==='skipped'){feedback.className='feedback ng';feedback.textContent=`スキップしました。正解は ${['①','②','③','④'][q.answer]} ${q.choices[q.answer]} です。`}}
  function answerQuestion(selected){const state=history[currentIndex];if(state.status!=='unanswered')return;const q=quizItems[currentIndex];history[currentIndex]={status:selected===q.answer?'correct':'wrong',selected};renderQuestion()}
  function nextQuestion(){const state=history[currentIndex];if(state.status==='unanswered'){skipQuestion();return}moveForward()}
  function skipQuestion(){history[currentIndex]={status:'skipped',selected:null};renderQuestion()}
  function moveForward(){if(currentIndex+1>=quizItems.length){showResult()}else{currentIndex+=1;renderQuestion()}}
  function prevQuestion(){if(currentIndex>0){currentIndex-=1;renderQuestion()}}
  function showResult(){showScreen(resultScreen);const score=history.filter(item=>item.status==='correct').length;scoreText.textContent=`${score} / ${quizItems.length}`;const percent=Math.round((score/quizItems.length)*100);resultDetail.textContent=`正答率 ${percent}%（出題範囲：${lastConfig.start}〜${lastConfig.end} / ${lastConfig.mode==='random'?'ランダム':'順番通り'}）`}
  function escapeHTML(str){return String(str).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}

  document.querySelectorAll('input[name="mode"]').forEach(radio=>radio.addEventListener('change',updateModeStyle));
  [startNo,endNo].forEach(input=>{input.addEventListener('input',()=>clampRange(false));input.addEventListener('blur',()=>clampRange(true));input.addEventListener('keydown',e=>{if(e.key==='Enter'){clampRange(true);input.blur()}})});
  startBtn.addEventListener('click',()=>startQuiz());
  nextBtn.addEventListener('click',nextQuestion);
  prevBtn.addEventListener('click',prevQuestion);
  backMenuBtn.addEventListener('click',()=>showScreen(menuScreen));
  resultMenuBtn.addEventListener('click',()=>showScreen(menuScreen));
  retryBtn.addEventListener('click',()=>startQuiz(lastConfig));
  clampRange(true);
  updateModeStyle();
})();
