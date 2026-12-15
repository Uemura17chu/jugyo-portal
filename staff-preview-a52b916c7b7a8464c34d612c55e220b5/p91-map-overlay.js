(()=>{'use strict';
const valid=src=>typeof src==='string'&&src.length<1200000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(src);
let dialog,img,notify;
function show(src,onClose){if(!valid(src))return false;
 if(!dialog){
  const css=document.createElement('style');
  css.textContent='#class14-campus-preview{position:fixed;inset:0;margin:0;padding:8px 12px;border:0;background:#101a23;color:#fff;width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;overflow:hidden;box-sizing:border-box;cursor:pointer}#class14-campus-preview:not([open]){display:none}#class14-campus-preview[open]{display:grid;grid-template-rows:auto minmax(0,1fr);gap:6px}#class14-campus-preview img{display:block;width:100%;height:100%;object-fit:contain}#class14-campus-preview .map-top{display:flex;align-items:center;justify-content:space-between;gap:10px;font:600 16px/1.3 system-ui}#class14-campus-preview button{padding:6px 12px;background:white;color:#173950;font:inherit;border:0;border-radius:7px;min-height:40px;cursor:pointer}#class14-campus-preview::backdrop{background:#101a23}';
  document.head.append(css);
  dialog=document.createElement('dialog');dialog.id='class14-campus-preview';dialog.setAttribute('aria-label','学校構内図');
  const bar=document.createElement('div');bar.className='map-top';bar.append('学校構内図｜タップで閉じる');
  const close=document.createElement('button');close.type='button';close.textContent='閉じる';bar.append(close);
  img=document.createElement('img');img.alt='Entranceから各教室への道順を確認する学校構内図';
  dialog.append(bar,img);document.body.append(dialog);
  dialog.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{img.removeAttribute('src');const cb=notify;notify=null;cb?.();});
 }
 if(dialog.open)return false;
 notify=onClose;img.src=src;dialog.showModal();return true;
}
window.p91CampusMap=Object.freeze({valid,show});
})();