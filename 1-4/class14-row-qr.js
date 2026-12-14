(()=>{
'use strict';
const release='2026-12-18';
const config={c:'1-4',t:'HOME-261215',title:'1年4組 家庭学習（12月15日・17日）',labels:['12月15日','12月17日']};
const jst=ms=>new Date(ms+9*3600000).toISOString().slice(0,10);
const validNo=s=>/^[0-9]{4}$/.test(s)&&s!=='0000';
const pct=s=>encodeURIComponent(s).replace(/~/g,'%7E');
const goodText=(s,n)=>typeof s==='string'&&s.length>0&&s.length<=n&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(s);
const digest=s=>Array.from(s).reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,7).toString(36);
function encode(type,meta,rows){
 const body=['RQ1',type,meta.c,meta.t,pct(meta.title),meta.labels.map(pct).join('~'),Array.from(rows,([n,v])=>n+v.toString(36).padStart(2,'0')).join('')].join('|');
 return body+'|'+digest(body);
}
function decode(raw){
 if(typeof raw!=='string'||raw.length>1950)return null;
 const p=raw.split('|');if(p.length!==8||p[0]!=='RQ1'||!/^[SR]$/.test(p[1])||!/^[A-Z0-9-]{1,14}$/.test(p[2])||!/^[A-Z0-9-]{1,32}$/.test(p[3])||!/^(?:[0-9]{4}[0-9a-z]{2}){1,40}$/.test(p[6])||digest(p.slice(0,7).join('|'))!==p[7])return null;
 try{
  const title=decodeURIComponent(p[4]),labels=p[5].split('~').map(decodeURIComponent);
  if(!goodText(title,52)||labels.length>6||!labels.every(x=>goodText(x,28))||new Set(labels).size!==labels.length)return null;
  const rows=new Map();
  for(let i=0;i<p[6].length;i+=6){
   const n=p[6].slice(i,i+4),v=parseInt(p[6].slice(i+4,i+6),36);
   if(!validNo(n)||v>=2**labels.length||rows.has(n))return null; rows.set(n,v);
  }
  if(p[1]==='S'&&rows.size!==1)return null;
  return {type:p[1],c:p[2],t:p[3],title,labels,rows};
 }catch{return null;}
}
const groupKey=d=>d.c+'|'+d.t;
const signature=d=>JSON.stringify([d.title,d.labels]);
const ownFlags=completion=>(completion?.has('15')?1:0)|(completion?.has('17')?2:0);
function addStudent(map,p,own,meta=config){
 if(!p||p.type!=='S'||groupKey(p)!==groupKey(meta)||signature(p)!==signature(meta))return 'この課題の生徒用QRをかざしてください。';
 const [[n,v]]=p.rows;
 if(n===own)return '自分の分はすでに入っています。';
 const seen=map.has(n);if(!seen&&map.size>=39)return 'これ以上は追加できません。';
 map.set(n,v);return seen?'同じ番号のデータを上書きしました。':'読み取りました。次の人のQRをかざしてください。';
}
function spans(rows){return [...rows].sort(([a],[b])=>a.localeCompare(b));}
if(typeof module==='object'&&module.exports){module.exports={encode,decode,jst,validNo,signature,groupKey,addStudent,config,ownFlags,spans};return;}
const $=id=>document.getElementById(id);
const panel=$('class14-qr');if(!panel||jst(Date.now())<release)return;
const teacher=location.hash==='#teacher-qr';
if(teacher){
 for(const s of panel.parentElement.children)if(s!==panel)s.hidden=true;
 $('row-student').hidden=true;$('row-teacher').hidden=false;$('row-qr-title').textContent='先生用 QR回収';
}
panel.hidden=false;
const status=$('row-qr-status'), count=$('row-count'), camera=$('row-camera'), cameraBox=$('row-camera-box');
const output=$('row-output'),qrCanvas=$('row-qr');
const scannerCanvas=document.createElement('canvas'), pixel=scannerCanvas.getContext('2d',{willReadFrequently:true});
let stream=null,timeout=null,session=0,cameraButton=null;
function stop(){
 session++;clearTimeout(timeout);timeout=null;
 if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}
 camera.srcObject=null;cameraBox.hidden=true;
 if(cameraButton){cameraButton.disabled=false;cameraButton=null;}
 scannerCanvas.width=scannerCanvas.height=1;
}
async function start(button,onRead){
 stop();
 if(!navigator.mediaDevices?.getUserMedia||typeof jsQR!=='function'||!pixel){status.textContent='カメラを使えません。このページを直接SafariやChromeで開いてください。';return;}
 const run=++session;cameraButton=button;button.disabled=true;cameraBox.hidden=false;status.textContent='カメラを許可し、QRを映してください。';
 try{
  const input=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:960},height:{ideal:720}}});
  if(session!==run){input.getTracks().forEach(t=>t.stop());return;}
  stream=input;camera.srcObject=stream;await camera.play();
  let prev='',prevTime=0;
  const frame=()=>{
   if(run!==session)return;
   if(camera.readyState>=2&&camera.videoWidth>0){
    const w=Math.min(850,camera.videoWidth),h=Math.max(1,Math.round(w*camera.videoHeight/camera.videoWidth));
    try{
     if(scannerCanvas.width!==w||scannerCanvas.height!==h){scannerCanvas.width=w;scannerCanvas.height=h;}
     pixel.drawImage(camera,0,0,w,h);
     const r=jsQR(pixel.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'});
     if(r?.data&&(r.data!==prev||Date.now()-prevTime>=2200)){prev=r.data;prevTime=Date.now();status.textContent=onRead(decode(r.data));}
    }catch{stop();status.textContent='読み取りを続けられませんでした。カメラを開き直してください。';return;}
   }
   timeout=setTimeout(frame,160);
  };
  frame();
 }catch{if(run===session){stop();status.textContent='カメラを開けませんでした。ブラウザのカメラ許可を確認してください。';}}
}
$('row-stop').onclick=()=>{stop();status.textContent='カメラを止めました。';};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
function eraseOutput(){output.hidden=true;qrCanvas.width=qrCanvas.height=1;}
function draw(raw){
 const image=qrcode(0,'M');image.addData(raw,'Byte');image.make();
 const n=image.getModuleCount(), scale=8, side=(n+8)*scale;
 qrCanvas.width=qrCanvas.height=side;
 const ctx=qrCanvas.getContext('2d');
 ctx.fillStyle='white';ctx.fillRect(0,0,side,side);ctx.fillStyle='black';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(image.isDark(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale);
 output.hidden=false;
}
if(!teacher){
 const incoming=new Map(), number=$('row-number'), collect=$('row-collect'), submit=$('row-submit');
 let gathering=false;
 const readNo=()=>number.value.trim();
 const own=()=>ownFlags(window.class14Completion);
 const paint=()=>{count.hidden=!gathering;count.textContent=(1+incoming.size)+'人分のデータが入っています。';};
 const validated=()=>{if(validNo(readNo()))return true;status.textContent='出席番号を半角数字4桁で入力してください。';number.focus();return false;};
 $('row-close').onclick=()=>{eraseOutput();status.textContent='QRを閉じました。';};
 number.oninput=()=>{
  collect.disabled=!validNo(readNo());eraseOutput();
  if(gathering){stop();incoming.clear();gathering=false;submit.textContent='提出';paint();}
 };
 collect.onclick=()=>{
  if(!validated())return;
  eraseOutput();gathering=true;submit.textContent='提出（列の分）';paint();
  start(collect,p=>{const message=addStudent(incoming,p,readNo());paint();return message;});
 };
 $('row-own').onsubmit=e=>{
  e.preventDefault();if(!validated())return;
  const n=readNo(), group=gathering, rows=new Map(group?incoming:[]);
  rows.set(n,own());
  try{
   draw(encode(group?'R':'S',config,rows));stop();
   if(group){incoming.clear();gathering=false;submit.textContent='提出';count.hidden=false;count.textContent=rows.size+'人分のデータが入っています。';status.textContent='列のQRを先生に見せてください。読み取り内容は端末に保存していません。';}
   else{count.hidden=true;status.textContent='自分のQRを回収係に見せてください。';}
   $('row-close').focus();
  }catch{status.textContent='QRを作れませんでした。もう一度押してください。';}
 };
 window.addEventListener('pagehide',()=>{stop();incoming.clear();eraseOutput();gathering=false;submit.textContent='提出';paint();});
 return;
}
const groups=new Map(), table=$('row-table'), columns=table.closest('table').querySelector('thead tr');
const control=document.createElement('label'), select=document.createElement('select');
control.textContent='集計する課題：';select.setAttribute('aria-label','集計する課題');control.append(select);$('row-received').before(control);
function cell(parent,tag,value){const n=document.createElement(tag);n.textContent=value;parent.append(n);return n;}
const selected=()=>groups.get(select.value);
const values=(v,labels)=>labels.map((_,i)=>v&(1<<i)?'完了':'未完了');
function render(){
 const g=selected();
 columns.replaceChildren();cell(columns,'th','出席番号').scope='col';
 for(const label of g?.meta.labels??[])cell(columns,'th',label).scope='col';
 table.replaceChildren();
 if(g)for(const [n,v] of spans(g.rows)){const tr=cell(table,'tr','');cell(tr,'th',n).scope='row';for(const state of values(v,g.meta.labels))cell(tr,'td',state);}
 control.hidden=!groups.size;$('row-received').textContent='回収済み：'+(g?.rows.size??0)+'人';
 $('row-csv').disabled=!g?.rows.size;$('row-clear').disabled=!g?.rows.size;
}
select.onchange=render;
$('row-teacher-start').onclick=()=>start($('row-teacher-start'),packet=>{
 if(!packet||packet.type!=='R')return '各列の回収係が出すQRをかざしてください。';
 const key=groupKey(packet);
 let g=groups.get(key);
 if(g&&signature(g.meta)!==signature(packet))return '同じ課題番号で項目が違うQRは取り込めません。';
 if(!g){
  if(groups.size>=32)return '現在の集計をCSVに保存し、不要な集計を消してください。';
  const {rows,...meta}=packet;g={meta,rows:new Map()};groups.set(key,g);
  cell(select,'option',packet.title+' ['+packet.c+']').value=key;
 }
 select.value=key;
 const before=g.rows.size, changed=[...packet.rows].filter(([n,v])=>g.rows.has(n)&&g.rows.get(n)!==v).length;
 for(const [n,v] of packet.rows)g.rows.set(n,v);
 render();const adds=g.rows.size-before;
 return adds||changed?'受け取りました。次の列のQRをかざせます。':'同じ内容は登録済みです。次の列のQRをかざしてください。';
});
$('row-clear').onclick=()=>{
 const g=selected();if(!g||!window.confirm('表示している課題の回収結果を消しますか？'))return;
 stop();groups.delete(select.value);select.selectedOptions[0]?.remove();render();status.textContent='この課題の集計を消しました。';
};
$('row-csv').onclick=()=>{
 const g=selected();if(!g)return;
 const safe=v=>'"'+(/^\s*[=+\-@]/.test(v)?"'"+v:v).replace(/"/g,'""')+'"';
 const lines=[['出席番号',...g.meta.labels],...spans(g.rows).map(([n,v])=>[n,...values(v,g.meta.labels)])];
 const blob=new Blob(['\uFEFF'+lines.map(line=>line.map(safe).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=g.meta.c+'-'+g.meta.t+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
};
window.addEventListener('pagehide',()=>{stop();groups.clear();select.replaceChildren();render();});
render();
})();