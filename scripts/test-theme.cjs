const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const code=fs.readFileSync('public/theme.js','utf8');
function setup(theme, dark, blocked=false, style=null) {
 const saved={'zhpath-theme':theme,'zhpath-style':style};
 const events={},mediaEvents={}; const root={dataset:{},style:{}};
 const media={matches:dark,addEventListener:(n,f)=>mediaEvents[n]=f};
 const storage={getItem:k=>{if(blocked)throw Error();return saved[k]??null;},setItem:(k,v)=>{if(blocked)throw Error();saved[k]=v;}};
 const win={matchMedia:()=>media,addEventListener:(n,f)=>events[n]=f,dispatchEvent:e=>events[e.type]?.(e)};
 vm.runInNewContext(code,{window:win,document:{documentElement:root},localStorage:storage,Event:class{constructor(type){this.type=type;}}});
 return {root,events,media,mediaEvents,stored:(k='zhpath-theme')=>saved[k]};
}
let s=setup(null,true);assert.equal(s.root.dataset.theme,'dark');
s.events['zhpath-theme-change']({detail:'light'});assert.equal(s.root.dataset.theme,'light');assert.equal(s.stored(),'light');
s.media.matches=false;s.mediaEvents.change();assert.equal(s.root.dataset.theme,'light');
s.events['zhpath-theme-change']({detail:'system'});assert.equal(s.root.dataset.theme,'light');s.media.matches=true;s.mediaEvents.change();assert.equal(s.root.dataset.theme,'dark');
s.events.storage({key:'zhpath-theme',newValue:'light'});assert.equal(s.root.dataset.theme,'light');
s.events.storage({key:null,newValue:null});assert.equal(s.root.dataset.theme,'dark');
s.events['zhpath-theme-change']({detail:'invalid'});assert.equal(s.root.dataset.themePreference,'system');
assert.equal(setup('light',true).root.dataset.theme,'light');assert.equal(setup('dark',false).root.dataset.theme,'dark');
s=setup(null,false,true);s.events['zhpath-theme-change']({detail:'dark'});assert.equal(s.root.dataset.theme,'dark');

// Style is a separate choice and never changes the brightness.
s=setup('dark',false);assert.equal(s.root.dataset.style,'jade');
s.events['zhpath-style-change']({detail:'ink'});assert.equal(s.root.dataset.style,'ink');assert.equal(s.root.dataset.theme,'dark');
assert.equal(s.stored('zhpath-style'),'ink');assert.equal(s.stored(),'dark');
s.events['zhpath-style-change']({detail:'invalid'});assert.equal(s.root.dataset.style,'ink');
s.events.storage({key:'zhpath-style',newValue:'sakura'});assert.equal(s.root.dataset.style,'sakura');assert.equal(s.root.dataset.theme,'dark');
s.events.storage({key:null,newValue:null});assert.equal(s.root.dataset.style,'jade');assert.equal(s.root.dataset.themePreference,'system');
assert.equal(setup(null,false,false,'indigo').root.dataset.style,'indigo');assert.equal(setup(null,false,false,'old').root.dataset.style,'jade');

// Every style in the picker has a full light and dark palette with readable text.
const css=fs.readFileSync('src/themes.css','utf8');
const ids=[...fs.readFileSync('src/app/appearance.ts','utf8').split('export const themes')[0].matchAll(/id: '(\w+)'/g)].map(m=>m[1]);
assert.deepEqual(ids,code.match(/'zhpath-style-change', values: \[(.*?)\]/)[1].match(/\w+/g),'theme.js and appearance.ts list different styles');
function palette(selector){const start=css.indexOf(`\n${selector} {`);assert.ok(start>=0,`no block ${selector}`);
 return Object.fromEntries([...css.slice(start,css.indexOf('\n}',start)).matchAll(/--color-([\w-]+): #(\w{6});/g)].map(m=>[m[1],m[2]]));}
function luminance(hex){const v=hex.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;}
function contrast(x,y){const a=luminance(x),b=luminance(y);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05);}
const pairs=[['foreground','background'],['foreground','card'],['foreground','secondary'],['foreground','muted'],['dark-green','card'],['dark-green','background'],['dark-green','secondary'],
 ['muted-foreground','background'],['muted-foreground','card'],['muted-foreground','secondary'],['primary','card'],['primary','background'],['primary','secondary'],
 ['primary-foreground','primary'],['primary-accent','primary'],['accent-foreground','accent'],['danger','danger-soft'],['danger','card']];
const reference=Object.keys(palette('[data-style="jade"]')).sort();
for(const id of ids){
 const light=palette(`[data-style="${id}"]`),dark={...light,...palette(`[data-style="${id}"][data-theme="dark"]`)};
 assert.deepEqual(Object.keys(light).sort(),reference,`${id}: incomplete palette`);
 for(const [mode,colors] of [['light',light],['dark',dark]]){
  let worst=[99];
  for(const [fg,bg] of pairs){const ratio=contrast(colors[fg],colors[bg]);assert.ok(ratio>=4.5,`${id} ${mode}: ${fg} on ${bg} is ${ratio.toFixed(2)}`);if(ratio<worst[0])worst=[ratio,fg,bg];}
  console.log(`${id} ${mode}: lowest ${worst[0].toFixed(2)} (${worst[1]} on ${worst[2]})`);
 }
}
console.log(`PASS theme: initial/reload, explicit/system, device changes, cross-tab, invalid/storage denied; ${ids.length} styles x 2 modes x ${pairs.length} text pairs >=4.5`);
