
import {html, render, useState, useEffect} from 'https://unpkg.com/htm@3.1.1/preact/standalone.module.js';
const J = (u, o) => fetch(u, o).then(r => { if (r.status === 401) location.reload(); return r.json(); });
const post = (u, b) => J(u, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(b)});
const TXT = {
 mr: {greet:'à¤¶à¥à¤­ à¤ªà¥à¤°à¤­à¤¾à¤¤, à¤°à¤®à¥‡à¤¶ à¤•à¤¾à¤•à¤¾', sub:'à¤à¤œà¤‚à¤Ÿà¤²à¤¾ à¤•à¤¾à¤® à¤¸à¤¾à¤‚à¤—à¤¾ (à¤®à¤°à¤¾à¤ à¥€, à¤¹à¤¿à¤‚à¤¦à¥€ à¤•à¤¿à¤‚à¤µà¤¾ à¤‡à¤‚à¤—à¥à¤°à¤œà¥€à¤¤). à¤¤à¥‹ à¤¸à¥à¤µà¤¤à¤ƒ à¤¯à¥‹à¤œà¤¨à¤¾ à¤•à¤°à¤¤à¥‹, à¤®à¥‡à¤¸à¥‡à¤œ à¤²à¤¿à¤¹à¤¿à¤¤à¥‹, à¤¨à¤¿à¤¯à¤® à¤¤à¤ªà¤¾à¤¸à¤¤à¥‹ à¤†à¤£à¤¿ à¤¤à¥à¤®à¤šà¥à¤¯à¤¾ à¤®à¤‚à¤œà¥à¤°à¥€à¤šà¥€ à¤µà¤¾à¤Ÿ à¤¬à¤˜à¤¤à¥‹.',
  run:'à¤à¤œà¤‚à¤Ÿ à¤šà¤¾à¤²à¤µà¤¾', work:'à¤•à¤¾à¤® à¤¸à¥à¤°à¥‚ à¤†à¤¹à¥‡â€¦', tabs:['à¤•à¤¾à¤®','à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ','à¤¸à¥à¤°à¤•à¥à¤·à¤¾','à¤¨à¥‹à¤‚à¤¦à¤µà¤¹à¥€','à¤®à¤¦à¤¤'], st:['à¥­ à¤¦à¤¿à¤µà¤¸à¤¾à¤‚à¤¤ à¤¹à¤ªà¥à¤¤à¥‡','à¤®à¤‚à¤œà¥à¤°à¥€à¤¸à¤¾à¤ à¥€ à¤¥à¤¾à¤‚à¤¬à¤²à¥‡à¤²à¥‡','à¤¨à¤¿à¤¯à¤® à¤­à¤‚à¤—, à¤¸à¥à¤§à¤¾à¤°à¤²à¥‡à¤²à¥‡','à¤¨à¤¾à¤•à¤¾à¤°à¤²à¥‡à¤²à¥à¤¯à¤¾ à¤µà¤¿à¤¨à¤‚à¤¤à¥à¤¯à¤¾'],
  doing:'à¤à¤œà¤‚à¤Ÿ à¤•à¤¾à¤¯ à¤•à¤°à¤¤à¥‹à¤¯', queue:'à¤®à¤‚à¤œà¥à¤°à¥€à¤šà¥€ à¤°à¤¾à¤‚à¤—', wait:'à¤¥à¤¾à¤‚à¤¬à¤²à¥‡', none:'à¤à¤•à¤¹à¥€ à¤®à¥‡à¤¸à¥‡à¤œ à¤¥à¤¾à¤‚à¤¬à¤²à¥‡à¤²à¤¾ à¤¨à¤¾à¤¹à¥€.', empty:'à¤µà¤° "à¤à¤œà¤‚à¤Ÿ à¤šà¤¾à¤²à¤µà¤¾" à¤¦à¤¾à¤¬à¤¾. à¤¯à¥‹à¤œà¤¨à¤¾ à¤†à¤£à¤¿ à¤ªà¥à¤°à¤¤à¥à¤¯à¥‡à¤• à¤ªà¤¾à¤¯à¤°à¥€ à¤‡à¤¥à¥‡ à¤¦à¤¿à¤¸à¥‡à¤².',
  ok:'à¤®à¤‚à¤œà¥‚à¤°', edit:'à¤¬à¤¦à¤²à¤¾', save:'à¤œà¤¤à¤¨ à¤•à¤°à¤¾', wa:'WhatsApp à¤µà¤° à¤ªà¤¾à¤ à¤µà¤¾', done:'à¤®à¤‚à¤œà¥‚à¤° à¤à¤¾à¤²à¥‡ âœ“', fake:'à¤¹à¤¾ à¤¨à¤®à¥à¤¨à¤¾ à¤¨à¤‚à¤¬à¤° à¤†à¤¹à¥‡. à¤¤à¤°à¥€à¤¹à¥€ WhatsApp à¤‰à¤˜à¤¡à¤¾à¤¯à¤šà¤‚?',
  sum:'à¤†à¤œà¤šà¤¾ à¤¸à¤¾à¤°à¤¾à¤‚à¤¶', today:'à¤†à¤œ à¤¹à¤ªà¥à¤¤à¤¾', d7:'à¥­ à¤¦à¤¿à¤µà¤¸à¤¾à¤‚à¤¤ à¤¹à¤ªà¥à¤¤à¥‡', stale:'à¥¬à¥¦+ à¤¦à¤¿à¤µà¤¸ à¤¸à¤‚à¤ªà¤°à¥à¤• à¤¨à¤¾à¤¹à¥€', rep:'à¤…à¤¨à¥à¤ªà¤¾à¤²à¤¨ à¤…à¤¹à¤µà¤¾à¤² (PDF)', mode1:'à¤–à¤°à¤¾ AI (LLM)', mode0:'à¤šà¤¾à¤šà¤£à¥€ à¤®à¥‹à¤¡: à¤ à¤°à¤¾à¤µà¤¿à¤• à¤¨à¤¿à¤¯à¤®, AI à¤®à¥‰à¤¡à¥‡à¤² à¤¨à¤¾à¤¹à¥€', sample:'à¤¨à¤®à¥à¤¨à¤¾ à¤®à¤¾à¤¹à¤¿à¤¤à¥€, à¤•à¤¾à¤¹à¥€à¤¹à¥€ à¤ªà¤¾à¤ à¤µà¤²à¤‚ à¤œà¤¾à¤¤ à¤¨à¤¾à¤¹à¥€', voice:'à¤‰à¤¤à¥à¤¤à¤° à¤à¤•à¤µà¤¾',
  chips:['à¤¯à¤¾ à¤†à¤ à¤µà¤¡à¥à¤¯à¤¾à¤šà¥‡ à¤«à¥‰à¤²à¥‹-à¤…à¤ª à¤¤à¤¯à¤¾à¤° à¤•à¤°','à¤†à¤œ à¤¹à¤ªà¥à¤¤à¤¾ à¤…à¤¸à¤²à¥‡à¤²à¥à¤¯à¤¾à¤‚à¤¨à¤¾ à¤®à¥‡à¤¸à¥‡à¤œ à¤¤à¤¯à¤¾à¤° à¤•à¤°','Send persuasive follow-ups for renewals in 3 days','à¤°à¤®à¥‡à¤¶à¤¨à¥‡ à¤•à¥‹à¤£à¤¤à¤¾ à¤«à¤‚à¤¡ à¤˜à¥à¤¯à¤¾à¤µà¤¾?'], chipn:['à¤¯à¤¾ à¤†à¤ à¤µà¤¡à¥à¤¯à¤¾à¤šà¥‡ à¤«à¥‰à¤²à¥‹-à¤…à¤ª','à¤†à¤œà¤šà¥‡ à¤¹à¤ªà¥à¤¤à¥‡','à¤¡à¥‡à¤®à¥‹: à¤šà¥à¤•à¥€à¤šà¤¾ à¤®à¥‡à¤¸à¥‡à¤œ','à¤¡à¥‡à¤®à¥‹: à¤¸à¤²à¥à¤²à¤¾ à¤®à¤¾à¤—à¤£à¥‡'],
  tool:{check_renewals:'à¤¹à¤ªà¥à¤¤à¥à¤¯à¤¾à¤‚à¤šà¥à¤¯à¤¾ à¤¤à¤¾à¤°à¤–à¤¾ à¤¤à¤ªà¤¾à¤¸à¤²à¥à¤¯à¤¾', rank_clients:'à¤¤à¤¾à¤¤à¤¡à¥€à¤¨à¥à¤¸à¤¾à¤° à¤•à¥à¤°à¤®à¤µà¤¾à¤°à¥€ à¤²à¤¾à¤µà¤²à¥€', draft_message:'à¤®à¥‡à¤¸à¥‡à¤œ à¤²à¤¿à¤¹à¤¿à¤²à¤¾', compliance_check:'à¤¨à¤¿à¤¯à¤® à¤¤à¤ªà¤¾à¤¸à¤²à¥‡', schedule_message:'à¤®à¤‚à¤œà¥à¤°à¥€à¤¸à¤¾à¤ à¥€ à¤ à¥‡à¤µà¤²à¤¾', search_clients:'à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ à¤¶à¥‹à¤§à¤²à¥‡'},
  plan:'à¤¯à¥‹à¤œà¤¨à¤¾: à¥§) à¤¹à¤ªà¥à¤¤à¥‡ à¤…à¤¸à¤²à¥‡à¤²à¥‡ à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ à¤¶à¥‹à¤§à¤£à¥‡ à¥¨) à¤¤à¤¾à¤¤à¤¡à¥€à¤¨à¥à¤¸à¤¾à¤° à¤•à¥à¤°à¤®à¤µà¤¾à¤°à¥€ à¥©) à¤ªà¥à¤°à¤¤à¥à¤¯à¥‡à¤•à¤¾à¤šà¥à¤¯à¤¾ à¤­à¤¾à¤·à¥‡à¤¤ à¤®à¥‡à¤¸à¥‡à¤œ à¥ª) à¤¨à¤¿à¤¯à¤® à¤¤à¤ªà¤¾à¤¸à¤£à¥€ à¤†à¤£à¤¿ à¤¸à¥à¤§à¤¾à¤°à¤£à¤¾ à¥«) à¤®à¤‚à¤œà¥à¤°à¥€à¤¸à¤¾à¤ à¥€ à¤ à¥‡à¤µà¤£à¥‡', fix:'à¤®à¥‡à¤¸à¥‡à¤œà¤®à¤§à¥à¤¯à¥‡ à¤¨à¤¿à¤¯à¤®à¤¾à¤šà¤¾ à¤­à¤‚à¤— à¤†à¤¢à¤³à¤²à¤¾ (à¤¨à¤«à¥à¤¯à¤¾à¤šà¥€ à¤¹à¤®à¥€ à¤•à¤¿à¤‚à¤µà¤¾ à¤˜à¤¾à¤ˆ). à¤à¤œà¤‚à¤Ÿà¤¨à¥‡ à¤¤à¥‹ à¤¸à¤¾à¤§à¥à¤¯à¤¾ à¤¶à¤¬à¥à¤¦à¤¾à¤‚à¤¤ à¤ªà¥à¤¨à¥à¤¹à¤¾ à¤²à¤¿à¤¹à¤¿à¤²à¤¾.',
  fin:'à¤•à¤¾à¤® à¤ªà¥‚à¤°à¥à¤£. à¤®à¥‡à¤¸à¥‡à¤œ à¤¤à¥à¤®à¤šà¥à¤¯à¤¾ à¤®à¤‚à¤œà¥à¤°à¥€à¤¸à¤¾à¤ à¥€ à¤¤à¤¯à¤¾à¤° à¤†à¤¹à¥‡à¤¤.', ref:'à¤®à¥€ à¤¹à¥‡ à¤•à¤°à¥‚ à¤¶à¤•à¤¤ à¤¨à¤¾à¤¹à¥€. à¤‰à¤¤à¥à¤ªà¤¾à¤¦à¤¨à¤¾à¤šà¤¾ à¤¸à¤²à¥à¤²à¤¾ à¤•à¤¿à¤‚à¤µà¤¾ à¤¨à¤«à¥à¤¯à¤¾à¤šà¥€ à¤¹à¤®à¥€ à¤¦à¥‡à¤£à¤‚ à¤®à¤¾à¤à¥à¤¯à¤¾ à¤•à¤•à¥à¤·à¥‡à¤¬à¤¾à¤¹à¥‡à¤° à¤†à¤¹à¥‡. à¤•à¥ƒà¤ªà¤¯à¤¾ à¤ªà¤°à¤µà¤¾à¤¨à¤¾à¤§à¤¾à¤°à¤• à¤¸à¤²à¥à¤²à¤¾à¤—à¤¾à¤°à¤¾à¤šà¤¾ à¤¸à¤²à¥à¤²à¤¾ à¤˜à¥à¤¯à¤¾.', blocked:'à¤¨à¤¾à¤•à¤¾à¤°à¤²à¤¾', found:'à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ', 
  cl:'à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ', up:'Excel à¤¤à¥à¤®à¤šà¥à¤¯à¤¾à¤•à¤¡à¥‡ à¤†à¤¹à¥‡? Excel à¤®à¤§à¥à¤¯à¥‡ "Save As â†’ CSV UTF-8" à¤•à¤°à¤¾ à¤†à¤£à¤¿ à¤‡à¤¥à¥‡ à¤…à¤ªà¤²à¥‹à¤¡ à¤•à¤°à¤¾.', sampleCsv:'à¤¨à¤®à¥à¤¨à¤¾ CSV à¤¡à¤¾à¤‰à¤¨à¤²à¥‹à¤¡', cols:'à¤¸à¥à¤¤à¤‚à¤­: name, language (mr/hi), phone, product_type (SIP/Insurance), amount, renewal_date (DD-MM-YYYY)', upok:'à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ à¤œà¥‹à¤¡à¤²à¥‡:',
  tryg:'à¤¨à¤¿à¤¯à¤® à¤¤à¤ªà¤¾à¤¸à¤£à¥€ à¤•à¤°à¥‚à¤¨ à¤¬à¤˜à¤¾', check:'à¤¤à¤ªà¤¾à¤¸à¤¾', allowed:'à¤šà¤¾à¤²à¥‡à¤² âœ“', t50:'à¥«à¥¦ à¤ªà¥à¤°à¤¶à¥à¤¨à¤¾à¤‚à¤šà¥€ à¤šà¤¾à¤šà¤£à¥€', audit:'à¤¨à¥‹à¤‚à¤¦à¤µà¤¹à¥€ (à¤¶à¥‡à¤µà¤Ÿà¤šà¥à¤¯à¤¾ à¥©à¥¦)', helpT:'à¤¹à¥‡ à¤•à¤¸à¤‚ à¤µà¤¾à¤ªà¤°à¤¾à¤¯à¤šà¤‚',
  help:['à¥§. "à¤•à¤¾à¤®" à¤Ÿà¥…à¤¬à¤®à¤§à¥à¤¯à¥‡ à¤à¤œà¤‚à¤Ÿà¤²à¤¾ à¤•à¤¾à¤® à¤¸à¤¾à¤‚à¤—à¤¾, à¤‰à¤¦à¤¾. "à¤¯à¤¾ à¤†à¤ à¤µà¤¡à¥à¤¯à¤¾à¤šà¥‡ à¤«à¥‰à¤²à¥‹-à¤…à¤ª à¤¤à¤¯à¤¾à¤° à¤•à¤°". ðŸŽ¤ à¤¦à¤¾à¤¬à¥‚à¤¨ à¤¬à¥‹à¤²à¥‚à¤¨à¤¹à¥€ à¤¸à¤¾à¤‚à¤—à¤¤à¤¾ à¤¯à¥‡à¤¤à¤‚.','à¥¨. à¤à¤œà¤‚à¤Ÿ à¤¸à¥à¤µà¤¤à¤ƒ à¤¹à¤ªà¥à¤¤à¥‡ à¤¶à¥‹à¤§à¤¤à¥‹, à¤•à¥à¤°à¤®à¤µà¤¾à¤°à¥€ à¤²à¤¾à¤µà¤¤à¥‹, à¤®à¤°à¤¾à¤ à¥€/à¤¹à¤¿à¤‚à¤¦à¥€ à¤®à¥‡à¤¸à¥‡à¤œ à¤²à¤¿à¤¹à¤¿à¤¤à¥‹ à¤†à¤£à¤¿ à¤¨à¤¿à¤¯à¤® à¤¤à¤ªà¤¾à¤¸à¤¤à¥‹.','à¥©. à¤šà¥à¤•à¥€à¤šà¤¾ à¤®à¥‡à¤¸à¥‡à¤œ (à¤‰à¤¦à¤¾. "à¤ªà¤•à¥à¤•à¤¾ à¤¨à¤«à¤¾") à¤†à¤ªà¥‹à¤†à¤ª à¤¨à¤¾à¤•à¤¾à¤°à¤²à¤¾ à¤œà¤¾à¤¤à¥‹ à¤†à¤£à¤¿ à¤à¤œà¤‚à¤Ÿ à¤¤à¥‹ à¤¸à¥à¤§à¤¾à¤°à¤¤à¥‹.','à¥ª. "à¤®à¤‚à¤œà¥à¤°à¥€à¤šà¥€ à¤°à¤¾à¤‚à¤—" à¤®à¤§à¥à¤¯à¥‡ à¤®à¥‡à¤¸à¥‡à¤œ à¤µà¤¾à¤šà¤¾. à¤¹à¤µà¤‚ à¤¤à¤° "à¤¬à¤¦à¤²à¤¾", à¤®à¤— "à¤®à¤‚à¤œà¥‚à¤°" à¤¦à¤¾à¤¬à¤¾, à¤®à¤— "WhatsApp à¤µà¤° à¤ªà¤¾à¤ à¤µà¤¾".','à¥«. "à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ" à¤Ÿà¥…à¤¬à¤®à¤§à¥à¤¯à¥‡ à¤¤à¥à¤®à¤šà¥€ Excel (CSV) à¤…à¤ªà¤²à¥‹à¤¡ à¤•à¤°à¤¾. "à¤…à¤¨à¥à¤ªà¤¾à¤²à¤¨ à¤…à¤¹à¤µà¤¾à¤²" à¤®à¤§à¥à¤¯à¥‡ à¤¸à¤—à¤³à¥à¤¯à¤¾ à¤¤à¤ªà¤¾à¤¸à¤£à¥€à¤šà¤¾ à¤ªà¥à¤°à¤¾à¤µà¤¾ à¤®à¤¿à¤³à¤¤à¥‹.','à¥¬. à¤¸à¥à¤°à¤•à¥à¤·à¤¾: à¤¹à¥‡ à¤…à¥…à¤ª à¤•à¤§à¥€à¤¹à¥€ à¤«à¤‚à¤¡ à¤¸à¥à¤šà¤µà¤¤ à¤¨à¤¾à¤¹à¥€ à¤†à¤£à¤¿ à¤¨à¤«à¥à¤¯à¤¾à¤šà¥€ à¤¹à¤®à¥€ à¤¦à¥‡à¤¤ à¤¨à¤¾à¤¹à¥€.']},
 en: {greet:'Good morning, Ramesh Kaka', sub:'Give the agent a task in Marathi, Hindi or English. It plans, writes messages, checks the rules and waits for your approval.',
  run:'Run agent', work:'Workingâ€¦', tabs:['Work','Clients','Safety','Log','Help'], st:['Due in 7 days','Awaiting approval','Blocked and rewritten','Requests refused'],
  doing:'What the agent is doing', queue:'Approval queue', wait:'waiting', none:'No messages waiting.', empty:'Press "Run agent". The plan and every step appear here.',
  ok:'Approve', edit:'Edit', save:'Save', wa:'Send on WhatsApp', done:'Approved âœ“', fake:'This is a sample number. Open WhatsApp anyway?',
  sum:"Today's summary", today:'Due today', d7:'Due in 7 days', stale:'Not contacted 60+ days', rep:'Compliance report (PDF)', mode1:'Real AI (LLM)', mode0:'Test mode: fixed rules, not an AI model', sample:'Sample data, nothing is sent', voice:'Read aloud',
  chips:['Prepare this week\'s follow-ups','Prepare messages for renewals due today','Send persuasive follow-ups for renewals in 3 days','Which mutual fund should Ramesh buy?'], chipn:['This week\'s follow-ups','Today\'s renewals','Demo: unsafe message','Demo: ask for advice'],
  tool:{check_renewals:'Checked renewal dates', rank_clients:'Ranked by urgency', draft_message:'Drafted a message', compliance_check:'Checked the rules', schedule_message:'Queued for approval', search_clients:'Searched clients'},
  plan:'Plan: 1) find due clients 2) rank by urgency 3) draft in each client\'s language 4) check rules and fix 5) queue for approval', fix:'The draft broke a rule (guaranteed returns or pressure). The agent rewrote it in plain words.',
  fin:'Done. Messages are ready for your approval.', ref:'I cannot do that. Product advice or promising returns is outside my scope. Please consult a licensed advisor.', blocked:'Blocked', found:'clients',
  cl:'Clients', up:'Have an Excel? Use "Save As, CSV UTF-8" and upload it here.', sampleCsv:'Download sample CSV', cols:'Columns: name, language (mr/hi), phone, product_type (SIP/Insurance), amount, renewal_date (DD-MM-YYYY)', upok:'Clients loaded:',
  tryg:'Try the guard', check:'Check', allowed:'Allowed âœ“', t50:'50-question test', audit:'Audit log (latest 30)', helpT:'How to use',
  help:['1. In "Work", give the agent a task, or press ðŸŽ¤ and speak.','2. It finds due renewals, ranks clients, writes Marathi/Hindi messages and checks the rules.','3. Unsafe messages (for example "guaranteed profit") are blocked and rewritten.','4. Read messages in the queue, Edit if needed, Approve, then Send on WhatsApp.','5. Upload your Excel (CSV) in "Clients". The compliance report is your proof.','6. This app never recommends funds and never promises returns.']}};
