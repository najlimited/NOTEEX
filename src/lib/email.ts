
type EmailInput={to:string;subject:string;html:string;text:string};
export async function sendEmail(input:EmailInput){
 const key=process.env.RESEND_API_KEY;
 const from=process.env.RESEND_FROM_EMAIL;
 if(!key||!from) throw new Error("EMAIL_PROVIDER_NOT_CONFIGURED");
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({from,to:[input.to],subject:input.subject,html:input.html,text:input.text})});
 if(!response.ok){const detail=await response.text().catch(()=>"");throw new Error(`EMAIL_SEND_FAILED: ${response.status} ${detail.slice(0,300)}`)}
 return response.json();
}
