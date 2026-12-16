export async function onRequestGet({ env }) {
  const { results = [] } = await env.DB.prepare("SELECT id,name,price,description,tag FROM products ORDER BY created_at DESC").all();
  return Response.json(results);
}
async function authorized(request, env) {
  const h = request.headers.get("Authorization") || "";
  const token = h.replace(/^Bearer\s+/i, "");
  if (!token || !env.ADMIN_PASSWORD) return false;
  const expected = await sign(env.ADMIN_PASSWORD, env.SESSION_SECRET || env.ADMIN_PASSWORD);
  return constantTimeEqual(token, expected);
}
async function sign(value, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function constantTimeEqual(a,b){if(a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0}
function jsonError(message,status=400){return Response.json({error:message},{status})}
export async function onRequestPost({ request, env }) {
  if (!await authorized(request,env)) return jsonError("Unauthorized",401);
  let p;try{p=await request.json()}catch{return jsonError("Invalid JSON")}
  if(!p.name?.trim())return jsonError("Product name is required");
  const id=crypto.randomUUID();
  await env.DB.prepare("INSERT INTO products (id,name,price,description,tag,created_at) VALUES (?,?,?,?,?,?)").bind(id,p.name.trim(),p.price||"",p.description||"",p.tag||"",Date.now()).run();
  return Response.json({ok:true,id});
}
export async function onRequestPut({ request, env, params }) {
  if (!await authorized(request,env)) return jsonError("Unauthorized",401);
  let p;try{p=await request.json()}catch{return jsonError("Invalid JSON")}
  if(!p.name?.trim())return jsonError("Product name is required");
  const r=await env.DB.prepare("UPDATE products SET name=?,price=?,description=?,tag=? WHERE id=?").bind(p.name.trim(),p.price||"",p.description||"",p.tag||"",params.id).run();
  if(!r.meta.changes)return jsonError("Item not found",404);
  return Response.json({ok:true});
}
export async function onRequestDelete({ request, env, params }) {
  if (!await authorized(request,env)) return jsonError("Unauthorized",401);
  const r=await env.DB.prepare("DELETE FROM products WHERE id=?").bind(params.id).run();
  if(!r.meta.changes)return jsonError("Item not found",404);
  return Response.json({ok:true});
}