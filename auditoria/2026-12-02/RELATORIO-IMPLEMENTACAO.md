# GES-SAÚDE | Relatório técnico da implementação

Data: 02/12/2026, contexto Africa/Luanda. Estado: recorte técnico implementado e validado localmente; aprovação institucional e publicação pendentes.

## 1. Decisões implementadas

Monólito modular local Next.js App Router/React/TypeScript strict, Payload integrado e PostgreSQL oficial. CMS inicial, design system e experiência pública institucional. Autorização técnica provém do prompt do responsável pelo desenvolvimento; não equivale a aprovação de publicação comercial. Sem commits, pushes, deploys, contratação, pagamentos ou LMS.

## 2. Versões exactas

| Tecnologia/pacote | Versão |
| --- | --- |
| Node.js | 24.22.3 |
| pnpm | 10.14.0 |
| PostgreSQL local | 16.14 |
| @payloadcms/db-postgres | 3.94.2 |
| @payloadcms/next | 3.94.2 |
| @payloadcms/translations | 3.94.2 |
| graphql | 16.13.2 |
| next | 16.5.0 |
| payload | 3.94.2 |
| react | 19.3.1 |
| react-dom | 19.3.1 |
| sharp | 0.35.6 |
| @axe-core/playwright | 4.14.1 |
| @playwright/test | 1.65.2 |
| eslint | 10.16.0 |
| tailwindcss | 4.3.5 |
| typescript | 5.9.3 |
| typescript-eslint | 8.74.0 |

Versões fixadas no package.json e pnpm-lock.yaml, com peer dependencies verificadas. TypeScript 5.9.3 respeita o intervalo suportado pelo tooling; GraphQL 16.13.2 respeita o peer do Payload, embora a API GraphQL esteja desactivada. Node 18 do sistema não é utilizado: foi usado o runtime 24.22.3 já disponível no computador. Browser de QA: Google Chrome 146.0.7680.153, via Playwright. Prettier 3.10.1 foi usado temporariamente para formatar fontes, sem instalação global.

## 3. Estrutura da aplicação

- `src/app/(public)`: início, layout, estados e 404 institucional.
- `src/app/(payload)`: administração e REST oficiais integrados.
- `src/cms`: users, pages, media, global institution e funções de acesso.
- `src/domains`: conteúdo institucional de base e consultas públicas.
- `src/components`: composição editorial, navegação e componentes reutilizáveis.
- `src/config`: ambiente validado e rotas implementadas/futuras.
- `src/migrations`: migração PostgreSQL versionada.
- `scripts`: base local, criação administrativa, preparação da marca, arranque e verificações.
- `tests/e2e`: jornadas, CMS, acessibilidade básica e capturas.
- `public/brand` e `public/fonts`: derivados oficiais e fontes locais/licenças.
- `storage/media`: persistência fora do conteúdo público estático.

## 4. Documentação actualizada

AGENTS.md e os cinco documentos em docs foram actualizados pontualmente com a autorização, stack, direcção visual e limites. As alternativas técnicas anteriores permanecem como histórico. O roadmap conserva as seis fases oficiais, sem declarar nenhuma integralmente concluída. README.md contém operação local e preparação de produção; este relatório concentra evidências da intervenção.

## 5. Componentes e páginas

Página inicial completa no recorte autorizado: hero, apresentação, áreas de intervenção, serviços expansíveis, cinco etapas da metodologia, formação por áreas, posicionamento, contacto e rodapé. Cabeçalho com marca oficial, navegação por âncoras reais e menu modal móvel. Tipografia, tokens, containers/grid, botões/links, breadcrumbs reutilizáveis, campos acessíveis, foco, estados vazios/carregamento/erro e 404.

Sobre, páginas individuais de serviços, catálogo/edições, GIIS, impacto, notícias/eventos, contactos completos e páginas legais continuam preparados como arquitectura de rotas, sem páginas fictícias ou links públicos para conteúdo inexistente. Não há formulário anunciado como funcional.

## 6. Fundação do CMS

- Users: papéis administrador/editor, contas individuais, passwords com mínimo de 16 caracteres, sessões de duas horas, cinco tentativas e bloqueio de dez minutos; cookies seguros em produção.
- Só administradores gerem utilizadores. Bootstrap web bloqueado, incluindo segmentos codificados ambíguos. Primeiro administrador criado por CLI interactiva, sem credenciais fixas.
- Pages: rascunhos e histórico; publicação por administrador. Leitura pública apenas de documentos publicados; notas internas ocultas.
- Media: imagens, crédito/origem e referência de autorização; acesso anónimo ao ficheiro só após aprovação de uso público. Referência interna não é devolvida anonimamente.
- Institution: configuração inteiramente privada; contactos pendentes não alimentam o website automaticamente.
- Consultas públicas Local API usam overrideAccess:false e selecção explícita. GraphQL desactivado. E-mail e recuperação por e-mail permanecem explicitamente indisponíveis; não são impressos tokens/mensagens no console.

## 7. Base de dados e persistência

