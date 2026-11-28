// Private staging only. Environment-scoped opt-in; publication is separately blocked.
export const hostedImportsEnabled=(env=process.env)=>env.VERCEL==='1'&&['preview','production'].includes(env.VERCEL_ENV)&&env.WIKIBOOKS_IMPORTS_ENABLED==='true';
export const importsRuntimeAllowed=(env=process.env)=>!env.VERCEL||hostedImportsEnabled(env);

// Read/render verification only. Never enables publication, including in Preview.
export const catalogPreviewEnabled=(env=process.env)=>env.VERCEL==='1'&&env.VERCEL_ENV==='preview'&&env.WIKIBOOKS_CATALOG_PREVIEW==='true';

// Exact-revision approval; Production is unconditionally excluded.
export const previewPublicationAllowed=(id,version,env=process.env)=>catalogPreviewEnabled(env)&&hostedImportsEnabled(env)&&Number.isSafeInteger(version)&&version>0&&/^ezeats-wikibooks:[a-z0-9-]{1,80}$/.test(id)&&env.WIKIBOOKS_PREVIEW_PUBLICATION===`${id}@${version}`;

// Production requires a separately approved immutable revision and public-content digest.
export const productionCatalogEnabled=(env=process.env)=>env.VERCEL==='1'&&env.VERCEL_ENV==='production'&&env.WIKIBOOKS_CATALOG_PRODUCTION==='true';
export const hostedCatalogEnabled=(env=process.env)=>catalogPreviewEnabled(env)||productionCatalogEnabled(env);
export const productionPublicationAllowed=(id,version,digest,env=process.env)=>productionCatalogEnabled(env)&&hostedImportsEnabled(env)&&Number.isSafeInteger(version)&&version>0&&/^ezeats-wikibooks:[a-z0-9-]{1,80}$/.test(id)&&/^[a-f0-9]{64}$/.test(digest)&&env.WIKIBOOKS_PRODUCTION_PUBLICATION===`${id}@${version}:${digest}`;
