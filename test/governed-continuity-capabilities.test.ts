import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseConversationFile} from '../src/lib/importConversations';
import {buildReviewContext, analysisPrompt, parseAnalysis} from '../src/lib/ai-review';
import type {ConversationThread} from '../src/types';

function sources(): ConversationThread[] {
  return Array.from({length:100},(_,i)=>({id:`continuity-${i+1}`,title:`Synthetic chat ${i+1}`,capturedAt:'2026-11-30T00:00:00Z',model:'Synthetic fixture',messages:[{id:`message-${i+1}`,role:'user' as const,timestamp:`2026-11-${String(i%28+1).padStart(2,'0')}T12:00:00Z`,content:i===0?'  Preserve the reason: offline work needs a durable queue.\nconst enqueue = item => pending.push(item);\n':i===99?'Keep original IDs when replaying the queue so retries do not repeat a completed task.\nconst seen = new Set();':'Unselected synthetic source '+(i+1)}]}));
}
test('100 supported text chats retain exact text, order, role, time and separate source identities across import and JSON roundtrip',()=>{
 const originals=sources();const before=JSON.stringify(originals);const imported=parseConversationFile(before,'synthetic-library.json',[]);
 assert.equal(imported.length,100);
 for(let i=0;i<100;i++) {assert.equal(imported[i].title,originals[i].title);assert.equal(imported[i].messages[0].content,originals[i].messages[0].content);assert.equal(imported[i].messages[0].role,'user');assert.equal(imported[i].messages[0].timestamp,originals[i].messages[0].timestamp);}
 const restored=parseConversationFile(JSON.stringify(imported),'roundtrip.json',[]);assert.deepEqual(restored.map(t=>t.messages),imported.map(t=>t.messages));assert.equal(new Set(imported.map(t=>t.id)).size,100);assert.equal(JSON.stringify(originals),before);
});
test('chat 1 and 100 can be selected together with exact source links; synthetic cross-chat interpretation is accepted only with matching citations',async()=>{
 const chats=sources(),first=chats[0],last=chats[99];const context=await buildReviewContext(chats,[`${first.id}::${first.messages[0].id}`,`${last.id}::${last.messages[0].id}`],['themes','neighbors']);
 assert.deepEqual(context.threads.map(t=>t.id),[first.id,last.id]);assert.equal(context.threads[0].messages[0].content,first.messages[0].content);assert.equal(context.threads[1].messages[0].content,last.messages[0].content);assert.doesNotMatch(analysisPrompt(context),/Unselected synthetic source/);
 const report={schema:'chatgrab-analysis/1',contextId:context.id,contextDigest:context.digest,provider:'ChatGPT',narrative:'Synthetic reviewer proposes combining a durable queue and retry IDs.',findings:[{id:'connection',type:'neighbors',title:'Possible idempotent offline queue',context:'The two selected sources describe queueing and repeat protection.',interpretation:'Combining them may support safe offline retries; no integrated code has been executed.',status:'supported',evidence:[{threadId:first.id,messageId:first.messages[0].id,excerpt:'offline work needs a durable queue.'},{threadId:last.id,messageId:last.messages[0].id,excerpt:'Keep original IDs when replaying the queue'}]}],limitations:['Synthetic authored review, not an actual ChatGPT inference or proof the proposed code works.']};
 assert.equal(parseAnalysis(JSON.stringify(report),context).findings[0].evidence.length,2);
 const bad=structuredClone(report);bad.findings[0].evidence[1].excerpt='This combined mechanism was successfully implemented.';assert.throws(()=>parseAnalysis(JSON.stringify(bad),context),/quotation/);
 const changed=sources();changed[99].messages[0].content+=' Changed source.';const next=await buildReviewContext(changed,[`${first.id}::${first.messages[0].id}`,`${last.id}::${last.messages[0].id}`],['themes','neighbors']);assert.throws(()=>parseAnalysis(JSON.stringify(report),next),/another context/);
});
test('oversized multi-chat review is explicitly refused without silently truncating any original',async()=>{
 const chats=sources(),before=JSON.stringify(chats);await assert.rejects(buildReviewContext(chats,chats.map(t=>`${t.id}::${t.messages[0].id}`),['neighbors']),/1–40/);assert.equal(JSON.stringify(chats),before);
});
