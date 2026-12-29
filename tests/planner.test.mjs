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
