from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib, json, re
root = Path.cwd()
folder = root / 'auditoria/2026-12-05-academia'
report = folder / 'RELATORIO-ACADEMIA.md'
if not report.exists(): raise RuntimeError('Relatório final em falta.')
selected = [report, root/'docs/ACADEMIA-OPERACAO.md', root/'referencias/PEDIDO-ACADEMIA-2026-12-05.md']
selected += sorted((folder/'capturas').glob('*.png'))
selected += [p for p in sorted((folder/'verificacoes').glob('*.json')) if not any(s in p.name for s in ['primeira','preparatorio'])]
selected += sorted((folder/'verificacoes').glob('*.txt'))
selected += [p for p in sorted((folder/'verificacoes').glob('*.log')) if not any(s in p.name for s in ['servidor','primeira','preparatorio'])]
selected += [root/p for p in ['src/cms/collections/Courses.ts','src/cms/collections/CourseEditions.ts','src/cms/fields/academy.ts','src/domains/academy/rules.ts','src/domains/academy/queries.ts','src/components/academy.tsx','src/app/(public)/formacao/page.tsx','src/app/(public)/formacao/[slug]/page.tsx','src/app/(public)/formacao/calendario/page.tsx','src/app/(payload)/admin-overrides.css','src/app/(payload)/layout.tsx','scripts/academy-environment.mjs','scripts/academy-database.mjs','scripts/verify-academy.mjs','scripts/integrate-academy.ts','scripts/test-academy.ts','tests/e2e/academy.spec.ts']]
selected += sorted((root/'src/migrations').glob('*academy*'))
secrets = []
for line in (root/'.env').read_text().splitlines():
    if '=' in line:
        key,value = line.split('=',1)
        if key in ['PAYLOAD_SECRET','DATABASE_URL']: secrets.append(value.strip().strip('"\''))
manifest = []
exported = {}
for p in selected:
    data=p.read_bytes()
    if p.suffix in ['.md','.json','.txt','.log','.ts','.tsx','.css','.mjs']:
        data=data.decode('utf-8').replace(str(root),'<PROJECT_ROOT>').replace(str(Path.home()),'<LOCAL_HOME>').encode('utf-8')
    exported[p]=data
    for secret in secrets:
        if len(secret)>12 and secret.encode() in data: raise RuntimeError('Valor privado encontrado em '+str(p.relative_to(root)))
    manifest.append({'file':str(p.relative_to(root)), 'bytes':len(data), 'sha256':hashlib.sha256(data).hexdigest()})
manifest_path=folder/'MANIFESTO.json'
manifest_path.write_text(json.dumps({'date':'2026-12-06','authorizationDate':'2026-12-05','files':manifest,'excludes':['credenciais','.env','backups','dados pessoais reais','traces autenticados','fontes institucionais com reservas privadas']},ensure_ascii=False,indent=2)+'\n')
archive=root/'auditoria/GES-SAUDE-academia-2026-12-06.zip'
with ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=8) as z:
    for p in selected: z.writestr(str(p.relative_to(root)),exported[p])
    z.write(manifest_path,str(manifest_path.relative_to(root)))
with ZipFile(archive) as z:
    if z.testzip(): raise RuntimeError('ZIP inválido.')
print(json.dumps({'zip':str(archive.relative_to(root)), 'files':len(selected)+1,'bytes':archive.stat().st_size,'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'integrity':'pass','knownSecretsScan':'pass'},ensure_ascii=False,indent=2))
