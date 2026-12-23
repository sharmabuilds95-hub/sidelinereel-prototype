// Stress test: node test.js. Runs the real app.js rules with every answer the coach and parents can give.
const fs=require("fs"),vm=require("vm"),assert=require("assert");
const el=()=>({classList:{add(){},remove(){}},innerHTML:"",textContent:""}),els={};
const ctx={document:{getElementById:i=>els[i]??=el(),addEventListener(){}},setTimeout(){},clearTimeout(){},scrollTo(){}};
vm.runInNewContext(fs.readFileSync(__dirname+"/app.js","utf8")+";this.T={TEAM,CLIPS,MOMENTS,match,place,alike,reelFor,fresh,render,set:s=>S=s}",ctx);
const {TEAM,CLIPS,MOMENTS,match,place,reelFor,fresh,render,set}=ctx.T;
const asks=CLIPS.filter(c=>match(c).ask),product=ls=>ls.reduce((a,l)=>a.flatMap(x=>l.map(y=>[...x,y])),[[]]);
let runs=0,wrong=0,caught=0;
const perClip=asks.map(c=>{const k=match(c).ask;return [undefined,...k.map(x=>x.id),...product(k.map(()=>[undefined,"yes","no","none"])).filter(a=>a.filter(x=>x==="yes").length<2).map(a=>({a:Object.fromEntries(k.map((x,i)=>[x.id,a[i]]))}))]});
for(const pick of product(perClip))for(const pulled of [null,...CLIPS.map(c=>c.id)]){
  const s=fresh();if(pulled)s.pulled[pulled]=true;
  asks.forEach((c,i)=>{const p=pick[i];if(p===undefined)return;if(typeof p==="string")s.coach[c.id]=p;else{s.coach[c.id]="unsure";s.parent[c.id]=p.a}});
  set(s);runs++;
  for(const c of CLIPS){const p=place(c),human=typeof s.coach[c.id]==="string"&&s.coach[c.id]!=="unsure"||Object.values(s.parent[c.id]||{}).includes("yes");
    assert(["reel","wait","support"].includes(p.to));
    if(c.id===pulled)assert.equal(p.to,"support","a reported clip leaves the reel");
    if(match(c).ask&&!human)assert.notEqual(p.to,"reel","an unsure clip never enters a reel without a person");
    if(p.to==="reel"&&p.kid.id!==c.real){assert(human,"the app alone is never wrong here");wrong++;s.pulled[c.id]=true;assert.equal(place(c).to,"support");caught++;delete s.pulled[c.id]}}
  const seen=TEAM.flatMap(k=>reelFor(k).list.map(c=>c.id));assert.equal(new Set(seen).size,seen.length,"a clip is in one reel at most");
  for(const k of TEAM)assert(reelFor(k).list.length>0,`${k.name} gets something`);
  for(let i=0;i<4;i++){s.screen=i;render();assert(!/undefined|NaN|\[object/.test(els.main.innerHTML),"screen "+i+" has a broken value")}
}
console.log(`${runs} answer combinations: no crash, no clip in two reels, no family without a reel`);
console.log(`${wrong} wrong picks by a person, ${caught} removed by "Not my child"`);
// Random teams: hide, repeat or swap a digit and see whether the app alone ever names the wrong child.
let bad=0,held=0,n=0,gap=0,g=0;const rnd=m=>Math.floor(Math.random()*m),keep=TEAM.map(k=>k.num);
for(let i=0;i<40000;i++){const nums=new Set;while(nums.size<6)nums.add(String(1+rnd(99)));[...nums].forEach((x,j)=>TEAM[j].num=x);
  const k=TEAM[rnd(6)],t=k.num,mis=t.length===2?[t[0],t[1],t[1]+t[0]]:[t+t,"1"+t],read=mis[rnd(mis.length)];
  if(read!==t&&read[0]!=="0"){n++;const m=match({read,clear:[]});if(m.kid&&m.kid!==k)bad++;if(m.ask)held++}
  const d=rnd(t.length),o=t.slice(0,d)+(1+rnd(9))+t.slice(d+1);if(o!==t){g++;const m=match({read:o,clear:[]});if(m.kid&&m.kid!==k)gap++}}
keep.forEach((x,j)=>TEAM[j].num=x);assert.equal(bad,0);
console.log(`${n} hidden, repeated or swapped digits on random teams: ${bad} wrong names, ${held} held for a check`);
console.log(`Known gap: ${g} digits misread as a different digit (3 as 8): ${gap} (${(100*gap/g).toFixed(1)}%) land on another player`);
