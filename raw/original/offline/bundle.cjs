// Combine startup scripts in dependency order to avoid network round trips.
// Original JS files remain the authoring sources. No bundler dependency.
const fs=require('node:fs');
const files=["engine", "marketday", "nature", "render", "light", "carving", "nicanor", "temple", "quarter", "wares", "garden", "valley", "quarterNorth", "artisan", "joinery", "relief", "ridge", "city", "districts", "fountain", "porch", "westshops", "trail", "sculpt", "saddle", "neighbours", "people", "horse", "motion", "routes", "stream", "game", "sound", "journey", "stable", "caravan", "journeyStory", "seal", "courier", "passages", "sources"];
const target='dist/street.js';
const code="// Generated with node offline/bundle.cjs\n"+files.map(name=>
  "// "+name+".js\n"+fs.readFileSync('dist/'+name+'.js','utf8')
).join('\n;\n');
new (require('node:vm').Script)(code,{filename:target});
if(process.argv.includes('--check')){
  if(fs.readFileSync(target,'utf8')!==code)throw Error('Rebuild street.js with node offline/bundle.cjs')
}else fs.writeFileSync(target,code);
console.log('Startup',files.length,'scripts in one request',Buffer.byteLength(code),'bytes');
