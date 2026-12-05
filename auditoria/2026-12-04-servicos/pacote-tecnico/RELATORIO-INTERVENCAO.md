# GES-SAÚDE | Serviços especializados e adenda institucional

Intervenção local autorizada em 04/12/2026, executada em 04–05/12/2026, Africa/Luanda. Estado: implementação local e verificações concluídas, com ressalva de encerramento do processo E2E descrita na secção 5. Sem commits, pushes, deploys, contratação, pagamentos ou LMS; indexação desactivada.

## 1. Âmbito implementado

- `/servicos`: abertura institucional, competências, directório editorial numerado com sete áreas, abordagem de trabalho e encaminhamento para informação de contacto operacional.
- `/servicos/gestao-e-administracao-em-saude`.
- `/servicos/sistemas-de-gestao-da-qualidade`.
- `/servicos/auditoria-e-avaliacao`.
- `/servicos/qualidade-assistencial-e-seguranca-do-paciente`.
- `/servicos/formacao-e-capacitacao`.
- `/servicos/processos-protocolos-e-indicadores`.
- `/servicos/eventos-tecnicos-e-cientificos`.

Cada página individual inclui localização, apresentação, descrição aprofundada, necessidades institucionais, áreas de intervenção, benefícios potenciais, método aplicável, informação específica, serviços relacionados e encaminhamento honesto. Não há formulários de envio, canais fictícios ou promessa de contacto recebido. A âncora `/#contactos` informa que os canais oficiais aguardam confirmação.

Homepage, catálogo e detalhe usam a mesma colecção editorial. Cabeçalho, menu mobile, rodapé e links institucionais foram actualizados. A homepage conserva a composição V2 e a âncora de serviços funcional.

## 2. Fontes e integridade institucional

O briefing institucional original v1.0, secção 4, página 3, fundamenta as sete áreas e respectivos tópicos. A secção 6, página 4, fundamenta a sequência de compreensão, planeamento, capacitação, implementação e monitorização. O pedido de 04/12/2026 explicita conteúdo e estrutura autorizados. Os textos aprofundados são adaptações editoriais fiéis a estas fontes, não citações atribuídas ao Director nem novos compromissos contratuais. Fonte estruturada reproduzível: `scripts/services-source.json`; a aplicação pública consulta o CMS, nunca este ficheiro como fallback.

A adenda atribuída pelo utilizador ao Director foi integralmente preservada em `referencias/CONTEUDOS-INSTITUCIONAIS-2026-12-04.md`, com data de recepção e proveniência. O briefing, a fonte de 03/12 e os restantes materiais anteriores permanecem preservados.

Dados legais públicos exactos:

- GES-SAÚDE – PRESTAÇÃO DE SERVIÇOS (SU), LDA.
- Número de Matrícula n.º 54215-22/221226.
- NIF: 5001317407.

Não foi realizada verificação independente do registo comercial ou fiscal. Não foram acrescentados morada, licença, contactos, capital social ou outros dados legais não fornecidos.

A nova Política da Qualidade substitui integralmente a anterior no conteúdo público: introdução oficial e sete compromissos, sem alterações de significado. A data de recepção não é apresentada como data formal de aprovação. Sem assinatura, número de revisão, selo ou certificação presumidos. A existência da política e a referência à ISO 9001 não comprovam certificação da Ges-Saúde.

Continuam vigentes as reservas de laboratório, geografia e fotografias. Não se divulgaram nomes de clientes, parceiros ou casos pendentes. Não se anunciam cursos/eventos activos, datas, preços ou resultados garantidos. ISO 9001 e orientação ISO 19011 conservam o âmbito do briefing, sem edição normativa inferida ou alegação de acreditação.

## 3. Composição visual

Manrope, Instrument Serif, paleta, marca oficial, grelha e superfícies institucionais V2 preservadas. O catálogo organiza as competências num directório com numeração, âmbito, título e descrição, sem cartões ou ícones decorativos. Os detalhes de estratégia privilegiam contexto e necessidades; os de sistemas apresentam uma leitura comparada das áreas de intervenção; formação e eventos usam abertura escura, benefícios antes das áreas e método horizontal em desktop. Componentes partilhados mantêm hierarquia e consistência sem impor a mesma composição a todos os serviços.

