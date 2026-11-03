import type {IncomingMessage,ServerResponse} from 'node:http';
import {randomUUID} from 'node:crypto';
import {provisionAccount,resetStaffPassword} from './provisionAccount';

const limit=4*1024*1024+64*1024;
class ApiError extends Error {constructor(public status:number,message:string){super(message);}}
function json(status:number,data:unknown){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
async function identity(request:Request){
  const url=(process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL||'').replace(/\/$/,'');
  const key=process.env.SUPABASE_ANON_KEY||process.env.VITE_SUPABASE_ANON_KEY||'';
  if(!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(url)||!key||key.startsWith('sb_secret_'))throw new ApiError(503,'Server database configuration is missing or invalid.');
  const authorization=request.headers.get('authorization')||'';
  if(!/^Bearer \S+$/.test(authorization))throw new ApiError(401,'Sign in before using this API.');
  const headers={apikey:key,Authorization:authorization};
  const auth=await fetch(url+'/auth/v1/user',{headers,signal:AbortSignal.timeout(10000)});
  if(!auth.ok)throw new ApiError(auth.status>=500?502:401,'The account session could not be verified.');
  const user=await auth.json();if(typeof user.id!=='string'||!/^[0-9a-f-]{36}$/i.test(user.id))throw new ApiError(401,'Invalid account identity.');
  const response=await fetch(url+'/rest/v1/profiles?select=id,role,shop_id,is_active&id=eq.'+encodeURIComponent(user.id),{headers,signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw new ApiError(503,'Account permissions could not be verified.');
  const profiles=await response.json(),profile=Array.isArray(profiles)?profiles[0]:null;
  if(!profile||profile.id!==user.id||profile.is_active!==true||!['ADMIN','MANAGER','STAFF','CUSTOMER'].includes(profile.role))throw new ApiError(403,'An active account profile is required.');
  return {id:user.id,email:user.email,role:profile.role,shopId:profile.shop_id};
}
export async function handleApi(request:Request):Promise<Response>{
  try {
    const path=new URL(request.url).pathname;
    if(!['/api/auth/me','/api/cloudinary/upload','/api/accounts/provision','/api/accounts/staff-password'].includes(path))return json(404,{success:false,error:'API route not found.'});
    if(request.method!==(path==='/api/auth/me'?'GET':'POST'))return json(405,{success:false,error:'Method not allowed.'});
    const origin=request.headers.get('origin');
    const allowed=new Set(['https://gspiritsalon.com','https://www.gspiritsalon.com','https://app.gspiritsalon.com','https://admin.gspiritsalon.com','https://manager.gspiritsalon.com','https://staff.gspiritsalon.com',...(process.env.API_ALLOWED_ORIGINS||'').split(',').map(v=>v.trim()).filter(Boolean)]);
    if(origin&&!allowed.has(origin)&&!(process.env.NODE_ENV!=='production'&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)))throw new ApiError(403,'Origin is not permitted.');
    const user=await identity(request);
    if(path==='/api/auth/me')return json(200,{success:true,data:user});
    if(path==='/api/accounts/provision'){const result=await provisionAccount(request,user);return json(result.status,await result.json());}
    if(path==='/api/accounts/staff-password'){const result=await resetStaffPassword(request,user);return json(result.status,await result.json());}
    const cloud=process.env.CLOUDINARY_CLOUD_NAME||'',apiKey=process.env.CLOUDINARY_API_KEY||'',secret=process.env.CLOUDINARY_API_SECRET||'';
    if(!/^[a-z0-9_-]+$/i.test(cloud)||!apiKey||!secret)throw new ApiError(503,'Server image-upload configuration is missing.');
    if(!request.headers.get('content-type')?.startsWith('multipart/form-data;'))throw new ApiError(415,'Use an image upload form.');
    const raw=await request.arrayBuffer();if(raw.byteLength>limit)throw new ApiError(413,'Upload must be smaller than 4 MB.');
    const form=await new Response(raw,{headers:{'Content-Type':request.headers.get('content-type')!}}).formData();
    const uploadScope=String(form.get('scope')||'staff');
    if(!['staff','customer','private-document'].includes(uploadScope))throw new ApiError(400,'Invalid upload scope.');
    if(uploadScope==='customer' ? user.role!=='CUSTOMER' : !['ADMIN','MANAGER'].includes(user.role))throw new ApiError(403,'This account cannot upload to the requested area.');
    const file=form.get('file');if(!file||typeof file==='string'||file.size===0)throw new ApiError(400,'Choose an image file.');
    if(file.size>4*1024*1024)throw new ApiError(413,'Image must be no larger than 4 MB.');
    const bytes=new Uint8Array(await file.arrayBuffer());
    const mime=bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff?'image/jpeg':bytes[0]===0x89&&Buffer.from(bytes.subarray(1,8)).toString('hex')==='504e470d0a1a0a'?'image/png':Buffer.from(bytes.subarray(0,4)).toString()==='RIFF'&&Buffer.from(bytes.subarray(8,12)).toString()==='WEBP'?'image/webp':uploadScope==='private-document'&&Buffer.from(bytes.subarray(0,5)).toString()==='%PDF-'?'application/pdf':null;
    if(!mime||file.type!==mime)throw new ApiError(415,'Upload a valid JPEG, PNG, WebP or private PDF document.');
    const requested=String(form.get('folder')||'saloniq/uploads');
    if(!/^saloniq\/[a-zA-Z0-9_/-]+$/.test(requested)||requested.includes('..'))throw new ApiError(400,'Invalid image folder.');
    if(user.role==='MANAGER'&&requested.startsWith('saloniq/public/'))throw new ApiError(403,'Only administrators may change public website images.');
    if(user.role==='MANAGER'&&!Number.isSafeInteger(Number(user.shopId)))throw new ApiError(403,'Assigned branch required.');
    const folder=uploadScope==='customer'?`saloniq/customers/${user.id}`:uploadScope==='private-document'?`saloniq/private-documents/${user.role==='ADMIN'?'admin':`shops/${user.shopId}`}`:user.role==='ADMIN'?requested:`saloniq/shops/${user.shopId}/uploads`;
    const body=new FormData();body.set('file',new Blob([bytes],{type:mime}),mime==='application/pdf'?'document.pdf':'image');body.set('folder',folder);body.set('public_id',randomUUID());body.set('overwrite','false');if(uploadScope==='private-document')body.set('type','authenticated');
    if(mime!=='application/pdf')body.set('transformation',uploadScope==='private-document'?'c_limit,w_2400,h_2400,q_90':'c_limit,w_2000,h_2000,q_auto');
    const resourceType=mime==='application/pdf'?'raw':'image';
    const upload=await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${resourceType}/upload`,{method:'POST',headers:{Authorization:'Basic '+Buffer.from(apiKey+':'+secret).toString('base64')},body,signal:AbortSignal.timeout(25000)});
    if(!upload.ok)throw new ApiError(502,'Image provider could not confirm the upload.');
    const result=await upload.json();if(typeof result.secure_url!=='string'||!result.secure_url.startsWith('https://res.cloudinary.com/'+cloud+'/')||(uploadScope==='private-document'&&result.type!=='authenticated'))throw new ApiError(502,'Image provider returned an invalid confirmation.');
    return json(200,{success:true,data:{secure_url:result.secure_url}});
  }catch(error){return json(error instanceof ApiError?error.status:502,{success:false,error:error instanceof ApiError?error.message:'The service could not complete this request. Please retry after checking connectivity.'});}
}
export default async function handler(req:IncomingMessage,res:ServerResponse){
  try {
    const headers=new Headers();for(const [key,value] of Object.entries(req.headers))if(value!==undefined)headers.set(key,Array.isArray(value)?value.join(','):value);
    const chunks:Buffer[]=[];let size=0;
    if(!['GET','HEAD'].includes(req.method||'GET')){
      const parsed=(req as IncomingMessage & {body?:unknown}).body;
      if(parsed!==undefined&&parsed!==null){
        if(!Buffer.isBuffer(parsed)&&typeof parsed!=='string')throw new ApiError(400,'Expected an unmodified upload body.');
        const data=Buffer.from(parsed);if(data.length>limit)throw new ApiError(413,'Upload must be smaller than 4 MB.');chunks.push(data);
      }else for await(const chunk of req){const data=Buffer.from(chunk);size+=data.length;if(size>limit)throw new ApiError(413,'Upload must be smaller than 4 MB.');chunks.push(data);}
    }
    const response=await handleApi(new Request('https://api.local'+req.url,{method:req.method,headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})}));
    res.statusCode=response.status;response.headers.forEach((value,key)=>res.setHeader(key,value));res.end(await response.text());
  }catch(error){const response=json(error instanceof ApiError?error.status:400,{success:false,error:error instanceof ApiError?error.message:'Invalid request.'});res.statusCode=response.status;response.headers.forEach((value,key)=>res.setHeader(key,value));res.end(await response.text());}
}