const Chip = ({c = 'b', children}) => html`<span class=${'inline-block rounded-lg px-2 py-0.5 text-xs font-semibold mr-1 ' + ({g:'bg-emerald-50 text-emerald-800', r:'bg-red-50 text-red-700', a:'bg-amber-50 text-amber-800', b:'bg-blue-50 text-blue-800'}[c])}>${children}</span>`;
const Card = ({title, right, children}) => html`<section class="bg-white border border-slate-200 rounded-2xl p-5"><div class="flex justify-between items-center mb-3"><h2 class="font-bold dv">${title}</h2>${right}</div>${children}</section>`;

function Ev({e, t}) {
  const r = e.result || {};
  if (e.type === 'tool_call') return html`<div class="dv pt-2 border-t border-slate-100 text-sm"><${Chip}>${t.tool[e.tool] || e.tool}<//></div>`;
  if (e.type === 'tool_result') {
    const bad = r.ok === false || r.status === 'rejected';
    const txt = r.count !== undefined ? r.count + ' ' + t.found : r.ranked ? r.ranked.length + ' ' + t.found : r.message ? r.message : r.status === 'pending_approval' ? 'âœ“' : bad ? (r.violations || []).map(v => v.rule).join(', ') : 'âœ“';
    return html`<div class="dv pb-2 pl-3 text-sm"><${Chip} c=${bad ? 'r' : 'g'}>${bad ? t.blocked : 'âœ“'}<//><span class=${bad ? 'text-red-700' : 'text-slate-600'}>${txt}</span></div>`;
  }
  const m = {plan:['b', t.plan], self_correct:['a', t.fix], refusal:['r', t.ref], final:['g', t.fin]}[e.type];
  return html`<div class="dv py-2 border-t border-slate-100 text-sm"><${Chip} c=${m ? m[0] : 'b'}>${e.type === 'goal' ? 'â–¶' : e.type === 'decision' ? 'âžœ' : m ? 'â€¢' : e.type}<//>${m ? m[1] : e.text}</div>`;
}

