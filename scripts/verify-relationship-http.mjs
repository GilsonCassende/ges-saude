import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {chromium} from '@playwright/test'

process.loadEnvFile('.env')
assert.equal(new URL(process.env.DATABASE_URL).pathname,'/ges_saude')
assert.notEqual(process.env.ALLOW_INDEXING,'true')
const folder='auditoria/2026-12-06-relacionamento'
const base='http://localhost:3000'
const routes=[]
for(const route of ['/','/contactos','/sobre','/politica-da-qualidade','/servicos','/formacao','/formacao/calendario']){
 const response=await fetch(base+route)
 const html=await response.text()
 assert.equal(response.status,200,route)
 assert.match(html,/<meta name="robots" content="[^"]*noindex/)
 routes.push({route,status:response.status,noindex:true})
}
const privateApis=[]
for(const route of ['/api/commercial-requests','/api/notification-outbox','/api/globals/commercial-intake','/api/globals/institution']){
 const response=await fetch(base+route)
 assert.equal(response.status,403,route)
 privateApis.push({route,status:response.status})
}
for(const route of ['/api/courses?depth=2','/api/course-editions?depth=2']){
 const response=await fetch(base+route)
 assert.equal(response.status,200)
 assert.equal((await response.json()).totalDocs,0)
}
const sitemap=await (await fetch(base+'/sitemap.xml')).text()
assert.ok(!sitemap.includes('<loc>'))
const sql=spawnSync('/usr/lib/postgresql/16/bin/psql',['-h',path.resolve('.local'),'-p','55439','-U','ges_saude_owner','-d','ges_saude','-At','-c',"SELECT slug FROM courses WHERE visibility='private' ORDER BY id LIMIT 1"],{encoding:'utf8'})
assert.equal(sql.status,0)
assert.ok(sql.stdout.trim())
assert.equal((await fetch(base+'/formacao/'+encodeURIComponent(sql.stdout.trim()))).status,404)
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--disable-dev-shm-usage']})
const presentation=[]
try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:1000}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'/contactos',{waitUntil:'networkidle'})
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await page.locator('form').count(),0)
  for(const href of ['tel:+244932696664','tel:+244922695094','mailto:gessaude2022@gmail.com'])
   assert.ok(await page.locator(`a[href="${href}"]`).count())
  assert.ok(await page.locator('a[href^="https://wa.me/244932696664?"]').count())
  await page.evaluate(async()=>{
   for(let y=0;y<document.documentElement.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(resolve=>setTimeout(resolve,100))}
   await Promise.all([...document.images].map(img=>img.complete?Promise.resolve():new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true})})))
   window.scrollTo(0,0)
  })
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  const images=await page.locator('footer img').evaluateAll(images=>images.map(img=>({loaded:img.complete&&img.naturalWidth>0})))
  assert.ok(images.length&&images.every(i=>i.loaded))
  assert.deepEqual(errors,[])
  await page.screenshot({path:`${folder}/capturas/publicas/principal-contactos-${width}.png`,fullPage:true})
  presentation.push({width,noForms:true,noOverflow:true,footerImagesLoaded:true,pageErrors:errors})
  await page.close()
 }
}finally{await browser.close()}
await fs.writeFile(`${folder}/verificacoes/http-principal.json`,JSON.stringify({checkedAt:new Date().toISOString(),readOnly:true,routes,privateApis,publicCourses:0,publicEditions:0,privateHistoricalCourseStatus:404,sitemapLocations:0,presentation,noMainDatabaseWrites:true},null,2)+'\n')
console.log('Verificação HTTP principal concluída; sem escritas ou dados históricos exportados.')
