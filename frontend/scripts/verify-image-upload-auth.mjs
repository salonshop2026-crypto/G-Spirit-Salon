import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
let session=null,configured=true,result={data:{path:'styles/style_test.png'},error:null},calls=0,checks=0;
const check=value=>{assert.ok(value);checks++;};const reject=async(fn,pattern)=>{await assert.rejects(fn,pattern);checks++;};
const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL('../src/services/storageService.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,console,require:name=>name==='@/services/crmSession'?{resolveCrmSession:async()=>session}:name==='@/lib/supabase'?{get isSupabaseConfigured(){return configured;},supabase:{storage:{from:bucket=>{assert.equal(bucket,'styles-showcase');return{upload:async(path,file)=>{calls++;assert.match(path,/^styles\/style_/);assert.equal(file.type,'image/png');return result;},getPublicUrl:()=>({data:{publicUrl:'https://example.test/storage/image.png'}})};}}}}:name==='@/config/runtime'?{demoModeEnabled:false}:{createId:()=> 'test'}});
const file={name:'image.png',type:'image/png',size:100};
await reject(()=>exports.uploadShowcaseImage(null),/No file/);await reject(()=>exports.uploadShowcaseImage({...file,type:'text/html'}),/image file/);await reject(()=>exports.uploadShowcaseImage({...file,size:6*1024*1024}),/5MB/);
await reject(()=>exports.uploadShowcaseImage(file),/signed-in session/);check(calls===0);
for(const role of ['STAFF','CUSTOMER','SUPER_ADMIN']){session={user:{role},token:'verified'};await reject(()=>exports.uploadShowcaseImage(file),/signed-in session/);}check(calls===0);
for(const role of ['ADMIN','MANAGER']){session={user:{role,email:'verified@example.test'},token:'verified'};check((await exports.getAdminUploadSession()).isAuthenticated);check(await exports.uploadShowcaseImage(file)==='https://example.test/storage/image.png');}
result={data:null,error:{message:'Connection failed'}};await reject(()=>exports.uploadShowcaseImage(file),/Connection failed/);
result={data:null,error:null};await reject(()=>exports.uploadShowcaseImage(file),/not confirmed/);
configured=false;await reject(()=>exports.uploadShowcaseImage(file),/not confirmed/);
console.log('Isolated image upload checks passed:',checks,'(no live uploads attempted).');
