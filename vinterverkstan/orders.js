/* Loaded after the existing catalogue. A failed connection leaves the shareable list intact. */
(()=>{
 const form=document.querySelector('#request-form'), status=document.querySelector('#request-status'), eta=document.querySelector('#eta'), submit=document.querySelector('#request-submit');
 let variants=[],settings=null,remaining=0,connected=false;
 const lines=()=>basket.map(x=>({sku:x.id+':'+x.size,color:x.color,qty:x.qty}));
 function refreshEta(){const rows=lines();submit.disabled=!connected||!settings?.accepting||!rows.length||rows.some(x=>!variants.some(v=>v.id===x.sku&&v.enabled&&v.colors.includes(x.color)));if(!rows.length){eta.textContent='Välj produkter för en preliminär leveranstid.';return}if(!connected){eta.textContent='Leveranstid bekräftas personligen.';return}const e=VV.estimate(rows,variants,settings,remaining);eta.textContent=e?'Beräknad produktion: '+(e.minutes/60).toFixed(1)+' timmar · klar om cirka '+e.days+' dagar efter bekräftelse.':'Leveranstid behöver bekräftas för den här kombinationen.'}
 const previousRender=render;render=function(){previousRender();refreshEta()};refreshEta();
 async function load(){if(!VV.configured){status.textContent='Digital beställning är inte aktiverad. Dela önskelistan istället.';return}
 try{const [v,s,q]=await Promise.all([VV.read('vv_variants','select=*'),VV.read('vv_settings','id=eq.1'),VV.rpc('vv_queue')]);variants=v;settings=s[0];remaining=Number(q.remaining_minutes);if(!settings)throw Error('Inställningar saknas');connected=true;
 for(const p of products)for(let i=0;i<p.sizes.length;i++){const a=variants.find(v=>v.id===p.id+':'+i);if(a)p.sizes[i][1]=a.price}
 document.querySelectorAll('#products select').forEach(el=>el.dispatchEvent(new Event('change')));render();
 status.textContent=settings.accepting?'Förfrågan är inte bindande. Betala via Swish efter bekräftelse.':'Beställningar är pausade. Du kan fortfarande dela önskelistan.';
 }catch(e){connected=false;status.textContent='Kunde inte hämta aktuell leveranstid. Dela önskelistan istället.';refreshEta()}}
 form.addEventListener('submit',async e=>{e.preventDefault();if(submit.disabled)return;submit.disabled=true;const data=new FormData(form);try{const id=await VV.rpc('vv_submit',{p_customer:String(data.get('customer')),p_contact:String(data.get('contact')),p_note:String(data.get('note')||''),p_lines:lines()});basket=[];render();form.reset();status.textContent='Förfrågan mottagen! Referens: '+id.slice(0,8)+'. Du får besked om pris och upphämtning personligen.'}catch(err){status.textContent='Förfrågan skickades inte: '+err.message;refreshEta()}});
 load();setInterval(()=>{if(connected)VV.rpc('vv_queue').then(q=>{remaining=Number(q.remaining_minutes);refreshEta()}).catch(()=>{connected=false;refreshEta()})},60000);
})();
