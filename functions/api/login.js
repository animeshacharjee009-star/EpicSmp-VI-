export async function onRequestPost({request,env}) {
  if(!env.ADMIN_PASSWORD)return Response.json({error:"Admin password is not configured."},{status:503});
  let body;try{body=await request.json()}catch{return Response.json({error:"Invalid request"},{status:400})}
  if(typeof body.password!=="string" || body.password!==env.ADMIN_PASSWORD)return Response.json({error:"Incorrect password."},{status:401});
  const secret=env.SESSION_SECRET||env.ADMIN_PASSWORD;
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const sig=await crypto.subtle.sign("HMAC",key,enc.encode(env.ADMIN_PASSWORD));
  const token=btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  return Response.json({token});
}