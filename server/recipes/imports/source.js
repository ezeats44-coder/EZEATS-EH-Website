// Validate and pin provenance independently of editable recipe text.
export function validateImportSource(s){
 const fields=['provider','originalTitle','revision','originalUrl','revisionUrl','historyUrl','attribution','license','licenseUrl','checkedAt','reviewNotes'];
 if(!s||Object.keys(s).length!==fields.length||Object.keys(s).some(k=>!fields.includes(k))||fields.some(k=>typeof s[k]!=='string'||!s[k]||s[k].length>2000||/[<>\u0000-\u001f]/.test(s[k])))throw Error('Invalid import provenance.');
 if(s.provider!=='Wikibooks Cookbook'||s.license!=='CC BY-SA 4.0'||s.licenseUrl!=='https://creativecommons.org/licenses/by-sa/4.0/'||s.attribution!=='Wikibooks contributors'||!/^Cookbook:[A-Za-z0-9 ()'-]+$/.test(s.originalTitle)||!/^\d{1,12}$/.test(s.revision)||!/^\d{4}-\d{2}-\d{2}$/.test(s.checkedAt)||new Date(s.checkedAt).toISOString().slice(0,10)!==s.checkedAt)throw Error('Unsupported import provenance.');
 const title=s.originalTitle.replaceAll(' ','_');
 if(s.originalUrl!==`https://en.wikibooks.org/wiki/${title}`||s.revisionUrl!==`https://en.wikibooks.org/w/index.php?title=${title}&oldid=${s.revision}`||s.historyUrl!==`https://en.wikibooks.org/w/index.php?title=${title}&action=history`)throw Error('Source URLs must match the pinned Wikibooks revision.');
 return structuredClone(s);
}
export function importPublicSource(s,notes){validateImportSource(s);return {provider:s.provider,originalUrl:s.revisionUrl,providerUrl:s.originalUrl,attribution:`Adapted from ${s.originalTitle} by ${s.attribution}.`,licensingStatus:'Recipe text and EZEATS adaptations: CC BY-SA 4.0.',verifiedAt:null,ownership:'third-party',originalTitle:s.originalTitle,revision:s.revision,historyUrl:s.historyUrl,licenseUrl:s.licenseUrl,adaptationNotes:notes,licenseCheckedAt:s.checkedAt};}
