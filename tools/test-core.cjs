const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const core=require('../scripts/core.js');
let count=0;
function test(name,fn){fn(); console.log('PASS '+name);count++;}
const text=fs.readFileSync(path.join(root,'data/products.csv'),'utf8');
test('15 unique fictional input records',()=>{const r=core.parse(text);assert.equal(r.length,15);assert.equal(new Set(r.map(x=>x.id)).size,15);});
test('UTF-8 BOM and CRLF accepted',()=>assert.equal(core.parse('\ufeff'+text.replace(/\r?\n/g,'\r\n')).length,15));
test('missing record refused',()=>assert.throws(()=>core.parse(text.trim().split(/\r?\n/).slice(0,-1).join('\n'))));
test('extra record refused',()=>assert.throws(()=>core.parse(text.trim()+'\nS16,Extra,500,S16.png')));
test('duplicate id refused',()=>assert.throws(()=>core.parse(text.replace(/S02/g,'S01'))));
test('path traversal refused',()=>assert.throws(()=>core.parse(text.replace('S01.png','../S01.png'))));
test('external URL refused',()=>assert.throws(()=>core.parse(text.replace('S01.png','https://x/a.png'))));
test('negative price refused',()=>assert.throws(()=>core.parse(text.replace('340','-1'))));
test('overlong text refused',()=>assert.throws(()=>core.parse(text.replace('Orbit Notebook','ABCDEFGHIJKLMNOPQRSTUVWXYZ'))));
test('quoted CSV explicitly out of contract',()=>assert.throws(()=>core.parse(text.replace('Orbit Notebook','"Orbit Notebook"'))));
test('all 15 slots inside A4 and non-overlapping',()=>{
 const boxes=Array.from({length:15},(_,i)=>core.box(i));
 boxes.forEach(b=>assert(b.x>=0&&b.y>=100&&b.x+b.w<=core.width&&b.y+b.h<800));
 boxes.forEach((a,i)=>boxes.slice(i+1).forEach(b=>assert(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y)));
});
test('contain geometry preserves portrait and landscape aspect',()=>{[[400,100],[100,400],[300,132]].forEach(([w,h])=>{const f=core.fit(w,h,150,66);assert(f.w<=150&&f.h<=66);assert(Math.abs(f.w/f.h-w/h)<1e-9);});});
test('invalid image dimensions refused',()=>assert.throws(()=>core.fit(0,10,150,66)));
test('PNG assets exist, correct dimensions and distinct bytes',()=>{const hashes=new Set(); for(const p of core.parse(text)){const b=fs.readFileSync(path.join(root,'assets',p.image));assert.equal(b.subarray(1,4).toString(),'PNG');assert.equal(b.readUInt32BE(16),300);assert.equal(b.readUInt32BE(20),132);hashes.add(require('node:crypto').createHash('sha256').update(b).digest('hex'));}assert.equal(hashes.size,15);});
test('JSX syntax parsed only, Adobe DOM not executed',()=>{new vm.Script(fs.readFileSync(path.join(root,'scripts/run-demo.jsx'),'utf8').replace(/^#target.*$/m,''));});
console.log('SYNTHETIC TESTS: '+count+' PASS; Illustrator DOM/rendering/embedding: NOT RUN');
