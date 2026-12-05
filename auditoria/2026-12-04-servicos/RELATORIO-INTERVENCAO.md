# GES-SAÚDE | Serviços especializados e adenda institucional

Intervenção local autorizada em 04/12/2026, Africa/Luanda. Estado deste relatório: verificações finais em curso. A versão final incluirá resultados efectivos, limitações e manifesto das evidências. Sem commits, pushes, deploys, contratação, pagamentos ou LMS; indexação desactivada.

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

A inspecção visual e as correcções efectivamente realizadas serão registadas na secção de resultados. A decisão artística final pertence ao responsável e à empresa.

## 4. CMS, acessos e base de dados

Colecção `services` acrescentada ao Payload integrado, justificada pela identidade, conteúdo, relações, SEO e histórico independentes de cada serviço. Campos: nome, slug único estável, resumo, âmbito, descrição, necessidades, áreas, benefícios, metodologia, blocos editoriais, relações, media autorizado, ordem, composição, SEO, aprovação e proveniência/notas privadas. Versões e rascunhos nativos. Slug existente não pode ser alterado sem tratamento de redireccionamentos.

Editores preparam rascunhos; aprovação e publicação são administrativas. Publicação exige aprovação, origem e evidência. Leitura anónima exige estado publicado e aprovação. Relações e imagens são filtradas também na profundidade zero: nem os IDs de serviços privados ou imagens não autorizadas são expostos. Notas, proveniência e versões não são públicas.

Dados legais permanecem em `pages.institutional`, a fonte institucional partilhada existente. NIF, matrícula e chave privada da adenda foram adicionados ao schema e às versões. A projecção pública é explícita. O global privado de configuração/contactos não foi aberto nem sobrescrito.

Migração aditiva `20261204_213432_services_and_legal`, gerada com snapshot e registada no índice. `push:false` mantido. O caminho `up` cria tabelas e campos; `down` elimina os novos elementos e não deve ser usado na base de trabalho sem plano e autorização específicos.

Backup privado anterior: `.local/backups/pre-servicos-2026-12-04.dump`, permissões 0600, fora do ZIP. Restaurado numa base isolada `ges_saude_services_restore_test`, onde a migração foi aplicada antes da base local e comparadas páginas, versões e os restantes grupos medidos. A base de trabalho não foi reinicializada.

`pnpm services:integrate` integra exclusivamente os campos da adenda e os sete serviços. A actualização institucional recusa rascunhos divergentes ou alteração editorial dos campos anteriores; mantém a chave histórica e acrescenta proveniência. A criação pré-valida conflitos de origem, relaciona apenas documentos acabados de criar e não reescreve serviços existentes. A integração foi envolvida numa transacção PostgreSQL para evitar estado parcial em falhas. Repetições preservam documentos, relações e histórico; alterações editoriais posteriores não são substituídas.

Referências técnicas primárias consultadas: [migrações Payload](https://payloadcms.com/docs/database/migrations), [rascunhos](https://payloadcms.com/docs/versions/drafts) e [controlo de acesso](https://payloadcms.com/docs/access-control/overview). Sem alteração de dependências, stack ou serviços globais.

## 5. Verificações

Em execução. Não constitui declaração de sucesso antes do registo final.

## 6. Ficheiros afectados

- Autoridade/documentação: `AGENTS.md`, `README.md`, os cinco documentos em `docs/` e a nova fonte institucional de 04/12.
- CMS: `src/cms/collections/Services.ts`, `src/cms/fields/institutional.ts`, `src/payload.config.ts`, `src/payload-types.ts`, migração/snapshot de serviços e `src/migrations/index.ts`.
- Conteúdo/consulta: `scripts/services-source.json`, `scripts/institutional-update-2026-12-04.json`, `scripts/integrate-services.ts`, `src/domains/content/queries.ts`, `src/domains/institution/content.ts`.
- Apresentação: novas rotas de serviços e `src/components/service-editorial.tsx`; homepage, Sobre nós, Política da Qualidade, estilos, secções home, cabeçalho, rodapé, rotas e sitemap.
- Verificação: `next.config.mjs` (diagnóstico opt-in de warnings em ficheiros privados), novos scripts de migração/acesso/idempotência/prévias, novos testes de serviços e ajuste da expectativa da política nos testes institucionais para a fonte vigente. Critérios anteriores preservados.
- Auditoria: esta pasta e o ZIP correspondente. Originais e evidências anteriores preservados; lockfile inalterado.

## 7. Limitações e pendências

Contactos oficiais e destino de pedidos, fotografias/autorização, oferta activa, condições comerciais, políticas jurídicas, operação de produção e aprovação comercial definitiva continuam pendentes. Os serviços apresentam competências, sem disponibilidade comercial presumida. Não foram implementadas páginas jurídicas incompletas, pagamentos ou LMS.

Os testes locais e a emulação de larguras não substituem dispositivos físicos, outros motores de browser, tecnologia assistiva ou aceite institucional. Axe não prova conformidade WCAG integral. Desempenho local não representa tráfego de campo ou capacidade de produção. Backup/restauro isolado desta intervenção não estabelece SLA ou operação de recuperação de produção.

As contas de ensaio são sintéticas, aleatórias e temporárias, eliminadas no fim. Não são criadas credenciais permanentes predefinidas. A edição institucional continua disponível pelo bootstrap seguro já documentado. Histórico de ensaios editoriais fica preservado; os textos oficiais são repostos.

## 8. Evidências

Capturas em `auditoria/2026-12-04-servicos/capturas/`: catálogo e sete detalhes a 1440/768/390 px; páginas existentes, homepage/serviços, política, Sobre nós, rodapé, menus e gestão administrativa. Prévias para inspecção em `capturas/revisao/`.

O ZIP final incluirá relatório, capturas seleccionadas e evidências técnicas essenciais com manifesto SHA-256. Exclui `.env`, credenciais, backups, dumps, dados privados, traces autenticados e fontes históricas com reservas privadas.
