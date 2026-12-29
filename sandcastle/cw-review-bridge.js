/* Studio shell integration. Persistent prototype state is isolated by episode revision. */
(()=>{
'use strict';
const L=(en,id)=>document.documentElement.lang==='id'?id:en;
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const key=q=>'cw.review.v2:'+JSON.stringify([q.project,q.episode,String(q.rev)]),bkey=q=>'cw.episode-budget.v2:'+JSON.stringify([q.project,q.episode]);
const originalAPGet=apGet,originalAPBtn=apBtn,prevAPEdit=apEdit;
function toAP(b,base){return {...base,i:b.tier==='economy'?0:b.tier==='premium'?3:1,max:b.cap,reviewBudget:b,chosen:b.chosen}}
function fromAP(b,format='drama'){let tier=b.i===0?'economy':b.i===3||b.i===2?'premium':'standard';return {...CWBudget.initial(format,b.reviewBudget?.duration||60),...b.reviewBudget,tier,cap:b.max,chosen:b.chosen??!!b.reviewBudget}}
function scopeFor(works=false){let q=works?{project:'project-aurora',episode:'ep-2',rev:1,label:'Episode 2 — Hidden Clues'}:cwProdScope();if(!q.project||!q.episode)return {project:'naomi-ethan-demo',episode:'ep-02',rev:1,label:'Bagaimana Kalau Gagal Lagi?',series:'Naomi & Ethan',format:'drama',duration:60};const p=v31ProjectIndexState().projects.find(p=>p.id===q.project),v=q.project===v31ProjectIndexState().active?S.v31:S.v31ProjectState?.[q.project];const e=v?.storyFlow?.episodes?.find(x=>x.id===q.episode);return {...q,label:e?.title||q.label||q.episode,series:p?.name||'Aurora Adventures',format:p?.guidedFormat||v?.mode||p?.mode||'drama',duration:e?.targetSecs||v?.guidedLocal?.targetSecs||60}}
function budgetFor(q){const p=read(bkey(q));if(p)return p;if(q.project==='naomi-ethan-demo')return {...CWBudget.initial('drama',60),chosen:true};const v=q.project===v31ProjectIndexState().active?S.v31:S.v31ProjectState?.[q.project],b=v?.apEpisodes?.[q.episode]||v?.apDefault||originalAPGet();return {...fromAP(b,q.format),format:q.format,duration:q.duration}}
window.CWReviewOpen=function(adv=false,works=false,direct=false,extra={}){const q=extra.scope||scopeFor(works),b=budgetFor(q),t=cwProdTotals(cwProdRuns().filter(r=>r.project===q.project&&r.episode===q.episode));const params=new URLSearchParams({...q,mode:adv?'advanced':'easy',lang:document.documentElement.lang,cap:String(b.cap),tier:b.tier,chosen:String(b.chosen),spent:String(q.project==='naomi-ethan-demo'?37:t.spent),reserved:String(q.project==='naomi-ethan-demo'?7:t.reserved),tab:extra.tab||'grid'});if(b.chosen)put(bkey(q),b);const url='production-review.html?v=20261224-easy-series-05&'+params.toString();if(direct){location.href=url;return}const win=window.open(url,'_blank');if(!win){location.href=url}};
kfOpen=(adv=false,works=false)=>window.CWReviewOpen(adv,works);
apOptions[1][0]='Standard';apOptions[3][0]='Premium';apOptions[3][1]=1500;
apGet=function(setup){const q=scopeFor();const old=originalAPGet(setup);if(setup?.budget)return setup.budget;if(setup?.kind==='series')return old;const b=read(bkey(q));return b?toAP(b,old):old};
apBtn=function(b){return '<button type="button" class="apOpen" data-ap-open aria-haspopup="dialog"><strong>'+L('Episode production budget','Anggaran produksi episode')+'</strong><span>'+CWBudget.modes[fromAP(b).tier].name[document.documentElement.lang==='id'?1:0]+' · '+CWBudget.money(b.max)+'</span></button>'};
apEdit=function(b,adv,save){const q=scopeFor(),old=b.reviewBudget||fromAP(b,q.format);CWBudget.modal({format:old.format||q.format,duration:old.duration||q.duration,budget:old,lang:document.documentElement.lang,advanced:adv,onApply:x=>{const next=toAP(x,b);if(q.project!=='naomi-ethan-demo')put(bkey(q),x);save(next)}})};
function ready(q){const r=read(key(q));return r?.approved===true&&r.animatic===true&&r.review9?.ok===true}
function forecast(q){const b=budgetFor(q),t=cwProdTotals(cwProdRuns().filter(r=>r.project===q.project&&r.episode===q.episode));return {remaining:b.cap-t.spent-t.reserved,budget:b}}
const approveGen=cwAssistGenConfirm;
cwAssistGenConfirm=function(){const g=cwAssistGenState(),q=g.quote;if(q&&['Video clip','Micro-drama episode'].includes(q.kind)){const sc={...scopeFor(),...q.scope};if(!ready(sc)){notify(L('Review keyframes, transitions, sound and animatic before confirming video.','Review keyframe, transisi, suara dan animatic sebelum konfirmasi video.'));window.CWReviewOpen(!!v31init().detail);return}if(!forecast(sc).budget.chosen||q.cap>forecast(sc).remaining){notify(L('Episode cap exceeded or not set. Review the budget before video.','Batas episode terlampaui atau belum ditetapkan. Review bujet sebelum video.'));return}}return approveGen()};
const creditAction=cwCreditAction;cwCreditAction=function(act,value,el){if(act==='cw-credit-approve'&&v31init().mode!=='webtoon'){const q=scopeFor(),b=forecast(q);if(!ready(q)){notify(L('Complete visual, sound and timed animatic review first.','Selesaikan review visual, suara, dan animatic dulu.'));window.CWReviewOpen(!!v31init().detail);return}if(!b.budget.chosen||cwEstimate()>b.remaining){notify(L('Set an adequate episode cap before video.','Tetapkan batas episode yang cukup sebelum video.'));return}}return creditAction(act,value,el)};

window.CWOpenRoute=function(advanced,lang){
if(window.CWRouteDemo)return window.CWRouteDemo(advanced,lang);
const el=document.createElement('script');el.src='cw-route-demo.js?v=29dec1';
el.onload=()=>window.CWRouteDemo(advanced,lang);
el.onerror=()=>alert(lang==='id'?'Simulasi belum tersedia':'Simulation unavailable');
document.body.append(el)
};

if(/^#dry-run-(easy|advanced)$/.test(location.hash))window.CWOpenRoute(location.hash.endsWith('advanced'),new URLSearchParams(location.search).get('lang')||document.documentElement.lang);
const prevPanel=cwAssistGenPanel;cwAssistGenPanel=function(){let h=prevPanel();const q=scopeFor(),r=read(key(q)),b=forecast(q);return (q.format==='webtoon'?'':'<div class="cwBudgetLink"><div><strong>AI Director · Dry Run</strong><small>'+L('Compare sample costs before video','Bandingkan biaya contoh sebelum video')+'</small></div><button type="button" onclick="CWOpenRoute(!!v31init().detail,document.documentElement.lang)">'+L('Simulate','Simulasikan')+'</button></div>')+h.replace('Review keyframe demo','Review storyboard').replace('Keyframes &amp; asset reuse ›','Review storyboard · keyframes').replace('Review sources · Preview timing',L('Open new tab · keyframe, transition & sound review','Buka tab baru · review keyframe, transisi & suara'))+((q.project!=='naomi-ethan-demo'&&q.format!=='webtoon')?'<div class="cwBudgetLink"><div><strong>'+L('Pre-motion review','Review sebelum motion')+'</strong><small>'+L('Remaining episode cap','Sisa batas episode')+': '+CWBudget.money(b.remaining)+' · '+(ready(q)?L('Creative plan approved','Rencana kreatif disetujui'):L('Review required','Review diperlukan'))+'</small></div><button onclick="CWReviewOpen(!!v31init().detail)">'+L('Open review','Buka review')+'</button></div>':'')};
const oldProposal=cwProductionProposal;cwProductionProposal=function(ep,plan){let h=oldProposal(ep,plan),q=scopeFor(),r=read(key(q));return h.replace('Review keyframe demo',L('Review storyboard in new tab','Review storyboard di tab baru')).replace('Prepare and validate detailed images and ambience before video generation.',L('Approve keyframes, dialogue, transitions, sound and timed animatic before a separate video-generation quote.','Setujui keyframe, dialog, transisi, suara dan animatic sebelum quote generate video terpisah.'))+'<div class="cwBudgetLink">'+(ready(q)?L('Creative approval saved; separate generation authorization still required.','Approval kreatif tersimpan; otorisasi generate terpisah tetap diperlukan.'):L('Review required before motion.','Review diperlukan sebelum motion.'))+'</div>'};
const originalCrRow=crRow;crRow=function(project,ep){const old=originalCrRow(project,ep);if(!old)return old;const q={project,episode:ep.id,rev:ep.revision||1},r=read(key(q));if(!r)return old;const b=budgetFor({...q,format:'drama',duration:60});const approved=r.frames.filter(x=>x.status==='approved').length,missing=r.frames.filter(x=>x.status==='missing').length,pending=r.frames.filter(x=>x.status==='revision').length;return '<div class="crCheckpoint"><small>'+L('Keyframe review','Review keyframe')+' · '+approved+'/'+r.frames.length+' '+L('approved','disetujui')+' · '+missing+' '+L('missing','belum ada')+' · '+pending+' '+L('revisions','revisi')+' · '+L('Remaining','Sisa')+' '+CWBudget.money(b.cap-r.spent-r.reserved)+'</small><button type="button" onclick="CWReviewOpen(!!v31init().detail,true)">'+L('Resume Production','Lanjutkan Produksi')+'</button><button type="button" data-resume-ep>'+L('Budget recovery demo','Demo pemulihan bujet')+'</button></div>'};
const originalRender=render;render=function(){originalRender();const main=document.querySelector('.main');if(S.persona==='creator'&&S.page==='Works'&&!v31ProjectIndexState().active&&main){const h=main.querySelector('.page-head .actions');if(h&&!h.querySelector('[data-review-demo]')){let b=document.createElement('button');b.type='button';b.className='btn';b.dataset.reviewDemo='1';b.textContent=L('EP02 review demo','Demo review EP02');b.onclick=()=>window.CWReviewOpen(false,false,false,{scope:{project:'naomi-ethan-demo',episode:'ep-02',rev:1,label:'Bagaimana Kalau Gagal Lagi?',series:'Naomi & Ethan',format:'drama',duration:60}});h.append(b)}}for(const x of document.querySelectorAll('button')){if(x.textContent.trim()==='Keyframe plan')x.textContent=L('Review storyboard','Review storyboard')}
};
function receive(e){const q=scopeFor();const last=read('cw.review.updated');if(!last||JSON.stringify([last.scope.project,last.scope.episode,String(last.scope.rev)])!==JSON.stringify([q.project,q.episode,String(q.rev)]))return;const v=v31init();if(v.cwLastReview===last.lastSave)return;v.cwLastReview=last.lastSave;const a=v31AssistantState();a.messages.push({role:'assistant',text:(last.approved?L('Visual and sound plan approved. I can now propose a separate estimated video budget; no spending has been authorized.','Rencana visual dan suara disetujui. Saya dapat mengusulkan estimasi bujet video terpisah; belum ada otorisasi belanja.'):L('Storyboard feedback saved for targeted review.','Feedback storyboard tersimpan untuk review terarah.'))+' '+L('Remaining episode budget','Sisa bujet episode')+': '+CWBudget.money(last.remaining)+(last.notes?.length?' · '+last.notes.map(n=>n.id+': '+n.note).join(' | ').slice(0,900):'')});render()}
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.channel==='cw-production-review')receive(e)});window.addEventListener('storage',e=>{if(e.key==='cw.review.updated')receive(e)});
render();
if(/^#shot-plan-(easy|advanced)$/.test(location.hash))location.replace('production-review.html?rev=008&tab=plan&mode='+location.hash.split('-').pop()+'&lang='+(new URLSearchParams(location.search).get('lang')==='id'?'id':'en'));
if(/^#keyframes-(easy|advanced)$/.test(location.hash))window.CWReviewOpen(location.hash.endsWith('advanced'),false,true,{scope:{project:'naomi-ethan-demo',episode:'ep-02',rev:1,label:'Bagaimana Kalau Gagal Lagi?',series:'Naomi & Ethan',format:'drama',duration:60}});
if(location.hash==='#production-review')window.CWReviewOpen(false,false,true);
})();

