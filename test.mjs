import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {cleanRound,api,makeServer} from './server.mjs'
import {once} from 'node:events'
const answer={claim:'It cost four.',verdict:'no',evidence:['asked six'],explanation:'The seller asked six.',question:'What did the seller ask?',answer:'Six.'}
test('only quote spans in the actual source pass',()=>{
 assert.equal(cleanRound(JSON.stringify(answer),['He asked six.']).spans[0].row,0)
 for(const txt of ['not JSON',JSON.stringify({...answer,evidence:[]}),JSON.stringify(answer)])assert.throws(()=>cleanRound(txt,['Nothing here.']))
})
test('requests use three Sarvam models and meet expected wire formats with simulated replies',async()=>{
 const seen=[]
 const run=api('fixture',async(url,opts)=>{
  assert.equal(opts.headers['api-subscription-key'],'fixture');seen.push(url)
  if(url.endsWith('/speech-to-text')){assert.equal(opts.body.get('model'),'saaras:v4');assert.equal(opts.body.get('file').size,3);return Response.json({transcript:'six'})}
  const body=JSON.parse(opts.body)
  if(url.endsWith('/text-to-speech')){assert.equal(body.language_code,'hi-IN');assert.equal(body.model,'bulbul:v4-flash');return Response.json({audios:['example']})}
  assert.equal(body.model,'sarvam-105b');return Response.json({choices:[{message:{content:JSON.stringify(answer)}}]})
 })
 assert.equal((await run('/api/round',{lines:['He asked six.']})).v,'no')
 assert.equal((await run('/api/speak',{text:'छह पैसे',hi:true})).audio,'example')
 assert.equal((await run('/api/hear',{},Buffer.from('123'),'audio/webm;codecs=opus')).text,'six')
 assert.equal(seen.length,3)
})
test('missing keys and credit errors produce explicit errors',async()=>{
 await assert.rejects(api(null)('/api/speak',{text:'Hello'}),{status:503})
 for(const status of [402,429])await assert.rejects(api('fixture',async()=>new Response(null,{status}))('/api/speak',{text:'Hello'}),{status})
})
test('local proxy rejects cross-site requests and never serves source files',async t=>{
 const port=19911,server=makeServer('',port);server.listen(port,'127.0.0.1');await once(server,'listening');t.after(()=>server.close())
 const url='http://127.0.0.1:'+port
 assert.equal((await fetch(url+'/server.mjs')).status,404)
 assert.equal((await fetch(url+'/api/status').then(r=>r.json())).ready,false)
 assert.equal((await fetch(url+'/api/speak',{method:'POST',headers:{Origin:'https://example.com','X-Jirah':'1'}})).status,404)
 assert.equal((await fetch(url+'/api/round',{method:'POST',headers:{Origin:url,'X-Jirah':'1'}})).status,503)
 assert.match(await fetch(url).then(r=>r.text()),/Cross-examine/)
})


