# GES-SAÚDE | Integração institucional e expansão do website

Intervenção autorizada em 03/12/2026; execução e verificação em 03–04/12/2026 (Africa/Luanda). Aplicação local real, com a base artística V2 comunicada como aprovada pelo utilizador. Sem commits, pushes, deploys, contratação, pagamentos ou LMS. Indexação desactivada; sem autorização comercial definitiva.

## 1. Conteúdos integrados e autoridade

Fonte integral preservada em `referencias/CONTEUDOS-INSTITUCIONAIS-2026-12-03.md`: informações atribuídas pelo utilizador à transmissão directa do Director da Ges-Saúde em 3 de Dezembro de 2026. O briefing PDF original e os activos da marca permanecem intactos e históricos. A fonte nova prevalece apenas nos campos expressamente actualizados.

Foram integrados denominação, apresentação, história com fundação em 2022, posicionamento, slogan, missão, visão, seis valores e Política da Qualidade integral. Os indicadores públicos são 50 turmas, 459 formandos, 16 eventos, 13 parcerias, 6 hospitais e 5 clínicas. Não se atribui à data de transmissão o significado de data de apuramento. Não se somam contagens, inferem taxas de crescimento ou anunciam nomes de parceiros.

A referência recebida à certificação de um laboratório foi registada **apenas na fonte e nos campos privados do CMS**, sem aparecer no website ou na API anónima. O nome e os dados desse caso pendente foram também omitidos deste relatório e do ZIP. Não constitui certificação da Ges-Saúde, nem a apresenta como certificadora. O componente diferenciado está preparado para eventual divulgação aprovada.

A formulação geográfica original e a proposta de correcção ficam preservadas internamente. A versão pública utiliza somente «Fundada em 2022». A proposta continua pendente, conforme a reserva expressa recebida.

## 2. Páginas e navegação

| Destino | Implementação |
| --- | --- |
| `/` | Hero V2 preservado, síntese institucional actualizada, introdução e seis indicadores tipográficos, slogan, navegação e rodapé revistos |
| `/sobre` | Abertura própria, índice interno, história, fundação, áreas de competência, missão, visão, seis valores, indicadores e compromisso com a qualidade |
| `/politica-da-qualidade` | Página documental dedicada, denominação e texto oficial integral; sem assinatura, revisão, selo ou data de aprovação inventados |

Cabeçalho, menu mobile, ligações internas e rodapé usam destinos operacionais. Estados de página activos usam `aria-current`, com indicação visual. Serviços, formação e contacto continuam nas âncoras reais da homepage. A Política da Qualidade está claramente distinguida da Política de Privacidade, que não foi criada nem presumida aprovada.

## 3. CMS, base de dados e procedimento

Reutilizada a colecção `pages`, os rascunhos, as versões e as permissões existentes. A página com slug `sobre` é a fonte institucional partilhada por início, Sobre nós, política e rodapé. O global privado `institution` conserva o seu âmbito e não foi sobrescrito. A página `inicio`, se existente, continua a fornecer o título do hero; a síntese/apresentação oficiais vêm da fonte institucional aprovada.

Campos acrescentados: denominação, slogan, síntese, história pública, ano, missão, visão, valores, política integral, indicadores com autorização por item, fotografias futuras, origem, evidência de aprovação e reservas. Aprovação/publicação são administrativas; editores podem guardar rascunhos. Notas internas, origem e comprovativos não são públicos. Indicadores sem autorização e fotografias com media não autorizado são removidos das leituras anónimas, incluindo profundidades zero e um. A aprovação do laboratório exige comprovativo e autorização de divulgação; as referências desses documentos continuam privadas mesmo quando a descrição é autorizada.

A consulta de apresentação usa `overrideAccess:false`, uma selecção de campos e projecção explícita. A aprovação é verificada no resultado protegido, sem permitir pesquisa anónima por um campo cujo acesso depende do documento. React cache partilha a consulta na mesma renderização. Não existe fallback aos ficheiros privados para expor conteúdo retirado ou em rascunho.

Migração aditiva versionada: `20261203_221600_institutional_content`, incluindo dados e versões. `push:false` preservado. Não foi apagada nem reinicializada a base de trabalho. A base existente estava preparada, mas sem páginas, utilizadores, media ou global institucional persistidos no momento da cópia; não se presume preservação de registos reais inexistentes.