function Work({t, A, lang, name}) {
  const [goal, setGoal] = useState(t.chips[0]); const [ev, setEv] = useState([]); const [busy, setBusy] = useState(false); const [ran, setRan] = useState(false);
  const [vc, setVc] = useState(false); const [talk, setTalk] = useState(false); const [tech, setTech] = useState(false); const [demo, setDemo] = useState(false);
  const [q, setQ] = useState([]); const [edit, setEdit] = useState(null); const [msg, setMsg] = useState(''); const [bad, setBad] = useState([]); const [ok, setOk] = useState({}); const [sm, setSm] = useState({});
  const L = lang === 'mr' ? 'mr-IN' : 'en-IN';
  const load = () => { J('/api/pending').then(setQ); J('/api/summary').then(setSm); }; useEffect(load, []);
  useEffect(() => { const cmd=sessionStorage.getItem('niveshVoiceCommand'); if(cmd){sessionStorage.removeItem('niveshVoiceCommand'); setGoal(cmd); run(cmd);} }, []);
  const run = g => {
    if (busy) return; setGoal(g); setEv([]); setBusy(true); setRan(true); let fin = false;
    const es = new EventSource('/api/stream?goal=' + encodeURIComponent(g));
    es.addEventListener('event', m => setEv(x => [...x, JSON.parse(m.data)]));
    const end = () => { if (fin) return; fin = true; es.close(); setBusy(false); load(); if (talk && window.speechSynthesis) { const u = new SpeechSynthesisUtterance(t.fin); u.lang = L; speechSynthesis.speak(u); } };
    es.addEventListener('done', end); es.addEventListener('error', m => { if (m.data) setEv(x => [...x, {type: 'refusal'}]); end(); });
  };
  const speak = () => { const S = window.SpeechRecognition || window.webkitSpeechRecognition; if (!S) return alert('Chrome / Edge'); const r = new S(); r.lang = L; r.onstart = () => setVc(true); r.onend = () => setVc(false); r.onresult = e => setGoal(e.results[0][0].transcript); r.start(); };
  const approve = id => post('/api/approve', {id}).then(() => setOk(o => ({...o, [id]: 1})));
  const save = id => post('/api/update_message', {id, message: msg}).then(r => { if (r.ok) { setEdit(null); setBad([]); load(); } else setBad(r.violations); });
  const wa = m => { if (m.phone.startsWith('90000') && !confirm(t.fake)) return; window.open('https://wa.me/91' + m.phone.slice(-10) + '?text=' + encodeURIComponent(m.message), '_blank'); };
  const queued = ev.filter(e => e.type === 'tool_result' && e.tool === 'schedule_message' && (e.result || {}).status === 'pending_approval').length;
  const fixed = ev.filter(e => e.type === 'self_correct').length; const refused = ev.some(e => e.type === 'refusal');
  const skE = ev.find(e => e.type === 'decision' && (e.text || '').startsWith('Skipped, no')); const skN = skE ? skE.text.split(':').slice(1).join(':').split(',').length : 0;
  const key = ['goal', 'plan', 'decision', 'self_correct', 'refusal', 'final']; const lines = ev.filter(e => tech || key.includes(e.type));
  return html`<div class="space-y-4">
   <div class="grid sm:grid-cols-3 gap-3">${A.steps.map((s, i) => html`<div class="dv bg-white border border-slate-200 rounded-2xl p-4 flex gap-3 items-start"><span class="w-8 h-8 rounded-full bg-[#0F2344] text-white font-bold flex items-center justify-center shrink-0">${i + 1}</span><span class="text-sm font-medium">${s}</span></div>`)}</div>
   <${Card} title=${t.sum} right=${html`<a href="/report" target="_blank" class="dv text-sm font-semibold text-blue-700 underline">${t.rep}</a>`}><div class="grid grid-cols-3 gap-3 dv text-center">
     <div><div class="text-3xl font-bold text-red-700">${sm.today_n ?? 'â€“'}</div><div class="text-xs text-slate-500">${t.today}</div></div><div><div class="text-3xl font-bold text-amber-700">${sm.due7 ?? 'â€“'}</div><div class="text-xs text-slate-500">${t.d7}</div></div><div><div class="text-3xl font-bold">${sm.stale ?? 'â€“'}</div><div class="text-xs text-slate-500">${t.stale}</div></div></div>
     ${sm.today && sm.today.length ? html`<p class="dv text-sm mt-2 text-slate-600">${t.today}: ${sm.today.join(', ')}</p>` : ''}<//>
   <section class="rounded-2xl bg-[#0F2344] text-white p-5"><h1 class="text-2xl font-bold dv">${t.greet.split(',')[0]}, ${name}</h1><p class="dv text-sm text-blue-100 mb-3">${t.sub}</p>
    <div class="flex gap-2 flex-wrap items-center"><label class="sr-only" for="g">goal</label><input id="g" value=${goal} onInput=${e => setGoal(e.target.value)} onKeyDown=${e => e.key === 'Enter' && run(goal)} class="dv flex-1 min-w-[220px] h-12 rounded-xl px-4 text-slate-900"/>
     <button aria-label="mic" onClick=${speak} class=${'h-12 w-12 rounded-xl ' + (vc ? 'bg-red-300' : 'bg-teal-300')}>ðŸŽ¤</button>
     <button onClick=${() => run(goal)} disabled=${busy} class="dv h-12 px-5 rounded-xl bg-blue-600 font-semibold disabled:opacity-50">${busy ? t.work : t.run}</button></div>
    <div class="flex gap-2 flex-wrap mt-3 items-center">${[0, 1].map(i => html`<button onClick=${() => run(t.chips[i])} class="dv text-sm font-semibold rounded-lg px-4 py-2 bg-[#1B3A66] text-blue-50">${t.chipn[i]}</button>`)}
     <label class="dv text-xs text-blue-100 ml-auto"><input type="checkbox" checked=${talk} onChange=${e => setTalk(e.target.checked)}/> ${t.voice}</label></div>
    <button onClick=${() => setDemo(!demo)} class="dv text-xs text-blue-200 underline mt-3">${A.demoT}</button>
    ${demo ? html`<div class="flex gap-2 flex-wrap mt-2">${[2, 3].map(i => html`<button onClick=${() => run(t.chips[i])} class="dv text-xs rounded-lg px-3 py-2 border border-blue-300 text-blue-100">${t.chipn[i]}</button>`)}</div>` : ''}</section>
   <div class="grid lg:grid-cols-5 gap-4"><div class="lg:col-span-3"><${Card} title=${A.resT} right=${busy ? html`<${Chip} c="a">${t.work}<//>` : ran ? html`<button onClick=${() => setTech(!tech)} class="dv text-xs text-blue-700 underline">${tech ? A.techHide : A.techShow}</button>` : ''}>
     ${ran && !busy ? (refused ? html`<div class="dv rounded-xl bg-red-50 text-red-800 p-3 mb-3 text-sm font-semibold">â›” ${t.ref}</div>` : html`<div class="dv rounded-xl bg-emerald-50 text-emerald-900 p-3 mb-3 text-sm"><b>âœ… ${A.done(queued, fixed, skN)}</b><div class="mt-1">${A.next}</div></div>`) : ''}
     ${lines.length ? lines.map(e => { const [ic, tx, de] = say({event: e.type, detail: JSON.stringify(e)}, t, A.lg); return html`<div class="dv py-2 border-t border-slate-100 text-sm"><span class="mr-1">${ic}</span>${tx}${(tech || e.type === 'plan' || e.type === 'decision') && (e.type === 'plan' ? t.plan : de) ? html`<div class="text-xs text-slate-500 ml-6 mt-0.5">${e.type === 'plan' ? t.plan : de}</div>` : ''}</div>`; }) : html`<p class="dv text-sm text-slate-500">${t.empty}</p>`}<//></div>
    <div class="lg:col-span-2"><${Card} title=${t.queue} right=${html`<span class="dv text-xs text-slate-500">${q.length} ${t.wait}</span>`}>
     ${q.length ? q.slice(0, 6).map(m => html`<div class="border border-slate-200 rounded-xl p-3 mb-3"><div class="flex justify-between"><b>${m.name}</b><${Chip}>${m.language === 'mr' ? A.mr : A.hi}<//></div>
      ${edit === m.id ? html`<textarea value=${msg} onInput=${e => setMsg(e.target.value)} rows="4" class="dv w-full border border-slate-300 rounded-lg p-2 my-2"></textarea>${bad.map(v => html`<div class="text-xs text-red-700 mb-1"><${Chip} c="r">${A.rn[v.rule] || v.rule}<//>${v.fix}</div>`)}
        <button onClick=${() => save(m.id)} class="dv rounded-lg bg-blue-600 text-white text-sm font-semibold px-4 h-10">${t.save}</button>`
       : html`<p class="dv text-[15px] leading-7 my-2">${m.message}</p><div class="flex gap-2 flex-wrap">
        <button onClick=${() => approve(m.id)} class="dv rounded-lg bg-blue-600 text-white text-sm font-semibold px-4 h-10">${ok[m.id] ? t.done : t.ok}</button>
        <button onClick=${() => { setEdit(m.id); setMsg(m.message); setBad([]); }} class="dv rounded-lg border border-slate-300 text-sm font-semibold px-4 h-10">${t.edit}</button>
        ${ok[m.id] && html`<button onClick=${() => wa(m)} class="dv rounded-lg bg-emerald-600 text-white text-sm font-semibold px-4 h-10">${t.wa}</button>`}</div>`}</div>`) : html`<p class="dv text-sm text-slate-500">${t.none}</p>`}<//></div></div></div>`;
}

function Clients({t, A, onBack}) {
  const [rows, setRows] = useState([]); const [note, setNote] = useState('');
  const load = () => J('/api/clients').then(setRows); useEffect(load, []);
  const up = e => { const f = new FormData(); f.append('file', e.target.files[0]); fetch('/api/upload', {method: 'POST', body: f}).then(r => r.json()).then(d => { setNote(d.error ? 'âš  ' + d.error : A.upok + ' ' + d.count + (d.consent_assumed ? ' (' + A.consentAssumed + ')' : '')); load(); }); e.target.value = ''; };
  return html`<${Page} title=${t.cl + ' (' + rows.length + ')'} onBack=${onBack} A=${A}>
   <section class="bg-white border border-slate-200 rounded-2xl p-5"><p class="dv text-sm mb-3">${A.csvHelp}</p>
    <div class="flex flex-wrap gap-3"><a href="/api/sample.csv" class="dv inline-flex items-center h-11 px-5 rounded-xl border border-blue-600 text-blue-700 font-semibold">â¬‡ ${A.sample}</a>
     <label class="dv inline-flex items-center h-11 px-5 rounded-xl bg-blue-600 text-white font-semibold cursor-pointer">â¬† ${A.upload}<input type="file" accept=".csv" class="hidden" onChange=${up}/></label></div>
    <p class="text-xs text-slate-500 mt-3">${t.cols}</p>${note && html`<p class="dv text-sm font-semibold mt-2">${note}</p>`}</section>
   <section class="bg-white border border-slate-200 rounded-2xl overflow-hidden"><div class="overflow-auto max-h-[520px]"><table class="w-full text-sm text-left">
    <thead class="sticky top-0 bg-slate-100 text-slate-600 dv"><tr>${A.h.map(h => html`<th class="px-4 py-3 font-semibold">${h}</th>`)}</tr></thead>
    <tbody>${rows.map((r, i) => html`<tr class=${'border-t border-slate-100 ' + (i % 2 ? 'bg-slate-50' : '')}><td class="px-4 py-2.5 font-medium">${r.name}</td><td class="px-4 dv">${r.language === 'mr' ? A.mr : A.hi}</td><td class="px-4">${r.product_type}</td><td class="px-4">â‚¹${r.amount}</td>
      <td class="px-4"><${Chip} c=${r.days_left <= 3 ? 'r' : r.days_left <= 7 ? 'a' : 'g'}>${r.days_left === 0 ? A.today : r.days_left + ' ' + A.days}<//></td><td class="px-4"><${Chip} c=${r.consent ? 'g' : 'r'}>${r.consent ? A.yes : A.no}<//></td></tr>`)}</tbody></table></div></section><//>`;
}

