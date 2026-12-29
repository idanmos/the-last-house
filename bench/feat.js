// feat.js '#market': what each feature of the shaders costs, by leaving it out: software chip, a phone's settings, only what is seen
(async()=>{const B=await require('./bench.js')({hash:process.argv[2]||'#market',phone:!process.env.PC,W:+process.env.W||366,H:+process.env.H||602});
await B.go(2500);const R=__threeEng.renderer,gl=R.getContext(),{scene,camera}=__threeEng,C=THREE.ShaderChunk;B.blind(false);await B.frame();
const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType,samples:0});R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false;let whole=window.__onlySeen(scene,camera,p,40,{x:0,y:1,z:0});
const ms=()=>{const one=()=>{gl.finish();const t=performance.now();R.render(scene,camera);const px=new Uint8Array(4);gl.finish();return performance.now()-t};R.setRenderTarget(rt);R.autoClear=true;one();R.autoClear=false;one();const v=[one(),one(),one()];R.autoClear=true;return Math.min(...v)};
const mats=()=>{const s=new Set();scene.traverseVisible(o=>{if(o.isMesh)for(const m of [].concat(o.material))s.add(m)});return [...s]};let k=0;const re=()=>{k++;for(const m of mats()){m.defines={...m.defines,EXP:k};m.needsUpdate=true}};
re();ms();const base=ms();B.say('base',base.toFixed(0));
const only=process.argv[3];const tryIt=(name,chunk,a,b)=>{if(only&&!name.includes(only))return;const old=C[chunk];if(!old.includes(a)){B.say('no',name);return}C[chunk]=old.replaceAll(a,b);re();const t=ms();C[chunk]=old;B.say(name.padEnd(34),t.toFixed(0),'saves',(base-t).toFixed(0))};
tryIt('no reflection of the sky','lights_fragment_maps','radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );','');
tryIt('no soft light of the sky','lights_fragment_maps','getIBLIrradiance(normalize(geometryNormal + lvUp * 1.2 * lvOn)) * mix(1.0, lvSeen(geometryNormal), lvOn) : getIBLIrradiance(geometryNormal) * lvRoom','vec3(0.3) : vec3(0.3)');
tryIt('no traced light','lights_fragment_begin','lightFromStones(-vViewPosition, geometryNormal)','vec3(0.0)');
tryIt('shadow in one look','shadowmap_pars_fragment','#if defined( SHADOWMAP_TYPE_PCF )','#if defined( SHADOWMAP_TYPE_PCF_NOT )');
tryIt('lamps that are out worked out too','lights_fragment_begin','if ( directLight.color.r + directLight.color.g + directLight.color.b > 0.0 ) ','');if(only){B.say('base again',(re(),ms()).toFixed(0));process.exit(0)}
R.shadowMap.enabled=false;re();{const t=ms();B.say('no shadow at all'.padEnd(34),t.toFixed(0),'saves',(base-t).toFixed(0))}R.shadowMap.enabled=true;
B.say('type',R.shadowMap.type,scene.children.filter(o=>o.isLight).map(o=>o.type+(o.castShadow?'*':'')).join(' '));
re();const keep=mats().map(m=>[m,m.normalMap,m.bumpMap,m.roughnessMap,m.aoMap]);for(const q of keep){q[0].normalMap=q[0].bumpMap=null}re();{const t=ms();B.say('no bumps'.padEnd(34),t.toFixed(0),'saves',(base-t).toFixed(0))}for(const q of keep){q[0].normalMap=q[1];q[0].bumpMap=q[2]}
scene.overrideMaterial=new THREE.MeshBasicMaterial();{const t=ms();B.say('one plain colour'.padEnd(34),t.toFixed(0),'saves',(base-t).toFixed(0))}scene.overrideMaterial=null;re();B.say('base again',ms().toFixed(0),B.errs.slice(0,3));process.exit(0)})().catch(e=>{console.log(e.stack);process.exit(1)});
