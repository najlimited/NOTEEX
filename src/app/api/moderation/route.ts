import {NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import {currentUser} from "@/lib/auth";
import {sql} from "@/lib/db";

export async function GET(){
 const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});
 const rows=await sql()`SELECT b.blocked_id,u.username,u.display_name,b.created_at FROM user_blocks b JOIN users u ON u.id=b.blocked_id WHERE b.blocker_id=${String(u.id)} ORDER BY b.created_at DESC`;
 return NextResponse.json({blocks:rows});
}
export async function POST(req:Request){
 const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});
 try{
  const d=await req.json(),action=String(d.action??"");
  if(action==="block"||action==="unblock"){
   const username=String(d.username??"").trim().toLowerCase();
   const rows=await sql()`SELECT id FROM users WHERE username=${username} LIMIT 1`;
   if(!rows[0]||String(rows[0].id)===String(u.id))return NextResponse.json({error:"সদস্য পাওয়া যায়নি"},{status:404});
   if(action==="block")await sql()`INSERT INTO user_blocks(blocker_id,blocked_id) VALUES(${String(u.id)},${String(rows[0].id)}) ON CONFLICT DO NOTHING`;
   else await sql()`DELETE FROM user_blocks WHERE blocker_id=${String(u.id)} AND blocked_id=${String(rows[0].id)}`;
   return NextResponse.json({ok:true,blocked:action==="block"});
  }
  if(action==="report"){
   const username=String(d.username??"").trim().toLowerCase(),category=String(d.category??"other"),details=String(d.details??"").trim().slice(0,1000);
   if(!["spam","harassment","hate","impersonation","other"].includes(category))return NextResponse.json({error:"রিপোর্টের ধরন সঠিক নয়"},{status:400});
   const rows=username?await sql()`SELECT id FROM users WHERE username=${username} LIMIT 1`:[];
   if(username&&!rows[0])return NextResponse.json({error:"সদস্য পাওয়া যায়নি"},{status:404});
   await sql()`INSERT INTO user_reports(id,reporter_id,reported_user_id,category,details) VALUES(${randomUUID()},${String(u.id)},${rows[0]?.id??null},${category},${details})`;
   return NextResponse.json({ok:true});
  }
  return NextResponse.json({error:"অজানা অনুরোধ"},{status:400});
 }catch{return NextResponse.json({error:"অনুরোধ সম্পন্ন করা যায়নি"},{status:503})}
}