// Session-only personal references. Never persist media or send it to providers.
(()=>{
 const profiles=[], picks=new Map();
 const css=` .paBox{display:block;background:#fff;color:#27203d;border:1px solid #dfd2f5;border-radius:16px;padding:14px;margin:10px 0;font:14px/1.5 system-ui;text-align:left;min-width:0;max-width:100%;overflow-wrap:anywhere;box-sizing:border-box}
 .paBox *{box-sizing:border-box;min-width:0;max-width:100%}
 .paBox summary{cursor:pointer;color:#6323b1;font-weight:700;padding:5px 0}
 .paBox .paBody,.paBox .paNew{display:grid;gap:12px}
 .paBox [hidden]{display:none!important}
 .paBox .paHint{font-size:13px;color:#655974;margin:4px 0}
 .paBox label{display:grid;gap:5px;font:600 14px/1.45 system-ui;color:#352749;margin:0}
 .paBox button,.paBox input:not([type=checkbox]),.paBox select{display:block;width:100%;height:auto;white-space:normal;min-height:44px;border-radius:10px;border:1px solid #d9cce7;background:white;padding:9px;color:#362449;font:inherit;margin:0}
 .paBox button{cursor:pointer;color:#6822b9;font-weight:650}
 .paBox button.paGo{background:#7024cf;color:white}
 .paBox .paCheck{display:flex;align-items:flex-start;gap:9px;font-weight:400}
 .paBox input[type=checkbox]{flex:none;width:19px;height:19px;margin:2px 0;accent-color:#7024cf}
 .paBox img{width:70px;height:84px;object-fit:cover;border-radius:9px}
 .paBox audio{display:block;width:100%;height:46px}
 .paBox .paPreview{display:flex;gap:12px;align-items:center;background:#f6f2fc;border-radius:12px;padding:10px}
 .paBox .paPreview:empty,.paBox [role=alert]:empty{display:none}
 .paBox [role=alert]{color:#972844}
 .paBox .paRow{display:flex;flex-wrap:wrap;gap:8px}
 .paBox .paRow>*{flex:1 1 155px}
 .paBox .paFocus{font-size:17px;font-weight:700}
 .paBox button:hover{box-shadow:0 0 0 2px #d6b5ff}
 `;
 const lang=()=>document.documentElement.lang==='id';
 const key=q=>JSON.stringify([q.project,q.episode]);
 window.CWPersonalID=q=>picks.get(key(q))||'';
 function markup(id,expanded,episode=false,video=true){
 const t=(en,indo)=>id?indo:en;
 const voice=[t('Choose later','Pilih nanti'),t('My voice','Suara saya'),t('My synthetic voice','Suara sintetis buatan saya'),t('Licensed voice','Suara berlisensi'),t('Recorded dialogue','Rekaman dialog siap pakai')];
 return `<details class="paBox" ${expanded?'open':''}><summary>${video?t('My avatar & voice','Avatar & suara saya'):t('My avatar','Avatar saya')} <span class="paCurrent"></span></summary>
 <div class="paBody"><div class="paHint">${t('Optional. Private demo in this page only. Reloading clears files. No AI generation, cloning or charges.','Opsional. Demo privat di halaman ini. File hilang saat halaman dimuat ulang. Tanpa generasi AI, kloning, atau biaya.')}</div>
 <label>${t('Character Library','Koleksi karakter')}<select class="paSaved"><option value="">＋ ${t('New reference','Referensi baru')}</option></select></label>
 <div class="paPreview"></div><audio controls hidden></audio>
 <div class="paNew">
 <label>${t('Character name','Nama karakter')}<input class="paName" maxlength="60" placeholder="${t('e.g. Naomi','Misalnya Naomi')}"></label>
 <div class="paRow"><label>${t('Image source','Sumber gambar')}<select class="paKind"><option value="self">${t('My photo','Foto saya')}</option><option value="avatar">${t('My own avatar','Avatar buatan saya')}</option><option value="authorized">${t('Authorized person','Orang yang memberi izin')}</option></select></label>
 <label>${t('Photo or avatar','Foto atau avatar')}<input class="paImage" type="file" accept="image/png,image/jpeg,image/webp"></label></div>
 <div ${video?'':'hidden'}><label>${t('Voice or dialogue','Suara atau dialog')}<select class="paVoice">${voice.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')}</select></label>
 <div class="paSound" hidden><label>${t('Choose audio','Pilih audio')}<input type="file" class="paAudio" accept=".wav,audio/wav"></label>
 <div class="paHint paLimit"></div>
 <label class="paCheck paLock"><input type="checkbox" checked>${t('Keep this voice for the character','Kunci suara ini untuk karakter')}</label></div></div>
 <label class="paCheck"><input class="paRights" type="checkbox">${t('I own these files or have permission to use this likeness and audio for this project.','Saya memiliki hak atau izin untuk menggunakan gambar dan audio ini dalam proyek ini.')}</label>
 </div>
 <div role="alert"></div><button type="button" class="paGo"></button>
 ${episode?'<button type="button" class="paClear">'+t('Continue without reference','Lanjut tanpa referensi')+'</button>':''}
 <div role="status"></div></div></details>`
 }
 function bind(box,q,id,refresh,video=true){
 if(!box||box.dataset.bound)return;
 if(!q&&location.hash==='#personal-avatar')box.open=true;
 box.dataset.bound='1';
 const d=box.ownerDocument,t=(en,i)=>id?i:en;
 if(!d.getElementById('paCSS')){let st=d.createElement('style');st.id='paCSS';st.textContent=css;d.head.append(st)}
 const el=s=>box.querySelector(s),pick=el('.paSaved'),kind=el('.paKind'),voice=el('.paVoice'),img=el('.paImage'),wav=el('.paAudio'),a=el('audio'),err=el('[role=alert]'),status=el('[role=status]');
 let photo='',sound='';
 const current=q&&window.CWPersonalID(q());
 for(const p of profiles)if(video||p.referenceUrl)pick.add(new Option(p.name,p.uid,false,p.uid===current));
 function draw(){
 const p=profiles.find(x=>x.uid===pick.value);
 err.textContent=status.textContent='';
 el('.paNew').hidden=!!p;
 el('.paSound').hidden=voice.value==='0';
 const dialogue=voice.value==='4';
 el('.paLock').hidden=dialogue;
 el('.paLimit').textContent=dialogue?t('Hobby+ · finished dialogue, no cloning','Hobby ke atas · dialog siap pakai tanpa kloning'):t('Starter+ · PCM WAV up to 60 s and 20 MiB','Mulai Starter · PCM WAV maksimal 60 detik dan 20 MiB');
 wav.accept=dialogue?'audio/*':'.wav,audio/wav';
 const url=p?p.referenceUrl:photo,au=video&&(p?p.audioUrl:sound);
 const preview=el('.paPreview');preview.replaceChildren();
 if(url){const i=d.createElement('img');i.src=url;i.alt=t('Portrait preview','Pratinjau potret');preview.append(i)}
 if(p){let info=d.createElement('div');info.textContent=p.name+(au?' · '+voice.options[p.voiceKind].text+(p.voiceLocked?t(' · Locked',' · Terkunci'):''):'');preview.append(info)}
 a.hidden=!au;if(au)a.src=au;else{a.pause();a.removeAttribute('src')}
 el('.paGo').textContent=p?(q?t('Use in this episode','Pakai di episode ini'):t('New reference','Tambah referensi baru')):q?t('Save & use in episode','Simpan & pakai di episode'):t('Save to Library','Simpan ke Library');
 }
 if(current)el('.paCurrent').textContent=' · '+profiles.find(x=>x.uid===current)?.name;
 pick.onchange=draw;
 img.onchange=()=>{if(photo)URL.revokeObjectURL(photo);photo=img.files[0]?URL.createObjectURL(img.files[0]):'';draw()};
 wav.onchange=()=>{if(sound)URL.revokeObjectURL(sound);sound=wav.files[0]?URL.createObjectURL(wav.files[0]):'';draw()};
 voice.onchange=()=>{wav.value='';wav.onchange()};
 if(q)el('.paClear').onclick=()=>{picks.delete(key(q()));refresh()};
 el('.paGo').onclick=()=>{
 const fail=(en,i)=>err.textContent=t(en,i);
 let p=profiles.find(x=>x.uid===pick.value);
 if(p&&!q){pick.value='';draw();return}
 if(!p){
 const name=el('.paName').value.trim(),f=wav.files[0],v=+voice.value;
 if(!name||(!photo&&!v))return fail('Enter a name and add a picture or audio.','Isi nama dan tambahkan gambar atau audio.');
 if(photo&&!/^image\/(jpeg|png|webp)$/.test(img.files[0].type))return fail('Use JPG, PNG or WebP.','Gunakan JPG, PNG, atau WebP.');
 if(v&&(!f||a.error||!Number.isFinite(a.duration)))return fail('Choose playable audio and wait for the preview.','Pilih audio yang dapat diputar dan tunggu pratinjau.');
 if(v&&v!==4&&(!/\.wav$/i.test(f.name)||a.duration>60||f.size>20971520))return fail('Use WAV up to 60 s and 20 MiB.','Gunakan WAV maksimal 60 detik dan 20 MiB.');
 if(!el('.paRights').checked)return fail('Confirm your rights first.','Konfirmasi hak penggunaan terlebih dahulu.');
 const uid='pa-'+Date.now()+'-'+profiles.length;
 p={uid,name,owner:'workspace-character-library',personality:'',voice:'',outfit:'Default outfit',portrait:false,turnaround:false,cover:'hero',assets:[],version:1,avatarKind:photo?kind.value:null,rightsConfirmed:true,referenceName:img.files[0]?.name,referenceUrl:photo,audioUrl:sound,voiceKind:v,voiceLocked:!!v&&v!==4&&el('.paLock input').checked};
 profiles.push(p);v31SharedEntityCatalog().characters.push(p);
 for(const [type,url] of [['image',photo],['audio',sound]])if(url)v31libraryState().items.unshift({id:uid+type,type,url,preview:type==='image'?url:'',name:name+' · '+type,source:'upload',version:1});
 if(!q){if(box.hasAttribute('data-project-cast'))cwCastLink(uid);render();let b=document.querySelector('.paBox');if(b){b.open=true;let sel=b.querySelector('.paSaved');sel.value=uid;sel.onchange();b.querySelector('[role=status]').textContent=t('Saved in this session.','Tersimpan dalam sesi ini.');b.scrollIntoView({block:'center'})}return}
 }
 picks.set(key(q()),p.uid);refresh()
 };
 draw()
 }
 window.CWPersonalAttach=(root,q,id,refresh,video)=>{
 if(!root||root.querySelector('.paBox'))return;
 root.insertAdjacentHTML('afterbegin',markup(id,false,true,video));bind(root.querySelector('.paBox'),q,id,refresh,video)
 };
 cwCastAvatarForm=project=>markup(lang(),location.hash==='#personal-avatar').replace('<details ',project?'<details data-project-cast ':'<details ');
 const oldRender=render;
 render=function(...args){const result=oldRender.apply(this,args);document.querySelectorAll('.paBox').forEach(b=>bind(b,null,lang()));return result};
 function open(){if(location.hash==='#personal-avatar'){choosePersona('creator');navigate('Library');requestAnimationFrame(()=>{let b=document.querySelector('.paBox');if(b){b.open=true;b.scrollIntoView({block:'center'})}})}}
 window.addEventListener('hashchange',open);
 if(location.hash==='#personal-avatar')open();else document.querySelectorAll('.paBox').forEach(b=>bind(b,null,lang()))
})();

