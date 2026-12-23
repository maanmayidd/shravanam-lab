"use strict";
// Use the deployment content version for the library and its generated slugs.
const dataVersion=new URL(document.currentScript.src).searchParams.get("v")||"20261221-cache-fix";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const safeGet=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const safeSet=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let palettes=[],tokens={},lessons=[],lessonSlugs={},lesson,activePalette=41,progress=safeGet('shravanam-progress-v1',{}),lang=safeGet('shravanam-language','both');
const themeDialog=$('#themeDialog');
function setLanguage(value){if(!['both','en','or'].includes(value))value='both';lang=value;document.body.dataset.lang=value;$$('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===value)));safeSet('shravanam-language',value)}
function setDark(on){document.body.classList.toggle('dark',on);$('#darkToggle').setAttribute('aria-pressed',String(on));$('#darkToggle').setAttribute('aria-label',on?'Switch to light mode':'Switch to dark mode');$('#darkToggle').textContent=on?'☀':'☾';safeSet('shravanam-dark',on)}
function applyPalette(id){const p=palettes.find(x=>x.id===Number(id))||palettes.find(x=>x.id===41);if(!p)return;activePalette=p.id;const t=tokens[String(p.id)];if(!t)throw Error('Missing theme tokens');const values={'--start':t.bright,'--end':t.light,'--accent':t.accent,'--border':t.border,'--bg':t.light,'--soft':t.soft,'--button':t.accent,'--button-end':t.buttonEnd};Object.entries(values).forEach(([k,v])=>document.documentElement.style.setProperty(k,v));safeSet('shravanam-palette',p.id);updateDarkTokens();renderPalettes();$('#themeOpen').title=p.name+' · Change color';if(lesson){renderSharing();$('#shareBottom').href=shareLink()}}
function updateDarkTokens(){const p=palettes.find(x=>x.id===activePalette);if(!p)return;if(document.body.classList.contains('dark')){document.body.style.setProperty('--accent',p.end);document.body.style.setProperty('--border',p.start+'66');document.body.style.setProperty('--soft','#312637');document.body.style.setProperty('--bg','#17111d')}else{['--accent','--border','--soft','--bg'].forEach(x=>document.body.style.removeProperty(x))}}
function renderPalettes(){const search=$('#paletteSearch').value.toLowerCase().trim(),family=$('#familyFilter').value;const matches=palettes.filter(p=>(!family||p.family===family)&&(p.name+' '+p.family+' '+p.start+' '+p.end+' '+p.id).toLowerCase().includes(search));$('#paletteCount').textContent=matches.length+' of '+palettes.length+' palettes';$('#paletteGrid').innerHTML=matches.map(p=>'<button class="palette" data-palette="'+p.id+'" aria-pressed="'+(p.id===activePalette)+'" aria-label="'+esc(p.name)+'"><span class="sample" style="background:linear-gradient(110deg,'+p.start+' 0%,'+p.end+' 100%)"></span><b>'+esc(p.name)+'</b><small>'+p.start+' → '+p.end+'</small></button>').join('');if(!matches.length)$('#paletteGrid').textContent='No matching palettes.'}
function scriptureLabel(l,compact=false){return l.scriptureLabel||(compact?'SB '+l.canto+'.'+l.chapter:'Canto '+l.canto+' · Chapter '+l.chapter)}
function renderLibrary(){const s=$('#librarySearch').value.toLowerCase().trim();$('#libraryCount').textContent=lessons.length;const matches=lessons.filter(x=>(x.title+' '+x.titleOr+' '+scriptureLabel(x)+' '+scriptureLabel(x,true)+(x.verses?'.'+x.verses:'')+' '+(x.date||'')+' '+(lessonSlugs[x.id]||'')).toLowerCase().includes(s));$('#lessonList').innerHTML=matches.map(l=>'<button class="lesson '+(l.id===lesson?.id?'active':'')+'" data-lesson="'+esc(l.id)+'" aria-current="'+(l.id===lesson?.id?'true':'false')+'"><small>'+esc(scriptureLabel(l,true))+' · '+esc(l.duration)+'</small><b>'+esc(l.title)+'</b><small lang="or">'+esc(l.titleOr)+'</small></button>').join('')||'<p class="muted small">No matching discourses.</p>'}
function getId(){let saved=new URLSearchParams(location.search).get('video');return lessons.find(x=>x.id===saved)?.id||lessons.find(x=>x.id===document.body.dataset.lesson)?.id||lessons[0]?.id}
const shareVariant=document.body.dataset.shareLang==='or'?'or':'en';
function themeSuffix(){return activePalette===41?'':'-theme-'+activePalette}
function lessonURL(l=lesson,variant=shareVariant){const slug=lessonSlugs[l.id],stem=slug?slug+(variant==='or'?'-odia':'-english'):'lesson-'+l.id+(variant==='or'?'-or':'');return new URL(stem+themeSuffix()+'.html',location.href).href}
function shareTitle(){return shareVariant==='or'?lesson.titleOr:lesson.title}
function shareDescription(){return shareVariant==='or'?'ଓଡ଼ିଆ ଓ ଇଂରାଜୀ ଶିକ୍ଷଣ ସାମଗ୍ରୀ':'English + Odia learning pack'}
function shareLink(){return 'https://wa.me/?text='+encodeURIComponent((shareVariant==='or'?'ଶ୍ରବଣମ୍ ଲ୍ୟାବ୍':'Shravanam Lab')+'\n'+shareTitle()+'\n'+shareDescription()+'\n'+lessonURL())}
function updateProgress(){const checks=$$('.reflection input');const n=checks.filter(c=>c.checked).length;$('#done').textContent=n;$('#progressFill').style.width=(n/6*100)+'%';$('.track').setAttribute('aria-valuenow',n)}
function syncToggleAll(){const all=$$('#qaList details').every(d=>d.open);$('#toggleAll').textContent=all?'Hide all answers':'Reveal all answers'}
function renderLesson(id,changeURL=false){lesson=lessons.find(l=>l.id===id);if(!lesson)return;if(changeURL){location.href=lessonURL(lesson);return}$('#title').textContent=lesson.title;$('#titleOr').textContent=lesson.titleOr;$('#breadcrumb').textContent=scriptureLabel(lesson);$('.eyebrow').textContent=lesson.scriptureLabel||'Srimad Bhagavatam';$('#meta').textContent=scriptureLabel(lesson)+(lesson.verses?' · Verses '+lesson.verses:'')+' · '+lesson.duration+(lesson.date?' · '+lesson.date:'');$('#duration').textContent=lesson.duration;$('#sourceVideo').href=lesson.source;$('#video').innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(lesson.id)+'" title="'+esc(lesson.title)+' — original YouTube discourse" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>'; // summary content is trusted, curated local repository HTML (paragraphs and emphasis only).
$('#summaryEn').innerHTML=lesson.summary.en;$('#summaryOr').innerHTML=lesson.summary.or;$('#qaList').innerHTML=lesson.questions.map((q,i)=>{let checked=Boolean(progress[id]?.includes(i));let start=q.time.split('–')[0].split(':').reduce((n,v)=>n*60+Number(v),0);return '<article class="panel question"><div class="question-header"><span class="qno">'+(i+1)+'</span><div class="bilingual"><h3 class="lang-en">'+esc(q.enq)+'</h3><h3 class="lang-or" lang="or">'+esc(q.orq)+'</h3></div></div><a target="_blank" rel="noopener" class="timestamp" href="'+esc(lesson.source)+'&amp;t='+start+'s">Video '+esc(q.time)+' ↗</a><details><summary>Reveal answer · <span lang="or">ଉତ୍ତର ଦେଖନ୍ତୁ</span></summary><div class="answer bilingual"><p class="lang-en">'+esc(q.ena)+'</p><p class="lang-or" lang="or">'+esc(q.ora)+'</p></div></details><label class="reflection"><input type="checkbox" data-reflect="'+i+'" '+(checked?'checked':'')+'> Reflected on this question <span lang="or">· ଚିନ୍ତନ କଲି</span></label></article>'}).join('');$$('#qaList details').forEach(d=>d.addEventListener('toggle',syncToggleAll));$('#shareBottom').href=shareLink();renderLibrary();updateProgress();syncToggleAll();renderExtensions();renderSharing()}
async function init(){setLanguage(lang);setDark(safeGet('shravanam-dark',false));try{const [p,l,t,slugs]=await Promise.all([fetch('palettes.json').then(r=>{if(!r.ok)throw Error('palette');return r.json()}),fetch('lessons.json?v='+encodeURIComponent(dataVersion),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('lesson');return r.json()}),fetch('theme-tokens.json?v=pie-colors-1').then(r=>{if(!r.ok)throw Error('theme');return r.json()}),fetch('lesson-slugs.json?v='+encodeURIComponent(dataVersion),{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}))]);palettes=p.palettes;lessons=l;tokens=t;lessonSlugs=slugs;$('#familyFilter').innerHTML='<option value="">All families</option>'+[...new Set(palettes.map(v=>v.family))].map(f=>'<option>'+esc(f)+'</option>').join('');applyPalette(document.body.dataset.themeId||safeGet('shravanam-palette',41));renderLesson(getId());}catch(e){$('#qaList').textContent='The learning data could not load. Please reload the published page.';console.error(e)}}
$$('[data-language]').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.language)));$('#darkToggle').addEventListener('click',()=>{setDark(!document.body.classList.contains('dark'));updateDarkTokens()});
$('#themeOpen').addEventListener('click',()=>{renderPalettes();themeDialog.showModal();$('#paletteSearch').focus()});$('#themeClose').addEventListener('click',()=>themeDialog.close());$('#themeReset').addEventListener('click',()=>{ $('#paletteSearch').value='';$('#familyFilter').value='';applyPalette(41)});$('#paletteSearch').addEventListener('input',renderPalettes);$('#familyFilter').addEventListener('change',renderPalettes);$('#paletteGrid').addEventListener('click',e=>{const b=e.target.closest('[data-palette]');if(!b)return;applyPalette(b.dataset.palette);$('#paletteGrid').querySelector('[data-palette="'+activePalette+'"]')?.focus()});themeDialog.addEventListener('click',e=>{if(e.target===themeDialog){let r=themeDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)themeDialog.close()}});
$('#lessonList').addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(b)renderLesson(b.dataset.lesson,true)});$('#librarySearch').addEventListener('input',renderLibrary);
$('#qaList').addEventListener('change',e=>{if(!e.target.matches('[data-reflect]'))return;progress[lesson.id]=$$('.reflection input:checked').map(c=>Number(c.dataset.reflect));safeSet('shravanam-progress-v1',progress);updateProgress()});
$('#toggleAll').addEventListener('click',()=>{const ds=$$('#qaList details'),open=!ds.every(d=>d.open);ds.forEach(d=>d.open=open);syncToggleAll()});$('#resetProgress').addEventListener('click',()=>{if(!lesson)return;progress[lesson.id]=[];safeSet('shravanam-progress-v1',progress);$$('.reflection input').forEach(c=>c.checked=false);updateProgress()});$('#shareHero').addEventListener('click',()=>{if(lesson)window.open(shareLink(),'_blank','noopener')});



