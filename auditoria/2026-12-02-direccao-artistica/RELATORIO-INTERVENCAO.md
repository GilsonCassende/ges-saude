# Ges-Saúde — Intervenção de direcção artística e frontend

Data: 02/12/2026, Africa/Luanda. Estado: recorte técnico local implementado e verificado; composição entregue para revisão artística. A aprovação artística definitiva pertence ao responsável pelo projecto e à empresa. Não houve commits, pushes, deploys, contratação ou actualização de dependências.

## 1. Mandato e fontes

Intervenção expressamente autorizada pelo pedido «GES-SAÚDE — INTERVENÇÃO DE DIRECÇÃO ARTÍSTICA E ENGENHARIA FRONTEND DE ALTO NÍVEL». Âmbito e autoridade registados em `docs/DOCUMENTO-MESTRE.md`, secção 14. Consultados AGENTS.md, os cinco documentos do projecto, a implementação, o design system, os testes, o relatório técnico e as capturas anteriores.

Briefing original lido integralmente por extracção; páginas 3-4 novamente renderizadas e inspeccionadas para serviços, públicos, formação e metodologia. Rastreabilidade do conteúdo:

| Conteúdo | Fonte institucional |
| --- | --- |
| Posicionamento, gestão, qualidade e segurança | Briefing, pp. 2-3 e 6, secções 2-4 e 9 |
| Público institucional e profissional | p. 3, secção 3 |
| Sete áreas de serviço | p. 3, secção 4 |
| Cinco etapas da intervenção | p. 4, secção 6 |
| Formação por áreas, sem anunciar oferta activa | pp. 3-4, secções 4-5; restrições V05 |
| Percursos comerciais e contactos | pp. 6-7, secções 9 e 14; restrições V04/V12/V13 |
| Marca e paleta digitais | Activos oficiais recebidos e autorização expressa do utilizador; D03 parcial |

A integridade das 15 fontes verificadas (briefing, ZIP e 13 originais da identidade) coincide com os hashes da intervenção anterior. Ver `verificacoes/integridade-fontes.json`. Não se incorporaram fotografias, logótipos de terceiros, testemunhos ou indicadores não validados.

