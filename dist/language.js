// Client-only locale state. No profile data, cookies or network calls.
export const languageNames=Object.freeze({en:'English',fr:'Français',es:'Español'});
export const languageKey='ezeats.language.v1';
export function normalizeLanguage(value){return Object.hasOwn(languageNames,value)?value:'en';}
export function getLanguage(storage){try{return normalizeLanguage((storage??globalThis.localStorage)?.getItem(languageKey));}catch{return 'en';}}
export function setLanguage(value,storage){const locale=normalizeLanguage(value);try{(storage??globalThis.localStorage)?.setItem(languageKey,locale);}catch{}return locale;}
