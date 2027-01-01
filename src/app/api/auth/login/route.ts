
import{NextResponse}from"next/server";import bcrypt from"bcryptjs";import{sql}from"@/lib/db";import{createSession}from"@/lib/auth";import{decryptTotpSecret,verifyTotp}from"@/lib/totp";import{hashToken}from"@/lib/email-tokens";
export async function POST(req:Request){
 try{
  const d=await req.json(),email=String(d.email??"").trim().toLowerCase(),password=String(d.password??""),otp=String(d.otpCode??"").trim();
  const lock=await sql()`SELECT locked_until FROM auth_login_attempts WHERE email=${email} LIMIT 1`;
  if(lock[0]?.locked_until&&new Date(String(lock[0].locked_until)).getTime()>Date.now())return NextResponse.json({error:"অনেকবার ভুল চেষ্টা হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।"},{status:429});
  const rows=await sql()`SELECT id,password_hash,email_verified,two_factor_enabled,two_factor_secret_enc FROM users WHERE email=${email} LIMIT 1`;
  if(!rows[0]||!await bcrypt.compare(password,String(rows[0].password_hash))){
   await sql()`INSERT INTO auth_login_attempts(email,attempts,window_started_at,locked_until) VALUES(${email},1,NOW(),NULL) ON CONFLICT(email) DO UPDATE SET attempts=CASE WHEN auth_login_attempts.window_started_at<NOW()-INTERVAL '15 minutes' THEN 1 ELSE auth_login_attempts.attempts+1 END,window_started_at=CASE WHEN auth_login_attempts.window_started_at<NOW()-INTERVAL '15 minutes' THEN NOW() ELSE auth_login_attempts.window_started_at END,locked_until=CASE WHEN (CASE WHEN auth_login_attempts.window_started_at<NOW()-INTERVAL '15 minutes' THEN 1 ELSE auth_login_attempts.attempts+1 END)>=5 THEN NOW()+INTERVAL '15 minutes' ELSE NULL END`;
   return NextResponse.json({error:"ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।"},{status:401});
  }
  const settings=await sql()`SELECT setting_value FROM app_settings WHERE setting_key='verification_mode' LIMIT 1`;const verificationMode=String(settings[0]?.setting_value??"open");
  if(verificationMode!=="open"&&!rows[0].email_verified)return NextResponse.json({error:"লগইনের আগে অ্যাকাউন্ট ভেরিফাই করুন।",needsVerification:true},{status:403});
  if(rows[0].two_factor_enabled){
   let valid=!!rows[0].two_factor_secret_enc&&verifyTotp(decryptTotpSecret(String(rows[0].two_factor_secret_enc)),otp);
   if(!valid&&otp.length>=8){
    const codes=await sql()`SELECT id FROM two_factor_recovery_codes WHERE user_id=${String(rows[0].id)} AND code_hash=${hashToken(otp)} AND used_at IS NULL LIMIT 1`;
    if(codes[0]){await sql()`UPDATE two_factor_recovery_codes SET used_at=NOW() WHERE id=${String(codes[0].id)}`;valid=true}
   }
   if(!valid)return NextResponse.json({error:"Authenticator code অথবা unused recovery code সঠিক নয়।"},{status:401});
  }
  await sql()`DELETE FROM auth_login_attempts WHERE email=${email}`;
  await createSession(String(rows[0].id));return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"লগইন করা যাচ্ছে না। সার্ভার সেটআপ পরীক্ষা করুন।"},{status:500})}
}
