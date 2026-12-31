
import{NextResponse}from"next/server";import{randomUUID}from"node:crypto";import{currentUser}from"@/lib/auth";import{sql}from"@/lib/db";
function isAdmin(email:string){return(process.env.ADMIN_EMAILS??"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase())}
export async function POST(req:Request){
 const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});if(!isAdmin(String(u.email??"")))return NextResponse.json({error:"শুধু অনুমোদিত Founder/Admin লোগো পরিবর্তন করতে পারবেন"},{status:403});
 try{
  const d=await req.json(),logo=String(d.logo??"");
  if(!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(logo)||logo.length>700000)return NextResponse.json({error:"PNG, JPG বা WebP ছবি দিন; ফাইল ৫০০ KB-এর মধ্যে হতে হবে।"},{status:400});
  await sql()`INSERT INTO app_settings(setting_key,setting_value,updated_by,updated_at) VALUES('brand_logo_data_url',${logo},${String(u.id)},NOW()) ON CONFLICT(setting_key) DO UPDATE SET setting_value=EXCLUDED.setting_value,updated_by=EXCLUDED.updated_by,updated_at=NOW()`;
  await sql()`INSERT INTO admin_audit_log(id,admin_id,action,details) VALUES(${randomUUID()},${String(u.id)},'brand.logo.updated','{}'::jsonb)`;
  return NextResponse.json({ok:true,logo});
 }catch{return NextResponse.json({error:"লোগো সংরক্ষণ করা যায়নি। ডেটাবেস migration সম্পন্ন হয়েছে কি না দেখুন।"},{status:503})}
}
