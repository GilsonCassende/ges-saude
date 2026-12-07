from pathlib import Path
import zipfile,json,hashlib,re
from urllib.parse import urlparse,unquote,quote
root=Path.cwd();folder=root/'auditoria/2026-12-07-inscricoes'
output=root/'auditoria/GES-SAUDE-inscricoes-V7-2026-12-07.zip'
secrets=[]
for line in (root/'.env').read_text().splitlines():
 if '=' not in line or line.lstrip().startswith('#'):continue
 key,value=line.split('=',1);value=value.strip().strip('\"\'')
 if re.search('SECRET|TOKEN|PASSWORD|DATABASE_URL',key):
  if len(value)>12:secrets.append(value.encode())
  if key=='DATABASE_URL' and urlparse(value).password:secrets.append(unquote(urlparse(value).password).encode())
owner=root/'.local/pg-owner-password'
if owner.exists():secrets.append(owner.read_bytes().strip())
files={}
for path in folder.rglob('*'):
 rel=path.relative_to(folder)
 if path.is_file() and path.suffix in ['.md','.json','.png','.txt','.log'] and not any(x in rel.parts for x in ['regressao','regressao-v6']) and path.name not in ['integridade-zip.json','manifesto.json']:
  files[str(rel)]=path
essential=['docs/ACADEMIA-OPERACAO.md','referencias/PEDIDO-INSCRICOES-2026-12-07.md','AGENTS.md','package.json','pnpm-lock.yaml','tsconfig.json','playwright.config.ts','src/payload.config.ts','src/payload-types.ts','src/cms/collections/Registrations.ts','src/cms/collections/Users.ts','src/cms/collections/CourseEditions.ts','src/cms/collections/Courses.ts','src/cms/collections/NotificationOutbox.ts','src/cms/globals/EnrollmentIntake.ts','src/domains/academy/rules.ts','src/domains/academy/queries.ts','src/domains/relationship/crypto.ts','src/domains/relationship/rules.ts','src/domains/relationship/notifications.ts','src/components/registration-form.tsx','src/components/form-field.tsx','src/components/academy.tsx','src/app/(public)/formacao/[slug]/page.tsx','src/app/(public)/styles.css','src/app/api/enrollment-intake/route.ts','src/migrations/20261207_202635_enrollment.ts','src/migrations/20261207_202635_enrollment.json','src/migrations/20261207_213000_enrollment_integrity.ts','src/migrations/index.ts','scripts/test-enrollment.ts','tests/e2e/enrollment.spec.ts','scripts/package-enrollment.py','scripts/verify-enrollment.mjs','scripts/audit-enrollment-performance.mjs','scripts/cleanup-enrollment.ts','scripts/verify-enrollment-http.ts','src/cms/access.ts','src/cms/fields/academy.ts','src/config/environment.ts','src/domains/relationship/contacts.ts','src/domains/relationship/public-contacts.ts','src/components/contact-links.tsx']
for path in (root/'src/domains/enrollment').glob('*.ts'):essential.append(str(path.relative_to(root)))
for path in (root/'scripts').glob('enrollment-*'):essential.append(str(path.relative_to(root)))
for item in essential:files['tecnica/'+item]=root/item
manifest=[]
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as z:
 for name,path in sorted(files.items()):
  if any(part.startswith('.env') or part in ['.local','storage','backups','test-results','playwright-report'] for part in Path(name).parts) or re.search(r'trace|storageState|session',Path(name).name,re.I):raise RuntimeError('Ficheiro privado no pacote')
  data=path.read_bytes()
  if any(secret and secret in data for secret in secrets):raise RuntimeError('Segredo conhecido detectado; pacote interrompido')
  if path.suffix!='.png':
   if re.search(rb'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}',data):raise RuntimeError('Token detectado; pacote interrompido')
   data=data.replace(quote(str(root),safe='/').encode(),b'[workspace]').replace(str(root).encode(),b'[workspace]').replace(str(Path.home()).encode(),b'[utilizador]')
  z.writestr(name,data);manifest.append({'file':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
 z.writestr('manifesto.json',json.dumps({'files':manifest,'exclusions':['credenciais','segredos','ambientes','sessoes','traces','backups','dados pessoais reais','capturas de regressao com catalogo privado'],'syntheticCapturesIdentified':True},ensure_ascii=False,indent=2))
with zipfile.ZipFile(output) as z:
 if z.testzip() is not None:raise RuntimeError('CRC inválido')
 for entry in manifest:
  if hashlib.sha256(z.read(entry['file'])).hexdigest()!=entry['sha256']:raise RuntimeError('Hash divergente')
result={'zip':output.name,'files':len(manifest)+1,'bytes':output.stat().st_size,'sha256':hashlib.sha256(output.read_bytes()).hexdigest(),'crcVerified':True,'entryHashesVerified':True,'knownSecretsScanPassed':True}
(folder/'verificacoes/integridade-zip.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
