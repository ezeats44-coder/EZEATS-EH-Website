// Hosted imports are restricted to the explicitly enabled isolated Preview.
export const previewImportsEnabled=(env=process.env)=>env.VERCEL==='1'&&env.VERCEL_ENV==='preview'&&env.WIKIBOOKS_IMPORT_PREVIEW==='true';
export const importsRuntimeAllowed=(env=process.env)=>!env.VERCEL||previewImportsEnabled(env);
