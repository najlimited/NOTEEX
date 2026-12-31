
import{NextResponse}from"next/server";import{sql}from"@/lib/db";import{sendEmail}from"@/lib/email";import{hashToken,newEmailCode}from"@/lib/email-tokens";
export async function POST(req:Request){
 try{
  const email=String((await req.json()).email??"").trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({error:"সঠিক ইমেইল দিন।"},{status:400});
  const users=await sql()`SELECT id,email_verified FROM users WHERE email=${email} LIMIT 1`;if(!users[0]||users[0].email_verified)return NextResponse.json({ok:true,message:"যদি যাচাই বাকি থাকে, নতুন কোড পাঠানো হবে।"});
  const old=await sql()`SELECT last_sent_at FROM email_verification_codes WHERE user_id=${String(users[0].id)} LIMIT 1`;
  if(old[0]&&Date.now()-new Date(String(old[0].last_sent_at)).getTime()<60000)return NextResponse.json({error:"নতুন কোড পাঠানোর আগে ১ মিনিট অপেক্ষা করুন।"},{status:429});
  const code=newEmailCode();await sql()`INSERT INTO email_verification_codes(user_id,code_hash,expires_at,attempts,last_sent_at) VALUES(${String(users[0].id)},${hashToken(code)},NOW()+INTERVAL '10 minutes',0,NOW()) ON CONFLICT(user_id) DO UPDATE SET code_hash=EXCLUDED.code_hash,expires_at=EXCLUDED.expires_at,attempts=0,last_sent_at=NOW()`;
  await sendEmail({to:email,subject:"Your NOteex verification code",html:`<h2>NOteex email verification</h2><p>Your code: <strong style="font-size:28px">${code}</strong></p><p>Expires in 10 minutes.</p>`,text:`Your NOteex verification code is ${code}. It expires in 10 minutes.`});
  return NextResponse.json({ok:true,message:"নতুন কোড পাঠানো হয়েছে।"});
 }catch(error){return NextResponse.json({error:error instanceof Error&&error.message==="EMAIL_PROVIDER_NOT_CONFIGURED"?"ইমেইল API এখনো যুক্ত হয়নি।":"ইমেইল পাঠানো যায়নি। পরে আবার চেষ্টা করুন।"},{status:503})}
}
