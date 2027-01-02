const assert=require('node:assert/strict');
(async()=>{
 const B=await require('./bench.js')({phone:true,fake:true,hash:''});
 await B.go(8000);
 openPanel('journal');
 const cards=B.d.querySelectorAll('#journal .journalRoutes button');
 B.say('Routes',Array.from(cards,c=>c.textContent));
 assert.equal(cards.length,3);
 const title=cards[0].querySelector('b').textContent;
 cards[0].click();
 const quests=B.d.getElementById('quests');
 assert.ok(quests.textContent.includes(title)&&!quests.hidden);
 assert.equal(B.errs.length,0);
 B.say('PASS opening a story from the journal');
 process.exit(0);
})().catch(err=>{console.error(err);process.exit(1)});
