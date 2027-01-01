import{NextResponse}from"next/server";import{sql}from"@/lib/db";import{currentUser}from"@/lib/auth";
export async function GET(){const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});try{
 const friends=await sql()`SELECT DISTINCT x.id,x.username,x.display_name,x.bio,x.is_verified FROM users x JOIN follows a ON a.following_id=x.id AND a.follower_id=${String(u.id)} JOIN follows b ON b.follower_id=x.id AND b.following_id=${String(u.id)} WHERE x.id<>${String(u.id)} ORDER BY x.display_name LIMIT 200`;
 const suggestions=await sql()`SELECT x.id,x.username,x.display_name,x.bio,x.is_verified FROM users x WHERE x.id<>${String(u.id)} AND NOT EXISTS(SELECT 1 FROM follows f WHERE f.follower_id=${String(u.id)} AND f.following_id=x.id) AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_id=${String(u.id)} AND b.blocked_id=x.id) OR (b.blocker_id=x.id AND b.blocked_id=${String(u.id)})) ORDER BY x.created_at DESC LIMIT 30`;
 return NextResponse.json({friends,suggestions});
 }catch{return NextResponse.json({error:"বন্ধু তালিকা লোড করা যায়নি"},{status:503})}}
