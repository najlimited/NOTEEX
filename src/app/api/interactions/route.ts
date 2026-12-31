import{NextResponse}from"next/server";import{randomUUID}from"node:crypto";import{sql}from"@/lib/db";import{currentUser}from"@/lib/auth";
async function visiblePost(postId:string,userId:string){
 const rows=await sql()`SELECT p.id FROM posts p JOIN users owner ON owner.id=p.user_id WHERE p.id=${postId} AND (p.user_id=${userId} OR owner.profile_visibility='public') AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_id=${userId} AND b.blocked_id=p.user_id) OR (b.blocker_id=p.user_id AND b.blocked_id=${userId})) LIMIT 1`;
 return rows.length>0;
}
export async function GET(req:Request){
 const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});
 const postId=new URL(req.url).searchParams.get("postId");if(!postId)return NextResponse.json({error:"postId প্রয়োজন"},{status:400});
 try{if(!await visiblePost(postId,String(u.id)))return NextResponse.json({error:"পোস্টটি পাওয়া যায়নি বা দেখার অনুমতি নেই"},{status:404});
 const[likes,comments]=await Promise.all([sql()`SELECT user_id FROM post_likes WHERE post_id=${postId}`,sql()`SELECT c.id,c.body,c.created_at,u.username,u.display_name FROM post_comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=${postId} AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_id=${String(u.id)} AND b.blocked_id=c.user_id) OR (b.blocker_id=c.user_id AND b.blocked_id=${String(u.id)})) ORDER BY c.created_at ASC`]);
 return NextResponse.json({liked:likes.some(x=>String(x.user_id)===String(u.id)),likes:likes.length,comments});
 }catch{return NextResponse.json({error:"ইন্টারঅ্যাকশন লোড করা যায়নি"},{status:503})}
}
export async function POST(req:Request){
 const u=await currentUser();if(!u)return NextResponse.json({error:"প্রথমে লগইন করুন"},{status:401});
 try{const d=await req.json(),postId=String(d.postId??"");
 if(d.action==="like"||d.action==="comment"){
  if(!postId||!await visiblePost(postId,String(u.id)))return NextResponse.json({error:"পোস্টটি পাওয়া যায়নি বা দেখার অনুমতি নেই"},{status:404});
  if(d.action==="like"){const rows=await sql()`SELECT user_id FROM post_likes WHERE post_id=${postId} AND user_id=${String(u.id)}`;if(rows.length)await sql()`DELETE FROM post_likes WHERE post_id=${postId} AND user_id=${String(u.id)}`;else await sql()`INSERT INTO post_likes(post_id,user_id) VALUES(${postId},${String(u.id)})`;return NextResponse.json({liked:!rows.length})}
  const body=String(d.body??"").trim();if(!body||body.length>2000)return NextResponse.json({error:"কমেন্ট ১–২০০০ অক্ষরের হতে হবে"},{status:400});
  await sql()`INSERT INTO post_comments(id,post_id,user_id,body) VALUES(${randomUUID()},${postId},${String(u.id)},${body})`;return NextResponse.json({ok:true});
 }
 if(d.action==="follow"){
  const target=String(d.username??"").trim().toLowerCase();const rows=await sql()`SELECT id,profile_visibility FROM users WHERE username=${target} LIMIT 1`;
  if(!rows[0]||String(rows[0].id)===String(u.id))return NextResponse.json({error:"সদস্য পাওয়া যায়নি"},{status:404});
  const peer=String(rows[0].id);const blocked=await sql()`SELECT 1 FROM user_blocks WHERE (blocker_id=${String(u.id)} AND blocked_id=${peer}) OR (blocker_id=${peer} AND blocked_id=${String(u.id)}) LIMIT 1`;
  if(blocked.length)return NextResponse.json({error:"ব্লক করা সদস্যকে Follow করা যাবে না"},{status:403});
  const exists=await sql()`SELECT follower_id FROM follows WHERE follower_id=${String(u.id)} AND following_id=${peer}`;
  if(exists.length){await sql()`DELETE FROM follows WHERE follower_id=${String(u.id)} AND following_id=${peer}`;return NextResponse.json({following:false})}
  if(rows[0].profile_visibility==="private"){const pending=await sql()`SELECT id,status FROM follow_requests WHERE requester_id=${String(u.id)} AND target_id=${peer} LIMIT 1`;if(pending[0]?.status==="pending")return NextResponse.json({following:false,requested:true});await sql()`INSERT INTO follow_requests(id,requester_id,target_id,status,created_at,updated_at) VALUES(${randomUUID()},${String(u.id)},${peer},'pending',NOW(),NOW()) ON CONFLICT(requester_id,target_id) DO UPDATE SET status='pending',updated_at=NOW()`;return NextResponse.json({following:false,requested:true})}
  await sql()`INSERT INTO follows(follower_id,following_id) VALUES(${String(u.id)},${peer})`;return NextResponse.json({following:true});
 }
 return NextResponse.json({error:"অজানা action"},{status:400});
 }catch{return NextResponse.json({error:"অনুরোধ সম্পন্ন করা যায়নি"},{status:503})}
}