function bilingual(b,tag='p'){return '<div class="bilingual">'+ '<'+tag+' class="lang-en">'+esc(b.en)+'</'+tag+'><'+tag+' class="lang-or" lang="or">'+esc(b.or)+'</'+tag+'></div>'}
function reveal(b,label='Suggested answer · ସମ୍ଭାବ୍ୟ ଉତ୍ତର'){return '<details><summary>'+esc(label)+'</summary><div class="answer">'+bilingual(b)+'</div></details>'}
function normalized(s){return s.normalize('NFKC').toLowerCase().trim().replace(/[\s.,!?;:–—\-’']/gu,'').replace(/[āáàâä]/g,'a').replace(/[īíìîï]/g,'i').replace(/[ūúùûü]/g,'u').replace(/[ṛ]/g,'r').replace(/[ṣś]/g,'s')}
function group(title,or,body){return '<div class="practice-group"><h3>'+esc(title)+' <span lang="or">· '+esc(or)+'</span></h3>'+body+'</div>'}
function scored(items,type){
  return items.map((q,i)=>'<article class="panel exercise"><label for="'+type+i+'"><b>'+(i+1)+'.</b>'+bilingual(q.prompt,'span')+'</label><div class="answer-controls"><input id="'+type+i+'" data-input="'+type+':'+i+'" type="text" autocomplete="off" placeholder="English / ଓଡ଼ିଆ" aria-label="'+esc(q.prompt.en+' / '+q.prompt.or)+'"><button type="button" class="outline" data-check="'+type+':'+i+'">Check answer</button></div><p class="quiz-feedback" id="feedback-'+type+i+'" aria-live="polite"></p>'+reveal(q.answer,'Reveal answer · ଉତ୍ତର ଦେଖନ୍ତୁ')+'</article>').join('')
}
function matching(items){
  // Stable shuffled option order; never expose the correct pair in the row until checked.
  const order=[2,4,0,3,1].filter(i=>i<items.length);
  const options='<option value="">Choose a match / ବାଛନ୍ତୁ</option>'+order.map(i=>'<option value="'+i+'">'+esc(items[i].right.en+' · '+items[i].right.or)+'</option>').join('');
  return '<div class="panel matching"><div class="match-head"><b>Column A · ସ୍ତମ୍ଭ A</b><b>Column B · ସ୍ତମ୍ଭ B</b></div>'+items.map((q,i)=>'<div class="match-row"><label for="match'+i+'">'+bilingual(q.left,'span')+'</label><select id="match'+i+'" aria-label="'+esc(q.left.en+' / '+q.left.or)+'">'+options+'</select><p id="matchFeedback'+i+'" class="quiz-feedback" aria-live="polite"></p></div>').join('')+'<div class="actions"><button id="checkMatching" class="primary">Check matching</button></div><p id="matchScore" aria-live="polite" class="quiz-feedback"></p><details><summary>Reveal correct pairs · ସଠିକ୍ ଯୋଡ଼ି ଦେଖନ୍ତୁ</summary><div class="answer">'+items.map(q=>bilingual({en:q.left.en+' → '+q.right.en,or:q.left.or+' → '+q.right.or})).join('')+'</div></details></div>'
}
function reflective(items,type){
  return items.map((q,i)=>'<article class="panel exercise"><b>'+(i+1)+'.</b>'+bilingual(q.prompt)+'<label class="response-label" for="'+type+i+'">Your reflection · ଆପଣଙ୍କ ଚିନ୍ତନ</label><textarea id="'+type+i+'" data-draft="'+type+':'+i+'" rows="3" placeholder="Write in English or Odia / ଇଂରାଜୀ ବା ଓଡ଼ିଆରେ ଲେଖନ୍ତୁ"></textarea>'+reveal(q.answer,'Compare with a suggested response · ସମ୍ଭାବ୍ୟ ଉତ୍ତର ସହ ତୁଳନା')+'</article>').join('')
}
function renderExtensions(){
  const p=lesson.practice, enabled=!!p;$('#practice').hidden=!enabled;$('#application').hidden=!enabled;$$('[data-extension]').forEach(a=>a.hidden=!enabled);
  const el=$('#sourceDetails');el.hidden=!(lesson.speaker||lesson.reference||lesson.sourceMethod);
  if(!el.hidden){
    const details=[lesson.speaker,lesson.channel,lesson.venue,lesson.date].filter(Boolean).map(esc).join(' · ');
    const method=lesson.sourceMethod||'Based on the original timed automatic captions (approximate timestamps).';
    const label=lesson.referenceLabel?lesson.referenceLabel+' ↗':'Read Śrīmad Bhāgavatam '+lesson.canto+'.'+lesson.chapter+(lesson.verses?'.'+lesson.verses:'')+' ↗';
    el.innerHTML=(details?'Discourse: '+details+'. ':'')+esc(method)+(lesson.reference?' <a target="_blank" rel="noopener" href="'+esc(lesson.reference)+'">'+esc(label)+'</a>.':'')+' The quizzes, application points and fictional mini-cases are original learning adaptations, not claims about additional events in the recording.';
  }
  if(!enabled)return;
  $('#practiceContent').innerHTML=group('Fill in the blanks','ଶୂନ୍ୟସ୍ଥାନ ପୂରଣ',scored(p.blanks,'blanks'))+group('Match the columns','ସ୍ତମ୍ଭ ମେଳାନ୍ତୁ',matching(p.matching))+group('One-word answers','ଏକ ଶବ୍ଦରେ ଉତ୍ତର',scored(p.oneword,'oneword'))+group('Do as directed','ନିର୍ଦ୍ଦେଶ ଅନୁସାରେ କରନ୍ତୁ',reflective(p.directed,'directed'))+group('Learning activities','ଶିକ୍ଷଣ କାର୍ଯ୍ୟକଳାପ',reflective(p.activities,'activities'));
  $('#applicationContent').innerHTML='<article class="panel application-intro"><h3>For men and women aged 50+ · retired and active devotees</h3><p lang="or">୫୦ ବର୍ଷରୁ ଅଧିକ ବୟସର ପୁରୁଷ ଓ ମହିଳା · ଅବସରପ୍ରାପ୍ତ ଓ ସକ୍ରିୟ ଭକ୍ତମାନଙ୍କ ପାଇଁ</p><ol class="application-list">'+lesson.applications.map(b=>'<li>'+bilingual(b)+'</li>').join('')+'</ol></article><div class="practice-group"><h3>Indian mini-cases · ଭାରତୀୟ ଜୀବନର ଉଦାହରଣ</h3>'+bilingual({en:'Fictional cases for thoughtful discussion. Explore multiple good responses before viewing one suggested approach.',or:'ଚିନ୍ତନମୂଳକ ଆଲୋଚନା ପାଇଁ କାଳ୍ପନିକ ଘଟଣା। ଗୋଟିଏ ସମ୍ଭାବ୍ୟ ଉତ୍ତର ଦେଖିବା ପୂର୍ବରୁ ଏକାଧିକ ଭଲ ବିକଳ୍ପ ଭାବନ୍ତୁ।'})+lesson.cases.map((c,i)=>'<article class="panel case-card"><h4>'+(i+1)+'. '+esc(c.title.en)+'<span lang="or" class="case-or">'+esc(c.title.or)+'</span></h4>'+bilingual(c.scenario)+'<div class="case-question"><b>Expand your thinking · ଚିନ୍ତନକୁ ବିସ୍ତାର କରନ୍ତୁ</b>'+bilingual(c.prompt)+'</div><label class="response-label" for="case'+i+'">Your solution · ଆପଣଙ୍କ ସମାଧାନ</label><textarea rows="4" id="case'+i+'" data-draft="case:'+i+'" placeholder="Write your ideas / ନିଜ ଭାବନା ଲେଖନ୍ତୁ"></textarea>'+reveal(c.answer,'Explore a possible solution · ସମ୍ଭାବ୍ୟ ସମାଧାନ')+'</article>').join('')+'</div>';
  const drafts=safeGet('shravanam-drafts-'+lesson.id,{});$$('[data-draft]').forEach(t=>t.value=drafts[t.dataset.draft]||'');
}
function checkOne(key){
  const [kind,num]=key.split(':'),i=Number(num),q=lesson.practice[kind][i],input=$('[data-input="'+key+'"]'),feedback=$('#feedback-'+kind+i);
  const value=normalized(input.value);if(!value){feedback.textContent='Enter an answer / ଉତ୍ତର ଲେଖନ୍ତୁ';feedback.className='quiz-feedback';return}
  const correct=q.accepted.some(a=>normalized(a)===value);
  feedback.className='quiz-feedback '+(correct?'correct':'try-again');feedback.textContent=correct?'Correct! · ସଠିକ୍!':'Try again or reveal the suggested answer. · ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ ବା ଉତ୍ତର ଦେଖନ୍ତୁ।';
}
$('#practiceContent').addEventListener('click',e=>{
  const button=e.target.closest('[data-check]');if(button)checkOne(button.dataset.check);
  if(e.target.id==='checkMatching'){
    const items=lesson.practice.matching;let score=0,answered=0;
    items.forEach((q,i)=>{const v=$('#match'+i).value,f=$('#matchFeedback'+i);if(v!=='')answered++;const correct=v===String(i);if(correct)score++;f.className='quiz-feedback '+(correct?'correct':v===''?'':'try-again');f.textContent=correct?'Correct · ସଠିକ୍':v===''?'Choose a match · ଏକ ଯୋଡ଼ି ବାଛନ୍ତୁ':'Try again · ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ'});
    $('#matchScore').textContent=score+' / '+items.length+' correct · ସଠିକ୍ ('+answered+' answered)';
  }
});
$('#practiceContent').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.input){e.preventDefault();checkOne(e.target.dataset.input)}});
for(const area of [$('#practiceContent'),$('#applicationContent')])area.addEventListener('input',e=>{if(!e.target.dataset.draft)return;const key='shravanam-drafts-'+lesson.id;let drafts=safeGet(key,{});drafts[e.target.dataset.draft]=e.target.value;safeSet(key,drafts)});
function renderSharing(){
  const url=lessonURL(),msg=shareTitle()+'\n'+url, img='og-'+lesson.id+(shareVariant==='or'?'-or':'')+themeSuffix()+'.png?v=pie-colors-1';
  $('#shareImage').src=img;$('#shareImage').alt=shareTitle()+' — '+(shareVariant==='or'?'ଶ୍ରବଣମ୍ ଲ୍ୟାବ୍':'Shravanam Lab sharing card');
  $('#shareEnglishPage').href=lessonURL(lesson,'en')+'#sharing';$('#shareOdiaPage').href=lessonURL(lesson,'or')+'#sharing';
  $('#shareEnglishPage').toggleAttribute('aria-current',shareVariant==='en');$('#shareOdiaPage').toggleAttribute('aria-current',shareVariant==='or');
  $('#activeShareLanguage').textContent=(shareVariant==='or'?'ଓଡ଼ିଆ · Odia preview':'English preview')+' · '+palettes.find(p=>p.id===activePalette).name;
  $('#shareHero').textContent=shareVariant==='or'?'WhatsApp · ଓଡ଼ିଆ':'Share on WhatsApp · English';
  $('#shareWa').href=shareLink();$('#shareFb').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url);
  $('#shareThreads').href='https://www.threads.net/intent/post?text='+encodeURIComponent(msg);
  $('#downloadImage').href=img;$('#downloadImage').download='shravanam-'+lesson.id+'-'+shareVariant+themeSuffix()+'.png';
  $('#shareNative').hidden=!navigator.share;
  $('#shareStatus').textContent=''; 
}
$('#copyLink').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(lessonURL());$('#shareStatus').textContent='Lesson link copied. · ଲିଙ୍କ୍ କପି ହେଲା।'}catch{$('#shareStatus').textContent=lessonURL()}});
$('#shareNative').addEventListener('click',async()=>{try{const url=lessonURL();await navigator.share({title:shareTitle(),text:shareDescription(),url})}catch(e){if(e.name!=='AbortError')$('#shareStatus').textContent='Copy the lesson link to share manually.'}});
function bigger(on){document.body.classList.toggle('large-text',on);$('#textSize').setAttribute('aria-pressed',String(on));$('#textSize').textContent=on?'A− Default text':'A+ Larger text';safeSet('shravanam-large-text',on)}
$('#textSize').addEventListener('click',()=>bigger(!document.body.classList.contains('large-text')));
bigger(safeGet('shravanam-large-text',false));
init();





