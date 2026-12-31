
import{NextResponse}from"next/server";import{randomUUID}from"node:crypto";import{sql}from"@/lib/db";import{sendEmail}from"@/lib/email";import{hashToken,newResetToken}from"@/lib/email-tokens";
export async function POST(req:Request){
 try{
  const email=String((await req.json()).email??"").trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({error:"সঠিক ইমেইল দিন।"},{status:400});
  const users=await sql()`SELECT id FROM users WHERE email=${email} AND email_verified=TRUE LIMIT 1`;
  if(users[0]){
   const token=newResetToken(),id=randomUUID(),origin=(process.env.APP_URL??"https://noteex-najic.vercel.app").replace(/\/$/,""),url=`${origin}/reset-password?token=${token}`;
   await sql()`UPDATE password_reset_tokens SET used_at=NOW() WHERE user_id=${String(users[0].id)} AND used_at IS NULL`;
   await sql()`INSERT INTO password_reset_tokens(id,user_id,token_hash,expires_at) VALUES(${id},${String(users[0].id)},${hashToken(token)},NOW()+INTERVAL '1 hour')`;
   await sendEmail({to:email,subject:"Reset your NOteex password",html:`<h2>Password reset</h2><p>Use the secure link below to reset your password. It expires in one hour.</p><p><a href="${url}">Reset password</a></p>`,text:`Reset your NOteex password: ${url} (expires in one hour)`});
  }
  return NextResponse.json({ok:true,message:"যদি এই ইমেইলে যাচাইকৃত অ্যাকাউন্ট থাকে, পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে।"});
 }catch{return NextResponse.json({error:"রিসেট ইমেইল পাঠানো যায়নি। ইমেইল সার্ভিস সেটআপ পরীক্ষা করুন।"},{status:503})}
}
