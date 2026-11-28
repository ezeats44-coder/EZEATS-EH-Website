// Private staging only. Environment-scoped opt-in; publication is separately blocked.
export const hostedImportsEnabled=(env=process.env)=>env.VERCEL==='1'&&['preview','production'].includes(env.VERCEL_ENV)&&env.WIKIBOOKS_IMPORTS_ENABLED==='true';
export const importsRuntimeAllowed=(env=process.env)=>!env.VERCEL||hostedImportsEnabled(env);

// Read/render verification only. Never enables publication, including in Preview.
export const catalogPreviewEnabled=(env=process.env)=>env.VERCEL==='1'&&env.VERCEL_ENV==='preview'&&env.WIKIBOOKS_CATALOG_PREVIEW==='true';
