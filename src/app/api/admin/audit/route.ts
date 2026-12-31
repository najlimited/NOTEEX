import {NextResponse} from "next/server";\nimport {randomUUID} from "node:crypto";
import {currentUser} from "@/lib/auth";
import {sql} from "@/lib/db";
function isAdmin(email:string){return (process.env.ADMIN_EMAILS??"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase())}
export async function GET(){
 const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});
 if(!isAdmin(String(u.email??"")))return NextResponse.json({error:"অ্যাডমিন অনুমতি প্রয়োজন"},{status:403});
 try{
  const [logs,reports]=await Promise.all([
   sql()`SELECT l.id,l.action,l.details,l.created_at,u.username,u.display_name FROM admin_audit_log l JOIN users u ON u.id=l.admin_id ORDER BY l.created_at DESC LIMIT 100`,
   sql()`SELECT r.id,r.category,r.details,r.status,r.created_at,reporter.username AS reporter_username,target.username AS reported_username FROM user_reports r JOIN users reporter ON reporter.id=r.reporter_id LEFT JOIN users target ON target.id=r.reported_user_id ORDER BY r.created_at DESC LIMIT 100`
  ]);
  return NextResponse.json({logs,reports});
 }catch{return NextResponse.json({error:"অ্যাডমিন লগ লোড করা যায়নি"},{status:503})}
}
export async function PATCH(req:Request){const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});if(!isAdmin(String(u.email??"")))return NextResponse.json({error:"অ্যাডমিন অনুমতি প্রয়োজন"},{status:403});try{const d=await req.json(),id=String(d.id??""),status=String(d.status??"");if(!id||!["reviewing","resolved","dismissed"].includes(status))return NextResponse.json({error:"রিপোর্ট বা স্ট্যাটাস সঠিক নয়"},{status:400});const rows=await sql()`UPDATE user_reports SET status=${status},reviewed_by=${String(u.id)},reviewed_at=NOW() WHERE id=${id} RETURNING id`;if(!rows.length)return NextResponse.json({error:"রিপোর্ট পাওয়া যায়নি"},{status:404});await sql()`INSERT INTO admin_audit_log(id,admin_id,action,details) VALUES(${randomUUID()},${String(u.id)},'report.status',${JSON.stringify({reportId:id,status})}::jsonb)`;return NextResponse.json({ok:true})}catch{return NextResponse.json({error:"রিপোর্ট আপডেট করা যায়নি"},{status:503})}}
