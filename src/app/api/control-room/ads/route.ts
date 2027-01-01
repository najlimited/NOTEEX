import{NextResponse}from"next/server";import{currentUser}from"@/lib/auth";import{sql}from"@/lib/db";
function founder(email:string){const primary=(process.env.FOUNDER_EMAIL??(process.env.ADMIN_EMAILS??"").split(",")[0]??"").trim().toLowerCase();return !!primary&&primary===email.toLowerCase()}
export async function GET(){const u=await currentUser();if(!u)return NextResponse.json({error:"লগইন করুন"},{status:401});if(!founder(String(u.email??"")))return NextResponse.json({error:"শুধু Founder অনুমোদিত"},{status:403});try{return NextResponse.json({ads:await sql()`SELECT * FROM site_ads ORDER BY created_at DESC`})}catch{return NextResponse.json({error:"Ads migration চালু হয়নি"},{status:503})}}
export{POST,DELETE}from"@/app/api/ads/route";
