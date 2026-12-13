import {createHash} from 'node:crypto';
import fetchShare from '../api/fetch-share.js';
import {classifyPublicShareURL} from './share-url.js';
export async function captureSharedConversation(shareUrl:string){
 if(!classifyPublicShareURL(shareUrl))return {isError:true,content:[{type:'text' as const,text:'Choose a supported HTTPS ChatGPT Share link. No source was fetched or saved.'}]};
 let status=500,result:any;const res:any={setHeader(){},status(n:number){status=n;return this;},json(v:any){result=v;return this;}};
 await fetchShare({method:'POST',body:{url:shareUrl}},res);
 if(!result?.success||!result.data?.messages?.length)return {isError:true,content:[{type:'text' as const,text:result?.error||'The source could not be captured. No receipt or saved record was created.'}],structuredContent:{schema:'chatgrab-share-failure/1',status,code:result?.code||'CAPTURE_FAILED',saved:false}};
 const source=result.data,sourceJson=JSON.stringify(source);const sourceSha256=createHash('sha256').update(sourceJson).digest('hex');
 const receiptId=createHash('sha256').update(JSON.stringify([source.sourceUrl,source.messages])).digest('hex');
 return {content:[{type:'text' as const,text:`Captured ${source.messages.length} available text messages for review. Download the captured source in the panel. It is not automatically saved to a private library; attachments may be missing.`}],structuredContent:{schema:'chatgrab-share-capture/1',source,sourceSha256,receipt:{id:receiptId,availableTextMessages:source.messages.length,sourceMessageIdsIncluded:source.sharedSnapshot?.kind!=='codex-public-thread',...(source.sharedSnapshot?.kind==='codex-public-thread'?{localSourcePositionsIncluded:true}:{}),idProvenance:source.sharedSnapshot?.kind==='codex-public-thread'?'Local zero-based turn/item positions; original provider message IDs were not supplied.':'Parser retains provided IDs; legacy missing IDs require disclosed local fallbacks.',textOnly:true,librarySaved:false},limitations:source.limitations||[]}};
}
