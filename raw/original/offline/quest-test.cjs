const fs=require('node:fs'),assert=require('node:assert/strict');
const Caravan=new Function(fs.readFileSync('dist/caravan.js','utf8')+';return Caravan')();
for(let path of ['buy','work','advance']){
 let c=new Caravan('invalid');
 const reload=()=>{const t=JSON.stringify(c.state);c=new Caravan(t);assert.equal(JSON.stringify(c.state),t)};
 assert.equal(c.step,0);assert(!c.move('accept','baker'));
 if(path==='advance'){assert(c.trade('weaver',1));assert(c.trade('baker',1))}
 if(path==='work'){assert(c.trade('potter',1));assert(c.trade('potter',-1))}
 assert(c.move('accept','potter'));assert(!c.move('accept','potter'));reload();
 if(c.step===1){
  if(path==='buy')assert(c.trade('baker',1));
  else assert(c.move('bake','baker'))
 }
 assert(!c.trade('baker',-1));reload();
 if(c.step===2)assert(c.move('weave','weaver'));
 assert(!c.trade('potter',-1));assert(!c.trade('weaver',-1));reload();
 for(let [move,role] of [['draw','keeper'],['give','host'],['cross','ford'],['finish','guide']]){
  assert(c.move(move,role));assert(!c.move(move,role));reload()
 }
 assert.equal(c.step,7);assert.equal(c.count('seal'),1);
 assert.equal(c.state.coins,6+c.state.earned-c.state.taken);
 console.log('quest',path,'completed and reloaded, balance',c.state.coins)
}
