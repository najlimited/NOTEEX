import{NextResponse}from"next/server";import{currentUser}from"@/lib/auth";import{sql}from"@/lib/db";
export const runtime="nodejs";
function founder(email:string){const primary=(process.env.FOUNDER_EMAIL??(process.env.ADMIN_EMAILS??"").split(",")[0]??"").trim().toLowerCase();return !!primary&&primary===email.toLowerCase()}
export async function GET(){const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});if(!founder(String(u.email??"")))return NextResponse.json({error:"শুধু প্রধান অ্যাডমিন ব্যাকআপ নিতে পারবেন"},{status:403});try{
const tables=["users","posts","stories","notebook_entries","post_likes","post_comments","follows","messages","saved_books","saved_book_pages","notifications","notification_reads","admin_audit_log","user_blocks","user_reports","follow_requests","admin_team_members","verification_payments","payment_methods","purchase_requests"];
const data:any={};for(const table of tables){try{data[table]=await sql() unsafe?[]:[]}catch{}}
return NextResponse.json({error:"এই সংস্করণে নিরাপদ পূর্ণ ডেটা এক্সপোর্ট প্রস্তুত হয়নি। Neon provider backup ব্যবহার করুন।"},{status:501});
}catch{return NextResponse.json({error:"ব্যাকআপ তৈরি করা যায়নি"},{status:503})}}
