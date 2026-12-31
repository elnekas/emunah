import {naturalVoicePolicy as p,validHash} from './naturalVoicePolicy.ts';
export const freshNaturalBudget=()=>({version:1,spent:0,active:null,halted:false,attempts:0,seenNonces:[],seenReplies:[],users:{}});
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const validLease=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x);
export function validNaturalBudget(s){
 return s?.version===1 && integer(s.spent)&&integer(s.attempts)&&typeof s.halted==='boolean'&&
   Array.isArray(s.seenNonces)&&s.seenNonces.every(validHash)&&Array.isArray(s.seenReplies)&&s.seenReplies.every(validHash)&&
   s.users&&typeof s.users==='object'&&!Array.isArray(s.users)&&
   Object.entries(s.users).every(([k,v])=>validHash(k)&&integer(v.calls)&&integer(v.last))&&
   (s.active===null||(validLease(s.active?.leaseId)&&s.active.upper===p.reserveUnits));
}
const reject=(state,reason)=>({ok:false,state,reason});
export function reserveNaturalBudget(state,args,now){
 if(!validNaturalBudget(state)||state.halted)return reject(state,'budget_paused');
 if(state.active)return reject(state,'voice_busy');
 if(!args||!validLease(args.leaseId)||!validHash(args.userHash)||!validHash(args.nonceHash)||!validHash(args.replyHash)||
   !Number.isSafeInteger(args.chars)||args.chars<1||args.chars>p.maxChars||!integer(now))return reject(state,'request');
 if(state.seenNonces.includes(args.nonceHash)||state.seenReplies.includes(args.replyHash))return reject(state,'voice_already_requested');
 if(state.attempts>=p.maxAttempts||state.spent+p.reserveUnits>p.capUnits)return reject(state,'budget_paused');
 const before=state.users[args.userHash]||{calls:0,last:0};
 if(before.calls>=p.maxUserCalls||(before.calls>0&&now-before.last<p.minUserGapMs))return reject(state,'voice_rate');
 const next={...state,attempts:state.attempts+1,active:{leaseId:args.leaseId,upper:p.reserveUnits},
   seenNonces:[...state.seenNonces,args.nonceHash],seenReplies:[...state.seenReplies,args.replyHash],
   users:{...state.users,[args.userHash]:{calls:before.calls+1,last:now}}};
 return {ok:true,state:next};
}
export function settleNaturalBudget(state,args){
 if(!validNaturalBudget(state)||!state.active||!args||args.leaseId!==state.active.leaseId)return reject(state,'budget_paused');
 let spent=state.spent,halted=state.halted;
 if(args.kind==='charged'){
   if(!integer(args.units)||args.units===0||args.units>1000000000){spent+=state.active.upper;halted=true;}
   else {spent+=args.units;if(args.units>state.active.upper||spent>p.capUnits||args.halt===true)halted=true;}
 }else if(args.kind==='not_started'){
   // The caller certifies no generation request was initiated.
 }else if(args.kind==='halt_before_generation'){halted=true;}
 else if(args.kind==='ambiguous'){spent+=state.active.upper;halted=true;}
 else return reject(state,'budget_paused');
 return {ok:true,state:{...state,spent,halted,active:null}};
}
