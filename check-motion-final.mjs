import {chromium} from '/Users/polzovatel/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';import {fileURLToPath} from 'node:url';import path from 'node:path';
const dir=path.dirname(fileURLToPath(import.meta.url));
const b=await chromium.launch({headless:true,channel:'chrome'});
const p=await b.newPage();const results=[],errors=[];
p.on('pageerror',e=>errors.push(e.message));
for(const [w,h] of [[1536,1024],[390,844]]){
 await p.setViewportSize({width:w,height:h});
 await p.goto('http://127.0.0.1:3027/?theme=evening');await p.evaluate(()=>document.fonts.ready);
 for(const y of [0,w<760?95:300,0]){
  await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(700);
  results.push({w,y,...await p.evaluate(()=>({desktopY:document.querySelector('.desktop-art .kitchen-word').getAttribute('y'),mobileY:document.querySelector('.mobile-word').getAttribute('y'),overflow:document.documentElement.scrollWidth>innerWidth}))});
  if(y!==0)await p.screenshot({path:path.join(dir,'qa',`motion-final-${w}.png`)});
 }
 await p.locator('.hero-stage').screenshot({path:path.join(dir,'qa',`hero-${w}-evening-final.png`)});
 await p.goto('http://127.0.0.1:3027/?theme=day');await p.evaluate(()=>document.fonts.ready);
 await p.locator('.hero-stage').screenshot({path:path.join(dir,'qa',`hero-${w}-day-final.png`)});
 await p.locator('#team').evaluate(e=>scrollTo({top:e.offsetTop+100,behavior:'instant'}));await p.waitForTimeout(200);
 const readName=()=>p.locator('.founder-name').evaluate(e=>({transform:getComputedStyle(e).transform,playState:getComputedStyle(e).animationPlayState,text:e.textContent,scrollY}));
 const before=await readName();await p.waitForTimeout(1400);const after=await readName();results.push({w,founderBefore:before,founderAfter:after,movesWithoutScroll:before.transform!==after.transform&&before.scrollY===after.scrollY});
 await p.screenshot({path:path.join(dir,'qa',`founder-${w}-final.png`)});
}
await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(200);
results.push({reduced:await p.evaluate(()=>({mobileY:document.querySelector('.mobile-word').getAttribute('y'),founderAnimation:getComputedStyle(document.querySelector('.founder-name')).animationName}))});
await fs.writeFile(path.join(dir,'qa','motion-final.json'),JSON.stringify({errors,results},null,2));console.log(JSON.stringify({errors,results},null,2));await b.close();
