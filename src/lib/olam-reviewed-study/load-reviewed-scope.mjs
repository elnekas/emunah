import {ASSET_LOCK} from './asset-lock.mjs';
import {createVerifiedVerseAwareOverlay} from './verse-aware-overlay.mjs';
import {createNativeDialogueScope} from './host-scope-reference.mjs';
import {prepareNativeReviewedTurn} from './native-wire-reference.mjs';

// No query, conversation or visitor identifier leaves this app; only two fixed static assets.
const ROOT='/olam-katan/reviewed-study-v1/';
export const supportsReviewedStudy=id=>typeof id==='string'&&id!=='scope'&&!id.startsWith('scope-')&&Object.hasOwn(ASSET_LOCK,id);
export async function loadReviewedScope(personaId,nativeFns,{signal}={}) {
  if(!supportsReviewedStudy(personaId))throw new Error('No reviewed study shelf');
  const names=['wrapLedgerCitationTurn','offeredLedgerIds','readLedgerCitationReply','annotateLedgerMessages'];
  if(names.some(n=>typeof nativeFns?.[n]!=='function'))throw new Error('Missing native citation reader');
  async function load(key){
    const [file,size,digest]=ASSET_LOCK[key];
    const res=await fetch(ROOT+file,{signal,mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
    if(!res.ok||res.redirected)throw new Error('Reviewed reading unavailable');
    const bytes=new Uint8Array(await res.arrayBuffer());
    if(bytes.byteLength!==size)throw new Error('Incomplete reviewed reading');
    return [bytes,digest];
  }
  const [[scopeBytes,scopeSha256],[overlayBytes,overlaySha256]]=await Promise.all([load(['aharon','yehoshua','yehudah','noach','yaakov'].includes(personaId)?'scope-'+personaId:'scope'),load(personaId)]);
  const overlay=await createVerifiedVerseAwareOverlay({scopeBytes,scopeSha256,shelves:[{personaId,overlayBytes,overlaySha256}]});
  if(signal?.aborted)throw new Error('Study cancelled');
  return createNativeDialogueScope({overlay,nativeWrap:nativeFns.wrapLedgerCitationTurn,wire:prepareNativeReviewedTurn,
    offeredIds:nativeFns.offeredLedgerIds,readReply:nativeFns.readLedgerCitationReply,annotateNative:nativeFns.annotateLedgerMessages});
}
