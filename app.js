"use strict";
/* ---------- Sample data ---------- */
const TEAM=[
 {id:"maya",name:"Maya",num:"14",hair:"#C2491D",style:"pony",skin:"#F2C9A8",boots:"#FFFFFF",cue:"Red ponytail, white boots"},
 {id:"ella",name:"Ella",num:"4",hair:"#1D1715",style:"short",skin:"#8E5B3C",boots:"#FF8A1F",cue:"Short black hair, orange boots"},
 {id:"zoe",name:"Zoe",num:"7",hair:"#E5BC5E",style:"braids",skin:"#F4D2B5",boots:"#35C4F0",cue:"Two blonde braids, blue boots"},
 {id:"priya",name:"Priya",num:"10",hair:"#231815",style:"bun",skin:"#B87F56",boots:"#F7E03C",cue:"Black hair in a bun, yellow boots"},
 {id:"nora",name:"Nora",num:"12",hair:"#7B4A26",style:"pony",skin:"#EDC3A1",boots:"#FF5FA2",cue:"Brown ponytail, pink boots"},
 {id:"ava",name:"Ava",num:"21",hair:"#E5BC5E",style:"short",skin:"#F2C9A8",boots:"#7CE38B",cue:"Short blonde hair, green boots"}];
/* read  = what the app read off the shirt.
   clear = what it read in nearby moments where the whole number was visible.
   real  = who is really in the drawing. The matching rules never use it. */
const CLIPS=[
 {id:"c1",what:"Goal",at:"12:40",read:"7",clear:["7"],real:"zoe"},
 {id:"c2",what:"Goal",at:"18:05",read:"4",clear:[],real:"maya",cover:"player",why:"Another player is hiding part of the shirt. A digit may be missing."},
 {id:"c3",what:"Save",at:"23:31",read:"10",clear:["10"],real:"priya"},
 {id:"c4",what:"Header",at:"31:12",read:"14",clear:[],real:"ella",cover:"post",why:"The goalpost is right beside the number. It may have been read as a 1."},
 {id:"c5",what:"Big run",at:"44:50",read:"12",clear:["21","21"],real:"ava",cover:"blur"},
 {id:"c6",what:"Assist",at:"52:09",read:"7",clear:["7"],real:"zoe"}];
// Everyday play, one per child. Used only when a child has no settled highlight, so no family gets nothing.
const MOMENTS=[["maya","On the ball","08:15"],["ella","Good tackle","27:40"],["zoe","Quick pass","15:22"],["priya","Goal kick","40:03"],["nora","On the ball","36:20"],["ava","Throw-in","21:47"]]
 .map(([id,what,at])=>{const n=TEAM.find(k=>k.id===id).num;return{id:"m-"+id,what,at,read:n,clear:[n],real:id}});

/* ---------- Matching rules ---------- */
const kid=id=>TEAM.find(k=>k.id===id), clip=id=>[...CLIPS,...MOMENTS].find(c=>c.id===id);
// Easy to mix up: digits swapped (12, 21), or one digit missing or repeated (14, 4 and 1, 11).
function alike(a,b){
  if(a===b)return false;
  if(a.length===2&&b.length===2)return a[0]===b[1]&&a[1]===b[0];
  const [l,s]=a.length>b.length?[a,b]:[b,a];
  return l.length===2&&s.length===1&&l.includes(s);
}
function match(c){
  const exact=TEAM.filter(k=>k.num===c.read), near=TEAM.filter(k=>alike(k.num,c.read));
  if(exact.length===1&&!near.length)return{kid:exact[0],how:"sure"};
  // Before asking anyone, look a few seconds either side for a clear view.
  const seen=[...new Set(c.clear)], hit=seen.length===1&&TEAM.filter(k=>k.num===seen[0]);
  if(hit&&hit.length===1)return{kid:hit[0],how:"second"};
  return{ask:[...exact,...near]};
}
function place(c){
  if(S.pulled[c.id])return{to:"support",why:"A parent said this is not their child."};
  const m=match(c); if(m.kid)return{to:"reel",...m};
  const h=S.coach[c.id];
  if(h&&h!=="unsure")return{to:"reel",kid:kid(h),how:"coach"};
  if(!m.ask.length)return{to:"support",why:"The number is not on the roster."};
  const a=S.parent[c.id]||{}, yes=m.ask.find(k=>a[k.id]==="yes");
  if(yes)return{to:"reel",kid:yes,how:"parent"};
  // Every possible parent is asked at once. The first yes settles it.
  const next=m.ask.find(k=>!a[k.id]);
  return next?{to:"wait",next,ask:m.ask}:{to:"support",why:"No parent could confirm it."};
}
const inReel=(list,k)=>list.filter(c=>{const p=place(c);return p.to==="reel"&&p.kid.id===k.id});
// What one family gets: highlights if there are any, otherwise moments from the game.
const reelFor=k=>{const h=inReel(CLIPS,k);return h.length?{list:h,kind:"highlights"}:{list:inReel(MOMENTS,k),kind:"moments"}};
const checks=()=>CLIPS.filter(c=>match(c).ask), openCoach=()=>checks().filter(c=>!S.coach[c.id]);
const forParent=()=>checks().filter(c=>S.coach[c.id]==="unsure");

