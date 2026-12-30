import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
function moduleUrl(file, patch = s => s) {
  const code = ts.transpileModule(patch(readFileSync(new URL(file, import.meta.url), 'utf8')), {
    compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}
  }).outputText;
  return 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
}
const plannerUrl=moduleUrl('../lib/meal-plan.ts');
const {generatePlan, groceryList, alternatives, weekdays}=await import(plannerUrl);
const {buildPlanPdf}=await import(moduleUrl('../lib/plan-pdf.ts',s=>s.replace("'./meal-plan'",JSON.stringify(plannerUrl))));
test('all 336 preference combinations produce seven days, appropriate recipes and two alternatives',()=>{
 let combinations=0;
 for(let shotDay=0;shotDay<7;shotDay++)for(let gentleDays=0;gentleDays<8;gentleDays++)for(const diet of ['any','vegetarian'])for(const style of ['mild','variety','quick']){
  const p={shotDay,gentleDays,diet,style};const plan=generatePlan(p,4);
  assert.equal(plan.length,7);
  assert.equal(plan[0].weekday,weekdays[shotDay]);
  assert.equal(plan.filter(d=>d.gentle).length,gentleDays);
  plan.forEach((d,i)=>{assert.equal(d.meals.length,4);d.meals.forEach((m,j)=>{
   if(diet==='vegetarian')assert(m.vegetarian);
   if(d.gentle||style==='mild')assert(m.mild);
   assert.equal(alternatives(plan,i,j,p).length,2);
  });});
  assert.deepEqual(groceryList(plan),[...new Set(plan.flatMap(d=>d.meals.flatMap(m=>m.ingredients)))].sort((a,b)=>a.localeCompare(b)));
  combinations++;
 }
 assert.equal(combinations,336);
});
test('PDF contains all seven weekdays, grocery list, and valid cross-reference offsets',()=>{
 const plan=generatePlan({shotDay:6,gentleDays:2,diet:'any',style:'variety'});
 const pdf=buildPlanPdf(plan);
 assert.ok(pdf.startsWith('%PDF-1.4'));
 for(const day of weekdays)assert.ok(pdf.includes(day));
 assert.ok(pdf.includes('Grocery checklist'));
 const start=Number(pdf.match(/startxref\n(\d+)/)[1]);
 assert.equal(pdf.slice(start,start+4),'xref');
 const refs=pdf.slice(start).split('\n').filter(l=>/^\d{10} 00000 n/.test(l));
 refs.forEach((l,i)=>assert.ok(pdf.slice(Number(l.slice(0,10))).startsWith((i+1)+' 0 obj')));
});

const {groceryGroups,recipes}=await import(plannerUrl);
const {encodePlan,decodePlan,readSaved,writeSaved,deleteSaved}=await import(moduleUrl('../lib/saved-plan.ts',s=>s.replace("'./meal-plan'",JSON.stringify(plannerUrl))));
test('saved plan round-trip preserves swaps and checklist; rejects untrusted or incompatible data',()=>{
 const preferences={shotDay:2,gentleDays:3,diet:'vegetarian',style:'variety'};
 const plan=generatePlan(preferences,1);
 plan[0].meals[0]=alternatives(plan,0,0,preferences)[0];
 const checked=[groceryList(plan)[0]];
 const original={preferences,plan,checked};
 assert.deepEqual(decodePlan(encodePlan(original)),original);
 assert.equal(decodePlan('{invalid'),null);
 const bad=JSON.parse(encodePlan(original));bad.meals[0][0]='not-real';
 assert.equal(decodePlan(JSON.stringify(bad)),null);
 const incompatible=JSON.parse(encodePlan(original));incompatible.meals[0][2]='d1';
 assert.equal(decodePlan(JSON.stringify(incompatible)),null);
 const cache=new Map();const storage={getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)};
 assert.equal(readSaved(storage),null);writeSaved(storage,original);assert.deepEqual(readSaved(storage),original);deleteSaved(storage);assert.equal(readSaved(storage),null);
});
test('expanded catalogue has unique ids; categorized groceries contain every ingredient exactly once',()=>{
 assert.equal(recipes.length,55);assert.equal(new Set(recipes.map(r=>r.id)).size,55);
 const plan=generatePlan({shotDay:6,gentleDays:2,diet:'any',style:'variety'},7);
 const groups=groceryGroups(plan);const ingredients=groups.flatMap(g=>g.items);
 assert.equal(ingredients.length,new Set(ingredients).size);
 assert.deepEqual([...ingredients].sort(),[...groceryList(plan)].sort());
 const pdf=buildPlanPdf(plan,[ingredients[0]]);
 assert.ok(pdf.includes('[x] '+ingredients[0]));
 for(const stream of pdf.matchAll(/stream\n([\s\S]*?)\nendstream/g))assert.ok(stream[1].split('\n').length<=52);
});
