import {getLanguage,setLanguage,languageNames} from './language.js';
import {translate} from './translations.js';
const header=document.querySelector('.site-header');
const nav=header?.querySelector('.site-nav');
const page=document.body.dataset.languagePage||'english-content';
const supported=['picker','settings','account'].includes(page);
let locale=getLanguage();
const initialLocale=locale;
const originals=new WeakMap(), attributeOriginals=new WeakMap();
let scheduled=false;
const fields=['aria-label','aria-valuetext','title','alt'];
const selector=document.createElement('div');selector.className='language-switcher';
const label=document.createElement('label');label.htmlFor='language-select';label.textContent='Language';
const select=document.createElement('select');select.id='language-select';
for(const [code,name] of Object.entries(languageNames)){const option=document.createElement('option');option.value=code;option.lang=code;option.textContent=name;select.append(option);}
select.value=locale;selector.append(label,select);
(nav||header)?.append(selector);
const notice=document.createElement('p');notice.className='language-notice';notice.setAttribute('role','status');
notice.textContent=supported?'Language options (beta): recipes and some account or policy content are still in English.':'This page is currently available in English.';
header?.after(notice);
// Preserve original content from data and legal pages. Labels are the only translatable data.
const excluded='script,style,textarea,code,pre,[data-language-source],#auth-widget,#language-select';
function ignore(el){return !el||!!el.closest(excluded)||(!supported&&!!el.closest('main'));}
function applyNode(node){
 if(ignore(node.parentElement))return;
 const actual=node.nodeValue;let orig=originals.get(node);
 if(!orig||actual!==orig.last)orig={source:actual,last:actual};
 const key=orig.source.trim();if(!key)return;
 const output=translate(key,locale);
 const result=orig.source.replace(key,()=>output);
 if(actual!==result)node.nodeValue=result;
 orig.last=result;originals.set(node,orig);
}
function applyAttrs(el){
 if(ignore(el))return;
 let record=attributeOriginals.get(el);if(!record){record={};attributeOriginals.set(el,record);}
 for(const field of fields){const actual=el.getAttribute(field);if(actual===null)continue;let orig=record[field];if(!orig||actual!==orig.last)orig={source:actual,last:actual};const next=translate(orig.source,locale);if(next!==actual)el.setAttribute(field,next);orig.last=next;record[field]=orig;}
}
function markSources(){
 if(!supported){const main=document.querySelector('main');if(main)main.lang='en';}
 const auth=document.querySelector('#auth-widget');if(auth)auth.lang=initialLocale;
 for(const el of document.querySelectorAll('[data-language-source]'))el.lang='en';
 for(const el of document.querySelectorAll('[data-language-fallback]'))el.hidden=locale==='en';
 // Never apply a dictionary match to a recipe's raw strings. Retain English labels and instructions.
 const avoid=document.querySelector('input[name="avoid"]');
 if(avoid){avoid.readOnly=locale!=='en';let help=document.querySelector('#language-avoid-note');if(!help){help=document.createElement('p');help.id='language-avoid-note';help.className='field-help';help.textContent='Edit other ingredient exclusions in English. Your saved exclusions remain active.';avoid.after(help);}help.hidden=locale==='en';}
}
function refresh(){
 scheduled=false;document.documentElement.lang=locale;notice.hidden=locale==='en';markSources();
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode())applyNode(node);
 for(const el of document.querySelectorAll('[aria-label],[aria-valuetext],[title],[alt]'))applyAttrs(el);
}
select.addEventListener('change',()=>{locale=setLanguage(select.value);refresh();window.dispatchEvent(new CustomEvent('ezeats:language',{detail:locale}));});
refresh();
// Only display text/accessible labels are changed, never values or DOM identity.
const observer=new MutationObserver(()=>{if(!scheduled){scheduled=true;queueMicrotask(refresh);}});
observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:fields});
