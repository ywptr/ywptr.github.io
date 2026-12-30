/* Easy Mode: series-led planning, two review gates, scoped simulated production.
   Existing Advanced Mode and existing detailed provider-free review remain intact. */
(()=>{
'use strict';
const L=(en,id)=>s.uiLang==='id'?id:en, M=n=>CWBudget.money(n,s.uiLang), safe=esc;
const rd=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const easy=()=>s.depth==='easy', video=()=>s.format!=='webtoon',unit=()=>video()?L('Episode','Episode'):L('Chapter','Bab');
const n=()=>planCount()||s.episodes.length||1;
const scope=()=>{let p;try{p=window.parent!==window?window.parent.CWGuidedReviewScope:null}catch{}return {project:p?.project||'guided-'+String(s.title||'untitled').replace(/[^a-z0-9]/gi,'-'),episode:p?.project?'ep-'+(s.episode+1):ep()?.id||'ep-1',rev:String(Math.max(1,ep()?.revision||1)),series:s.title,label:ep()?.title||unit()+' '+(s.episode+1),format:s.format,duration:video()?targetSecs():60}};
const sk=q=>JSON.stringify([q.project,q.episode,q.rev]),pk=q=>'cw.easy.plan.v1:'+sk(q),rk=q=>'cw.review.v2:'+sk(q),bk=q=>'cw.episode-budget.v2:'+JSON.stringify([q.project,q.episode]),ik=q=>'cw.review.inputs.v2:'+sk(q);
const budget=()=>(s.project&&rd(bk(scope())))||ep()?.productionBudget||s.productionBudget||CWBudget.initial(s.format,targetSecs());
const estimate=()=>CWBudget.estimate(s.format,video()?targetSecs():60,budget().tier);
const series=()=>s.easySeries;
function roadmap(){
 const f=s.setupChoices.genre,words=s.uiLang==='id'?kit[f]:enKit[f],conflict=words?.[0]||L('the main conflict','konflik utama'),clue=words?.[2]||L('a new clue','petunjuk baru'),count=n();
 const phases=video()&&s.format==='ad_series'?[[L('Introduce the need','Kenalkan kebutuhan'),L('Show the problem and intended audience.','Tampilkan masalah dan audiens sasaran.')],[L('Demonstrate the benefit','Tunjukkan manfaat'),L('Use verifiable evidence and a clear message.','Gunakan bukti terverifikasi dan pesan jelas.')],[L('Clear call to action','Ajakan yang jelas'),L('Resolve with the approved brand CTA.','Akhiri dengan CTA brand disetujui.')]]:s.format==='reel_story'?[[L('Hook','Hook'),L('Start with a compelling visual question.','Mulai dengan pertanyaan visual menarik.')],[L('Build the moment','Bangun momen'),L('Develop one message.','Kembangkan satu pesan.')],[L('Payoff','Payoff'),L('End with the central message or CTA.','Akhiri dengan pesan utama atau CTA.')]]:[[L('Opening & hook','Pembuka & hook'),L('Introduce the characters and '+conflict+'.','Kenalkan tokoh dan '+conflict+'.')],[L('Complications','Konflik berkembang'),L('A choice complicates '+conflict+'.','Sebuah pilihan memperumit '+conflict+'.')],[L('Turning point','Titik balik'),L('Reveal '+clue+' and shift the direction.','Ungkap '+clue+' dan ubah arah cerita.')],[L('Consequences','Konsekuensi'),L('The characters face the consequences of their choices.','Tokoh menghadapi konsekuensi pilihannya.')],[L('Resolution','Resolusi'),L('Resolve the central conflict and deliver the payoff.','Tunjukkan bagaimana tokoh menyelesaikan konflik utama.')]];
 return Array.from({length:count},(_,i)=>{let p=count===1?phases[phases.length-1]:phases[Math.round(i*(phases.length-1)/(count-1))];return {title:count===1?L('Hook to resolution','Hook hingga resolusi'):p[0],beat:count===1?phases[0][1]+' '+p[1]:p[1],end:i===count-1?L('Final payoff / resolution','Akhir cerita'):L('Open question for episode '+(i+2),'Pertanyaan terbuka untuk episode '+(i+2))}});
}
function makeSeries(){const f=s.uiLang==='id'?bundleFixtures():enBundle(),r=roadmap();return {approved:false,revision:1,premise:s.idea,arc:r.map((x,i)=>i===0||x.title!==r[i-1].title?x.beat:null).filter(Boolean).join(' '),cast:f.characters,style:f.style,places:f.locations,rows:r,feedback:'',visible:10}}
function planText(){let o=series();return [o.premise,o.arc,...o.rows.map((r,i)=>unit()+' '+(i+1)+' — '+r.title+': '+r.beat+' · '+r.end+direction(r)),o.feedback?L('Creator direction: ','Arahan creator: ')+o.feedback:''].filter(Boolean).join('\n')}
function ensureSeries(){if(!s.project||series())return;const saved=s.episodes.some(e=>e.saved);s.easySeries=makeSeries();if(saved){s.easySeries.approved=true;s.easySeries.arc=s.plan?.text||s.direction?.text||s.easySeries.arc;s.easySeries.cast=s.bibles[7]?.text||s.easySeries.cast;s.easySeries.style=s.bibles[6]?.text||s.easySeries.style;s.easySeries.places=s.bibles[8]?.text||s.easySeries.places}}
const priorBundle=startBundle;
startBundle=function(revise=false){if(!easy())return priorBundle(revise);ensureSeries();if(!series()?.approved){s.step=11;s.easyPane='series';s.bundle=null;msg('assistant',L('First, review the complete series: premise, story arc, ending, cast, and episode roadmap. We will only develop individual episodes after you approve it.','Pertama, tinjau gambaran keseluruhan series: premis, alur, ending, tokoh, dan roadmap episode. Detail episode baru disiapkan setelah disetujui.'));render();return} s.easyPane='';priorBundle(revise);if(s.bundle){const r=series().rows[s.episode];if(r&&!revise){const x=bundleItem('story');if(x)x.text=L('Approved roadmap: ','Roadmap disetujui: ')+r.title+' — '+r.beat+'\n'+r.end+direction(r)+(series().feedback?'\n'+series().feedback:'')+'\n\n'+x.text}for(const [id,key] of [['characters','cast'],['style','style'],['locations','places']]){const item=bundleItem(id);if(item&&!item.changed&&!item.reused)item.text=series()[key]||item.text}render()}};
function showSeries(){s.easyPane='series';render()}
function active(){return !s.project?'series':!series()?.approved||s.easyPane==='series'?'series':s.step===17?'final':s.step>=12?'production':'episode'}
function stateChip(t,ok=false){return '<span class="easy-chip '+(ok?'ok':'')+'">'+safe(t)+'</span>'}
function details(title,body){return '<details class="easy-details"><summary>'+safe(title)+'</summary><div class="easy-text">'+safe(body)+'</div></details>'}
function card(title,body,extra=''){return '<section class="easy-card"><h3>'+safe(title)+'</h3>'+body+extra+'</section>'}
function stat(label,value){return '<div class="easy-stat"><small>'+safe(label)+'</small><strong>'+safe(value)+'</strong></div>'}
function manual(){
 const o=series(),field=(label,k,v)=>'<label>'+safe(label)+'<textarea rows="2" data-plan="'+k+'">'+safe(v)+'</textarea></label>';
 return '<details class="easy-details direct"><summary>✎ '+L('Edit story manually','Sunting cerita sendiri')+'</summary>'+
 field(L('Series title','Judul serial'),'title',s.title)+field(L('Premise','Premis'),'premise',o.premise)+field(L('Story arc & ending','Alur dan akhir cerita'),'arc',o.arc)+o.rows.map((r,i)=>field(unit()+' '+(i+1)+' · '+r.title,i,r.beat)).join('')+
 btn(L('Save edits','Simpan perubahan'),'easy-save-direct','primary')+btn(L('Cancel','Batal'),'easy-cancel-direct','quiet')+'</details>'
}
function direction(r){return r.note?'\n'+L('Direction — ','Arahan — ')+r.note:''}
function propose(v){
 const o=series(),refs=[...v.matchAll(/\b(?:episode|ep\.?|bab|chapter)\s*#?\s*(\d+)/gi)],notes={};
 if(refs.some(m=>+m[1]<1||+m[1]>o.rows.length))return L('Choose a number from 1 to ','Pilih nomor dari 1 sampai ')+o.rows.length+'.';
 if(!refs.length)notes.all=v;
 refs.forEach((m,i)=>{
 const text=v.slice(m.index+m[0].length,refs[i+1]?.index).replace(/^[\s,:.\-]+|[\s,;]+$/g,'').trim();
 const k=+m[1]-1;notes[k]=[notes[k],text||v].filter(Boolean).join(' ');
 });
 if(refs.length>1&&Object.values(notes).includes(v))Object.keys(notes).forEach(k=>notes[k]=v);
 o.pending=notes;o.visible=Math.max(o.visible||10,...refs.map(m=>+m[1]));
}
function proposal(o){
 if(!o.pending)return '';
 return '<section class="proposal" aria-live="polite"><b>'+L('Review your directions','Periksa arahanmu')+'</b>'+Object.entries(o.pending).map(([i,v])=>'<p><b>'+safe(i==='all'?L('Whole series','Seluruh serial'):unit()+' '+(+i+1))+'</b> · '+safe(v)+'</p>').join('')+
 '<small>'+L('Demo only. Directions are attached to the plan. No AI rewrites.','Simulasi. Arahan akan masuk ke rencana cerita. AI belum menulis ulang naskah.')+'</small><div class="easy-btns">'+btn(L('Add to plan','Masukkan ke rencana'),'easy-apply-notes','primary')+btn(L('Cancel','Batal'),'easy-discard','quiet')+'</div></section>'
}
function part(id,title,value){
 const x=s.step===11&&bundleItem(id);
 return '<details class="easy-details"><summary>'+safe(title)+(x?.stale?L(' · Recheck',' · Tinjau lagi'):'')+'</summary><div class="easy-text">'+safe(value)+'</div>'+(x?'<details class="direct"><summary>✎ '+L('Edit','Sunting')+'</summary><textarea aria-label="'+safe(title)+'" rows="7">'+safe(value)+'</textarea>'+btn(L('Save edits','Simpan perubahan'),'easy-part-'+id,'primary')+'</details>':'')+'</details>'
}
function overview(){const o=series(),b=budget(),count=n(),q=estimate(),saved=s.episodes.filter(e=>e.saved).length,finished=s.episodes.filter(e=>e.production?.finished).length,allCap=Array.from({length:count},(_,i)=>s.episodes[i]?.productionBudget?.cap||b.cap).reduce((a,x)=>a+x,0);
 const rows=o.rows.slice(0,o.visible||10).map((r,i)=>{const e=s.episodes[i],status=e?.production?.finished?L('Complete','Selesai'):e?.saved?L('Story ready','Cerita siap'):e?L('Draft','Draf'):L('Planned','Direncanakan'),can=o.approved&&(i<s.episodes.length||i===s.episodes.length&&!!s.episodes[i-1]?.saved);return '<article class="easy-road-row"><div class="easy-ep-num">'+(i+1)+'</div><div><strong>'+safe(unit()+' '+(i+1)+' · '+r.title)+'</strong><p>'+safe(r.beat)+(r.note?'<span class="annotated">'+safe(direction(r))+'</span>':'')+'</p><small>'+safe(r.end)+'</small><div class="easy-road-meta">'+stateChip(status,!!e?.saved)+'<small>'+safe((e?.productionBudget||b).chosen?M(e?.productionBudget?.cap||b.cap):L('Est. ','Est. ')+M(q.total))+' · '+(video()?safe(s.uiLang==='en'?enTime(targetSecs()):timeLabel(targetSecs())):L('Panels','Panel'))+'</small></div></div>'+(can?btn(i===s.episode?L('Open','Buka'):L('Open','Buka'),'easy-episode-'+i,'soft'):'')+'</article>'}).join('');
 return '<div class="easy-heading"><div><h2>'+safe(s.title)+'</h2><small>'+safe(formatLabel()+' · '+projectRatio()+' · '+(s.setupChoices.genre||''))+'</small></div>'+stateChip(o.approved?L('Approved','Disetujui'):L('Review','Perlu review'),o.approved)+'</div>'+(!o.approved&&s.view!=='chat'?manual():'')+'<div class="easy-stats">'+stat(L('Planned '+(video()?'episodes':'chapters'),'Rencana '+(video()?'episode':'bab')),count)+(o.approved?stat(L('Total budget cap','Total batas bujet'),M(allCap)):'')+stat(L('Completed','Selesai'),finished+'/'+count)+'</div>'+card(L('Overall story','Gambaran cerita keseluruhan'),'<p>'+safe(o.premise)+'</p><h4>'+L('Story arc & ending','Alur dan akhir cerita')+'</h4><p>'+safe(o.arc)+'</p>'+(o.feedback?'<div class="state">'+safe(o.feedback)+'</div>':''))+card(L('Series identity','Identitas series'),details(L('Characters','Karakter'),o.cast)+details(L('Visual style','Gaya visual'),o.style)+details(L('World & locations','Dunia & lokasi'),o.places))+card(L('Episode guide','Cerita per episode'),'<small>'+safe(saved+'/'+count+' '+L('stories ready','cerita siap'))+'</small><div class="easy-road">'+rows+'</div>'+(count>(o.visible||10)?btn(L('Show more episodes','Tampilkan episode lainnya'),'easy-more','soft'):''))};
function episodeBody(){const e=ep(),draft=s.step===11&&s.bundle?.episodeId===e?.id?s.bundle:null,o=series(),r=o.rows[s.episode]||{},x=id=>draft?.items.find(v=>v.id===id)?.text||({story:e?.saved?.detail,script:e?.saved?.script,scenes:e?.prep?.text,continuity:e?.saved?.continuity}[id])||'';
 return '<div class="easy-heading"><div><h2>'+safe(unit()+' '+(s.episode+1)+' — '+(r.title||e?.title||''))+'</h2><small>'+safe((r.beat||'')+direction(r))+'</small></div>'+stateChip(e?.saved?L('Story saved','Cerita tersimpan'):L('Review','Perlu review'),!!e?.saved)+'</div>'+card(L('Episode direction','Arah episode'),'<p>'+safe(r.end||'')+'</p>'+part('story',L('Full story & beats','Cerita & beat lengkap'),x('story'))+part('script',L('Script & dialogue','Naskah & dialog'),x('script'))+part('scenes',video()?L('Storyboard / shot plan','Storyboard / rencana shot'):L('Panel plan','Rencana panel'),x('scenes'))+part('continuity',L('Continuity','Kontinuitas'),x('continuity')))+(draft?card(L('Optional details','Detail opsional'),['characters','style','locations'].map(id=>part(id,draft.items.find(v=>v.id===id)?.title||id,draft.items.find(v=>v.id===id)?.text||'')).join('')):'')};
const lineNames=()=>video()?[L('Keyframe plan','Rencana keyframe'),L('Images & dialogue','Gambar & dialog'),L('Keyframe review','Review keyframe'),L('Cinematic Animatic Review','Review animatic sinematik'),L('Video, soundtrack & subtitles','Video, soundtrack & subtitle')]:[L('Panel plan','Rencana panel'),L('Panel images','Gambar panel'),L('Final review','Review akhir')];
function personalHost(){try{return parent.location.origin===location.origin&&parent.CWPersonalAttach?parent:null}catch{return null}}
function sourceSignature(){let h=2166136261;for(const c of JSON.stringify([s.title,ep()?.saved,ep()?.prep,productionNow()?.source]))h=Math.imul(h^c.charCodeAt(0),16777619);const ref=personalHost()?.CWPersonalID(scope());return productionNow()?.source+'|'+(h>>>0).toString(16)+(ref?'|'+ref:'')}
function planState(){const q=scope(),r=rd(pk(q));return r&&r.signature===sourceSignature()?r:null}
function visualState(){const v=rd(rk(scope())),r=planState();return r&&v?.easyPlanSignature===r.signature+'|'+r.revision?v:null}
function cinematic(){const v=visualState();return video()&&!!(v?.framesAccepted||v?.frames?.length&&v.frames.every(f=>f.status==='approved')&&v.framesAccepted===false&&!v.framesInvalidated)}
function timingReady(){const v=visualState();return !!(v?.animatic&&v.review9?.ok)}
function readyForApproval(){
 const v=visualState(),b=budget(),r=v?.review9;
 return timingReady()&&b.chosen&&v.frames.length>0&&v.frames.every(x=>!['missing','rejected','revision'].includes(x.status))&&
  !r.notes.some(n=>!n.post&&!n.done)&&currentQuote('final').total<=b.cap&&
  (v.spent||0)+(v.reserved||0)+currentQuote('final').extra<=b.cap
}
function acceptInChat(){
 const v=visualState(),q=scope(),k=rk(q);
 if(active()!=='production'||prodPhase()!==2||!readyForApproval()||shownQuote!==currentQuote('final').key){render();return}
 v.frames.forEach(x=>{x.status='approved';x.voiceReviewed=x.soundReviewed=true});
 v.transitions.forEach(x=>x.reviewed=true);
 v.approved=true;v.revision++;v.lastSave=new Date().toISOString();v.budget=budget();
 if(wr(k,v)){
 wr('cw.review.updated',{scope:v.scope,key:k,revision:v.revision,approved:true,lastSave:v.lastSave,notes:[],remaining:v.budget.cap-(v.spent||0)-(v.reserved||0)});
 msg('assistant',L('Visuals and sound approved. Review the estimate and choose subtitles before starting video.','Visual dan suara disetujui. Periksa estimasi dan pilih subtitle sebelum memulai video.'));
 }else msg('assistant',L('Approval could not be saved. Please retry.','Persetujuan gagal disimpan. Silakan coba lagi.'));
 render()
}
function prodPhase(){const p=productionNow();if(!p)return 0;if(!planState()?.approved)return 0;if(!p.steps[12]?.items?.length||p.steps[12].stale)return 1;if(video()&&(!timingReady()||!visualState()?.approved||visualState()?.easyPlanSignature!==planState().signature+'|'+planState().revision))return 2;return 3}
function productionBody(){const p=productionNow(),ph=prodPhase(),b=budget(),q=estimate(),r=planState(),vr=visualState(),names=lineNames(),progress=video()&&(ph===3||ph===2&&cinematic())?ph+1:ph;return '<div class="easy-heading"><div><h2>'+L('Produce '+unit()+' ','Produksi '+unit()+' ')+(s.episode+1)+'</h2><small>'+L('One review at a time. Studio handles technical settings.','Tinjau satu tahap dulu. Studio mengatur detail teknisnya.')+'</small></div></div>'+(video()?'<p class="small">'+L('Automatic model selection by shot · Indonesian dialogue defaults to ElevenLabs. Approved voices stay locked.','Model dipilih otomatis per adegan · Dialog Indonesia memakai ElevenLabs secara default. Suara yang disetujui tetap terkunci.')+'</p>':'')+card(L('Production progress','Progres produksi'),'<div class="easy-progress">'+names.map((x,i)=>'<div><span class="'+(i<progress?'done':i===progress?'current':'')+'">'+(i<progress?'✓':i+1)+'</span><div><strong>'+safe(x)+'</strong><small>'+safe(i<progress?L('Done','Selesai'):i===progress?L('Current','Saat ini'):L('Upcoming','Berikutnya'))+'</small></div></div>').join('')+'</div>')+card(ph===0?L('Review the shot plan before generating any media','Periksa adegan sebelum produksi'):ph===1?L('Prepare only the approved media','Siapkan hanya media yang disetujui'):ph===2?(cinematic()?L('Cinematic Animatic Review','Review animatic sinematik'):L('Review keyframes','Review keyframe')):L('Ready for final production','Siap produksi akhir'),'<p>'+safe(ph===0?L('Review each shot, timing, source, dialogue and planned sound. Request revisions to individual shots in the review tab. No image, sound or video has been generated.','Periksa urutan, durasi, dialog, dan suara tiap adegan. Kamu bisa meminta revisi di tab baru sebelum gambar, audio, atau video dibuat.'):ph===1?L('AI reuses eligible assets, then prepares the missing images and dialogue under a separate approved estimate.','AI memakai ulang aset yang sesuai lalu menyiapkan gambar dan dialog yang belum ada berdasarkan estimasi terpisah.'):ph===2&&cinematic()?L('Watch the full sequence. Check pacing, dialogue, transitions and effects. Enter a second to request a change.','Tonton urutan lengkap. Periksa ritme, dialog, transisi dan efek suara. Masukkan detik untuk meminta revisi.'):ph===2?L('Review the illustrative keyframes, dialogue, transitions and audio directions together. Request targeted changes before motion.','Tinjau keyframe ilustratif, dialog, transisi dan arahan suara bersama. Minta revisi bagian terkait sebelum video.'):L('The approved images and dialogue are locked. The demo will prepare video, sound effects, soundtrack and selected subtitle files automatically after cost confirmation.','Gambar dan dialog yang disetujui dikunci. Setelah konfirmasi biaya, demo menyiapkan video, efek suara, soundtrack dan subtitle pilihan secara otomatis.'))+'</p>'+(ph===2?'<p class="state">'+(cwDirector()==='auto'?L('AI review simulation · no video spend','Simulasi review AI · tanpa biaya video'):!cinematic()?((vr?.frames?.length?vr.frames.filter(f=>f.status==='approved').length+'/'+vr.frames.length+' · ':'')+L('The shot plan is approved. Review the images next.','Rencana shot disetujui. Sekarang tinjau gambarnya.')):timingReady()?L('Timing approved. Confirm visuals and sound to continue to the video estimate.','Timing disetujui. Konfirmasi visual dan suara untuk lanjut ke estimasi video.'):L('Open notes must be resolved before timing approval.','Selesaikan catatan revisi sebelum menyetujui timing.'))+'</p>':r?'<p>'+safe(r.rows.filter(x=>x.status==='approved').length+'/'+r.rows.length+' '+L('planned shots approved','rencana shot disetujui'))+'</p>':'')+(vr?.approved?'<div class="state saved">'+L('Visual and sound approved','Visual dan suara disetujui')+'</div>':''))+([1,3].includes(ph)?'':card(L('Production estimate','Estimasi produksi'),'<div class="easy-stats">'+stat(L('Maximum per episode','Batas per episode'),b.chosen?M(b.cap):L('Not set','Belum diatur'))+stat(L('Base estimate','Estimasi dasar'),M(q.total))+'</div>'+(q.total>b.cap?'<p class="easy-warning">'+L('Estimate exceeds budget. Adjust before proceeding.','Estimasi melebihi bujet. Sesuaikan sebelum lanjut.')+'</p>':'')+'<details class="easy-details"><summary>'+L('Cost breakdown','Rincian biaya')+'</summary>'+q.lines.map(x=>'<div class="easy-cost"><span>'+safe(x.name[s.uiLang==='id'?1:0])+'</span><strong>'+safe(M(x.cr))+'</strong></div>').join('')+'</details>'))};
function finalBody(){const p=productionNow();if(p.finished&&!p.previewAgain&&s.view!=='split')return '';return '<div class="easy-heading"><div><h2>'+L('Final preview · ','Preview akhir · ')+unit()+' '+(s.episode+1)+'</h2><small>'+safe(s.title)+'</small></div>'+stateChip(p.finished?L('Finished','Selesai'):L('Review','Review'),p.finished)+'</div>'+(p.autoVideo?'':card(L('Episode preview','Preview episode'),'<div class="easy-film"><span>▶</span><b>'+safe(unit()+' '+(s.episode+1))+'</b><small>'+L('Preview placeholder — no media generated','Placeholder preview — tidak ada media dihasilkan')+'</small></div><p>'+L('Review the final cut, audio mix, soundtrack and subtitles. Real Studio uses approved media artifacts.','Review hasil video akhir, audio mix, soundtrack dan subtitle. Studio asli menggunakan artefak media yang disetujui.')+'</p>'))+card(L('Deliverables','Hasil produksi'),'<div class="easy-list">'+(video()?[L('MP4 video','Video MP4'),L('Dialogue + soundtrack + SFX','Dialog + soundtrack + efek suara'),'SRT · '+p.languages.map(langName).join(', ')]:[L('Webtoon panels','Panel Webtoon')]).map(x=>'<div>✓ '+safe(x)+'</div>').join('')+'</div>'+details(L('Production details','Detail produksi'),productionProgress()))};
function actions(pane){const b=budget(),p=productionNow(),o=series();let a='';
 if(pane==='series')a=o.approved?btn(L('Continue current episode','Lanjut episode aktif'),'easy-current','primary')+btn(L('Edit upcoming roadmap','Edit roadmap berikutnya'),'easy-future-edit','soft'):o.pending?proposal(o):btn(L('Approve series & continue','Setujui cerita & lanjut'),'easy-series-approve','primary');
 if(pane==='episode')a=s.step===11?btn(L('Approve & continue to production','Setujui & lanjut ke produksi'),'easy-episode-confirm','primary'):btn(L('Review keyframe plan','Review rencana keyframe'),'easy-start','primary')+btn(L('Revise episode','Revisi episode'),'easy-episode-revise','quiet');
 if(pane==='production'){const phase=prodPhase();if(phase===2&&cwDirector()==='auto'&&!timingReady()&&!visualState()?.review9?.notes?.some(n=>!n.done&&!n.post))return '<p>'+L('Simulate keyframe and timing checks. Open revisions must be resolved first. No charge.','Simulasikan pemeriksaan keyframe dan timing. Selesaikan revisi terbuka dulu. Tanpa biaya.')+'</p>'+btn(L('Simulate AI review → Estimate ↗','Simulasi review AI → Estimasi ↗'),'easy-open-visual','primary');
 if(phase===2&&readyForApproval()){
 shownQuote=currentQuote('final').key;
 return '<p>'+L('Timing approved. Confirm the images, dialogue, transitions and sound. Video costs require separate approval.','Timing disetujui. Konfirmasi gambar, dialog, transisi dan suara. Biaya video disetujui terpisah.')+'</p><div class="easy-btns">'+btn(L('Approve visuals & sound → Video estimate','Setujui visual & suara → Estimasi video'),'easy-accept-visual','primary')+btn(L('Review again ↗','Tinjau ulang ↗'),'easy-open-visual','quiet')+'</div>'
 }
 if(phase===2&&timingReady()&&(!budget().chosen||currentQuote('final').total>budget().cap))return '<p>'+L('Check your budget before continuing.','Periksa batas bujet sebelum lanjut.')+'</p>'+btn(L('Adjust budget','Atur bujet'),'easy-adjust-cost','primary')+btn(L('Review again ↗','Tinjau ulang ↗'),'easy-open-visual','quiet');
 if(phase===1||phase===3)return chatQuote(phase===1?'prep':'final');a=phase===0?btn(video()?L('Review keyframe plan ↗','Review rencana keyframe ↗'):L('Review panel plan ↗','Review rencana panel ↗'),'easy-open-plan','primary'):btn(cinematic()?L('Watch cinematic animatic ↗','Tonton animatic sinematik ↗'):L('Review keyframes ↗','Review keyframe ↗'),cinematic()?'easy-open-cinema':'easy-open-visual','primary');if(phase===2&&cinematic())a+=btn(L('Revisit keyframes ↗','Tinjau ulang keyframe ↗'),'easy-open-visual','quiet')}
 if(pane==='final')a=p.finished&&!p.previewAgain?exportPackage(p)+btn(L('Return to Series Overview','Kembali ke gambaran series'),'easy-series','primary')+btn(L('Back to preview','Kembali ke pratinjau'),'easy-back-preview','quiet'):btn(L('Approve final & prepare export','Setujui final & siapkan ekspor'),'production-export','primary')+btn(L('Request final revision','Minta revisi akhir'),'easy-final-revise','soft');
 if(pane==='final'&&p.requestingNote)a=btn(L('Cancel revision','Batalkan revisi'),'easy-cancel-note','quiet');
 if(pane==='final'&&p.easyFinalNote&&!p.finished)a='<p class="easy-help">'+L('Revision note · ','Catatan revisi · ')+safe(p.easyFinalNote)+'</p>'+a;
 if(pane==='final'&&p.finished&&!p.previewAgain)return '<div class="easy-work">'+a.replace('</section>','</section><div class="easy-btns">')+'</div></div>';
 return '<div class="easy-btns easy-next">'+a+'</div>'}
const originalRender=render;
render=function(){ $('sendform').hidden=false;$('message').setCustomValidity('');if(easy()&&s.project)ensureSeries();originalRender();if(!easy()){document.body.classList.remove('easy-flow');$('steps').classList.remove('easy-nav');return}document.body.classList.add('easy-flow');
 const set=['series','episode','production','final'],names=[L('Series','Series'),L('Episode','Episode'),L('Production','Produksi'),L('Preview','Preview')],pane=active(),idx=set.indexOf(pane);
 $('steps').classList.remove('guide-production-steps');$('steps').classList.add('easy-nav');$('steps').innerHTML=names.map((x,i)=>'<button type="button" class="step '+(i===idx?'now':i<idx?'done':'')+'" '+(i===idx?'aria-current="step"':'')+' data-act="easy-nav-'+set[i]+'">'+safe(x)+'</button>').join('');
 $('modebar').querySelector('.mode-hint')?.remove();
 document.querySelectorAll('.cwTutorialHint').forEach(x=>x.remove());
 if(!s.project){if(s.formatChosen&&s.step===0&&!s.mode&&!s.idea.trim()&&!s.question){$('actions').innerHTML='<p class="easy-intro">'+L('Tell me your story idea below, or choose a starting point.','Ceritakan ide ceritamu di bawah, atau pilih cara mulai.')+'</p><div class="easy-btns">'+btn(L('Brainstorm with AI','Brainstorm dengan AI'),'start-brain','soft')+btn(L('I already have a script','Saya sudah punya naskah'),'start-script','quiet')+'</div>'}if(s.step===0&&s.question==='easy-recommendation'){$('actions').innerHTML=card(L('Recommended plan','Saran awal'),'<div class="easy-stats">'+stat(L('Episodes','Episode'),n())+stat(L('Budget per episode','Bujet per episode'),budget().chosen?M(budget().cap):L('Not set','Belum diatur'))+stat(L('Series estimate','Estimasi series'),M(estimate().total*n()))+stat(L('Format','Format'),formatLabel()+' · '+projectRatio())+'</div>','<div class="easy-btns">'+btn(L('Use recommendation & plan series','Gunakan rekomendasi & buat rencana'),'easy-accept','primary')+btn(L('Customize','Sesuaikan'),'easy-customize','quiet')+'</div>')}return}
 if(!series())return;shownQuote=null;const content=pane==='series'?overview():pane==='episode'?episodeBody():pane==='production'?productionBody():finalBody(),a=actions(pane);
 $('subtitle').textContent='Easy · '+formatLabel()+' · '+projectRatio()+' · '+(pane==='series'?L('Series Overview','Gambaran Series'):unit()+' '+(s.episode+1)+' / '+n());
 $('editorTitle').textContent=names[idx];$('editorScope').textContent=s.title;$('editorTag').textContent='Easy';
 // One primary action surface; mobile Chat contains the review content while desktop Split uses the Editor.
 $('editor').innerHTML='<div class="easy-work">'+content+(s.view==='editor'?a:'')+'</div>';
 $('actions').innerHTML=s.view==='chat'?'<div class="easy-work">'+content+a+'</div>':s.view==='editor'?'':'<div class="easy-work easy-chat-next"><p>'+safe(pane==='series'?L('Review the series overview in the editor.','Tinjau gambaran series di editor.'):pane==='episode'?L('Review this episode in the editor.','Tinjau episode ini di editor.'):pane==='production'?L('Follow the next recommended production action.','Ikuti tindakan produksi yang direkomendasikan.'):L('Review the final result in the editor.','Tinjau hasil akhir di editor.'))+'</p>'+a+'</div>';
 if(pane==='production'||pane==='final'){
 $('sendform').querySelector('label').textContent=L('Production notes','Arahan produksi');
 $('message').placeholder=L('Leave a note for this episode','Tulis arahan untuk episode ini');
 }
 if(pane==='final'&&productionNow()?.requestingNote){
 $('sendform').querySelector('label').textContent=L('What needs changing?','Bagian mana yang perlu direvisi?');$('message').placeholder=L('Describe your revision','Tulis revisi di sini');
 }
 if(pane==='final'&&productionNow()?.finished)$('actions').querySelector('.easy-chat-next > p')?.remove();
 if(pane==='production'&&[1,3].includes(prodPhase())){
 $('actions').querySelector('.easy-chat-next > p')?.remove();
 $('sendform').querySelector('label').textContent=L('Ask about this estimate','Tanyakan soal estimasi ini');
 $('message').placeholder=L('How much will be left?','Berapa sisa bujet setelah tahap ini?');
 }
 if(pane==='series'&&!series().approved||pane==='episode'&&s.step===11){
 const main=pane==='series',el=$('sendform');
 el.querySelector('label').textContent=main?L('Want to change anything?','Ingin mengubah cerita?'):L('Notes for this episode','Arahan untuk episode ini');
 $('message').placeholder=main?L('Episode 2: raise the stakes. Episode 4: delay the reveal.','Episode 2 buat lebih tegang. Episode 4 jangan buka rahasianya dulu.') :L('Example: shorten the dialogue.','Misalnya, persingkat dialognya.');
 const hint=main?L('Mention one or more episode numbers, or write a note for the whole series.','Sebut satu atau beberapa nomor episode, atau tulis arahan untuk seluruh serial.'):L('Mention the part, such as dialogue or characters.','Sebut bagiannya, misalnya dialog atau karakter.');
 if(main&&series().pending)el.hidden=true;
 else $('actions').insertAdjacentHTML('beforeend','<small class="easy-help">'+hint+'</small>');
 }

 // Story overview has one series amount distinguished from the per-episode cap. Keep episode budget above editor/chat.
 const row=$('guideBudgetRow');if(row&&pane==='series')row.querySelector('.guide-budget-balance').innerHTML='<small>'+L('Estimated series total','Estimasi total series')+'</small><strong>'+safe(M(estimate().total*n()))+'</strong>';
 if(pane==='episode'||(pane==='production'&&prodPhase()<=1)){
 const target=s.view==='editor'?$('editor'):$('actions');
 personalHost()?.CWPersonalAttach(target.querySelector('.easy-work')||target,scope,s.uiLang==='id',()=>render(),video());
 }
 snapshot();
};
function selectEpisode(i){if(!series()?.approved||i<0||i>=n())return;if(i===s.episode){s.easyPane='';if(ep()?.production)s.step=ep().production.stage||12;render();return}const prior=ep();if(prior&&s.step===11&&s.bundle)prior.easyBundle=clone(s.bundle);if(i===s.episodes.length&&s.episodes[i-1]?.saved){s.easyPane='';newEpisode();startBundle();return}if(i>=s.episodes.length)return;s.episode=i;s.easyPane='';const e=ep();if(e.production){s.step=e.production.stage||12;render()}else if(e.saved){s.step=10;render()}else if(e.easyBundle){s.bundle=clone(e.easyBundle);s.step=11;render()}else startBundle()};
function writeInputs(){const q=scope(),p=productionNow(),k=kfPlan(),r=planState();wr(ik(q),{scope:q,planSignature:r?r.signature+'|'+r.revision:null,prepared:!!p.steps[12]?.items?.length,rows:prodRows().map((x,i)=>({id:x.id,start:x.start,end:x.end,title:x.title,titleEN:kfTitlesEN[i],decision:k.items[i]?.decision||'new',asset:k.items[i]?.assetId||'',reviewed:!!k.items[i]?.reviewed,note:r?.rows[i]?.note||'',dialogue:r?.rows[i]?.dialogue||'',sound:r?.rows[i]?.sound||'',composition:r?.rows[i]?.composition||''})),dialogue:dialogueLines()});return q}
function openTab(phase,cinema=false){const q=writeInputs();wr(bk(q),budget());if(phase==='plan'){const p=productionNow(),k=kfPlan(),old=planState();if(!old){wr(pk(q),{signature:sourceSignature(),scope:q,revision:1,approved:false,rows:prodRows().map((x,i)=>({...x,titleEN:kfTitlesEN[i],source:k.items[i]?.decision||'new',asset:k.items[i]?.assetId||'',composition:(ep()?.prep?.text||'').split('\n').find(v=>new RegExp('^(?:Shot|Panel) '+x.id+'(?:[: ].*)','i').test(v))||x.title,dialogue:([1,2,5].includes(i)?dialogueLines()[[1,2,5].indexOf(i)]:'')||'—',sound:L('Natural scene ambience; follow dialogue timing','Suasana adegan alami; ikuti timing dialog'),status:'pending',note:''}))})}}
 const url='production-review.html?v=20261230-director&'+new URLSearchParams({...q,mode:'easy',director:cwDirector(),autoRun:cwDirector()==='auto'&&phase==='visual'&&prodPhase()===2&&!timingReady()?'1':'0',phase,...(cinema?{tab:'animatic'}:{}),lang:s.uiLang,cap:String(budget().cap),tier:budget().tier,chosen:String(budget().chosen)});const w=window.open(url,'_blank');if(!w)location.href=url}
let shownQuote=null;
function currentQuote(kind){
 const b=budget(),q=estimate(),v=visualState(),final=kind==='final',split=video()?3:2;
 const extra=final&&v?[...v.frames,...v.layers].reduce((a,x)=>a+(Number(x.cost)||0),0):0;
 const lines=final?q.lines.slice(split):q.lines.slice(0,split);
 const total=q.total+extra,amount=lines.reduce((a,x)=>a+x.cr,0)+extra;
 const r=planState(),key=JSON.stringify([scope(),kind,r?.signature,r?.revision,v?.revision,b.chosen,b.cap,b.tier,total,amount]);
 return {b,extra,lines,total,amount,key};
}
function chatQuote(kind){
 const final=kind==='final',{b,extra,lines,total,amount,key}=currentQuote(kind),blocked=!b.chosen||total>b.cap;
 shownQuote=blocked?null:key;
 const title=final?L('Ready for video, soundtrack and subtitles?','Siap membuat video, musik latar, dan subtitle?'):video()?L('Shall I prepare the images and dialogue audio?','Saya siapkan gambar dan audio dialognya?'):L('Shall I prepare the panels?','Saya siapkan gambar panelnya?');
 const details=lines.map(x=>'<div class="easy-cost"><span>'+safe(x.name[s.uiLang==='id'?1:0])+'</span><strong>'+safe(M(x.cr))+'</strong></div>').join('')+(extra?'<div class="easy-cost">'+L('Revisions','Revisi')+' <strong>'+safe(M(extra))+'</strong></div>':'');
 const subtitle=final&&video()?'<fieldset class="easy-subtitles"><legend>'+L('Subtitle languages','Bahasa subtitle')+'</legend>'+['id','en','ja','ko','zh','es'].map(c=>'<label><input type="checkbox" data-easy-lang="'+c+'" '+(pLanguages().includes(c)?'checked':'')+'> '+safe(langName(c))+'</label>').join('')+'</fieldset>':'';
 const row=(label,value)=>'<div class="easy-cost"><span>'+label+'</span><strong>'+safe(value)+'</strong></div>';
 return '<section class="chat-quote" aria-live="polite"><small>✦ '+L('Creative Assistant','Asisten Kreatif')+' · '+safe(unit())+' '+(s.episode+1)+'</small><h3>'+title+'</h3>'+
 row(L('This stage','Tahap ini'),M(amount))+row(L('Whole episode, including this stage','Total termasuk tahap ini'),M(total))+
 (b.chosen?row(L('Budget limit','Batas bujet'),M(b.cap))+row(total>b.cap?L('Over budget','Melebihi bujet'):L('Left after production','Perkiraan sisa akhir'),M(Math.abs(b.cap-total))):'')+
 '<details class="easy-details"><summary>'+L('Stage breakdown','Rincian tahap ini')+'</summary>'+details+'</details>'+subtitle+
 '<p class="'+(blocked?'easy-warning':'muted')+'">'+(!b.chosen?L('Set a maximum before continuing.','Tentukan batas bujet sebelum lanjut.'):blocked?L('Production is paused. Adjust your plan or budget.','Produksi ditunda. Sesuaikan rencana atau bujet dulu.'):L('Demo only. Approval covers just this stage. No charge.','Simulasi tanpa biaya. Persetujuan hanya untuk tahap ini.'))+'</p>'+
 '<div class="easy-btns">'+(blocked?'':btn(final?L('Approve & simulate video','Setujui & simulasikan video'):video()?L('Approve & simulate images and audio','Setujui & simulasikan gambar dan audio'):L('Approve & simulate panels','Setujui & simulasikan panel'),'easy-confirm-'+kind,'primary'))+
 btn(b.chosen?L('Adjust budget','Ubah bujet'):L('Set budget','Atur bujet'),'easy-adjust-cost',blocked?'primary':'quiet')+
 btn(final?L('Review visuals again ↗','Tinjau ulang visual ↗'):L('Review plan again ↗','Tinjau ulang rencana ↗'),final?'easy-open-visual':'easy-open-plan','quiet')+'</div></section>';
}
function confirmChat(kind){
 const q=currentQuote(kind);
 if(active()!=='production'||prodPhase()!==(kind==='prep'?1:3)||!q.b.chosen||q.total>q.b.cap||shownQuote!==q.key||document.querySelector('.easy-budget-picker')){
 msg('assistant',L('Please check the latest plan and estimate first.','Periksa lagi rencana dan estimasi terbaru sebelum menyetujui.'));render();return}
 if(kind==='final'&&video()&&!document.querySelector('[data-easy-lang]:checked')){
 const box=document.querySelector('[data-easy-lang]');box.setCustomValidity(L('Choose a subtitle language.','Pilih minimal satu bahasa subtitle.'));box.reportValidity();box.onchange=()=>box.setCustomValidity('');return}
 shownQuote=null;
 msg('user',(kind==='prep'?(video()?L('Approve images and dialogue','Setujui gambar dan audio dialog'):L('Approve panels','Setujui panel')):L('Approve final production','Setujui produksi akhir'))+' · '+M(q.amount),true);
 if(kind==='prep')prep();else produce();
}


function pLanguages(){return productionNow()?.languages||['id','en']}
function prep(){const p=productionNow(),r=planState();if(!r?.approved||!budget().chosen||estimate().total>budget().cap)return;const k=kfPlan();r.rows.forEach((x,i)=>{k.items[i].decision=x.source;k.items[i].reviewed=true;k.items[i].note=x.note;k.items[i].assetId=x.source==='new'?null:x.asset});k.previewed=k.approved=true;p.steps[12]={items:productionItems(12),approved:false,stale:false,model:'auto'};if(video())p.steps[13]={items:productionItems(13),approved:false,stale:false,model:'auto'};const oldV=rd(rk(scope()));if(oldV?.easyPlanSignature?.startsWith(r.signature+'|')&&oldV.easyPlanSignature!==r.signature+'|'+r.revision){oldV.approved=false;oldV.animatic=false;oldV.framesAccepted=false;oldV.framesInvalidated=true;delete oldV.review9;oldV.revision++;oldV.easyPlanSignature=r.signature+'|'+r.revision;oldV.frames.forEach((f,i)=>{const x=r.rows[i];if(!x)return;f.status='pending';f.voiceReviewed=false;f.soundReviewed=false;f.note=x.note||f.note;f.dialogue=x.dialogue;f.sound=x.sound;f.soundEdited=true});oldV.transitions.forEach(t=>t.reviewed=false);wr(rk(scope()),oldV)}p.easyPrepSignature=r.revision;p.finished=false;p.stage=video()?14:17;s.step=p.stage;msg('assistant',video()?L('Review keyframes, then watch the cinematic animatic before video. Demo only.','Tinjau keyframe, lalu tonton animatic sinematik sebelum membuat video. Ini hanya simulasi.'):L('Illustrative panels are ready for final review.','Contoh panel siap untuk review akhir.'));if(!video())p.steps[12].approved=true;writeInputs();render()}
function produce(){const p=productionNow(),v=visualState(),b=budget();if(!p||!planState()?.approved||!v?.approved||v.easyPlanSignature!==planState().signature+'|'+planState().revision||!b.chosen)return;const extra=v.frames.reduce((a,x)=>a+(Number(x.cost)||0),0)+v.layers.reduce((a,x)=>a+(Number(x.cost)||0),0);if(estimate().total+extra>b.cap)return;let langs=[...document.querySelectorAll('[data-easy-lang]:checked')].map(x=>x.dataset.easyLang);if(langs.length)p.languages=langs;for(let i=12;i<=16;i++){const t=p.steps[i]||{items:productionItems(i),model:'auto'};t.items.forEach(x=>x.approved=true);p.steps[i]={...t,approved:true,stale:false}}p.stage=17;p.finished=false;p.easyVisualRevision=v.revision;s.step=17;msg('assistant',L('Production simulation complete: video, soundtrack, sound effects and subtitles are ready for final review. No real media or charges.','Simulasi produksi selesai: video, soundtrack, efek suara dan subtitle siap untuk review akhir. Tidak ada media asli atau biaya.'));render()}
const previousRun=run;
run=function(a){if(easy()&&a==='easy-accept'&&s.step===0&&s.formatChosen&&s.idea.trim()&&planCount()){s.preferencesConfirmed=true;s.question='ready';msg('user',L('Use recommendation & plan series','Gunakan rekomendasi & buat rencana'),true);return previousRun('create')}
 if(easy()&&s.step===17&&active()==='final'&&['production-export','easy-back-preview'].includes(a)){
 const p=productionNow();if(!p)return;
 p.previewAgain=a==='easy-back-preview';if(!p.previewAgain)p.finished=true;p.requestingNote=false;
 if(!p.previewAgain)msg('assistant',L('Your simulated export package is below. Nothing has been published.','Paket ekspor simulasi ada di bawah. Belum ada yang diterbitkan.'));
 render();$('cwExportPackage')?.scrollIntoView({block:'nearest'});return}
 if(!easy()||!a.startsWith('easy-')||['easy-accept','easy-customize','easy-back'].includes(a))return previousRun(a);
 if(a.startsWith('easy-nav-')){const dest=a.slice(9);if(dest==='series'){if(s.project)showSeries();return}if(!s.project||!series()?.approved)return;if(dest==='episode'){s.easyPane='episode';if(ep()?.saved){s.easyPane='episode';s.step=10;render()}else{s.easyPane='';render()}return}if(dest==='production'){if(ep()?.saved){s.easyPane='';beginProduction()}return}if(dest==='final'&&productionNow()?.stage===17){s.easyPane='';s.step=17;render()}return}
 if(a==='easy-series')return showSeries();
 if(a==='easy-current'){s.easyPane='';if(ep()?.production)s.step=ep().production.stage;render();return}
 if(a==='easy-more'){series().visible=(series().visible||10)+10;render();return}
 if(/^easy-episode-\d+$/.test(a))return selectEpisode(+a.split('-').at(-1));
 if(a==='easy-future-edit'){const o=series(),start=s.episodes.filter(e=>e.saved).length;s.view='editor';render();const box=$('editor').querySelector('.easy-work');box.innerHTML='<h3>'+L('Upcoming episodes','Episode mendatang')+'</h3>'+o.rows.map((r,i)=>s.episodes[i]?.saved?'':'<label>'+unit()+' '+(i+1)+'<textarea data-upcoming="'+i+'">'+safe(r.beat)+'</textarea></label>').join('')+btn(L('Save','Simpan'),'easy-future-save','primary')+btn(L('Cancel','Batal'),'easy-cancel-direct','quiet');return}
 if(a==='easy-future-save'){const o=series();$('editor').querySelectorAll('[data-upcoming]').forEach(el=>{const i=+el.dataset.upcoming;if(!s.episodes[i]?.saved&&el.value.trim())o.rows[i].beat=el.value.trim()});o.revision++;s.plan={text:planText(),planned_episode_count:n(),length_target:video()?targetSecs():'20 panel',rev:o.revision};$('review').close();if(s.step===11&&ep()&&!ep().saved){s.bundle=null;startBundle();s.easyPane='series'}render();return}
 if(a==='easy-series-approve'){const o=series();if(!o||o.pending||o.approved)return;o.approved=true;s.plan={text:planText(),planned_episode_count:n(),length_target:video()?targetSecs():'20 panel',rev:o.revision};s.direction={text:o.arc,rev:++s.projectRev};s.easyPane='';msg('assistant',L('Series roadmap approved. I will prepare Episode 1 using the approved story and identities.','Roadmap series disetujui. Saya siapkan Episode 1 berdasarkan cerita dan identitas yang disetujui.'));startBundle();return}
 if(a==='easy-cancel-direct'){render();return}
 if(a==='easy-save-direct'&&!series().approved){
 const o=series();$('editor').querySelectorAll('[data-plan]').forEach(el=>{const k=el.dataset.plan,v=el.value.trim();if(!v)return;if(k==='title')s.title=v;else if(k==='premise'||k==='arc')o[k]=v;else o.rows[+k].beat=v});s.idea=o.premise;o.revision++;render();return}
 if(a==='easy-apply-notes'||a==='easy-discard'){
 const o=series();if(!o.pending||o.approved)return;
 if(a==='easy-apply-notes'){for(const [k,v] of Object.entries(o.pending)){const target=k==='all'?o:o.rows[k],key=k==='all'?'feedback':'note';target[key]=[target[key],v].filter(Boolean).join(' · ')}o.revision++;msg('assistant',L('Directions added to the outline.','Arahan sudah masuk ke rencana cerita.'))}
 delete o.pending;render();return}
 if(a.startsWith('easy-part-')&&s.step===11){
 const el=$(s.view==='chat'?'actions':'editor').querySelector('[data-act="'+a+'"]').previousElementSibling;
 if(el.value.trim())updateBundle(bundleItem(a.slice(10)),el.value.trim());return}



 if(a==='easy-episode-revise'){s.easyPane='';startBundle(true);return}


 if(a==='easy-episode-confirm'){if(!s.bundle||s.step!==11||!series()?.approved)return;s.bundle.items.forEach(x=>{x.approved=true;x.stale=false});$('review').close();saveBundle(true);if($('review').open)$('review').close();s.plan={text:planText(),planned_episode_count:n(),length_target:video()?targetSecs():'20 panel',rev:series().revision};s.direction={text:series().arc,rev:s.projectRev};s.easyPane='';beginProduction();return}
 if(a==='easy-start'){s.easyPane='';beginProduction();return}
 if(a==='easy-open-plan'){if(productionNow())openTab('plan');return}
 if(a==='easy-accept-visual'){acceptInChat();return}
 if(a==='easy-open-cinema'){if(cinematic())openTab('visual',true);return}
 if(a==='easy-open-visual'){if(productionNow()?.steps[12]?.items?.length)openTab('visual');return}
 if(a==='easy-adjust-cost'){const el=document.querySelector('.easy-budget-picker');if(el)el.scrollIntoView({block:'start'});else $('guideBudgetOpen')?.click();return}
 if(a==='easy-confirm-prep'||a==='easy-confirm-final')return confirmChat(a.slice(13));
 if(a==='easy-final-revise'&&s.step===17){const p=productionNow();p.requestingNote=true;s.view='chat';render();$('message').focus();return}
 if(a==='easy-cancel-note'){productionNow().requestingNote=false;render();return}

 return previousRun(a)
};
const oldSend=$('sendform').onsubmit;
$('sendform').onsubmit=e=>{
 if(easy()&&s.project&&active()==='final'&&productionNow()?.requestingNote){
 e.preventDefault();const v=$('message').value.trim();if(!v)return;
 const p=productionNow();p.easyFinalNote=v;p.requestingNote=false;p.finished=false;$('message').value='';
 msg('user',v);msg('assistant',L('Revision noted. No files changed or credits spent.','Revisi dicatat. File dan saldo kredit belum berubah.'));render();return}
 if(easy()&&s.project&&active()==='production'&&[1,3].includes(prodPhase())){
 e.preventDefault();const v=$('message').value.trim();if(!v)return;
 const kind=prodPhase()===1?'prep':'final',{b,total,amount}=currentQuote(kind);
 msg('user',v);$('message').value='';
 const reply=/bujet|biaya|budget|kredit|credit|cost|price|sisa|left|berapa|how much|harga/i.test(v)?
 (!b.chosen?L('Choose a budget first to see the remaining credits.','Atur batas bujet dulu untuk melihat sisa kredit.'):
 L('This stage is estimated at ','Estimasi tahap ini ')+M(amount)+'. '+(kind==='prep'?L('After this stage ','Sisa setelah tahap ini ')+M(b.cap-amount)+'. ':'')+(total>b.cap?L('Over budget by ','Total melebihi bujet sebesar '):L('Projected balance after production ','Perkiraan sisa setelah produksi '))+M(Math.abs(b.cap-total))+'.'):
 L('This demo can explain costs. Use the buttons below to revise the plan, change your budget or approve this stage.','Demo ini bisa menjelaskan biaya. Gunakan tombol di kartu untuk meninjau rencana, mengubah bujet, atau menyetujui tahap ini.');
 const selected=[...document.querySelectorAll('[data-easy-lang]:checked')].map(x=>x.dataset.easyLang);
 msg('assistant',reply);render();document.querySelectorAll('[data-easy-lang]').forEach(x=>x.checked=selected.includes(x.dataset.easyLang));
 const answer=document.createElement('p');answer.className='easy-help';answer.setAttribute('role','status');answer.textContent=reply;$('actions').append(answer);answer.scrollIntoView({block:'nearest'});return
 }
 if(!easy()||!s.project||!(active()==='series'&&!series()?.approved||active()==='episode'&&s.step===11))return oldSend(e);
 e.preventDefault();const v=$('message').value.trim();if(!v)return;
 if(active()==='series'){
 const error=propose(v);if(error){$('message').setCustomValidity(error);$('message').reportValidity();return}
 msg('user',v);msg('assistant',L('Check the directions below before adding them.','Periksa dulu arahan di bawah sebelum memasukkannya ke rencana.'));
 }else{
 const id=/dialog|naskah|script/i.test(v)?'script':/karakter|tokoh|character/i.test(v)?'characters':/scene|adegan|shot|panel/i.test(v)?'scenes':/lokasi|location/i.test(v)?'locations':/gaya|style/i.test(v)?'style':/kontinuitas|continuity/i.test(v)?'continuity':'story';
 const x=bundleItem(id);msg('user',v);updateBundle(x,x.text+'\n'+L('Direction — ','Arahan — ')+v)
 }
 $('message').value='';render();document.querySelector('.proposal')?.scrollIntoView({block:'nearest'});
};
$('message').addEventListener('input',()=>$('message').setCustomValidity(''));

// A background tab can miss the storage event. Only refresh on an actual review change.
let lastVisual=null;
function checkReturn(){
 if(!easy()||!s.project||!productionNow()||active()!=='production')return;
 const v=visualState(),stamp=JSON.stringify([rk(scope()),v?.revision,v?.framesAccepted,v?.approved,v?.animatic]);
 if(stamp!==lastVisual){lastVisual=stamp;render()}
}
window.addEventListener('focus',checkReturn);
window.addEventListener('pageshow',checkReturn);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkReturn()});
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.channel==='cw-production-review'&&s.project&&e.data.key===rk(scope()))checkReturn()});
window.addEventListener('storage',e=>{if(!easy()||!s.project||!productionNow())return;const q=scope();if(e.key===pk(q)){const r=planState();if(r){const p=productionNow();if(p.easyPrepSignature&&p.easyPrepSignature!==r.revision){for(const i of [12,13,14,15,16])if(p.steps[i])p.steps[i].stale=true;p.finished=false;p.stage=12;s.step=12;}if(r.approved&&!p.easyPlanAnnounced){p.easyPlanAnnounced=true;msg('assistant',L('Keyframe plan approved. Review the preparation estimate next.','Rencana keyframe disetujui. Berikutnya review estimasi persiapan.'))}else if(!r.approved)p.easyPlanAnnounced=false;render()}}if(e.key===rk(q)||e.key===bk(q)){if(e.key===rk(q)&&productionNow().easyVisualRevision&&visualState()?.revision!==productionNow().easyVisualRevision){productionNow().finished=false;productionNow().stage=14;s.step=14}render()}});