PostgreSQL 16.14 já existente foi utilizado num cluster isolado em `.local/postgres`, porta 55439, apenas em 127.0.0.1. O serviço do sistema em 5432 não foi alterado. O papel da aplicação não é superutilizador. `.env` e password do proprietário: modo 600; directório do cluster: 700. Segredos aleatórios, sem valores no relatório ou no exemplo de ambiente.

Migração `20261202_165211_foundation` aplicada e confirmada como executada. Adaptador com push:false; sem sincronização automática destrutiva. MEDIA_DIR usa armazenamento persistente fora de public e de .next; o arranque standalone converte o caminho para absoluto antes da mudança de directório. Dockerfile e volume preparados, sem execução Docker ou contratação. Backups/restauro operacionais dependem da futura infraestrutura e política aprovada.

## 8. Identidade visual e tipografia

Briefing institucional de oito páginas lido integralmente, incluindo inspecção visual, sem limitação de legibilidade identificada. ZIP original e os 13 ficheiros extraídos foram preservados byte a byte. Foram inspeccionados 12 PNG e quatro páginas do PDF. A versão horizontal transparente aprovada é principal sobre fundos claros; cabeçalho e rodapé respeitam a proporção. Há variantes reversas com fundo incorporado, mas não foi assumida uma versão branca transparente.

O PDF contém curvas vectoriais reais e fundos raster. Logo e símbolo foram extraídos das curvas sem vectorizar PNG; a assinatura preta do PDF difere do PNG principal e não o substitui. Foram preparados WebP lossless para desktop/mobile/rodapé, símbolo, favicon/ícones e imagem Open Graph. Inventário, dimensões e hashes: [marca.json](marca.json).

Paleta aprovada aplicada por tokens semânticos. Manrope variável e Instrument Serif regular/itálica, WOFF2 locais, com SIL OFL conservada. São escolhas tipográficas de implementação, não alegação de fontes oficiais do logótipo. Sem fotografias fictícias, números de impacto, testemunhos ou parceiros não autorizados. Nove pares de contraste verificados para texto normal: todos >=4,5:1, conforme [contraste.json](contraste.json). Não representa auditoria integral de conformidade WCAG.

## 9. Funcionalidades efectivamente operacionais

Renderização pública por Server Components; navegação por âncoras; menu móvel com teclado/Escape; serviços expansíveis; administração autenticada; edição de título/apresentação/introdução através da página com slug inicio; rascunhos e controlo de publicação; biblioteca de imagem protegida; configuração institucional privada; migrações; metadados, robots, sitemap e Open Graph.

As restantes secções da home são conteúdo versionado nesta fundação. Não estão operacionais inscrições, propostas, pagamentos, LMS, envios de e-mail ou catálogo comercial. O estado editorial publicado no CMS não autoriza divulgação comercial. Indexação desactivada; alterar essa decisão exige aprovação e novo build.

## 10. Comandos e resultados

| Verificação | Resultado registado |
| --- | --- |
| pnpm install --frozen-lockfile --strict-peer-dependencies | Executado com sucesso; lockfile reproduzível e sem conflito de peers |
| pnpm generate:types / generate:importmap | Executados; tipos e mapa gerados |
| pnpm check | Executado com sucesso; strict também verificado pelo build |
| pnpm lint | Executado com sucesso, sem erros/avisos ESLint |
| pnpm db:migrate / db:migrate:status | Migração aplicada; estado confirmado |
| pnpm build | Build de produção, TypeScript, rotas e pós-processamento standalone concluídos; aviso descrito abaixo |
| pnpm test:access | 12 verificações aprovadas; CLI terminou com código 0 após limpeza dos dados sintéticos |
| pnpm test:e2e | Suite final: 13 aprovados, zero falhas, zero testes ignorados/flaky; 6,7 minutos |
| pnpm audit --prod --json | Zero vulnerabilidades reportadas após correcção transitiva |
| Verificação visual adicional | 8 aprovados após carregar o rodapé; repetição com reporter list terminou com código 0 |
| Testes Docker | Não executados: Docker não disponível |

Evidências: [build.log](build.log), [acessos.log](acessos.log), [e2e.log](e2e.log) e [playwright.json](playwright.json) e [dependencias.json](dependencias.json). O bundler emitiu o banner “Compiled with warnings” sem diagnóstico textual adicional. A passagem final terminou a geração de rotas e o pós-processamento: artefacto standalone sem .env e segredos conhecidos ausentes dos assets públicos. A suite final verificou o 404 institucional com HTTP 404, login, edição reflectida no website, logout, navegação, recursos, teclado, axe e geometria nas seis larguras. Não foram observados erros de browser ou recursos quebrados nas jornadas verificadas.

