// Explicit, reversible local book study. No ordinary conversation is routed through this module.
import {readEdition} from './nefesh-edition.mjs';
import {wrapLedgerCitationTurn,offeredLedgerIds} from '../olam-katan-ledger-citations.js';
const ROLE='nefesh-hachaim', WORK='nefesh-hachayim', AUTHOR='chaim-of-volozhin';
const ROOT='/olam-katan/nefesh-study-v1/';
const owners=new WeakMap();
export const hasNefeshStudyOwner=(catalog,role,id,figure)=>role==='beit-midrash'&&id===ROLE&&figure?.id===ROLE&&
  Array.isArray(catalog?.mefarshim)&&catalog.mefarshim.some(m=>m===figure&&m.id===ROLE);
export async function loadNefeshEdition({signal}={}){
  const bytes=async (name,max)=>{const res=await fetch(ROOT+name,{signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
    if(!res.ok||Number(res.headers.get('content-length'))>max)throw Error('Edition unavailable');const b=await res.arrayBuffer();
    if(b.byteLength>max)throw Error('Edition too large');return b;};
  const [source,edition]=await Promise.all([bytes('source-he.json',633854),bytes('edition.json',1174)]);
  if(signal?.aborted)throw Error('Study closed');
  const checked=await readEdition(source,edition);if(signal?.aborted)throw Error('Study closed');
  return Object.freeze({meta:checked.meta,sections:checked.sections,newSession(){
    const r=checked.newSession();let t=null;
    const clear=()=>{if(t)owners.delete(t);t=null;};
    return Object.freeze({...r,enter(args){clear();t=r.enter(args);if(t)owners.set(t,args.account);return t;},leave(){clear();r.leave();}});
  }});
}
export function createSageScope({reader,ticket,reading,accountId,lang}){
  if(!reader||!ticket||owners.get(ticket)!==accountId||!reading?.studyEligible||reading.meta?.personaId!==ROLE||reading.meta?.authorId!==AUTHOR||
     reading.meta?.work!=='Nefesh HaChayim'||!['en','es','he'].includes(lang)||typeof accountId!=='string'||!accountId.trim())return null;
  const receipt=reader.submit(ticket,reading,'explicit-study-submit');if(!receipt)return null;
  const row=Object.freeze({id:'nefesh-'+reading.sectionIndex+'-'+reading.chapter+'-'+reading.paragraph+'-w'+reading.window,
    personaIds:[ROLE],parshaIds:[],kind:'work',author:reading.meta.author,ref:reading.ref,hebrew:reading.text,
    version:reading.meta.version,license:reading.meta.license,url:reading.url});
  const probe=reading.text.match(/(?:^|(?<=\s))(?=[^\s]*[א-ת])\S+\s+(?=[^\s]*[א-ת])\S+\s+(?=[^\s]*[א-ת])\S+(?=\s|$)/u)?.[0];
  const checked=()=>probe&&reader.verify(ticket,receipt,reading.id,probe);if(!checked())return null;
  const epoch=Object.freeze({kind:'study-passage',identity:Object.freeze({mode:'mefaresh',id:ROLE,lang,accountId}),selection:Object.freeze({stage:null,ref:row.ref,sourceId:row.id,work:WORK,window:reading.window,section:reading.section})});
  let live=true,request=null,conv=null,prepared=null,sent=false,revision=0,serial=0;const offered=new Map();
  const current=r=>live&&!!r&&r===request&&!!checked();
  const same=(e,id)=>live&&e===epoch&&id===conv&&!!conv&&!!checked();
  const scope={
    begin(e){if(!live||e!==epoch||request||!checked())return null;sent=false;prepared=null;return request=Object.freeze({index:++serial,epoch});},
    current,
    bind(r,id){if(!current(r)||typeof id!=='string'||!id||(conv&&conv!==id))return false;conv=id;return true;},
    prepare(r,args){
      if(!current(r)||!conv||prepared||typeof args?.message!=='string')return null;
      const ground={mode:'mefaresh',preferred_language:{en:'English',es:'Spanish',he:'Hebrew'}[lang],mefaresh:{name:'Rabbi Chaim of Volozhin',work:'Nefesh HaChayim'},reviewed_study_focus:{reference:row.ref,excerpt:reading.window,of:reading.windowCount,
       instruction:'Be a warm study partner in this author’s educational voice. Focus on this particular original Hebrew passage; other books and historical scenes are not in scope. Distinguish an interpretation or application from what the text states. A verse, another teacher, or dialogue quoted within the work is not the author speaking about his own life. Never invent a quote, translation or attribution. The reader can read the original beside the reply.'}};
      const phraseProtocol='In a passage-study reply only, to show a source quotation add [[NH_QUOTE:three to sixteen exact consecutive Hebrew words from the offered excerpt]]. Keep quotation evidence in this note rather than quoting from memory in the reply. This annotation is optional; speak naturally even without it. For this separate reading, do not use OK_SRC tags: an identifier alone does not authenticate a quotation. Never label translated or imagined dialogue as the words of the Hebrew original.';
      const wrapped=wrapLedgerCitationTurn({grounding:'<grounding_context>\n'+JSON.stringify(ground)+'\n</grounding_context>',message:args.message,sources:[row]});
      if(!wrapped)return null;const payload=wrapped.replace(/<ok_citation_protocol>[\s\S]*?<\/ok_citation_protocol>/u,()=>'<ok_citation_protocol>\n'+phraseProtocol+'\n</ok_citation_protocol>');
      prepared=Object.freeze({status:'reviewed-additions',sources:[row],added:[row],payload});return prepared;
    },
    commit(r,id,p){if(!current(r)||id!==conv||p!==prepared||!p||sent||JSON.stringify(offeredLedgerIds(p.payload))!==JSON.stringify([row.id]))return false;
      offered.set(p.payload,receipt);sent=true;return true;},
    annotate(e,id,messages){if(!same(e,id))return null;let authorize=false;
      return messages.map(m=>{if(m.role==='user'){authorize=offered.get(m.content)===receipt;return {...m,ledgerSources:[]};}
        if(m.role!=='assistant'||typeof m.content!=='string')return {...m,ledgerSources:[]};
        let matched=null;let content=m.content.replace(/\[\[(NH_QUOTE|RL_QUOTE|OK_SRC)\s*:\s*([^\]\r\n]*?)(?:\]\]|\](?=$)|$)/giu,(all,tag,phrase)=>{
          if(authorize&&!matched&&tag.toUpperCase()==='NH_QUOTE'&&all.endsWith(']]'))matched=reader.verify(ticket,receipt,reading.id,phrase.trim());
          return '';});
        // Strip incomplete or malformed protocol instead of rendering internal notation while streaming.
        content=content.replace(/\[\[(?:NH_QUOTE|RL_QUOTE|OK_SRC)\b[^\n]*(?:\n|$)/giu,'').replace(/<ok_(?:citation_protocol|ledger_offer)>[\s\S]*?(?:<\/ok_(?:citation_protocol|ledger_offer)>|$)/giu,'');
        for(const prefix of ['[[NH_QUOTE:','[[RL_QUOTE:','[[OK_SRC:']){for(let n=prefix.length;n>=1;n--)if(content.toUpperCase().endsWith(prefix.slice(0,n))){content=content.slice(0,-n);break;}}
        return {...m,content:content.trim(),ledgerSources:matched?[{...row,hebrew:matched.quote}]:[]};});},
    subscription(e,id){if(!same(e,id))return false;revision++;return true;},
    beginRead(r,id){return current(r)&&id===conv?Object.freeze({r,id,revision}):null;},
    acceptRead(x){return !!x&&current(x.r)&&x.id===conv&&x.revision===revision;},
    finish(r){if(!current(r))return false;request=null;prepared=null;sent=false;return true;},
    close(e){if(!live||e!==epoch)return false;live=false;request=null;conv=null;offered.clear();reader.leave();return true;}
  };
  return Object.freeze({scope:Object.freeze(scope),epoch});
}
