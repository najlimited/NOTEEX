
import{NextResponse}from"next/server";import{sql}from"@/lib/db";
export async function GET(){
 try{const rows=await sql()`SELECT setting_value FROM app_settings WHERE setting_key='brand_logo_data_url' LIMIT 1`;return NextResponse.json({logo:rows[0]?.setting_value??null})}
 catch{return NextResponse.json({logo:null,error:"Brand settings unavailable"},{status:503})}
}
