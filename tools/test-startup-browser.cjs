// Run node serve.mjs first. Requires Playwright and Chromium.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM, args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist']});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    const errors = [];
    page.on('request', r => { if(new URL(r.url()).pathname.endsWith('/wild.pack.txt')) errors.push('unneeded landscape download'); });
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(r.status()+' '+r.url()); });
    await page.goto(process.argv[2] || 'http://localhost:8080/', {waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>document.getElementById('load')?.hidden, null, {timeout:60000});
    const state = await page.evaluate(()=>({
      ms:Math.round(performance.getEntriesByName('house-playable')[0].startTime),
      compatibility:houseLaunch.compatibility, streamed:districtStream.active
    }));
    console.log(state);
    assert.ok(state.compatibility && state.streamed);
    await page.locator('#jPause button.first').click();
    await page.waitForSelector('#jPause',{state:'hidden'});
    const origin = await page.evaluate(()=>[p.x,p.z]);
    await page.keyboard.down('ArrowUp');
    await page.waitForFunction(([x,z])=>Math.hypot(p.x-x,p.z-z)>.1,origin,{timeout:15000});
    await page.keyboard.up('ArrowUp');
    // Optional sustained run. Check actual simulation progress, not just a live tab.
    const seconds = Number(process.env.WALK_SECONDS || 0);
    if (seconds > 0) {
      const cdp = await page.context().newCDPSession(page);
      const start = Date.now();
      let last = await page.evaluate(()=>framesShown), turns=0;
      while (Date.now()-start < seconds*1000) {
        const key = turns++ % 2 ? 'ArrowLeft' : 'ArrowUp';
        await page.keyboard.down(key);
        await page.waitForTimeout(3000);
        await page.keyboard.up(key);
        const [frames,x,z] = await page.evaluate(()=>[framesShown,p.x,p.z]);
        assert.ok(frames>last && Number.isFinite(x+z),'stalled game or invalid position');
        last=frames;
        if(turns%5===0) {
          const {usedSize}=await cdp.send('Runtime.getHeapUsage');
          console.log({frames,x,z,heapMiB:Math.round(usedSize/1048576)});
        }
      }
    }
    await page.waitForFunction(()=>window.__report().includes("frame gaps under 500 ms: p50"),null,{timeout:10000});
    const report = await page.evaluate(()=>window.__report());
    assert.match(report,/playable [0-9]+ ms/);
    assert.match(report,/frame gaps under 500 ms: p50\/p95\/p99/);
    assert.deepEqual(errors,[]);
    console.log('PASS reached the city and walked');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
