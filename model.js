(function(root){
'use strict';
const courses={
  evidence:{title:'Professional Evidence & Reporting',skill:'Evidence-based reporting',level:'Foundation pathway',version:'1.0',modules:['Facts, claims and source trails','Document a professional decision','Prepare evidence for independent review'],about:'Learn to turn a workplace decision into a clear, evidence-backed record.',practical:'Write a fictional decision note. Include the decision, its source, and how a reviewer can verify it.'},
  review:{title:'Quality Review & Risk',skill:'Quality review',level:'Direct assessment available',version:'1.0',modules:['Recognise a material risk','Separate finding from recommendation','Prepare a corrective action'],about:'Identify genuine risks and make recommendations that can be independently checked.',practical:'Write a fictional risk finding. Include what you observed, the evidence, and the proposed next action.'}
};
const banks={
  evidence:[
  ['Basic','What makes a claim verifiable?',['A traceable source','Decorative formatting','A longer title','A confident tone'],0,'A source lets an independent reviewer retrace a claim.'],
  ['Basic','Where should you record the version you reviewed?',['Only in memory','Alongside the evidence','In the filename of a different file','Nowhere'],1,'Record the exact version next to the evidence.'],
  ['Basic','A missing value should be recorded as…',['Confirmed zero','A positive finding','Not available','An approved exception'],2,'Missing evidence is not the same as evidence of zero.'],
  ['Professional','An earlier report has an incorrect value. What should you do?',['Delete the history','Ignore the error','Overwrite without a note','Record a linked correction with a reason'],3,'A linked correction preserves the source and audit trail.'],
  ['Professional','A colleague gives you a private file. What is the first check?',['Permission and purpose','The font','How many people have it','The upload speed'],0,'Use evidence only with appropriate access and a defined purpose.'],
  ['Professional','Two approved requirements use the same activity. How should it count?',['Twice as work performed','Once as work, linked to both requirements','Never','Only to the older requirement'],1,'Link a single execution to both approved requirements.'],
  ['Excellence','What is the best evidence of a workplace outcome?',['A self-rating','A simulated exercise only','An attributable work record independently verified','A draft plan'],2,'Actual work requires attributable evidence and verification.'],
  ['Excellence','A milestone has 100% weighted progress but a mandatory signed check is missing. What now?',['Issue the certificate','Remove the requirement','Round the result down','Keep completion gated until the check is met'],3,'A mandatory gate is not replaced by weighted progress.'],
  ['Excellence','The evaluator contributed to a submission. What protects the result?',['Assign an independent reviewer','Let the author mark it','Make it anonymous without review','Skip the evidence check'],0,'Independence protects the assessment decision.'],
  ['Excellence','Two current sources disagree. What should the report do?',['Pick the newer one silently','State the conflict and route it for verification','Average everything','Delete both'],1,'Show the uncertainty and seek an authoritative resolution.']],
  review:[
  ['Basic','A risk statement should describe…',['An uncertain event and its consequence','A colour choice','A guaranteed outcome','Only a name'],0],['Basic','Which belongs next to a finding?',['A slogan','Supporting evidence','An unrelated file','An unsigned guess'],1],['Basic','A review result with no observations yet is…',['Excellent','Failed','Not assessed','Certified'],2],
  ['Professional','What makes corrective action measurable?',['A vague promise','A broad topic','A discussion only','An owner, deadline and testable outcome'],3],['Professional','What is the right response to disputed evidence?',['Verify the source and retain the dispute history','Delete it','Certify it immediately','Ask the subject to mark it'],0],['Professional','What should a reviewer separate?',['Nothing','The evidence, finding and recommendation','Two copies of the same record','The dates from their records'],1],
  ['Excellence','Two controls cover the same event. How should exposure be counted?',['Twice','Never','Once, with both controls linked','As a certainty'],2],['Excellence','A mandatory check is missing. What happens?',['Average it out','Ignore the rule','Publish immediately','Hold release until independently checked'],3],['Excellence','What makes revalidation independent?',['A reviewer not responsible for the original work','The same author signs again','Only an AI rating','The candidate marks it'],0],['Excellence','A low-risk improvement conflicts with a mandatory standard. What takes priority?',['The improvement','The mandatory standard','A weighted average','The cheapest path'],1]]
};
const practice=[['What belongs in a reviewable record?',['A documented source','An unsupported assertion','A decorative cover','A private guess'],0,'A documented source makes the record reviewable.'],['How should a correction be saved?',['Erase history','Keep the original and link the correction','Remove the date','Hide it from reviewers'],1,'A linked correction keeps the history intact.']];
const rules={duration:8*60*1000,cooldown:7*864e5,thresholds:[2,2,3],counts:[3,3,4]};
const initial=()=>({active:'',role:'learner',people:{},log:[]});
const mkPerson=(name,id)=>({name,id,private:true,education:'Training diploma (fictional)',experience:'Sample project team',cases:{},share:false,award:null,discovery:false});
const mkCase=(entry)=>({stage:'applied',entry,lessons:[],practised:false,openbook:null,evidence:false,attempt:null,history:[],practical:'Not assessed',credential:null,remedial:false,reviewNote:'',level:''});
const status=['Basic','Professional','Excellence'];
const qualified=(marks)=>{let v='';for(let i=0;i<3;i++){if(marks[i]<rules.thresholds[i])break;v=status[i];}return v;};
function record(s,msg,now){s.log.unshift({msg,at:now});s.log=s.log.slice(0,80);}
function close(c,now){
 const a=c.attempt;if(!a||a.done)return false;
 a.done=true;a.closed=Math.min(now,a.deadline);a.expired=now>=a.deadline;
 const marks=[0,0,0];a.order.forEach((i,j)=>{if(a.answers[i]===banks[a.course][i][3])marks[j<3?0:j<6?1:2]++;});
 a.marks=marks;a.total=marks.reduce((x,y)=>x+y,0);a.level=qualified(marks);c.history.unshift({total:a.total,level:a.level,at:a.closed,expired:a.expired});
 c.practical='Not assessed';c.level=a.level;c.reviewNote='';c.stage=a.level?'review':'result';c.remedial=!a.level;return true;
}
function dispatch(s,a,now=Date.now()){
 const p=s.people[s.active], c=p?.cases[a.course], learner=s.role==='learner',course=courses[a.course];let msg='';
 switch(a.type){
 case 'register':{
   if(!learner||!['Aarav Demo','Meera Demo'].includes(a.name)||!a.verified)return 'Complete demo verification first.';
   const key=a.name.startsWith('Aarav')?'aarav':'meera';s.active=key;s.people[key]??=mkPerson(a.name,key==='aarav'?'STP-5841903627':'STP-7620314859');msg='Signed in as '+a.name+'. No real verification was sent.';break;}
 case 'signout':s.active='';s.role='learner';return 'Signed out of the demo.';
 case 'role':if(!['learner','admissions','evaluator','issuer'].includes(a.role))return 'Unknown view.';s.role=a.role;return '';
 case 'apply':if(!learner||!p||!course||c||!['learning','direct'].includes(a.entry)||(a.entry==='direct'&&a.course!=='review'))return 'This application is not available.';p.cases[a.course]=mkCase(a.entry);msg='Application received. Eligibility and admission are pending.';break;
 case 'bridge':if(s.role!=='admissions'||c?.stage!=='applied')return 'No application to route.';c.stage='bridge';msg='Bridging study assigned before admission.';break;
 case 'completeBridge':if(!learner||c?.stage!=='bridge')return 'No bridging study assigned.';c.stage='applied';msg='Sample bridging evidence submitted to Admissions.';break;
 case 'waitlist':if(s.role!=='admissions'||c?.stage!=='applied')return 'No reviewed application to waitlist.';c.stage='waitlist';msg='Application waitlisted until a seat opens.';break;
 case 'admit':if(s.role!=='admissions'||!['applied','waitlist'].includes(c?.stage))return 'No application to review.';c.stage='offered';msg='Eligibility checked. Admission offer issued.';break;
 case 'accept':if(!learner||c?.stage!=='offered')return 'No offer to accept.';c.stage='enrolled';msg='Offer accepted. Confirm readiness to activate access.';break;
 case 'activate':if(!learner||c?.stage!=='enrolled')return 'Accept admission before activating access.';c.stage='active';msg='Learning entitlement activated.';break;
 case 'lesson':if(!learner||!c||c.stage!=='active'||!Number.isInteger(a.i)||a.i<0||a.i>=course.modules.length)return 'Learning access is not active.';if(!c.lessons.includes(a.i))c.lessons.push(a.i);msg='Lesson completion saved.';break;
 case 'practice':if(!learner||!c||!['active','result','review','qualified','certified'].includes(c.stage))return 'Practice is not available yet.';c.practised=true;return '';
 case 'openbook':if(!learner||c?.stage!=='active')return 'Open-book assessment is not available yet.';c.openbook=Math.max(0,Math.min(2,Number(a.score)||0));msg='Open-book attempt saved separately from certification.';break;
 case 'evidence':if(!learner||!c||!['active','review'].includes(c.stage))return 'Evidence cannot be submitted at this stage.';c.evidence=true;msg='Fictional assignment evidence recorded; no real document was uploaded.';break;
 case 'start':{
   if(!learner||!c||!['active','result','certified'].includes(c.stage))return 'The exam is not available at this stage.';
   if(c.entry!=='direct'&&(c.lessons.length<course.modules.length||!c.practised||c.openbook===null))return 'Complete the lessons, practice and open-book assessment first.';
   if(c.attempt&&!c.attempt.done)return '';
   if(c.attempt?.done&&now<c.attempt.closed+rules.cooldown&&!c.reset)return 'The seven-day demo cooldown is still active.';
   c.reset=false;c.stage='active';
   const order=Array.from({length:10},(_,i)=>i);for(const [lo,hi] of [[0,2],[3,5],[6,9]])for(let i=hi;i>lo;i--){const j=lo+Math.floor(Math.random()*(i-lo+1));[order[i],order[j]]=[order[j],order[i]];}
   c.attempt={course:a.course,started:now,deadline:now+rules.duration,answers:{},order,done:false};msg='Certification attempt started.';break;}
 case 'answer':if(!learner||!c?.attempt||c.attempt.done)return 'There is no open exam.';if(now>=c.attempt.deadline){close(c,now);return 'Time expired. Saved answers were submitted.';}if(!c.attempt.order.includes(a.i)||!Number.isInteger(a.value)||a.value<0||a.value>3)return 'Invalid answer.';c.attempt.answers[a.i]=a.value;return '';
 case 'submit':if(!learner||!close(c??{},now))return 'There is no open exam.';msg='Exam submitted. '+(c.stage==='review'?'Practical review is still required.':'See next steps in Results.');break;
 case 'expire':if(!c?.attempt||now<c.attempt.deadline||!close(c,now))return '';msg='Time expired. Saved answers were submitted.';break;
 case 'review':if(s.role!=='evaluator'||c?.stage!=='review'||!c.evidence||!['pass','return'].includes(a.outcome))return 'A submitted exam and sample practical evidence are required.';c.practical=a.outcome==='pass'?'Proficient':'Needs revalidation';c.stage=a.outcome==='pass'?'qualified':'result';c.remedial=a.outcome==='return';c.reviewNote=a.outcome==='pass'?'Evidence is attributable, traceable and complete.':'Clarify how an independent reviewer can verify the source.';msg=a.outcome==='pass'?'Practical validated. Awaiting credential release.':'Practical returned for targeted improvement.';break;
 case 'remedial':if(!learner||c?.stage!=='result'||!c.remedial)return 'No targeted activity is assigned.';c.remedial=false;if(c.level){c.stage='review';c.practical='Not assessed';c.evidence=true;}msg=c.level?'Fictional revised evidence submitted for independent revalidation.':'Targeted practice complete. The normal retake policy still applies.';break;
 case 'reset':if(s.role!=='admissions'||!c?.attempt?.done||!['result','certified'].includes(c.stage))return 'A closed attempt is required.';c.reset=true;msg='Demo exception recorded: a fresh attempt is permitted.';break;
 case 'issue':{
   if(s.role!=='issuer'||c?.stage!=='qualified'||!c.level||c.practical!=='Proficient')return 'Objective and practical requirements must both be validated.';
   if(!c.credential||c.credential.revoked||status.indexOf(c.level)>status.indexOf(c.credential.level))c.credential={id:'DEMO-CERT-'+p.id.slice(-4)+'-'+a.course.toUpperCase()+'-'+(c.credential?c.history.length:1),level:c.level,issued:now,expiry:now+365*864e5,revoked:false};
   c.stage='certified';msg='Credential released to the Digital Skill Passport.';break;}
 case 'award':if(s.role!=='issuer'||!p||p.award||!Object.keys(courses).every(k=>{const v=p.cases[k]?.credential;return v&&!v.revoked&&v.expiry>now}))return 'Two currently valid skill credentials are required.';p.award={id:'DEMO-QUAL-'+p.id.slice(-4),issued:now};msg='Combined qualification released.';break;
 case 'discovery':if(!learner||!p)return 'Sign in first.';p.discovery=!p.discovery;msg=p.discovery?'Anonymised discovery permitted in this simulation.':'Discovery consent withdrawn.';break;
 case 'share':if(!learner||!p)return 'Sign in as a learner to manage sharing.';p.share=!p.share;msg=p.share?'A consent-limited passport preview is enabled on this browser.':'Passport sharing revoked.';break;
 default:return 'Unknown demo action.';
 }
 if(msg)record(s,msg,now);
 return msg;
}
const api={courses,banks,practice,rules,status,initial,dispatch};if(typeof module!=='undefined')module.exports=api;else root.STDP=api;
})(typeof window!=='undefined'?window:globalThis);
