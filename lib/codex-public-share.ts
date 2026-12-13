import {createHash} from 'node:crypto';
export class PublicSnapshotError extends Error {}
export function parseCodexPublicSnapshot(raw:string){
 let snapshot:any;try{snapshot=JSON.parse(raw);}catch{throw new PublicSnapshotError('The public shared-thread response was not valid JSON.');}
 if(!snapshot||snapshot.version!==1||!Array.isArray(snapshot.turns)||!snapshot.turns.length)throw new PublicSnapshotError('This public shared-thread format is not supported.');
 const messages:{id:string;role:'user'|'assistant';content:string;sourcePosition:{turn:number;item:number};sourceType:string;sourcePhase?:string}[]=[];
 const auxiliary:Record<string,number>=Object.create(null);
 for(const [turnIndex,turn] of snapshot.turns.entries()){
  if(!turn||!Array.isArray(turn.items))throw new PublicSnapshotError('A shared turn is missing its source items.');
  for(const [itemIndex,item] of turn.items.entries()){
   if(!item||typeof item.type!=='string')throw new PublicSnapshotError('A shared source item is malformed.');
   let content:string|undefined,role:'user'|'assistant'='assistant';
   if(item.type==='userMessage'){
    role='user';if(!Array.isArray(item.content)||!item.content.length)throw new PublicSnapshotError('A shared user message has unsupported content.');
    if(item.content.some((part:any)=>!part||part.type!=='text'||typeof part.text!=='string'))throw new PublicSnapshotError('A shared user message contains non-text content. Use a reviewed export; no partial transcript was saved.');
    content=item.content.map((part:any)=>part.text).join('\n\n');
   }else if(item.type==='agentMessage'){
    if(typeof item.text!=='string')throw new PublicSnapshotError('A shared assistant message is missing its text.');content=item.text;
   }else{auxiliary[item.type]=(auxiliary[item.type]||0)+1;continue;}
   messages.push({id:`codex-turn-${turnIndex}-item-${itemIndex}`,role,content,sourcePosition:{turn:turnIndex,item:itemIndex},sourceType:item.type,...(typeof item.phase==='string'?{sourcePhase:item.phase}:{})});
  }
 }
 if(!messages.length)throw new PublicSnapshotError('The public snapshot contains no user or assistant messages.');
 return {title:typeof snapshot.title==='string'&&snapshot.title.trim()?snapshot.title:'Shared Codex conversation',model:'Codex — model not supplied',messages,sharedSnapshot:{kind:'codex-public-thread' as const,json:raw,sha256:createHash('sha256').update(raw).digest('hex')},limitations:[
  'Captured the public Codex shared snapshot, not a complete private account or hidden conversation. Original message text and order are preserved; attachments and original files are not downloaded.',
  'The shared snapshot supplies no original message IDs or creation dates. Message IDs are local positions (zero-based turn/item), not provider IDs. Multiple user text parts are separated by two newlines; exact parts remain in the original JSON.',
  Object.keys(auxiliary).length?'Additional shared activity is retained in the downloadable original JSON, not relabeled as conversation messages: '+Object.entries(auxiliary).map(([type,count])=>`${type}: ${count}`).join(', ')+'.':'The original public snapshot JSON is retained for source inspection.'
 ]};
}
