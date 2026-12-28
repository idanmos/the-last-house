// caravan.js
"use strict";
class Caravan {
    static goods = ['jug', 'bread', 'strap', 'water', 'letter', 'seal'];
    static names = { jug: 'כד חרס', bread: 'כיכר לחם', strap: 'רצועה ארוגה', water: 'כד מים', letter: 'איגרת חתומה', seal: 'חותם הזית' };
    static offers = { potter: 'jug', baker: 'bread', weaver: 'strap' };
    static prices = { jug: 4, bread: 2, strap: 3, water: 0, letter: 0, seal: 0 };
    static topics = ['הזמנה מן הקדר', 'לחם לדרך', 'מלאכת האריגה', 'שאיבת מים', 'בחצר האגנים', 'חציית הקדרון', 'איגרת על ההר', 'חותם הזית'];
    state = { stage: 0, coins: 6, taken: 0, earned: 0, goods: { jug: 0, bread: 0, strap: 0, water: 0, letter: 0, seal: 0 } };
    constructor(raw) {
        if (!raw)
            return;
        try {
            const o = JSON.parse(raw);
            const sane = (a, max = 1000000) => Number.isSafeInteger(a) && a >= 0 && a <= max;
            if (!sane(o.stage, 7) || !sane(o.coins) || !sane(o.taken) || !sane(o.earned) || !Caravan.goods.every(g => sane(o.goods[g], 100)))
                return;
            if (o.stage > 0 && o.stage < 4 && !o.goods.jug || o.stage >= 2 && o.stage < 5 && !o.goods.bread || o.stage === 3 && !o.goods.strap || o.stage === 4 && !o.goods.water || o.stage >= 5 && o.stage < 7 && !o.goods.letter || o.stage === 7 && !o.goods.seal)
                return;
            this.state = o;
        }
        catch { /* Start with a fresh bag if saved data is incomplete. */ }
    }
    get step() { return this.state.stage; }
    get title() { return Caravan.topics[this.step]; }
    count(g) { return this.state.goods[g]; }
    keep(g) {
        const n = this.step;
        return Number((g === 'bread' && n >= 2 && n <= 4) || (g === 'jug' && n > 0 && n < 4) || (g === 'strap' && n === 3));
    }
    trade(n, direction) {
        const g = Caravan.offers[n];
        if (!g || ![1, -1].includes(direction))
            return false;
        const s = this.state, cost = direction === 1 ? Caravan.prices[g] : 1 - Caravan.prices[g];
        if (direction === 1 && (s.coins < cost || this.count(g) >= 12) || direction === -1 && this.count(g) <= this.keep(g))
            return false;
        s.coins -= cost;
        s.goods[g] += direction;
        if (cost > 0)
            s.taken += cost;
        else
            s.earned -= cost;
        if (g === 'bread' && s.stage === 1 && direction === 1)
            s.stage++;
        if (s.stage === 2 && s.goods.strap)
            s.stage++;
        return true;
    }
    move(action, actor) {
        const s = this.state, g = s.goods, n = this.step;
        const credit = (k) => { s.coins += k; s.earned += k; };
        if (action === 'accept' && n === 0 && actor === 'potter') {
            g.jug++;
            credit(2);
        }
        else if (action === 'bake' && n === 1 && actor === 'baker') {
            g.bread++;
        }
        else if (action === 'weave' && n === 2 && actor === 'weaver') {
            g.strap++;
        }
        else if (action === 'draw' && n === 3 && actor === 'keeper' && g.jug && g.strap) {
            g.jug--;
            g.strap--;
            g.water++;
        }
        else if (action === 'give' && n === 4 && actor === 'host' && g.water && g.bread) {
            g.water--;
            g.bread--;
            g.letter++;
            credit(4);
        }
        else if (action === 'cross' && n === 5 && actor === 'ford' && g.letter) {
            // The rider must reach the ford before delivering the letter.
        }
        else if (action === 'finish' && n === 6 && actor === 'guide' && g.letter) {
            g.letter--;
            g.seal++;
            credit(6);
        }
        else
            return false;
        s.stage++;
        if (s.stage === 1 && g.bread)
            s.stage++;
        if (s.stage === 2 && g.strap)
            s.stage++;
        return true;
    }
}

;
