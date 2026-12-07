import { spawnSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
const bin = '/usr/lib/postgresql/16/bin/'
const conn = ['-h', path.resolve('.local'), '-p', '55439', '-U', 'ges_saude_owner']
const folder = 'auditoria/2026-12-06-relacionamento/verificacoes'
const target = process.argv[3] === 'main' ? 'ges_saude' : 'ges_saude_relationship_test'
const run = (name,args) => { const r=spawnSync(bin+name,args,{encoding:'utf8',maxBuffer:30*1024*1024}); if(r.status!==0)throw new Error(name+' falhou; código '+r.status); return r.stdout.trim() }
const sql=(db,q)=>run('psql',[...conn,'-d',db,'-At','-v','ON_ERROR_STOP=1','-c',q])
const hash=s=>createHash('sha256').update(s).digest('hex')
const snapshot=(db,tables)=>Object.fromEntries(tables.map(t=>[t.table_name,hash(sql(db,`SELECT coalesce(json_agg(row_to_json(t) ORDER BY row_to_json(t)::text),'[]'::json) FROM (SELECT ${t.columns.map(c=>'"'+c+'"').join(',')} FROM "${t.table_name}")t`))]))
if(process.argv[2]==='protect-institution'){
 const b=JSON.parse(await fs.readFile('.local/relationship-before.json','utf8'))
 const table=b.tables.find(t=>t.table_name==='institution')
 const columns=table.columns.filter(c=>!['phone','email','updated_at'].includes(c))
 const protectedTable={table_name:'institution',columns}
 await fs.writeFile('.local/relationship-protected-institution.json',JSON.stringify({columns,hadRows:Number(sql('ges_saude','SELECT count(*) FROM institution'))>0,hash:snapshot('ges_saude',[protectedTable]).institution}),{mode:0o600})
 console.log('Colunas institucionais anteriores protegidas por hash, sem exportar conteúdo.')
}
if(process.argv[2]==='backup'){
 const dump='.local/backups/pre-relacionamento-2026-12-06.dump'
 try{await fs.access(dump);throw new Error('Backup já existe; não substituir.')}catch(e){if(e.code!=='ENOENT')throw e}
 run('pg_dump',[...conn,'-d','ges_saude','-Fc','-f',dump]);await fs.chmod(dump,0o600)
 const tables=JSON.parse(sql('ges_saude',`SELECT json_agg(t) FROM (SELECT table_name,json_agg(column_name ORDER BY ordinal_position) columns FROM information_schema.columns WHERE table_schema='public' AND table_name NOT IN ('payload_migrations','payload_locked_documents','payload_locked_documents_rels','payload_preferences','payload_preferences_rels') GROUP BY table_name ORDER BY table_name)t`))
 const before=snapshot('ges_saude',tables);await fs.writeFile('.local/relationship-before.json',JSON.stringify({tables,hashes:before}),{mode:0o600})
 run('createdb',[...conn,'-O','ges_saude_app',target]);run('pg_restore',[...conn,'-d',target,'--exit-on-error',dump])
 if(JSON.stringify(before)!==JSON.stringify(snapshot(target,tables)))throw new Error('Restauro divergente')
 await fs.writeFile(folder+'/restauro.json',JSON.stringify({restored:true,identical:true,tables:tables.length,backupMode:'0600'},null,2))
 console.log('Backup privado e restauro isolado verificados.')
}else if(process.argv[2]==='verify'){
 const b=JSON.parse(await fs.readFile('.local/relationship-before.json','utf8'));const after=snapshot(target,b.tables)
 const changed=Object.keys(b.hashes).filter(t=>b.hashes[t]!==after[t]);const allowed=process.argv[4]==='integrated'?['institution']:[]
 if(changed.some(t=>!allowed.includes(t)))throw new Error('Divergência: '+changed.join(','))
 let protectedInstitution=null
 if(target==='ges_saude'&&process.argv[4]==='integrated'){
  const protectedBefore=JSON.parse(await fs.readFile('.local/relationship-protected-institution.json','utf8'))
  if(protectedBefore.hadRows&&snapshot(target,[{table_name:'institution',columns:protectedBefore.columns}]).institution!==protectedBefore.hash)throw new Error('Campos institucionais anteriores não autorizados foram alterados.')
  protectedInstitution={priorRecordExisted:protectedBefore.hadRows,unchangedProtectedColumns:protectedBefore.columns,authorisedOriginalColumnChanges:['phone','email','updated_at']}
 }
 await fs.writeFile(folder+`/preservacao-${target}-${process.argv[4]||'schema'}.json`,JSON.stringify({target,tables:b.tables.length,changed,allowed,priorDataPreserved:true,protectedInstitution,hashes:after},null,2));console.log('Preservação verificada: '+target)

}
