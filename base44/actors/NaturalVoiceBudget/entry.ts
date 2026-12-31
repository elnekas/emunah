import {Actor,ActorError} from 'base44:runtime/actors';
import {freshNaturalBudget,validNaturalBudget,reserveNaturalBudget,settleNaturalBudget} from '../../shared/naturalVoiceBudget.ts';
import {naturalVoicePolicy as p} from '../../shared/naturalVoicePolicy.ts';

// Only narrowly scoped backend service calls can reserve credits. No public
// socket, no caller-selected quota room, no reset and no real dialogue stored.
export default class NaturalVoiceBudget extends Actor {
 static callable=['reserve','settle','status'];
 state=null;
 poisoned=false;
 queue=Promise.resolve();
 async handleStart(){
  try{
   const saved=await this.storage.get('state');
   this.state=saved===undefined||saved===null?freshNaturalBudget():saved;
   if(!validNaturalBudget(this.state))this.poisoned=true;
  }catch{this.poisoned=true;}
 }
 handleConnect(conn){conn.reject(4003,'Forbidden');}
 async status(_args,{identity}){
  if(identity?.type!=='service')throw new ActorError(403,'Forbidden');
  await this.queue;
  const s=this.state;
  return {available:!this.poisoned&&validNaturalBudget(s)&&!s.halted&&!s.active&&s.attempts<p.maxAttempts&&s.spent+p.reserveUnits<=p.capUnits};
 }
 async reserve(args,{identity}){
  if(identity?.type!=='service')throw new ActorError(403,'Forbidden');
  return this.serial(()=>reserveNaturalBudget(this.state,args,Date.now()));
 }
 async settle(args,{identity}){
  if(identity?.type!=='service')throw new ActorError(403,'Forbidden');
  return this.serial(()=>settleNaturalBudget(this.state,args));
 }
 serial(step){
  const run=this.queue.then(async()=>{
   if(this.poisoned||!this.state)return {ok:false,reason:'budget_paused'};
   const result=step();if(!result.ok)return {ok:false,reason:result.reason};
   // Persist admission/settlement before returning. A failed/ambiguous write
   // never allows another paid request from this actor instance.
   try{await this.storage.put('state',result.state);this.state=result.state;}
   catch{this.poisoned=true;return {ok:false,reason:'budget_paused'};}
   return {ok:true};
  }).catch(()=>{this.poisoned=true;return {ok:false,reason:'budget_paused'};});
  this.queue=run.then(()=>{},()=>{});
  return run;
 }
}
