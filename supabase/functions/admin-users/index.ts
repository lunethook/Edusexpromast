import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Método no permitido"},405);
 try{
  const url=Deno.env.get("SUPABASE_URL")!; const anon=Deno.env.get("SUPABASE_ANON_KEY")!; const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authHeader=req.headers.get("Authorization")||"";
  const callerClient=createClient(url,anon,{global:{headers:{Authorization:authHeader}}});
  const {data:{user:caller},error:authError}=await callerClient.auth.getUser();
  if(authError||!caller)return reply({error:"Sesión no válida"},401);
  const admin=createClient(url,service);
  const {data:role}=await admin.from("user_roles").select("role").eq("user_id",caller.id).maybeSingle();
  if(role?.role!=="admin")return reply({error:"No tienes permisos de administrador"},403);
  const body=await req.json(); const action=body.action;
  if(action==="list"){
   const {data,error}=await admin.auth.admin.listUsers({page:1,perPage:1000}); if(error)throw error;
   const ids=(data.users||[]).map(u=>u.id); const {data:roles}=await admin.from("user_roles").select("user_id,role").in("user_id",ids.length?ids:["00000000-0000-0000-0000-000000000000"]);
   const map=new Map((roles||[]).map(r=>[r.user_id,r.role]));
   return reply({users:(data.users||[]).map(u=>({id:u.id,email:u.email,name:u.user_metadata?.nombre||u.user_metadata?.name||"",role:map.get(u.id)||"user"}))});
  }
  if(action==="create"){
   const {name,email,password,role:requestedRole}=body; if(!name||!email||!password||password.length<8)return reply({error:"Nombre, correo y contraseña de al menos 8 caracteres son obligatorios"},400);
   const allowed=["user","collaborator","author","editor","admin"]; if(!allowed.includes(requestedRole))return reply({error:"Rol no válido"},400);
   const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{nombre:name}}); if(error)throw error;
   const {error:roleError}=await admin.from("user_roles").upsert({user_id:data.user.id,role:requestedRole}); if(roleError)throw roleError;
   return reply({ok:true,user_id:data.user.id});
  }
  if(action==="update"){
   const {user_id,name,email,password,role:requestedRole}=body;
   if(!user_id||!name?.trim()||!email?.trim())return reply({error:"ID, nombre y correo son obligatorios"},400);
   const allowed=["user","collaborator","author","editor","admin"];
   if(!allowed.includes(requestedRole))return reply({error:"Rol no válido"},400);
   if(password && password.length<8)return reply({error:"La contraseña debe tener al menos 8 caracteres"},400);
   if(user_id===caller.id && requestedRole!=="admin")return reply({error:"No puedes quitarte tu propio rol de administrador"},400);
   const attributes:any={email:email.trim(),user_metadata:{nombre:name.trim()}};
   if(password)attributes.password=password;
   const {error:updateError}=await admin.auth.admin.updateUserById(user_id,attributes);
   if(updateError)throw updateError;
   const {error:roleError}=await admin.from("user_roles").upsert({user_id,role:requestedRole});
   if(roleError)throw roleError;
   return reply({ok:true});
  }
  if(action==="set_role"){
   const {user_id,role:requestedRole}=body; if(!user_id||!["user","collaborator","author","editor","admin"].includes(requestedRole))return reply({error:"Datos o rol no válidos"},400);
   if(user_id===caller.id && requestedRole!=="admin")return reply({error:"No puedes quitarte tu propio rol de administrador"},400);
   const {error}=await admin.from("user_roles").upsert({user_id,role:requestedRole}); if(error)throw error; return reply({ok:true});
  }
  if(action==="delete"){
   const {user_id}=body; if(!user_id)return reply({error:"Falta user_id"},400); if(user_id===caller.id)return reply({error:"No puedes eliminar tu propia cuenta desde este panel"},400);
   const {error}=await admin.auth.admin.deleteUser(user_id); if(error)throw error; return reply({ok:true});
  }
  return reply({error:"Acción no reconocida"},400);
 }catch(e){return reply({error:e?.message||"Error interno"},500);}
});
