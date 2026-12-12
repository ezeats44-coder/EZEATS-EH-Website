import {applyProfile} from '../dist/profile-matching.js';
import {previewPickerMeals,pickerEnabled} from '../server/recipes/imports/picker-preview.js';
import {productionRecipeStore} from '../server/recipes/workspace/database.js';
import {meals} from '../dist/meals.js';
import {reviewOrigins} from '../server/review-origins.js';
import {observeEndpoint} from '../server/diagnostics.js';
import {profileOperation} from '../server/profile-operations.js';
import {createClerkClient} from '@clerk/backend';
import {validateProfile,fields,normalizeStoredProfile} from '../dist/profile-schema.js';
import {recordChoice} from '../dist/meal-history.js';
import {recordMealFeedback} from '../dist/meal-feedback.js';
export function createProfileHandler(makeClient=createClerkClient,{guard=profileOperation,pickerCandidates=()=>previewPickerMeals(productionRecipeStore())}={}) {return async function handler(req,res) {
 res.setHeader('Cache-Control','private, no-store');
 if(!['GET','PUT','POST','PATCH','DELETE'].includes(req.method)){res.setHeader('Allow','GET, PUT, POST, PATCH, DELETE');return res.status(405).json({error:'Method not allowed.'});}
 const origins=[...reviewOrigins(),...(process.env.VERCEL_ENV!=='production'?['http://localhost:4175']:[])];
 if(req.headers.origin && !origins.includes(req.headers.origin)) return res.status(403).json({error:'Origin not allowed.'});
 // Check decoded payload bytes too: Content-Length may be absent or inaccurate.
 if(req.body!==undefined){
  let bytes;try{bytes=Buffer.byteLength(typeof req.body==='string'?req.body:JSON.stringify(req.body),'utf8');}catch{return res.status(400).json({error:'Invalid profile request.'});}
  if(bytes>12000)return res.status(413).json({error:'Profile is too large.'});
 }
 if(!req.headers.authorization?.startsWith('Bearer '))return res.status(401).json({error:'Sign in to access your preferences.'});
 try {
  const clerk=makeClient({secretKey:process.env.CLERK_SECRET_KEY,publishableKey:process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY});
  const request=new Request(`${origins[0]}/api/profile`,{headers:{authorization:req.headers.authorization}});
  const session=await clerk.authenticateRequest(request,{authorizedParties:origins});
  const {userId}=session.toAuth()||{};
  if(!userId)return res.status(401).json({error:'Your session expired. Please sign in again.'});
  return await guard(userId,req.method,async()=>{
  if(req.method==='PATCH'){
   let body=req.body;try{if(typeof body==='string')body=JSON.parse(body);}catch{return res.status(400).json({error:'Please confirm your age eligibility.'});}
   if(!body||body.ageConfirmed!==true||Object.keys(body).length!==1)return res.status(400).json({error:'Please confirm that you are 13 or older.'});
   const existing=await clerk.users.getUser(userId);
   if(![13,14].includes(existing.privateMetadata.ezeatsAgeConfirmation?.minimumAge))await clerk.users.updateUserMetadata(userId,{privateMetadata:{ezeatsAgeConfirmation:{minimumAge:13,confirmedAt:new Date().toISOString()}}});
   return res.status(200).json({confirmed:true});
  }
  const user=await clerk.users.getUser(userId);
  if(req.method!=='DELETE'&&![13,14].includes(user.privateMetadata.ezeatsAgeConfirmation?.minimumAge))return res.status(403).json({code:'AGE_REQUIRED',error:'Confirm that you are 13 or older before using account preferences.'});
  if(req.method==='GET') {
   return res.status(200).json({profile:normalizeStoredProfile(user.privateMetadata.ezeatsProfile||{}),history:user.privateMetadata.ezeatsMealHistory||[],feedback:user.privateMetadata.ezeatsMealFeedback||[],completed:Boolean(user.privateMetadata.ezeatsOnboarded)});
  }
  if(req.method==='DELETE') {
   if(req.query?.history==='1'){
    await clerk.users.updateUserMetadata(userId,{privateMetadata:{ezeatsMealHistory:null,ezeatsMealFeedback:null}});
    return res.status(200).json({history:[]});
   }
   await clerk.users.updateUserMetadata(userId,{privateMetadata:{ezeatsProfile:null,ezeatsOnboarded:null}});
   return res.status(200).json({profile:{},completed:false});
  }
  if(Number(req.headers['content-length']||0)>12000)return res.status(413).json({error:'Profile is too large.'});
  if(req.method==='POST'){
   if(req.query?.feedback==='1'){
    let feedback;
    try{
     const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
     const extra=typeof body?.mealId==='string'&&body.mealId.startsWith('ezeats-wikibooks:')&&pickerEnabled()?await pickerCandidates():[];
     feedback=recordMealFeedback(user.privateMetadata.ezeatsMealFeedback,body,applyProfile([...meals,...extra],user.privateMetadata.ezeatsProfile||{}));
    }catch{return res.status(400).json({error:'Please choose a valid meal reaction.'});}
    await clerk.users.updateUserMetadata(userId,{privateMetadata:{ezeatsMealFeedback:feedback}});
    return res.status(200).json({feedback});
   }
   let history;
   try{const body=typeof req.body==='string'?JSON.parse(req.body):req.body;const extra=body?.mealId?.startsWith('ezeats-wikibooks:')&&pickerEnabled()?await pickerCandidates():[];history=recordChoice(user.privateMetadata.ezeatsMealHistory,body,Date.now(),[...meals,...applyProfile(extra,user.privateMetadata.ezeatsProfile||{})]);}catch{return res.status(400).json({error:'Please choose a valid meal.'});}
   await clerk.users.updateUserMetadata(userId,{privateMetadata:{ezeatsMealHistory:history}});
   return res.status(200).json({history});
  }
  let body=req.body;
  try {
   if(typeof body==='string')body=JSON.parse(body);
   if(!body||Object.keys(body).some(k=>!['profile','completed'].includes(k))||typeof body.completed!=='boolean')throw new Error('Invalid profile request.');
   body.profile=validateProfile(body.profile);
  } catch {return res.status(400).json({error:'Please check your answers and try again.'});}
  await clerk.users.updateUserMetadata(userId,{privateMetadata:{ezeatsProfile:{genderDescription:null,...Object.fromEntries(fields.map(f=>[f.key,null])),...body.profile},ezeatsOnboarded:body.completed}});
  return res.status(200).json(body);
  });
 } catch(error) {if(error.status===429){res.setHeader('Retry-After','60');return res.status(429).json({error:'Too many profile requests. Please try again in a minute.'});}return res.status(503).json({error:'Your preferences could not be accessed. Please try again.'});}
};}
export default observeEndpoint('profile',createProfileHandler());
