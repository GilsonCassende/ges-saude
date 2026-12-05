import fs from 'node:fs/promises'
import { spawnSync } from 'node:child_process'

// O pacote é produzido só depois de encerradas as verificações e a revisão visual.
const report = await fs.readFile(
  'auditoria/2026-12-03-conteudos-institucionais/RELATORIO-INTERVENCAO.md',
  'utf8',
)
if (report.includes('<!-- RESULTADOS_FINAIS -->') || report.includes('<!-- CAPTURAS_FINAIS -->'))
  throw new Error('O relatório ainda não está fechado.')
const result = spawnSync(
  'python3',
  [
    '-c',
    String.raw`
from pathlib import Path
import zipfile,json,hashlib,os
root=Path('auditoria/2026-12-03-conteudos-institucionais')
archive=Path('auditoria/GES-SAUDE-conteudos-institucionais-2026-12-03.zip')
files=[root/'RELATORIO-INTERVENCAO.md']+sorted((root/'capturas').rglob('*.png'))
for name in ['resumo-final.json','performance-antes.json','performance-depois.json','performance-comparacao.json','migracao-reversao.json','integridade-fontes.json','administracao-resultados.json','revisao-visual.json','preservacao-migracao.json']:
 p=root/'verificacoes'/name
 if not p.exists(): raise RuntimeError('Falta evidência final: '+name)
 files.append(p)
# Verifica valores conhecidos sem os imprimir ou incluir no pacote.
secrets=[v.encode() for k,v in os.environ.items() if k in ['PAYLOAD_SECRET','DATABASE_URL'] and v]
from urllib.parse import urlparse
password=urlparse(os.environ.get('DATABASE_URL','')).password
if password: secrets.append(password.encode())
for p in files:
 data=p.read_bytes()
 if any(secret in data for secret in secrets): raise RuntimeError('Valor privado detectado; pacote recusado.')
manifest=[{'file':str(p.relative_to(root)),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in files]
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
 for p in files: z.write(p,p.relative_to(root))
 z.writestr('MANIFESTO.json',json.dumps({'scope':'Relatório, capturas e resultados públicos da intervenção local de 03/12/2026. Sem credenciais, dumps, media privados ou traces autenticados.','files':manifest},ensure_ascii=False,indent=2))
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None
 assert not any(n.endswith(('.env','.dump','.log','.zip')) for n in z.namelist())
print(str(archive)+' — '+str(len(files))+' ficheiros, integridade ZIP verificada, valores privados conhecidos ausentes.')
`,
  ],
  { env: process.env, stdio: 'inherit' },
)
if (result.status !== 0) process.exit(result.status || 1)
