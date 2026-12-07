# Ges-Saúde

Fundação local real: Next.js App Router, React, Payload integrado e PostgreSQL. O desenvolvimento está autorizado; publicação comercial permanece pendente. Requisitos e decisões: [Documento mestre](docs/DOCUMENTO-MESTRE.md). Sem pagamentos, LMS, contratação ou deploy.

## Executar localmente

Requer Node **24.22.3** e pnpm **10.14.0**. O Node 18 de sistema deste computador é insuficiente. Está disponível um runtime compatível; para esta máquina:

```bash
cd '/home/gilson/Documentos/Projeto Bilionario/ges-saude'
export PATH="/home/gilson/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"
node --version
pnpm --version
pnpm install --frozen-lockfile --strict-peer-dependencies
```

Só numa instalação nova, sem `.env` nem cluster existente:

```bash
pnpm db:setup
pnpm db:migrate
pnpm admin:create
pnpm dev
```

O primeiro administrador é introduzido interactivamente, com password oculta de pelo menos 16 caracteres. Não há credenciais predefinidas. A CLI recusa bootstrap quando já existem utilizadores. Não imprime nem guarda a password. A criação inicial pela web está bloqueada.

Nesta máquina o cluster já foi preparado. Para retomar:

```bash
pnpm db:start
pnpm db:migrate
pnpm dev
```

