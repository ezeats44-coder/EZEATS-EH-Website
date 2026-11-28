// Private staging only. Environment-scoped opt-in; publication is separately blocked.
export const hostedImportsEnabled=(env=process.env)=>env.VERCEL==='1'&&['preview','production'].includes(env.VERCEL_ENV)&&env.WIKIBOOKS_IMPORTS_ENABLED==='true';
export const importsRuntimeAllowed=(env=process.env)=>!env.VERCEL||hostedImportsEnabled(env);
