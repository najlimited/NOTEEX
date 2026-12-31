
"use client";
import{useEffect,useState}from"react";
export default function ResetPasswordPage(){
 const[token,setToken]=useState("");
 const[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{setToken(new URLSearchParams(window.location.search).get("token")??"")},[]);
 async function submit(e:React.FormEvent){e.preventDefault();if(password!==confirm){setMessage("দুইটি পাসওয়ার্ড মিলছে না।");return}setBusy(true);try{const r=await fetch("/api/auth/reset-password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token,password})});const d=await r.json();if(!r.ok)throw new Error(d.error||"পাসওয়ার্ড পরিবর্তন করা যায়নি");setMessage("পাসওয়ার্ড পরিবর্তন হয়েছে। এখন লগইন করতে পারবেন।")}catch(error){setMessage(error instanceof Error?error.message:"অনুরোধ সম্পন্ন হয়নি")}finally{setBusy(false)}}
 return <main className="shell authgate"><header><a className="brand" href="/">NOteex</a><span className="tagline">YOUR WORDS. YOUR WORLD.</span></header><section className="authgatepanel"><div className="eyebrow">ACCOUNT SECURITY</div><h1>নতুন পাসওয়ার্ড দিন</h1><form className="authgateform" onSubmit={submit}><input type="password" minLength={8} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" required/><input type="password" minLength={8} maxLength={128} value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="পাসওয়ার্ড আবার লিখুন" required/><button disabled={busy||!token}>{busy?"অপেক্ষা করুন…":"পাসওয়ার্ড পরিবর্তন করুন"}</button>{message&&<p className="feedback">{message}</p>}<a href="/">লগইন পেজে ফিরে যান</a></form></section></main>
}
