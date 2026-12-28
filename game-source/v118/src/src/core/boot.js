(() => {
 const sheet=document.getElementById('load'),link=document.getElementById('safeLaunch');
 link.href=(location.search.includes('safe=1')||location.search.includes('lite=1')?'?lite=1':'?safe=1')+location.hash;
 if(location.search.includes('safe=1'))link.textContent='פתיחה ללא שיפור ברקע';
 if(location.search.includes('lite=1'))link.textContent='ניסיון נוסף';
 let dead=false;
 function error(message){
   dead=true;sheet.hidden=false;sheet.classList.remove('done');
   document.getElementById('loadPhase').textContent=message;
   document.getElementById('loadProgress').hidden=true;link.hidden=false;
 }
 const stream=typeof DecompressionStream==='function'&&typeof Response==='function'&&typeof AbortController==='function';
 window.houseLaunch={error,stream,get failed(){return dead}};
 addEventListener('error',e=>{
   if(sheet.hidden)return;
   if(e.target?.tagName==='SCRIPT'&&!e.target.dataset.optional)error('קובץ משחק לא נטען. אפשר לנסות שוב.');
   else if(e.error)error('הפעלת המשחק נקטעה')
 },true);
 setTimeout(()=>{if(!sheet.hidden)link.hidden=false},8000)
 // after 30 s still loading: say so plainly and offer a fresh try (the progress bar only moves on real work)
 setTimeout(()=>{
   if(sheet.hidden||dead)return;
   const box=document.createElement('div');box.id='slowNet';
   box.innerHTML='<span>החיבור איטי. העיר עדיין נטענת.</span><button type="button">נסה שוב</button>';
   box.querySelector('button').onclick=()=>location.reload();
   document.querySelector('#load .splashStatus')?.append(box);
 },30000);
})();