Website: [localhost:3000](http://localhost:3000). Administração: [localhost:3000/admin](http://localhost:3000/admin). Ambos ligam apenas a loopback. Para parar, Ctrl+C no servidor e `pnpm db:stop` para o cluster do projecto.

O script local usa executáveis PostgreSQL existentes, cria `.local/postgres` e escuta em `127.0.0.1:55439`. Não modifica o cluster do sistema na porta 5432. O papel da aplicação não é superutilizador. `.env` e ficheiros de configuração sensíveis têm permissões restritas e estão ignorados. O método local de socket confia no utilizador do computador; não é uma configuração de servidor multiutilizador/produção. Noutro sistema, definir `PG_BIN` ou fornecer ligação PostgreSQL autorizada no `.env`, sem substituir por outro motor.

## Conteúdo e administração

- `users`: administradores e editores. Só administradores gerem utilizadores; não há registo público.
- `pages`: rascunhos, histórico e publicação por administrador. Só documentos publicados são legíveis anonimamente; notas internas nunca são públicas.
- `media`: uploads de imagem, origem e autorização; ficheiros privados até autorização explícita de uso público pelo administrador. Referências internas ocultas da API pública.
- `institution`: configuração institucional inteiramente privada. Contactos pendentes não passam automaticamente para o website.

Para editar o início, criar uma página com slug `inicio`. Título e apresentação alimentam o hero; o texto da primeira secção alimenta a introdução. As restantes secções são conteúdo versionado nesta fundação. A publicação no CMS é um estado editorial local, sem significar aprovação comercial. O website mantém `noindex` por omissão.

Não há envio de formulários nem SMTP configurado. O adaptador de e-mail falha explicitamente, sem escrever mensagens ou tokens no console. Recuperação por e-mail responde indisponível até configuração institucional; não anuncia envio falso. Antes de operação real, definir processo de recuperação e entrega institucional de acessos.

## Verificação

Com o PostgreSQL e o servidor em execução:

```bash
pnpm generate:types
pnpm generate:importmap
pnpm check
pnpm lint
pnpm build
pnpm db:migrate:status
pnpm test:access
pnpm test:e2e
```

Não executar build sobre a pasta `.next` usada simultaneamente por um servidor de desenvolvimento. Para testar o build, parar o dev e executar `pnpm start`. Este comando prepara os assets standalone, preserva MEDIA_DIR fora de .next e liga apenas a loopback. O build remove cópias de .env do artefacto e verifica os segredos conhecidos nos recursos públicos. Playwright usa o Google Chrome já instalado (`CHROME_PATH` permite outro caminho), sem instalar browser ou serviços globais. `TEST_BASE_URL` permite uma porta alternativa.

Os testes de acesso/E2E criam dados sintéticos aleatórios e removem-nos no fim. Não usar a suite em produção. O teste editorial não substitui uma página `inicio` preexistente. Capturas: `auditoria/2026-12-02/capturas/`; relatórios de execução: `playwright-report/` e `test-results/`. Resultados, versões, limitações e capturas desta entrega: [relatório técnico](auditoria/2026-12-02/RELATORIO-IMPLEMENTACAO.md). Comandos não executados não são tratados como aprovados.

## Marca, fontes e componentes

ZIP e originais em `referencias/` preservados. `pnpm brand:prepare` gera WebP lossless proporcionais e ícones a partir do símbolo oficial; `pnpm brand:vectors` extrai curvas do PDF com Poppler, sem vectorizar PNG. O PDF tem assinatura preta; a versão horizontal PNG aprovada, com assinatura verde-água, permanece principal. Inventário/hashes: `auditoria/2026-12-02/marca.json`.

Tipografia de implementação: Manrope variável e Instrument Serif regular/itálica, WOFF2 locais com caracteres portugueses e licenças SIL OFL incluídas em `public/fonts/`. Fontes de origem: repositório oficial [Google Fonts](https://github.com/google/fonts), CSS de distribuição oficial de [Manrope e Instrument Serif](https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&family=Instrument+Serif:ital@0;1&display=swap). Não há pedidos de fontes externos no browser.

Tokens e regras responsivas: `src/app/(public)/styles.css`. Componentes incluem navegação, menu modal móvel, marca, botões/links, cabeçalhos editoriais, breadcrumbs, campos acessíveis, estados vazios, carregamento e erro. Só a navegação modal e a recuperação de erro requerem Client Components.

## Estrutura

```text
src/app/(public)/       website e estados de página
src/app/(payload)/      painel administrativo e API oficial
src/cms/               colecções, global e regras de acesso
src/components/        design system e composição editorial
src/config/            ambiente e mapa de rotas
src/domains/           conteúdo institucional e consultas públicas
src/migrations/        schema PostgreSQL versionado
scripts/               PostgreSQL isolado, bootstrap, marca e testes de acesso
tests/e2e/             jornadas, responsividade, acessibilidade e capturas
public/brand/          derivados oficiais
storage/media/         media persistente, fora do conteúdo público estático
```

## Produção preparada, sem publicação

Configuração usa `output: standalone`, segredos obrigatórios, URL HTTPS fora de loopback e sessões seguras em produção. `.env.example` não contém credenciais reais. Definir `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL` e volume persistente para `MEDIA_DIR`; não activar `ALLOW_INDEXING` antes de aprovação. Robots e cabeçalhos são preparados no build: alterar esse estado requer novo build autorizado. O sitemap consulta dinamicamente os serviços publicados, mantendo-se vazio com indexação desactivada. O valor público do URL deve corresponder ao domínio no build/execução.

O Dockerfile é uma receita portátil, ainda dependente de validação em ambiente Docker (ferramenta não disponível nesta máquina). PUBLIC_SERVER_URL é argumento de build para o futuro domínio. Migrações em container devem correr com o target build/ferramentas e variáveis de execução autorizadas, antes de iniciar a imagem runtime. O contexto exclui `.env`, dados, referências e auditorias. Não copiar um build local com `.env` de desenvolvimento para produção. Migrações são aplicadas explicitamente via CLI antes do arranque; `push` está desactivado. Backups têm de incluir PostgreSQL e media, com restauro ensaiado e retenção aprovada. Persistência em object storage pode ser acrescentada depois por adaptador oficial, mediante decisão, sem alterar o domínio de conteúdo.

Pendentes: dados legais complementares/contactos, calendário e condições comerciais, privacidade/termos, restantes páginas além das institucionais desta expansão, formulários/workflows, e-mail, domínio/TLS, alojamento, backup/restauro operacional, permissões finais e aprovação institucional. Esta fundação não representa o website completo nem pronto para comercialização.

## Intervenção de direcção artística

Pedido e âmbito local: documento mestre, secção 14. A revisão pública preserva CMS, PostgreSQL, marca oficial e indexação desactivada. A base artística V2 foi posteriormente aprovada no pedido de 03/12/2026; o aceite da expansão e a autorização comercial permanecem com o responsável e a empresa.

Evidências próprias, sem substituir as anteriores: `auditoria/2026-12-02-direccao-artistica/`. Depois de executar `pnpm build` e `pnpm start`, podem repetir-se as verificações:

```bash
pnpm check
pnpm lint
pnpm db:migrate:status
pnpm test:access
PLAYWRIGHT_JSON_FILE=auditoria/2026-12-02-direccao-artistica/verificacoes/playwright.json pnpm test:e2e
node scripts/audit-frontend.mjs
node scripts/audit-performance.mjs depois
```

Os testes de acesso/CMS criam apenas dados sintéticos temporários e removem-nos no final. Os testes visuais guardam capturas na nova pasta por omissão; `AUDIT_CAPTURE_DIR` permite outro destino. O script de desempenho recolhe cinco amostras por largura em build de produção local; não calcula Lighthouse, INP ou resultados de campo. O estado `antes` só deve ser recolhido quando a versão anterior estiver em execução, para preservar uma comparação válida.

Nesta máquina, a revisão visual registou filesystem lento durante o arranque de Turbopack. Pode usar `pnpm dev --webpack` para desenvolvimento com o mesmo compilador usado pelo build de produção, sem alterar a configuração global ou as dependências.

## Conteúdos institucionais de 03/12/2026

Fonte e autorização: documento mestre, secção 15, e `referencias/CONTEUDOS-INSTITUCIONAIS-2026-12-03.md`. A V2 foi aprovada como base da expansão; homepage, `/sobre` e `/politica-da-qualidade` partilham a página CMS `sobre`. No painel: **Páginas → Sobre nós → Conteúdos institucionais partilhados**. Administradores publicam; editores guardam rascunhos. O histórico permanece activo. O título do hero continua a admitir edição pela página `inicio`; síntese e apresentação institucionais passam a vir de `sobre` quando publicada/aprovada. O global `institution` continua privado, reservado à configuração/contactos existentes.

Após cópia de segurança e migração versionada, a integração autorizada é reproduzível:

```bash
pnpm db:migrate
pnpm content:integrate
pnpm test:institutional-access
```

A integração cria a página apenas se não existir, recusa conteúdo de outra origem e não altera dados numa repetição da mesma chave. Não reinicializa a base. A cópia privada anterior está em `.local/backups/`, fora do ZIP. A migração foi ensaiada numa cópia restaurada. Não usar `migrate:down` na base de trabalho sem plano e autorização: elimina os campos novos.

A referência ao laboratório permanece privada e exige comprovativo, autorização e aprovação administrativa antes da divulgação. As fotografias futuras são carregadas em Multimédia, recebem autorização pública e são associadas à página `sobre`; a composição não mostra espaços vazios quando não existem. Origem, notas e comprovativos são privados nas APIs. A Política da Qualidade possui página própria e não substitui a Política de Privacidade, ainda pendente.

Evidências e relatório desta expansão: `auditoria/2026-12-03-conteudos-institucionais/`. Para repetir sem sobrescrever auditorias anteriores:

```bash
AUDIT_CAPTURE_DIR=auditoria/2026-12-03-conteudos-institucionais/capturas PLAYWRIGHT_JSON_FILE=auditoria/2026-12-03-conteudos-institucionais/verificacoes/playwright.json pnpm test:e2e
AUDIT_VERIFY_DIR=auditoria/2026-12-03-conteudos-institucionais/verificacoes node scripts/audit-performance.mjs depois
```

O ensaio administrativo usa conta temporária aleatória, elimina-a no fim e repõe os textos oficiais; conserva versões editoriais de teste para rastreabilidade. As capturas administrativas entregues omitem zonas privadas e nunca incluem credenciais. Não se autoriza publicação comercial, activação de indexação, commits, pushes ou deploys.


## Serviços e adenda de 04/12/2026

Após backup privado e ensaio em base isolada, aplicar `pnpm db:migrate` e `pnpm services:integrate`. A integração cria apenas serviços inexistentes com proveniência compatível, preserva edições existentes e actualiza exclusivamente denominação, NIF, matrícula e política autorizados. Conflitos ou rascunhos divergentes impedem a actualização institucional. Repetições com a chave registada não reescrevem conteúdos. O histórico de 03/12 mantém-se.

Rotas: `/servicos` e sete `/servicos/{slug}`. A homepage partilha a mesma colecção. Aprovação e publicação são administrativas; editores guardam rascunhos. SEO individual, sem indexação. Dados legais vêm da página institucional partilhada; o global privado não é exposto. Não há recolha de pedidos nem canais de contacto fictícios.

Verificação: `pnpm test:services-access` e suite `pnpm test:e2e`, além dos acessos anteriores, check, lint e build. `scripts/test-services-migration.mjs` restaura exclusivamente numa nova base descartável `ges_saude_services_restore_test`; recusa implicitamente nomes existentes, sem apagar a cópia. O dump privado fica em `.local/backups/`, excluído do pacote. Não usar down na base de trabalho.

Os ensaios editoriais acrescentam versões e estão sujeitos à retenção do CMS. Na validação final de 05/12 foi restaurada uma cópia privada da base actual em `ges_saude_services_final_test`. `node scripts/services-test-environment.mjs start` usa o mesmo build nessa cópia; os modos `foundation`, `institutional`, `services` e `e2e` executam as suites nela. Estes comandos pressupõem a cópia já criada, não a apagam nem a recriam. Parar o servidor antes de mudar a base ou compilar. A evidência de preparação está em `verificacoes/ambiente-final-isolado.json` na pasta desta intervenção. A base de trabalho e as fontes anteriores permanecem preservadas.

`node scripts/verify-services-final.mjs` compara fontes, relações, histórico anterior aos ensaios e limpeza; `pnpm audit:services:performance` mede as condições locais explicitadas no JSON. `pnpm audit:services:package` só cria o ZIP quando o resumo confirma as asserções requeridas e a presença das evidências essenciais; selecciona capturas, verifica segredos conhecidos e inclui manifesto SHA-256.

Evidências: `auditoria/2026-12-04-servicos/`. A fonte de 04/12 prevalece apenas nos campos expressos; as reservas de geografia, laboratório, fotografias, contactos, oferta activa, políticas jurídicas e lançamento continuam pendentes. Não foi verificado independentemente o registo fiscal/comercial.

### Academia (05/12/2026)

Rotas locais: `/formacao`, `/formacao/{slug}` e `/formacao/calendario`. Cursos e edições em **Academia** no Payload; seis programas históricos integrados exclusivamente como rascunhos privados. Pesquisa, filtros e paginação activam-se com conteúdos publicados. Inscrições públicas e pagamentos permanecem desactivados.

Operação, permissões, integridade, backup/recuperação e preparação futura de inscrições: [docs/ACADEMIA-OPERACAO.md](docs/ACADEMIA-OPERACAO.md). Autoridade/limites no Documento mestre, secção 17. Evidências e relatório em `auditoria/2026-12-05-academia/`.

Ensaios que escrevem dados usam apenas a cópia `ges_saude_academy_test`, através de `node scripts/academy-environment.mjs access|foundation|institutional|services|e2e`. O servidor da cópia usa `node scripts/academy-environment.mjs start`, porta 3000. A base principal nunca deve receber cenários sintéticos. Executar com o Node 24 aprovado e ambiente local existente; não imprimir o conteúdo do `.env`.

## Relacionamento V6

Contactos oficiais em `/contactos`, administráveis na Configuração institucional. A infraestrutura de pedidos permanece desactivada na base principal. Operação, segurança, testes isolados e condições de activação: [manual de relacionamento](docs/RELACIONAMENTO-OPERACAO.md). Autoridade e limites: Documento mestre, secção 18. Evidências locais em `auditoria/2026-12-06-relacionamento/`.

Os testes que escrevem dados devem usar `node scripts/relationship-environment.mjs ...` conforme o manual. Os scripts de acessos recusam a base principal; não executar os antigos comandos de escrita directamente com a ligação principal.

Relatório e evidências desta intervenção: [RELATORIO-V6.md](auditoria/2026-12-06-relacionamento/RELATORIO-V6.md). O pacote verificado fica em `auditoria/GES-SAUDE-relacionamento-V6-2026-12-06.zip`.

### Inscrições V7 (07/12/2026)

Infraestrutura privada por edição, capacidade transaccional, gestão no Payload existente e outbox partilhada. Recolha, registo manual/lista de espera na base principal e envios externos mantêm-se desligados. Autoridade e limites: Documento mestre §19. Operação, estados, capacidade legada, permissões, recuperação e futura activação: [manual da Academia](docs/ACADEMIA-OPERACAO.md). Ensaios activos exclusivamente sintéticos em `ges_saude_enrollment_test` através de `scripts/enrollment-environment.mjs`; confirmar primeiro a disponibilidade PostgreSQL e executar lotes supervisionados. Resultados efectivos e pacote de auditoria: `auditoria/2026-12-07-inscricoes/`.