/* ---------- Drawing ---------- */
const F='font-family="Barlow Condensed,Impact,sans-serif" font-weight="800" text-anchor="middle"';
function body(k,shirt,shorts,num){
  const hair={pony:`<path d="M-9-194Q0-204 9-194Q15-170 5-149Q0-144-5-149Q-15-170-9-194Z" fill="${k.hair}" stroke="#000" stroke-opacity=".14"/><rect x="-7" y="-192" width="14" height="5" rx="2.5" fill="#fff"/>`,
    short:`<path d="M-17-184Q0-160 17-184Z" fill="${k.hair}"/>`,
    braids:`<path d="M-15-188Q-26-168-19-146M15-188Q26-168 19-146" stroke="${k.hair}" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="-19" cy="-145" r="4" fill="#fff"/><circle cx="19" cy="-145" r="4" fill="#fff"/>`,
    bun:`<circle cy="-216" r="11" fill="${k.hair}"/><rect x="-8" y="-209" width="16" height="4" rx="2" fill="#fff"/>`}[k.style]||"";
  return `<ellipse cy="1" rx="46" ry="7" fill="#000" opacity=".2"/>
  <rect x="-25" y="-68" width="18" height="32" rx="8" fill="${k.skin}"/><rect x="7" y="-68" width="18" height="32" rx="8" fill="${k.skin}"/>
  <rect x="-24" y="-42" width="16" height="37" rx="6" fill="${shorts}"/><rect x="8" y="-42" width="16" height="37" rx="6" fill="${shorts}"/>
  <path d="M-29-4Q-29-13-16-13T-5-4Q-5 1-17 1T-29-4ZM5-4Q5-13 18-13T29-4Q29 1 17 1T5-4Z" fill="${k.boots}"/>
  <path d="M-33-98H33L36-60Q21-54 4-59L0-76-4-59Q-21-54-36-60Z" fill="${shorts}"/>
  <path d="M-38-148Q-60-124-51-99M38-148Q60-126 50-102" stroke="${k.skin}" stroke-width="13" stroke-linecap="round" fill="none"/>
  <path d="M-32-153L-47-131M32-153L47-131" stroke="${shirt}" stroke-width="23" stroke-linecap="round"/>
  <rect x="-8" y="-178" width="16" height="20" rx="6" fill="${k.skin}"/>
  <path d="M-34-165Q0-151 34-165Q43-161 42-146L38-91Q0-83-38-91L-42-146Q-43-161-34-165Z" fill="${shirt}"/>
  <path d="M18-160Q30-162 34-165 43-161 42-146L38-91Q28-88 18-87Q26-125 18-160Z" fill="#000" opacity=".12"/>
  <circle cx="-20" cy="-189" r="4.5" fill="${k.skin}"/><circle cx="20" cy="-189" r="4.5" fill="${k.skin}"/><circle cy="-192" r="20.5" fill="${k.hair}"/>${hair}${num}`;
}
function digits(k,fx){
  const t=[...k.num], xs=t.length===2?[-12,12]:[0], g=t.map((d,i)=>`<text x="${xs[i]}" y="-102" ${F} font-size="50" fill="#fff">${d}</text>`).join("");
  return fx==="blur"?`<g filter="url(#mb)">${g}</g>`:g;
}
const red="#D9203C", navy="#13233F", rival={hair:"#4B3425",style:"short",skin:"#C08B63",boots:"#222"};
const scene=`<g class="pan"><rect x="-20" width="560" height="300" fill="#1B7A4B"/><path d="M-20 92L70 92-30 300H-160ZM160 92H250L230 300H100ZM340 92H430L490 300H360Z" fill="#218955"/>
 <rect x="-20" width="560" height="60" fill="#BFE0F2"/><path d="M-20 62V40Q20 14 60 36 90 10 130 34 170 12 210 36 250 14 290 34 330 8 370 34 410 14 450 36 490 14 540 40V62Z" fill="#2C6A4F"/>
 <rect x="-20" y="58" width="560" height="34" fill="#DDE5EC"/><path d="M-20 75H540" stroke="#1F4FE0" stroke-width="13" stroke-dasharray="74 26" opacity=".75"/><path d="M-20 262H540" stroke="#fff" stroke-width="4" opacity=".7"/></g>`;
