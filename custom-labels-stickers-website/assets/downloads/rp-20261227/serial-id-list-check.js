'use strict';
const form=document.getElementById('compare'), result=document.getElementById('result'), download=document.getElementById('download');
let report=null;
function text(tag,value){const e=document.createElement(tag);e.textContent=value;return e;}
function parseList(raw,name){
 if(raw==='')throw new Error(name+': enter at least one identifier.');
 const lines=raw.replace(/\r\n/g,'\n').replace(/\r/g,'\n').split('\n');
 if(lines[lines.length-1]==='')lines.pop();
 const errors=[];
 lines.forEach((s,i)=>{if(s==='')errors.push('blank line '+(i+1));else if(s!==s.trim())errors.push('whitespace at an edge on line '+(i+1));else if(/[\u0000-\u001f\u007f]/.test(s))errors.push('control character on line '+(i+1));});
 if(errors.length)throw new Error(name+': '+errors.slice(0,10).join('; ')+(errors.length>10?'; additional input errors remain.':'.'));
 return lines;
}
function counts(values){const out=new Map();values.forEach(x=>out.set(x,(out.get(x)||0)+1));return out;}
function duplicates(map){return [...map].filter(x=>x[1]>1).map(([id,count])=>({id,count}));}
function show(title,values,format){
 const section=document.createElement('section');section.append(text('h2',title+' ('+values.length+')'));
 if(!values.length)section.append(text('p','None in the supplied lists.'));
 else{const ul=document.createElement('ul');values.slice(0,100).forEach(v=>ul.append(text('li',format(v))));section.append(ul);if(values.length>100)section.append(text('p','Showing first 100; download JSON for the complete category.'));}
 result.append(section);
}
form.addEventListener('input',()=>{report=null;download.disabled=true;result.replaceChildren(text('p','Input changed. Compare again.'));});
form.addEventListener('submit',e=>{
 e.preventDefault();report=null;download.disabled=true;
 try{
 const expected=parseList(document.getElementById('expected').value,'Expected list'), observed=parseList(document.getElementById('observed').value,'Observed list');
 const a=counts(expected),b=counts(observed);
 const missing=[...a.keys()].filter(id=>!b.has(id)), unexpected=[...b.keys()].filter(id=>!a.has(id));
 const duplicateExpected=duplicates(a),duplicateObserved=duplicates(b);
 const clear=!missing.length&&!unexpected.length&&!duplicateExpected.length&&!duplicateObserved.length;
 report={kind:'supplied-text-list-comparison',generatedAt:new Date().toISOString(),scope:'These two supplied lists only; no physical inspection, allocation authorization, historical uniqueness or authenticity decision.',references:{expected:document.getElementById('expectedRef').value,observed:document.getElementById('observedRef').value},counts:{expectedRows:expected.length,observedRows:observed.length,expectedUnique:a.size,observedUnique:b.size},noDifferencesOrDuplicates:clear,missing,unexpected,duplicateExpected,duplicateObserved,supplied:{expected,observed}};
 result.replaceChildren(text('h2',clear?'No differences or duplicates in these supplied lists.':'Differences or duplicates need review.'),text('p','Rows: expected '+expected.length+', observed '+observed.length+'. Unique IDs: expected '+a.size+', observed '+b.size+'.'));
 show('Missing expected IDs',missing,x=>x);show('Unexpected observed IDs',unexpected,x=>x);show('Duplicate expected IDs',duplicateExpected,x=>x.id+' — '+x.count+' rows');show('Duplicate observed IDs',duplicateObserved,x=>x.id+' — '+x.count+' rows');
 result.append(text('p','Resolve exceptions against the authorized data and physical records before release.'));download.disabled=false;
 }catch(error){result.replaceChildren(text('p','Input needs correction. '+error.message));}
});
form.addEventListener('reset',()=>{report=null;download.disabled=true;result.replaceChildren(text('p','Enter both lists to begin.'));});
download.addEventListener('click',()=>{if(!report)return;const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='serial-id-list-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
