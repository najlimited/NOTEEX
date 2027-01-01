import {notFound,redirect} from "next/navigation";
import {currentUser} from "@/lib/auth";

function allowed(email:string){
  const primary=(process.env.FOUNDER_EMAIL??(process.env.ADMIN_EMAILS??"").split(",")[0]??"").trim().toLowerCase();
  return !!primary&&primary===email.toLowerCase();
}

export const metadata={title:"Private Control Room | NOTEEX",robots:{index:false,follow:false}};

export default async function ControlRoomPage(){
  const user=await currentUser();
  if(!user) redirect("/?access=control-room");
  if(!allowed(String(user.email??""))) notFound();
  return <main style={{minHeight:"100vh",background:"#0b1720",color:"#edf5f8",padding:"28px 18px",fontFamily:"Arial,sans-serif"}}>
    <section style={{maxWidth:920,margin:"0 auto"}}>
      <p style={{color:"#79c6dc",letterSpacing:2,fontSize:12,fontWeight:700}}>NOTEEX · PRIVATE MANAGEMENT</p>
      <h1 style={{fontSize:32,margin:"12px 0"}}>Control Room</h1>
      <p style={{color:"#b6c7ce",lineHeight:1.7}}>স্বাগতম, {user.display_name}। এটি শুধুমাত্র প্রধান Founder-এর জন্য ব্যক্তিগত প্রবেশদ্বার। এই পৃষ্ঠাটি সার্ভারে আপনার সেশন ও Founder allowlist যাচাই করে।</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14,marginTop:26}}>
        <a href="/?panel=admin" style={{padding:20,border:"1px solid #294454",borderRadius:14,color:"#eaf7fb",textDecoration:"none",background:"#122633"}}><b>Admin Console</b><p style={{color:"#b6c7ce",fontSize:13,lineHeight:1.6}}>বর্তমান সাইটের অ্যাডমিন কন্ট্রোল, ব্র্যান্ড ও মডারেশন।</p></a>
        <a href="/control-room/apis" style={{padding:20,border:"1px solid #294454",borderRadius:14,color:"#eaf7fb",textDecoration:"none",background:"#122633"}}><b>API Management · Founder Only</b><p style={{color:"#b6c7ce",fontSize:13,lineHeight:1.6}}>WhatsApp, custom API, access token ও service configuration নিরাপদে পরিচালনা করুন।</p></a>
        <a href="/control-room/ads" style={{padding:20,border:"1px solid #294454",borderRadius:14,color:"#eaf7fb",textDecoration:"none",background:"#122633"}}><b>Ads Management · Founder Only</b><p style={{color:"#b6c7ce",fontSize:13,lineHeight:1.6}}>বিজ্ঞাপন যোগ, সম্পাদনা, চালু/বন্ধ এবং ফিডে এলোমেলো প্রদর্শন নিয়ন্ত্রণ করুন।</p></a>
        <a href="/control-room/payments" style={{padding:20,border:"1px solid #294454",borderRadius:14,color:"#eaf7fb",textDecoration:"none",background:"#122633"}}><b>Payments & Purchase Management</b><p style={{color:"#b6c7ce",fontSize:13,lineHeight:1.6}}>bKash, Nagad, Binance Pay ও অন্যান্য পদ্ধতি; ব্যবহারকারীর ক্রয়-অনুরোধ যাচাই।</p></a>\n        <a href="/control-room/backup" style={{padding:20,border:"1px solid #294454",borderRadius:14,color:"#eaf7fb",textDecoration:"none",background:"#122633"}}><b>Database Backup</b><p style={{color:"#b6c7ce",fontSize:13,lineHeight:1.6}}>ডেটাবেসের JSON ব্যাকআপ ডাউনলোড করুন।</p></a>\n        <a href="https://vercel.com" style={{padding:20,border:"1px solid #294454",borderRadius:14,color:"#eaf7fb",textDecoration:"none",background:"#122633"}}><b>Deployment & Logs</b><p style={{color:"#b6c7ce",fontSize:13,lineHeight:1.6}}>অনুমোদিত Vercel ড্যাশবোর্ডে যান।</p></a>
      </div>
      <p style={{marginTop:28,color:"#91a8b2",fontSize:12,lineHeight:1.7}}>নিরাপত্তা: এই URL গোপন থাকা কোনো নিরাপত্তা নিয়ন্ত্রণ নয়। API-গুলোও সার্ভার-সাইডে অনুমতি যাচাই করে। টিমের পৃথক ভূমিকা ও সীমিত অনুমতি চালু করার আগে কাউকে Founder allowlist-এ যোগ করবেন না।</p>
      <a href="/" style={{display:"inline-block",marginTop:16,color:"#83d7ee"}}>← NOTEEX-এ ফিরে যান</a>
    </section>
  </main>;
}
