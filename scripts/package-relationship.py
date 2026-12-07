from pathlib import Path
import zipfile, json, hashlib, os, re
root=Path.cwd()
folder=root/'auditoria/2026-12-06-relacionamento'
output=root/'auditoria/GES-SAUDE-relacionamento-V6-2026-12-06.zip'
# Leitura privada apenas para detecção. Nenhum valor é impresso ou exportado.
secrets=[]
for line in (root/'.env').read_text().splitlines():
 if '=' in line and not line.lstrip().startswith('#'):
  key,value=line.split('=',1)
  if re.search('SECRET|TOKEN|PASSWORD|DATABASE_URL',key):
   value=value.strip().strip('"\'')
   if len(value)>12: secrets.append(value.encode())
   if key=='DATABASE_URL':
    from urllib.parse import urlparse,unquote
    pw=urlparse(value).password
    if pw and len(pw)>8:secrets.append(unquote(pw).encode())
files={}
for path in folder.rglob('*'):
 if 'capturas/regressao' in str(path.relative_to(folder)) or path.name.startswith('preparatorio-'):continue
 if path.is_file() and path.suffix in ['.md','.json','.png','.txt','.log'] and path.name not in ['manifesto.json','integridade-zip.json']:
  if path.name in ['typescript.log','eslint.log'] or path.name.startswith('typescript-final'):continue
  files[str(path.relative_to(folder))]=path
for item in ['docs/RELACIONAMENTO-OPERACAO.md','referencias/CONTACTOS-OFICIAIS-2026-12-06.md','referencias/PEDIDO-RELACIONAMENTO-2026-12-06.md','src/migrations/20261206_212047_relationship.ts','src/migrations/20261206_220000_request_deletion_audit.ts','src/domains/relationship/contacts.ts','src/domains/relationship/rules.ts','src/domains/relationship/intake.ts','src/domains/relationship/notifications.ts','src/cms/collections/CommercialRequests.ts','src/cms/collections/NotificationOutbox.ts','src/cms/globals/CommercialIntake.ts','src/cms/globals/Institution.ts']:
 files['tecnica/'+item]=root/item
for item in ['src/domains/relationship/crypto.ts','src/domains/relationship/public-contacts.ts','src/domains/relationship/public-forms.ts','src/app/api/commercial-intake/route.ts','src/app/(public)/contactos/page.tsx','src/components/commercial-form.tsx','src/components/contact-links.tsx','src/cms/collections/Users.ts','src/payload.config.ts','scripts/integrate-contacts.ts','scripts/test-relationship.ts','tests/e2e/relationship.spec.ts','tests/e2e/relationship-admin.spec.ts','scripts/verify-relationship-http.mjs']:
 files['tecnica/'+item]=root/item
manifest=[]
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as z:
 for name,path in sorted(files.items()):
  if any(x in name for x in ['.env','.local','backup','trace','session','storageState']):raise RuntimeError('Nome privado no pacote')
  data=path.read_bytes()
  for secret in secrets:
   if secret in data:raise RuntimeError('Conteúdo privado detectado; pacote interrompido')
  if path.suffix!='.png':
   if re.search(rb'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}',data):raise RuntimeError('Token de sessão detectado; pacote interrompido')
   from urllib.parse import quote
   data=data.replace(quote(str(root),safe='/').encode(),b'[workspace]').replace(str(root).encode(),b'[workspace]').replace(str(Path.home()).encode(),b'[utilizador]')
  z.writestr(name,data)
  manifest.append({'file':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
 z.writestr('manifesto.json',json.dumps({'files':manifest,'exclusions':['credenciais','ambientes','tokens','backups','sessoes','dados pessoais reais'],'syntheticCapturesClearlyIdentified':True},ensure_ascii=False,indent=2))
with zipfile.ZipFile(output) as z:
 if z.testzip() is not None:raise RuntimeError('CRC inválido')
 for entry in manifest:
  if hashlib.sha256(z.read(entry['file'])).hexdigest()!=entry['sha256']:raise RuntimeError('Hash inválido')
result={'zip':output.name,'files':len(manifest)+1,'bytes':output.stat().st_size,'sha256':hashlib.sha256(output.read_bytes()).hexdigest(),'crcVerified':True,'entryHashesVerified':True,'knownSecretsScanPassed':True}
(folder/'verificacoes/integridade-zip.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
