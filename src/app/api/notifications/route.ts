import {NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import {currentUser} from "@/lib/auth";
import {sql} from "@/lib/db";
function admin(email:string){return (process.env.ADMIN_EMAILS??"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase())}
export async function GET(){
 const user=await currentUser();if(!user)return NextResponse.json({error:"লগইন করুন"},{status:401});
 try{
  const rows=await sql()`SELECT n.id,n.title,n.body,n.created_at,n.audience,(r.user_id IS NOT NULL) AS is_read FROM notifications n LEFT JOIN notification_reads r ON r.notification_id=n.id AND r.user_id=${String(user.id)} WHERE n.audience='all' OR (n.audience='verified' AND EXISTS(SELECT 1 FROM users u WHERE u.id=${String(user.id)} AND u.is_verified=TRUE)) ORDER BY n.created_at DESC LIMIT 100`;
  return NextResponse.json({notifications:rows});
 }catch{return NextResponse.json({error:"নোটিফিকেশন সিস্টেমের ডেটাবেস সেটআপ বাকি"},{status:503})}
}
export async function POST(req:Request){
 const user=await currentUser();if(!user)return NextResponse.json({error:"লগইন করুন"},{status:401});
 if(!admin(String(user.email??"")))return NextResponse.json({error:"শুধু অনুমোদিত অ্যাডমিন নোটিফিকেশন পাঠাতে পারবেন"},{status:403});
 try{
  const d=await req.json(),title=String(d.title??"").trim(),body=String(d.body??"").trim(),audience=String(d.audience??"all");
  if(!title||title.length>160||!body||body.length>3000||!["all","verified"].includes(audience))return NextResponse.json({error:"শিরোনাম, বার্তা বা প্রাপক নির্বাচন সঠিক নয়"},{status:400});
  const id=randomUUID();
  await sql()`INSERT INTO notifications(id,title,body,audience,created_by) VALUES(${id},${title},${body},${audience},${String(user.id)})`;
  await sql()`INSERT INTO admin_audit_log(id,admin_id,action,details) VALUES(${randomUUID()},${String(user.id)},'notification.broadcast',${JSON.stringify({notificationId:id,audience,title})}::jsonb)`;
  return NextResponse.json({ok:true,id});
 }catch{return NextResponse.json({error:"নোটিফিকেশন পাঠানো যায়নি; ডেটাবেস সেটআপ পরীক্ষা করুন"},{status:503})}
}