Mobile reflui para uma coluna. O documento de política usa sequência numerada e divisórias. Dados legais no rodapé e Sobre nós mantêm leitura em ecrãs pequenos. Fotografias futuras podem ser inseridas pelo CMS, apenas após autorização do media; a ausência de imagens não cria espaços vazios.

A revisão em browser e capturas identificou duas correcções concretas: manter a seta junto do último termo nos títulos dos links e dar contraste claro ao foco de teclado sobre as novas superfícies escuras. Ambas foram incorporadas no build final. A decisão artística final pertence ao responsável e à empresa.

## 4. CMS, acessos e base de dados

Colecção `services` acrescentada ao Payload integrado, justificada pela identidade, conteúdo, relações, SEO e histórico independentes de cada serviço. Campos: nome, slug único estável, resumo, âmbito, descrição, necessidades, áreas, benefícios, metodologia, blocos editoriais, relações, media autorizado, ordem, composição, SEO, aprovação e proveniência/notas privadas. Versões e rascunhos nativos. Slug existente não pode ser alterado sem tratamento de redireccionamentos.

Editores preparam rascunhos; aprovação e publicação são administrativas. Publicação exige aprovação, origem e evidência. Leitura anónima exige estado publicado e aprovação. Relações e imagens são filtradas também na profundidade zero: nem os IDs de serviços privados ou imagens não autorizadas são expostos. Notas, proveniência e versões não são públicas.

Dados legais permanecem em `pages.institutional`, a fonte institucional partilhada existente. NIF, matrícula e chave privada da adenda foram adicionados ao schema e às versões. A projecção pública é explícita. O global privado de configuração/contactos não foi aberto nem sobrescrito.

Migração aditiva `20261204_213432_services_and_legal`, gerada com snapshot e registada no índice. `push:false` mantido. O caminho `up` cria tabelas e campos; `down` elimina os novos elementos e não deve ser usado na base de trabalho sem plano e autorização específicos.

Backup privado anterior: `.local/backups/pre-servicos-2026-12-04.dump`, permissões 0600, fora do ZIP. Restaurado numa base isolada `ges_saude_services_restore_test`, onde a migração foi aplicada antes da base local e comparadas páginas, versões e os restantes grupos medidos. A base de trabalho não foi reinicializada.

`pnpm services:integrate` integra exclusivamente os campos da adenda e os sete serviços. A actualização institucional recusa rascunhos divergentes ou alteração editorial dos campos anteriores; mantém a chave histórica e acrescenta proveniência. A criação pré-valida conflitos de origem, relaciona apenas documentos acabados de criar e não reescreve serviços existentes. A integração foi envolvida numa transacção PostgreSQL para evitar estado parcial em falhas. Repetições preservam documentos, relações e histórico; alterações editoriais posteriores não são substituídas.

Para os ensaios finais que escrevem conteúdos foi criado um segundo backup privado, `pre-validacao-servicos-2026-12-05.dump` (0600), restaurado em `ges_saude_services_final_test`. O mesmo build de produção, as três suites de acessos e a suite E2E usam essa cópia. Isto evita consumir a retenção de versões da base de trabalho durante repetições de testes. O limite existente de 20 versões por página não foi alterado. Os testes fazem reposição apenas quando necessária, evitando versões redundantes no cleanup. A base principal foi novamente verificada e está a servir a aplicação final: sete serviços publicados/aprovados, uma página, zero contas ou rascunhos residuais, 15 versões institucionais e 16 versões de serviços. O histórico institucional anterior aos ensaios foi comparado por SHA-256 e permanece inalterado. A cópia terminou com 20 versões institucionais, conservando também os registos anteriores medidos.