Evidência visual adicional: [visual.json](visual.json), [visual.log](visual.log), [visual-saida.log](visual-saida.log) e [código de saída](visual-exit-code.txt); lint final: [log](lint.log) e [saída 0](lint-exit-code.txt). Uma execução auxiliar do lint e a primeira CLI visual foram interrompidas com SIGTERM 143; o relatório visual já continha oito aprovações e zero erros globais. Foram repetidos o lint e a verificação visual com saída confirmada. A causa do sinal não foi determinada; o registo JSON é distinguido da confirmação de saída da CLI.

Limpeza confirmada por SQL depois dos testes: users, pages, media, versões de páginas e sessões com zero registos; nenhum ficheiro sintético permaneceu em storage/media. Servidor Next e cluster PostgreSQL do projecto parados no final, com os dados e a migração preservados.

## 11. Problemas encontrados e correcções

- Configuração agregada de lint tinha peers incompatíveis com ESLint 10: substituída por plugins oficiais compatíveis.
- Dependência transitiva antiga de esbuild: override limitado a @esbuild-kit/core-utils para 0.25.12, validado por migrações e auditoria. Não é usado servidor esbuild.
- Timeout agressivo de ligação durante arranque sob pressão de memória/IO: aumentado para 30 segundos, sem mudar o motor de dados.
- Next adicionava instruções automáticas ao AGENTS: automatismo desactivado e instruções próprias preservadas.
- Cópia de .env no standalone: remoção no pós-build e verificação dos segredos conhecidos nos assets públicos.
- Sobreposição do símbolo no poster editorial em tablet/mobile: posicionamento substituído por grelha em fluxo e nova asserção geométrica por largura.
- 404 genérico com múltiplos layouts: catch-all público para o 404 institucional. A boundary de carregamento foi limitada à home para evitar resposta 200 por streaming num endereço inexistente. HTTP 404 e conteúdo institucional confirmados, sem activar global-not-found experimental.
- Logout do teste usa fetch do próprio browser para respeitar os cookies locais seguros; resposta 200 confirmada na suite final.
- Captura completa não activava o logótipo lazy do rodapé: auditoria passou a percorrer a página, aguardar decode e verificar largura natural da imagem antes da captura.
- Comando db:status tratava o estado parado como uma excepção: passou a apresentar estado normal; stop também é idempotente quando já parado. Ciclo status/start/status/stop/status e segunda paragem idempotente revalidados localmente; lint do script aprovado.
- CLI de teste retinha handles depois da limpeza: consumo explícito dos corpos HTTP e saída apenas após asserções e limpeza aguardadas.

## 12. Limitações e pendências

Validação institucional continua parcial: dados legais/contactos, condições comerciais, catálogo/calendário, políticas, provas de experiência, autorizações e aceite visual final. Sem domínio, alojamento, TLS público, SMTP, manutenção/backup/restauro contratado ou publicação. Nenhuma fase integralmente encerrada.

QA executado num computador com 3,7 GiB de RAM e IO lento. As capturas representam Chrome headless com larguras CSS definidas, sem comprovar funcionamento em hardware móvel real ou Safari/Firefox. Acessibilidade automática e teclado não substituem auditoria WCAG 2.2 AA completa. Não há amostra de Core Web Vitals de campo ou ensaio formal de carga/pentest. Receita Docker preparada, não testada. A CLI interactiva de criação do primeiro administrador não foi exercitada com uma conta permanente; criação sintética pela Local API e autenticação pelo browser são verificadas nos testes. Os dados de teste são sintéticos e descartáveis; não foram importados dados reais de clientes/formandos.

## 13. Capturas

Pasta [capturas](capturas/): inicio-1440.png, inicio-1280.png, inicio-1024.png, inicio-768.png, inicio-390.png, inicio-360.png, menu-mobile-390.png, admin-painel-1440.png e admin-entrada-1440.png. Capturas finais guardadas e inspeccionadas. Não há overflow nas seis larguras nem sobreposição do símbolo com o texto no poster. Foram também inspeccionados recortes em resolução legível dos cabeçalhos mobile/tablet/desktop.

## 14. Comandos exactos para iniciar nesta máquina

```bash
cd '/home/gilson/Documentos/Projeto Bilionario/ges-saude'
export PATH="/home/gilson/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"
pnpm db:start
pnpm start
```

Website em http://localhost:3000 e administração em http://localhost:3000/admin. Para criar o primeiro administrador, executar `pnpm admin:create` noutro terminal com o mesmo PATH; password oculta, sem conta de fábrica. Para desenvolver, substituir `pnpm start` por `pnpm dev`, sem usar simultaneamente o mesmo build. Numa instalação limpa: pnpm install --frozen-lockfile --strict-peer-dependencies, db:setup e db:migrate. Não repetir db:setup neste cluster já existente.

## 15. Próxima intervenção recomendada

Revisão institucional da composição e dos conteúdos; confirmar dados legais, contactos, responsáveis, políticas e catálogo. A seguir, implementar páginas e fluxos aprovados de serviços/formação/contacto, com destino de e-mail e regras de dados definidos. Manter páginas condicionadas fora da navegação e indexação desligada até aprovação formal de publicação. Esta entrega é uma fundação tecnológica real, não o website completo nem pronto para comercialização.