const read=p=>readFileSync(new URL(p,import.meta.url),'utf8')
// Exercise the exact reader source served by Pages. No external test data needed.
const ctx=vm.createContext({assert,console})
const run=s=>vm.runInContext(s,ctx)
const bundle=read('./index.html').split('<script>').at(-1).split('</script>')[0]
const cut=bundle.indexOf('const $=id=>')
assert.ok(cut>0)
run(bundle.slice(0,cut))
test('all 15 chapters reflow without losing any text',()=>{
 run(`const novel=readBook(library[0])
 assert.equal(novel.wc,59018)
 assert.equal(novel.pages.length,327)
 assert.equal(novel.toc.length,15)
 for(const c of novel.toc){
   assert.equal(library[0].chapters[c.ch].lines.join(' '),novel.pages.slice(c.first,c.last+1).flatMap(p=>p.lines).join(' '))
 }`)
})
test('exact evidence and recall across the entire library in both languages',()=>{
 run(`for(const b of library){
  let count=0
  for(const p of readBook(b).pages){
   const guided=guidedFor(b,p);count+=guided.length
   if(!p.part)assert.ok(guided.length>0)
   for(const r of [...guided,cloze(p.lines)]){
    assert.ok(r&&r.front&&r.back)
    assert.ok(r.spans.every(s=>s.quote&&p.lines[s.row].includes(s.quote)))
    if(r.choices)assert.equal(r.choices[Number(r.v)],r.back)
   }
  }
  if(b.id==='hound')assert.equal(count,17)
 }`)
})
test('SM-2 schedules 1, 6, 15 and then 38 days for good recall, across year-end',()=>{
 run(`{
 let c={},d=new Date(2026,11,25,12)
 for(const n of [1,6,15,38]){
  c=sm2(c,4,d);assert.equal(c.days,n);assert.equal(c.ef,2.5)
  assert.ok(!isDue(c,dateKey(n-1,d)));d.setDate(d.getDate()+n)
  assert.equal(c.due,dateKey(0,d));assert.ok(isDue(c,c.due))
 }
 }`)
})
test('individual ease changes intervals, a lapse resets progress, same-day corrections preserve interval',()=>{
 run(`{
 const d=new Date(2026,11,25,12)
 const a=sm2({},5,d),b=sm2(a,5,new Date(2026,11,26)),c=sm2(b,4,new Date(2027,0,1))
 assert.equal(c.ef,2.7);assert.equal(c.days,17)
 const lapse=sm2(c,1,new Date(2027,0,18))
 assert.equal(lapse.reps,0);assert.equal(lapse.days,1);assert.ok(lapse.redo);assert.equal(lapse.lapses,1)
 const correction=sm2(lapse,5,new Date(2027,0,18))
 assert.equal(correction.ef,lapse.ef);assert.equal(correction.reps,0);assert.equal(correction.due,lapse.due);assert.ok(!correction.redo)
 let f={}
 for(let i=0;i<10;i++)f=sm2(f,0,new Date(2026,10,i+1))
 assert.equal(f.ef,1.3)
 assert.throws(()=>sm2({},6))
 }`)
})
test('SM-2 hard but correct repeats in session while maintaining successful count',()=>{
 run(`{const c=sm2({},3);assert.equal(c.reps,1);assert.equal(c.ef,2.36);assert.ok(c.redo);assert.equal(sm2(c,4).reps,1)}`)
})
test('import headings, Hindi text, cross-page splits, escape untrusted text and CSV',()=>{
 run(`{
 const text=textChapters('# One\\nHello there\\n# Two\\nमीरा ने पोस्टकार्ड लिखा।')
 assert.equal(text.length,2);assert.ok(cloze(text[1].lines))
 assert.equal(splitLong('x'.repeat(5000)).join('').length,5000)
 const rendered=markRanges('<img>notes',[{a:0,b:5,id:'a',color:'sky'},{a:2,b:8,id:'b',color:'rose'}])
 assert.ok(!rendered.includes('<img>'))
 assert.ok(csv([['  =1']]).includes("'  =1"))
 assert.throws(()=>validateBook({title:'Empty',author:'Author',chapters:[]}))
 }`)
})
test('retrieval and extractive recap stay within the provided passages',()=>{
 run(`{
 const lines=readBook(library[0]).pages[0].lines
 const source=lines.map((text,row)=>({text,row}))
 const result=retrieve(source,'silver band')
 assert.ok(result[0].text.includes('silver band'))
 assert.ok(keyLines(lines).every(k=>lines[k.row].includes(k.text)))
 assert.equal(retrieve(source,'zzzzzz').length,0)
 }`)
})
test('device questions with fabricated passages are discarded',()=>{
 ctx.sample=answer
 assert.equal(run("verifyQuestion(sample,['He asked six.']).v"),'no')
 assert.throws(()=>run("verifyQuestion(sample,['Other text'])"))
})
test('simulated passage answer requires a real quote',async()=>{
 let quote='asked six'
 const run=api('fixture',async()=>Response.json({choices:[{message:{content:JSON.stringify({answer:'Six.',quote})}}]}))
 const payload={question:'What did he ask?',lines:['He asked six.']}
 assert.equal((await run('/api/ask',payload)).answer,'Six.')
 quote='asked seven'
 assert.equal((await run('/api/ask',payload)).answer,'')
})
test('invite-only mode demands a separate invite, a configured proxy and a matching origin',async t=>{
 const origin='https://reader.example',invite='only-a-local-test-fixture-12345',options={origin,invite}
 assert.throws(()=>makeServer('fixture',9999,undefined,{origin}))
 assert.throws(()=>makeServer(invite,9999,undefined,options))
 const server=makeServer('example-service-secret',9999,async()=>Response.json({audios:['demo']}),options)
 server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close())
 const {request}=await import('node:http')
 const probe=(headers={},path='/')=>new Promise((resolve,reject)=>{
  const req=request({hostname:'127.0.0.1',port:server.address().port,path,headers,method:path==='/'?'GET':'POST'},res=>{
   let body='';res.on('data',d=>body+=d);res.on('end',()=>resolve({status:res.statusCode,body}))
  });req.on('error',reject);req.end(path==='/'?undefined:JSON.stringify({text:'Read this.'}))
 })
 const proxy={host:'reader.example','x-forwarded-proto':'https'}
 const trusted={...proxy,authorization:'Basic '+Buffer.from('reader:'+invite).toString('base64'),'x-jirah':'1'}
 assert.equal((await probe()).status,403)
 assert.equal((await probe(proxy)).status,401)
 const res=await probe(trusted)
 assert.equal(res.status,200);assert.ok(res.body.includes('name="jirah-api"'));assert.ok(!res.body.includes('example-service-secret')&&!res.body.includes(invite))
 assert.equal((await probe({...trusted,origin:'https://other.example'},'/api/speak')).status,404)
 assert.equal((await probe({...trusted,origin},'/api/speak')).status,200)
})
test('the single HTML reader embeds all modules with no external script and no API key field',()=>{
 const html=read('./index.html')
 assert.ok(!/<script[^>]*\bsrc=/i.test(html))
 assert.ok(!html.includes('SARVAM_API_KEY'))
 assert.ok(!html.includes('api-subscription-key'))
 for(const match of html.matchAll(/<script>([\s\S]+?)<\/script>/g))new vm.Script(match[1])
})