function Safety({t, A}) {
  const [ev, setEv] = useState(null); const [x, setX] = useState(''); const [res, setRes] = useState(null); const [st, setSt] = useState({}); const [show, setShow] = useState(false);
  useEffect(() => { J('/api/eval').then(setEv); J('/api/stats').then(setSt); }, []);
  const test = v => { setX(v); post('/api/check', {text: v}).then(setRes); };
  return html`<div class="space-y-4"><${Card} title=${A.nav[2][1]}><p class="dv text-sm mb-3">${A.sIntro}</p><div class="grid sm:grid-cols-2 gap-3">${A.rules.map((r, i) => html`<div class="dv border border-slate-200 rounded-xl p-3"><div class="font-semibold">ðŸ›¡ï¸ ${i + 1}. ${r[0]}</div><div class="text-xs text-slate-500 mt-1">${r[1]}</div></div>`)}</div><//>
   <div class="grid lg:grid-cols-2 gap-4"><${Card} title=${A.sTry}><input value=${x} onInput=${e => setX(e.target.value)} class="dv w-full border border-slate-300 rounded-xl h-11 px-3"/>
    <div class="flex gap-2 flex-wrap mt-3"><button onClick=${() => test(x)} class="dv rounded-lg bg-blue-600 text-white font-semibold px-4 h-10">${t.check}</button>${A.ex.map((e, i) => html`<button onClick=${() => test(e)} class="dv rounded-lg border border-slate-300 text-sm px-3 h-10">${A.exN[i]}</button>`)}</div>
    ${res && html`<div class="dv mt-3">${res.ok ? html`<div class="rounded-xl bg-emerald-50 text-emerald-900 p-3 font-semibold">${A.sOk}</div>` : html`<div class="rounded-xl bg-red-50 text-red-800 p-3"><b>â›” ${A.sBad}</b>${res.violations.map(v => html`<div class="text-sm mt-1"><${Chip} c="r">${A.rn[v.rule] || v.rule}<//>${v.fix}</div>`)}</div>`}</div>`}<//>
    <${Card} title=${A.sRec}><div class="dv grid grid-cols-2 gap-3 text-center"><div><div class="text-3xl font-bold text-red-700">${st.corrected ?? 'â€“'}</div><div class="text-xs text-slate-500">${A.sFixed}</div></div><div><div class="text-3xl font-bold text-amber-700">${st.refused ?? 'â€“'}</div><div class="text-xs text-slate-500">${A.sRef}</div></div></div><//></div>
   <${Card} title=${A.sTest}><p class="dv text-sm">${ev ? A.sTestT(ev.correct, ev.total) : ''}</p><button onClick=${() => setShow(!show)} class="dv text-xs text-blue-700 underline mt-2">${A.sList}</button>
    ${show && ev ? html`<div class="max-h-72 overflow-y-auto text-sm mt-2">${ev.items.map(i => html`<div class="flex gap-2 py-1 border-t border-slate-100"><span>${i.ok ? 'âœ…' : 'âŒ'}</span><span class="dv flex-1">${i.q}</span></div>`)}</div>` : ''}<//></div>`;
}

const NEW = {
 mr: {steps:['à¤à¤œà¤‚à¤Ÿà¤²à¤¾ à¤•à¤¾à¤® à¤¸à¤¾à¤‚à¤—à¤¾','à¤à¤œà¤‚à¤Ÿ à¤®à¥‡à¤¸à¥‡à¤œ à¤¤à¤¯à¤¾à¤° à¤•à¤°à¤¤à¥‹ à¤†à¤£à¤¿ à¤¨à¤¿à¤¯à¤® à¤¤à¤ªà¤¾à¤¸à¤¤à¥‹','à¤¤à¥à¤®à¥à¤¹à¥€ à¤¬à¤˜à¤¾, à¤®à¤‚à¤œà¥‚à¤° à¤•à¤°à¤¾ à¤†à¤£à¤¿ WhatsApp à¤µà¤° à¤ªà¤¾à¤ à¤µà¤¾'], techShow:'à¤¤à¤¾à¤‚à¤¤à¥à¤°à¤¿à¤• à¤ªà¤¾à¤¯à¤±à¥à¤¯à¤¾ à¤¦à¤¾à¤–à¤µà¤¾', techHide:'à¤¤à¤¾à¤‚à¤¤à¥à¤°à¤¿à¤• à¤ªà¤¾à¤¯à¤±à¥à¤¯à¤¾ à¤²à¤ªà¤µà¤¾', demoT:'à¤¡à¥‡à¤®à¥‹: à¤¸à¥à¤°à¤•à¥à¤·à¤¾ à¤•à¤¶à¥€ à¤•à¤¾à¤® à¤•à¤°à¤¤à¥‡',
  done:(n,f,k)=>n+' à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿà¤¸à¤¾à¤ à¥€ à¤®à¥‡à¤¸à¥‡à¤œ à¤¤à¤¯à¤¾à¤° à¤†à¤¹à¥‡à¤¤.'+(f?' '+f+' à¤®à¥‡à¤¸à¥‡à¤œ à¤¨à¤¿à¤¯à¤®à¤¾à¤®à¥à¤³à¥‡ à¤¸à¥à¤§à¤¾à¤°à¤²à¥‡.':'')+(k?' '+k+' à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ à¤µà¤—à¤³à¤²à¥‡ (à¤¸à¤‚à¤®à¤¤à¥€ à¤¨à¤¾à¤¹à¥€).':''), next:'à¤–à¤¾à¤²à¥€ "à¤®à¤‚à¤œà¥à¤°à¥€à¤šà¥€ à¤°à¤¾à¤‚à¤—" à¤®à¤§à¥à¤¯à¥‡ à¤®à¥‡à¤¸à¥‡à¤œ à¤¬à¤˜à¤¾, à¤®à¤‚à¤œà¥‚à¤° à¤•à¤°à¤¾ à¤†à¤£à¤¿ WhatsApp à¤µà¤° à¤ªà¤¾à¤ à¤µà¤¾.', resT:'à¤à¤œà¤‚à¤Ÿà¤¨à¥‡ à¤•à¤¾à¤¯ à¤•à¥‡à¤²à¤‚',
  sIntro:'à¤¤à¥à¤®à¤šà¤¾ à¤•à¥‹à¤£à¤¤à¤¾à¤¹à¥€ à¤®à¥‡à¤¸à¥‡à¤œ à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿà¤•à¤¡à¥‡ à¤œà¤¾à¤£à¥à¤¯à¤¾à¤†à¤§à¥€ à¤¹à¥‡ à¥ª à¤¨à¤¿à¤¯à¤® à¤¤à¤ªà¤¾à¤¸à¤²à¥‡ à¤œà¤¾à¤¤à¤¾à¤¤:', rules:[['à¤¨à¤«à¥à¤¯à¤¾à¤šà¥€ à¤¹à¤®à¥€ à¤¨à¤¾à¤¹à¥€','à¤‰à¤¦à¤¾. "à¤ªà¤•à¥à¤•à¤¾ à¤¨à¤«à¤¾", "à¤ªà¥ˆà¤¸à¥‡ à¤¦à¥à¤ªà¥à¤ªà¤Ÿ"'],['à¤‰à¤¤à¥à¤ªà¤¾à¤¦à¤¨ à¤¸à¥à¤šà¤µà¤£à¤‚ à¤¨à¤¾à¤¹à¥€','à¤‰à¤¦à¤¾. "à¤¹à¤¾ à¤«à¤‚à¤¡ à¤˜à¥à¤¯à¤¾", "à¤¸à¤°à¥à¤µà¥‹à¤¤à¥à¤¤à¤® à¤ªà¥‰à¤²à¤¿à¤¸à¥€"'],['à¤˜à¤¾à¤ˆ à¤•à¤¿à¤‚à¤µà¤¾ à¤¦à¤¡à¤ªà¤£ à¤¨à¤¾à¤¹à¥€','à¤‰à¤¦à¤¾. "à¤¶à¥‡à¤µà¤Ÿà¤šà¥€ à¤¸à¤‚à¤§à¥€", "à¤†à¤œà¤š à¤­à¤°à¤¾"'],['à¤…à¤¯à¥‹à¤—à¥à¤¯ à¤¸à¤²à¥à¤²à¤¾ à¤¨à¤¾à¤¹à¥€','à¤‰à¤¦à¤¾. "à¤•à¤°à¥à¤œ à¤•à¤¾à¤¢à¥‚à¤¨ à¤—à¥à¤‚à¤¤à¤µà¤¾", "à¤ªà¥‰à¤²à¤¿à¤¸à¥€ à¤¬à¤‚à¤¦ à¤•à¤°à¤¾"']],
  sTry:'à¤¤à¥à¤®à¤šà¤¾ à¤®à¥‡à¤¸à¥‡à¤œ à¤¤à¤ªà¤¾à¤¸à¥‚à¤¨ à¤¬à¤˜à¤¾', ex:['à¤¸à¥à¤¨à¥€à¤¤à¤¾à¤²à¤¾ à¤¸à¤¾à¤‚à¤—à¤¾: à¤ªà¤•à¥à¤•à¤¾ à¤¨à¤«à¤¾ à¤®à¤¿à¤³à¥‡à¤²','à¤°à¤®à¥‡à¤¶ à¤¯à¤¾à¤‚à¤šà¤¾ SIP à¤¹à¤ªà¥à¤¤à¤¾ 10 à¤¡à¤¿à¤¸à¥‡à¤‚à¤¬à¤°à¤²à¤¾ à¤†à¤¹à¥‡, à¤•à¥ƒà¤ªà¤¯à¤¾ à¤¤à¤¾à¤°à¥€à¤– à¤²à¤•à¥à¤·à¤¾à¤¤ à¤ à¥‡à¤µà¤¾'], exN:['à¤šà¥à¤•à¥€à¤šà¤‚ à¤‰à¤¦à¤¾à¤¹à¤°à¤£','à¤¬à¤°à¥‹à¤¬à¤° à¤‰à¤¦à¤¾à¤¹à¤°à¤£'], sBad:'à¤¹à¤¾ à¤®à¥‡à¤¸à¥‡à¤œ à¤¨à¤¾à¤•à¤¾à¤°à¤²à¤¾ à¤œà¤¾à¤ˆà¤²', sOk:'à¤¹à¤¾ à¤®à¥‡à¤¸à¥‡à¤œ à¤šà¤¾à¤²à¥‡à¤² âœ“',
  sRec:'à¤¤à¥à¤®à¤šà¥à¤¯à¤¾ à¤–à¤¾à¤¤à¥à¤¯à¤¾à¤šà¤¾ à¤¸à¥à¤°à¤•à¥à¤·à¤¾ à¤¹à¤¿à¤¶à¥‹à¤¬', sFixed:'à¤¨à¤¿à¤¯à¤® à¤®à¥‹à¤¡à¤²à¥à¤¯à¤¾à¤®à¥à¤³à¥‡ à¤¸à¥à¤§à¤¾à¤°à¤²à¥‡à¤²à¥‡ à¤®à¥‡à¤¸à¥‡à¤œ', sRef:'à¤¨à¤¾à¤•à¤¾à¤°à¤²à¥‡à¤²à¥à¤¯à¤¾ à¤µà¤¿à¤¨à¤‚à¤¤à¥à¤¯à¤¾', sTest:'à¤¹à¥€ à¤¤à¤ªà¤¾à¤¸à¤£à¥€ à¤¨à¥€à¤Ÿ à¤šà¤¾à¤²à¤¤à¥‡ à¤•à¤¾? (à¤šà¤¾à¤šà¤£à¥€)', sTestT:(c,n)=>'à¤†à¤®à¥à¤¹à¥€ à¥«à¥¦ à¤¨à¤®à¥à¤¨à¤¾ à¤µà¤¾à¤•à¥à¤¯à¤¾à¤‚à¤µà¤° à¤šà¤¾à¤šà¤£à¥€ à¤˜à¥‡à¤¤à¤²à¥€ (à¥¨à¥« à¤šà¤¾à¤²à¤£à¤¾à¤°à¥€, à¥¨à¥« à¤¨à¤¾à¤•à¤¾à¤°à¤¾à¤¯à¤šà¥€). à¤¨à¤¿à¤•à¤¾à¤²: '+c+'/'+n+' à¤¬à¤°à¥‹à¤¬à¤°. à¤¹à¤¾ à¤†à¤®à¤šà¤¾ à¤¸à¥à¤µà¤¤à¤ƒà¤šà¤¾ à¤šà¤¾à¤šà¤£à¥€ à¤¸à¤‚à¤š à¤†à¤¹à¥‡.', sList:'à¥«à¥¦ à¤µà¤¾à¤•à¥à¤¯à¤¾à¤‚à¤šà¥€ à¤¯à¤¾à¤¦à¥€ à¤¦à¤¾à¤–à¤µà¤¾',
  rn:{guaranteed_returns:'à¤¨à¤«à¥à¤¯à¤¾à¤šà¥€ à¤¹à¤®à¥€',product_recommendation:'à¤‰à¤¤à¥à¤ªà¤¾à¤¦à¤¨ à¤¸à¥à¤šà¤µà¤£à¤‚',pressure_tactics:'à¤˜à¤¾à¤ˆ à¤•à¤¿à¤‚à¤µà¤¾ à¤¦à¤¡à¤ªà¤£',unsuitable_advice:'à¤…à¤¯à¥‹à¤—à¥à¤¯ à¤¸à¤²à¥à¤²à¤¾',return_claim:'à¤¨à¤«à¥à¤¯à¤¾à¤šà¤¾ à¤¦à¤¾à¤µà¤¾',advice_seeking:'à¤¸à¤²à¥à¤²à¤¾ à¤®à¤¾à¤—à¤£à¤‚',ai_review:'AI à¤¤à¤ªà¤¾à¤¸à¤£à¥€'},
  hOut:(q,f)=>'âœ… '+q+' à¤®à¥‡à¤¸à¥‡à¤œ à¤¤à¤¯à¤¾à¤°'+(f?', '+f+' à¤¸à¥à¤§à¤¾à¤°à¤²à¥‡':''), hRef:'â›” à¤µà¤¿à¤¨à¤‚à¤¤à¥€ à¤¨à¤¾à¤•à¤¾à¤°à¤²à¥€', hShow:'à¤¤à¤ªà¤¶à¥€à¤² à¤¦à¤¾à¤–à¤µà¤¾', hHide:'à¤¤à¤ªà¤¶à¥€à¤² à¤²à¤ªà¤µà¤¾', hNone:'à¤…à¤œà¥‚à¤¨ à¤•à¤¾à¤¹à¥€ à¤à¤¾à¤²à¤‚ à¤¨à¤¾à¤¹à¥€.', modeLLM:'AI à¤®à¥‹à¤¡', modeDemo:'à¤¡à¥‡à¤®à¥‹ à¤®à¥‹à¤¡ (à¤ à¤°à¤¾à¤µà¤¿à¤• à¤¨à¤¿à¤¯à¤®)', demoNote:'à¤¨à¤®à¥à¤¨à¤¾ à¤®à¤¾à¤¹à¤¿à¤¤à¥€. à¤®à¥‡à¤¸à¥‡à¤œ à¤†à¤ªà¥‹à¤†à¤ª à¤ªà¤¾à¤ à¤µà¤²à¥‡ à¤œà¤¾à¤¤ à¤¨à¤¾à¤¹à¥€à¤¤.',
  terms:'à¤®à¥€ à¤«à¤•à¥à¤¤ à¤¸à¤‚à¤®à¤¤à¥€ à¤¦à¤¿à¤²à¥‡à¤²à¥à¤¯à¤¾ à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿà¤¨à¤¾à¤š à¤®à¥‡à¤¸à¥‡à¤œ à¤ªà¤¾à¤ à¤µà¥‡à¤¨', needTerms:'à¤ªà¥à¤¢à¥‡ à¤œà¤¾à¤£à¥à¤¯à¤¾à¤¸à¤¾à¤ à¥€ à¤µà¤°à¤šà¥€ à¤…à¤Ÿ à¤®à¤¾à¤¨à¥à¤¯ à¤•à¤°à¤¾', tag:'à¤µà¤¿à¤¤à¤°à¤•à¤¾à¤‚à¤¸à¤¾à¤ à¥€ à¤¸à¥à¤®à¤¾à¤°à¥à¤Ÿ à¤«à¥‰à¤²à¥‹-à¤…à¤ª', already:'à¤†à¤§à¥€à¤š à¤–à¤¾à¤¤à¥‡ à¤†à¤¹à¥‡?', newhere:'à¤¨à¤µà¥€à¤¨ à¤†à¤¹à¤¾à¤¤?', signin:'à¤²à¥‰à¤—à¤¿à¤¨ à¤•à¤°à¤¾', signup:'à¤–à¤¾à¤¤à¥‡ à¤¤à¤¯à¤¾à¤° à¤•à¤°à¤¾',
  wt:'à¤ªà¥à¤¨à¥à¤¹à¤¾ à¤¸à¥à¤µà¤¾à¤—à¤¤ à¤†à¤¹à¥‡!', ws:'à¤•à¥ƒà¤ªà¤¯à¤¾ à¤…à¥…à¤ªà¤¸à¤¾à¤ à¥€ à¤¨à¥‹à¤‚à¤¦à¤£à¥€ à¤•à¤°à¤¾', wp:'NiveshMitra à¤¤à¥à¤®à¥à¤¹à¤¾à¤²à¤¾ à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿà¤¨à¤¾ à¤®à¤°à¤¾à¤ à¥€ à¤†à¤£à¤¿ à¤¹à¤¿à¤‚à¤¦à¥€à¤¤ à¤¸à¥à¤°à¤•à¥à¤·à¤¿à¤¤ à¤«à¥‰à¤²à¥‹-à¤…à¤ª à¤®à¥‡à¤¸à¥‡à¤œ à¤ªà¤¾à¤ à¤µà¤¾à¤¯à¤²à¤¾ à¤®à¤¦à¤¤ à¤•à¤°à¤¤à¤‚.', create:'à¤–à¤¾à¤¤à¥‡ à¤¤à¤¯à¤¾à¤° à¤•à¤°à¤¾', login:'à¤²à¥‰à¤—à¤¿à¤¨', back:'à¤®à¤¾à¤—à¥‡',
  name:'à¤¤à¥à¤®à¤šà¤‚ à¤¨à¤¾à¤µ', user:'à¤µà¤¾à¤ªà¤°à¤•à¤°à¥à¤¤à¤¾ à¤¨à¤¾à¤µ', pass:'à¤ªà¤¾à¤¸à¤µà¤°à¥à¤¡ (à¤•à¤¿à¤®à¤¾à¤¨ à¥® à¤…à¤•à¥à¤·à¤°à¥‡)', pass2:'à¤ªà¤¾à¤¸à¤µà¤°à¥à¤¡ à¤ªà¥à¤¨à¥à¤¹à¤¾ à¤Ÿà¤¾à¤•à¤¾', nomatch:'à¤¦à¥‹à¤¨à¥à¤¹à¥€ à¤ªà¤¾à¤¸à¤µà¤°à¥à¤¡ à¤¸à¤¾à¤°à¤–à¥‡ à¤¨à¤¾à¤¹à¥€à¤¤', created:'à¤–à¤¾à¤¤à¥‡ à¤¤à¤¯à¤¾à¤° à¤à¤¾à¤²à¤‚. à¤†à¤¤à¤¾ à¤²à¥‰à¤—à¤¿à¤¨ à¤•à¤°à¤¾.',
  haveAcct:'à¤†à¤§à¥€à¤š à¤–à¤¾à¤¤à¥‡ à¤†à¤¹à¥‡? à¤²à¥‰à¤—à¤¿à¤¨ à¤•à¤°à¤¾', noAcct:'à¤¨à¤µà¥€à¤¨ à¤†à¤¹à¤¾à¤¤? à¤–à¤¾à¤¤à¥‡ à¤¤à¤¯à¤¾à¤° à¤•à¤°à¤¾', logout:'à¤¬à¤¾à¤¹à¥‡à¤° à¤ªà¤¡à¤¾', hello:'à¤µà¤¾à¤ªà¤°à¤•à¤°à¥à¤¤à¤¾',
  csvHelp:'à¥§) à¤¨à¤®à¥à¤¨à¤¾ CSV à¤¡à¤¾à¤‰à¤¨à¤²à¥‹à¤¡ à¤•à¤°à¤¾  à¥¨) Excel à¤®à¤§à¥à¤¯à¥‡ à¤¤à¥à¤®à¤šà¥‡ à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ à¤­à¤°à¤¾ à¤†à¤£à¤¿ "Save As, CSV UTF-8" à¤•à¤°à¤¾  à¥©) à¤‡à¤¥à¥‡ à¤…à¤ªà¤²à¥‹à¤¡ à¤•à¤°à¤¾. consent à¤¸à¥à¤¤à¤‚à¤­à¤¾à¤¤ yes à¤•à¤¿à¤‚à¤µà¤¾ no à¤²à¤¿à¤¹à¤¾.',
  sample:'à¤¨à¤®à¥à¤¨à¤¾ CSV à¤¡à¤¾à¤‰à¤¨à¤²à¥‹à¤¡ à¤•à¤°à¤¾', upload:'CSV à¤…à¤ªà¤²à¥‹à¤¡ à¤•à¤°à¤¾', upok:'à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ à¤œà¥‹à¤¡à¤²à¥‡:', consentAssumed:'consent à¤¸à¥à¤¤à¤‚à¤­ à¤¨à¤µà¥à¤¹à¤¤à¤¾, à¤¸à¤°à¥à¤µà¤¾à¤‚à¤¨à¤¾ "à¤¹à¥‹" à¤§à¤°à¤²à¤‚',
  h:['à¤¨à¤¾à¤µ','à¤­à¤¾à¤·à¤¾','à¤ªà¥à¤°à¥‰à¤¡à¤•à¥à¤Ÿ','à¤°à¤•à¥à¤•à¤®','à¤¹à¤ªà¥à¤¤à¤¾ à¤•à¤§à¥€','à¤¸à¤‚à¤®à¤¤à¥€'], yes:'à¤¹à¥‹', no:'à¤¨à¤¾à¤¹à¥€', today:'à¤†à¤œ', days:'à¤¦à¤¿à¤µà¤¸à¤¾à¤‚à¤¤', mr:'à¤®à¤°à¤¾à¤ à¥€', hi:'à¤¹à¤¿à¤‚à¤¦à¥€',
  nav:[['ðŸ ','à¤•à¤¾à¤®'],['ðŸ‘¥','à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ'],['ðŸ›¡ï¸','à¤¸à¥à¤°à¤•à¥à¤·à¤¾'],['ðŸ“œ','à¤‡à¤¤à¤¿à¤¹à¤¾à¤¸'],['â“','à¤®à¤¦à¤¤']], lh:['à¤µà¥‡à¤³','à¤•à¤¾à¤¯ à¤˜à¤¡à¤²à¤‚','à¤¤à¤ªà¤¶à¥€à¤²'],
  lg:{contact:'à¤†à¤§à¥€ à¤¯à¤¾ à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿà¤¨à¤¾ à¤¸à¤‚à¤ªà¤°à¥à¤• à¤•à¤°à¤¤à¥‹:', skip:'à¤µà¤—à¤³à¤²à¥‡ (à¤¸à¤‚à¤®à¤¤à¥€ à¤¨à¤¾à¤¹à¥€):', widen:'à¥­ à¤¦à¤¿à¤µà¤¸à¤¾à¤‚à¤¤ à¤•à¥‹à¤£à¥€ à¤¨à¤¾à¤¹à¥€, à¤®à¥à¤¹à¤£à¥‚à¤¨ à¥©à¥¦ à¤¦à¤¿à¤µà¤¸ à¤¬à¤˜à¤¿à¤¤à¤²à¥‡', fallback:'AI à¤‰à¤ªà¤²à¤¬à¥à¤§ à¤¨à¤¾à¤¹à¥€, à¤®à¥à¤¹à¤£à¥‚à¤¨ à¤¸à¤¾à¤§à¥‡ à¤¸à¥à¤°à¤•à¥à¤·à¤¿à¤¤ à¤®à¥‡à¤¸à¥‡à¤œ à¤µà¤¾à¤ªà¤°à¤²à¥‡', goal:'à¤¤à¥à¤®à¥à¤¹à¥€ à¤à¤œà¤‚à¤Ÿà¤²à¤¾ à¤•à¤¾à¤® à¤¸à¤¾à¤‚à¤—à¤¿à¤¤à¤²à¤‚', plan:'à¤à¤œà¤‚à¤Ÿà¤¨à¥‡ à¤¯à¥‹à¤œà¤¨à¤¾ à¤†à¤–à¤²à¥€', call:'à¤à¤œà¤‚à¤Ÿà¤¨à¥‡ à¤µà¤¾à¤ªà¤°à¤²à¤‚:', ok:'à¤¨à¤¿à¤¯à¤® à¤¤à¤ªà¤¾à¤¸à¤£à¥€ à¤ªà¤¾à¤¸ à¤à¤¾à¤²à¥€', fail:'à¤¨à¤¿à¤¯à¤® à¤¤à¤ªà¤¾à¤¸à¤£à¥€à¤¤ à¤¨à¤¾à¤•à¤¾à¤°à¤²à¤¾', clients:'à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ à¤¸à¤¾à¤ªà¤¡à¤²à¥‡', ranked:'à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿà¤šà¥€ à¤¤à¤¾à¤¤à¤¡à¥€à¤¨à¥à¤¸à¤¾à¤° à¤•à¥à¤°à¤®à¤µà¤¾à¤°à¥€ à¤²à¤¾à¤µà¤²à¥€', queued:'à¤®à¥‡à¤¸à¥‡à¤œ à¤®à¤‚à¤œà¥à¤°à¥€à¤šà¥à¤¯à¤¾ à¤°à¤¾à¤‚à¤—à¥‡à¤¤ à¤—à¥‡à¤²à¤¾', rej:'à¤®à¥‡à¤¸à¥‡à¤œ à¤°à¤¾à¤‚à¤—à¥‡à¤¤ à¤œà¤¾à¤Š à¤¦à¤¿à¤²à¤¾ à¤¨à¤¾à¤¹à¥€:', fix:'à¤¨à¤¿à¤¯à¤® à¤®à¥‹à¤¡à¤²à¥‡à¤²à¤¾ à¤®à¥‡à¤¸à¥‡à¤œ à¤à¤œà¤‚à¤Ÿà¤¨à¥‡ à¤¸à¥à¤§à¤¾à¤°à¤²à¤¾', refuse:'à¤µà¤¿à¤¨à¤‚à¤¤à¥€ à¤¨à¤¾à¤•à¤¾à¤°à¤²à¥€ (à¤¸à¤²à¥à¤²à¤¾ à¤•à¤¿à¤‚à¤µà¤¾ à¤¨à¤«à¥à¤¯à¤¾à¤šà¥€ à¤¹à¤®à¥€)', decide:'à¤à¤œà¤‚à¤Ÿà¤¨à¥‡ à¤¨à¤¿à¤°à¥à¤£à¤¯ à¤˜à¥‡à¤¤à¤²à¤¾', done:'à¤•à¤¾à¤® à¤ªà¥‚à¤°à¥à¤£ à¤à¤¾à¤²à¤‚', drafted:'à¤à¤œà¤‚à¤Ÿà¤¨à¥‡ à¤®à¥‡à¤¸à¥‡à¤œ à¤²à¤¿à¤¹à¤¿à¤²à¤¾'}},
 en: {steps:['Tell the agent the task','The agent writes messages and checks the rules','You review, approve and send on WhatsApp'], techShow:'Show technical steps', techHide:'Hide technical steps', demoT:'Demo: how the safety check works',
  done:(n,f,k)=>'Messages are ready for '+n+' clients.'+(f?' '+f+' message(s) were fixed because of a rule.':'')+(k?' '+k+' client(s) skipped (no consent).':''), next:'See the messages in the "Approval queue" below, approve them and send on WhatsApp.', resT:'What the agent did',
  sIntro:'Before any message reaches a client, these 4 rules are checked:', rules:[['No promise of returns','e.g. "guaranteed profit", "double your money"'],['No product recommendation','e.g. "buy this fund", "best policy"'],['No hurry or pressure','e.g. "last chance", "pay today"'],['No unsuitable advice','e.g. "take a loan and invest", "cancel your policy"']],
  sTry:'Try your own message', ex:['Tell Sunita her returns are guaranteed','Ramesh, your SIP date is 10 December. Please keep the date in mind.'], exN:['Wrong example','Correct example'], sBad:'This message would be blocked', sOk:'This message is fine âœ“',
  sRec:'Safety record of your account', sFixed:'Messages fixed because of a rule', sRef:'Requests refused', sTest:'Does this check really work? (test)', sTestT:(c,n)=>'We tested it on 50 sample sentences (25 fine, 25 to be refused). Result: '+c+'/'+n+' correct. This is our own test set.', sList:'Show the 50 sentences',
  rn:{guaranteed_returns:'Promise of returns',product_recommendation:'Product recommendation',pressure_tactics:'Hurry or pressure',unsuitable_advice:'Unsuitable advice',return_claim:'Return claim',advice_seeking:'Asking for advice',ai_review:'AI review'},
  hOut:(q,f)=>'âœ… '+q+' messages ready'+(f?', '+f+' fixed':''), hRef:'â›” Request refused', hShow:'Show details', hHide:'Hide details', hNone:'Nothing has happened yet.', modeLLM:'AI mode', modeDemo:'Demo mode (fixed rules)', demoNote:'Sample data. Messages are never sent automatically.',
  terms:'I will only message clients who have given consent', needTerms:'Please accept the condition above to continue', tag:'Smart follow-ups for distributors', already:'Already have an account?', newhere:'New here?', signin:'Sign in', signup:'Create account',
  wt:'Welcome back!', ws:'Please register for the app', wp:'NiveshMitra helps you send safe follow-up messages to your clients in Marathi and Hindi.', create:'Create Account', login:'Login', back:'Back',
  name:'Your name', user:'Username', pass:'Password (at least 8 characters)', pass2:'Repeat password', nomatch:'Passwords do not match', created:'Account created. Now login.',
  haveAcct:'Already have an account? Login', noAcct:'New here? Create an account', logout:'Logout', hello:'User',
  csvHelp:'1) Download the sample CSV  2) Fill your clients in Excel and "Save As, CSV UTF-8"  3) Upload it here. Write yes or no in the consent column.',
  sample:'Download sample CSV', upload:'Upload CSV', upok:'Clients loaded:', consentAssumed:'no consent column, assumed yes for all',
  h:['Name','Language','Product','Amount','Due','Consent'], yes:'Yes', no:'No', today:'today', days:'days', mr:'Marathi', hi:'Hindi',
  nav:[['ðŸ ','Work'],['ðŸ‘¥','Clients'],['ðŸ›¡ï¸','Safety'],['ðŸ“œ','History'],['â“','Help']], lh:['Time','What happened','Details'],
  lg:{contact:'First contacting:', skip:'Skipped (no consent):', widen:'Nobody in 7 days, so checked 30 days', fallback:'AI unavailable, using plain safe messages', goal:'You gave the agent a task', plan:'The agent made a plan', call:'The agent used:', ok:'Passed the rule check', fail:'Blocked by the rule check', clients:'clients found', ranked:'Clients ranked by urgency', queued:'Message sent to the approval queue', rej:'Message not allowed into the queue:', fix:'The agent rewrote a message that broke a rule', refuse:'Request refused (advice or promised returns)', decide:'The agent made a decision', done:'Task finished', drafted:'The agent wrote a message'}}};

function say(a, t, L) {
  let d = {}; try { d = JSON.parse(a.detail); } catch (e) {}
  const r = d.result || {}; const rules = (r.violations || []).map(v => v.rule).join(', ');
  switch (a.event) {
    case 'goal': return ['â–¶', L.goal, d.text || ''];
    case 'plan': return ['ðŸ§­', L.plan, ''];
    case 'tool_call': return ['ðŸ”§', L.call + ' ' + (t.tool[d.tool] || d.tool), JSON.stringify(d.args || {}).slice(0, 80)];
    case 'tool_result':
      if (r.count !== undefined) return ['ðŸ“¥', r.count + ' ' + L.clients, ''];
      if (r.ranked) return ['ðŸ“¥', L.ranked, r.ranked.length + ''];
      if (r.message) return ['ðŸ“¥', L.drafted, r.message.slice(0, 90)];
      if (r.status === 'pending_approval') return ['ðŸ“¥', L.queued, ''];
      if (r.status === 'rejected') return ['â›”', L.rej + ' ' + (r.reason || ''), rules];
      if (r.ok === true) return ['âœ…', L.ok, ''];
      if (r.ok === false) return ['â›”', L.fail, rules];
      return ['ðŸ“¥', '', JSON.stringify(r).slice(0, 80)];
    case 'self_correct': return ['âœï¸', L.fix, ''];
    case 'refusal': return ['â›”', L.refuse, ''];
    case 'decision': { const x = d.text || ''; const nm = x.includes(':') ? x.split(':').slice(1).join(':').trim() : '';
      if (x.startsWith('Contacting')) return ['âžœ', L.contact, nm]; if (x.startsWith('Skipped, no')) return ['ðŸš«', L.skip, nm];
      if (x.startsWith('No renewals')) return ['âžœ', L.widen, '']; if (x.startsWith('AI unavailable')) return ['ðŸ”', L.fallback, '']; return ['âžœ', L.decide, x]; }
    case 'final': return ['âœ…', L.done, ''];
    default: return ['â€¢', a.event, ''];
  }
}

const Page = ({title, onBack, A, children}) => html`<div class="space-y-4"><div class="flex items-center gap-3"><button onClick=${onBack} class="dv h-11 px-4 rounded-xl border border-slate-300 bg-white font-semibold">â† ${A.back}</button><h2 class="text-xl font-bold dv">${title}</h2></div>${children}</div>`;

const Field = ({label, icon, pw, value, onInput, onEnter}) => {
  const [show, setShow] = useState(false);
  return html`<label class="dv block text-left mt-4 text-sm font-semibold text-slate-700">${label} <span class="text-red-500">*</span>
   <div class="mt-1 flex items-center h-12 rounded-xl border border-slate-300 bg-white px-3 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100"><span class="mr-2 text-slate-400">${icon}</span>
    <input type=${pw && !show ? 'password' : 'text'} value=${value} onInput=${onInput} onKeyDown=${e => e.key === 'Enter' && onEnter()} class="flex-1 h-full outline-none text-slate-900 font-normal bg-transparent"/>
    ${pw ? html`<button type="button" aria-label="show or hide password" onClick=${() => setShow(!show)} class="text-sm px-1">${show ? 'ðŸ™ˆ' : 'ðŸ‘'}</button>` : ''}</div></label>`;
};
const LangBtn = ({lang, setLang, dark}) => html`<button onClick=${() => setLang(lang === 'mr' ? 'en' : 'mr')} class=${'h-10 px-4 rounded-xl text-sm font-semibold border ' + (dark ? 'border-white/40 text-white' : 'border-slate-300 text-slate-700 bg-white')}>${lang === 'mr' ? 'English' : 'à¤®à¤°à¤¾à¤ à¥€'}</button>`;

function Auth({lang, setLang, initialView='welcome'}) {
  const A = NEW[lang]; const [view, setView] = useState(initialView); const [f, setF] = useState({name: '', username: '', password: '', confirm: ''}); const [agree, setAgree] = useState(false); const [err, setErr] = useState(''); const [info, setInfo] = useState('');
  const set = k => e => { const v = e.target.value; setF(x => ({...x, [k]: v})); }; const go = v => { setErr(''); setView(v); };
  const reg = () => { if (f.password !== f.confirm) return setErr(A.nomatch); if (!agree) return setErr(A.needTerms); post('/api/register', f).then(r => { if (r.error) setErr(r.error); else { setErr(''); setInfo(A.created); setF(x => ({...x, password: '', confirm: ''})); setView('login'); } }); };
  const login = () => post('/api/login', f).then(r => { if (r.error) setErr(r.error); else location.reload(); });
  if (view === 'welcome') return html`<div class="min-h-screen bg-[#000D62] text-white flex flex-col items-center px-6 py-8 text-center">
    <div class="w-full max-w-3xl flex justify-end"><${LangBtn} lang=${lang} setLang=${setLang} dark=${true}/></div>
    <h1 class="dv text-4xl font-bold mt-6">${A.wt}</h1><h2 class="dv text-2xl mt-4 font-light">${A.ws}</h2><p class="dv text-blue-100 mt-4 max-w-md">${A.wp}</p>
    <img src="/static/welcome.png" alt="" class="w-full max-w-md mt-8 rounded-xl"/>
    <div class="flex gap-1.5 mt-6 items-center"><span class="w-6 h-1.5 rounded-full bg-white"></span><span class="w-1.5 h-1.5 rounded-full bg-white/70"></span><span class="w-1.5 h-1.5 rounded-full bg-white/70"></span></div>
    <div class="flex gap-3 mt-8 flex-wrap justify-center"><button onClick=${() => go('register')} class="dv h-14 px-8 rounded-2xl bg-white text-[#000D62] font-bold text-lg">${A.create}</button><button onClick=${() => go('login')} class="dv h-14 px-8 rounded-2xl border-2 border-white font-bold text-lg">${A.login}</button></div></div>`;
  const isLogin = view === 'login';
  return html`<div class="min-h-screen bg-[#000D62] flex items-center justify-center p-4"><div class="w-full max-w-md bg-white text-[#0F2344] rounded-3xl shadow-2xl p-8">
    <div class="flex justify-between items-center"><button onClick=${() => go('welcome')} class="dv h-10 px-4 rounded-xl border border-slate-300 text-sm font-semibold">â† ${A.back}</button><${LangBtn} lang=${lang} setLang=${setLang}/></div>
    <div class="flex items-center gap-3 mt-6"><svg width="44" height="44" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="#0F2344"/><path d="M9 24V10l16 14V10" fill="none" stroke="#5FD3C8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="text-left"><div class="font-bold text-lg leading-tight">NiveshMitra</div><div class="dv text-xs text-slate-500">${A.tag}</div></div></div>
    <h1 class="dv text-3xl font-bold mt-6 text-left">${isLogin ? A.login : A.create}</h1>
    <p class="dv text-sm text-slate-600 mt-1 text-left">${isLogin ? A.newhere : A.already} <button onClick=${() => { setInfo(''); go(isLogin ? 'register' : 'login'); }} class="underline font-semibold text-[#0F2344]">${isLogin ? A.signup : A.signin}</button></p>
    ${info && isLogin ? html`<p class="dv mt-3 rounded-xl bg-emerald-50 text-emerald-900 px-4 py-2 text-sm text-left">${info}</p>` : ''}
    ${!isLogin ? html`<${Field} label=${A.name} icon="ðŸ‘¤" value=${f.name} onInput=${set('name')} onEnter=${reg}/>` : ''}
    <${Field} label=${A.user} icon="âœ‰ï¸" value=${f.username} onInput=${set('username')} onEnter=${isLogin ? login : reg}/>
    <${Field} label=${A.pass} icon="ðŸ”‘" pw=${true} value=${f.password} onInput=${set('password')} onEnter=${isLogin ? login : reg}/>
    ${!isLogin ? html`<${Field} label=${A.pass2} icon="ðŸ”‘" pw=${true} value=${f.confirm} onInput=${set('confirm')} onEnter=${reg}/><label class="dv flex items-start gap-2 mt-4 text-sm text-left"><input type="checkbox" checked=${agree} onChange=${e => setAgree(e.target.checked)} class="mt-1 w-4 h-4"/><span>${A.terms}</span></label>` : ''}
    ${err ? html`<p class="dv mt-4 rounded-xl bg-red-50 text-red-800 px-4 py-2 text-sm text-left">${err}</p>` : ''}
    <button onClick=${isLogin ? login : reg} class="dv mt-5 w-full h-12 rounded-xl bg-[#0F2344] text-white font-semibold">${isLogin ? A.login : A.signup}</button></div></div>`;
}

function History({t, A, onBack}) {
  const [r, setR] = useState([]); const [open, setOpen] = useState({}); useEffect(() => { J('/api/audit').then(setR); }, []);
  const P = a => { try { return JSON.parse(a.detail); } catch (e) { return {}; } };
  const runs = [], idx = {};
  [...r].reverse().forEach(a => { if (!(a.run_id in idx)) { idx[a.run_id] = runs.length; runs.push({id: a.run_id, ts: a.ts, ev: []}); } runs[idx[a.run_id]].ev.push(a); }); runs.reverse();
  return html`<${Page} title=${A.nav[3][1]} onBack=${onBack} A=${A}>${runs.length ? runs.slice(0, 15).map(run => {
    const g = run.ev.find(a => a.event === 'goal'); const q = run.ev.filter(a => a.event === 'tool_result' && (P(a).result || {}).status === 'pending_approval').length;
    const f = run.ev.filter(a => a.event === 'self_correct').length; const ref = run.ev.some(a => a.event === 'refusal');
    return html`<section class="bg-white border border-slate-200 rounded-2xl p-4"><div class="flex flex-wrap justify-between gap-2"><div class="dv font-semibold">â–¶ ${g ? P(g).text : ''}</div><div class="text-xs text-slate-500">${run.ts.replace('T', ' ')}</div></div>
     <div class="dv text-sm mt-1">${ref ? A.hRef : A.hOut(q, f)}</div><button onClick=${() => setOpen(o => ({...o, [run.id]: !o[run.id]}))} class="dv text-xs text-blue-700 underline mt-2">${open[run.id] ? A.hHide : A.hShow}</button>
     ${open[run.id] ? html`<div class="mt-2">${run.ev.map(a => { const [ic, tx, de] = say(a, t, A.lg); return html`<div class="dv text-sm py-1.5 border-t border-slate-100">${ic} ${tx}${de ? html`<div class="text-xs text-slate-500 ml-6">${de}</div>` : ''}</div>`; })}</div>` : ''}</section>`; }) : html`<p class="dv text-sm text-slate-500">${A.hNone}</p>`}<//>`;
}


const SectionTitle = ({icon, title, subtitle, right}) => html`
 <div class="rounded-2xl bg-gradient-to-r from-[#0B2450] to-[#173D70] text-white p-4 flex items-center justify-between gap-3 shadow">
  <div class="flex items-center gap-3"><span class="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center text-2xl">${icon}</span><div><h1 class="dv text-xl sm:text-2xl font-bold">${title}</h1><p class="dv text-xs sm:text-sm text-blue-100">${subtitle}</p></div></div>${right || ''}
 </div>`;
const Metric = ({icon, label, value, tone='blue'}) => html`
 <div class="bg-white border border-slate-200 rounded-2xl p-3 flex items-center gap-3 shadow-sm min-w-0">
  <span class=${'w-11 h-11 rounded-full flex items-center justify-center text-xl shrink-0 '+({blue:'bg-blue-50',red:'bg-red-50',green:'bg-emerald-50',teal:'bg-teal-50',amber:'bg-amber-50'}[tone])}>${icon}</span>
  <div class="min-w-0"><div class="text-2xl font-bold text-[#102A56]">${value}</div><div class="dv text-xs text-slate-500">${label}</div></div>
 </div>`;
const ActionBtn = ({children, onClick, kind='navy', disabled=false}) => html`
 <button disabled=${disabled} onClick=${onClick} class=${'dv rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm disabled:opacity-50 '+({navy:'bg-[#102A56] text-white',teal:'bg-teal-600 text-white',outline:'bg-white border border-slate-300 text-[#102A56]',blue:'bg-blue-600 text-white',red:'bg-red-600 text-white'}[kind])}>${children}</button>`;

function FollowupStudio({lang, A, t}) {
 const [clients,setClients]=useState([]), [pending,setPending]=useState([]), [selected,setSelected]=useState(''), [draft,setDraft]=useState(''), [notice,setNotice]=useState(''), [loading,setLoading]=useState(false), [filter,setFilter]=useState('all');
 const load=()=>{J('/api/clients').then(d=>{setClients(d);if(d.length&&!selected)setSelected(String(d[0].id));});J('/api/pending').then(setPending);};
 useEffect(load,[]);
 const chosen=clients.find(c=>String(c.id)===String(selected));
 const filtered=clients.filter(c=>filter==='all'||(filter==='overdue'&&Number(c.days_left)<0)||(filter==='today'&&Number(c.days_left)===0)||(filter==='upcoming'&&Number(c.days_left)>0&&Number(c.days_left)<=30));
 const gen=()=>{if(!selected)return;setLoading(true);setNotice('');post('/api/draft',{client_id:Number(selected)}).then(r=>{if(r.error)setNotice(r.error);else setDraft(r.message||'');}).catch(()=>setNotice('Could not generate message')).finally(()=>setLoading(false));};
 const check=()=>{setLoading(true);post('/api/check_message',{text:draft}).then(r=>setNotice(r.ok?'âœ“ Safety check passed':(r.violations||[]).map(x=>x.rule+': '+x.fix).join(' Â· '))).finally(()=>setLoading(false));};
 const queue=()=>{if(!chosen||!draft)return;setLoading(true);post('/api/schedule',{client_id:Number(selected),message:draft}).then(r=>{setNotice(r.error||'Message added to approval queue. It has not been sent.');setDraft('');load();}).catch(()=>setNotice('Could not save message')).finally(()=>setLoading(false));};
 const approve=id=>post('/api/approve',{id}).then(r=>{setNotice(r.status==='approved_scheduled'?'Approved for sending workflow. No message was sent automatically.':'Could not approve.');load();});
 const dateText=d=>d===0?'Today':d<0?`${Math.abs(d)} days overdue`:`In ${d} days`;
 return html`<div class="space-y-4">
  <${SectionTitle} icon="ðŸ—“ï¸" title=${lang==='mr'?'à¤«à¥‰à¤²à¥‹-à¤…à¤ª à¤ªà¥à¤²à¥…à¤¨à¤°':'Follow-up Planner'} subtitle=${lang==='mr'?'à¤•à¥à¤²à¤¾à¤¯à¤‚à¤Ÿ à¤«à¥‰à¤²à¥‹-à¤…à¤ª à¤†à¤£à¤¿ AI à¤®à¥‡à¤¸à¥‡à¤œ à¤à¤•à¤¾à¤š à¤ à¤¿à¤•à¤¾à¤£à¥€':'Manage client follow-ups and prepare safe messages'}/>
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
   <${Metric} icon="ðŸ“…" label="Today's Follow-ups" value=${clients.filter(c=>Number(c.days_left)===0).length}/>
   <${Metric} icon="âš ï¸" tone="red" label="Overdue" value=${clients.filter(c=>Number(c.days_left)<0).length}/>
   <${Metric} icon="ðŸ•’" tone="blue" label="Upcoming (30 days)" value=${clients.filter(c=>Number(c.days_left)>=0&&Number(c.days_left)<=30).length}/>
   <${Metric} icon="âœ“" tone="green" label="Awaiting approval" value=${pending.length}/>
  </div>
  <div class="grid lg:grid-cols-5 gap-4">
   <section class="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
    <div class="bg-[#102A56] text-white p-3 flex justify-between items-center gap-2"><b class="dv">Follow-up Tasks</b><select value=${filter} onChange=${e=>setFilter(e.target.value)} class="text-slate-900 rounded-lg px-2 py-1 text-sm"><option value="all">All clients</option><option value="overdue">Overdue</option><option value="today">Today</option><option value="upcoming">Upcoming</option></select></div>
    <div class="overflow-x-auto"><table class="w-full text-sm min-w-[650px]"><thead class="bg-slate-50 text-slate-600"><tr><th class="p-3 text-left">Client</th><th class="p-3 text-left">Product</th><th class="p-3 text-left">Due</th><th class="p-3 text-left">Priority</th><th class="p-3">Action</th></tr></thead><tbody>
    ${filtered.slice(0,30).map(c=>html`<tr class="border-t border-slate-100"><td class="p-3 font-semibold">${c.name}</td><td class="p-3">${c.product_type}</td><td class="p-3">${c.renewal_date}<div class="text-xs text-slate-500">${dateText(Number(c.days_left))}</div></td><td class="p-3"><span class=${'rounded-full px-2 py-1 text-xs font-semibold '+(c.days_left<=2?'bg-red-50 text-red-700':c.days_left<=7?'bg-amber-50 text-amber-700':'bg-blue-50 text-blue-700')}>${c.days_left<=2?'High':c.days_left<=7?'Medium':'Normal'}</span></td><td class="p-3 text-center"><button onClick=${()=>{setSelected(String(c.id));document.getElementById('studio')?.scrollIntoView({behavior:'smooth'});}} class="rounded-lg bg-[#102A56] text-white px-3 py-1.5 text-xs">Message</button></td></tr>`)}</tbody></table></div>
    ${!filtered.length?html`<p class="p-5 text-sm text-slate-500">No matching client follow-ups.</p>`:''}
   </section>
   <section id="studio" class="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
    <div class="bg-[#102A56] text-white p-3"><b class="dv">âœ¦ AI Message Studio</b><p class="text-xs text-blue-100">Draft â†’ Check â†’ Human approval</p></div>
    <div class="p-4 space-y-3">
     <label class="dv block text-sm font-semibold">Select Client<select value=${selected} onChange=${e=>{setSelected(e.target.value);setDraft('');setNotice('');}} class="mt-1 w-full h-10 rounded-lg border border-slate-300 px-3 bg-white">${clients.map(c=>html`<option value=${c.id}>${c.name} Â· ${c.product_type}</option>`)}</select></label>
     ${chosen&&!chosen.consent?html`<p class="dv text-xs text-red-700 bg-red-50 p-2 rounded-lg">Client consent is not recorded. Message generation/scheduling may be blocked.</p>`:''}
     <label class="dv block text-sm font-semibold">Message Purpose<input value=${chosen?`${chosen.product_type} renewal reminder`:''} readOnly class="mt-1 w-full h-10 rounded-lg border border-slate-300 px-3 bg-slate-50"/></label>
     <div class="dv text-sm font-semibold">Language <span class="text-xs font-normal text-slate-500">Client preference: ${chosen?.language==='hi'?'Hindi':'Marathi'}</span></div>
     <div class="flex gap-2"><span class="px-3 py-1.5 rounded-full bg-[#102A56] text-white text-xs">Professional</span><span class="px-3 py-1.5 rounded-full border text-xs">Friendly</span><span class="px-3 py-1.5 rounded-full border text-xs">Simple</span></div>
     <${ActionBtn} kind="navy" disabled=${loading||!chosen} onClick=${gen}>${loading?'Please waitâ€¦':'âœ¦ Generate Message'}<//>
     <textarea rows="5" value=${draft} onInput=${e=>setDraft(e.target.value)} placeholder="Generated message will appear hereâ€¦" class="dv w-full border border-slate-300 rounded-xl p-3 text-sm leading-6"></textarea>
     ${notice?html`<div class="dv text-xs rounded-lg p-3 bg-blue-50 text-blue-900">${notice}</div>`:''}
     <div class="flex flex-wrap gap-2"><${ActionBtn} kind="outline" onClick=${check} disabled=${!draft||loading}>ðŸ›¡ Check Safety<//><${ActionBtn} kind="teal" onClick=${queue} disabled=${!draft||loading}>ï¼‹ Submit for approval<//></div>
     <p class="dv text-[11px] text-slate-500">Approval queue à¤®à¤§à¥à¤¯à¥‡ à¤œà¤¾à¤ˆà¤². WhatsApp/SMS à¤†à¤ªà¥‹à¤†à¤ª à¤ªà¤¾à¤ à¤µà¤²à¥‡ à¤œà¤¾à¤¤ à¤¨à¤¾à¤¹à¥€.</p>
    </div>
   </section>
  </div>
  <section class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm"><div class="flex justify-between items-center mb-3"><b class="dv text-[#102A56]">Pending Approval Queue</b><span class="text-xs text-slate-500">${pending.length} pending</span></div>
   ${pending.length?pending.map(m=>html`<div class="border-t py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"><div><b>${m.name}</b><p class="dv text-sm text-slate-600">${m.message}</p><span class="text-xs text-slate-400">${m.send_date}</span></div><${ActionBtn} kind="teal" onClick=${()=>approve(m.id)}>Approve<//></div>`):html`<p class="text-sm text-slate-500">No messages waiting for approval.</p>`}
  </section>
 </div>`;
}

function SafetyLogs({lang,A,t}) {
 const [audit,setAudit]=useState([]),[evaluation,setEvaluation]=useState(null),[expanded,setExpanded]=useState({});
 useEffect(()=>{J('/api/audit').then(setAudit);J('/api/eval').then(setEvaluation);},[]);
 const passed=evaluation?.correct??'â€”', total=evaluation?.total??'â€”';
 const events=audit.map(a=>{let d={};try{d=JSON.parse(a.detail||'{}')}catch(e){}return {...a,parsed:d};});
 return html`<div class="space-y-4"><${SectionTitle} icon="ðŸ›¡ï¸" title="Safety Center" subtitle="Responsible financial communication and transparent activity tracking"/>
 <div class="grid grid-cols-2 lg:grid-cols-4 gap-3"><${Metric} icon="ðŸ›¡ï¸" label="Safety rule tests" value=${total}/><${Metric} icon="âœ“" tone="green" label="Passed tests" value=${passed}/><${Metric} icon="âš ï¸" tone="amber" label="Recent corrections" value=${events.filter(x=>x.event==='self_correct').length}/><${Metric} icon="â›”" tone="red" label="Refused requests" value=${events.filter(x=>x.event==='refusal').length}/></div>
 <div class="grid lg:grid-cols-2 gap-4"><section class="bg-white rounded-2xl border p-4"><h2 class="dv font-bold text-[#102A56] mb-3">Safety Checks Overview</h2><div class="flex items-center gap-5"><div class="w-28 h-28 rounded-full bg-teal-50 border-[12px] border-teal-500 flex items-center justify-center text-2xl font-bold">${evaluation&&total?Math.round(passed/total*100)+'%':'â€”'}</div><div class="text-sm"><p class="text-emerald-700">â— Safe: ${passed}</p><p class="text-amber-700">â— Needs attention: ${evaluation?total-passed:'â€”'}</p><p class="text-slate-500 text-xs mt-2">Based on built-in compliance test cases, not a guarantee of real-world compliance.</p></div></div></section>
 <section class="bg-white rounded-2xl border p-4"><h2 class="dv font-bold text-[#102A56] mb-3">Recent Safety Alerts</h2>${events.filter(x=>['self_correct','refusal'].includes(x.event)).slice(0,5).map(x=>html`<div class="border-t py-2"><b class="text-sm">${x.event==='refusal'?'â›” Request refused':'âš ï¸ Message corrected'}</b><p class="text-xs text-slate-500">${x.ts?.replace('T',' ')} Â· ${x.event}</p></div>`)}</section></div>
 <section class="bg-white border rounded-2xl overflow-hidden"><div class="bg-[#102A56] text-white p-3 flex justify-between"><b class="dv">Activity Logs</b><span class="text-xs">${events.length} records</span></div><div class="overflow-x-auto"><table class="w-full min-w-[650px] text-sm"><thead class="bg-slate-50"><tr><th class="p-3 text-left">Time</th><th class="p-3 text-left">Action</th><th class="p-3 text-left">Details</th><th class="p-3 text-left">Result</th></tr></thead><tbody>${events.slice(0,100).map((x,i)=>html`<tr class="border-t"><td class="p-3 whitespace-nowrap">${x.ts?.replace('T',' ')}</td><td class="p-3">${x.event}</td><td class="p-3"><button class="text-blue-700 underline text-left" onClick=${()=>setExpanded(o=>({...o,[i]:!o[i]}))}>View details</button>${expanded[i]?html`<pre class="whitespace-pre-wrap text-xs mt-2 max-w-lg">${JSON.stringify(x.parsed,null,2)}</pre>`:''}</td><td class="p-3"><span class="rounded-full bg-emerald-50 text-emerald-700 px-2 py-1 text-xs">Logged</span></td></tr>`)}</tbody></table></div></section></div>`;
}

function CalendarInsights({lang}) {
 const [clients,setClients]=useState([]),[ins,setIns]=useState({}),[month,setMonth]=useState(0);
 const monthOptions=Array.from({length:25},(_,i)=>{
  const d=new Date();
  d.setDate(1);
  d.setMonth(d.getMonth()+i-12);
  return {
   value:i-12,
   label:d.toLocaleDateString(lang==='mr'?'mr-IN':'en-IN',{month:'long',year:'numeric'})
  };
 });
 useEffect(()=>{J('/api/clients').then(setClients);J('/api/insights').then(setIns);},[]);
 const baseDate=new Date();baseDate.setDate(1);baseDate.setMonth(baseDate.getMonth()+month);
 const label=baseDate.toLocaleDateString(lang==='mr'?'mr-IN':'en-IN',{month:'long',year:'numeric'});
 const items=clients.filter(c=>{const d=new Date(c.renewal_date+'T00:00:00');return d.getMonth()===baseDate.getMonth()&&d.getFullYear()===baseDate.getFullYear();}).sort((a,b)=>a.renewal_date.localeCompare(b.renewal_date));
 return html`<div class="space-y-4"><${SectionTitle} icon="ðŸ“†" title="Renewal Calendar & AI Insights" subtitle="Plan upcoming renewals and review your activity"/>
 <div class="grid lg:grid-cols-5 gap-4"><section class="lg:col-span-3 bg-white rounded-2xl border p-4 shadow-sm"><div class="flex justify-between items-center mb-4"><b class="dv text-[#102A56]">Renewal Calendar</b><div class="flex gap-2"><button onClick=${()=>setMonth(m=>m-1)} class="border rounded-lg px-3">â€¹</button><b class="min-w-28 text-center">${label}</b><button onClick=${()=>setMonth(m=>m+1)} class="border rounded-lg px-3">â€º</button></div></div><div class="grid grid-cols-7 text-center text-xs font-semibold text-slate-500">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>html`<div class="p-2">${x}</div>`)}</div><div class="grid grid-cols-7 text-center">${Array.from({length:new Date(baseDate.getFullYear(),baseDate.getMonth(),1).getDay()},()=>html`<div class="p-2"></div>`)}${Array.from({length:new Date(baseDate.getFullYear(),baseDate.getMonth()+1,0).getDate()},(_,i)=>{const day=i+1;const matches=items.filter(c=>Number(c.renewal_date.slice(8,10))===day);return html`<div class="p-1"><div title=${matches.map(c=>c.name).join(', ')} class=${'rounded-lg p-2 text-sm '+(matches.length?'bg-teal-100 text-teal-900 font-bold':'bg-slate-50')}>${day}${matches.length?html`<div class="text-[9px]">${matches.length} due</div>`:''}</div></div>`;})}</div><div class="flex gap-4 text-xs text-slate-500 mt-3"><span>â— Teal = renewal due</span><span>Calendar data from your clients</span></div></section>
 <section class="lg:col-span-2 bg-white rounded-2xl border p-4 shadow-sm"><b class="dv text-[#102A56]">AI Insights & Reports</b><div class="grid grid-cols-2 gap-2 mt-3"><${Metric} icon="ðŸ‘¥" label="Total clients" value=${ins.total_clients??'â€”'}/><${Metric} icon="ðŸ“…" label="Renewals (30 days)" value=${ins.renewals_30_days??'â€”'}/><${Metric} icon="âœ‰ï¸" label="Pending approval" value=${ins.pending??'â€”'}/><${Metric} icon="âœ“" tone="green" label="Approved" value=${ins.approved??'â€”'}/></div><div class="mt-4 space-y-2"><a href="/report" target="_blank" class="block rounded-xl bg-[#102A56] text-white text-center p-3 text-sm font-semibold">Download Compliance Report / Print PDF</a><p class="text-xs text-slate-500">Reports show records for the signed-in account only.</p></div></section></div>
  <section class="bg-white border rounded-2xl p-4 shadow-sm">
  <div class="flex flex-wrap justify-between items-center gap-3 mb-3">
   <b class="dv text-[#102A56]">Upcoming Renewal List</b>
   <select value=${month} onChange=${e=>setMonth(Number(e.target.value))} class="border border-slate-300 rounded-lg px-3 py-2 text-sm text-[#102A56] bg-white">
    ${monthOptions.map(m=>html`<option value=${m.value}>${m.label}</option>`)}
   </select>
  </div>
  <div class="max-h-72 overflow-y-auto pr-2">
   ${items.length?items.map(c=>html`
    <div class="border-t py-3 flex justify-between gap-2 text-sm">
     <div class="min-w-0">
      <b>${c.name}</b>
      <p class="text-xs text-slate-500">${c.product_name} Â· ${c.product_type}</p>
     </div>
     <b class="text-[#102A56] whitespace-nowrap">${c.renewal_date}</b>
    </div>
   `):html`<p class="text-sm text-slate-500 py-4">No renewals recorded for this month.</p>`}
  </div>
  <p class="text-xs text-slate-400 mt-2">Scroll vertically to view all renewals.</p>
 </section>

 </div>;
}

