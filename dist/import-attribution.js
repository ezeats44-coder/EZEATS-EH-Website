// Plain-text-only attribution footer shared by Owner previews and recipe detail.
export function importAttribution(source,notes){
 const box=document.createElement('footer');box.className='import-attribution';
 const text=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;return n;};
 box.append(text('p',`Adapted from ${source.originalTitle} by Wikibooks contributors.`));
 const row=text('p','');for(const [label,url] of [['Source revision '+source.revision,source.revisionUrl||source.originalUrl],['Contributors & history',source.historyUrl],['CC BY-SA 4.0',source.licenseUrl]]){
  const a=text('a',label);try{const u=new URL(url);if(u.protocol!=='https:'||!['en.wikibooks.org','creativecommons.org'].includes(u.hostname)||u.username||u.password)throw Error();a.href=u.href;a.rel='noopener noreferrer';}catch{continue;}if(row.childNodes.length)row.append(' · ');row.append(a);
 }
 box.append(row,text('p','EZEATS adaptations: '+notes),text('p','Recipe text and adaptations licensed under CC BY-SA 4.0. Not kitchen-tested.'));return box;
}
