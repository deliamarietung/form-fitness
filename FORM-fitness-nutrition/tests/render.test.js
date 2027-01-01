// Minimal DOM adapter: tests route rendering and inline workout event persistence;
// this is not a replacement for a real browser/device test.
import test from 'node:test';
import assert from 'node:assert/strict';
test('all app pages render and set entries persist through input handlers',async()=>{
 const elements=new Map(),listeners={},windowListeners={},stored=new Map();
 function element(selector){if(!elements.has(selector))elements.set(selector,{innerHTML:'',textContent:'',open:false,classList:{add(){},remove(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false}});return elements.get(selector)}
 globalThis.document={querySelector:element,addEventListener:(type,fn)=>listeners[type]=fn};
 globalThis.window={scrollTo(){},addEventListener:(type,fn)=>windowListeners[type]=fn};
 globalThis.location={hash:'#today',protocol:'http:'};
 globalThis.localStorage={getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)};
 await import('../public/app.js');
 assert.match(element('#main').innerHTML,/Today/);
 for(const [route,expected] of [['training','Barbell hip thrust|Dumbbell Romanian deadlift|Dumbbell shoulder press|Lat pulldown'],['nutrition','Food diary'],['recipes','Saved recipes'],['progress','Exercise history'],['settings','Private cloud backup']]){
  location.hash='#'+route;windowListeners.hashchange();
  assert.match(element('#main').innerHTML,new RegExp(expected));
 }
 location.hash='#training';windowListeners.hashchange();
 listeners.click({target:{closest:()=>({dataset:{action:'choose-plan',id:'glutes-a'}})}});
 listeners.input({target:{dataset:{set:'0:0:weight'},value:'100'}});
 listeners.input({target:{dataset:{set:'0:0:reps'},value:'10'}});
 let saved=JSON.parse(stored.get('form-journal-v1'));let w=Object.values(saved.workouts)[0];
 assert.equal(w.exercises[0].sets[0].weight,'100');
 assert.equal(w.exercises[0].sets[0].reps,'10');
 assert.equal(element('#set-check-0-0').textContent,'✓');
 assert.match(element('#training-count').textContent,/1\/15/);
});