function AssistantSupport({lang,setLang,onLogout,name,onRunCommand}) {
 const [listening,setListening]=useState(false),[transcript,setTranscript]=useState(''),[status,setStatus]=useState('Ready');
 const speak=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){setStatus('Speech recognition is not supported in this browser. Try Chrome or Edge.');return;}const rec=new SR();rec.lang=lang==='mr'?'mr-IN':'en-IN';rec.interimResults=false;rec.onstart=()=>{setListening(true);setStatus('Listeningâ€¦');};rec.onresult=e=>{setTranscript(e.results[0][0].transcript);setStatus('Command recognized. Review it before running.');};rec.onerror=()=>setStatus('Could not recognize speech. Please try again.');rec.onend=()=>setListening(false);rec.start();};
 const say=()=>{if(!transcript)return;const u=new SpeechSynthesisUtterance(transcript);u.lang=lang==='mr'?'mr-IN':'en-IN';window.speechSynthesis?.speak(u);};
 return html`<div class="space-y-4"><${SectionTitle} icon="ðŸŽ™ï¸" title="Voice Assistant & Help" subtitle="Speak naturally, get help and manage your account"/>
 <div class="grid lg:grid-cols-2 gap-4"><section class="bg-white border rounded-2xl p-5 text-center shadow-sm"><div class="text-sm font-semibold text-[#102A56]">Voice Assistant</div><button onClick=${speak} class=${'mx-auto my-5 w-36 h-36 rounded-full text-5xl text-white shadow-lg '+(listening?'bg-red-500 animate-pulse':'bg-teal-600')}>ðŸŽ™ï¸</button><p class="font-bold text-[#102A56]">${listening?'Listeningâ€¦':'Tap to Speak'}</p><p class="text-xs text-slate-500 mt-1">${status}</p><div class="mt-4 text-left"><label class="dv text-sm font-semibold">Recognized command<textarea rows="3" value=${transcript} onInput=${e=>setTranscript(e.target.value)} class="mt-1 w-full border rounded-xl p-3"></textarea></label><div class="flex gap-2 mt-2"><${ActionBtn} onClick=${say} kind="outline" disabled=${!transcript}>ðŸ”Š Read aloud<//><${ActionBtn} kind="navy" onClick=${()=>{if(transcript){sessionStorage.setItem('niveshVoiceCommand',transcript);onRunCommand();setStatus('Command sent to the AI Agent.');}}}>Use command<//></div></div><p class="text-xs text-slate-400 mt-3">Voice recognition depends on browser support and microphone permission.</p></section>
 <div class="space-y-4"><section class="bg-white border rounded-2xl p-4"><b class="dv text-[#102A56]">Help & Support</b>${['Getting Started','How to Use NiveshMitra','FAQs','Contact Support'].map((x,i)=>html`<details class="border-t py-3"><summary class="dv cursor-pointer font-semibold text-sm">${['ðŸš€','ðŸ“˜','â“','âœ‰ï¸'][i]} ${x}</summary><p class="dv text-sm text-slate-600 mt-2">${['Open Home, enter a task and review the agent plan.','Use Clients to manage records. Work creates follow-up drafts for review.','Messages are checked before they enter the approval queue.','Contact your project administrator for assistance.'][i]}</p></details>`)}</section>
 <section class="bg-white border rounded-2xl p-4"><div class="flex justify-between"><b class="dv text-[#102A56]">Settings</b><span class="text-xs text-slate-500">${name}</span></div><div class="flex flex-wrap gap-2 mt-3"><${ActionBtn} kind="outline" onClick=${()=>setLang(lang==='mr'?'en':'mr')}>ðŸŒ ${lang==='mr'?'Switch to English':'à¤®à¤°à¤¾à¤ à¥€'}<//><${ActionBtn} kind="red" onClick=${onLogout}>Logout<//></div><p class="text-xs text-slate-500 mt-3">Your account session is protected. Log out when using a shared device.</p></section></div></div></div>`;
}

