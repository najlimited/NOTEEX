
import{NextResponse}from"next/server";import{sql}from"@/lib/db";import{safeEqualHash}from"@/lib/email-tokens";import{createSession}from"@/lib/auth";
export async function POST(req:Request){
 try{
  const d=await req.json(),email=String(d.email??"").trim().toLowerCase(),code=String(d.code??"").trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!/^\d{6}$/.test(code))return NextResponse.json({error:"সঠিক ইমেইল ও ৬ সংখ্যার কোড দিন।"},{status:400});
  const rows=await sql()`SELECT u.id,v.code_hash,v.expires_at,v.attempts FROM users u JOIN email_verification_codes v ON v.user_id=u.id WHERE u.email=${email} LIMIT 1`;
  if(!rows[0])return NextResponse.json({error:"কোড পাওয়া যায়নি। নতুন কোড পাঠান।"},{status:400});
  if(Number(rows[0].attempts)>=5)return NextResponse.json({error:"অনেকবার ভুল কোড দেওয়া হয়েছে। নতুন কোড পাঠান।"},{status:429});
  if(new Date(String(rows[0].expires_at)).getTime()<Date.now())return NextResponse.json({error:"কোডের মেয়াদ শেষ। নতুন কোড পাঠান।"},{status:400});
  if(!safeEqualHash(code,String(rows[0].code_hash))){await sql()`UPDATE email_verification_codes SET attempts=attempts+1 WHERE user_id=${String(rows[0].id)}`;return NextResponse.json({error:"ভেরিফিকেশন কোড সঠিক নয়।"},{status:400})}
  await sql()`UPDATE users SET email_verified=TRUE WHERE id=${String(rows[0].id)}`;
  await sql()`DELETE FROM email_verification_codes WHERE user_id=${String(rows[0].id)}`;
  await createSession(String(rows[0].id));
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"ইমেইল যাচাই সম্পন্ন হয়নি। ডেটাবেস সেটআপ পরীক্ষা করুন।"},{status:503})}
}