const defs='<defs><filter id="mb" x="-40%" width="180%"><feGaussianBlur stdDeviation="5 .8"/></filter></defs>';
function draw(c){
  const k=kid(c.real);
  const front=c.cover==="player"?`<g transform="translate(196 290) scale(1.12)"><g class="opp">${body(rival,"#C6CED9","#2B3442","")}</g></g>`
    :c.cover==="post"?`<rect x="211" y="-4" width="12" height="296" rx="3" fill="#fff"/><rect x="-10" y="-4" width="233" height="13" fill="#fff"/><path d="M0 9V285M36 9V285M72 9V285M108 9V285M144 9V285M180 9V285M0 45H211M0 85H211M0 125H211M0 165H211M0 205H211M0 245H211" stroke="#fff" opacity=".35"/>`:"";
  return `<svg viewBox="0 0 480 290" role="img" aria-label="Drawn clip of a player: ${k.cue}">${defs}${scene}<g transform="translate(245 278) scale(1.14)"><g class="run">${body(k,red,navy,digits(k,c.cover))}</g></g>${front}<circle cx="345" cy="262" r="13" fill="#fff" stroke="#13233F" stroke-width="3"/><path d="M345 254l7 5-3 8h-8l-3-8z" fill="#13233F"/></svg>`;
}
const clipBox=c=>`<div class="clip">${draw(c)}<span class="lab">${c.what}, ${c.at}</span></div>`;
const photo=k=>`<svg viewBox="0 0 170 132" role="img" aria-label="${k.name}: ${k.cue}"><rect width="170" height="132" fill="#1B7A4B"/><path d="M0 0H42L22 132H0ZM86 0H128L138 132H86Z" fill="#218955"/><g transform="translate(85 129) scale(.56)">${body(k,red,navy,digits(k))}</g></svg>`;
const shirt=(n,col=red)=>`<svg class="shirt" viewBox="0 0 60 56" aria-hidden="true"><path d="M18 4Q30 11 42 4L57 14 50 27 44 24V53H16V24L10 27 3 14Z" fill="${col}"/><text x="30" y="43" ${F} font-size="27" fill="#fff">${n}</text></svg>`;
const tip=(t,cls="")=>`<button class="tip ${cls}" aria-label="${t}">?<span>${t}</span></button>`;

