import {plan,macroKeys,macroLabels,zero,uid,number,clean,dateKey,asDate,shift,monday,dayPlan,fresh,macroTotal,scale,ingredientTotal,recipeServing,filled,previous,progression,validState} from './core.js';
const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey='form-journal-v1';
let db=fresh(), storageOK=true;
try{const x=JSON.parse(localStorage.getItem(storageKey)||'null');if(validState(x))db=x}catch{}
let date=dateKey(), selected=dayPlan(date)?.id||plan[0].id, progressChoice='glutes-a:0';
let tab='today', recipeDraft=[], editRecipeId=null;
const meals=['Breakfast','Lunch','Dinner','Snack','Other'];
const tabs=[['today','Today','⌂'],['training','Training','✚'],['nutrition','Nutrition','◉'],['recipes','Recipes','▤'],['progress','Progress','↗'],['settings','Settings','⚙']];
let cfg={url:'',key:''}, session=null, cloudRevision=null, cloudChecked=false, busy=false;
try{cfg={...cfg,...JSON.parse(localStorage.getItem('form-cloud-config-v1')||'{}')}}catch{}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(db));storageOK=true}catch(e){storageOK=false;toast('Device storage failed. Export a backup before closing.')}updateChip()}
function toast(msg){const x=$('#toast');x.textContent=msg;x.classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>x.classList.remove('visible'),3600)}
function updateChip(){$('#storage-chip').textContent=!storageOK?'Storage error':session?'Cloud signed in':'On this device'}
const fmtDate=(s,opts={month:'short',day:'numeric'})=>asDate(s).toLocaleDateString('en-US',opts);
const fmt=x=>clean(x).toLocaleString('en-US');
const page=(title,sub,showDate=true)=>`<div class="page-head"><div><h1>${title}</h1><p>${sub}</p></div>${showDate?dateControl():''}</div>`;
const dateControl=()=>`<div class="date"><button data-action="date-prev" aria-label="Previous day">‹</button><input id="selected-date" aria-label="Date" type="date" value="${date}"><button data-action="date-next" aria-label="Next day">›</button></div>`;
const button=(label,action,extra='',cls='')=>`<button type="button" class="${cls}" data-action="${action}" ${extra}>${label}</button>`;
const totalsFor=s=>macroTotal(db.diary[s]||[]);
const metrics=m=>`<div class="metrics">${macroKeys.map((k,i)=>`<div class="metric"><small>${macroLabels[i]}</small><strong>${fmt(m[k])} <span>${i===0?'kcal':'g'}</span></strong></div>`).join('')}</div>`;
const stats=m=>macroKeys.map((k,i)=>`<span>${fmt(m[k])} ${i===0?'kcal':k==='fiber'?'g fiber':'g '+k}</span>`).join('');
const blankSets=()=>Array.from({length:3},()=>({weight:'',reps:''}));
const keyFor=(id,d=date)=>d+'|'+id;
function getSession(id,create=false){const key=keyFor(id);if(!db.workouts[key]&&create)db.workouts[key]={date,planId:id,unit:db.unit,exercises:{},completed:false};return db.workouts[key]}
function setDate(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(asDate(d).getTime()))return;date=d;selected=dayPlan(date)?.id||selected;render()}
function navTo(t){if(location.hash==='#'+t){tab=t;render()}else location.hash=t}
function navigate(){tab=tabs.some(t=>t[0]===location.hash.slice(1))?location.hash.slice(1):'today';render();window.scrollTo(0,0)}
function openWorkout(id,d=date){date=d;selected=id;navTo('training')}
function startWeekNum(){return Math.floor((asDate(monday(date))-asDate(db.weekStart))/604800000+0.1)+1}
function render(){
 const nav=tabs.map(([id,name,icon])=>`<a href="#${id}" class="nav-link ${tab===id?'active':''}" ${tab===id?'aria-current="page"':''}><span class="navicon" aria-hidden="true">${icon}</span>${name}</a>`).join('');
 $('#desktop-nav').innerHTML=nav;$('#mobile-nav').innerHTML=nav;updateChip();
 $('#main').innerHTML=({today,training,nutrition,recipes,progress,settings}[tab])();
}
function today(){
 const p=dayPlan(date), wk=monday(date), weekNum=startWeekNum();
 const act=db.activity[date]||{};const count=plan.filter((x,i)=>db.workouts[keyFor(x.id,shift(wk,[0,1,3,4][i]))]?.completed).length;
 const schedule=Array.from({length:7},(_,i)=>{const d=shift(wk,i),w=dayPlan(d),complete=w&&db.workouts[keyFor(w.id,d)]?.completed;return `<div class="week-row"><span class="weekday">${fmtDate(d,{weekday:'short'})}</span><div class="grow"><b>${w?w.title:'Rest'}</b><small>${fmtDate(d)} · ${w?'5 exercises · 3 sets':'Recovery / walking'}</small></div>${w?button(complete?'Logged':'Open','open-workout',`data-id="${w.id}" data-date="${d}"`,'small'): '<span class="badge rest">Rest</span>'}</div>`}).join('');
 return page('Today',fmtDate(date,{weekday:'long',month:'long',day:'numeric'}))+
 `<section class="hero"><div><h2>${p?p.title:'Rest & recharge'}</h2><p>${p?'5 exercises · 3 sets per exercise':'Take time for recovery and movement that feels good.'}</p></div>${p?button('Log workout','open-workout','data-id="'+p.id+'"',''):button('Training plan','nav','data-id="training"')}</section>
 <div class="section-title"><h2>Activity & sleep</h2>${button('Edit','activity','','small')}</div>
 <div class="grid"><div class="metric"><small>Steps · manual</small><strong>${act.steps!==undefined&&act.steps!==''?fmt(act.steps):'—'}</strong></div><div class="metric"><small>Sleep debt · manual</small><strong>${act.debt!==undefined&&act.debt!==''?fmt(act.debt)+' <span>hours</span>':'—'}</strong></div></div>
 <div class="section-title"><h2>Nutrition today</h2>${button('Food diary','nav','data-id="nutrition"','small')}</div>${metrics(totalsFor(date))}
 <div class="section-title"><h2>Your week</h2><span class="badge">${count} / 4 workouts${weekNum>=1&&weekNum<=6?' · Week '+weekNum:''}</span></div><div class="panel"><div class="bar" aria-label="${count} of 4 workouts completed"><i style="width:${count*25}%"></i></div><div class="week-list">${schedule}</div></div>`;
}
function training(){
 const w=plan.find(x=>x.id===selected)||plan[0], s=getSession(w.id), unit=s?.unit||db.unit;
 const filledCount=w.exercises.reduce((n,x,i)=>n+(s?.exercises?.[i]?.sets||[]).filter(filled).length,0);
 return page('Training','Your four-day strength split')+
 `<div class="tabs">${plan.map(p=>button(p.short+' · '+p.title,'choose-plan',`data-id="${p.id}" aria-pressed="${p.id===w.id}"`)).join('')}</div>
 <div class="panel"><div class="split"><div><h2>${w.title}</h2><p class="mini">${w.focus} · 3 sets each · ${unit}</p></div><span class="badge" id="training-count">${filledCount}/15 sets</span></div><div class="actions">${button(s?.completed?'✓ Workout completed':'Mark workout complete','complete-workout','','primary')}${s?.completed?button('Undo completion','undo-complete','','secondary small'):''}</div></div>
 ${w.exercises.map((ex,i)=>{const item=s?.exercises?.[i]||{},sets=item.sets||blankSets(),last=previous(db,w.id,i,date),lastSets=last?.exercises[i].sets||[];
 return `<section class="exercise"><div class="exercise-top"><div><h3>${esc(ex[0])}</h3><div class="target">3 sets · ${ex[1]===ex[2]?ex[1]:ex[1]+'–'+ex[2]} reps ${ex[3]?' / '+ex[3]:''}</div></div><span class="badge"> ${unit}</span></div>
 <div class="last">${last?`<b>Last: ${fmtDate(last.date)}</b> · ${lastSets.map(st=>filled(st)?esc(st.weight)+' '+last.unit+' × '+esc(st.reps):'—').join(' / ')}<br>${esc(progression(ex,lastSets))}`:'<b>First session</b> · Choose a manageable starting weight.'}</div>
 <div class="set-table"><span class="th">SET</span><span class="th">WEIGHT (${unit})</span><span class="th">REPS</span><span class="th">LOG</span>
 ${sets.map((st,j)=>`<span class="num">${j+1}</span><input aria-label="${esc(ex[0])} set ${j+1} weight" type="number" min="0" step="0.1" inputmode="decimal" placeholder="–" data-set="${i}:${j}:weight" value="${esc(st.weight)}"><input aria-label="${esc(ex[0])} set ${j+1} reps" type="number" min="0" step="1" inputmode="numeric" placeholder="–" data-set="${i}:${j}:reps" value="${esc(st.reps)}"><span class="check" id="set-check-${i}-${j}">${filled(st)?'✓':'○'}</span>`).join('')}</div>
 <label>Notes (optional)<input data-note="${i}" placeholder="Form, effort, or reps in reserve" value="${esc(item.notes||'')}"></label></section>`}).join('')}
 <p class="mini">Entries are saved as you type. Use 0 for unweighted movements; for dumbbells, record weight per hand consistently.</p>`;
}
function nutrition(){
 const entries=db.diary[date]||[];
 const dates=Array.from({length:7},(_,i)=>shift(monday(date),i)),logged=dates.filter(d=>(db.diary[d]||[]).length);
 const avg=logged.length?scale(macroTotal(logged.map(totalsFor)),1/logged.length):zero();
 return page('Nutrition','Log your food, recipes and daily macros')+
 metrics(totalsFor(date))+
 `<div class="actions">${button('+ Add food','add-food','','primary')}${button('Log saved recipe','pick-recipe','','secondary')}${button('Saved foods','saved-foods','','secondary')}</div>
 <div class="section-title"><h2>Food diary</h2><span class="mini">${entries.length} entries</span></div>
 ${entries.length?meals.map(meal=>{const list=entries.filter(e=>e.meal===meal);return list.length?`<div class="panel"><div class="split"><h3>${meal}</h3><span class="mini">${fmt(macroTotal(list).calories)} kcal</span></div>${list.map(f=>`<div class="list-row"><div class="grow"><b>${esc(f.name)}</b><small>${esc(f.amount||'')} · ${fmt(f.calories)} kcal</small></div><div class="food-macros">${fmt(f.protein)} P · ${fmt(f.carbs)} C · ${fmt(f.fat)} F</div>${button('×','delete-food',`data-id="${esc(f.id)}" aria-label="Delete ${esc(f.name)}"`,'small danger')}</div>`).join('')}</div>`:''}).join(''):`<div class="panel empty"><strong>No entries for this day</strong>Add individual foods or a serving from your recipe library.</div>`}
 <div class="section-title"><h2>Weekly nutrition averages</h2><span class="mini">${logged.length}/7 days logged</span></div>${logged.length?metrics(avg):'<div class="panel empty">Averages will appear as you log food.</div>'}<p class="mini">Averages include days with at least one entry, not necessarily complete diaries.</p>`;
}
function safeURL(s){try{let u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
function recipes(){
 return page('Recipes','Your own collection from Instagram, websites and home cooking',false)+
 `<div class="actions">${button('+ New recipe','add-recipe','','primary')}</div><div class="section-title"><h2>Saved recipes</h2><span class="mini">${db.recipes.length} saved</span></div>${db.recipes.length?`<div class="recipe-grid">${db.recipes.map(r=>`<article class="recipe"><h3>${esc(r.name)}</h3><p class="mini">${r.servings} servings · ${r.ingredients.length} ingredients</p>${safeURL(r.source)?`<a href="${esc(safeURL(r.source))}" target="_blank" rel="noopener noreferrer">Open original recipe ↗</a>`:''}<div class="stats-line">${stats(recipeServing(r))}</div><p class="mini">Per serving · based on entered ingredient data</p>${r.notes?`<p class="dish">${esc(r.notes)}</p>`:''}<div class="actions">${button('Log serving','log-recipe',`data-id="${esc(r.id)}"`,'primary small')}${button('Edit','edit-recipe',`data-id="${esc(r.id)}"`,'secondary small')}${button('Delete','delete-recipe',`data-id="${esc(r.id)}"`,'danger small')}</div></article>`).join('')}</div>`:`<div class="panel empty"><strong>Your recipe library is empty</strong>Save a recipe link, add ingredients and calculate per-serving macros.</div>`}`;
}
function progress(){
 const [id,si]=progressChoice.split(':'),i=Number(si),w=plan.find(x=>x.id===id)||plan[0],unit=db.unit;
 const all=Object.values(db.workouts).filter(s=>s.planId===id&&s.exercises?.[i]?.sets?.some(filled)).sort((a,b)=>a.date.localeCompare(b.date));
 const last=all.slice(-6), max=Math.max(1,...last.map(s=>Math.max(...s.exercises[i].sets.filter(filled).map(st=>number(st.weight)*(s.unit==='kg'?2.20462262:1))))); 
 const rows=last.map(s=>{const sets=s.exercises[i].sets.filter(filled),top=Math.max(...sets.map(st=>number(st.weight)));return `<div class="history-row"><span>${fmtDate(s.date)}</span><div class="bar"><i style="width:${top*(s.unit==='kg'?2.20462262:1)/max*100}%"></i></div><b>${fmt(top)} ${esc(s.unit)}</b></div><div class="mini">${sets.map(st=>esc(st.weight)+' × '+esc(st.reps)).join(' · ')}</div>`}).join('');
 const complete=Object.values(db.workouts).filter(s=>s.completed&&s.date>=db.weekStart&&s.date<=shift(db.weekStart,41)).length;
 return page('Progress','Compare what you lifted across sessions',false)+`<div class="grid"><div class="metric"><small>Six-week block</small><strong>${complete} <span>/ 24 workouts</span></strong></div><div class="metric"><small>Block starts</small><strong>${fmtDate(db.weekStart)}</strong></div></div>
 <div class="section-title"><h2>Exercise history</h2></div><div class="panel"><label>Exercise<select id="progress-exercise">${plan.map(p=>`<optgroup label="${p.title}">${p.exercises.map((ex,j)=>`<option value="${p.id}:${j}" ${progressChoice===p.id+':'+j?'selected':''}>${esc(ex[0])}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="section-title"><h3>Heaviest working set · last 6 sessions</h3></div>${last.length?rows:'<div class="empty">Log your first workout to see progress.</div>'}${last.length?`<div class="notice">${esc(progression(w.exercises[i],last.at(-1).exercises[i].sets))}</div>`:''}</div><p class="mini">Bars use equivalent load for mixed units. Set details are shown in the units recorded for each workout; compare the same exercise and technique.</p>`;
}
function settings(){
 return page('Settings','Your data, preferences and connections',false)+`<div class="panel settings"><h2>Training preferences</h2><div class="form-grid" style="margin-top:12px"><label>Default weight unit<select id="unit"><option ${db.unit==='lb'?'selected':''}>lb</option><option ${db.unit==='kg'?'selected':''}>kg</option></select></label><label>Six-week block starts<input id="block-start" type="date" value="${db.weekStart}"></label></div><p>Existing sessions retain their recorded unit. Block starts are aligned to Monday.</p></div>
 <div class="panel settings"><h2>Private cloud backup</h2><p>Connect your Supabase project using the project URL and public publishable key. Sign-in is required to read or write a backup. Backups are manual, not live sync.</p>
 <form id="cloud-config" class="form-grid"><label class="wide">Supabase project URL<input name="url" type="url" value="${esc(cfg.url)}" placeholder="https://project.supabase.co"></label><label class="wide">Publishable key<input name="key" value="${esc(cfg.key)}" placeholder="sb_publishable_…"></label><button class="primary" type="submit">Save connection</button></form>
 <div class="notice">Never enter a service-role or secret key here. Set up the supplied SQL schema first.</div>
 ${session?`<p><b>Signed in</b> · ${esc(session.user?.email||'Your account')}</p><p>Cloud actions affect your signed-in account. This device's local records remain here after sign-out.</p><div class="actions">${button('Back up to cloud','cloud-push','','primary')}${button('Restore from cloud','cloud-pull','','secondary')}${button('Sign out','sign-out','','secondary')}</div>`:`<form id="sign-in" class="form-grid"><label class="wide">Email<input name="email" type="email" autocomplete="username" required></label><label class="wide">Password<input name="password" type="password" autocomplete="current-password" required></label><button class="primary" type="submit">Sign in</button></form><p class="mini">Create your own login in the Supabase dashboard first (see START-HERE).</p>`}</div>
 <div class="panel settings"><h2>Connections</h2><div class="list-row"><div class="grow"><b>WHOOP</b><small>Steps and sleep debt · manual fields available</small></div><span class="badge rest">Not connected</span></div><div class="list-row"><div class="grow"><b>MyFitnessPal</b><small>Log individual foods or use your recipes in FORM</small></div><span class="badge rest">Not connected</span></div><p>Automatic imports require authorized provider access and a secure backend; this version does not retrieve those data.</p></div>
 <div class="panel settings"><h2>Device data</h2><p>All local records are stored in this browser. Export a backup regularly, especially before clearing browser data or moving devices.</p><div class="actions">${button('Export JSON','export','','primary')}${button('Import JSON','import','','secondary')}${button('Erase local data','erase','','danger')}</div><input hidden type="file" accept=".json,application/json" id="import-file"></div>`;
}
function modal(title,html){$('#modal-content').innerHTML=`<div class="modal-title"><h2>${title}</h2>${button('×','close-modal','aria-label="Close dialog"','secondary')}</div>${html}`;if(!$('#modal').open)$('#modal').showModal()}
function closeModal(){if($('#modal').open)$('#modal').close()}
const macroFields=(m={},suffix='')=>macroKeys.map((k,i)=>`<label>${macroLabels[i]} ${i===0?'(kcal)':'(g)'} ${suffix}<input type="number" min="0" step="0.1" inputmode="decimal" name="${k}" value="${esc(m[k]??'')}" placeholder="0"></label>`).join('');
const mealOptions=()=>meals.map(m=>`<option>${m}</option>`).join('');
function foodModal(food=null){
 modal(food?'Log saved food':'Add individual food',`<form id="food-form" class="form-grid"><label class="wide">Food name<input name="name" required value="${esc(food?.name||'')}" placeholder="Greek yogurt"></label><label>Amount eaten (g)<input name="grams" type="number" min="0.1" step="0.1" required value="${food?.grams||100}"></label><label>Meal<select name="meal">${mealOptions()}</select></label><div class="wide mini">Enter the label values per 100 g. FORM multiplies them by the amount eaten.</div>${macroFields(food||{},' / 100 g')}<label class="wide" style="display:flex;align-items:center"><input type="checkbox" name="saveFood" ${food?'':'checked'}> Save this food for next time</label><button type="submit" class="primary wide">Add to ${fmtDate(date)} diary</button></form>`);
}
function savedFoods(){
 modal('Saved foods',db.foods.length?db.foods.map(f=>`<div class="list-row"><div class="grow"><b>${esc(f.name)}</b><small>${fmt(f.calories)} kcal / 100 g</small></div>${button('Log','use-food',`data-id="${esc(f.id)}"`,'small primary')}${button('×','remove-saved-food',`data-id="${esc(f.id)}" aria-label="Delete saved food"`,'small danger')}</div>`).join(''):'<div class="empty">Save foods when you add them to your diary.</div>');
}
function recipeEditor(r=null){
 recipeDraft=r?structuredClone(r.ingredients):[{name:'',grams:'',...Object.fromEntries(macroKeys.map(k=>[k,'']))}]; editRecipeId=r?.id||null;
 modal(r?'Edit recipe':'New recipe',`<form id="recipe-form"><div class="form-grid"><label class="wide">Recipe name<input name="name" required value="${esc(r?.name||'')}"></label><label class="wide">Instagram / website URL<input name="source" type="url" value="${esc(r?.source||'')}" placeholder="https://…"></label><label>Number of servings<input name="servings" type="number" min="1" step="1" required value="${r?.servings||1}"></label><label class="wide">Caption, directions or notes<textarea name="notes" rows="3">${esc(r?.notes||'')}</textarea></label></div><div class="notice">Save the source link or paste the recipe instructions, then enter each ingredient's amount and nutrition per 100 g. Automatic extraction is not included yet.</div><h3>Ingredients</h3><div id="ingredient-list"></div><div class="actions">${button('+ Ingredient','add-ingredient','','secondary')}${button('Use saved food','ingredient-food','','secondary')}</div><div class="section-title"><h3>Nutrition per serving</h3></div><div class="stats-line" id="recipe-total"></div><h3>Whole recipe</h3><div class="stats-line" id="recipe-whole"></div><div class="actions"><button type="submit" class="primary">Save recipe</button></div></form>`);
 renderIngredients();updateRecipeTotal();
}
function renderIngredients(){
 $('#ingredient-list').innerHTML=recipeDraft.map((x,i)=>`<div class="ingredient" data-ingredient="${i}"><div class="split"><h3>Ingredient ${i+1}</h3>${button('Remove','remove-ingredient',`data-index="${i}"`,'small danger')}</div><div class="form-grid"><label class="wide">Name<input data-ingredient-key="name" value="${esc(x.name)}" required></label><label>Grams in recipe<input type="number" min="0.1" step="0.1" inputmode="decimal" data-ingredient-key="grams" value="${esc(x.grams)}" required></label>${macroKeys.map((k,j)=>`<label>${macroLabels[j]} / 100 g<input type="number" min="0" step="0.1" inputmode="decimal" data-ingredient-key="${k}" value="${esc(x[k])}" placeholder="0"></label>`).join('')}</div></div>`).join('');
}
function updateRecipeTotal(){const form=$('#recipe-form');if(form){$('#recipe-total').innerHTML=stats(recipeServing({ingredients:recipeDraft,servings:form.elements.servings.value}));$('#recipe-whole').innerHTML=stats(ingredientTotal(recipeDraft))}}
function logRecipeModal(r){modal('Log recipe serving',`<form id="log-recipe-form" class="form-grid"><input type="hidden" name="id" value="${esc(r.id)}"><div class="wide"><b>${esc(r.name)}</b><div class="stats-line">${stats(recipeServing(r))}</div><span class="mini">Per serving</span></div><label>Servings eaten<input name="servings" type="number" min="0.01" step="0.01" value="1" required></label><label>Meal<select name="meal">${mealOptions()}</select></label><button type="submit" class="primary wide">Log to diary</button></form>`)}
function pickRecipe(){modal('Choose a recipe',db.recipes.length?db.recipes.map(r=>`<div class="list-row"><div class="grow"><b>${esc(r.name)}</b><small>${fmt(recipeServing(r).calories)} kcal / serving</small></div>${button('Log','log-recipe',`data-id="${esc(r.id)}"`,'primary small')}</div>`).join(''):'<p class="muted">No recipes saved yet.</p>'+button('Create recipe','add-recipe','','primary'))}
function activityModal(){const a=db.activity[date]||{};modal('Activity & sleep',`<form id="activity-form" class="form-grid"><p class="wide mini">Manual entries for ${fmtDate(date)}. Copy the values you see in WHOOP or another tracker.</p><label>Steps<input name="steps" type="number" min="0" step="1" value="${esc(a.steps??'')}"></label><label>Sleep debt (hours)<input name="debt" type="number" min="0" step="0.1" value="${esc(a.debt??'')}"></label><label>Body weight (optional)<input name="weight" type="number" min="0" step="0.1" value="${esc(a.weight??'')}"></label><label>Body weight unit<select name="weightUnit"><option ${a.weightUnit==='lb'?'selected':''}>lb</option><option ${a.weightUnit==='kg'?'selected':''}>kg</option></select></label><button type="submit" class="primary wide">Save activity</button></form>`)}
function addDiary(item){(db.diary[date]??=[]).push({id:uid(),...item});save();closeModal();navTo('nutrition');toast('Added to food diary')}
function configValid(url,key){try{const u=new URL(url);if(u.protocol!=='https:'||!u.hostname.endsWith('.supabase.co')||u.pathname!=='/'||u.search||u.hash||u.username||u.password)return false;if(key.startsWith('sb_publishable_'))return true;const parts=key.split('.');if(parts.length!==3)return false;const payload=JSON.parse(atob(parts[1].replace(/-/g,'+').replace(/_/g,'/')));return payload.role==='anon'}catch{return false}}
async function request(path,opts={},authed=false){
 if(!configValid(cfg.url,cfg.key))throw new Error('Save a valid Supabase project URL and publishable key first.');
 if(authed&&(!session||Date.now()>=session.expiresAt-20000)){session=null;updateChip();throw new Error('Session expired. Sign in again in Settings.')}
 const res=await fetch(cfg.url.replace(/\/$/,'')+path,{...opts,headers:{apikey:cfg.key,'Content-Type':'application/json',...(authed?{Authorization:'Bearer '+session.access_token}:{}),...opts.headers}});
 const raw=await res.text();let data;try{data=raw?JSON.parse(raw):null}catch{throw new Error('Unexpected response from Supabase. Check the connection settings.')}
 if(!res.ok)throw new Error(data?.msg||data?.message||data?.error_description||data?.error||'Supabase request failed ('+res.status+').');
 return data;
}
async function cloudRow(){const out=await request('/rest/v1/form_snapshots?select=revision,state,updated_at&limit=1',{},true);return out?.[0]||null}
async function cloudPush(){
 if(!session)throw new Error('Sign in first.');
 const row=await cloudRow();
 if(row&&(!cloudChecked||cloudRevision!==row.revision)){
  if(!confirm('A cloud backup already exists or changed on another device. Replacing it could discard newer data. Export/restore it first if needed. Replace the cloud backup with this device’s current data?'))return;
 }else if(!confirm('Back up this device’s current journal to your cloud account?'))return;
 const out=await request('/rest/v1/rpc/save_form_snapshot',{method:'POST',body:JSON.stringify({p_state:db,p_expected_revision:row?.revision??0})},true);
 cloudRevision=Number(out);cloudChecked=true;toast('Cloud backup saved');
}
async function cloudPull(){
 if(!session)throw new Error('Sign in first.');
 const row=await cloudRow();if(!row){toast('No cloud backup yet.');return}if(!validState(row.state))throw new Error('Cloud backup format is not recognized.');
 if(!confirm('Restore the cloud backup? This replaces all records on this device. Export this device first if you want to keep a copy.'))return;
 db=row.state;cloudRevision=row.revision;cloudChecked=true;save();render();toast('Cloud backup restored');
}
async function guarded(fn){if(busy){toast('Please wait for the current request.');return}busy=true;try{await fn()}catch(e){toast(e.message||'Something went wrong.')}finally{busy=false;if(tab==='settings')render()}}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return;const {action,id,index,date:targetDate}=b.dataset;
 switch(action){
 case 'nav':navTo(id);break;
 case 'date-prev':setDate(shift(date,-1));break;case 'date-next':setDate(shift(date,1));break;
 case 'open-workout':openWorkout(id,targetDate||date);break;
 case 'choose-plan':selected=id;render();break;
 case 'complete-workout':{const s=getSession(selected,true),count=Object.values(s.exercises).reduce((n,x)=>n+x.sets.filter(filled).length,0);if(count===0){toast('Log at least one set before completing the workout.');break}if(count<15&&!confirm('Some sets are not logged. Mark this workout complete anyway?'))break;s.completed=true;save();render();toast('Workout completed');break}
 case 'undo-complete':{const s=getSession(selected);if(s){s.completed=false;save();render()}break}
 case 'activity':activityModal();break;
 case 'add-food':foodModal();break;
 case 'saved-foods':savedFoods();break;
 case 'use-food':foodModal(db.foods.find(f=>f.id===id));break;
 case 'remove-saved-food':db.foods=db.foods.filter(f=>f.id!==id);save();savedFoods();break;
 case 'delete-food':if(confirm('Remove this food entry?')){db.diary[date]=(db.diary[date]||[]).filter(f=>f.id!==id);save();render()}break;
 case 'add-recipe':recipeEditor();break;
 case 'edit-recipe':recipeEditor(db.recipes.find(r=>r.id===id));break;
 case 'delete-recipe':if(confirm('Delete this recipe? Existing diary entries will remain.')){db.recipes=db.recipes.filter(r=>r.id!==id);save();render()}break;
 case 'add-ingredient':recipeDraft.push({name:'',grams:''});renderIngredients();updateRecipeTotal();break;
 case 'remove-ingredient':recipeDraft.splice(Number(index),1);renderIngredients();updateRecipeTotal();break;
 case 'ingredient-food':{if(!db.foods.length){toast('Save an individual food first to reuse it here.');break}const select=document.createElement('select');select.setAttribute('aria-label','Saved food');select.innerHTML='<option value="">Choose saved food…</option>'+db.foods.map(f=>`<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('');b.after(select);select.addEventListener('change',()=>{const f=db.foods.find(x=>x.id===select.value);if(f){recipeDraft.push({...f,grams:''});renderIngredients();updateRecipeTotal();select.remove()}});break}
 case 'pick-recipe':pickRecipe();break;
 case 'log-recipe':{const r=db.recipes.find(x=>x.id===id);if(r)logRecipeModal(r);break}
 case 'close-modal':closeModal();break;
 case 'export':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='FORM-backup-'+dateKey()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break}
 case 'import':$('#import-file').click();break;
 case 'erase':if(confirm('Erase all FORM records from this device? Export first if you need a copy. Cloud backups are not deleted.')){db=fresh();save();render();toast('Device journal cleared')}break;
 case 'cloud-push':guarded(cloudPush);break;case 'cloud-pull':guarded(cloudPull);break;
 case 'sign-out':session=null;cloudRevision=null;cloudChecked=false;render();toast('Signed out');break;
 }
});
$('#storage-chip').addEventListener('click',()=>navTo('settings'));
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.dataset.set){
 const [i,j,k]=t.dataset.set.split(':'),s=getSession(selected,true);const ex=s.exercises[i]??=( {sets:blankSets(),notes:''});ex.sets[j][k]=t.value===''?'':String(number(t.value));save();
 const c=$('#set-check-'+i+'-'+j);if(c)c.textContent=filled(ex.sets[j])?'✓':'○';
 const count=Object.values(s.exercises).reduce((n,x)=>n+x.sets.filter(filled).length,0);$('#training-count').textContent=count+'/15 sets';
 }else if(t.dataset.note!==undefined){const s=getSession(selected,true);(s.exercises[t.dataset.note]??={sets:blankSets(),notes:''}).notes=t.value;save()}
 else if(t.dataset.ingredientKey){const i=Number(t.closest('[data-ingredient]').dataset.ingredient);recipeDraft[i][t.dataset.ingredientKey]=t.value;updateRecipeTotal()}
 else if(t.name==='servings'&&t.closest('#recipe-form'))updateRecipeTotal();
});
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.id==='selected-date')setDate(t.value);
 if(t.id==='progress-exercise'){progressChoice=t.value;render()}
 if(t.id==='unit'){db.unit=t.value;save();toast('Default weight unit saved')}
 if(t.id==='block-start'&&t.value){db.weekStart=monday(t.value);save();render()}
 if(t.id==='import-file'&&t.files[0]){try{const obj=JSON.parse(await t.files[0].text());if(!validState(obj))throw Error('Not a recognized FORM backup');if(confirm('Replace all device records with this backup?')){db=obj;save();render();toast('Backup imported')}}catch(e){toast(e.message)}}
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;const v=Object.fromEntries(new FormData(f));const m=Object.fromEntries(macroKeys.map(k=>[k,number(v[k])]));
 switch(f.id){
 case 'food-form':{
 const food={id:uid(),name:v.name.trim(),grams:number(v.grams),...m};
 if(!food.name)return;
 if(v.saveFood){db.foods=db.foods.filter(x=>x.name.toLowerCase()!==food.name.toLowerCase());db.foods.unshift(food)}
 addDiary({name:food.name,meal:v.meal,amount:fmt(food.grams)+' g',...scale(m,food.grams/100)});render();break}
 case 'recipe-form':{
 if(!recipeDraft.length){toast('Add at least one ingredient.');return}
 if(!v.name.trim()||recipeDraft.some(x=>!x.name.trim()||number(x.grams)<=0)){toast('Enter each ingredient name and amount.');return}
 const r={id:editRecipeId||uid(),name:v.name.trim(),source:safeURL(v.source),servings:Math.max(1,number(v.servings)),notes:v.notes,ingredients:recipeDraft.map(x=>({name:x.name.trim(),grams:number(x.grams),...Object.fromEntries(macroKeys.map(k=>[k,number(x[k])]))}))};
 db.recipes=db.recipes.filter(x=>x.id!==r.id);db.recipes.unshift(r);save();closeModal();navTo('recipes');render();toast('Recipe saved');break}
 case 'log-recipe-form':{
 const r=db.recipes.find(x=>x.id===v.id);if(!r)return;const n=number(v.servings);addDiary({name:r.name,meal:v.meal,amount:fmt(n)+' serving'+(n===1?'':'s'),...scale(recipeServing(r),n)});render();break}
 case 'activity-form':db.activity[date]={steps:v.steps===''?'':number(v.steps),debt:v.debt===''?'':number(v.debt),weight:v.weight===''?'':number(v.weight),weightUnit:v.weightUnit};save();closeModal();render();toast('Activity saved');break;
 case 'cloud-config':{
 const url=v.url.trim(),key=v.key.trim();if(!configValid(url,key)){toast('Enter a HTTPS Supabase project URL and a publishable or legacy anon key.');return}cfg={url,key};try{localStorage.setItem('form-cloud-config-v1',JSON.stringify(cfg))}catch{}session=null;cloudChecked=false;cloudRevision=null;render();toast('Connection saved; sign in with your Supabase user.');break}
 case 'sign-in':guarded(async()=>{const result=await request('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:v.email,password:v.password})});if(!result?.access_token||!result.user)throw Error('Could not sign in.');session={...result,expiresAt:Date.now()+Number(result.expires_in||3600)*1000};cloudRevision=null;cloudChecked=false;toast('Signed in. Back up or restore in Settings.')});break;
 }
});
window.addEventListener('hashchange',navigate);
window.addEventListener('storage',e=>{if(e.key===storageKey){try{const obj=JSON.parse(e.newValue);if(validState(obj)){db=obj;render();toast('Journal updated from another tab')}}catch{}}});
navigate();
if('serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
