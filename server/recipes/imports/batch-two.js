// Private candidate adaptations for Owner review. No images or nutrition imported.
const ingredient=(quantity,unit,name,notes='')=>({quantity,unit,name,notes});
const date='2026-11-28';
function draft(key,originalTitle,revision,content,changes,reviewNotes){
 const page=originalTitle.replaceAll(' ','_');
 const source={provider:'Wikibooks Cookbook',originalTitle,revision,
  originalUrl:`https://en.wikibooks.org/wiki/${page}`,
  revisionUrl:`https://en.wikibooks.org/w/index.php?title=${page}&oldid=${revision}`,
  historyUrl:`https://en.wikibooks.org/w/index.php?title=${page}&action=history`,
  attribution:'Wikibooks contributors',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',
  checkedAt:date,reviewNotes};
 return {key,source,content:{id:'ezeats-wikibooks:'+key,...content,difficulty:'easy',dietTags:[],estimatedCost:null,currency:'USD',budget:'everyday',author:'Wikibooks contributors',rightsBasis:'cc-by-sa-4.0',sourceUrl:source.revisionUrl,sourceAttribution:'Wikibooks contributors',copyrightConfirmed:false,
 copyrightStatement:`Adapted from ${originalTitle}, revision ${revision}, by Wikibooks contributors under CC BY-SA 4.0. Adaptations remain under CC BY-SA 4.0; rights confirmation is pending.`,
 adaptationNotes:changes+' Timing is an editorial estimate and this recipe has not been kitchen-tested. No image or nutrition copied.',
 dietEvidence:'No verified dietary claims. Check all packaged ingredients and cross-contact.',
 imageRights:{ownership:'none',owner:'',licenseStatus:'not-applicable',licenseReference:''}}};
}
export const batchTwoCandidates=[
 draft('tom-yum-gai','Cookbook:Tom Yum Gai','4610516',{
 title:'Tom Yum Gai',description:'A hot Thai-style chicken and mushroom soup. Makes four soup portions; rice is not included. Timing is estimated and it has not been kitchen-tested.',
 servings:4,preparationMinutes:15,cookingMinutes:25,totalMinutes:40,
 ingredients:[ingredient('400','g','boneless chicken','About 14 oz; diced. Keep raw chicken separate from ready-to-eat food.'),ingredient('3','cups','chicken stock','Check packaging for allergens.'),ingredient('100','g','straw mushrooms','About 3.5 oz; halved.'),ingredient('6','whole','cherry tomatoes','Rinsed.'),ingredient('1','stalk','lemongrass','Cut in short pieces; remove before serving.'),ingredient('2','whole','makrut lime leaves','Torn; remove before serving.'),ingredient('3','tablespoons','fish sauce','Contains fish; check label.'),ingredient('4','tablespoons','lime juice','Freshly squeezed.'),ingredient('1/2','teaspoon','sugar'),ingredient('5','whole','Thai chiles','Hot; lightly crushed.')],
 steps:['Wash hands and rinse produce. Cut the chicken on a separate board; wash hands, board and utensils after handling raw chicken.','Bring the stock, lemongrass and lime leaves to a boil in a pot. Add the chicken, mushrooms, fish sauce, lime juice and sugar. Simmer uncovered for 10 minutes.','Add tomatoes and chiles and simmer about 5 minutes more. Check several thick chicken pieces with a food thermometer; continue cooking until each reaches 165 F (74 C).','Remove lemongrass and lime leaves. Divide into four soup portions. Rice is not included in the yield or timing. Refrigerate leftovers promptly in shallow covered containers at 40 F (4 C) or below.'],
 cuisine:'Thai-inspired',mealTypes:['soup'],knownAllergens:['Fish'],moods:['bold'],heat:2,familiarity:'adventurous',
 safetyEvidence:'Poultry pieces must reach 165 F (74 C), checked with a digital thermometer. USDA and Health Canada guidance reviewed; time is only an estimate.',
 allergenEvidence:'Fish sauce contains fish. Broth and fish sauce formulations and cross-contact vary; inspect each package. Suitability remains unverified.',
 privateNotes:'Owner review required. Source calls for rice without a quantity; this draft gives four soup portions without rice and includes no rice in time or cost. Source gives 400 g as about 1 lb; 400 g is about 14 oz. Timing and yield not kitchen-tested. No cost estimate or picker approval.'},
 'Selected two lime leaves and five chiles from source ranges, omitted unquantified accompanying rice, added thermometer, raw-poultry handling and refrigeration instructions, and estimated 40 minutes. Source quantities otherwise retained.',
 'Pinned revision inspected; confirm revision history, discussion, footer licensing and attribution before Owner approval.'),
 draft('mapo-tofu','Cookbook:Mapo Tofu','4610542',{
 title:'Mapo Tofu',description:'A spicy tofu and ground beef dish inspired by Sichuan cooking. Makes two portions of tofu and beef; rice is not included. Timing is estimated and it has not been kitchen-tested.',
 servings:2,preparationMinutes:15,cookingMinutes:20,totalMinutes:35,
 ingredients:[ingredient('1','whole','onion','Sliced.'),ingredient('2','teaspoons','fresh ginger','Minced.'),ingredient('1','teaspoon','crushed dried chile','Use the lower end of the source range; hot.'),ingredient('200','g','ground beef','About 7 oz; keep separate from ready-to-eat food.'),ingredient('4','cloves','garlic','Minced.'),ingredient('500','g','silken tofu','About 18 oz; cubed.'),ingredient('2','tablespoons','chili bean paste','Doubanjiang; check soybean, wheat and other allergens.'),ingredient('1','tablespoon','Sichuan pepper','Roasted and ground.'),ingredient('1','tablespoon','soy sauce','Check soybean and wheat on the package.'),ingredient('1','tablespoon','rice wine','Check ingredients.'),ingredient('3','whole','green onions','Cut into short pieces.'),ingredient('1','tablespoon','cooking oil','Editorial addition; source does not specify a sautéing fat.')],
 steps:['Wash hands and prepare the vegetables. Keep raw beef and its utensils separate from ready-to-eat ingredients; wash hands and surfaces after handling it.','Heat the oil in a skillet over medium heat. Cook the onion, ginger and dried chile, stirring, until the onion begins to soften.','Add the beef and garlic, break up the beef, and cook until a digital thermometer reads at least 160 F (71 C) in the ground beef. Color alone does not establish doneness.','Gently fold in the tofu, chili bean paste, Sichuan pepper, soy sauce, rice wine and green onions. Simmer for 5–10 minutes until heated through. Divide into two portions. Rice is not included in the yield or timing. Refrigerate leftovers promptly in shallow covered containers at 40 F (4 C) or below.'],
 cuisine:'Sichuan-inspired',mealTypes:['dinner'],knownAllergens:['Soy','Wheat'],moods:['bold'],heat:2,familiarity:'adventurous',
 safetyEvidence:'Ground beef must reach 160 F (71 C), checked with a digital thermometer. USDA and Health Canada guidance reviewed; timing is estimated.',
 allergenEvidence:'Tofu, bean paste and soy sauce contain or may contain soy and wheat. Inspect all packages and cross-contact statements; suitability remains unverified.',
 privateNotes:'Owner review required. Source calls for unquantified rice, uses beef or pork and does not specify sautéing fat. Beef and 1 tablespoon oil selected and disclosed, rice and optional mushrooms omitted. No cost estimate or picker approval.'},
 'Selected beef, three green onions and the lower chile amount; omitted optional mushrooms and unquantified accompanying rice. Added one tablespoon oil, thermometer and handling guidance, and an estimated 35-minute total.',
 'Pinned revision inspected; confirm revision history, discussion, footer licensing and attribution before Owner approval.')
];
