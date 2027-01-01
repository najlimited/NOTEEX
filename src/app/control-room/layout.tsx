import{redirect,notFound}from"next/navigation";import{currentUser}from"@/lib/auth";
function allowed(email:string){const primary=(process.env.FOUNDER_EMAIL??(process.env.ADMIN_EMAILS??"").split(",")[0]??"").trim().toLowerCase();return !!primary&&primary===email.toLowerCase()}
export default async function ControlRoomLayout({children}:{children:React.ReactNode}){const user=await currentUser();if(!user)redirect("/?access=control-room");if(!allowed(String(user.email??"")))notFound();return <>{children}</>}