Referências externas auxiliares consultadas por leitura do conteúdo e da estrutura de navegação, sem reutilizar activos, textos ou layouts: [McKinsey](https://www.mckinsey.com/), [BCG](https://www.bcg.com/), [L.E.K.](https://www.lek.com/), [Harvard Business School Executive Education](https://www.exed.hbs.edu/), [Deloitte](https://www.deloitte.com/global/en.html), [Mayo Clinic](https://www.mayoclinic.org/) e [Pentagram Work](https://www.pentagram.com/work). A homepage da Pentagram falhou inicialmente; a página Work esteve acessível. Esta consulta permitiu estudar a organização da oferta, a distinção de públicos e o papel da navegação. Não se afirma uma auditoria visual externa completa. A linguagem gráfica da Ges-Saúde foi desenvolvida no projecto.

## 2. Diagnóstico da versão anterior

A aplicação anterior foi executada em Chrome real e capturada antes da alteração. Os problemas observáveis foram:

- Hero dividido entre um título serifado e um painel azul com símbolo, palavras e legenda, sem informação suficiente para justificar a dimensão do painel.
- Na largura de 390px, o hero ocupava aproximadamente 1278px a partir do topo do documento e incluía um painel decorativo de grande altura depois das acções.
- Utilização da Instrument Serif como padrão para quase todos os títulos, reduzindo o contraste entre momentos editoriais e informação técnica.
- Descrições dos sete serviços inicialmente ocultas em elementos expansíveis; o visitante precisava de interagir para compreender o conteúdo técnico.
- Três mensagens semelhantes repartidas por apresentação, faixa de intervenção e posicionamento, com sucessão de grandes intervalos e superfícies.
- Formação com título muito fragmentado, áreas sem descrição e caixa de indisponibilidade visualmente dominante.
- Contacto com apenas um percurso e uma nota longa em relação à informação útil disponível.
- Alvos de alguns links secundários pequenos e ausência de indicação da secção activa durante a leitura.

Os ficheiros anteriores em `auditoria/2026-12-02/` foram preservados. As novas referências `antes/` foram obtidas directamente do build anterior, nos mesmos viewports usados para a comparação final.

## 3. Direcção criativa e execução

**Consultoria estratégica em saúde — editorial corporativo contemporâneo.** A autoridade decorre da clareza da oferta, da hierarquia e do conteúdo técnico. A composição usa grelha de doze colunas, container máximo de 1280px, margens fluidas, linhas de organização e uma única secção de maior contraste.

### Tipografia e identidade

Mantidas Manrope e Instrument Serif locais, com as licenças existentes. A Manrope assume o título principal, títulos de secção, serviços, navegação e texto; a serifada fica em expressões editoriais seleccionadas e na sequência numérica da metodologia. A marca horizontal colorida permanece sobre branco, sem alterações ao desenho, à tipografia ou à proporção.

Paleta original preservada. O azul profundo complementar é uma superfície semântica da metodologia. O verde-água é utilizado em linhas e acentos; os textos usam variantes com contraste adequado à superfície. Não há fontes remotas, biblioteca visual nova, sombras decorativas ou animações de entrada.

### Hero

O painel anterior foi retirado. O título editável no CMS recebe ênfase tipográfica sem substituir o seu conteúdo. O resumo e as duas acções apontam para serviços e formação. A composição gráfica é independente do logótipo e do texto, permitindo futura substituição por fotografia institucional autorizada. Duas entradas editoriais tornam visíveis os percursos para instituições e profissionais/equipas.

### Apresentação e serviços

A apresentação explica o contexto da empresa, os destinatários e a relação entre gestão, qualidade e pessoas. As mensagens das antigas faixas de intervenção e posicionamento foram integradas nesta composição; nenhum serviço foi retirado.

Os sete serviços são apresentados como listagem editorial, com título, descrição e âmbito visíveis. Mantida a reserva de que o acompanhamento de SGQ não constitui certificação. Não se simulam páginas individuais ainda indisponíveis.

### Metodologia e formação

As cinco etapas e os respectivos conteúdos mantêm a ordem documentada. A apresentação estabelece leitura sequencial e continuidade, com adaptação própria para ecrãs pequenos.

Formação combina uma abertura editorial com quatro áreas descritas. Não há cursos fictícios, datas, preços, inscrições abertas ou promessas de certificação. A disponibilidade das próximas edições é explicada numa nota curta. A ligação para informação sobre formação conduz à secção de contacto, com o estado real dos canais.

### Navegação, contacto e rodapé

Cabeçalho persistente, acção de contacto mais visível, indicação da secção activa, hover e foco explícitos. O menu mantém o diálogo modal nativo, Escape, retorno de foco e navegação por âncoras. Rodapé reorganizado com assinatura oficial, posicionamento e navegação em colunas.

O contacto distingue consultoria/formação à medida e desenvolvimento profissional. Os destinos públicos são âncoras existentes. Não há formulários de envio, contactos inventados ou links para páginas vazias. Os futuros fluxos podem ser ligados nos pontos de acção quando houver canais e políticas aprovados.

## 4. Mobile e acessibilidade

No mobile, a mensagem e as acções ocupam a prioridade do primeiro ecrã; o gráfico não introduz um painel adicional. As chamadas para os dois percursos permanecem visíveis. As repetições secundárias de percursos e princípios são retiradas desta composição mobile, mantendo a informação no resumo, nas acções e na apresentação. A formação organiza as quatro áreas em duas colunas, sem cartões de cursos. Secções repetidas foram consolidadas, títulos compactados e formação/serviços recebem leitura linear. Mantido o conteúdo técnico das sete áreas.

A inspecção dos recortes detectou a falta de um espaço entre as duas frases do título dos serviços quando a quebra era ocultada no mobile. O separador passou a ser explícito, com asserção do texto renderizado. Os recortes das secções são extraídos de uma captura real completa, evitando que o cabeçalho persistente tape o título durante o enquadramento. Os estados de foco são accionados por teclado.

Foco visível, skip link, regiões nomeadas por títulos, sequência de headings, lista ordenada de metodologia, lista de definições na formação, semântica nativa do diálogo e respeito por prefers-reduced-motion. Links de interface têm áreas de interacção mais cómodas. As verificações automáticas e de teclado não equivalem a conformidade integral com WCAG nem a ensaio com leitor de ecrã.

## 5. Preservação técnica e dados

Next.js, React, Payload, PostgreSQL, Tailwind, TypeScript strict, metadados e indexação desactivada foram preservados. Sem alterações ao package.json, lockfile, esquema, migrações, autenticação, regras de acesso ou painel administrativo.

Título, resumo e introdução mantêm a leitura do CMS com `overrideAccess:false`. A revisão em execução detectou que o conteúdo completo podia permanecer oculto atrás do fallback de Suspense. A página passou a aguardar a consulta no servidor e a entregar o conteúdo completo, com teste adicional sem JavaScript. É uma correcção da entrega pública, sem alterar o modelo editorial ou a arquitectura. Os testes existentes de acesso e CMS usam exclusivamente dados sintéticos temporários, com limpeza aguardada no final, sem substituir conteúdo institucional pré-existente. O estado das migrações é verificado sem executar novas migrações.

## 6. Resultados e comparação

### Verificações executadas

| Verificação | Resultado real |
| --- | --- |
| TypeScript strict (`pnpm check`) | Aprovado, código 0 |
| ESLint (`pnpm lint`) | Aprovado, zero avisos, código 0 |
| Build de produção e sanitização standalone | Aprovado, código 0; recursos públicos verificados sem os segredos da aplicação |
| Estado das migrações | `20261202_165211_foundation` aplicada; nenhuma migração nova executada |
| Local API, permissões e ficheiros HTTP | 12 verificações aprovadas |
| E2E integral | 19/19 aprovados; sem falhas, saltos ou casos intermitentes |
| Revalidação pública e visual após ajuste tipográfico | 18/18 aprovados; sem falhas, saltos ou casos intermitentes |
| Integração editorial | Autenticação, edição temporária do resumo da home, releitura pública, restauro e limpeza aprovados na execução integral |
| Axe automatizado | Zero violações detectadas nos cinco cenários executados |
| Teclado e navegação | Skip link, menu, Escape, retorno de foco, âncoras e destinos reais aprovados |
| Reflow e ampliação | Sem overflow a 320px e com texto a 200%; preferência de movimento reduzido verificada |
| Browser, imagens e recursos | Zero erros e recursos quebrados detectados nos cenários auditados |
| Dados sintéticos | Contagens de users/pages/media iguais antes e depois dos ensaios, com limpeza das fixtures aguardada |
| Fontes oficiais | 15 hashes preservados |

A execução integral inclui o ensaio de autenticação e edição administrativa. Depois da correcção do separador do título, foram repetidos os 18 casos públicos/visuais afectados; o código do CMS, autenticação, permissões e migrações permaneceu inalterado. Os resultados completos estão em `verificacoes/playwright-completo.json` e a revalidação em `verificacoes/playwright.json`. Os JSON detalhados de execução e o relatório HTML permanecem na pasta local. O ZIP inclui o resumo sanitizado, medições e capturas públicas; logs privados e imagens administrativas ficam excluídos.

O Next.js emitiu o marcador «Compiled with warnings», sem detalhes adicionais no log. O mesmo marcador genérico consta da auditoria anterior; ambos os builds terminaram com sucesso. Não se declara um build sem avisos. As execuções encadeadas tiveram interrupções locais com código 143 depois dos testes; capturas e medições foram concluídas em comandos independentes.

### Composição e extensão da página

| Largura | Altura anterior | Altura final capturada | Variação |
| --- | --- | --- | --- |
| 1920 px | 5137 px | 4965 px | -3.3% |
| 1440 px | 4921 px | 4844 px | -1.6% |
| 1280 px | 4740 px | 4772 px | +0.7% |
| 1024 px | 4542 px | 4955 px | +9.1% |
| 768 px | 4752 px | 5386 px | +13.3% |
| 390 px | 6758 px | 6289 px | -6.9% |
| 360 px | 7103 px | 6610 px | -6.9% |

As alturas são pixels CSS na captura completa, com fontes e imagem do rodapé carregadas. A listagem agora expõe as sete descrições de serviços. Em 1024/768px, essa informação visível e a leitura vertical da metodologia aumentam a altura; em mobile, a consolidação das mensagens repetidas e a matriz de formação reduzem a extensão. A altura total, isoladamente, não mede qualidade artística.

| Largura | Fim anterior do hero | Fim final do hero |
| --- | --- | --- |
| 1440 px | 912 px | 824 px |
| 390 px | 1278 px | 600 px |

A posição do fim do hero é medida a partir do topo do documento, incluindo o cabeçalho. O painel lateral anterior desapareceu da composição mobile. As duas acções permanecem no primeiro ecrã e a apresentação institucional começa mais cedo.

Comparação directa: [antes desktop](antes/primeiro-ecra-1440.png), [depois desktop](capturas/primeiro-ecra-1440.png), [antes mobile](antes/primeiro-ecra-390.png) e [depois mobile](capturas/primeiro-ecra-390.png). As páginas completas correspondentes estão nas mesmas pastas com o prefixo `inicio-`.

### Medições locais de desempenho

Cinco contextos novos por largura e versão, Chrome headless, build de produção local em loopback, sem throttling de rede ou CPU. Valores abaixo são medianas; os dez resultados brutos de cada versão estão em `verificacoes/performance-antes.json` e `performance-depois.json`.

| Largura | LCP observado, antes → depois | TTFB, antes → depois | Recursos secundários transferidos | Soma de deslocações observadas |
| --- | --- | --- | --- | --- |
| 1440 px | 1572 → 2280 ms | 308 → 447 ms | 291.0 → 282.2 KiB | 0.291 → 0.000 |
| 390 px | 1376 → 1432 ms | 281 → 290 ms | 304.2 → 303.9 KiB | 0.297 → 0.000 |

O LCP é observado até um segundo após network idle e carregamento das fontes. A transferência inclui entradas Resource Timing de recursos secundários e exclui o documento HTML. `layoutShiftSum` soma eventos sem input recente durante a janela observada; não aplica o algoritmo de janelas de sessão do CLS. Estes valores não são uma medição de CLS ou INP de campo, nem uma pontuação Lighthouse. A carga variável do computador limita a comparação dos tempos; não se declara cumprimento de metas de produção. A mediana LCP desktop da amostra final é superior à linha de base. O aumento fica registado como observação de desempenho, com causa não isolada neste ambiente; não se declara uma melhoria global de velocidade.

### Auditoria visual

Capturas reais produzidas em 1920, 1440, 1280, 1024, 768, 390 e 360px: página completa e primeiro ecrã. Acrescentadas secções individuais, rodapé, menu aberto, foco por teclado, hover e navegação activa. Os primeiros ecrãs foram inspeccionados na resolução original; a revisão de composição completa foi complementada por recortes legíveis de todas as secções em desktop e mobile. Não se detectaram sobreposições ou recursos visuais quebrados nas condições revistas. A comparação não atribui uma pontuação artística; o aceite pertence ao responsável e à empresa.

## 7. Ficheiros da intervenção

- `src/app/(public)/page.tsx` e `styles.css`: composição, sistema tipográfico, grelha e responsividade.
- `src/components/home/hero.tsx` e `sections.tsx`: hero e secções públicas.
- `src/components/site-header.tsx`, `site-footer.tsx` e `ui.tsx`: navegação, rodapé e identificação semântica dos títulos.
- `playwright.config.ts`, `tests/e2e/public.spec.ts`, `visual.spec.ts` e `admin.spec.ts`: critérios da nova composição, responsividade, acessibilidade e destino das evidências.
- `scripts/audit-performance.mjs` e `audit-frontend.mjs`: medições reproduzíveis e capturas adicionais.
- `AGENTS.md`, `README.md` e cinco documentos em `docs/`: autorização, regras visuais, preservação de âmbito e operação.
- `auditoria/2026-12-02-direccao-artistica/`: relatório, capturas e resultados.

A lista não implica alterações a ficheiros de dados/runtime gerados pelos comandos, como `.next` ou tsbuildinfo. O directório fornecido não contém metadados Git operacionais; não foi inicializado um repositório nem efectuado qualquer commit.

## 8. Limitações e decisões remanescentes

A aprovação artística definitiva continua pendente. Contactos, dados legais, oferta activa, políticas, responsáveis, alojamento, HTTPS, backups/restauro operacionais e autorização de publicação continuam dependentes de validação institucional. Não se declaram fases do roadmap encerradas.

A fotografia institucional não foi disponibilizada; a composição funciona sem a inventar. Apenas título, resumo e introdução estão ligados ao modelo editorial existente; as outras secções continuam versionadas em código, sem expandir o CMS nesta intervenção. A preparação para catálogo, calendário, edições e inscrições consiste em componentes e pontos de navegação futuros, sem módulos falsamente operacionais.

Chrome headless local e larguras emuladas não substituem dispositivos físicos, Safari, Firefox, leitores de ecrã ou investigação com utilizadores. As medições são laboratoriais, sem Lighthouse ou percentis de Core Web Vitals de campo. Não existe INP de campo nesta entrega. As condições de carga do computador introduzem variabilidade nos tempos. O Next.js registou filesystem lento (benchmark de aproximadamente 11s) e as tentativas de revisão com Turbopack atingiram o timeout. A revisão de desenvolvimento utilizou Webpack, já usado pelo build de produção, sem alterar dependências ou configuração global.

## 9. Evidências e execução local

- `antes/`: página completa e primeiro ecrã em 1440 e 390px, obtidos do build anterior.
- `capturas/`: versão final nas sete larguras, primeiros ecrãs, menu, secções e estados representativos.
- `verificacoes/`: logs locais, resultados Playwright/axe, integridade de fontes e medições antes/depois.

Na pasta do projecto, com Node 24.22.3 e pnpm 10.14.0 activos (configuração específica desta máquina no README):

```bash
pnpm db:start
pnpm dev --webpack
```

Website: [localhost:3000](http://localhost:3000). Administração: [localhost:3000/admin](http://localhost:3000/admin). Para usar o build de produção: `pnpm build` e `pnpm start`. Não é necessário reinstalar dependências ou recriar o cluster existente. Para parar, Ctrl+C e `pnpm db:stop`.
