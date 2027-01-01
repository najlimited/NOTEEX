import{NextResponse}from"next/server";import{randomUUID}from"node:crypto";import{sql}from"@/lib/db";import{currentUser}from"@/lib/auth";
export async function GET(req:Request){
 const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});
 const peer=new URL(req.url).searchParams.get("with");
 if(!peer){const rows=await sql()`SELECT DISTINCT ON (peer) peer,username,display_name,body,created_at,(SELECT COUNT(*) FROM messages unread WHERE unread.sender_id=x.peer AND unread.recipient_id=${String(u.id)} AND unread.read_at IS NULL) AS unread_count FROM (SELECT CASE WHEN m.sender_id=${String(u.id)} THEN m.recipient_id ELSE m.sender_id END peer,CASE WHEN m.sender_id=${String(u.id)} THEN ru.username ELSE su.username END username,CASE WHEN m.sender_id=${String(u.id)} THEN ru.display_name ELSE su.display_name END display_name,m.body,m.created_at FROM messages m JOIN users su ON su.id=m.sender_id JOIN users ru ON ru.id=m.recipient_id WHERE (m.sender_id=${String(u.id)} OR m.recipient_id=${String(u.id)}) AND NOT EXISTS(SELECT 1 FROM user_blocks b WHERE (b.blocker_id=${String(u.id)} AND b.blocked_id=CASE WHEN m.sender_id=${String(u.id)} THEN m.recipient_id ELSE m.sender_id END) OR (b.blocker_id=CASE WHEN m.sender_id=${String(u.id)} THEN m.recipient_id ELSE m.sender_id END AND b.blocked_id=${String(u.id)}))) x ORDER BY peer,created_at DESC`;return NextResponse.json({conversations:rows})}
 const target=await sql()`SELECT id FROM users WHERE username=${peer.trim().toLowerCase()} LIMIT 1`;if(!target[0])return NextResponse.json({messages:[]});const peerId=String(target[0].id);
 const blocked=await sql()`SELECT 1 FROM user_blocks WHERE (blocker_id=${String(u.id)} AND blocked_id=${peerId}) OR (blocker_id=${peerId} AND blocked_id=${String(u.id)}) LIMIT 1`;if(blocked.length)return NextResponse.json({error:"এই সদস্যের সঙ্গে চ্যাট ব্লক করা আছে",messages:[]},{status:403});
 await sql()`UPDATE messages SET delivered_at=COALESCE(delivered_at,NOW()),read_at=COALESCE(read_at,NOW()) WHERE sender_id=${peerId} AND recipient_id=${String(u.id)} AND read_at IS NULL`;
 const rows=await sql()`SELECT m.id,m.body,m.created_at,m.delivered_at,m.read_at,m.sender_id,u.username FROM messages m JOIN users u ON u.id=m.sender_id WHERE (m.sender_id=${String(u.id)} AND m.recipient_id=${peerId}) OR (m.recipient_id=${String(u.id)} AND m.sender_id=${peerId}) ORDER BY m.created_at ASC LIMIT 200`;return NextResponse.json({messages:rows});
}
export async function POST(req:Request){
 const u=await currentUser();if(!u)return NextResponse.json({error:"প্রথমে লগইন করুন"},{status:401});
 try{const d=await req.json(),to=String(d.to??"").trim().toLowerCase(),body=String(d.body??"").trim();
 if(!body||body.length>4000)return NextResponse.json({error:"মেসেজ ১–৪০০০ অক্ষরের হতে হবে"},{status:400});
 const rows=await sql()`SELECT id FROM users WHERE username=${to} LIMIT 1`;if(!rows[0]||String(rows[0].id)===String(u.id))return NextResponse.json({error:"প্রাপক পাওয়া যায়নি"},{status:404});
 const peerId=String(rows[0].id),blocked=await sql()`SELECT 1 FROM user_blocks WHERE (blocker_id=${String(u.id)} AND blocked_id=${peerId}) OR (blocker_id=${peerId} AND blocked_id=${String(u.id)}) LIMIT 1`;
 if(blocked.length)return NextResponse.json({error:"এই সদস্যের সঙ্গে মেসেজ আদান-প্রদান বন্ধ আছে"},{status:403});
 const inserted=await sql()`INSERT INTO messages(id,sender_id,recipient_id,body) VALUES(${randomUUID()},${String(u.id)},${peerId},${body}) RETURNING id,created_at`;
 return NextResponse.json({ok:true,status:"sent",delivered:false,message:inserted[0]});
 }catch{return NextResponse.json({error:"মেসেজ পাঠানো যায়নি"},{status:503})}
}