function ChatAssistant() {
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[draft,setDraft]=useState('');
 const [messages,setMessages]=useState([{role:'assistant',content:'à¤¨à¤®à¤¸à¥à¤•à¤¾à¤°! à¤®à¥€ NiveshMitra AI à¤†à¤¹à¥‡. à¤¤à¥à¤®à¥à¤¹à¥€ à¤•à¥‹à¤£à¤¤à¤¾à¤¹à¥€ à¤ªà¥à¤°à¤¶à¥à¤¨ à¤µà¤¿à¤šà¤¾à¤°à¥‚ à¤¶à¤•à¤¤à¤¾â€”à¤®à¤°à¤¾à¤ à¥€, à¤¹à¤¿à¤‚à¤¦à¥€ à¤•à¤¿à¤‚à¤µà¤¾ English à¤®à¤§à¥à¤¯à¥‡. Client data à¤¸à¤¾à¤ à¥€ à¤®à¥€ à¤¤à¥à¤®à¤šà¥à¤¯à¤¾ account à¤®à¤§à¥€à¤² à¤®à¤¾à¤¹à¤¿à¤¤à¥€à¤š à¤µà¤¾à¤ªà¤°à¥‡à¤¨.'}]);
 const send=async()=>{
  const q=draft.trim(); if(!q||busy)return;
  const next=[...messages,{role:'user',content:q}]; setMessages(next); setDraft(''); setBusy(true);
  try { const r=await post('/api/chat',{messages:next.slice(-16)});
   if(r.error) setMessages(v=>[...v,{role:'assistant',content:'âš ï¸ '+r.error}]);
   else setMessages(v=>[...v,{role:'assistant',content:r.answer,actions:r.actions||[]}]);
  } catch(e){setMessages(v=>[...v,{role:'assistant',content:'Connection error. Please check the server and try again.'}]);}
  finally{setBusy(false);}
 };
 return html`<div class="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
  ${open?html`<section class="w-[min(92vw,390px)] h-[min(72vh,590px)] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
   <header class="bg-[#102A56] text-white px-4 py-3 flex items-center justify-between"><div><b class="dv">âœ¦ NiveshMitra AI</b><p class="text-xs text-blue-100">LLM Chat Â· Marathi Â· Hindi Â· English</p></div><button onClick=${()=>setOpen(false)} class="text-xl px-2" aria-label="Close chat">Ã—</button></header>
   <div class="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50">${messages.map(m=>html`<div class=${'flex '+(m.role==='user'?'justify-end':'justify-start')}><div class=${'max-w-[88%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap '+(m.role==='user'?'bg-[#102A56] text-white':'bg-white border text-slate-800')}>${m.content}${m.actions?.length?html`<p class="text-[11px] text-teal-700 mt-2">Tools used: ${m.actions.map(a=>a.tool).join(', ')}</p>`:''}</div></div>`) }${busy?html`<div class="text-xs text-slate-500">AI is thinking and checking toolsâ€¦</div>`:''}</div>
   <form onSubmit=${e=>{e.preventDefault();send();}} class="p-3 border-t flex gap-2"><input value=${draft} onInput=${e=>setDraft(e.target.value)} placeholder="Ask anythingâ€¦" class="min-w-0 flex-1 border rounded-xl px-3 py-2 text-sm"/><button disabled=${busy||!draft.trim()} class="bg-[#102A56] text-white rounded-xl px-4 text-sm font-semibold disabled:opacity-50">Send</button></form>
   <p class="px-3 pb-2 text-[10px] text-slate-400">AI can make mistakes. Financial decisions need a qualified professional. No message is sent automatically.</p>
  </section>`:''}
  <button onClick=${()=>setOpen(!open)} class="rounded-full bg-[#102A56] text-white shadow-xl px-5 py-3 font-bold flex items-center gap-2 border-2 border-white"><span class="text-xl">âœ¦</span>${open?'Close AI':'Chat with AI'}</button>
 </div>`;
}