Referências técnicas primárias consultadas: [migrações Payload](https://payloadcms.com/docs/database/migrations), [rascunhos](https://payloadcms.com/docs/versions/drafts) e [controlo de acesso](https://payloadcms.com/docs/access-control/overview). Sem alteração de dependências, stack ou serviços globais.

## 5. Verificações

Verificações realizadas sobre o código final da aplicação, com Node 24.22.3, PostgreSQL 16 e Chrome real. Alterações posteriores limitaram-se a documentação e utilitários de evidência, verificados por ESLint.

| Verificação | Resultado efectivo | Evidência em `verificacoes/` |
| --- | --- | --- |
| TypeScript strict | Comando terminado com código 0 | `typescript-final.log` |
| ESLint | Código 0, incluindo utilitários acrescentados no fecho | `eslint-final.log` |
| Build de produção | Código 0; rotas dinâmicas e standalone gerados; aviso Sass diagnosticado | `build-final.log`, `diagnostico-compilacao.json` |
| Migração/restauro | Backup restaurado em base isolada, migração aditiva aplicada e dados anteriores preservados; três migrações aplicadas na base principal | `migracao-preservacao.json`, `migracoes-status.log` |
| Integração inicial em cópia | Sete serviços e relações integrados de forma transaccional | `integracao-copia.json` |
| Repetição da integração | Sem alterações em 22 tabelas de documentos, relações, arrays e versões | `idempotencia.json` |
| Acessos | 12 + 21 + 26 = 59 verificações aprovadas, comandos com código 0 | `acessos-fundacao.log`, `acessos-institucionais.log`, `acessos-servicos-final.log` |
| E2E públicos e administrativos | 67/67 aprovados em 23,1 minutos; zero falhas, saltos, flaky ou erros globais no JSON; ressalva de processo abaixo | `playwright.json`, `e2e-final.log` |
| Integridade após ensaios | Conteúdo oficial, dados legais, relações, histórico anterior, PDF e limpeza confirmados na cópia e na base principal | `integridade-ensaios.json`, `integridade-final.json` |
| Inspecção visual | 24 capturas de serviços em 1440/768/390 px e evidências complementares inspeccionadas | `revisao-visual.json` |
| Desempenho | 18 amostras locais concluídas com código 0; condições e resultados abaixo | `performance-final.json` |

A suite E2E incluiu login e publicação pelo painel, edição de serviços e NIF, rascunhos protegidos, propagação para as três páginas consumidoras, versões, relações privadas em profundidades 0/1/2, navegação e destinos reais, 404, SEO, recursos e erros de browser, axe, teclado, foco, menu, Escape, reflow a 320 px, texto a 200%, movimento reduzido e leitura sem JavaScript. As regressões anteriores continuam activas, incluindo capturas da homepage em sete larguras de 1920 a 360 px. Verificações automáticas de acessibilidade não constituem certificação WCAG integral.

**Ressalva de execução:** depois de o Playwright ter escrito o relatório completo com 67 aprovações e zero erros globais, a ferramenta de execução devolveu código 143 para o processo envolvente. A causa desse encerramento não ficou demonstrada. Um ensaio suplementar do mesmo runner, com API pública, sitemap, 404 e leitura sem JavaScript, passou e terminou com código 0, sem sinal. O código 143 fica explicitamente registado em `resumo-final.json`; o ensaio curto não substitui nem altera os 67 resultados originais. Evidências: `encerramento-e2e.log` e `playwright-encerramento.json`.

Ensaios preparatórios identificaram um defeito de contraste do foco e correcções de instrumentação nos testes novos (selector de título, heading do painel, labels obrigatórios e IDs de arrays ao criar um rascunho). Foram corrigidos antes da suite final; os critérios não foram removidos ou saltados. O cleanup condicional dos testes administrativos evita escritas redundantes. Os logs preparatórios permanecem na pasta local, separados das evidências finais seleccionadas.

O aviso genérico de compilação foi concretamente investigado: zero warnings no servidor/edge e 23 repetições de `Future import deprecation is not yet active, so silencing it is unnecessary.` no Sass administrativo de `@payloadcms/ui`. O `withPayload` instalado configura `silenceDeprecations: ['import']` e filtra o texto detalhado no console; o Next mantém a indicação genérica. Diagnóstico registado, sem alterações de dependências ou de `node_modules` e sem suprimir avisos adicionais da aplicação.

Medição local após as restantes suites, no build de produção, Chrome 146.0.7680.153, loopback, sem throttling, servidor previamente exercitado e três contextos novos de browser por rota/largura. Observação de um segundo após networkidle/fontes, sem scroll ou interacção. Medianas:

| Rota | Largura | LCP observado | TTFB observado |
| --- | ---: | ---: | ---: |
| Homepage | 1440 px | 2.364 s | 0.945 s |
| Homepage | 390 px | 1.972 s | 0.898 s |
| Catálogo | 1440 px | 2.888 s | 1.505 s |
| Catálogo | 390 px | 2.008 s | 0.922 s |
| Detalhe de Gestão | 1440 px | 2.392 s | 0.963 s |
| Detalhe de Gestão | 390 px | 1.980 s | 0.786 s |

A soma observada de eventos de deslocação foi zero nas 18 amostras; esta soma não é CLS normalizado por janelas. O JSON contém também bytes transferidos de HTML e recursos secundários. Não há baseline comparável, INP, dados de campo, controlo da carga do computador ou comprovação de metas de produção. Os valores não representam capacidade de alojamento ou SLA.


## 6. Ficheiros afectados

- Autoridade/documentação: `AGENTS.md`, `README.md`, os cinco documentos em `docs/` e a nova fonte institucional de 04/12.
- CMS: `src/cms/collections/Services.ts`, `src/cms/fields/institutional.ts`, `src/payload.config.ts`, `src/payload-types.ts`, migração/snapshot de serviços e `src/migrations/index.ts`.
- Conteúdo/consulta: `scripts/services-source.json`, `scripts/institutional-update-2026-12-04.json`, `scripts/integrate-services.ts`, `src/domains/content/queries.ts`, `src/domains/institution/content.ts`.
- Apresentação: `src/app/(public)/servicos/page.tsx`, `src/app/(public)/servicos/[slug]/page.tsx`, `src/components/service-editorial.tsx`, homepage, Sobre nós, Política da Qualidade, `styles.css`, `src/components/home/sections.tsx`, `site-header.tsx`, `site-footer.tsx`, `src/config/routes.ts` e `src/app/sitemap.ts`. O sitemap passou a consultar os serviços a cada pedido, com filtro público e indexação desactivada.
- Verificação: `next.config.mjs` (diagnóstico opt-in de warnings em ficheiros privados); `scripts/test-services-migration.mjs`, `test-services-access.ts`, `verify-services-integration.mjs`, `verify-services-final.mjs`, `services-test-environment.mjs`, `review-services-captures.mjs`, `capture-services-context.mjs`, `audit-services-performance.mjs` e `package-services-audit.mjs`; `tests/e2e/services.spec.ts` e `services-admin.spec.ts`. Testes institucionais ajustados à política vigente e cleanup condicional para preservar retenção; critérios anteriores preservados. Comandos de integração, acesso, medição e pacote acrescentados em `package.json`.
- Auditoria: esta pasta e o ZIP correspondente. Originais e evidências anteriores preservados; lockfile inalterado.

## 7. Limitações e pendências

Contactos oficiais e destino de pedidos, fotografias/autorização, oferta activa, condições comerciais, políticas jurídicas, operação de produção e aprovação comercial definitiva continuam pendentes. Os serviços apresentam competências, sem disponibilidade comercial presumida. Não foram implementadas páginas jurídicas incompletas, pagamentos ou LMS.

Os testes locais e a emulação de larguras não substituem dispositivos físicos, outros motores de browser, tecnologia assistiva ou aceite institucional. Axe não prova conformidade WCAG integral. Desempenho local não representa tráfego de campo ou capacidade de produção. Backup/restauro isolado desta intervenção não estabelece SLA ou operação de recuperação de produção.

As contas de ensaio são sintéticas, aleatórias e temporárias, eliminadas no fim. Não são criadas credenciais permanentes predefinidas. A edição institucional continua disponível pelo bootstrap seguro já documentado. Histórico de ensaios editoriais fica preservado; os textos oficiais são repostos.

## 8. Evidências

Capturas em `auditoria/2026-12-04-servicos/capturas/`: catálogo e sete detalhes a 1440/768/390 px; páginas existentes, homepage/serviços, política, Sobre nós, rodapé, menus e gestão administrativa. Prévias para inspecção em `capturas/revisao/`.

O pacote reúne relatório, capturas seleccionadas e evidências técnicas essenciais com manifesto SHA-256; a criação verifica a integridade ZIP e os segredos conhecidos. Caminhos absolutos do workspace são substituídos por `<PROJECT_ROOT>` apenas nas cópias textuais de exportação, mantendo os originais locais. Exclui `.env`, credenciais, backups, dumps, dados privados, traces autenticados e fontes históricas com reservas privadas.
