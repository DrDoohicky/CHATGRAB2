import {runLab,evaluateReturnedReview} from '../verification/continuity-lab';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
const args=process.argv.slice(2),value=(name:string)=>{const i=args.indexOf(name);return i<0?undefined:args[i+1];};
const out=resolve(value('--out')||'evidence/continuity-lab/'+new Date().toISOString().replace(/[:.]/g,'-'));
// Evaluation uses the original saved packet so regenerated random packet IDs never invalidate a genuine response.
if(args.includes('--response')){
 if(!value('--out'))throw Error('Use --out with the original packet directory when checking an actual response.');
 const raw=await readFile(value('--response')!,'utf8'),context=JSON.parse(await readFile(join(out,'review-context.json'),'utf8'));
 const result=evaluateReturnedReview(raw,context);await writeFile(join(out,'actual-ai-review-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}else{const report=await runLab(out);console.log(`${report.sourceValidation}: ${report.checks.filter(c=>c.status==='PASS').length}/${report.checks.length} local checks. Actual AI review: NOT RUN.\nReport: ${join(out,'report.html')}`);if(report.sourceValidation!=='PASS')process.exitCode=1;}
