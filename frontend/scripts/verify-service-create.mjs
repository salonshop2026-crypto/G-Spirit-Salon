import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'

const source = fs.readFileSync(new URL('../src/contexts/ServicesContext.tsx', import.meta.url), 'utf8')
const code = source.slice(source.indexOf('  const addService ='), source.indexOf('  const updateService ='))
const js = ts.transpileModule(code, {compilerOptions:{target:ts.ScriptTarget.ES2020}}).outputText
const branch = {current:7}
let rows = [], response, payload
const dependencies = {
  activeShopIdRef:branch, isPublicCatalog:false, isSupabaseConfigured:true,
  setServices:change=>{rows=change(rows)}, requireSalonCloudinaryUrl:()=>{}, reportPersistenceError:()=>{},
  getStorageKey:String, localStorage:{setItem(){throw Error('quota')}},
  supabase:{from(table){
    assert.equal(table,'services')
    return {insert(row){payload=row;return this},select(){return this},single(){return response}}
  }}
}
const create = new Function(...Object.keys(dependencies),js+';return addService')(...Object.values(dependencies))
const service = {name:'Hair cut',genderApplicable:'Women',duration:40,price:450}
for (const result of [{data:null},{data:{id:3,shop_id:9}},{error:Error('save denied')}]) {
  response=result
  await assert.rejects(create(service))
}
assert.equal(rows.length,0)
response={data:{id:3,shop_id:7}}
assert.equal((await create(service)).id,'3')
assert.equal(payload.shop_id,7)
assert.equal(payload.total_price,450)
assert.equal(payload.gender_applicable,'FEMALE')
await create(service)
assert.equal(rows.length,1)
response={data:{id:4,shop_id:7}}
const saving=create(service)
branch.current=8
await saving
assert.equal(rows.length,1)
console.log('Service creation and branch consistency passed')