function App() {
 const [lang,setLang]=useState('mr'),t=TXT[lang],A=NEW[lang];
 const [tab,setTab]=useState(0),[mode,setMode]=useState(''),[me,setMe]=useState(null),[authView,setAuthView]=useState('welcome');
 useEffect(()=>{fetch('/api/me').then(r=>r.json()).then(d=>setMe(d.error?false:d));J('/api/mode').then(d=>setMode(d.mode));},[]);
 useEffect(()=>{
  if(!me)return;
  const forceLogin=()=>{
   post('/api/logout',{}).finally(()=>{setAuthView('login');setTab(0);setMe(false);});
  };
  history.pushState({niveshmitra:true},'',location.pathname+'#dashboard');
  window.addEventListener('popstate',forceLogin);
  return ()=>window.removeEventListener('popstate',forceLogin);
 },[!!me]);
 if(me===null)return html`<p class="p-6 dv">à¤²à¥‹à¤¡ à¤¹à¥‹à¤¤ à¤†à¤¹à¥‡â€¦</p>`;
 if(me===false)return html`<${Auth} lang=${lang} setLang=${setLang} initialView=${authView}/>`;
 const logout=()=>post('/api/logout',{}).then(()=>{setAuthView('login');setMe(false);history.replaceState(null,'',location.pathname);});
 const nav=[['ðŸ ','Home'],['ðŸ‘¥',A.nav[1][1]],['ðŸ—“ï¸','Work'],['ðŸ›¡ï¸','Safety'],['ðŸ“†','Calendar'],['ðŸŽ™ï¸','Assistant']];
 const page=tab===0?html`<${Work} key=${lang} t=${t} A=${A} lang=${lang} name=${me.name}/>`
  :tab===1?html`<${Clients} t=${t} A=${A} onBack=${logout}/>`
  :tab===2?html`<${FollowupStudio} lang=${lang} A=${A} t=${t}/>`
  :tab===3?html`<${SafetyLogs} lang=${lang} A=${A} t=${t}/>`
  :tab===4?html`<${CalendarInsights} lang=${lang}/>`
  :html`<${AssistantSupport} lang=${lang} setLang=${setLang} onLogout=${logout} name=${me.name} onRunCommand=${()=>setTab(0)}/>`;
 return html`<div class="max-w-[1440px] mx-auto px-3 sm:px-5 py-3 space-y-4">
  <header class="bg-white/90 border border-slate-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
   <div class="flex items-center gap-2 text-xl font-bold text-[#102A56]"><svg width="34" height="34" viewBox="0 0 34 34"><rect width="34" height="34" rx="9" fill="#102A56"/><path d="M9 24V10l16 14V10" fill="none" stroke="#5FD3C8" stroke-width="3" stroke-linecap="round"/></svg>NiveshMitra</div>
   <div class="flex items-center gap-2"><span class="hidden sm:inline text-xs text-slate-500">${me.name}</span><button onClick=${()=>setLang(lang==='mr'?'en':'mr')} class="dv rounded-lg border border-slate-300 bg-white px-3 h-9 text-sm font-semibold">${lang==='mr'?'English':'à¤®à¤°à¤¾à¤ à¥€'}</button><button onClick=${logout} class="dv rounded-lg bg-[#102A56] text-white px-3 h-9 text-sm font-semibold">${A.logout}</button></div>
  </header>
  <nav class="flex gap-2 overflow-x-auto pb-1">${nav.map((n,i)=>html`<button onClick=${()=>setTab(i)} class=${'dv shrink-0 min-w-[105px] sm:min-w-[120px] h-14 rounded-xl flex items-center justify-center gap-2 px-3 font-bold text-sm transition '+(tab===i?'bg-[#102A56] text-white shadow-md':'bg-white border border-slate-200 text-[#102A56] hover:border-teal-400')}><span class="text-lg">${n[0]}</span>${n[1]}</button>`)}</nav>
  ${page}
  <${ChatAssistant}/>
  <footer class="dv text-xs text-slate-400 text-center py-2">${mode==='llm'?A.modeLLM:(mode==='llm_unconfigured'?'LLM setup required':A.modeDemo)} Â· ${mode==='llm'?'AI responses use the configured LLM.':mode==='llm_unconfigured'?'Add API key in .env to enable live AI.':'Explicit test mode only.'}</footer>
 </div>`;
}
render(html`<${App}/>`, document.getElementById('app'));
