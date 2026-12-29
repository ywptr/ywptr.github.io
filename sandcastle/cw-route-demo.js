/* CastleWorld Studio 3.1 · local preflight fixture, no provider client */
(()=>{
const dialog=document.createElement('dialog');
dialog.id='cwRoute'; dialog.setAttribute('aria-labelledby','cwRouteTitle');
document.body.append(dialog);
const style=document.createElement('style');
style.textContent=`
#cwRoute{box-sizing:border-box;width:min(655px,96vw);max-width:none;max-height:94dvh;margin:auto;padding:0;border:0;border-radius:22px;color:#291f3c;background:#fff;box-shadow:0 22px 74px #1703354a;font:14px/1.45 system-ui;text-align:left}
#cwRoute::backdrop{background:#1509299c;backdrop-filter:blur(4px)}
#cwRoute *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
#cwRoute h2{font:700 23px/1.18 system-ui;letter-spacing:-.6px;color:inherit;margin:5px 0}
#cwRoute header,#cwRoute footer,#cwRoute .rr{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;position:static;background:white;color:inherit;height:auto;margin:0}
#cwRoute header,#cwRoute footer,#cwRoute .rb{padding:18px 22px}
#cwRoute header{background:linear-gradient(125deg,#f7f1ff,#f1f8ff);flex-wrap:nowrap}
#cwRoute footer{border-top:1px solid #e8e1ee}
#cwRoute small,#cwRoute p{display:block;color:#665776;font:400 13px/1.45 system-ui;margin:4px 0}
#cwRoute strong{font-size:15px;color:inherit}
#cwRoute .tag{color:#7033ad;font:750 11px system-ui;letter-spacing:1.4px}
#cwRoute button,#cwRoute input,#cwRoute select,.cwRouteBtn{font:600 14px system-ui;border:1px solid #dacfe7;border-radius:11px;background:white;color:#4e3269;padding:9px 12px;min-height:41px;cursor:pointer;box-shadow:none}
#cwRoute button:hover,.cwRouteBtn:hover{border-color:#7736b8}
#cwRoute button[aria-pressed=true],#cwRoute .go{background:#7024c8;color:white;border-color:#7024c8}
#cwRoute .rg{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:13px 0}
#cwRoute label{font:600 13px system-ui;color:#584968;display:block}
#cwRoute select,#cwRoute input{width:100%;margin-top:5px}
#cwRoute .card{background:#f8f6fb;border:1px solid #e9e1f1;border-radius:14px;padding:13px;margin:10px 0}
#cwRoute .card .rr{background:transparent}
#cwRoute .ok{background:#eefbf6;border-color:#ccebdd;color:#13634b}
#cwRoute .warn{background:#fff5eb;border-color:#ffdeba;color:#903b12}
#cwRoute details{margin-top:12px;font-size:13px}#cwRoute summary{cursor:pointer;font-weight:650}
#cwRoute .price{font:bold 20px system-ui;font-variant-numeric:tabular-nums}
@media(max-width:510px){#cwRoute header,#cwRoute footer,#cwRoute .rb{padding:13px}#cwRoute .rg{grid-template-columns:1fr;gap:8px}#cwRoute .go{width:100%}#cwRoute h2{font-size:19px}}
`;
document.head.append(style);
window.CWRouteDemo=(advanced=false,language='en')=>{
const t=(en,id)=>language==='id'?id:en;
let a=advanced,s={goal:'cost',duration:'7',limit:'70',route:'auto',kind:'ref',video:'0',balance:'4.50'};
const money=n=>'US$'+n.toFixed(2);
function render(){
const pick=(k,title,list)=>'<label>'+title+'<select data-key="'+k+'">'+list.map(([v,n])=>'<option value="'+v+'" '+(s[k]===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>';
const num=(k,title,step)=>'<label>'+title+'<input type="number" min="0" step="'+step+'" data-key="'+k+'" value="'+s[k]+'"></label>';
dialog.innerHTML='<header><div><span class="tag">AI DIRECTOR  /  '+t('SIMULATION','SIMULASI')+'</span><h2 id="cwRouteTitle">'+t('Check a shot before rendering','Cek adegan sebelum render')+'</h2><small>Naomi & Ethan · EP02 · '+t('Example only','Contoh saja')+' · 720p · 9:16</small></div><button data-x aria-label="'+t('Close','Tutup')+'">✕</button></header>'+
'<div class="rb"><div class="rr"><div><button data-m="e" aria-pressed="'+!a+'">Easy</button> <button data-m="a" aria-pressed="'+a+'">Advanced</button></div><span class="tag">HAPPYWAN · 720P</span></div>'+
'<div class="rg">'+pick('goal',t('Priority','Prioritas'),[['cost',t('Lower cost','Biaya rendah')],['quality',t('Quality','Kualitas')],['latency',t('Speed','Kecepatan')]])+
pick('duration',t('Output duration','Durasi hasil'),['5','7','10','14'].map(v=>[v,v+t(' seconds',' detik')]))+'</div>'+
pick('kind',t('Required inputs','Input wajib'),[['ref',t('Qwen reference + ElevenLabs dialogue','Referensi Qwen + dialog ElevenLabs')],['strict',t('Locked first frame + dialogue','Frame awal dikunci + dialog')],['sync',t('Verified two-speaker lip-sync required','Wajib lip-sync dua pembicara terverifikasi')]])+
(a?'<div class="rg">'+pick('route',t('Preferred path','Pilihan jalur'),[['auto','AI Director'],['run','Runway Model Router'],['direct','QwenCloud · '+t('direct','langsung')]])+
pick('video',t('Additional video input','Tambahan video input'),['0','3','5'].map(v=>[v,v+t(' seconds',' detik')]))+num('limit',t('Per shot · USD cents','Per adegan · sen USD'),'1')+num('balance',t('Remaining after holds · USD','Sisa setelah reservasi · USD'),'0.000001')+'</div>':'')+
'<div class="card"><div class="rr"><b>'+t('Shot cap','Batas adegan')+' · '+money(s.limit/100)+'</b><b>'+t('Episode left','Sisa episode')+' · '+money(+s.balance)+'</b></div><small>'+t('Illustrative vendor prices before tax. Separate from Studio credits.','Simulasi tarif vendor sebelum pajak. Terpisah dari kredit Studio.')+'</small></div>'+
'<div role="status" aria-live="polite" id="routeResult"></div>'+
'<details><summary>'+t('How AI Director chooses','Cara AI Director memilih')+'</summary><p>'+t('Reuse approved shots first. Keep Qwen identity and ElevenLabs voices. Compare eligible routes only. Prefer fewer providers at equal cost. Check timing and both mouths in review.','Pakai ulang shot yang disetujui dulu. Pertahankan identitas Qwen dan suara ElevenLabs. Bandingkan jalur yang cocok. Jika biaya setara, utamakan konsolidasi. Periksa timing dan gerak bibir keduanya.')+'</p><p>Yogi · POST /v1/generate/video · dryRun=true · routing.model / estimatedCost / resolvedSettings</p></details></div>'+
'<footer><small>'+t('Local demo · No uploads or charges','Demo lokal · Tanpa unggahan atau biaya')+'</small><button class="go" data-run>'+t('Simulate Dry Run','Simulasikan Dry Run')+'</button></footer>';
result(false)
}
function result(run){
const out=dialog.querySelector('#routeResult'),cost=10*(+s.duration + +s.video),usd=cost/100;
const err=!s.limit||!s.balance||!Number.isInteger(+s.limit)||+s.limit<0||+s.balance<0?t('Check both budget fields.','Cek kedua kolom anggaran.'):
s.kind==='sync'?t('No verified two-speaker sync. Review a pilot separately.','Lip-sync dua pembicara belum terverifikasi. Tinjau pilot secara terpisah.'):
s.kind==='strict'?t('Locked first frame with dialogue is excluded here. Check a different model or explicitly change the input.','Frame awal terkunci bersama dialog dikecualikan di simulasi ini. Cek model lain atau ubah input secara eksplisit.'):
cost>+s.limit?t('Above shot cap. Review duration or limit in Advanced.','Melebihi batas adegan. Tinjau durasi atau batas di Advanced.'):
usd>+s.balance?t('Insufficient episode budget. Reuse footage.','Sisa anggaran episode kurang. Gunakan ulang footage.'):'';
const direct=s.route==='direct';
out.innerHTML=(a?'<div class="card"><div class="rr"><b>Runway · happywan</b><b>'+cost+' cr · '+money(usd)+'</b></div><div class="rr"><b>QwenCloud · Singapore</b><b>'+money(usd)+'</b></div><small>'+'('+s.duration+'s + '+s.video+'s) × '+t('US$0.10 per second for both input and output','US$0,10 per detik untuk input video dan output')+' · '+t('rate comparison only','perbandingan tarif saja')+'</small></div>':'')+
(!run?'<p>'+t('Run the check to see a recommendation.','Jalankan simulasi untuk melihat rekomendasi.')+'</p>':
err?'<div class="card warn"><strong>'+t('On hold','Ditahan')+'</strong><p>'+err+'</p></div>':
'<div class="card ok"><div class="rr"><strong>'+(direct?'QwenCloud':'Runway Model Router')+' · HappyWan</strong><span class="price">'+money(usd)+'</span></div><p>'+(s.route==='auto'?t('Equal example cost. Use one gateway for supported models.','Biaya contoh setara. Gunakan satu gateway untuk model yang didukung.'):t('Manual choice. No automatic substitution.','Pilihan manual. Tanpa penggantian otomatis.'))+' '+t('One model in this demo. Speed and quality are untested.','Satu model dalam demo. Kecepatan dan kualitas belum diuji.')+'</p><b>'+t('Remaining if used','Sisa jika dipakai')+' · '+money(+s.balance-usd)+'</b><p>'+t('Dialogue reference only. Check lip-sync before approval.','Dialog sebagai referensi. Periksa lip-sync sebelum persetujuan.')+'</p>'+(a?'<small>'+ (direct?t('Local estimate','Estimasi lokal'):'configId = demo-720 · '+s.goal+' · dryRun = true')+' · 9:16 · '+s.duration+'s · '+s.video+'s input</small>':'')+'</div>');
if(run)out.scrollIntoView({block:'nearest'})
}
dialog.oninput=e=>{if(e.target.dataset.key){s[e.target.dataset.key]=e.target.value;result(false);dialog.querySelectorAll('.rb>.card b').forEach((b,i)=>b.textContent=i?t('Episode left','Sisa episode')+' · '+money(+s.balance):t('Shot cap','Batas adegan')+' · '+money(s.limit/100))}};
dialog.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-x'))dialog.close();else if(b.dataset.m){a=b.dataset.m==='a';render()}else if(b.hasAttribute('data-run'))result(true)};
render();if(!dialog.open)dialog.showModal()
};
})();