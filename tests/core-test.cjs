/*
 * Dependency-free test of vault math, cryptography and render generation.
 * This intentionally mocks the DOM; it is not an end-to-end browser test.
 * Run from anywhere with Node.js 20+: node tests/core-test.cjs
 */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const elements=new Map(),storage=new Map();
const element=id=>{
 if(!elements.has(id))elements.set(id,{innerHTML:"",textContent:"",hidden:false,className:"",style:{},classList:{add(){},remove(){}},addEventListener(){},querySelector(){return null}});
 return elements.get(id);
};
const context=vm.createContext({
 crypto:webcrypto,TextEncoder,TextDecoder,Intl,Date,JSON,console,Uint8Array,Math,URL,Blob,btoa,atob,
 setTimeout:()=>0,clearTimeout:()=>{},
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 document:{getElementById:element,addEventListener(){}},
 window:{addEventListener(){},scrollTo(){}},
 location:{protocol:"file:",hostname:""},
 navigator:{},
 FormData:class{}
});
const source=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const code=source.slice(0,source.lastIndexOf('showAuth();'));
vm.runInContext(code,context);
const run=(s)=>vm.runInContext(s,context);
(async()=>{
 assert.equal(run("esc('<img onerror=alert(1)>')"),"&lt;img onerror=alert(1)&gt;");
 await run(`(async()=>{
  vault=dataShape();vault.profile.name="Testperson";vault.profile.occupation="Dachdecker";
  vault.tasks=[{id:"task1",title:"Material",description:"Plan",due:today(),category:"Arbeit",priority:"hoch",done:false}];
  vault.skills=[{id:"skill1",name:"Dachabdichtung",description:"Privat",category:"Handwerk",level:"Fachkraft",available:true},{id:"skill2",name:"Privates Können",description:"",category:"Sonstiges",level:"Erfahren",available:false}];
  vault.goals=[{id:"goal1",title:"Meister",description:"",category:"Beruf",due:"",progress:40}];
  vault.notes=[{id:"note1",title:"Pesto",text:"Nudeln <img>",category:"Rezepte"}];
  vault.finances=[{id:"f1",type:"income",title:"Einnahme",cents:10000,date:today(),category:"Gehalt"},{id:"f2",type:"expense",title:"Ausgabe",cents:2500,date:today(),category:"Sonstiges"}];
  vault.devices=[{id:"device1",name:"Wohnzimmer",category:"Smart Home",description:"Lokales Inventar"}];
  let salt=crypto.getRandomValues(new Uint8Array(16));
  cryptoKey=await makeKey("Test-Password-12345",salt);
  record=await seal(vault,cryptoKey,salt);
  localStorage.setItem(KEY,JSON.stringify(record));
 })()`);
 const raw=run("JSON.stringify(record)");
 assert(!raw.includes('Testperson')&&!raw.includes('Dachabdichtung')&&!raw.includes('Privates Können'));
 assert.equal(run("validateRecord(record).iterations"),600000);
 const opened=await run('openRecord(record,"Test-Password-12345")');
 assert.equal(opened.data.profile.name,'Testperson');
 assert.equal(opened.data.tasks[0].title,'Material');
 await assert.rejects(run('openRecord(record,"falsches-passwort")'));
 await assert.rejects(run(`(()=>{const r={...record};let bytes=unb64(r.ciphertext);bytes[0]^=1;r.ciphertext=b64(bytes);return openRecord(r,"Test-Password-12345")})()`));
 assert.throws(()=>run('validateRecord({...record,iterations:1})'));
 assert.throws(()=>run('validateData({...vault,tasks:[{id:"bad",title:"bad",due:"invalid"}]})'));
 const c=JSON.parse(run("JSON.stringify(buildCard(['name','skills']))"));
 assert.equal(c.name,'Testperson');assert(!('occupation'in c));assert.equal(c.skills.length,1);assert.equal(c.skills[0].name,'Dachabdichtung');assert(!('description'in c.skills[0]));
 assert.equal(run("financeSummary().net"),75);
 run("answer('Was ist heute wichtig?')");assert(run("currentAssistantAnswer").includes('Material'));
 run("answer('Suche Pesto')");assert(run("currentAssistantAnswer").includes('Pesto'));
 run("answer('Welche Fähigkeiten habe ich?')");assert(run("currentAssistantAnswer").includes('Privates Können'));
 // Version 0.2: local linking, prioritization, source evidence and consent.
 run('vault.goals[0].description="Dachabdichtung und Pesto";vault.profile.interests="Basilikum";vault.tasks[0].goalId="goal1"');
 const snapshot=run("JSON.stringify(vault)");
 const links=JSON.parse(run("JSON.stringify(goalConnections(vault.goals[0]))"));
 assert(links.some(x=>x.kind==="task"&&x.reason.includes("Von dir")));
 assert(links.some(x=>x.kind==="skill"&&x.reason.includes("dachabdichtung")));
 assert(links.some(x=>x.kind==="note"&&x.reason.includes("pesto")));
 assert.equal(run("planTasks()[0].task.id"),"task1");
 assert(run("planTasks()[0].reason").includes("heute fällig"));
 assert(run("planTasks()[0].reason").includes("wichtig"));
 assert(run("planTasks()[0].reason").includes("Meister"));
 assert(run('compassAnswer("Suche Basilikum").html').includes("Interessen"));
 assert(run('compassAnswer("Was kann ich kochen?").html').includes("Pesto"));
 assert(run('compassAnswer("Welche Fähigkeiten kann ich anbieten?").html').includes("Dachabdichtung"));
 assert(!run('compassAnswer("Welche Fähigkeiten kann ich anbieten?").html').includes("Privates Können"));
 assert(run('compassAnswer("Ziele verbinden").html').includes("Gemeinsame Begriffe"));
 assert.equal(run("JSON.stringify(vault)"),snapshot,"Analysis must not modify vault");
 run('vault.tasks[0].goalId="";draftGoal("goal1")');
 assert(element("modalBody").innerHTML.includes("Nächster Schritt: Meister"));
 assert.equal(run("vault.tasks.length"),1,"Draft must not create task");
 run('closeModal();vault.tasks[0].goalId="goal1";validateData(vault)');
 assert.throws(()=>run('validateData({...vault,tasks:[{...vault.tasks[0],goalId:42}]})'));
 assert(run('compassAnswer("Suche Pesto").html').includes("&lt;img&gt;"));
 // Version 0.3: session context, calendar language, staged edits and no implicit writes.
 run("resetConversation()");
 const beforeChat=run("JSON.stringify(vault)");
 assert.equal(run('datePhrase("morgen","2026-12-22").value'),"2026-12-23");
 assert.equal(run('datePhrase("übermorgen","2026-12-31").value'),"2027-01-02");
 assert.equal(run('datePhrase("am Freitag","2026-12-22").value'),"2026-12-25");
 assert.equal(run('datePhrase("am 29.02.2027").value'),null);
 assert.equal(run('datePhrase("2028-02-29").value'),"2028-02-29");
 assert.equal(run('datePhrase("in 2 Tagen","2026-12-31").value'),"2027-01-02");
 run('answer("Suche Pesto")');
 assert(run("currentAssistantAnswer").includes("Pesto"));
 run('answer("Zeig mir das erste")');
 assert(run("currentAssistantAnswer").includes("Notiz: Pesto"));
 run('answer("Mach daraus eine Aufgabe")');
 assert.equal(run("chatDraft.kind"),"task");
 assert(run("chatDraft.data.title").includes("Pesto"));
 run('answer("morgen")');assert.equal(run("chatDraft.data.due"),run("datePlus(1)"));
 run('answer("wichtig")');assert.equal(run("chatDraft.data.priority"),"hoch");
 run('answer("ja")');assert.equal(run("JSON.stringify(vault)"),beforeChat);
 run('reviewChatDraft()');assert(element("modalBody").innerHTML.includes("Pesto"));
 assert.equal(run("JSON.stringify(vault)"),beforeChat);
 run('closeModal();discardChatDraft()');assert.equal(run("chatDraft"),null);
 run('answer("Erinnere mich morgen daran, Material zu bestellen")');
 assert.equal(run("chatDraft.data.title"),"Material zu bestellen");
 assert.equal(run("chatDraft.data.due"),run("datePlus(1)"));
 assert.equal(run("JSON.stringify(vault)"),beforeChat);
 run('answer("abbrechen")');assert.equal(run("chatDraft"),null);
 run('answer("Erstelle eine Aufgabe")');assert.equal(run("chatPending"),"title");
 run('answer("BWL lernen")');assert.equal(run("chatPending"),"due");
 run('answer("ohne Termin")');assert.equal(run("chatDraft.data.due"),"");
 run('discardChatDraft();answer("Mein Ziel ist Meister werden")');assert.equal(run("chatDraft.kind"),"goal");
 run('discardChatDraft();answer("Notiere mir: Rezeptidee Nudeln")');assert.equal(run("chatDraft.kind"),"note");assert(run("chatDraft.data.text").includes("Rezeptidee"));
 run('discardChatDraft();answer("Aufgaben heute")');assert.equal(run("chatDraft"),null);assert(run("currentAssistantAnswer").includes("Material"));
 run('answer("Warum?")');assert(run("currentAssistantAnswer").includes("überfällige")||run("currentAssistantAnswer").includes("Überfällige"));
 run('answer("Suche <img onerror=alert(1)>")');assert(!run("chatTranscript()").includes("<img onerror="));
 assert(run("chatTranscript()").includes("&lt;img"));
 assert.equal(run("JSON.stringify(vault)"),beforeChat);
 run('resetConversation()');assert.equal(run("chatHistory.length"),0);assert.equal(run("chatRefs.length"),0);assert.equal(run("chatDraft"),null);
 // Speech commands share navigation and form validation with keyboard input.
 assert.equal(run('voiceRoute("Geh auf Ziele")'),"goals");
 assert.equal(run('voiceRoute("Öffne die Aufgaben.")'),"tasks");
 assert.equal(run('voiceRoute("Lösche alle Aufgaben")'),undefined);
 assert.equal(run('localRecognizer()'),null);
 run('globalThis.webkitSpeechRecognition=class {}');assert.equal(run('localRecognizer()'),null);
 run('globalThis.webkitSpeechRecognition=class {processLocally=false}');assert.equal(run('localRecognizer().processLocally'),true);
 assert.equal(run('spokenNumber("25,50 Euro")'),"25.50");
 run('voiceCommand("Geh auf Ziele")');assert.equal(run("route"),"goals");
 const sections=run("pages.map(p=>p[0])");
 for(const section of sections){run("route="+JSON.stringify(section)+";render()");assert(element('view').innerHTML.length>100,section);}
 run('route="notes";render()');assert(element('view').innerHTML.includes('&lt;img&gt;'));assert(!element('view').innerHTML.includes('Nudeln <img>'));
 const previousIV=run("record.iv");run('vault.profile.name="Neuer Name"');assert.equal(await run('save()'),true);assert.notEqual(run("record.iv"),previousIV);assert(!storage.values().next().value.includes("Neuer Name"));
 const changed=await run('openRecord(record,"Test-Password-12345")');assert.equal(changed.data.profile.name,"Neuer Name");
 // Simulate explicit confirmation through the real entry form handler.
 run('route="assistant";resetConversation();answer("Erinnere mich morgen daran, Test-Entwurf bestätigen");reviewChatDraft()');
 context.FormData=class {constructor(target){this.data=target.formData||{}} [Symbol.iterator](){return Object.entries(this.data)[Symbol.iterator]()}};
 const expectedCount=run("vault.tasks.length");
 await run('(async()=>{const fields={...chatDraft.data};await $("entryForm").onsubmit({preventDefault(){},target:{formData:fields,querySelector(){return {disabled:false}}}})})()');
 assert.equal(run("vault.tasks.length"),expectedCount+1);
 assert.equal(run("chatDraft"),null);
 assert(run("currentAssistantAnswer").includes("lokal gespeichert"));
 const verified=await run('openRecord(record,"Test-Password-12345")');
 assert(verified.data.tasks.some(t=>t.title==="Test-Entwurf bestätigen"));
 run('answer("Suche Pesto")');
 await run('lock()');
 assert.equal(run("vault"),null);assert.equal(run("chatHistory.length"),0);assert.equal(run("chatDraft"),null);
 await run('(async()=>{record=JSON.parse(localStorage.getItem(KEY));const opened=await openRecord(record,"Test-Password-12345");vault=opened.data;cryptoKey=opened.key})()');
 run('localStorage.setItem(KEY,JSON.stringify({...record,ciphertext:"anderes Fenster"}));vault.profile.name="Konflikt"');assert.equal(await run('save()'),false);
 assert.equal(JSON.parse(storage.values().next().value).ciphertext,"anderes Fenster");
 console.log("PASS: verified encryption/decryption, wrong password, tamper rejection, data validation, private sharing selection, finance totals, local search and all 11 render functions, escaped content, fresh IV, persistence, conflicting data preservation, session dialogue, relative dates, task/goal/note drafts, explicit save, lock erasure.");
})().catch(err=>{console.error(err);process.exit(1)});
