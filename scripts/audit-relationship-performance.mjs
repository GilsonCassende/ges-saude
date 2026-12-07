import {chromium} from '@playwright/test'
import fs from 'node:fs/promises'
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--disable-dev-shm-usage']})
const rows=[]
try{
 for(const route of ['/','/contactos','/formacao'])for(const width of [1440,390])for(let run=1;run<=3;run++){
  const c=await browser.newContext({viewport:{width,height:1000}})
  try{const p=await c.newPage();await p.addInitScript(()=>{window.__relationshipMetrics={lcp:null,shifts:0};new PerformanceObserver(list=>{for(const e of list.getEntries())window.__relationshipMetrics.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__relationshipMetrics.shifts+=e.value}).observe({type:'layout-shift',buffered:true})});const r=await p.goto('http://localhost:3000'+route,{waitUntil:'networkidle'});if(r.status()!==200)throw new Error('Rota indisponível');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);rows.push(await p.evaluate(({route,width,run})=>{const n=performance.getEntriesByType('navigation')[0];return {route,width,run,ttfbMs:n.responseStart,lcpMs:window.__relationshipMetrics.lcp,shiftSum:window.__relationshipMetrics.shifts,transferBytes:n.transferSize+performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.transferSize,0)}},{route,width,run}))}finally{await c.close()}
 }
 const median=a=>a.toSorted((a,b)=>a-b)[Math.floor(a.length/2)]
 const summary=['/','/contactos','/formacao'].flatMap(route=>[1440,390].map(width=>{const s=rows.filter(r=>r.route===route&&r.width===width);return {route,width,samples:s.length,lcpMs:median(s.map(x=>x.lcpMs)),ttfbMs:median(s.map(x=>x.ttfbMs)),transferKiB:median(s.map(x=>x.transferBytes))/1024,maxShiftSum:Math.max(...s.map(x=>x.shiftSum))}}))
 await fs.writeFile('auditoria/2026-12-06-relacionamento/verificacoes/performance.json',JSON.stringify({browser:browser.version(),node:process.version,conditions:'Build de produção local, loopback, Chrome headless, sem throttling, três contextos novos por rota/largura, networkidle/fontes e 500ms, sem scroll. Carga do computador não controlada. Sem INP, amostra de campo ou comparação histórica controlada. shiftSum não normalizado como CLS.',rows,summary,previousReportedDesktopHomeLcpMs:2712},null,2));console.log('18 amostras de desempenho registadas.')
}finally{await browser.close()}
