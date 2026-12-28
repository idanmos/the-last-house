const b=[...__sail.boats.values()].sort((a,c)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(c.x-p.x,c.z-p.z))[0];
return JSON.stringify({id:b&&b.id,d:b&&Math.hypot(b.x-p.x,b.z-p.z),free:b&&__sail.free({...b,self:b}),root:b&&!!b.root,btn:__room.extra()?.label,shown:!document.querySelector('#rAct').hidden,here:$('here').textContent})