/* ---------- Screens ---------- */
let S,timer;
const fresh=()=>({screen:0,coach:{},parent:{},pulled:{},view:{},play:{},saved:null,hit:null});
function intro(){
  const k=kid("maya");
  return `<section class="intro in"><div><h1>Every kid should see their own goal.</h1>
  <p class="lead">This is Maya, number 14. When another player hides the 1, the app reads 4, and Maya's goal lands in Ella's reel. This check stops that before any family sees it.</p>
  <ol class="how"><li><i>1</i><span><b>The coach checks</b> only the clips the app is unsure about.</span></li><li><i>2</i><span><b>Parents are asked</b> only if the coach can't tell. The first yes settles it.</span></li><li><i>3</i><span><b>Reels never wait.</b> They go out with only the clips we are sure of.</span></li></ol>
  <button class="btn big" data-go="1">Start as the coach</button></div>
  <div class="clip story"><svg viewBox="0 0 480 360" role="img" aria-label="A player walks in front of Maya and hides the 1 on her shirt">${defs}<g transform="scale(1 1.24)">${scene}</g><g transform="translate(250 346) scale(1.4)"><g class="run">${body(k,red,navy,digits(k))}</g></g><g transform="translate(190 360) scale(1.38)"><g class="opp2">${body(rival,"#C6CED9","#2B3442","")}</g></g></svg>
  <div class="says" aria-hidden="true"><div class="a">The app reads<strong>14, Maya</strong></div><div class="b">The app reads<strong>4, Ella</strong></div></div></div></section>`;
}
function roster(cur){
  const ask=cur?match(cur).ask:[];
  return `<aside class="card"><h2>Your team${tip("Green means every clip we have for this player is settled. Orange means a clip might be theirs and needs a check. Game moments means no highlight was found, so we send everyday play instead.","r d")}</h2><div style="margin-top:8px">${TEAM.map(k=>{
    const mine=inReel(CLIPS,k), q=openCoach().some(c=>match(c).ask.includes(k)), i=ask.indexOf(k), mix=TEAM.filter(o=>alike(o.num,k.num)).map(o=>o.num);
    return `<div class="row ${i===0?"g":i>0?"o":""} ${S.hit===k.id?"hit":""}">${shirt(k.num)}<div class="nm">${k.name}<small>${mix.length?`Looks like ${mix.join(", ")}`:"No lookalike number"}</small></div>${q?`<span class="st no">Check</span>`:mine.length?`<span class="st ok">${mine.length} sure</span>`:`<span class="st nil">Game moments</span>`}</div>`}).join("")}</div></aside>`;
}
function coach(){
  const all=checks(), open=openCoach(), c=open[0], n=CLIPS.length-all.length;
  if(S.saved||!c){
    const s=S.saved, para=forParent().length;
    const wrap=(h,b)=>`<div class="head"><div><span class="role">You are the coach</span><h1>${h}</h1></div></div><div class="coach"><section class="card in">${b}</section>${roster()}</div>`;
    if(c)return wrap("Saved",`<div class="saved">${s!=="unsure"?`${shirt(kid(s).num,"#0B7A4B")}<h1>Goes in ${kid(s).name}'s reel</h1>`:`<h1>No problem, we'll ask the parents</h1>`}<button class="quiet" data-undo="${all.filter(x=>S.coach[x.id]).pop().id}">Undo</button></div>`);
    const picks=all.map(x=>S.coach[x.id]), twice=picks.find((p,i)=>p!=="unsure"&&picks.indexOf(p)!==i);
    return wrap("One last look before anything is sent",`${twice?`<div class="sum bad" role="status">You picked ${kid(twice).name} for ${picks.filter(p=>p===twice).length} clips. That can be right, one player can have two highlights. Please compare them once more.</div>`:""}
    ${all.map(x=>{const h=S.coach[x.id];return `<div class="rev">${clipBox(x)}<div><h2>${h==="unsure"?"You couldn't tell":`${kid(h).num}, ${kid(h).name}`}</h2><p class="soft">${h==="unsure"?"We'll ask the parents":kid(h).cue}</p></div><button class="btn line" data-undo="${x.id}">Change</button></div>`}).join("")}
    <div class="endrow"><p class="soft">${para?`Next, we ask the parents about ${para} clip${para>1?"s":""}.`:"No parent needs to be asked."}</p><button class="btn big" data-go="${para?2:3}">${para?"Ask the parents":"Send the reels"}</button></div>`);
  }
  const [g,...o]=match(c).ask, card=(k,cls,l)=>`<div class="cand ${cls}"><span class="lbl">${l}</span><div class="pic">${photo(k)}</div><div class="who"><b>${k.num}</b>${k.name}</div><div class="cues">${k.cue}</div><button class="btn ${cls}" data-pick="${k.id}" data-c="${c.id}">It's ${k.name}</button></div>`;
  return `<div class="head"><div><span class="role">You are the coach</span><h1>We're sure about ${n} clips. Help us with ${open.length}.</h1></div><span class="count">Clip ${all.indexOf(c)+1} of ${all.length} to check</span></div>
  <div class="coach"><section class="card in"><div class="ask"><div>${clipBox(c)}
   <p class="think">We think this is <em>${g.num}, ${g.name}</em>.<br>It could be <u>${o.map(k=>`${k.num}, ${k.name}`).join(" or ")}</u>.</p><p class="why">${c.why||"These two numbers are easy to mix up."}${tip("The app already looked a few seconds before and after this moment, and never saw the whole number.")}</p></div>
   <div><div class="q"><h2>Who is in the clip?${tip("These are clear pictures from the same game. Compare the hair and boots. The app does not scan faces.")}</h2></div>
   <div class="pair">${card(g,"guess","Our best guess")}${o.map(k=>card(k,"other","Could also be")).join("")}</div>
   <div class="unsure"><button class="quiet" data-pick="unsure" data-c="${c.id}">I can't tell</button>${tip("We will ask the parents instead. The clip stays out of every reel until then.")}</div></div></div></section>${roster(c)}</div>`;
}
function parent(){
  const list=forParent();
  if(!list.length){
    const un=openCoach().length;
    return `<section class="card saved in" style="margin-top:20px"><h1>${un?"The coach has not finished yet":"No parent was needed"}</h1><p class="soft" style="max-width:48ch">${un?"Parents are only asked about clips the coach can't settle.":"The coach settled every clip, so families just get their reel. That is what should happen most weeks."}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:12px">${un?`<button class="btn big" data-go="1">Back to the coach</button>`:`<button class="btn big" data-go="3">Send the reels</button><button class="btn big line" data-demo="1">Show me when the coach can't tell</button>`}</div></section>`;
  }
  const c=list.find(x=>place(x).to==="wait")||list[list.length-1], p=place(c), ask=match(c).ask, a=S.parent[c.id]||{};
  const more=list.some(x=>x!==c&&place(x).to==="wait"), done=p.to!=="wait";
  const cur=kid(S.view[c.id])||p.next||p.kid||ask[0], won=p.to==="reel"&&p.kid;
  const state=k=>a[k.id]==="yes"?"Said yes. The clip goes in her reel.":a[k.id]==="no"?`Said this is not ${k.name}.`:a[k.id]==="none"?"Did not answer.":won?"Question removed. Nothing to do.":"Asked. No answer yet.";
  const next=`<button class="btn" data-go="${more?2:3}">${more?"Next clip":"Send the reels"}</button>`;
  const say=(h,s)=>`<h2>${h}</h2><p class="soft" style="margin-bottom:auto">${s}</p>`;
  const screen=won===cur?say("Thank you",`This clip is now in ${cur.name}'s reel.`)+next
    :won?say("Nothing to do",a[cur.id]?`Thanks for answering. ${cur.name}'s reel is on its way.`:`The question is gone. ${cur.name}'s reel is on its way as normal.`)+next
    :done?say("Thank you","We'll keep this clip out of every reel while our team looks.")+next
    :a[cur.id]?say("Thank you",`This clip won't be in ${cur.name}'s reel.`)
    :say(`Is this ${cur.name}?`,"One quick check before this clip goes in her reel.")+`<button class="btn guess" data-ans="yes" data-k="${cur.id}" data-c="${c.id}">Yes, that's ${cur.name}</button><button class="btn line" data-ans="no" data-k="${cur.id}" data-c="${c.id}">Not ${cur.name}</button>`;
  const quietDone=won&&won!==cur&&!a[cur.id];
  return `<div class="head"><div><span class="role">You are holding ${cur.name}'s parent's phone</span><h1>${won?"First yes settles it. Nobody else has to answer.":done?"Support takes it from here.":"The coach couldn't tell, so we ask both parents."}</h1></div></div>
  <div class="parent in"><div><h2>Both got the question${tip("They are asked at the same time, so the clip is settled quickly. The first yes closes the question for everyone else.")}</h2><p class="soft">Pick whose phone to look at.</p><div class="chain">${ask.map(k=>`<button class="link ${k===cur?"now":""}" data-view="${k.id}" data-c="${c.id}" aria-pressed="${k===cur}">${shirt(k.num)}<span><b>${k.name}'s parent</b><span class="soft">${state(k)}</span></span></button>`).join("")}</div></div>
  <div class="phone"><div class="screen"><div class="top"><span>6:05 pm</span><span>SidelineReel</span></div>${quietDone?`<div class="none" style="background:#DDF5E9">${shirt(cur.num)}</div>`:clipBox(c)}<div class="body">${screen}</div></div></div>
  <div>${!done&&!a[cur.id]?`<h2>Demo hint</h2><div class="hint"><div class="pic">${photo(cur)}</div><p>A parent knows their child at a glance. You don't, so here is ${cur.name}: <b>${cur.cue.toLowerCase()}</b>.</p></div><button class="quiet" style="margin:10px 0 0 -12px" data-ans="none" data-k="${cur.id}" data-c="${c.id}">Pretend there is no answer</button>`
   :won?`<h2>What the other family is told</h2><p class="soft" style="margin-top:8px">Nothing about ${won.name}, and nothing about a mix-up. They just get their normal reel. Any parent can still tap "Not my child" on a clip.</p>`
   :done?`<h2>What happens now</h2><p class="soft" style="margin-top:8px">No parent said yes, so the clip stays out of every reel until support has looked.</p>`:`<h2>Still waiting</h2><p class="soft" style="margin-top:8px">The other parent has not answered yet. Pick their phone on the left.</p>`}</div></div>`;
}
function reels(){
  const pl=CLIPS.map(c=>({c,p:place(c)})), out=pl.filter(x=>x.p.to==="reel"), sup=pl.filter(x=>x.p.to!=="reel"), wrong=out.filter(x=>x.p.kid.id!==x.c.real);
  const how={sure:"Clear number",second:"Clear on a second look",coach:"Checked by the coach",parent:"Confirmed by a parent"};
  return `<div class="head"><div><span class="role">What families get</span><h1>${wrong.length?"One slipped through. Here's the safety net.":"Every reel shows the right kid."}</h1></div>
  <div class="sum ${wrong.length?"bad":""}">${wrong.length?`${wrong.length} clip in the wrong reel: ${wrong.map(x=>x.p.kid.name).join(", ")}. Tap "Not my child".`:`${out.length} of ${CLIPS.length} highlights sent, 0 wrong kids`}${tip("Only this demo knows the true answer, because the clips are drawn. In real life, support checks 50 clips a week.","r d")}</div></div>
  <div class="reels"><div class="grid in">${TEAM.map(k=>{const f=reelFor(k), m=f.list.map(c=>({c,p:place(c)})), i=(S.play[k.id]||0)%(m.length||1), x=m[i];
   return `<article class="reel">${x?`<div class="clip">${draw(x.c)}<span class="lab">${x.c.what}</span><div class="bars">${m.map((_,j)=>`<i class="${j===i?"on":""}"></i>`).join("")}</div></div>`:`<div class="none">Nothing clear of this child yet. The coach is told today and can add a clip.</div>`}
   <div class="m"><div class="who"><b>${k.num}</b>${k.name}</div>${m.length>1?`<button class="quiet" style="padding:4px 9px;min-height:36px" data-next="${k.id}">Next clip</button>`:""}</div>${x?`<div class="f"><span>${f.kind==="moments"?`Game moment${tip("No settled highlight in this game, so the family gets everyday play instead of nothing.")}`:how[x.p.how]}</span><button data-pull="${x.c.id}">Not my child</button></div>`:""}</article>`}).join("")}</div>
  <aside class="card"><h2>Support team${tip("Support finds the right child and writes down the cause, so the number reading can be improved.","r d")}</h2>${sup.length?`<p class="soft">In nobody's reel for now.</p>${sup.map(({c,p})=>`<div class="sup">${clipBox(c)}<div><b>${c.what}, ${c.at}</b>${p.why||"No answer before the reels went out."}</div></div>`).join("")}`:`<p class="soft" style="margin-top:6px">Nothing to look at. Every clip was settled.</p>`}</aside></div>`;
}

/* ---------- App ---------- */
function render(){
  const done=[0,!openCoach().length,!openCoach().length&&!forParent().some(c=>place(c).to==="wait")];
  document.getElementById("steps").innerHTML=["Coach","Parents","Reels"].map((t,i)=>`<button data-go="${i+1}" class="${S.screen>i+1&&done[i+1]?"done":""}" ${S.screen===i+1?'aria-current="step"':""}><i>${i+1}</i>${t}</button>`).join("");
  document.getElementById("main").innerHTML=[intro,coach,parent,reels][S.screen]();
}
function toast(t){const e=document.getElementById("toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),2600)}
document.addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b)return; const d=b.dataset;
  if(b.id==="reset"){clearTimeout(timer);S=fresh()}
  else if(d.go){clearTimeout(timer);S.saved=S.hit=null;S.screen=+d.go;scrollTo(0,0)}
  else if(d.pick){S.coach[d.c]=d.pick;delete S.parent[d.c];delete S.view[d.c];S.saved=d.pick;S.hit=d.pick;clearTimeout(timer);
    if(openCoach().length)timer=setTimeout(()=>{S.saved=S.hit=null;render()},1600)}
  else if(d.undo){clearTimeout(timer);delete S.coach[d.undo];delete S.parent[d.undo];delete S.view[d.undo];S.saved=S.hit=null;S.screen=1}
  else if(d.view)S.view[d.c]=d.view;
  else if(d.ans){(S.parent[d.c]??={})[d.k]=d.ans;S.view[d.c]=d.ans==="yes"?d.k:null}
  else if(d.demo){S.coach.c4="unsure";delete S.parent.c4;delete S.view.c4}
  else if(d.pull){S.pulled[d.pull]=true;toast("Removed from the reel. Support will find the right child.")}
  else if(d.next)S.play[d.next]=(S.play[d.next]||0)+1;
  else return;
  render();
});
S=fresh();render();