Foi guardado backup privado em `.local/backups/pre-institucional-2026-12-03.dump`, restaurado numa base descartável separada. A migração foi aplicada nessa cópia e comparada com a origem; adicionalmente, foi revertida/reaplicada somente na cópia, com uma página sintética do schema anterior preservada. O backup e os dados da base não integram o ZIP.

Integração controlada: `pnpm content:integrate`, após backup e `pnpm db:migrate`. O script cria apenas a fonte inexistente, regista origem e âmbito, recusa uma página `sobre` de proveniência diferente e não altera documentos nem versões ao repetir a mesma chave. A repetição foi executada. Não cria contas permanentes nem credenciais predefinidas.

Referências técnicas: [migrações Payload](https://payloadcms.com/docs/database/migrations), [permissões de campos](https://payloadcms.com/docs/access-control/fields), [rascunhos](https://payloadcms.com/docs/versions/drafts). Sem alteração de stack ou de versões das dependências.

## 4. Decisões visuais

A homepage mantém hero, grelha, sete serviços, cinco etapas de metodologia e áreas de formação da V2. A faixa de indicadores substitui os três enunciados de foco e um parágrafo repetido; evita uma nova secção extensa. Não há contadores animados, cartões repetitivos, sombras pesadas ou fotografias fictícias.

Sobre nós adopta uma composição própria: abertura tipográfica, ano em Instrument Serif, história em coluna confortável, superfície escura para missão/visão, valores em sequência editorial, números e compromisso com a qualidade. A política usa alinhamento documental e texto integral. Manrope, Instrument Serif e a paleta existente foram preservadas. As grelhas refluem em mobile; os números usam duas colunas. A revisão corrigiu a quebra da navegação com texto a 200% e a separação do título da política em tablet. Não existem espaços vazios reservados para fotografias futuras.

## 5. Ficheiros criados ou modificados

- Fonte: `referencias/CONTEUDOS-INSTITUCIONAIS-2026-12-03.md`.
- Registo e operação: `AGENTS.md`, `README.md`, `package.json`, `docs/DOCUMENTO-MESTRE.md`, `docs/ESPECIFICACAO-FUNCIONAL.md`, `docs/ARQUITETURA-TECNICA.md`, `docs/DIRECAO-VISUAL.md`, `docs/ROADMAP.md`.
- CMS: `src/cms/fields/institutional.ts`, `src/cms/collections/Pages.ts`, `src/payload-types.ts`.
- Migração: `src/migrations/20261203_221600_institutional_content.ts`, respectivo snapshot JSON e `src/migrations/index.ts`.
- Dados e apresentação: `src/domains/content/queries.ts`, `src/config/routes.ts`, `src/components/institutional-numbers.tsx`, `src/components/home/hero.tsx`, `src/components/home/sections.tsx`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`.
- Rotas e estilos: `src/app/(public)/page.tsx`, `src/app/(public)/sobre/page.tsx`, `src/app/(public)/politica-da-qualidade/page.tsx`, `src/app/(public)/layout.tsx`, `src/app/(public)/styles.css`, `src/app/sitemap.ts`.
- Procedimento e ensaios: `scripts/institutional-source.json`, `scripts/integrate-institutional.ts`, `scripts/check-institutional-read.ts`, `scripts/test-institutional-access.ts`, `scripts/test-institutional-migration.mjs`, `scripts/diagnose-institutional-reflow.mjs`, `scripts/create-institutional-previews.mjs`, `scripts/package-institutional-audit.mjs`, `scripts/audit-performance.mjs`.
- E2E: `tests/e2e/admin.spec.ts`, `tests/e2e/institutional-admin.spec.ts`, `tests/e2e/institutional.spec.ts`.
- Evidências próprias: esta pasta e o ZIP da intervenção. O lockfile e os originais de `referencias/` não foram alterados.

## 6. Verificações e resultados efectivos

| Verificação | Resultado e evidência |
| --- | --- |
| TypeScript | `pnpm check` e verificação do build aprovados; `verificacoes/typescript.log` |
| ESLint | Aprovado com zero avisos; `verificacoes/eslint.log` |
| Build de produção | Exit 0; standalone sem `.env`, segredos conhecidos ausentes dos recursos públicos. Aviso genérico de compilação registado; `verificacoes/build-final.log` |
| Migração e restauro | Aplicação real, cópia restaurada e reversão/reaplicação com preservação sintética aprovadas; `migracao-local.log`, `migracao-copia.log`, `migracao-reversao.json` |
| Integração idempotente | Segunda execução sem escrita ou nova versão; `verificacoes/integracao.log` |
| Acessos existentes | 12 verificações aprovadas, incluindo ficheiros por HTTP; `verificacoes/acessos-fundacao.log` |
| Acessos institucionais | 21 verificações aprovadas: notas/proveniência, aprovação, indicadores, rascunhos, laboratório e media em profundidade 0/1; `verificacoes/acessos-institucionais.log` |
| E2E público final | **36/36 aprovados**, sem falhas, saltos ou casos instáveis; `verificacoes/playwright.json`. Inclui páginas nas quatro larguras, fontes sem JavaScript, política integral, seis valores/indicadores, links/recursos, erros de browser, axe/contraste, teclado/menu, indexação, reflow a 320 px e texto a 200% |
| E2E administrativo | **2/2 aprovados** na execução anterior às últimas correcções de apresentação pública; `verificacoes/administracao-resultados.json`. Login, rascunho privado, publicação, propagação nas três páginas, reposição dos textos e capturas nas quatro larguras |
| Limpeza dos ensaios | Estado confirmado: uma página institucional publicada/aprovada; zero contas temporárias e zero media de teste. Histórico editorial mantido |
| Revisão visual | Capturas inspeccionadas; problemas de zoom e título tablet corrigidos e revalidados; `verificacoes/revisao-visual.json` |
| Integridade | SHA-256 do briefing original coincide com inventário; fonte nova inventariada e evidência anterior preservada; `verificacoes/integridade-fontes.json` |

### Desempenho da homepage

Cinco contextos novos por largura e versão, build de produção local, Chrome headless, loopback, cache de browser vazio, sem throttling. Recolha final após terminar testes/builds. Medianas abaixo; a coluna LCP indica amostras válidas. A carga do computador não é controlada.

| Largura | LCP, ms (válidos antes → depois) | TTFB, ms | Recursos secundários, KiB | Altura do documento, px |
| --- | --- | --- | --- | --- |
| 1440 px | 2236 → 1920 (4/5 → 5/5) | 784 → 410 | 282.2 → 287.5 | 4845 → 4893 (+48) |
| 390 px | 1528 → 1464 (5/5 → 5/5) | 386 → 373 | 303.9 → 307.3 | 6289 → 6753 (+464) |

O relatório V2 anterior registava aumento de LCP desktop de 1572 para 2280 ms. Nesta amostra actual, não se observou agravamento face à V2 medida imediatamente antes da integração. A variação de carga do equipamento e o número reduzido de observações limitam uma conclusão causal ou a declaração de resolução da regressão anterior em produção.

Uma das cinco amostras desktop da linha de base não registou LCP e foi explicitamente excluída dessa mediana; nenhum valor foi substituído por zero. A soma mediana de deslocações observadas foi zero nas duas larguras e versões, sem aplicação do algoritmo de janelas de sessão do CLS. A transferência exclui o documento HTML. Não são métricas de campo, INP, percentis de Core Web Vitals ou pontuação Lighthouse.

Dados brutos e cálculos: `verificacoes/performance-antes.json`, `performance-depois.json` e `performance-comparacao.json`. Não foram feitas optimizações especulativas ou adicionadas dependências para os indicadores.


A primeira passagem HTTP detectou um filtro não permitido pela política de acesso do Payload. Foi corrigida a consulta na origem, mantidas as permissões e reconstruída a aplicação. A suite inicial foi interrompida para essa correcção. Uma passagem posterior foi interrompida após terminação do servidor com SIGTERM e falhas de ligação; a repetição em terminal persistente prosseguiu normalmente. Os testes existentes identificaram ainda overflow no cabeçalho com texto a 200%; o reflow da navegação e dos indicadores foi corrigido. O relatório distingue a execução final dos ensaios anteriores. Não se alteraram permissões para contornar a recusa.

## 7. Limitações e validações pendentes

- Comprovativos da certificação e autorização de divulgação do laboratório: pendentes; caso privado.
- Formulação geográfica proposta: pendente; só o ano é público.
- Fotografias institucionais e respectivas autorizações: por receber. O website funciona completo sem elas.
- Contactos, NIF/registo/licença, oferta activa, condições comerciais, privacidade e demais campos fora da actualização recebida: não validados automaticamente.
- Não existia conta administrativa permanente na base inspeccionada. A edição foi ensaiada com conta sintética temporária, eliminada; o bootstrap institucional continua pela CLI segura `pnpm admin:create`, sem password no relatório ou no código.
- Histórico de edição preservado, incluindo as versões do ensaio editorial; textos oficiais repostos no fim.
- Chrome headless local, emulação de larguras e axe não substituem dispositivos físicos, Safari/Firefox, leitores de ecrã ou aceite institucional. Não se declara conformidade WCAG integral com base apenas na automação.
- Medições laboratoriais locais, sem throttling e sem dados de campo/INP. A carga do computador e o filesystem introduzem variabilidade. Não se inferem percentis de Core Web Vitals nem causalidade exclusiva dos indicadores.
- O aceite da expansão, a publicação comercial, o domínio/HTTPS, a operação de produção e os restantes gates do roadmap permanecem fora desta entrega local.

## 8. Evidências e reprodução

Capturas finais em `auditoria/2026-12-03-conteudos-institucionais/capturas/`: **40 PNG principais**, incluindo páginas completas, indicadores, menu, quatro larguras administrativas, campos e zoom. `capturas/revisao/` contém **30 pré-visualizações**, aberturas e painéis derivados para inspecção, preservando os originais.

- Homepage: `inicio-1440.png`, `inicio-768.png`, `inicio-390.png`, `inicio-360.png` (também 1920/1280/1024 px).
- Sobre nós: `sobre-1440.png`, `sobre-768.png`, `sobre-390.png`, `sobre-360.png`.
- Política: `politica-da-qualidade-1440.png`, `politica-da-qualidade-768.png`, `politica-da-qualidade-390.png`, `politica-da-qualidade-360.png`.
- Indicadores: `indicadores-1440.png`, `indicadores-768.png`, `indicadores-390.png`, `indicadores-360.png`.
- Navegação: `menu-institucional-768.png`, `menu-institucional-390.png`, `menu-institucional-360.png`.
- Administração: `admin-institucional-1440.png`, `admin-institucional-768.png`, `admin-institucional-390.png`, `admin-institucional-360.png`, `admin-campo-missao.png`, `admin-campo-politica.png`.
- Texto ampliado: `zoom-sobre-200.png`, `zoom-politica-da-qualidade-200.png`.

ZIP de entrega: `auditoria/GES-SAUDE-conteudos-institucionais-2026-12-03.zip`, com este relatório, capturas, manifestos/hashes e resultados técnicos seleccionados. Exclui credenciais, `.env`, dumps, media privados e traces autenticados. O laboratório e a proveniência privada não constam das capturas seleccionadas. Verificações detalhadas permanecem na pasta `verificacoes/`, fora do pacote quando contêm logs de trabalho.

Validação final deste relatório: 2026-12-04T00:42:50+01:00.


Com Node 24.22.3 e pnpm 10.14.0, nas condições locais descritas no README:

```bash
pnpm db:start
pnpm db:migrate
pnpm content:integrate
pnpm check
pnpm lint
pnpm build
pnpm start
```

Noutro terminal, com o servidor activo:

```bash
pnpm test:access
pnpm test:institutional-access
AUDIT_CAPTURE_DIR=auditoria/2026-12-03-conteudos-institucionais/capturas PLAYWRIGHT_JSON_FILE=auditoria/2026-12-03-conteudos-institucionais/verificacoes/playwright.json pnpm test:e2e
AUDIT_VERIFY_DIR=auditoria/2026-12-03-conteudos-institucionais/verificacoes node scripts/audit-performance.mjs depois
```

Não executar o ensaio de reversão na base de trabalho. `scripts/test-institutional-migration.mjs` está deliberadamente limitado à cópia descartável local `ges_saude_institutional_restore_test`, previamente restaurada do backup. Não substitui procedimentos de recuperação de produção.
