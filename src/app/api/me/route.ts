import {NextResponse} from "next/server";import {currentUser} from "@/lib/auth";
export async function GET(){const user=await currentUser();if(!user)return NextResponse.json({user:null});const allowed=(process.env.ADMIN_EMAILS??"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean);return NextResponse.json({user:{...user,isAdmin:allowed.includes(String(user.email??"").toLowerCase())}})}