// B2C plan permissions. Isolated simulator; no account or billing writes.
(()=>{
const features=[
 ['reference_image','Image references','Referensi gambar',0],
 ['personal_avatar','Personal avatar','Avatar pribadi',0],
 ['character_continuity','Character consistency','Konsistensi karakter',0],
 ['catalog_voice','Voice catalog','Katalog suara',0],
 ['finished_dialogue','Recorded dialogue','Rekaman dialog siap pakai',1],
 ['custom_voice','Custom voice profile','Profil suara kustom',2],
 ['voice_clone','Voice cloning','Kloning suara',2],
 ['voice_design','AI voice design','Desain suara AI',2],
 ['cross_project','Cross-project reuse','Pakai ulang lintas proyek',2]
];
const known=['cw-free','cw-hobby','cw-starter','cw-creator','cw-pro'];
const plans=()=>[{id:'cw-free',name:'Free'},...CWPrice.catalog.filter(p=>p.active)];
const L=(en,id)=>document.documentElement.lang==='id'?id:en;
const initial=p=>features.map(f=>known.indexOf(p.id)>=f[3]);
const saved=new Map(),draft=new Map();
let tab='cw-starter',notice='',revision=1;
const read=p=>saved.get(p.id)||initial(p);
const values=p=>draft.get(p.id)||read(p);
const dirty=p=>values(p).some((v,i)=>v!==read(p)[i]);
function panel(){
 const list=plans(),n=list.filter(dirty).length;
 if(!list.some(p=>p.id===tab))tab=list[0].id;
 const mobile=matchMedia('(max-width: 700px)').matches;
 const cols=mobile?list.filter(p=>p.id===tab):list;
 const label=f=>L(f[1],f[2]);
 const invalid=list.filter(p=>{const a=values(p);return a[1]&&!a[0]||(a[6]||a[7])&&!a[5]});
 return `<section id="cwRights" class="card" aria-labelledby="cwRightsTitle">
 <style>
 #cwRights{margin:12px 0 20px;padding:clamp(12px,2vw,22px);min-width:0;max-width:100%;overflow-wrap:anywhere;scroll-margin-top:96px;color:#272039}
 #cwRights *{box-sizing:border-box;min-width:0}
 #cwRights .avBar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between}
 #cwRights h2{font-size:19px;margin:4px 0;line-height:1.3}
 #cwRights small{font-size:12px;color:#695981}
 #cwRights p{font-size:13px;line-height:1.5;margin:7px 0 12px}
 #cwRights button{border:1px solid #d7c9eb;background:white;color:#612099;border-radius:10px;padding:9px 12px;min-height:44px;white-space:normal;cursor:pointer;font:600 13px system-ui}
 #cwRights button[aria-pressed=true],#cwRights button[data-avop=save]{background:#6923bd;color:#fff}
 #cwRights button:disabled{opacity:.52;cursor:default}
 #cwRights .avRow{display:grid;grid-template-columns:minmax(100px,2.1fr) repeat(${cols.length},minmax(0,1fr));align-items:center;border-bottom:1px solid #ece7f3;font-size:13px;line-height:1.35}
 #cwRights .avRow>*{text-align:center;padding:5px 2px}
 #cwRights .avRow>:first-child{text-align:left;padding-left:6px}
 #cwRights .avHead{background:#f4edff;border-radius:10px 10px 0 0;color:#552386;font-weight:650;margin-top:12px}
 #cwRights label{display:grid;place-items:center;min-height:44px;cursor:pointer;margin:0}
 #cwRights input[type=checkbox]{appearance:auto;width:21px;height:21px;accent-color:#7222c9;margin:0;cursor:pointer}
 #cwRights .diff{background:#fff2cf}
 #cwRights [role=alert]{color:#a23125;font-weight:600}
 #cwRights [role=status]{color:#20634f}
 #cwRights .avBottom{margin-top:12px}
 #cwRights .avBottom button{flex:1 1 118px}
 </style>
 <div class="avBar"><div><small>STUDIO B2C · ${L('PLAN ACCESS','AKSES PAKET')}</small><h2 id="cwRightsTitle">${L('Avatars & voices','Avatar & suara')}</h2></div><small>${L('Demo version','Versi demo')} ${revision}</small></div>
 <p>${L('Check a feature to include it in a plan. Changes last until reload.','Centang fitur yang termasuk dalam paket. Perubahan berlaku di demo sampai halaman dimuat ulang.')}</p>
 ${mobile?'<div class="avBar">'+list.map(p=>'<button type="button" data-avop="tab" data-plan="'+esc(p.id)+'" aria-pressed="'+(tab===p.id)+'">'+esc(p.name)+(dirty(p)?' *':'')+'</button>').join('')+'</div>':''}
 <div class="avRow avHead"><span>${L('Feature','Fitur')}</span>${cols.map(p=>'<span>'+esc(p.name)+'<br><small>'+values(p).filter(Boolean).length+'/'+features.length+'</small></span>').join('')}</div>
 ${features.map((f,i)=>'<div class="avRow"><span>'+label(f)+(i===6||i===7?' *':'')+'</span>'+cols.map(p=>'<label class="'+(values(p)[i]!==read(p)[i]?'diff':'')+'"><input type="checkbox" data-avindex="'+i+'" data-plan="'+esc(p.id)+'" aria-label="'+esc(p.name+' · '+label(f))+'" '+(values(p)[i]?'checked':'')+'></label>').join('')+'</div>').join('')}
 <p>* ${L('Provider support and permission checks still apply. No generation or billing.','Dukungan penyedia dan verifikasi izin tetap diperlukan. Tidak ada generasi atau biaya.')}</p>
 ${invalid.length?'<p role="alert">'+invalid.map(p=>esc(p.name)).join(', ')+' — '+L('Avatar needs image references. Cloning and AI design need a custom voice profile.','Avatar memerlukan referensi gambar. Kloning dan desain suara AI memerlukan profil suara kustom.')+'</p>':''}
 <div role="status">${n?n+L(' plan(s) changed. Yellow marks pending changes.',' paket berubah. Kuning menandai perubahan yang belum disimpan.'):notice}</div>
 <div class="avBar avBottom"><button type="button" data-avop="defaults">${L('Reset all plans','Reset semua paket')}</button><button type="button" data-avop="cancel" ${n?'':'disabled'}>${L('Discard all edits','Batalkan semua edit')}</button><button type="button" data-avop="save" ${n&&!invalid.length?'':'disabled'}>${L('Save demo','Simpan demo')}</button></div></section>`
}
function redraw(){const box=document.getElementById('cwRights');if(box)box.outerHTML=panel()}
document.addEventListener('change',e=>{
 const c=e.target;if(!c.matches('#cwRights input[data-avindex]'))return;
 const p=plans().find(x=>x.id===c.dataset.plan);if(!p)return;
 const v=values(p).slice();v[+c.dataset.avindex]=c.checked;draft.set(p.id,v);notice='';redraw();
 Array.from(document.querySelectorAll('#cwRights input')).find(x=>x.dataset.plan===c.dataset.plan&&x.dataset.avindex===c.dataset.avindex)?.focus({preventScroll:true})
});
document.addEventListener('click',e=>{
 const b=e.target.closest('#cwRights [data-avop]');if(!b||b.disabled)return;
 notice='';
 switch(b.dataset.avop){
 case 'tab':tab=b.dataset.plan;break;
 case 'defaults':for(const p of plans())draft.set(p.id,initial(p));break;
 case 'cancel':draft.clear();break;
 case 'save':for(const p of plans())saved.set(p.id,values(p).slice());draft.clear();revision++;notice=L('Saved in this demo only.','Tersimpan di demo ini saja.');break;
 }redraw()
});
matchMedia('(max-width: 700px)').addEventListener('change',redraw);
const adminPage=adminContent;
adminContent=function(){const body=adminPage();return (platform()&&S.page==='Usage & Finance'&&S.ufTab==='Pricing & Margins'&&!body.includes('#avatar-voice-plans')?'<a href="#avatar-voice-plans" class="btn">'+L('Manage avatar & voice access','Atur akses avatar & suara')+'</a>':'')+body};
const before=cwEconomics;
cwEconomics=function(admin=false){
 const jump='<a href="#avatar-voice-plans" class="btn">'+L('Manage avatar & voice access','Atur akses avatar & suara')+'</a>';
 return (platform()?(admin?panel():jump):'')+before(admin)
};
function openPanel(){
 if(location.hash==='#avatar-voice-plans'){
 choosePersona('super');navigate('CastleWorld Plans & Discounts');
 requestAnimationFrame(()=>document.getElementById('cwRights')?.scrollIntoView({block:'start'}))
 }
}
window.addEventListener('hashchange',openPanel);
if(location.hash==='#avatar-voice-plans')openPanel();
else if(platform())render();
})();
