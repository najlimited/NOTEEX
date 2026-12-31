
import{createHash,randomInt,randomBytes}from"node:crypto";
export function hashToken(value:string){return createHash("sha256").update(value).digest("hex")}
export function newEmailCode(){return String(randomInt(0,1000000)).padStart(6,"0")}
export function newResetToken(){return randomBytes(32).toString("hex")}
export function safeEqualHash(value:string,expected:string){return hashToken(value)===expected}
