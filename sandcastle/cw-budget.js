/* Prototype tariffs only. No provider calls or billing. */
(function(){
const T=(lang,en,id)=>lang==='id'?id:en;
const modes={economy:{name:['Economy','Ekonomi'],cr:500,factors:[.07,.13,.08,.59,.06,.04,.03]},standard:{name:['Standard','Standar'],cr:800,factors:[.06,.12,.07,.60,.06,.05,.04]},premium:{name:['Premium','Premium'],cr:1500,factors:[.05,.11,.08,.62,.06,.05,.03]}};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function equivalent(n,c=config()){const x=sale(c,c.basis9?'top':'sub');return n*x.paid/x.qty}
const money=(n,lang='en')=>Math.round(n).toLocaleString(lang==='id'?'id-ID':'en-US')+(lang==='id'?' kredit · ':' cr · ')+equivalent(n).toLocaleString(lang==='id'?'id-ID':'en-US',{style:'currency',currency:'USD'});
const t9=(en,id)=>document.documentElement.lang==='id'||new URLSearchParams(location.search).get('lang')==='id'?id:en;
const units9=['image','second','minute','character','1M tokens','request','episode'];
const tiers9=['economy','standard','premium','chat','extra'];
function vendor9(v={}){
 const l=t9,field=(name,title,value,type='text')=>'<label>'+title+'<input class="input" data-v="'+name+'" type="'+type+'" '+(type==='number'?'min="0" step="any"':'maxlength="80"')+' required value="'+esc(value)+'"></label>';
 const select=(name,title,keys,labels)=>'<label>'+title+'<select class="input" data-v="'+name+'">'+keys.map((x,i)=>'<option value="'+x+'" '+(x===v[name]?'selected':'')+'>'+labels[i]+'</option>').join('')+'</select></label>';
 return '<section class="v9"><div class="unitFields">'+field('vendor','Vendor API',v.vendor||'')+field('model',l('Model / service','Model / layanan'),v.model||'')+
 select('tier',l('Applies to','Berlaku untuk'),tiers9,[l('Economy','Ekonomi'),l('Standard','Standar'),'Premium',l('Chat per episode','Chat per episode'),l('Extra · all tiers','Tambahan · semua paket')])+
 select('unit',l('Rate unit','Satuan tarif'),units9,[l('Image','Gambar'),l('Second','Detik'),l('Minute','Menit'),l('Character','Karakter'),'1M token',l('Request','Permintaan'),'Episode'])+
 field('rate',l('USD per unit','USD per satuan'),v.rate??0,'number')+field('qty',l('Usage · enter raw token count','Pemakaian · token diisi jumlah asli'),v.qty??1,'number')+'</div><div class="unitLine"><output></output><button type="button" class="btn" data-del9>'+l('Remove','Hapus')+'</button></div></section>';
}
function vendorCost(v){return v.qty*v.rate/(v.unit==='1M tokens'?1e6:1)}
function readVendors(f){return [...f.querySelectorAll('.v9')].map(row=>{
 const v=Object.fromEntries([...row.querySelectorAll('[data-v]')].map(el=>[el.dataset.v,el.type==='number'?el.valueAsNumber:el.value.trim()]));
 row.querySelector('output').textContent=Number.isFinite(vendorCost(v))?'US$ '+vendorCost(v).toFixed(6):'—';return v
})}
function admin9(c,field){
 const l=t9;
 return '<h3>'+l('API vendors','Vendor API')+'</h3><p>'+l('Add one row per model and rate. Rows replace the selected tier’s entire media allowance per minute or the chat allowance per episode. Include every component. Extras are added per minute. Do not enter keys.','Tambahkan satu baris per model dan tarif. Jumlah baris menggantikan seluruh biaya media per menit untuk paket terpilih atau biaya chat per episode. Masukkan semua komponennya. Biaya tambahan berlaku per menit. Jangan masukkan kunci API.')+'</p><div data-vendors>'+c.vendors.map(vendor9).join('')+'</div><button type="button" class="btn" data-add9>＋ '+l('Add API vendor','Tambah vendor API')+'</button>'+
 '<h3>Vercel · '+l('Studio allocation','Alokasi Studio')+'</h3><p>'+l('Use one period. Import a Vercel FOCUS USD JSONL file or enter totals. Select only Studio projects. Team charges are allocated separately. Exclude Vercel from other hosting.','Gunakan satu periode. Impor JSONL FOCUS Vercel dalam USD atau isi total manual. Pilih hanya proyek Studio. Biaya bersama tim dialokasikan terpisah. Keluarkan Vercel dari biaya server lain.')+'</p>'+
 '<details><summary>'+l('Import billing file locally','Impor laporan biaya di browser')+'</summary><p>'+l('Uses BilledCost, including credits. For planning, check the cost after credits expire. No API token needed.','Menggunakan BilledCost setelah kredit. Untuk perencanaan, cek juga biaya saat kredit habis. Tidak perlu token API.')+'</p><input type="file" accept=".jsonl,.ndjson,.txt" data-focus9><div data-match9></div></details>'+
 '<div class="unitFields">'+field('direct9',l('Studio projects ($)','Proyek Studio ($)'))+field('shared9',l('Shared team costs ($)','Biaya bersama tim ($)'))+field('share9',l('Studio share (%)','Porsi Studio (%)'))+field('mins9',l('Production minutes in period','Menit produksi dalam periode'))+'</div><div data-result="vc"></div>'+
 '<h3>'+l('Creator estimate','Estimasi kreator')+'</h3><label>'+l('USD equivalent using','Acuan dolar berdasarkan')+'<select class="input" name="basis9"><option value="0">'+l('Subscription','Langganan')+'</option><option value="1" '+(c.basis9?'selected':'')+'>'+l('Top-up','Isi ulang')+'</option></select></label>'+
 '<p>'+l('Each credit covers $0.006 in delivery cost. The sale price funds the margin. USD equivalents include tax and discounts. A lower selling price never reduces actual costs.','Satu kredit menutup US$0,006 biaya produksi. Margin berasal dari harga jual. Nilai dolar termasuk pajak dan diskon. Diskon tidak mengurangi biaya produksi.')+'</p>';
}
function focus9(raw){
 const projects=new Map();let shared=0,rows=0;const teams=new Set();
 for(const line of raw.split(/\r?\n/)){
 if(!line.trim())continue;const x=JSON.parse(line);
 if(x.BillingCurrency!=='USD'||x.BilledCost==null||String(x.BilledCost).trim()===''||!Number.isFinite(+x.BilledCost))throw Error();
 if(x.SubAccountId)teams.add(x.SubAccountId);if(teams.size>1)throw Error();const tags=typeof x.Tags==='string'?JSON.parse(x.Tags):x.Tags||{};
 const key=tags.ProjectId||tags.projectId||tags.ProjectName||null;
 if(!key){if(x.SubAccountType&&x.SubAccountType.toLowerCase()!=='team')throw Error();shared+=+x.BilledCost}
 else {const p=projects.get(key)||{name:tags.ProjectName||tags.projectName||key,total:0};p.total+=+x.BilledCost;projects.set(key,p)}rows++
 }
 if(!rows)throw Error();return {projects:[...projects.values()],shared,rows}
}
async function import9(el){
 const f=el.form,box=f.querySelector('[data-match9]'),file=el.files[0];if(!file)return;
 try{
 if(file.size>25000000)throw Error();
 const r=focus9(await file.text());if(el.files[0]!==file)return;
 box.innerHTML='<p>'+r.rows+' '+t9('rows. Shared','baris. Biaya bersama')+' US$ '+r.shared.toFixed(4)+'</p>'+r.projects.map((p,i)=>'<label><input type="checkbox" style="width:auto" value="'+i+'">'+esc(p.name)+' · US$ '+p.total.toFixed(4)+'</label>').join('')+'<button type="button" class="btn">'+t9('Use selected totals','Gunakan total pilihan')+'</button>';
 box.querySelector('button').onclick=()=>{
 f.elements.direct9.value=[...box.querySelectorAll(':checked')].reduce((a,b)=>a+r.projects[+b.value].total,0).toFixed(8);
 f.elements.shared9.value=r.shared.toFixed(8);refreshPricing(f)}
 }catch{box.textContent=t9('Check USD FOCUS JSONL format and 25 MB limit.','Periksa format JSONL FOCUS USD dan batas 25 MB.')}
}

const defaults={economy:5,standard:8,premium:15,chat:.10,infra:.20,buffer:5,margin:45,fee:6,fixed:.40,tax:0,sub:2000,subBonus:0,subPrice:30,subPromo:0,top:500,topBonus:0,topPrice:9,topPromo:0,direct9:0,shared9:20,share9:25,mins9:100,basis9:0};
const pricingKey='cw.demo.unitCosts.v1';
function valid(c){return c.mins9>0&&c.share9<=100&&[0,1].includes(c.basis9)&&Array.isArray(c.vendors)&&c.vendors.every(v=>v.vendor&&v.model&&tiers9.includes(v.tier)&&units9.includes(v.unit)&&Number.isFinite(v.rate)&&Number.isFinite(v.qty)&&v.rate>0&&v.qty>0&&vendorCost(v)<=1000000)&&Object.keys(defaults).every(k=>Number.isFinite(c[k])&&c[k]>=0&&c[k]<=1000000)&&['economy','standard','premium','sub','top'].every(k=>c[k]>0)&&['sub','top','subBonus','topBonus'].every(k=>Number.isInteger(c[k]))&&['tax','buffer','subPromo','topPromo'].every(k=>c[k]<=100)&&c.margin+c.fee*(1+c.tax/100)<99.99}
function config(){try{const c={...defaults,vendors:[],...JSON.parse(localStorage.getItem(pricingKey))};if(valid(c))return c}catch{}return {...defaults,vendors:[]}}
function unitCost(c,tier,scale=1){
 const rate=(k,base)=>{const rows=c.vendors.filter(v=>v.tier===k);return rows.length?rows.reduce((a,v)=>a+vendorCost(v),0):base};
 const vercel=(c.direct9+c.shared9*c.share9/100)/c.mins9*scale;
 const generation=(rate(tier,c[tier])+rate('extra',0))*scale,chat=rate('chat',c.chat),infra=c.infra*scale+vercel,cost=(generation+chat+infra)*(1+c.buffer/100);
 return {generation,chat,infra,vercel,cost,credits:Math.max(1,Math.ceil(cost/.006-1e-9))}
}
function sale(c,k){
 const qty=c[k]+c[k+'Bonus'],cost=qty*.006,net=c[k+'Price']*(1-c[k+'Promo']/100),tax=net*c.tax/100,paid=net+tax,gateway=paid*c.fee/100+c.fixed,profit=net-cost-gateway;
 const floor=Math.ceil(100*(cost+c.fixed)/(1-c.margin/100-(1+c.tax/100)*c.fee/100)-1e-9)/100;
 return {qty,cost,net,tax,paid,gateway,profit,margin:net?profit/net*100:null,floor}
}
const levels27=['Hobby','Starter','Creator','Pro']
function benefits27(i){
 let v=[[5,30,1,3],[20,90,2,10],[100,180,4,30],[250,365,8,0]][i]
 try{const a=JSON.parse(localStorage.getItem('cw27.plan.'+i));if(Array.isArray(a)&&a.length===4&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=10000))v=a}catch{}
 return v
}
function calc27(l){
 const pick=(k,n,opts)=>'<label>'+n+'<select class="input" data-p27="'+k+'">'+opts.map((t,i)=>'<option value="'+i+'" '+(k==='plan'&&i===1?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
 return '<section style="background:#f8f4ff;border:1px solid #ded2f5;padding:16px;border-radius:14px;margin:14px 0" id="policy27"><h3>'+l('B2C plan simulator','Simulasi paket B2C')+'</h3><div class="unitFields">'+pick('plan',l('Plan','Paket'),levels27)+pick('format','Format',['Micro Drama · 60 s','Webtoon · 10 panel','Ad Series · 30 s','Story Reel · 30 s'])+pick('tier',l('Affiliate','Afiliasi'),['Diamond · 51+','Platinum · 31–50','Gold · 16–30','Silver · 6–15','Bronze · 1–5',l('Organic','Organik')])+pick('cost',l('Cost per credit','Biaya per kredit'),['$0.006 · baseline','$0.005 · target','$0.0045'])+'</div><div class="unitFields">'+[l('Storage (GB)','Penyimpanan (GB)'),l('Production days retained','Retensi produksi (hari)'),l('Parallel jobs','Proses paralel'),l('Projects (0 = unlimited)','Proyek (0 = tanpa batas)')].map((t,i)=>'<label>'+t+'<input class="input" type="number" min="'+(i===3?0:1)+'" max="10000" step="1" data-ent27="'+i+'" required></label>').join('')+'</div><div data-result="plan27" aria-live="polite"></div><button type="button" class="btn" data-save27>'+l('Save limits locally','Simpan batas di browser')+'</button><small data-saved27></small><p>'+l('Full usage, $0.025/GB, 3% other costs. Uses gateway and subscription discount below. Excludes extra transfer. Top-ups earn no commission.','Kuota terpakai penuh, $0,025/GB, biaya lain 3%. Mengikuti gateway dan diskon langganan di bawah. Transfer tambahan belum dihitung. Komisi isi ulang 0%.')+'</p><details><summary>'+l('AI model selection','Pemilihan model AI')+'</summary><p>Micro Drama · Webtoon · Ad Series · Story Reel</p><p>'+l('Indonesian dialogue defaults to ElevenLabs. Preserve approved voices. Seedance Flash from Starter, regular from Creator after QA. LTX video is experimental. Standalone image and voice APIs require verification.','Dialog Indonesia memakai ElevenLabs secara default. Pertahankan suara yang disetujui. Seedance Flash mulai Starter, reguler mulai Creator setelah uji. Video LTX masih eksperimen. API gambar dan suara terpisah perlu verifikasi.')+'</p></details></section>'
}
function show27(f,c,l,usd,line){
 const box=f.querySelector('#policy27'),get=k=>+box.querySelector('[data-p27="'+k+'"]').value,i=get('plan'),a=get('tier'),k=get('format'),inputs=[...box.querySelectorAll('[data-ent27]')]
 if(box.dataset.current!==String(i)){box.dataset.current=i;inputs.forEach((el,j)=>el.value=benefits27(i)[j]);box.querySelector('[data-saved27]').textContent=''}
 let plan=typeof CWPrice==='object'?CWPrice.catalog.find(v=>v.id==='cw-'+levels27[i].toLowerCase()):null
 let price=(plan?plan.cents/100:[15,30,75,150][i])*(1-c.subPromo/100),qty=plan?.credits||[1000,2000,5000,10000][i],unit=[unitCost(c,'economy').credits,250,unitCost(c,'standard',.5).credits,unitCost(c,'economy',.5).credits][k]
 let out=box.querySelector('[data-result=plan27]')
 if(!inputs.every(el=>el.validity.valid)||price<=0){out.textContent=l('Check limits and discount','Periksa batas dan diskon');return}
 const first=[40,35,30,25,20,0][a],renew=[18,16,14,12,10,0][a],base=qty*[.006,.005,.0045][get('cost')]+.025*Number(inputs[0].value)
 const m=(rate,min,net)=>{const margin=100*(net-base-c.fixed)/net-3-rate-c.fee*(1+c.tax/100);return margin.toFixed(2)+'% · '+(margin<0?l('Loss','Rugi'):margin<min-1e-8?l('Below target','Di bawah target'):l('Within target','Sesuai target'))}
 out.innerHTML=line(levels27[i],usd(price)+' · '+qty+' cr')+line(l('Episodes · base estimate','Episode · estimasi dasar'),Math.floor(qty/unit)+' × '+unit+' cr')+line(l('First month','Bulan pertama')+' · '+first+'%',m(first,10,price))+line(l('Full renewal','Perpanjangan normal')+' · '+renew+'%',m(renew,a===5?50:35,plan?plan.cents/100:[15,30,75,150][i]))
 box.querySelector('[data-save27]').onclick=()=>{if(!inputs.every(e=>e.validity.valid))return;localStorage.setItem('cw27.plan.'+i,JSON.stringify(inputs.map(e=>Number(e.value))));box.querySelector('[data-saved27]').textContent=l(' Saved',' Tersimpan')}
}

function pricingUI(){
 const c=config(),id=document.documentElement.lang==='id'||new URLSearchParams(location.search).get('lang')==='id',l=(a,b)=>id?b:a;
 const field=(k,label)=>'<label>'+label+'<input class="input" type="number" min="0" step="any" required name="'+k+'" value="'+c[k]+'"></label>';
 const order=(k,title)=>'<section><h3>'+title+'</h3>'+field(k,l('Included credits','Kredit paket'))+field(k+'Bonus',l('Bonus credits','Bonus kredit'))+field(k+'Price',l('List price before tax ($)','Harga sebelum pajak ($)'))+field(k+'Promo',l('Discount (%)','Diskon (%)'))+'<div data-result="'+k+'"></div></section>';
 return '<form id="cwUnit" class="card"><h2>'+l('Pricing & margins','Biaya dan margin')+'</h2><p>'+l('USD simulation. Changes apply locally to new estimates, never to billing. Use a separate scenario for each payment method.','Simulasi dalam USD. Pengaturan berlaku lokal untuk estimasi baru. Tidak mengubah tagihan. Coba tiap metode pembayaran secara terpisah.')+'</p>'+
 calc27(l)+'<h3>'+l('Base rates · USD','Tarif dasar · USD')+'</h3><div class="unitFields">'+field('economy',l('Economy / minute','Ekonomi / menit'))+field('standard',l('Standard / minute','Standar / menit'))+field('premium',l('Premium / minute','Premium / menit'))+field('chat',l('GPT chat per episode ($)','Chat GPT per episode ($)'))+field('infra',l('Other hosting per minute ($)','Server lain per menit ($)'))+field('buffer',l('Retry reserve (%)','Cadangan percobaan ulang (%)'))+field('margin',l('Target contribution margin (%)','Target margin kontribusi (%)'))+field('fee',l('Gateway on checkout (%)','Gateway dari total pembayaran (%)'))+field('fixed',l('Fixed fee per payment ($)','Biaya tetap per pembayaran ($)'))+field('tax',l('Sales tax added (%)','Pajak penjualan tambahan (%)'))+'</div>'+
 '<p>'+l('Estimate GPT from input and output usage. Gateway is applied once per payment including tax. Sales tax is excluded from revenue. Income tax and fixed overhead are excluded.','Estimasi GPT mencakup token masukan dan keluaran. Gateway dihitung sekali dari pembayaran termasuk pajak. Pajak penjualan tidak masuk pendapatan. Belum termasuk pajak penghasilan dan biaya tetap perusahaan.')+'</p>'+admin9(c,field)+
 '<div data-result="episode"></div><div class="unitOrders">'+order('sub',l('Subscription / cycle','Langganan per periode'))+order('top',l('Credit top-up','Isi ulang kredit'))+'</div>'+
 '<p>'+l('Assumes all credits including bonuses are used. Credit cost includes the production allowance once. Minimum price is after discounts and before sales tax.','Asumsi semua kredit dan bonus terpakai. Biaya pemakaian kredit sudah mencakup alokasi produksi. Harga minimum dihitung sesudah diskon dan sebelum pajak penjualan.')+'</p>'+
 '<button class="btn primary" type="submit">'+l('Save simulation','Simpan simulasi')+'</button> <button type="button" class="btn" data-defaults>'+l('Load example','Muat contoh')+'</button> <span role="status"></span></form>';
}
function refreshPricing(f,save=false){
 const id=document.documentElement.lang==='id'||new URLSearchParams(location.search).get('lang')==='id',l=(a,b)=>id?b:a,usd=n=>n.toLocaleString(id?'id-ID':'en-US',{style:'currency',currency:'USD'}),status=f.querySelector('[role=status]');
 const c={...Object.fromEntries(Object.keys(defaults).map(k=>[k,f.elements.namedItem(k).value===''?NaN:+f.elements.namedItem(k).value])),vendors:readVendors(f)};
 status.textContent='';for(const k of tiers9.slice(0,4))f.elements.namedItem(k).readOnly=false;const ok=valid(c);f.querySelector('button[type=submit]').disabled=!ok;
 if(!ok){f.querySelectorAll('[data-result]').forEach(el=>el.textContent='');status.textContent=l('Complete all fields. Vendor usage, rates and production minutes must be positive.','Lengkapi semua bidang. Tarif vendor, jumlah pemakaian, dan menit produksi harus lebih dari nol.');return}
 const render=(k,v)=>f.querySelector('[data-result="'+k+'"]').innerHTML=v;
 const line=(name,val)=>'<div class="unitLine"><span>'+name+'</span><strong>'+val+'</strong></div>';
 show27(f,c,l,usd,line);const perMin=unitCost(c,'standard').vercel;
 for(const k of [...tiers9.slice(0,4)])f.elements.namedItem(k).readOnly=c.vendors.some(v=>v.tier===k);
 render('vc',line(l('Allocated Vercel / minute','Vercel per menit'), 'US$ '+perMin.toFixed(6)));
 render('episode','<h3>'+l('60 seconds · cost → credits → creator equivalent','60 detik · biaya → kredit → nilai untuk kreator')+'</h3>'+['economy','standard','premium'].map(k=>{const u=unitCost(c,k);return line(modes[k].name[id?1:0],usd(u.cost)+' → '+u.credits+' → '+usd(equivalent(u.credits,c)))}).join(''));
 for(const k of ['sub','top']){
 const x=sale(c,k),low=x.margin===null||x.margin<c.margin-1e-8;
 render(k,line(l('Customer pays','Dibayar pembeli'),usd(x.paid))+line(l('Sales tax','Pajak penjualan'),usd(x.tax))+line('Gateway',usd(x.gateway))+line(l('Credit usage cost','Biaya penggunaan kredit'),usd(x.cost))+line(l('Contribution','Kontribusi'),usd(x.profit))+line(l('Gross margin before gateway','Margin kotor sebelum gateway'),x.net?((x.net-x.cost)/x.net*100).toFixed(2)+'%':'—')+line(l('Margin after gateway','Margin setelah gateway'),x.margin===null?'—':x.margin.toFixed(2)+'%')+line(l('Min. net price','Harga minimum neto'),usd(x.floor))+'<b style="color:'+(low?'#a21a40':'#096545')+'">'+(x.profit<0?l('Loss','Rugi'):low?l('Below target','Di bawah target'):l('Meets target','Memenuhi target'))+'</b>')
 }
 if(save){try{localStorage.setItem(pricingKey,JSON.stringify(c));status.textContent=l('Saved in this browser.','Disimpan di browser ini.')}catch{status.textContent=l('Storage unavailable.','Penyimpanan tidak tersedia.')}}
}
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('input',e=>{if(e.target.form?.id==='cwUnit'&&e.target.type!=='file'&&e.target.type!=='checkbox')refreshPricing(e.target.form)});
 document.addEventListener('change',e=>{if(e.target.matches('#cwUnit [data-focus9]'))import9(e.target)});
 document.addEventListener('submit',e=>{if(e.target.id==='cwUnit'){e.preventDefault();refreshPricing(e.target,true)}});
 document.addEventListener('click',e=>{
 const f=e.target.closest('#cwUnit');if(!f)return;
 const list=f.querySelector('[data-vendors]');
 if(e.target.matches('[data-defaults]')){for(const k in defaults)f.elements.namedItem(k).value=defaults[k];list.innerHTML='';f.querySelector('[data-match9]').innerHTML=''}
 else if(e.target.matches('[data-add9]')){list.insertAdjacentHTML('beforeend',vendor9({tier:'standard'}));list.lastElementChild.querySelector('input').focus()}
 else if(e.target.matches('[data-del9]'))e.target.closest('.v9').remove();
 else return;
 refreshPricing(f)
 });
}

function estimate(format,duration,tier){
 const m=modes[tier]||modes.standard,web=format==='webtoon',d=Math.max(5,Number(duration)||60),base=web?[200,250,400][[modes.economy,modes.standard,modes.premium].indexOf(m)]:unitCost(config(),m===modes.economy?"economy":m===modes.premium?"premium":"standard",web?.38:d/60).credits;
 const names=web?[['Story & script','Cerita & naskah'],['Panel images & references','Gambar panel & referensi'],['Lettering & export','Lettering & ekspor'],['Revision reserve','Cadangan revisi']]:[['Story & script','Cerita & naskah'],['Stills / keyframes','Gambar / keyframe'],['Dialogue & voice','Dialog & suara'],['Selective motion','Gerakan selektif'],['Sound effects & ambience','Efek suara & suasana'],['Soundtrack','Musik latar'],['Subtitle, export & reserve','Takarir, ekspor & cadangan']];
 const factors=web?[.15,.65,.10,.10]:m.factors;let left=base;
 const lines=names.map((name,i)=>{let cr=i===names.length-1?left:Math.min(left,Math.round(base*factors[i]));left-=cr;return {name,cr}});
 return {total:base,lines,duration:d,format,tier};
}
function initial(format='drama',duration=60){const q=estimate(format,duration,'standard');return {tier:'standard',cap:q.total,duration:q.duration,format,chosen:false,estimate:q.total}}
function modal(opts={}){
 // The guide is hosted in a same-origin iframe. Open the dialog in the Studio viewport, not the iframe's variable-height document.
 try{if(window.parent!==window&&window.parent.CWBudget&&window.parent.document.querySelector('#root'))return window.parent.CWBudget.modal(opts)}catch{}
 const existing=document.querySelector('dialog.cwBudgetModal[open]');if(existing)return existing;
 const {format='drama',duration=60,budget=null,lang='en',advanced=false,lockDuration=false,onApply,onClose}=opts;
 const L=(a,b)=>T(lang,a,b),M=n=>money(n,lang),b={...initial(format,duration),...budget,format,duration},d=document.createElement('dialog');
 d.className='cwBudgetModal';d.id='cw-budget-dialog';d.setAttribute('aria-label',L('Episode production budget','Anggaran produksi per episode'));
 d.innerHTML='<form><header><div><small>CASTLEWORLD STUDIO · '+L('Production planning','Perencanaan produksi')+'</small><h2>'+L('What budget works for you?','Tentukan bujet produksi')+'</h2><p>'+L('Choose an estimate for one episode. Change the maximum at any time before generation.','Pilih estimasi per episode. Batas maksimal dapat diubah sebelum membuat video.')+'</p></div><button type="button" data-close aria-label="Close">×</button></header><div class="cw-budget-body"><label>'+L(format==='webtoon'?'Planning unit':'Target duration (seconds)',format==='webtoon'?'Unit perencanaan':'Target durasi (detik)')+' '+(format==='webtoon'?'<b>1 chapter · 20 panels (demo)</b>':'<input type="number" name="duration" min="5" max="600" value="'+b.duration+'" required '+(lockDuration?'readonly':'')+'>')+'</label><div class="cwTier" role="radiogroup">'+Object.entries(modes).map(([key,v])=>'<label class="cw-tier-option"><input type="radio" name="tier" value="'+key+'" '+(key===b.tier?'checked':'')+'><div class="cw-tier-copy"><div class="cw-tier-title"><strong>'+T(lang,...v.name)+'</strong><span data-quote="'+key+'"></span></div><small>'+L(...({economy:['More reuse; selective 480/720p motion','Lebih banyak penggunaan ulang aset; gerakan 480/720p selektif'],standard:['Recommended · 720p, balanced coverage','Rekomendasi · 720p, cakupan seimbang'],premium:['1080p where useful, more refinement','1080p bila perlu, lebih banyak penyempurnaan']}[key]))+'</small></div></label>').join('')+'</div><div class="cw-cost-list"></div><label>'+L('Maximum budget per '+(format==='webtoon'?'chapter':'episode'),'Batas bujet per '+(format==='webtoon'?'chapter':'episode'))+' (cr)<input type="number" name="cap" min="1" max="999999" value="'+b.cap+'" required></label><output></output><p class="cwBudgetHint">'+L('Illustrative rate: USD reflects the selected credit package. A recommendation is not a quote. Actual estimates can be lower or higher; re-plan or explicitly raise the cap before any spend.','Tarif ilustratif: nilai USD mengikuti paket kredit acuan. Rekomendasi bukan penawaran final. Estimasi aktual bisa lebih rendah atau tinggi; sesuaikan rencana atau naikkan batas secara eksplisit sebelum belanja.')+'</p>'+(advanced?'<p class="cwBudgetHint">'+L('Advanced: quality, model, retries and per-shot allocation are adjustable in Studio; they must fit this same cap.','Advanced: kualitas, model, retry dan alokasi per shot dapat diatur di Studio; semuanya tetap mengikuti batas ini.')+'</p>':'')+'</div><footer><button type="button" data-later>'+L('Decide later','Tentukan nanti')+'</button><button type="submit" class="primary">'+L('Save budget plan','Simpan rencana bujet')+'</button></footer></form>';
 const f=d.querySelector('form'),el=f.elements, dur=()=>format==='webtoon'?60:Math.max(5,+el.duration.value||60);
 function draw(reset=false){let tier=el.tier.value,q=estimate(format,dur(),tier);if(reset)el.cap.value=q.total;for(const k of Object.keys(modes))d.querySelector('[data-quote="'+k+'"]').textContent=M(estimate(format,dur(),k).total);d.querySelector('.cw-cost-list').innerHTML=q.lines.map(row=>'<div><span>'+T(lang,...row.name)+'</span><b>'+M(row.cr)+'</b></div>').join('')+'<div class="cw-cost-total"><strong>'+L('Estimated total','Total estimasi')+'</strong><strong>'+M(q.total)+'</strong></div>';const diff=+el.cap.value-q.total;d.querySelector('output').textContent=diff<0?L('Plan is above your cap by ','Rencana melebihi batas sebesar ')+M(-diff)+'. '+L('AI must reduce scope or request approval to raise it.','AI harus mengurangi lingkup atau meminta persetujuan untuk menaikkan.'):L('Room below cap: ','Ruang di bawah batas: ')+M(diff);d.querySelector('output').className=diff<0?'warn':'ok';return {...b,tier,duration:dur(),cap:+el.cap.value,estimate:q.total,chosen:true}}
 f.addEventListener('change',e=>draw(e.target.name==='tier'||e.target.name==='duration'));f.addEventListener('input',()=>draw());f.onsubmit=e=>{e.preventDefault();const v=draw();if(!Number.isFinite(v.cap)||v.cap<1)return;onApply(v);d.close()};d.querySelector('[data-close]').onclick=()=>d.close();d.querySelector('[data-later]').onclick=()=>{onApply({...initial(format,dur()),chosen:false,deferred:true});d.close()};d.onclose=()=>{d.remove();onClose?.()};document.body.append(d);draw();d.showModal();return d;
}
window.CWBudget={benefits27,equivalent,focus9,pricingUI,refreshPricing,config,unitCost,sale,valid,estimate,initial,modal,money,T,esc,modes};
})();