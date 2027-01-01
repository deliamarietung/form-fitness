export const plan = [
 {id:'glutes-a',day:'Monday',short:'MON',title:'Glutes + legs',focus:'Hip thrusts & glute strength',exercises:[
 ['Barbell hip thrust',8,10],['Romanian deadlift',10,10],['Bulgarian split squat (glute bias)',10,10,'each leg'],['Seated hamstring curl',12,12],['Cable glute kickback',15,15,'each leg']]},
 {id:'arms',day:'Tuesday',short:'TUE',title:'Arms',focus:'Shoulders, biceps & triceps',exercises:[
 ['Dumbbell shoulder press',10,12],['Lateral raises',12,15],['Incline bicep curls',10,12],['Rope tricep pushdown',12,15],['Overhead tricep extension',12,15]]},
 {id:'back',day:'Thursday',short:'THU',title:'Back + triceps',focus:'Upper back & triceps',exercises:[
 ['Lat pulldown',10,12],['Seated cable row',10,12],['Reverse pec deck',12,15],['Straight-arm pulldown',12,15],['Single-arm cable tricep extension',12,12,'each arm']]},
 {id:'glutes-b',day:'Friday',short:'FRI',title:'Glutes + hamstrings',focus:'Posterior chain & glute isolation',exercises:[
 ['Dumbbell Romanian deadlift',10,12],['Lying hamstring curl',12,12],['45° glute-focused back extension',12,12],['Single-leg glute bridge',12,12,'each leg'],['Hip abduction machine',15,20]]}
];
export const macroKeys=['calories','protein','carbs','fat','fiber'];
export const macroLabels=['Calories','Protein','Carbs','Fat','Fiber'];
export const zero=()=>Object.fromEntries(macroKeys.map(k=>[k,0]));
export const uid=()=>globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
export const number=x=>Number.isFinite(Number(x))&&Number(x)>=0?Number(x):0;
export const clean=x=>Math.round(number(x)*10)/10;
export const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const asDate=s=>new Date(s+'T12:00:00');
export function shift(s,n){const d=asDate(s);d.setDate(d.getDate()+n);return dateKey(d)}
export function monday(s){return shift(s,-((asDate(s).getDay()+6)%7))}
export function dayPlan(s){return plan.find(p=>p.day===asDate(s).toLocaleDateString('en-US',{weekday:'long'}))}
export const fresh=()=>({version:1,workouts:{},diary:{},foods:[],recipes:[],activity:{},weekStart:monday(dateKey()),unit:'lb'});
export const macroTotal=items=>items.reduce((a,x)=>Object.fromEntries(macroKeys.map(k=>[k,a[k]+number(x[k])])),zero());
export const scale=(m,f)=>Object.fromEntries(macroKeys.map(k=>[k,number(m[k])*number(f)]));
export const ingredientTotal=ingredients=>macroTotal(ingredients.map(i=>scale(i,number(i.grams)/100)));
export const recipeServing=r=>scale(ingredientTotal(r.ingredients),1/Math.max(1,number(r.servings)));
export function filled(s){return s&&String(s.weight??'')!==''&&String(s.reps??'')!==''&&number(s.reps)>0}
export function previous(db,id,index,date){
 return Object.values(db.workouts).filter(s=>s.planId===id&&s.date<date&&s.exercises?.[index]?.sets?.some(filled)).sort((a,b)=>b.date.localeCompare(a.date))[0]||null;
}
export function progression(ex,sets=[]){
 if(sets.length!==3||!sets.every(filled))return 'Finish all three sets to establish your baseline.';
 if(sets.every(s=>number(s.reps)>=ex[2]))return 'You reached the target on all sets. If form was solid and you had reps in reserve, try the smallest available weight increase.';
 return 'Keep the same load and aim for an extra rep where it feels controlled.';
}
export function validState(s){
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const str=x=>typeof x==='string';
 const numeric=x=>x===''||((typeof x==='number'||typeof x==='string')&&Number.isFinite(Number(x))&&Number(x)>=0);
 const macros=x=>obj(x)&&macroKeys.every(k=>numeric(x[k]??0));
 const dated=x=>str(x)&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(asDate(x).getTime());
 return !!(obj(s)&&s.version===1&&obj(s.workouts)&&obj(s.diary)&&Array.isArray(s.foods)&&Array.isArray(s.recipes)&&obj(s.activity)&&['lb','kg'].includes(s.unit)&&dated(s.weekStart)
 &&Object.values(s.workouts).every(w=>obj(w)&&dated(w.date)&&plan.some(p=>p.id===w.planId)&&['lb','kg'].includes(w.unit)&&obj(w.exercises)&&Object.values(w.exercises).every(ex=>obj(ex)&&Array.isArray(ex.sets)&&ex.sets.length===3&&ex.sets.every(st=>obj(st)&&numeric(st.weight)&&numeric(st.reps))))
 &&Object.values(s.diary).every(a=>Array.isArray(a)&&a.every(x=>macros(x)&&str(x.name)&&str(x.id)&&str(x.meal)))
 &&s.foods.every(x=>macros(x)&&str(x.id)&&str(x.name))
 &&s.recipes.every(r=>obj(r)&&str(r.id)&&str(r.name)&&numeric(r.servings)&&Number(r.servings)>=1&&Array.isArray(r.ingredients)&&r.ingredients.every(x=>macros(x)&&str(x.name)&&numeric(x.grams)))
 &&Object.values(s.activity).every(a=>obj(a)&&numeric(a.steps??'')&&numeric(a.debt??'')&&numeric(a.weight??'')));
}
