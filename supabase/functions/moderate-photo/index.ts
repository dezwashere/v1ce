import { createClient } from 'npm:@supabase/supabase-js@2.49.8';
import { MediaError, readBounded, screenAndPublish } from './core.mjs';
const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info,x-media-purpose','Access-Control-Allow-Methods':'POST,OPTIONS'};
Deno.serve(async (request: Request) => {
  const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{...cors,'Cache-Control':'no-store'}});
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
  if(request.method!=='POST')return reply({error:'method_not_allowed'},405);
  // Remains closed until the reviewed storage/receipt rules are deployed together.
  if(Deno.env.get('PHOTO_MODERATION_ENABLED')!=='true')return reply({error:'screening_unavailable'},503);
  const url=Deno.env.get('SUPABASE_URL'),service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),key=Deno.env.get('OPENAI_API_KEY');
  if(!url||!service||!key)return reply({error:'screening_unavailable'},503);
  const token=request.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];
  if(!token)return reply({error:'unauthorized'},401);
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  try {
  const {data:auth,error:authError}=await admin.auth.getUser(token);
  if(authError||!auth.user||auth.user.is_anonymous)return reply({error:'unauthorized'},401);
  const purpose=request.headers.get('x-media-purpose');
  if(purpose!=='avatar'&&purpose!=='milestone')return reply({error:'invalid_purpose'},400);
    // DB-backed reservation is mandatory, including failed/rejected attempts.
    const reserved=await admin.rpc('reserve_photo_screening',{p_user_id:auth.user.id});
    if(reserved.error)throw new MediaError('screening_unavailable',503);
    if(reserved.data!==true)throw new MediaError('too_many_photos',429);
    const bytes=await readBounded(request);
    const result=await screenAndPublish(bytes,{
      scan:async(body:Uint8Array,mime:string)=>{
        let binary='';for(let i=0;i<body.length;i+=16384)binary+=String.fromCharCode(...body.subarray(i,i+16384));
        const response=await fetch('https://api.openai.com/v1/moderations',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model:'omni-moderation-latest',input:[{type:'image_url',image_url:{url:`data:${mime};base64,${btoa(binary)}`}}]}),signal:AbortSignal.timeout(15000)});
        if(!response.ok)throw new MediaError('screening_unavailable',503);
        return response.json();
      },
      publish:async(body:Uint8Array,image:{mime:string;extension:string})=>{
        const bucket=purpose==='avatar'?'avatars':'milestone-photos';
        const path=`${auth.user.id}/moderated/${crypto.randomUUID()}.${image.extension}`;
        const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body))).map(v=>v.toString(16).padStart(2,'0')).join('');
        const upload=await admin.storage.from(bucket).upload(path,body,{contentType:image.mime,upsert:false});
        if(upload.error)throw new MediaError('upload_failed',503);
        const publicUrl=purpose==='avatar'?admin.storage.from(bucket).getPublicUrl(path).data.publicUrl:null;
        const receipt=await admin.from('photo_approvals').insert({user_id:auth.user.id,bucket_id:bucket,object_path:path,sha256:hash,public_url:publicUrl,model:'omni-moderation-latest'});
        if(receipt.error){await admin.storage.from(bucket).remove([path]);throw new MediaError('upload_failed',503);}
        if(purpose==='avatar')return {status:'approved',path,url:publicUrl};
        const signed=await admin.storage.from(bucket).createSignedUrl(path,3600);
        if(signed.error)throw new MediaError('upload_failed',503);
        return {status:'approved',path,url:signed.data.signedUrl};
      }
    });return reply(result);
  } catch(error) {return error instanceof MediaError?reply({error:error.code},error.status):reply({error:'screening_unavailable'},503);}
});
