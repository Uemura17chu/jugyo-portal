/* Completion only. No answer, score, audio, name or timestamp is saved. */
(()=>{'use strict';const ids={'15':'2026-12-15','17':'2026-12-17'};const prefix='teacher-preview-class14-home-study-complete:';
function storageKey(day){return Object.prototype.hasOwnProperty.call(ids,day)?prefix+ids[day]:null;}
function mark(day){const key=storageKey(day);if(!key)return false;try{localStorage.setItem(key,'1');return true;}catch{return false;}}
function has(day){const key=storageKey(day);if(!key)return false;try{if(localStorage.getItem(key)==='1')return true;if(day==='17'&&/^2026-12-\d{2}$/.test(localStorage.getItem('teacher-preview-p91-school-directions-completed-on')||'')){mark(day);return true;}}catch{}return false;}
window.class14Completion=Object.freeze({mark,has});})();