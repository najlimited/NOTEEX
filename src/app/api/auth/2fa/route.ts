
import{NextResponse}from"next/server";import{randomUUID,randomBytes}from"node:crypto";import{currentUser}from"@/lib/auth";import{sql}from"@/lib/db";import{decryptTotpSecret,encryptTotpSecret,newTotpSecret,totpUri,verifyTotp}from"@/lib/totp";import{hashToken}from"@/lib/email-tokens";
export async function POST(req:Request){
 const u=await currentUser();if(!u)return NextResponse.json({error:"প্রথমে লগইন করুন"},{status:401});
 try{
  const d=await req.json(),action=String(d.action??"");
  if(action==="setup"){const secret=newTotpSecret();await sql()`UPDATE users SET two_factor_secret_enc=${encryptTotpSecret(secret)},two_factor_enabled=FALSE WHERE id=${String(u.id)}`;return NextResponse.json({secret,otpauthUri:totpUri(secret,String(u.email??u.username)),message:"Authenticator app-এ secret যোগ করে ৬ সংখ্যার code দিয়ে Verify করুন।"})}
  const rows=await sql()`SELECT two_factor_secret_enc FROM users WHERE id=${String(u.id)} LIMIT 1`;
  if(!rows[0]?.two_factor_secret_enc)return NextResponse.json({error:"আগে 2FA সেটআপ শুরু করুন"},{status:400});
  const secret=decryptTotpSecret(String(rows[0].two_factor_secret_enc)),code=String(d.code??"");
  if(!verifyTotp(secret,code))return NextResponse.json({error:"Authenticator code সঠিক নয়"},{status:400});
  if(action==="verify"){
   const recoveryCodes=Array.from({length:10},()=>randomBytes(5).toString("hex"));
   await sql()`DELETE FROM two_factor_recovery_codes WHERE user_id=${String(u.id)}`;
   for(const recoveryCode of recoveryCodes)await sql()`INSERT INTO two_factor_recovery_codes(id,user_id,code_hash) VALUES(${randomUUID()},${String(u.id)},${hashToken(recoveryCode)})`;
   await sql()`UPDATE users SET two_factor_enabled=TRUE WHERE id=${String(u.id)}`;
   return NextResponse.json({ok:true,enabled:true,recoveryCodes});
  }
  if(action==="disable"){await sql()`UPDATE users SET two_factor_enabled=FALSE,two_factor_secret_enc=NULL WHERE id=${String(u.id)}`;await sql()`DELETE FROM two_factor_recovery_codes WHERE user_id=${String(u.id)}`;return NextResponse.json({ok:true,enabled:false})}
  return NextResponse.json({error:"অজানা অনুরোধ"},{status:400});
 }catch{return NextResponse.json({error:"2FA অনুরোধ সম্পন্ন হয়নি; AUTH_SECRET ও ডেটাবেস সেটআপ যাচাই করুন"},{status:503})}
}
