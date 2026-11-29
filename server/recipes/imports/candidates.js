import {batchOneCandidates} from './batch-one.js';
import {batchTwoCandidates} from './batch-two.js';
import {tarbesCandidate} from './tarbes.js';
import {pachadiCandidate} from './pachadi.js';
import {asparagusCandidate} from './asparagus.js';
import {oatmealMuffinsCandidate} from './oatmeal-muffins.js';
import {agnolottiSoupCandidate} from './agnolotti-soup.js';
import {coconutPyramidsCandidate} from './coconut-pyramids.js';
import {fishBeanStewCandidate} from './fish-bean-stew.js';
import {mediterraneanLinguineCandidate} from './mediterranean-linguine.js';
import {southwestPastaCandidate} from './southwest-pasta.js';
// Manually curated pinned sources. No network client, scraper or bulk import.
// Adapted recipe text below is CC BY-SA 4.0; see source and change notes.
export const candidates=[{
 key:'red-lentil-soup',
 source:{provider:'Wikibooks Cookbook',originalTitle:'Cookbook:Red Lentil Soup',revision:'4518501',
  originalUrl:'https://en.wikibooks.org/wiki/Cookbook:Red_Lentil_Soup',
  revisionUrl:'https://en.wikibooks.org/w/index.php?title=Cookbook:Red_Lentil_Soup&oldid=4518501',
  historyUrl:'https://en.wikibooks.org/w/index.php?title=Cookbook:Red_Lentil_Soup&action=history',
  attribution:'Wikibooks contributors',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',
  checkedAt:'2026-11-27',reviewNotes:'Page footer, permanent revision, history and discussion checked. No additional text attribution notice found. Image excluded. Page omits prep and total time; no category-based dietary guarantees.'},
 content:{id:'ezeats-wikibooks:red-lentil-soup',title:'Red Lentil Soup',description:'A simple soup of red lentils, carrots, onion and garlic.',servings:4,
  preparationMinutes:null,cookingMinutes:null,totalMinutes:null,
  ingredients:[{quantity:'1',unit:'tablespoon',name:'olive oil',notes:'Selected lower end of source range.'},{quantity:'1',unit:'whole',name:'onion',notes:'Diced.'},{quantity:'2',unit:'whole',name:'carrots',notes:'Diced.'},{quantity:'2',unit:'cloves',name:'garlic',notes:'Minced.'},{quantity:'1/2',unit:'lb',name:'dry red lentils',notes:'About 227 g; pick over and rinse.'},{quantity:'6',unit:'cups',name:'water',notes:'About 1.44 L; water selected instead of optional stock.'},{quantity:'1',unit:'whole',name:'bay leaf',notes:'Remove before serving.'}],
  steps:['Pick over and rinse the lentils.','Heat the oil in a large pan over medium heat. Add onion and carrots; sauté until they begin to soften. Add garlic.','Stir in lentils, bay leaf and water. Simmer over low-medium heat for 20–30 minutes, until lentils soften.','Remove the bay leaf. Serve hot.'],
  cuisine:'Cuisine not specified by source',mealTypes:['soup'],difficulty:'easy',dietTags:[],knownAllergens:[],estimatedCost:null,currency:'USD',moods:['comfort'],heat:0,familiarity:'familiar',budget:'budget',author:'Wikibooks contributors',rightsBasis:'cc-by-sa-4.0',
  sourceUrl:'https://en.wikibooks.org/w/index.php?title=Cookbook:Red_Lentil_Soup&oldid=4518501',sourceAttribution:'Wikibooks contributors',
  copyrightConfirmed:false,copyrightStatement:'Recipe text adapted from Wikibooks Cookbook under CC BY-SA 4.0; adaptations distributed under the same license.',
  adaptationNotes:'EZEATS selected 1 tablespoon oil and water, added approximate metric equivalents and bay-leaf removal, simplified the wording, and omitted optional variations and the photo. Timing and suitability require Owner review; not kitchen-tested.',
  safetyEvidence:'',dietEvidence:'',allergenEvidence:'',privateNotes:'Review timing, measurements, handling, package labels, all ingredients and dietary claims. Defaults for difficulty, mood, heat and budget are editorial placeholders, not verified source data; not eligible for the picker.',
  imageRights:{ownership:'none',owner:'',licenseStatus:'not-applicable',licenseReference:''}}
},{
 key:'tabbouleh-ii',
 source:{provider:'Wikibooks Cookbook',originalTitle:'Cookbook:Tabbouleh II',revision:'4518078',
  originalUrl:'https://en.wikibooks.org/wiki/Cookbook:Tabbouleh_II',
  revisionUrl:'https://en.wikibooks.org/w/index.php?title=Cookbook:Tabbouleh_II&oldid=4518078',
  historyUrl:'https://en.wikibooks.org/w/index.php?title=Cookbook:Tabbouleh_II&action=history',
  attribution:'Wikibooks contributors',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',
  checkedAt:'2026-11-27',reviewNotes:'Current page identifies pinned revision 4518078 and CC BY-SA footer. Source omits yield and full timing and is categorized as a duplicate recipe. Detailed history/discussion review remains an Owner rights gate. No image copied.'},
 content:{id:'ezeats-wikibooks:tabbouleh-ii',title:'Tabbouleh II',description:'A parsley and mint salad with bulgur, tomato, onion, lemon and olive oil.',servings:null,
  preparationMinutes:null,cookingMinutes:null,totalMinutes:null,
  ingredients:[
   {quantity:'1/4',unit:'cup',name:'bulgur wheat',notes:'About 60 mL by volume. Preparation depends on grind and package instructions; Owner review required.'},
   {quantity:'1',unit:'whole',name:'lemon',notes:'Juice; yield varies.'},
   {quantity:'1',unit:'bunch',name:'fresh parsley',notes:'Preferably flat-leaf; wash and chop finely. Bunch weight is not specified by source.'},
   {quantity:'1/2',unit:'bunch',name:'fresh mint',notes:'Wash and finely chop the leaves; bunch weight unspecified.'},
   {quantity:'1',unit:'large',name:'tomato',notes:'Wash and dice.'},
   {quantity:'1',unit:'small',name:'onion',notes:'Peel and chop.'},
   {quantity:'1/2',unit:'teaspoon',name:'salt',notes:'About 2.5 mL; adjust to taste.'},
   {quantity:'1/2',unit:'teaspoon',name:'black pepper',notes:'About 2.5 mL; may produce noticeable pepper heat.'},
   {quantity:'1/4',unit:'cup',name:'olive oil',notes:'About 60 mL.'}],
  steps:['Wash hands and rinse parsley, mint, tomato and lemon under running water. Chop the herbs, dice the tomato and chop the peeled onion. Juice the lemon.',
   'The source softens bulgur in the lemon juice for 15 minutes. Check the bulgur package: follow its required preparation and cooling instructions rather than assuming lemon juice makes every grind ready to eat. The final method and timing require Owner review.',
   'Once the bulgur is prepared and soft, combine it with the lemon juice, parsley, mint, tomato, onion, salt and black pepper. Add the olive oil last and toss thoroughly.',
   'Serve promptly or refrigerate in a covered container. Refrigerate within 2 hours, or within 1 hour above 90 F (32 C). Lemon juice is not a substitute for safe handling.'],
  cuisine:'Middle Eastern-inspired',mealTypes:['salad','side'],difficulty:'easy',dietTags:[],knownAllergens:['Wheat'],estimatedCost:null,currency:'USD',moods:['fresh'],heat:1,familiarity:'adventurous',budget:'budget',
  author:'Wikibooks contributors',rightsBasis:'cc-by-sa-4.0',sourceUrl:'https://en.wikibooks.org/w/index.php?title=Cookbook:Tabbouleh_II&oldid=4518078',sourceAttribution:'Wikibooks contributors',copyrightConfirmed:false,
  copyrightStatement:'Adapted from Wikibooks Cookbook:Tabbouleh II by Wikibooks contributors under CC BY-SA 4.0. Adapted text remains under CC BY-SA 4.0; Owner rights confirmation pending.',
  adaptationNotes:'EZEATS reorganized the instructions, added approximate metric volume equivalents, produce handling and refrigeration guidance, and a package-dependent bulgur preparation warning. Source ingredient quantities retained; optional extra lemon omitted. Yield, full timing and dietary suitability are unknown. No photo used. Not kitchen-tested.',
  safetyEvidence:'Proposed handling notes only; Owner review pending. Bulgur preparation depends on its package instructions. Lemon soaking is not a validated kill step.',dietEvidence:'No verified dietary claims. Plant ingredients do not establish package or cross-contact suitability.',allergenEvidence:'Bulgur is wheat. Not gluten-free. Check all package labels; other allergens and cross-contact remain unverified.',
  privateNotes:'Standalone private review candidate. Proposed yield: 4 side portions; proposed timing: 30 minutes only if the selected bulgur preparation supports it. Do not treat proposals as verified. Review bunch sizes, pepper heat, package method, rights/history, source duplicate category and safety before approval. Cost unknown; no picker eligibility. Recommendation fields are placeholders only.',
  imageRights:{ownership:'none',owner:'',licenseStatus:'not-applicable',licenseReference:''}}
},...batchOneCandidates,...batchTwoCandidates,tarbesCandidate,pachadiCandidate,asparagusCandidate,oatmealMuffinsCandidate,agnolottiSoupCandidate,coconutPyramidsCandidate,fishBeanStewCandidate,mediterraneanLinguineCandidate,southwestPastaCandidate];
