
import{NextResponse}from"next/server";import{randomUUID}from"node:crypto";import bcrypt from"bcryptjs";import{sql}from"@/lib/db";import{sendEmail}from"@/lib/email";import{hashToken,newEmailCode}from"@/lib/email-tokens";
export async function POST(req:Request){
 try{
  const d=await req.json(),u=String(d.username??"").trim().toLowerCase(),e=String(d.email??"").trim().toLowerCase(),name=String(d.displayName??"").trim(),password=String(d.password??"");
  if(!/^[a-z0-9_]{3,24}$/.test(u)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)||!name||name.length>60||password.length<8||password.length>128)return NextResponse.json({error:"Username, নাম, ইমেইল বা পাসওয়ার্ডের তথ্য ঠিক করুন।"},{status:400});
  const settings=await sql()`SELECT setting_value FROM app_settings WHERE setting_key='verification_mode' LIMIT 1`;const verificationMode=String(settings[0]?.setting_value??'open');
  const id=randomUUID(),passwordHash=await bcrypt.hash(password,12);
  await sql()`INSERT INTO users(id,username,display_name,email,password_hash,email_verified) VALUES(${id},${u},${name},${e},${passwordHash},${verificationMode==='open'})`;
  if(verificationMode==='open')return NextResponse.json({ok:true,needsVerification:false,message:'অ্যাকাউন্ট তৈরি হয়েছে। এখন লগইন করতে পারবেন।'},{status:201});
  const code=newEmailCode();
  await sql()`INSERT INTO email_verification_codes(user_id,code_hash,expires_at,attempts,last_sent_at) VALUES(${id},${hashToken(code)},NOW()+INTERVAL '10 minutes',0,NOW()) ON CONFLICT(user_id) DO UPDATE SET code_hash=EXCLUDED.code_hash,expires_at=EXCLUDED.expires_at,attempts=0,last_sent_at=NOW()`;
  try{await sendEmail({to:e,subject:"Verify your NOteex email",html:`<div style="font-family:Arial,sans-serif"><h2>Verify your NOteex account</h2><p>Your verification code is:</p><strong style="font-size:28px;letter-spacing:6px">${code}</strong><p>This code expires in 10 minutes.</p></div>`,text:`Your NOteex verification code is ${code}. It expires in 10 minutes.`})}
  catch(error){return NextResponse.json({ok:true,needsVerification:true,email:e,error:error instanceof Error&&error.message==="EMAIL_PROVIDER_NOT_CONFIGURED"?"ইমেইল সার্ভিসের API এখনো যুক্ত হয়নি। API যুক্ত করার পর কোড আবার পাঠানো যাবে।":"ভেরিফিকেশন ইমেইল পাঠানো যায়নি। পরে আবার কোড পাঠান।"},{status:202})}
  return NextResponse.json({ok:true,needsVerification:true,email:e,message:"ইমেইলে ৬ সংখ্যার ভেরিফিকেশন কোড পাঠানো হয়েছে।"},{status:201});
 }catch{return NextResponse.json({error:"এই username/email আগে ব্যবহৃত হয়েছে অথবা database setup অসম্পূর্ণ।"},{status:400})}
}