// Post-motion fixture. No provider, personal media, or billing requests.
const reviewCases=()=>[
 ['00:10–00:15',L('Seating & table','Posisi duduk dan meja'),L('The table looks smaller and both actors sit too close.','Meja tampak mengecil dan posisi duduk terlalu dekat.'),L('Match the approved wide shot. Exclude rejected staging.','Ikuti posisi awal di master yang disetujui. Singkirkan komposisi yang ditolak.'),'M08 v003',true],
 ['00:27–00:33',L('Face continuity','Konsistensi wajah'),L('Naomi looks different as she turns. Check angle and expression.','Wajah Naomi terlihat berubah saat menoleh. Periksa sudut dan ekspresinya.'),L('Compare the approved portrait and Pilot A. Check approved framing before any new take.','Bandingkan potret acuan dan Pilot A. Cek framing yang disetujui sebelum mengambil ulang.'),'Pilot A',true],
 ['00:26.18–28.34',L('Dialogue sync','Sinkronisasi bibir'),L('Sync unverified. Check speech against mouth movement throughout.','Sinkronisasi belum terverifikasi. Cocokkan suara dan gerak bibir sepanjang kalimat.'),L('Align picture to the original voice. Listen again at normal speed.','Selaraskan gambar dengan suara asli. Periksa lagi pada kecepatan normal.'),'WAV · 24 fps',false],
 ['00:50–00:54',L('Gaze & continuity','Tatapan dan kontinuitas'),L('Naomi looks toward the camera. A dark shoulder enters the shot.','Naomi menatap ke arah kamera. Bahu gelap muncul di depan.'),L('Keep her looking at Ethan. Use a clean angle through the final smile.','Pertahankan tatapan ke Ethan. Gunakan sudut tanpa bahu di depan hingga senyum terakhir.'),'R5.2',true]
];
function cutState(){if(productionNow()?.autoVideo)return;
 const t=productionNow()?.steps?.[14];
 if(!video()||!t?.items?.length||t.stale||!(s.step===17||s.step===14&&!easy()))return;
 const d=t.directorCheck??={index:0,decisions:{},version:1};
 d.spent??=0;d.takes??={};d.until??=Date.now()+850;
 return d;
}
const pendingCut=d=>d&&reviewCases().some((_,i)=>!['keep','checked'].includes(d.decisions[i]));
function cutPanel(d){
 const rows=reviewCases(),i=d.index,[time,title,issue,fix,ref,paid]=rows[i],status=d.decisions[i],done=rows.filter((_,j)=>['keep','checked'].includes(d.decisions[j])).length;
 const control=(a,label,css='soft')=>btn(label,'cut-'+a,css);
 if(d.until>Date.now()){
  setTimeout(()=>{if(s.project&&cutState()===d)render()},d.until-Date.now()+20);
  return '<section class="card cutQA" role="status">✦ GPT · '+L('Simulation · AI Director automatically checking the cut, faces and dialogue…','Simulasi · AI Director otomatis memeriksa shot, wajah dan dialog…')+'</section>'
 }
 const balance=50-d.spent;
 return '<section class="card cutQA" aria-label="AI Director"><div class="cutTop"><strong>✦ '+L('Automatic AI Director review','Review otomatis AI Director')+'</strong><small>GPT · '+L('Simulation','Simulasi')+'</small></div><p>'+L('After video generation · EP02 example only. No analysis, media changes or charges.','Setelah video dibuat · Contoh EP02. Tidak ada analisis aktual, perubahan media atau biaya.')+'</p><p>'+L('Demo balance','Saldo simulasi')+' · '+balance+L(' credits. Every paid edit needs your approval.',' kredit. Setiap revisi berbayar perlu persetujuan Anda.')+'</p><div role="status"><b>'+done+'/4 '+L('reviewed','ditinjau')+'</b> · '+(done===4?L('Ready for your final decision','Siap untuk keputusan akhir'):L('Check before approval','Periksa sebelum menyetujui'))+'</div><div class="cutNav">'+rows.map(([t,name],j)=>'<button type="button" aria-pressed="'+(i===j)+'" data-act="cut-'+j+'"><small>'+(['keep','checked'].includes(d.decisions[j])?'✓ ':'')+t+'</small>'+name+'</button>').join('')+'</div><div class="cutFocus" tabindex="-1"><strong>'+title+' · '+ref+'</strong><p>'+issue+'</p><p><b>'+L('Suggested edit','Saran revisi')+'</b> · '+fix+'</p>'+
 (status==='quote'?'<p><b>'+time+' · V1 · '+L('One new take · 12 demo credits','Satu take baru · 12 kredit simulasi')+'</b></p><p>'+(balance>=12?L('Remaining after approval','Sisa setelah persetujuan')+' · '+(balance-12):L('Insufficient credits','Kredit tidak cukup'))+' · '+L('No automatic retries. Restoring the original does not refund credits.','Tanpa percobaan ulang otomatis. Memulihkan versi awal tidak mengembalikan kredit.')+'</p>':status==='plan'?'<p>'+L('One shot only. Keep all other footage and audio.','Hanya satu shot. Pertahankan klip lain dan audio.')+' '+(paid?L('Try reuse first. If a new take is needed, get a quote and separate approval.','Coba footage lama dulu. Klip baru perlu estimasi dan persetujuan biaya terpisah.'):L('Local trim · 0 new generation credits.','Edit lokal · 0 kredit generasi baru.'))+'</p>':status==='compare'?'<p>'+L('Before','Sebelum')+' · V1 → '+L('Candidate','Kandidat')+' V'+d.takes[i]+' · '+L('Automatic recheck complete (simulation). Verify both cuts, speech and expression.','Cek ulang otomatis selesai (simulasi). Verifikasi kedua transisi, ucapan dan ekspresi.')+'</p>':status?'<p>'+ (status==='keep'?L('Original retained','Versi awal dipertahankan'):L('Revision reviewed','Revisi ditinjau'))+'</p>':'')+
 '<div class="cutActions">'+(status==='quote'?control('undo',L('Decline · no charge','Tolak · tanpa biaya'))+(balance>=12?control('approve-'+d.token,L('Approve 12 credits & revise','Setujui 12 kredit & revisi'),'primary'):''):status==='plan'?(paid?control('quote',L('Review cost','Tinjau biaya'),'primary'):control('try',L('Simulate local fix · 0 credits','Simulasikan edit lokal · 0 kredit'),'primary'))+control('undo',L('Cancel','Batal')):status==='compare'?control('check',L('Confirm recheck','Konfirmasi cek ulang'),'primary')+control('undo',L('Restore original','Pulihkan versi awal')):status?control('undo',L('Reopen','Tinjau ulang')):control('plan',L('Review fix & cost','Lihat revisi & biaya'),'primary')+control('keep',L('Keep original','Pertahankan versi awal')))+
 (status&&done<4&&['keep','checked'].includes(status)?control('next',L('Next finding','Temuan berikutnya')):'')+'</div></div></section>'
}
const beforeCutRender=render;
render=function(){
 beforeCutRender();
 if(!s.project||easy()&&active()!=='final')return;
 const d=cutState();if(!d||productionNow().finished&&!productionNow().previewAgain)return;
 document.querySelectorAll('.cutQA').forEach(el=>el.remove());
 const root=$(s.view==='chat'?'actions':'editor');
 root.insertAdjacentHTML('afterbegin',cutPanel(d));
 if(!d.seen){d.seen=true;requestAnimationFrame(()=>root.querySelector('.cutQA')?.scrollIntoView({block:'start'}))}
 if(pendingCut(d))document.querySelectorAll('[data-act="production-export"],[data-act="production-next"]').forEach(b=>b.disabled=true);
 
};
const beforeCutRun=run;
run=function(a){
 const d=s.project&&cutState();
 if(d&&a.startsWith('cut-')){
  const op=a.slice(4),i=d.index;
  if(d.until>Date.now())return;
  const paid=reviewCases()[i][5],state=d.decisions[i];
  if(/^[0-3]$/.test(op)){if(state==='quote')delete d.decisions[i];d.index=Number(op)}
  else if(op==='next')d.index=Math.max(0,reviewCases().findIndex((_,j)=>!['keep','checked'].includes(d.decisions[j])));
  else if(op==='undo')delete d.decisions[i];
  else if(op==='plan'||op==='keep')d.decisions[i]=op;
  else if(op==='quote'&&paid&&state==='plan'){d.token=i+'-'+d.version+'-'+Date.now();d.decisions[i]='quote'}
  else if((!paid&&op==='try'&&state==='plan')||(paid&&state==='quote'&&d.token&&op==='approve-'+d.token&&d.spent+12<=50)){
   delete d.token;if(paid)d.spent+=12;
   d.decisions[i]='compare';d.takes[i]=++d.version;d.until=Date.now()+750;
  }
  else if(op==='check'&&d.decisions[i]==='compare')d.decisions[i]='checked';
  productionNow().finished=false;render();snapshot();
  document.querySelector('.cutFocus')?.focus();return;
 }
 if(pendingCut(d)&&['production-export','production-next'].includes(a)){document.querySelector('.cutFocus')?.focus();return}
 return beforeCutRun(a);
};
const cutQuery=new URLSearchParams(location.search);
if(!embedded&&cutQuery.has('directorReview')){
 keyframeSample({depth:cutQuery.get('directorReview'),uiLang:cutQuery.get('lang')});
 s.title='Naomi & Ethan';s.episodes.push({...clone(ep()),id:'demo-post-ep-2',title:'Episode 2',targetSecs:60});s.episode=1;s.targetSecs=60;s.view=innerWidth<760?'chat':'split';s.easyPane='final';
 const p=productionNow();p.stage=s.step=17;p.languages=['id','en'];
 for(let i=12;i<=16;i++)p.steps[i]={items:[{id:'demo',title:'EP02',text:'Demo',approved:true}],approved:true,stale:false,model:'auto'};
 s.chat=[];msg('assistant',L('Video simulation complete. Review the four sample findings before export.','Simulasi video selesai. Tinjau empat contoh temuan sebelum ekspor.'));
}

