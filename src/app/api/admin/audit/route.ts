import {NextResponse} from "next/server";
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