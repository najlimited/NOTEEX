
import{NextResponse}from"next/server";import bcrypt from"bcryptjs";import{sql}from"@/lib/db";import{createSession}from"@/lib/auth";import{decryptTotpSecret,verifyTotp}from"@/lib/totp";
export async function POST(req:Request){
 try{
  const d=await req.json(),email=String(d.email??"").trim().toLowerCase(),password=String(d.password??"");
  const rows=await sql()`SELECT id,password_hash,email_verified,two_factor_enabled,two_factor_secret_enc FROM users WHERE email=${email} LIMIT 1`;
  if(!rows[0]||!await bcrypt.compare(password,String(rows[0].password_hash)))return NextResponse.json({error:"ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।"},{status:401});
  if(!rows[0].email_verified)return NextResponse.json({error:"লগইনের আগে ইমেইল ভেরিফাই করুন। কোড না পেলে আবার পাঠান।",needsVerification:true},{status:403});
  if(rows[0].two_factor_enabled&&(!rows[0].two_factor_secret_enc||!verifyTotp(decryptTotpSecret(String(rows[0].two_factor_secret_enc)),String(d.otpCode??""))))return NextResponse.json({error:"Authenticator-এর ৬ সংখ্যার কোড দিন।"},{status:401});
  await createSession(String(rows[0].id));return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"লগইন করা যাচ্ছে না। সার্ভার সেটআপ পরীক্ষা করুন।"},{status:500})}
}
