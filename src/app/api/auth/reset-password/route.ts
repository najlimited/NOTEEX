
import{NextResponse}from"next/server";import bcrypt from"bcryptjs";import{sql}from"@/lib/db";import{hashToken}from"@/lib/email-tokens";
export async function POST(req:Request){
 try{
  const d=await req.json(),token=String(d.token??""),password=String(d.password??"");
  if(!/^[a-f0-9]{64}$/.test(token)||password.length<8||password.length>128)return NextResponse.json({error:"রিসেট লিংক বা নতুন পাসওয়ার্ড সঠিক নয়।"},{status:400});
  const rows=await sql()`SELECT id,user_id FROM password_reset_tokens WHERE token_hash=${hashToken(token)} AND used_at IS NULL AND expires_at>NOW() LIMIT 1`;
  if(!rows[0])return NextResponse.json({error:"রিসেট লিংক মেয়াদোত্তীর্ণ বা ইতিমধ্যে ব্যবহার করা হয়েছে।"},{status:400});
  const passwordHash=await bcrypt.hash(password,12);
  await sql()`UPDATE users SET password_hash=${passwordHash} WHERE id=${String(rows[0].user_id)}`;
  await sql()`UPDATE password_reset_tokens SET used_at=NOW() WHERE user_id=${String(rows[0].user_id)} AND used_at IS NULL`;
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"পাসওয়ার্ড পরিবর্তন করা যায়নি।"},{status:503})}
}
