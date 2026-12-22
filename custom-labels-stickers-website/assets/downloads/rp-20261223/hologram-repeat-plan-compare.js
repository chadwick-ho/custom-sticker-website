
const form=document.getElementById('compare'), result=document.getElementById('result');
function value(id){const e=document.getElementById(id);return e.value.trim()===''?null:Number(e.value);}
function requireRepeats(){const required=value('repeats')>0;['repeatQty','aRepeat','bRepeat'].forEach(id=>{document.getElementById(id).required=required;});}
form.addEventListener('input',requireRepeats);
form.addEventListener('submit',event=>{
 event.preventDefault();requireRepeats();if(!form.reportValidity())return;
 const q=value('firstQty'), n=value('repeats'), rq=n>0?value('repeatQty'):0;
 const af=value('aFirst'), bf=value('bFirst'), ar=n>0?value('aRepeat'):0, br=n>0?value('bRepeat'):0;
 const numbers=[q,n,rq,af,bf,ar,br];if(numbers.some(x=>x===null||!Number.isFinite(x))||q<1||n<0||!Number.isSafeInteger(q)||!Number.isSafeInteger(n)||(n>0&&!Number.isSafeInteger(rq))){result.textContent='Enter finite totals and whole, valid quantities.';return;}
 const count=q+n*rq, a=af+n*ar,b=bf+n*br;
 if(!Number.isSafeInteger(count)||!Number.isFinite(a)||!Number.isFinite(b)){result.textContent='The entries exceed the supported calculation range.';return;}
 const fmt=x=>new Intl.NumberFormat('en',{maximumFractionDigits:6}).format(x);
 result.replaceChildren();const p=document.createElement('p');p.textContent='Currency: '+document.getElementById('currency').value.trim()+'. Planned labels: '+fmt(count)+'.';result.append(p);
 const table=document.createElement('table');const values=[['Measure','Quote A','Quote B'],['Launch total',fmt(af),fmt(bf)],['Launch cost per label',fmt(af/q),fmt(bf/q)],['Planned total',fmt(a),fmt(b)],['Planned cost per label',fmt(a/count),fmt(b/count)]];
 values.forEach((row,i)=>{const tr=document.createElement('tr');row.forEach((v,j)=>{const c=document.createElement(i===0||j===0?'th':'td');c.textContent=v;if(i===0)c.scope='col';else if(j===0)c.scope='row';tr.append(c);});table.append(tr);});result.append(table);
 const note=document.createElement('p');note.textContent='Quote A minus Quote B for the entered plan: '+fmt(a-b)+'. Keep the quoted scope and release assumptions with this result.';result.append(note);
});
form.addEventListener('reset',()=>{result.textContent='Enter the written quote totals to begin.';setTimeout(requireRepeats,0);});
