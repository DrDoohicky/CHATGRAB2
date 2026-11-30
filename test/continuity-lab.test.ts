import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {generateCorpus,runLab,evaluateReturnedReview} from '../verification/continuity-lab';

test('verification report exercises real modules, preserves packets and never promotes missing AI evidence',async()=>{
 const path=await mkdtemp(join(tmpdir(),'chatgrab-verification-'));
 try{const report=await runLab(path);assert.equal(report.sourceValidation,'PASS');assert.equal(report.checks.length,9);assert.equal((report.actualAIReview as any).status,'NOT_RUN');const original=await readFile(join(path,'review-context.json'),'utf8');await assert.rejects(runLab(path),/already contains/);assert.equal(await readFile(join(path,'review-context.json'),'utf8'),original);assert.ok((await readFile(join(path,'chatgpt-request.txt'),'utf8')).includes('lab-chat-100'));assert.doesNotMatch(await readFile(join(path,'chatgpt-request.txt'),'utf8'),/Distractor/);
 const context=JSON.parse(original);const empty={schema:'chatgrab-analysis/1',contextId:context.id,contextDigest:context.digest,provider:'ChatGPT',narrative:'No finding supplied.',findings:[],limitations:['Actual semantic review not established.']};const result=evaluateReturnedReview(JSON.stringify(empty),context);assert.equal(result.citesBothThreads,false);assert.equal(result.status,'REQUIRES_HUMAN_SEMANTIC_REVIEW');assert.equal(result.providerOrigin,'USER_SUPPLIED_NOT_AUTHENTICATED');assert.throws(()=>evaluateReturnedReview(JSON.stringify({...empty,contextDigest:'wrong'}),context),/another context/);
 }finally{await rm(path,{recursive:true,force:true});}
});
test('generated corpus is deterministic and bounded',()=>{assert.deepEqual(generateCorpus(),generateCorpus());assert.throws(()=>generateCorpus(1001),/4–1000/);assert.throws(()=>generateCorpus(3),/4–1000/);});
