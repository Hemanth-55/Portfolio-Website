// Every line Tamil can say from fixed text must map to a playable clip in Hemi's voice.
const fs=require('fs'),cp=require('child_process'),R='/home/claude/portfolio-website';
const C=JSON.parse(fs.readFileSync(R+'/hq/voice/clips.json'));
const KB=JSON.parse(fs.readFileSync(R+'/hq/data/tamil-knowledge.json')).entries;
function clipFor(t){if(C[t])return C[t];let b=null;for(const k in C)if(k.length>20&&t.startsWith(k)&&(!b||k.length>b.length))b=k;return b?C[b]:null}
const bad=[];const dur=id=>{try{return parseFloat(cp.execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 ${R}/hq/voice/${id}.mp3`).toString())}catch{return 0}};
const check=(label,t)=>{const id=clipFor(t);if(!id)bad.push(label+': no clip');else if(!(dur(id)>0.5))bad.push(label+': clip '+id+' broken')};
KB.forEach(e=>check('kb '+e.id,e.a));
const html=fs.readFileSync(R+'/hq/index.html','utf8'),blk=html.slice(html.indexOf('const STEPS = ['),html.indexOf('let tour = null;'));
const caps=[...blk.matchAll(/(?:txt: |zoneStep\('[a-z]+', '[^']+', |floorStep\('[^']+', '[^']+', )(['"])(.+?)\1/g)].map(m=>m[2]);
caps.forEach(t=>check('tour '+t.slice(0,30),t));
const STORY=[...html.matchAll(/'(story-\d\d)'/g)].map(m=>m[1]);STORY.forEach(id=>{if(!(dur(id)>0.5))bad.push('story '+id)});
const host=fs.readFileSync(R+'/hq/tamil-host.js','utf8');
["My line dropped for a second. Ask me again?"].concat([...host.matchAll(/'(Vanakkam!(?:[^'\\]|\\.)*)'/g)].map(m=>m[1].replace(/\\'/g,"'"))).forEach(t=>check('host '+t.slice(0,30),t));
{const w=host.match(/const WELCOME = '((?:[^'\\]|\\.)*)'/);if(w)check('host welcome note',w[1].replace(/\\'/g,"'"));else bad.push('host: welcome note missing')}
const api=fs.readFileSync(R+'/api/tamil.js','utf8');
[...api.matchAll(/say: "([^"]+)"/g)].map(m=>m[1]).concat(["Here's the latest on Tamil Nadu. X reports: y.","Here's the latest on Tamil Nadu politics. X","Here's the latest on Chennai. X","Here's the latest on Tamils around the world. X","Here's what Wikipedia says. X"]).forEach(t=>check('api '+t.slice(0,30),t));
const app=fs.readFileSync(R+'/tamil/js/app.js','utf8');
[...app.matchAll(/mouth\.say\((['"])(.+?)\1\)/g)].map(m=>m[2]).forEach(t=>check('private '+t.slice(0,30),t));
console.log('kb',KB.length,'tour',caps.length,'story',STORY.length);console.log(bad.length?bad.join('\n'):'ALL LINES HAVE HEMI\'S VOICE');
