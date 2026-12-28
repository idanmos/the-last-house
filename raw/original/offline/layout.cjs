// Pre-size the JS world allocations. A stale/missing hint is safe: cells still grow.
const fs=require('node:fs');
const s=fs.readFileSync('check.cjs','utf8');
const world=new Function('fs',s.slice(s.indexOf('const source='),s.indexOf('const sites='))+';return world')(fs);
const sizes=new Function(world+`
surfaces();sky=atmosphere();temple();city();placeLamps();
return Object.fromEntries(Array.from(cells,([k,c])=>[k,c.used/10]))`)();
fs.writeFileSync('dist/layout.js','const cityLayout='+JSON.stringify(sizes)+';\n');
console.log('pre-sized',Object.keys(sizes).length,'cells');
