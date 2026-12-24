import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {cleanRound,api,makeServer} from './server.mjs'
import {once} from 'node:events'
const source=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0]
function reader(store={}){
 const nodes={}
 const elem=id=>nodes[id]??={value:'',focus(){},close(){this.open=false},showModal(){this.open=true},classList:{toggle(){}},dataset:{},setAttribute(){}}
 const ctx=vm.createContext({document:{getElementById:elem,querySelectorAll:()=>[],addEventListener(){}},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},location:{hostname:'example.org'},setTimeout:()=>1,clearTimeout(){}})
 vm.runInContext(source,ctx)
 return expr=>vm.runInContext(expr,ctx)
}
const answer={claim:'It cost four.',verdict:'no',evidence:['asked six'],explanation:'The seller asked six.',question:'What did the seller ask?',answer:'Six.'}
test('two stories, both languages, all prepared excerpts are exact and in bounds',async()=>{
 const r=reader()
 for(const id of ['eid','river'])for(const hi of [false,true]){
 r('db.id="'+id+'";db.hi='+hi)
 const N=r('book().pages.length')
 for(let j=0;j<N;j++){
 r('db.bookmarks[db.id]='+j)
 const n=r('page().qs.length')
 for(let k=0;k<n;k++){await r('createRound('+Boolean(k)+')');assert.ok(r('round.spans.every(s=>lines()[s.row]===s.quote)&&round.front&&round.why'))}
 }
 }
})
test('incorrect price creates a corrected card, review due advances on recall, reload persists',async()=>{
 const store={},r=reader(store)
 await r("action('start')");r("action('pick:yes')");await r("action('verdict')")
 assert.equal(r('db.cards.length'),1);assert.match(r('db.cards[0].back'),/six/);r("action('deck');action('flip:0');action('knew:0')")
 const fresh=reader(store);assert.equal(fresh('due().length'),0);assert.equal(fresh('db.cards[0].box'),1)
})
test('unknown profit is a distinct answer, mistakes and guesses are deduplicated',async()=>{
 const r=reader();await r("action('start')");await r("action('another')");assert.equal(r('round.v'),'unknown')
 r("action('pick:unknown');$('guess').checked=true");await r("judge()");r('addCard()');assert.equal(r('db.cards.length'),1)
 r("action('withdraw')");assert.equal(r('db.cards.length'),0)
})
test('bookmarks are per book, pages after stop excluded from challenges',async()=>{
 const r=reader();await r("action('start')");assert.equal(r("lines().join(' ').includes('rifle')"),false);r("action('read');action('next');action('book:1')");assert.equal(r('pageNo()'),0);r("action('book:0')");assert.equal(r('pageNo()'),1)
})
test('custom text uses a bounded excerpt, escapes markup and exports safe CSV',()=>{
 const r=reader();assert.equal(r('splitText("a".repeat(1900)).length'),2)
 assert.ok(r("esc('<img>').startsWith('&lt;')"));assert.equal(r(`csv([[' =1']]).includes("' =1")`),true)
 assert.ok(r('quoteRound(["A mirror flashed.","The water rolled."],0).v==="no"'))
})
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
