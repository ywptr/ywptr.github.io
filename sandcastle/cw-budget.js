/* Prototype tariffs only. No provider calls or billing. */
(function(){
const T=(lang,en,id)=>lang==='id'?id:en;
const modes={economy:{name:['Economy','Ekonomi'],cr:500,factors:[.07,.13,.08,.59,.06,.04,.03]},standard:{name:['Standard','Standar'],cr:800,factors:[.06,.12,.07,.60,.06,.05,.04]},premium:{name:['Premium','Premium'],cr:1500,factors:[.05,.11,.08,.62,.06,.05,.03]}};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=(n,lang='en')=>lang==='id'?Math.round(n).toLocaleString('id-ID')+' kredit · '+(n<0?'−':'')+'US$'+(Math.abs(n)/100).toLocaleString('id-ID',{minimumFractionDigits:2,maximumFractionDigits:2}):Math.round(n).toLocaleString('en-US')+' cr · $'+(n/100).toFixed(2);
// Illustrative internal USD. Each credit has a $0.01 reference value before checkout.
const defaults={economy:5,standard:8,premium:15,chat:.10,infra:.20,buffer:5,margin:40,fee:3,fixed:.30,tax:0,sub:2000,subBonus:0,subPrice:22,subPromo:0,top:500,topBonus:0,topPrice:6,topPromo:0};
const pricingKey='cw.demo.unitCosts.v1';
function valid(c){return Object.keys(defaults).every(k=>Number.isFinite(c[k])&&c[k]>=0&&c[k]<=1000000)&&['economy','standard','premium','sub','top'].every(k=>c[k]>0)&&['sub','top','subBonus','topBonus'].every(k=>Number.isInteger(c[k]))&&['tax','buffer','subPromo','topPromo'].every(k=>c[k]<=100)&&c.margin+c.fee*(1+c.tax/100)<99.99}
function config(){try{const c={...defaults,...JSON.parse(localStorage.getItem(pricingKey))};if(valid(c))return c}catch{}return {...defaults}}
function unitCost(c,tier,scale=1){
 const generation=c[tier]*scale,chat=c.chat,infra=c.infra*scale,cost=(generation+chat+infra)*(1+c.buffer/100);
 return {generation,chat,infra,cost,credits:Math.ceil(cost*100/(1-c.margin/100)-1e-9)}
}
function sale(c,k){
 const qty=c[k]+c[k+'Bonus'],cost=qty/100*(1-c.margin/100),net=c[k+'Price']*(1-c[k+'Promo']/100),tax=net*c.tax/100,paid=net+tax,gateway=paid*c.fee/100+c.fixed,profit=net-cost-gateway;
 const floor=Math.ceil(100*(cost+c.fixed)/(1-c.margin/100-(1+c.tax/100)*c.fee/100)-1e-9)/100;
 return {qty,cost,net,tax,paid,gateway,profit,margin:net?profit/net*100:null,floor}
}
function pricingUI(){
 const c=config(),id=document.documentElement.lang==='id'||new URLSearchParams(location.search).get('lang')==='id',l=(a,b)=>id?b:a;
 const field=(k,label)=>'<label>'+label+'<input class="input" type="number" min="0" step="any" required name="'+k+'" value="'+c[k]+'"></label>';
 const order=(k,title)=>'<section><h3>'+title+'</h3>'+field(k,l('Included credits','Kredit paket'))+field(k+'Bonus',l('Bonus credits','Bonus kredit'))+field(k+'Price',l('List price before tax ($)','Harga sebelum pajak ($)'))+field(k+'Promo',l('Discount (%)','Diskon (%)'))+'<div data-result="'+k+'"></div></section>';
 return '<form id="cwUnit" class="card"><h2>'+l('Pricing & margins','Biaya dan margin')+'</h2><p>'+l('USD simulation. Changes apply locally to new estimates, never to billing. Use a separate scenario for each payment method.','Simulasi dalam USD. Pengaturan berlaku lokal untuk estimasi baru. Tidak mengubah tagihan. Coba tiap metode pembayaran secara terpisah.')+'</p>'+
 '<h3>'+l('Media API cost per minute ($)','Biaya API media per menit ($)')+'</h3><div class="unitFields">'+field('economy',l('Economy','Ekonomi'))+field('standard',l('Standard','Standar'))+field('premium','Premium')+field('chat',l('GPT chat per episode ($)','Chat GPT per episode ($)'))+field('infra',l('Server & storage per minute ($)','Server dan penyimpanan per menit ($)'))+field('buffer',l('Retry reserve (%)','Cadangan percobaan ulang (%)'))+field('margin',l('Target contribution margin (%)','Target margin kontribusi (%)'))+field('fee',l('Gateway on checkout (%)','Gateway dari total pembayaran (%)'))+field('fixed',l('Fixed fee per payment ($)','Biaya tetap per pembayaran ($)'))+field('tax',l('Sales tax added (%)','Pajak penjualan tambahan (%)'))+'</div>'+
 '<p>'+l('Estimate GPT from input and output usage. Gateway is applied once per payment including tax. Sales tax is excluded from revenue. Income tax and fixed overhead are excluded.','Estimasi GPT mencakup token masukan dan keluaran. Gateway dihitung sekali dari pembayaran termasuk pajak. Pajak penjualan tidak masuk pendapatan. Belum termasuk pajak penghasilan dan biaya tetap perusahaan.')+'</p>'+
 '<div data-result="episode"></div><div class="unitOrders">'+order('sub',l('Subscription / cycle','Langganan per periode'))+order('top',l('Credit top-up','Isi ulang kredit'))+'</div>'+
 '<p>'+l('Assumes all credits including bonuses are used. Credit cost includes the production allowance once. Minimum price is after discounts and before sales tax.','Asumsi semua kredit dan bonus terpakai. Biaya pemakaian kredit sudah mencakup alokasi produksi. Harga minimum dihitung sesudah diskon dan sebelum pajak penjualan.')+'</p>'+
 '<button class="btn primary" type="submit">'+l('Save simulation','Simpan simulasi')+'</button> <button type="button" class="btn" data-defaults>'+l('Load example','Muat contoh')+'</button> <span role="status"></span></form>';
}
function refreshPricing(f,save=false){
 const id=document.documentElement.lang==='id'||new URLSearchParams(location.search).get('lang')==='id',l=(a,b)=>id?b:a,usd=n=>n.toLocaleString(id?'id-ID':'en-US',{style:'currency',currency:'USD'}),status=f.querySelector('[role=status]');
 const c=Object.fromEntries([...f.querySelectorAll('input')].map(el=>[el.name,el.valueAsNumber]));
 status.textContent='';const ok=valid(c);f.querySelector('button[type=submit]').disabled=!ok;
 if(!ok){f.querySelectorAll('[data-result]').forEach(el=>el.textContent='');status.textContent=l('Check amounts, rates and target margin.','Periksa angka, persentase dan target margin.');return}
 const render=(k,v)=>f.querySelector('[data-result="'+k+'"]').innerHTML=v;
 const line=(name,val)=>'<div class="unitLine"><span>'+name+'</span><strong>'+val+'</strong></div>';
 render('episode','<h3>'+l('60-second episode · cost with reserve → credits','Episode 60 detik · biaya termasuk cadangan → kredit')+'</h3>'+['economy','standard','premium'].map(k=>{const u=unitCost(c,k);return line(modes[k].name[id?1:0],usd(u.cost)+' → '+u.credits)}).join(''));
 for(const k of ['sub','top']){
 const x=sale(c,k),low=x.margin===null||x.margin<c.margin-1e-8;
 render(k,line(l('Customer pays','Dibayar pembeli'),usd(x.paid))+line(l('Sales tax','Pajak penjualan'),usd(x.tax))+line('Gateway',usd(x.gateway))+line(l('Credit usage cost','Biaya penggunaan kredit'),usd(x.cost))+line(l('Contribution','Kontribusi'),usd(x.profit))+line(l('Margin','Margin'),x.margin===null?'—':x.margin.toFixed(2)+'%')+line(l('Min. net price','Harga minimum neto'),usd(x.floor))+'<b style="color:'+(low?'#a21a40':'#096545')+'">'+(x.profit<0?l('Loss','Rugi'):low?l('Below target','Di bawah target'):l('Meets target','Memenuhi target'))+'</b>')
 }
 if(save){try{localStorage.setItem(pricingKey,JSON.stringify(c));status.textContent=l('Saved in this browser.','Disimpan di browser ini.')}catch{status.textContent=l('Storage unavailable.','Penyimpanan tidak tersedia.')}}
}
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('input',e=>{if(e.target.form?.id==='cwUnit')refreshPricing(e.target.form)});
 document.addEventListener('submit',e=>{if(e.target.id==='cwUnit'){e.preventDefault();refreshPricing(e.target,true)}});
 document.addEventListener('click',e=>{if(e.target.matches('#cwUnit [data-defaults]')){const f=e.target.form;for(const k in defaults)f.elements.namedItem(k).value=defaults[k];refreshPricing(f)}});
}

function estimate(format,duration,tier){
 const m=modes[tier]||modes.standard,web=format==='webtoon',d=Math.max(5,Number(duration)||60),base=unitCost(config(),m===modes.economy?"economy":m===modes.premium?"premium":"standard",web?.38:d/60).credits;
 const names=web?[['Story & script','Cerita & naskah'],['Panel images & references','Gambar panel & referensi'],['Lettering & export','Lettering & ekspor'],['Revision reserve','Cadangan revisi']]:[['Story & script','Cerita & naskah'],['Stills / keyframes','Gambar / keyframe'],['Dialogue & voice','Dialog & suara'],['Selective motion','Gerakan selektif'],['Sound effects & ambience','Efek suara & suasana'],['Soundtrack','Musik latar'],['Subtitle, export & reserve','Takarir, ekspor & cadangan']];
 const factors=web?[.15,.65,.10,.10]:m.factors;let left=base;
 const lines=names.map((name,i)=>{let cr=i===names.length-1?left:Math.round(base*factors[i]);left-=cr;return {name,cr}});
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
 d.innerHTML='<form><header><div><small>CASTLEWORLD STUDIO · '+L('Production planning','Perencanaan produksi')+'</small><h2>'+L('What budget works for you?','Tentukan bujet produksi')+'</h2><p>'+L('Choose an estimate for one episode. Change the maximum at any time before generation.','Pilih estimasi per episode. Batas maksimal dapat diubah sebelum membuat video.')+'</p></div><button type="button" data-close aria-label="Close">×</button></header><div class="cw-budget-body"><label>'+L(format==='webtoon'?'Planning unit':'Target duration (seconds)',format==='webtoon'?'Unit perencanaan':'Target durasi (detik)')+' '+(format==='webtoon'?'<b>1 chapter · 20 panels (demo)</b>':'<input type="number" name="duration" min="5" max="600" value="'+b.duration+'" required '+(lockDuration?'readonly':'')+'>')+'</label><div class="cwTier" role="radiogroup">'+Object.entries(modes).map(([key,v])=>'<label class="cw-tier-option"><input type="radio" name="tier" value="'+key+'" '+(key===b.tier?'checked':'')+'><div class="cw-tier-copy"><div class="cw-tier-title"><strong>'+T(lang,...v.name)+'</strong><span data-quote="'+key+'"></span></div><small>'+L(...({economy:['More reuse; selective 480/720p motion','Lebih banyak penggunaan ulang aset; gerakan 480/720p selektif'],standard:['Recommended · 720p, balanced coverage','Rekomendasi · 720p, cakupan seimbang'],premium:['1080p where useful, more refinement','1080p bila perlu, lebih banyak penyempurnaan']}[key]))+'</small></div></label>').join('')+'</div><div class="cw-cost-list"></div><label>'+L('Maximum budget per '+(format==='webtoon'?'chapter':'episode'),'Batas bujet per '+(format==='webtoon'?'chapter':'episode'))+' (cr)<input type="number" name="cap" min="1" max="999999" value="'+b.cap+'" required></label><output></output><p class="cwBudgetHint">'+L('Illustrative rate: 100 credits = $1.00 reference value. A recommendation is not a quote. Actual estimates can be lower or higher; re-plan or explicitly raise the cap before any spend.','Tarif ilustratif: nilai acuan 100 kredit = $1,00. Rekomendasi bukan penawaran final. Estimasi aktual bisa lebih rendah atau tinggi; sesuaikan rencana atau naikkan batas secara eksplisit sebelum belanja.')+'</p>'+(advanced?'<p class="cwBudgetHint">'+L('Advanced: quality, model, retries and per-shot allocation are adjustable in Studio; they must fit this same cap.','Advanced: kualitas, model, retry dan alokasi per shot dapat diatur di Studio; semuanya tetap mengikuti batas ini.')+'</p>':'')+'</div><footer><button type="button" data-later>'+L('Decide later','Tentukan nanti')+'</button><button type="submit" class="primary">'+L('Save budget plan','Simpan rencana bujet')+'</button></footer></form>';
 const f=d.querySelector('form'),el=f.elements, dur=()=>format==='webtoon'?60:Math.max(5,+el.duration.value||60);
 function draw(reset=false){let tier=el.tier.value,q=estimate(format,dur(),tier);if(reset)el.cap.value=q.total;for(const k of Object.keys(modes))d.querySelector('[data-quote="'+k+'"]').textContent=M(estimate(format,dur(),k).total);d.querySelector('.cw-cost-list').innerHTML=q.lines.map(row=>'<div><span>'+T(lang,...row.name)+'</span><b>'+M(row.cr)+'</b></div>').join('')+'<div class="cw-cost-total"><strong>'+L('Estimated total','Total estimasi')+'</strong><strong>'+M(q.total)+'</strong></div>';const diff=+el.cap.value-q.total;d.querySelector('output').textContent=diff<0?L('Plan is above your cap by ','Rencana melebihi batas sebesar ')+M(-diff)+'. '+L('AI must reduce scope or request approval to raise it.','AI harus mengurangi lingkup atau meminta persetujuan untuk menaikkan.'):L('Room below cap: ','Ruang di bawah batas: ')+M(diff);d.querySelector('output').className=diff<0?'warn':'ok';return {...b,tier,duration:dur(),cap:+el.cap.value,estimate:q.total,chosen:true}}
 f.addEventListener('change',e=>draw(e.target.name==='tier'||e.target.name==='duration'));f.addEventListener('input',()=>draw());f.onsubmit=e=>{e.preventDefault();const v=draw();if(!Number.isFinite(v.cap)||v.cap<1)return;onApply(v);d.close()};d.querySelector('[data-close]').onclick=()=>d.close();d.querySelector('[data-later]').onclick=()=>{onApply({...initial(format,dur()),chosen:false,deferred:true});d.close()};d.onclose=()=>{d.remove();onClose?.()};document.body.append(d);draw();d.showModal();return d;
}
window.CWBudget={pricingUI,refreshPricing,config,unitCost,sale,valid,estimate,initial,modal,money,T,esc,modes};
})();
