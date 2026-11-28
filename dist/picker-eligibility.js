import {accountReady} from './account-client.js';
const status=document.querySelector('#eligibility-status'),report=document.querySelector('#eligibility-report'),retry=document.querySelector('#eligibility-retry');
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
async function load(){retry.disabled=true;report.replaceChildren();status.textContent='Checking saved recipe eligibility…';try{
 const p=new URLSearchParams(location.search),id=p.get('id'),version=p.get('version');
 if(!/^ezeats-wikibooks:[a-z0-9-]{1,80}$/.test(id||'')||! /^[1-9]\d{0,14}$/.test(version||''))throw Error('Open a saved import revision with its recipe ID and version.');
 const clerk=await accountReady(),token=await clerk.session?.getToken();if(!token)throw Error('Sign in with an authorized Owner account.');
 const response=await fetch('/api/owner-recipes?'+new URLSearchParams({eligibility:'1',id,version}),{headers:{Authorization:'Bearer '+token},cache:'no-store'}),data=await response.json();if(!response.ok)throw Error(data.error||'The check is unavailable. Try again.');
 status.textContent=`${data.title} · revision ${data.version} · Not eligible for the picker`;
 report.append(el('p',data.summary),el('p',data.safety),el('h2','Release checks'));
 const list=el('ul','');for(const c of data.checks)list.append(el('li',`${c.pass?'Pass':'Blocked'} — ${c.detail}`));report.append(list,el('h2','Restriction scenarios'));
 const scenarios=el('ul','');for(const s of data.scenarios)scenarios.append(el('li',`${s.label}: ${s.matches?'passes this check only':'excluded'}. ${s.scope}`));report.append(scenarios);
 }catch(e){status.textContent=e.message||'Unable to check eligibility. Try again.';}finally{retry.disabled=false;}}
retry.addEventListener('click',load);load();
