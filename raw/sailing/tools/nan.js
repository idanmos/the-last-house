return JSON.stringify([...__peopleRigs.male,...__peopleRigs.female].map((H,i)=>H.sway.value.toArray().some(v=>!(v===v))?i:-1).filter(i=>i>=0))