// Auto Director: a single episode, one explicit simulated authorization. Photos never enter snapshots.
let draft=null, job=null, timer=0, photoSet=[], previewId='', mediaDraft;
const style=document.createElement('style');
style.textContent=`
body.autoBrief #layout,body.autoBrief #steps,body.autoBrief .views,body.autoBrief #guideBudgetRow,body.autoBrief .mode-hint,body.autoBrief .easy-budget-picker{display:none!important}
#autoPanel{box-sizing:border-box;max-width:730px;margin:12px auto 32px;border:1px solid #ded7eb;border-radius:16px;background:white;padding:clamp(14px,3vw,26px);display:grid;gap:15px;color:#241a38;line-height:1.5;overflow-wrap:anywhere}
#autoPanel *{box-sizing:border-box;min-width:0}
#autoPanel h2,#autoPanel p{margin:0}
#autoPanel label{display:grid;gap:5px;font-weight:600}
#autoPanel small{font-size:13px;font-weight:400;color:#655974}
#autoPanel input,#autoPanel textarea,#autoPanel select{width:100%;font:inherit;font-weight:400;border:1px solid #d8d1e2;border-radius:9px;padding:10px;background:white}
#autoPanel textarea{min-height:100px;resize:vertical}
#autoPanel .apair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:12px}
#autoPanel button{min-height:44px;white-space:normal}
#autoPanel .afile{border:1px dashed #bba2df;background:#fcf9ff;border-radius:10px;padding:12px;cursor:pointer;position:relative}
#autoPanel .afile:focus-within{outline:2px solid #7431b5}
#autoPanel .afile input{position:absolute;inset:0;opacity:0;cursor:pointer}
#autoPanel img{width:52px;height:60px;object-fit:cover;border-radius:6px;margin:3px}
#autoPanel .atotal{padding:14px;background:#f6f0ff;border-radius:10px;display:grid;gap:5px}
#autoPanel progress{width:100%;accent-color:#7827cd}
#autoPanel button:disabled{opacity:.5}
#autoPanel .aerror{color:#a23325}
.autoFilm{display:grid;gap:10px;padding:14px;background:#f6f0ff;border-radius:12px;overflow-wrap:anywhere}
.autoFilm canvas{width:100%;max-width:235px;max-height:48vh;object-fit:contain;justify-self:center}
.autoFilm input{width:100%;min-width:0;accent-color:#792bd1}
.autoFilm button{min-height:44px}
`;document.head.append(style);
function releasePhotos(){photoSet.forEach(x=>URL.revokeObjectURL(x.url));photoSet=[]}
function drawBrief(panel){
 const b=s.productionBudget||CWBudget.initial(s.format,targetSecs());
 if(mediaDraft!==s||draft?.format!==s.format){releasePhotos();mediaDraft=s;draft={format:s.format,idea:s.idea||$('message').value,sec:b.duration||targetSecs(),tier:b.tier,limit:b.chosen?b.cap:null}}
 const d=draft;
 panel.innerHTML='<div><small>✦ Auto Director · '+safe(formatLabel())+'</small><h2>'+L('What should your video be about?','Video apa yang ingin kamu buat?')+'</h2></div>'+
 '<label>'+L('Your idea','Ide kamu')+'<textarea id="autoIdea" required maxlength="4000" placeholder="'+L('Two friends meet again in a restaurant on a rainy night…','Dua sahabat bertemu kembali di restoran saat hujan…')+'"></textarea></label>'+
 '<div><small>'+L('Optional references · use photos you have permission to use. Local preview only.','Referensi opsional · gunakan foto yang diizinkan. Hanya untuk pratinjau lokal.')+'</small><div class="apair">'+['cast','place'].map((key,i)=>'<div><label class="afile">＋ '+(i?L('Location photos','Foto lokasi'):L('Character photos','Foto karakter'))+'<input type="file" multiple accept="image/png,image/jpeg,image/webp" id="auto-'+key+'"><small>JPG, PNG, WebP · 10 MB / '+L('photo','foto')+'</small><span id="show-'+key+'"></span></label><button type="button" hidden id="clear-'+key+'">'+L('Remove photos','Hapus foto')+'</button></div>').join('')+'</div></div>'+
 '<div class="apair"><label>'+L('Maximum credits · 1 video','Batas kredit · 1 video')+'<input id="autoCap" type="number" min="1" step="1" required></label><label>'+L('Duration in seconds','Durasi dalam detik')+'<input id="autoSec" type="number" min="5" max="600" step="1" required></label></div>'+
 '<div class="atotal"><strong id="autoQuote"></strong><small id="autoBalance"></small><details><summary>'+L('Production options','Pilihan produksi')+'</summary><label>'+L('Quality','Kualitas')+'<select id="autoTier"><option value="economy">'+L('Economy','Ekonomi')+'</option><option value="standard">'+L('Standard','Standar')+'</option><option value="premium">Premium</option></select></label><div id="autoCosts"></div></details></div>'+
 '<p id="autoError" class="aerror" role="alert"></p><small>'+L('One approval covers the script, images, voice, cinematic checks, video, soundtrack and subtitles for this video only. Stops at your limit. No automatic publishing. Demo only, no charge.','Satu persetujuan mencakup naskah, gambar, suara, pemeriksaan sinematik, video, musik dan subtitle untuk satu video ini. Berhenti di batas bujet. Tidak terbit otomatis. Simulasi tanpa biaya.')+'</small>'+
 '<button type="submit" class="primary" id="autoStart"></button>';
 const idea=$('autoIdea'),sec=$('autoSec'),cap=$('autoCap'),tier=$('autoTier'),go=$('autoStart');
 idea.value=d.idea;sec.value=d.sec;tier.value=d.tier;
 cap.value=d.limit??CWBudget.estimate(s.format,d.sec,d.tier).total;
 function sync(){
 d.idea=idea.value;d.sec=sec.valueAsNumber;d.tier=tier.value;
 const valid=sec.validity.valid&&cap.validity.valid&&Number.isSafeInteger(cap.valueAsNumber);
 const q=CWBudget.estimate(d.format,d.sec,d.tier),left=cap.valueAsNumber-q.total;
 $('autoQuote').textContent=valid?L('Estimate · ','Estimasi · ')+M(q.total):L('Check duration and maximum credits.','Periksa durasi dan batas kredit.');
 $('autoBalance').textContent=valid?(left<0?L('Over budget by ','Melebihi bujet '):L('Estimated remainder · ','Perkiraan sisa · '))+M(Math.abs(left)):'';
 $('autoBalance').className=left<0?'aerror':'';
 $('autoCosts').textContent=q.lines.map(x=>L(...x.name)+' '+x.cr).join(' · ');
 go.textContent=L('Approve & create video','Setujui & buat video')+(valid?' · '+L('up to ','maks. ')+M(+cap.value):'');
 go.disabled=!valid||left<0||!d.idea.trim()||photoSet.some(x=>!x.ready);
 return {format:d.format,duration:d.sec,tier:d.tier,cap:+cap.value,estimate:q.total,chosen:true}
 }
 for(const key of ['cast','place']){
 const file=$('auto-'+key),clear=$('clear-'+key),container=$('show-'+key);
 function display(){const items=photoSet.filter(x=>x.key===key);clear.hidden=!items.length;container.replaceChildren(...items.map(x=>{const img=new Image();img.alt=x.name;img.onload=()=>{x.ready=true;if(panel.isConnected)sync()};img.onerror=()=>{x.ready=false;if(panel.isConnected){$('autoError').textContent=L('Unreadable image. Remove or replace it.','Foto tidak terbaca. Hapus atau ganti.');sync()}};img.src=x.url;x.img=img;return img}));sync()}
 clear.onclick=()=>{photoSet=photoSet.filter(x=>{if(x.key!==key)return true;URL.revokeObjectURL(x.url);return false});file.value='';$('autoError').textContent='';display()};
 file.onchange=()=>{const files=[...file.files];if(files.some(x=>!/^image\/(jpeg|png|webp)$/.test(x.type)||x.size>10485760)){file.value='';$('autoError').textContent=L('Use JPG, PNG or WebP up to 10 MB.','Gunakan JPG, PNG atau WebP maksimal 10 MB.');return}
 $('autoError').textContent='';photoSet.push(...files.map(x=>({key,name:x.name,url:URL.createObjectURL(x),ready:false})));file.value='';display()};display()
 }
 cap.oninput=()=>{d.limit=cap.value;sync()};idea.oninput=sync;sec.oninput=sync;tier.onchange=sync;sync();
 panel.onsubmit=e=>{e.preventDefault();const quote=sync();if(job||s.project||go.disabled)return;
 job={owner:s,id:Date.now(),quote,idea:d.idea.trim(),references:photoSet.map(x=>x.key),index:0};render()}
}
function runAuto(panel,j){
 const stages=[L('Story and script','Cerita dan naskah'),L('Keyframes and dialogue','Keyframe dan dialog'),L('Cinematic timing and continuity','Timing sinematik dan kontinuitas'),L('Video, music and subtitles','Video, musik dan subtitle'),L('Final quality check','Pemeriksaan kualitas akhir')];
 panel.innerHTML='<strong>✦ Auto Director · '+L('Simulation','Simulasi')+'</strong><p aria-live="polite" id="autoPhase"></p><progress max="5"></progress><small>'+L('Limit · ','Batas · ')+M(j.quote.cap)+'</small><button type="button">'+L('Cancel','Batalkan')+'</button>';
 const cancel=()=>{clearTimeout(timer);job=null;render()};
 panel.querySelector('button').onclick=cancel;
 function tick(){
 if(job!==j||!panel.isConnected||j.owner!==s)return;
 if(j.index<stages.length){$('autoPhase').textContent=stages[j.index];panel.querySelector('progress').value=++j.index;timer=setTimeout(tick,690);return}
 const b=j.quote,q=CWBudget.estimate(s.format,b.duration,b.tier);
 if(s.project||s.format!==b.format||q.total!==b.estimate||q.total>b.cap||cwDirector()!=='auto'){cancel();if($('autoError'))$('autoError').textContent=L('Estimate changed. Review before restarting.','Estimasi berubah. Periksa kembali sebelum memulai.');return}
 const depth=s.depth,history=s.chat.slice();job=null;previewId=j.id;
 s.idea=j.idea;s.mode='idea';s.seriesCount=1;s.targetSecs=b.duration;s.productionBudget=b;s.depth='easy';s.preferencesConfirmed=true;s.question='ready';prefs();
 run('create');ensureSeries();series().approved=true;s.easyPane='';startBundle();s.plan={text:planText(),planned_episode_count:1,length_target:b.duration,rev:1};
 s.bundle.items.forEach(x=>{x.approved=true;x.stale=false});saveBundle(true);beginProduction();
 const p=productionNow();ep().productionBudget=b;ep().directorChoice='auto';p.autoVideo={id:j.id,quote:b,references:j.references,idea:j.idea,source:p.source};
 for(let i=12;i<=16;i++)p.steps[i]={items:productionItems(i).map(x=>({...x,approved:true})),approved:true,stale:false,model:'auto'};
 p.stage=s.step=17;s.depth=depth;s.easyPane='final';s.chat=history;msg('user',j.idea);msg('assistant',L('Your video preview is ready. No credits spent.','Pratinjau video siap. Tidak ada kredit yang terpakai.'));draft=null;render();snapshot()
 }
 clearTimeout(timer);tick()
}
function autoPlayer(v){
 const host=$(s.view==='chat'?'actions':'editor'),p=productionNow();
 if(!host||p.finished&&!p.previewAgain)return;
 const b=v.quote,box=document.createElement('section');box.className='autoFilm';
 box.innerHTML='<strong>'+L('Video preview · simulation','Pratinjau video · simulasi')+'</strong><canvas width="540" height="960"></canvas><input type="range" aria-label="'+L('Seconds','Detik')+'" min="0" max="'+b.duration+'" step="0.1" value="0"><button type="button"></button><small>'+L('Silent storyboard using your idea and local references. No AI rendering.','Storyboard tanpa suara dari ide dan referensi lokal. Tanpa render AI.')+'</small><b>'+L('Estimate · ','Estimasi · ')+M(b.estimate)+'</b><span>'+L('Limit · ','Batas · ')+M(b.cap)+' · '+L('Remaining · ','Sisa · ')+M(b.cap-b.estimate)+'</span>';
 host.prepend(box);const c=box.querySelector('canvas'),ctx=c.getContext('2d'),seek=box.querySelector('input'),play=box.querySelector('button');
 const photos=v.id===previewId?photoSet.filter(x=>x.ready):[],words=v.idea.split(/\s+/),chunks=[];
 for(let i=0;i<words.length;i+=9)chunks.push(words.slice(i,i+9).join(' '));
 let pos=0,last=0,playing=false,raf=0;
 function paint(){
 const f=pos/b.duration,idx=Math.min(chunks.length-1,Math.floor(f*chunks.length)),photo=photos[Math.min(photos.length-1,Math.floor(f*photos.length))]?.img;
 let g=ctx.createLinearGradient(0,0,540,960);g.addColorStop(0,'#352056');g.addColorStop(.52,'#b06f9f');g.addColorStop(1,'#271734');ctx.fillStyle=g;ctx.fillRect(0,0,540,960);
 if(photo){const k=Math.max(540/photo.naturalWidth,960/photo.naturalHeight);ctx.drawImage(photo,(540-photo.naturalWidth*k)/2,(960-photo.naturalHeight*k)/2,photo.naturalWidth*k,photo.naturalHeight*k)}
 else{ctx.fillStyle='#ffe1c0';ctx.beginPath();ctx.arc(290+80*f,340-55*f,104,0,Math.PI*2);ctx.fill();for(let i=0;i<3;i++){ctx.fillStyle=['#754e80','#523965','#302345'][i];ctx.beginPath();ctx.moveTo(0,600+75*i);ctx.quadraticCurveTo(240,300+200*i,540,550+74*i);ctx.lineTo(540,960);ctx.lineTo(0,960);ctx.fill()}}
 ctx.fillStyle='rgba(21,12,40,.48)';ctx.fillRect(0,0,540,960);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 21px sans-serif';ctx.fillText('CASTLEWORLD   /   AUTO DIRECTOR',270,80);ctx.font='bold 38px sans-serif';
 let line='',y=580;for(const word of chunks[idx].split(' ')){if(line&&ctx.measureText(line+' '+word).width>445){ctx.fillText(line,270,y,450);line='';y+=46}line=(line+' '+word).trim()}ctx.fillText(line,270,y,450);
 seek.value=pos;play.textContent=(playing?L('Pause','Jeda'):L('Play','Putar'))+' · '+Math.floor(pos)+' / '+b.duration+' s'
 }
 function frame(t){if(!box.isConnected||!playing)return;if(last)pos=Math.min(b.duration,pos+(t-last)/1000);last=t;if(pos>=b.duration)playing=false;paint();if(playing)raf=requestAnimationFrame(frame)}
 play.onclick=()=>{cancelAnimationFrame(raf);if(pos>=b.duration)pos=0;playing=!playing;last=0;paint();if(playing)raf=requestAnimationFrame(frame)};
 seek.oninput=()=>{pos=+seek.value;paint()};paint();if(!p.autoSeen){p.autoSeen=true;requestAnimationFrame(()=>box.scrollIntoView({block:'start'}))}
}
const normalRender=render;
render=function(){
 $('autoPanel')?.remove();document.querySelectorAll('.autoFilm').forEach(x=>x.remove());document.body.classList.remove('autoBrief');
 normalRender();
 if(!s.project&&s.formatChosen&&video()&&cwDirector()==='auto'&&$('directorChoice')){
 document.querySelector('.easy-budget-picker')?.remove();document.body.classList.add('autoBrief');
 const panel=document.createElement('form');panel.id='autoPanel';$('directorChoice').after(panel);
 if(job&&job.owner===s){$('directorChoice').querySelector('select').disabled=true;$('modebar').querySelectorAll('button').forEach(x=>x.disabled=true);runAuto(panel,job)}else{job=null;drawBrief(panel)}
 }else if(s.project&&s.step===17&&productionNow()?.autoVideo&&(!easy()||active()==='final')&&!productionNow()?.requestingNote)autoPlayer(productionNow().autoVideo);
};
render();
})();
