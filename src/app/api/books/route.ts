import {NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import {sql} from "@/lib/db";
import {currentUser} from "@/lib/auth";

export async function GET(req:Request){
 const user=await currentUser();
 if(!user)return NextResponse.json({error:"প্রথমে লগইন করুন"},{status:401});
 const bookId=new URL(req.url).searchParams.get("bookId");
 try{
  if(bookId){
   const books=await sql()`SELECT id,title,visibility,owner_id FROM saved_books WHERE id=${bookId} AND (owner_id=${String(user.id)} OR visibility='public') LIMIT 1`;
   if(!books[0])return NextResponse.json({error:"বই পাওয়া যায়নি"},{status:404});
   const pages=await sql()`SELECT p.id AS post_id,p.body,p.created_at,u.username,u.display_name,sbp.saved_at FROM saved_book_pages sbp JOIN posts p ON p.id=sbp.post_id JOIN users u ON u.id=p.user_id JOIN saved_books b ON b.id=sbp.book_id WHERE sbp.book_id=${bookId} AND (b.owner_id=${String(user.id)} OR u.profile_visibility='public') AND NOT EXISTS(SELECT 1 FROM user_blocks x WHERE (x.blocker_id=${String(user.id)} AND x.blocked_id=p.user_id) OR (x.blocker_id=p.user_id AND x.blocked_id=${String(user.id)})) ORDER BY sbp.saved_at ASC`;
   return NextResponse.json({book:books[0],pages});
  }
  const books=await sql()`SELECT b.id,b.title,b.visibility,b.created_at,b.updated_at,(SELECT COUNT(*)::int FROM saved_book_pages p WHERE p.book_id=b.id) AS page_count FROM saved_books b JOIN users owner ON owner.id=b.owner_id WHERE (b.owner_id=${String(user.id)} OR (b.visibility='public' AND owner.profile_visibility='public')) AND NOT EXISTS(SELECT 1 FROM user_blocks x WHERE (x.blocker_id=${String(user.id)} AND x.blocked_id=b.owner_id) OR (x.blocker_id=b.owner_id AND x.blocked_id=${String(user.id)})) ORDER BY b.updated_at DESC`;
  return NextResponse.json({books});
 }catch{return NextResponse.json({error:"বই লোড করা যায়নি; ডেটাবেস সেটআপ যাচাই করুন"},{status:503})}
}
export async function POST(req:Request){
 const user=await currentUser();if(!user)return NextResponse.json({error:"প্রথমে লগইন করুন"},{status:401});
 try{
  const d=await req.json();
  if(d.action==="create"){
   const title=String(d.title??"").trim();if(!title||title.length>100)return NextResponse.json({error:"বইয়ের নাম ১–১০০ অক্ষর দিন"},{status:400});
   const id=randomUUID();await sql()`INSERT INTO saved_books(id,owner_id,title,visibility) VALUES(${id},${String(user.id)},${title},'private')`;
   return NextResponse.json({ok:true,id});
  }
  if(d.action==="save"){
   const bookId=String(d.bookId??""),postId=String(d.postId??"");
   const owned=await sql()`SELECT id FROM saved_books WHERE id=${bookId} AND owner_id=${String(user.id)} LIMIT 1`;
   if(!owned[0])return NextResponse.json({error:"নিজের বই নির্বাচন করুন"},{status:403});
   const post=await sql()`SELECT p.id FROM posts p JOIN users owner ON owner.id=p.user_id WHERE p.id=${postId} AND (p.user_id=${String(user.id)} OR owner.profile_visibility='public') AND NOT EXISTS(SELECT 1 FROM user_blocks x WHERE (x.blocker_id=${String(user.id)} AND x.blocked_id=p.user_id) OR (x.blocker_id=p.user_id AND x.blocked_id=${String(user.id)})) LIMIT 1`;if(!post[0])return NextResponse.json({error:"পোস্ট পাওয়া যায়নি বা দেখার অনুমতি নেই"},{status:404});
   await sql()`INSERT INTO saved_book_pages(id,book_id,post_id) VALUES(${randomUUID()},${bookId},${postId}) ON CONFLICT(book_id,post_id) DO NOTHING`;
   await sql()`UPDATE saved_books SET updated_at=NOW() WHERE id=${bookId}`;
   return NextResponse.json({ok:true});
  }
  return NextResponse.json({error:"অজানা অনুরোধ"},{status:400});
 }catch{return NextResponse.json({error:"বই সংরক্ষণ করা যায়নি"},{status:400})}
}
export async function PATCH(req:Request){
 const user=await currentUser();if(!user)return NextResponse.json({error:"লগইন করুন"},{status:401});
 const d=await req.json(),id=String(d.id??""),visibility=String(d.visibility??"");
 if(!["private","public"].includes(visibility))return NextResponse.json({error:"ভিজিবিলিটি সঠিক নয়"},{status:400});
 const rows=await sql()`UPDATE saved_books SET visibility=${visibility},updated_at=NOW() WHERE id=${id} AND owner_id=${String(user.id)} RETURNING id`;
 return rows.length?NextResponse.json({ok:true}):NextResponse.json({error:"বই পাওয়া যায়নি"},{status:404});
}
