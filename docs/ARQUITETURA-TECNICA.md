# GES-SAÚDE | Arquitectura técnica

Actualização vigente de 07/12/2026: infraestrutura local de inscrições V7 autorizada no Documento mestre, secção 19. Recolha pública e envios reais desactivados; testes activos exclusivamente sintéticos e isolados.

Versão: 0.7 | Data: 06/12/2026 | Estado: stack seleccionada na secção 16; alternativas preservadas como histórico; fornecedores e custos pendentes.

Actualização anterior de 06/12/2026: contactos e relacionamento V6 no Documento mestre, secção 18. Recolha pública e envios reais desactivados; sem lançamento comercial.

Actualização anterior de 05/12/2026: Academia e gestão de formações autorizadas no Documento mestre, secção 17. Preservar V4; seis referências históricas apenas em rascunho privado; recolha pública de inscrições desactivada.

Actualização de 04/12/2026 (histórico preservado): área de serviços e adenda legal/Política da Qualidade autorizadas no Documento mestre, secção 16. A aprovação V2/V3 é comunicada no pedido. Os registos anteriores permanecem históricos; a fonte nova prevalece apenas nos campos expressamente abrangidos. Sem autorização comercial definitiva.

Base institucional: briefing v1.0, sobretudo secções 11-12, 14 e 16-17, pp. 6-8. Classificações e decisões: [Documento mestre](DOCUMENTO-MESTRE.md). Comportamentos de produto: [Especificação funcional](ESPECIFICACAO-FUNCIONAL.md). Este documento não instala, inicializa nem configura componentes.

## 1. Problema técnico e critérios de decisão

**B:** gerir páginas, cursos, notícias, eventos, imagens e documentos; permitir catálogo pesquisável e filtrável, calendário, inscrições e propostas; integrar canais oficiais; assegurar SEO, análise de tráfego, acessibilidade, desempenho, HTTPS, backups, controlo de acessos e manutenção.

Não existe requisito expresso de LMS, autenticação pública, transacções financeiras ou operação clínica no lançamento. A arquitectura deve corresponder ao website institucional/comercial e ao trabalho editorial real. Ter elevado nível profissional não obriga a microserviços ou a uma aplicação distribuída.

**Informação ainda necessária:** orçamento de construção e operação, capacidade da equipa, frequência e simultaneidade de edição, tamanho do catálogo, volume de pedidos, disponibilidade pretendida, prazo de recuperação, localização de dados, domínio/e-mail existentes e integrações futuras efectivamente aprovadas (V13/V14, D04-D08).

**P de avaliação:** comparar autonomia editorial, facilidade de manutenção, segurança, desempenho em telemóvel, desenho visual próprio, custo total, portabilidade, suporte local/disponível e evolução. Ponderações e limiares ainda não aprovados; não usar uma pontuação artificial para apresentar vencedor como decidido.

## 2. Alternativas coerentes de solução

As comparações de esforço/custo abaixo são avaliações técnicas relativas para este âmbito, não cotações ou garantias. Dependem da equipa, desenho editorial, licenças e alojamento escolhidos.

| Abordagem | Composição candidata | Adequação | Encargos e limitações | Evolução |
| --- | --- | --- | --- | --- |
| A. CMS integrado | WordPress, PHP, MySQL/MariaDB, tema próprio e tipos de conteúdo para cursos/edições | Forte candidato para autonomia editorial com operação concentrada | Curadoria de extensões, actualizações e testes de compatibilidade; evitar construtores pesados e acumulação de plugins | Permite alargar conteúdos e integrações; processos complexos podem exigir desenvolvimento específico |
| B. Frontend editorial e CMS separado | Astro, CMS headless como Directus, base relacional compatível e serviço servidor para formulários | Candidato quando controlo do frontend e desempenho justificam componentes separados | Frontend, CMS, API, publicação e notificações exigem manutenção coordenada; avaliar licença e experiência editorial | Bom desacoplamento e reutilização de conteúdo; maior custo operacional e integração de pré-visualização |
| C. Aplicação modular integrada | Laravel, vistas Blade, PostgreSQL ou MySQL/MariaDB e CMS/painel editorial escolhido ou construído | Candidato se a validação revelar operação administrativa específica além de edição comum | Framework não entrega por si o CMS requerido; edição, media, revisão, permissões e operação têm custo de implementação | Controlo sobre regras e fluxos; exige equipa para manter aplicação e painel |

**Base factual das candidatas:** WordPress tem requisitos PHP e MySQL/MariaDB e papéis com capacidades configuráveis; isso permite avaliar um CMS integrado, mas não comprova que os papéis padrão satisfaçam os dados de inscrições. [Requisitos oficiais](https://wordpress.org/about/requirements/) e [papéis e capacidades](https://wordpress.org/documentation/article/roles-and-capabilities/).

Astro pré-renderiza por defeito e permite rotas renderizadas no servidor mediante adaptador. É uma opção para conteúdo editorial; não substitui CMS nem operação de formulários. A escolha de renderização deve considerar actualizações e estados de inscrição. [Documentação oficial de renderização Astro](https://docs.astro.build/en/guides/on-demand-rendering/).

Directus é apenas exemplo de CMS separado a avaliar. Autoalojamento implica operar infraestrutura e actualizações, para além de verificar condições comerciais e de licença vigentes; não presumir gratuidade para esta empresa nem contratar nesta fase. [Autoalojamento Directus](https://directus.com/docs/self-hosting/overview).

Laravel oferece mecanismos de autenticação e suporte a bases relacionais, mas a experiência editorial precisa de solução própria ou componente adicional validado. Não escolher pacotes administrativos por hábito. [Autenticação Laravel](https://laravel.com/php/docs/13.x/authentication) e [bases de dados Laravel](https://laravel.com/php/docs/13.x/database).

**Variante a considerar apenas com motivo comprovado:** Next.js pode integrar frontend React e funções de servidor, acompanhado de CMS. Acrescenta valor se a equipa e a interactividade futura justificarem React; os requisitos actuais não o tornam obrigatório. Exportação estática tem limitações e não fornece, por si, processamento dinâmico de inscrições. [Opções oficiais de alojamento](https://nextjs.org/docs/app/getting-started/deploying) e [limitações da exportação estática](https://nextjs.org/docs/app/guides/static-exports).

**P de encaminhamento:** levar A e B à decisão caso o âmbito se mantenha editorial/comercial; manter C se V13 demonstrar fluxos próprios importantes. Não rejeitar A por preconceito visual: o resultado depende do desenho e implementação. Não escolher B ou C apenas por parecerem mais sofisticadas. Não existe recomendação de stack definitiva.

## 3. Frontend, backend e publicação de conteúdos

**P transversal:** HTML legível e indexável, navegação progressiva, responsividade e JavaScript limitado à interacção necessária. Design e componentes próprios, derivados da marca aprovada. Separar estrutura editorial de conteúdo para preservar qualidade sem impedir actualização.

Na abordagem A, a renderização e a gestão editorial vivem na mesma aplicação, com cache pública e invalidação quando o conteúdo muda. Formulários dependem de componente seguro e mantido ou implementação específica. Na B, conteúdo público pode ser pré-renderizado, mas rascunhos, dados privados e submissões não podem ser incluídos no build público. Na C, vistas servidor e backend partilham o domínio, com módulos claros para conteúdos, formação, contactos e administração.

Na B, decidir publicação automática por evento do CMS ou renderização no servidor; garantir que uma edição encerrada deixa de aceitar inscrições mesmo que uma página em cache ainda a apresente como aberta. Definir tempo máximo de propagação, tratamento de falhas de publicação e procedimento de correcção. Pré-visualizações devem exigir acesso autorizado.

**P:** preferir uma unidade operacional simples enquanto o volume o permitir. Filas, cache dedicada ou pesquisa externa só entram quando a operação ou medições justificarem. Não adoptar microserviços, Kubernetes ou múltiplas APIs independentes sem problema concreto.

## 4. Base de dados e integridade

**P:** base relacional como opção natural para cursos/edições, relações editoriais e pedidos, sujeita à stack escolhida. A usa MySQL/MariaDB; B deve usar um motor suportado pelo CMS seleccionado; C pode avaliar PostgreSQL ou MySQL/MariaDB. Não há motor aprovado nem esquema criado.

Modelo conceptual candidato: conteúdo institucional, serviços, cursos, edições, eventos, artigos, media, autorizações, indicadores com fonte/período e pedidos. Dados públicos e pessoais devem ter fronteira de acesso explícita; o armazenamento técnico pode ser partilhado, mas nunca permissões públicas. A submissão não deve tornar um visitante utilizador público do CMS.

Regras propostas: identificadores estáveis, relações curso/edição, validação de estados e datas, valores monetários com precisão adequada e moeda explicitada, transacção na recepção de pedidos e rastreio de falha de notificação. Não usar e-mail como identificador único de todas as inscrições. Não guardar alegações de impacto sem período, fonte e aprovação.

**D06/D07:** decidir se há persistência de pedidos ou envio directo por e-mail. O briefing exige encaminhamento, não especifica base de dados de contactos. Persistência restrita é recomendada para recuperação e seguimento, mas aumenta obrigações de acesso, retenção e eliminação. Só e-mail reduz componentes, mas depende da caixa postal como registo e exige contingência contra falhas e organização operacional demonstrável.

## 5. CMS, autenticação e permissões

**B06/B10:** edição autónoma e acessos controlados. **P:** autenticação apenas administrativa no lançamento proposto; sem conta de formando por defeito. Usar capacidades do CMS/framework ou identidade gerida compatível; não desenvolver criptografia ou autenticação de raiz.

Comparar contas locais mantidas no CMS com identidade gerida: a primeira concentra a operação, a segunda pode facilitar políticas de acesso, mas acrescenta dependência, custo e fornecedor de dados. Não requerer SSO sem equipa e necessidade definidas.

**P de controlo:** contas individuais, menor privilégio, MFA para administradores quando suportado, recuperação segura, limitação de tentativas, sessões revogáveis e desligamento de acesso quando alguém sai. Separar quem prepara conteúdo, quem aprova, quem mantém o sistema e quem lê pedidos; a Direcção deve aprovar o fluxo efectivo. Guardar registo de acções relevantes, sem copiar dados pessoais desnecessários para logs.

O CMS escolhido deverá demonstrar edição de cursos e calendário, media com texto alternativo, estado de publicação, metadados, permissões e exportação. Rascunho/revisão, histórico e autorização de publicação são propostas P a avaliar na prova editorial futura, depois de autorizada a implementação. Não seleccionar CMS apenas pela facilidade inicial de instalação.

## 6. Ficheiros, imagens e documentos

**B06/B12:** gerir media e usar conteúdos autorizados. **P:** separar biblioteca pública de ficheiros privados; URLs de documentos públicos nunca devem servir de protecção para informação reservada.

| Opção | Vantagem | Encargo a avaliar |
| --- | --- | --- |
| Disco do alojamento | Operação concentrada e menor número de fornecedores | Backup, capacidade, restauro e migração acompanham o servidor |
| Armazenamento de objectos | Distribuição e crescimento independentes da aplicação | Permissões, custos de armazenamento/tráfego, política de acesso e fornecedor adicional |
| Biblioteca de serviço gerido | Transformações e gestão de imagens integradas | Licença, limites, exportação e dependência contratual |

**P:** manter originais autorizados e derivados optimizados, dimensões adequadas, remoção de metadados sensíveis, texto alternativo, crédito quando aplicável e referência à autorização. Rever fotografias para evitar documentos de pacientes, ecrãs, crachás e dados clínicos identificáveis. Não permitir scripts, SVG activo ou ficheiros executáveis por upload sem sanitização adequada. Sem upload público proposto neste lançamento.

## 7. Formulários, e-mail e canais oficiais

**B05/B07/B13:** inscrições e propostas, contacto oficial, minimização e encaminhamento institucional. **P:** processamento no servidor, validação de campos, protecção CSRF quando aplicável ao modelo de sessão/origem, limites de frequência e anti-spam acessível. Validação no navegador melhora a experiência mas não substitui a validação servidor. Sanitização e codificação da saída são controlos distintos. [Orientação de validação OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html).

Alternativas: endpoint próprio ou do CMS; serviço gerido de formulários somente após revisão de dados, exportação, limites, disponibilidade e custo. Um serviço externo não é automaticamente necessário para um formulário simples.

**P de notificações:** comparar SMTP institucional com serviço transaccional. SMTP aproveita a estrutura de e-mail existente se tiver autenticação, limites e entrega adequados; serviço transaccional pode melhorar rastreio e repetição, com custo e fornecedor adicional. Testar entrega no destino e falhas; «envio aceite pelo servidor» não prova entrega final. Repetições devem evitar duplicar pedidos.

Usar remetente institucional autenticado e resposta para o endereço validado do visitante; não enviar em nome de um domínio do visitante. Recomendar SPF, DKIM e DMARC, com configuração apenas em fase autorizada e acesso institucional. Reduzir dados pessoais nas notificações se existir painel restrito. Aprovar remetente, destinatários, cópias e prazo de resposta; não expor listas de destinatários.

**D07:** a integração com WhatsApp Business pode começar por ligação de contacto oficial aprovada; API, chatbot, automações ou sincronização de conversas são extensões a justificar. Redes sociais podem usar ligações; embeds e mapas carregados de terceiros devem ser avaliados por desempenho e dados. Agendamento de diagnóstico não exige calendário externo por defeito.

## 8. Segurança e protecção de dados

O briefing requer HTTPS, backups, actualizações, anti-spam, controlo de acessos e confidencialidade. Os controlos detalhados abaixo são **P**, candidatos à aprovação D06/D09; não representam auditoria efectuada nem certificação de segurança.

- HTTPS em todas as páginas e administração; cookies de sessão seguros e políticas de cabeçalhos adequadas à solução.
- Autorização no servidor para leitura/alteração de conteúdo restrito e pedidos; APIs públicas devolvem só campos publicados.
- Consultas parametrizadas, codificação contextual de saída, sanitização editorial e gestão segura de uploads.
- Segredos fora do código, documentos e logs; credenciais individuais e entrega por canal seguro, sem as escrever neste repositório.
- Ambientes de desenvolvimento, homologação e produção isolados; testes com dados sintéticos identificados como tal, sem copiar dados reais desnecessariamente.
- Actualizações de sistema, framework, CMS e extensões com responsável, janela, backup e reversão; seleccionar componentes mantidos e compatíveis.
- Inventário de fornecedores e fluxos de dados, retenção/eliminação por finalidade e acesso auditável; não conservar IP, mensagens e consentimentos indefinidamente por conveniência.
- Procedimento de incidente: conter, preservar registos mínimos, avaliar impacto, recuperar e comunicar conforme política e orientação jurídica aprovadas.

**V12/D06:** confirmar enquadramento jurídico aplicável em Angola, eventuais formalidades, transferências de dados, subcontratantes, direitos, cookies e fundamentos antes de recolher dados ou contratar serviços. Este documento não emite parecer jurídico, não fixa prazos legais e não presume automaticamente aplicação de regras de outras jurisdições.

## 9. SEO e medição

**B09:** SEO técnico, análise de tráfego e Search Console. **R:** temas editoriais e palavras-chave do briefing. **P:** HTML indexável, títulos/descriptions próprios, hierarquia semântica, URLs estáveis, links internos, sitemap, canonical, redireccionamentos e respostas HTTP coerentes; dados estruturados apenas para informação real e aplicável. Não prometer posição ou prazo de indexação. [Guia oficial Google Search Central](https://developers.google.com/search/docs/fundamentals/seo-starter-guide).

Homologação deve ter controlo de acesso e exclusão de indexação apropriada; `robots.txt` não protege dados privados. No lançamento, verificar que as páginas públicas aprovadas são indexáveis e rascunhos/pedidos não o são. Contas e propriedade de Search Console devem pertencer à empresa, com acesso delegado.

Palavras-chave iniciais do briefing: consultoria em gestão hospitalar Angola; formação em gestão hospitalar; implementação ISO 9001 em clínicas; sistema de gestão da qualidade em saúde; auditoria em saúde; segurança do paciente Angola; cursos para profissionais de saúde; qualidade nos serviços de saúde; gestão de clínicas e hospitais. São hipóteses editoriais, não pesquisa de volume ou promessa de procura comprovada.

**D06:** comparar análise agregada com recolha reduzida e ferramenta de eventos mais detalhada. Avaliar cookies, retenção, localização, custos e acesso. O requisito de análise de tráfego não obriga a um fornecedor específico nem autoriza rastreio publicitário. Metas candidatas: visualização de serviço/curso, pedido efectivamente recebido e inscrição validada; não enviar nomes, e-mails, telefones, mensagens nem parâmetros sensíveis para analytics.

## 10. Desempenho e acessibilidade

**B08:** rapidez, contraste, legibilidade e uso em telemóveis. **P de execução:** imagens responsivas, dimensões reservadas, carregamento diferido fora da zona inicial, cache com invalidação, fontes optimizadas e JavaScript estritamente necessário. Avaliar com páginas e conteúdo reais aprovados, em condições de rede e equipamentos representativas; não presumir dados sobre conectividade angolana que não foram fornecidos.

**P/D09:** adoptar como metas LCP ≤ 2,5 s, INP ≤ 200 ms e CLS ≤ 0,1 no percentil 75 das visitas, quando houver amostra de campo suficiente. São referências de Core Web Vitals, não resultados medidos do projecto. Antes de publicar, usar ensaios laboratoriais repetíveis em páginas representativas; ausência de dados de campo não constitui falha nem prova de aprovação. [Definições e limiares oficiais](https://web.dev/articles/defining-core-web-vitals-thresholds).

**P/D09:** WCAG 2.2 nível AA como alvo de verificação, com revisão manual e ferramentas automáticas, sem declarar conformidade apenas por uma pontuação. O briefing pede acessibilidade mas não especifica versão ou nível. Regras visuais detalhadas: [Direcção visual](DIRECAO-VISUAL.md), com base na [recomendação W3C](https://www.w3.org/TR/WCAG22/).

## 11. Testes e evidências

Na fundação documental inicial verificaram-se documentos e preservação da fonte. A implementação local agora autorizada na secção 16 inclui testes de aplicação ligados aos critérios pertinentes, dados sintéticos e evidências na auditoria. Os critérios de aceitação integral mantêm-se pendentes.

| Área | Verificação proposta | Evidência necessária |
| --- | --- | --- |
| Funcional e dados | Pesquisa/filtros, datas, estados, obrigatórios, edição fechada, submissão, duplicação e falhas | Casos e resultados com dados controlados |
| Integração | CMS/publicação/cache, e-mail real de teste autorizado, notificações e recuperação | Comprovação de destino e falha/repetição |
| Acesso e segurança | Papéis, acesso directo a pedidos, sessões, spam, uploads administrativos e segredos | Registos sanitizados de acessos permitidos/negados e correcções |
| Conteúdo e jurídico | Contactos, preços, nomes, afirmações, autorizações, termos e versões | Aceite institucional de conteúdo e revisão jurídica |
| UI e acessibilidade | Teclado, foco, rótulos, leitor de ecrã em jornadas, zoom, ecrãs pequenos e estados de erro | Relatório manual e automatizado com limitações |
| SEO e desempenho | Indexação, metadados, links, sitemap, páginas reais e perfil móvel acordado | Relatórios com condições e medições reproduzíveis |
| Recuperação e entrega | Restauro isolado de dados/media/configuração, reversão e operação editorial pela equipa | Ensaio documentado e acta de formação/entrega |

Testes unitários serão úteis para regras reais como datas, elegibilidade, idempotência e permissões, quando aprovadas; não escrever testes que apenas repitam a implementação. E-mail, reenvio e restauro exigem ensaios de integração/operacionais. Aprovar matriz de navegadores e dispositivos com base nos públicos e meios disponíveis; não prometer compatibilidade universal.

## 12. Alojamento, backups e disponibilidade

| Modelo | Quando considerar | Obrigações e riscos |
| --- | --- | --- |
| Alojamento CMS gerido | Abordagem A com capacidade operacional interna reduzida | Confirmar backups restauráveis, staging, limites, suporte, extensões e exportação |
| Serviços geridos de frontend/CMS/base de dados | Abordagem B, se orçamento aceitar múltiplos serviços | Monitorizar publicação, API, custos, contratos, regiões e titularidade; frontend estático não elimina backend |
| VPS ou alojamento de aplicação | Abordagem C ou equipa capaz de operar A/B | Actualizações de sistema, runtime, BD, TLS, backups, filas e incidentes ficam atribuídos ao operador |

Região e fornecedor não escolhidos. Comparar acesso desde Angola, localização dos dados, suporte, moeda/meio de pagamento, renovação, disponibilidade contratual, exportação e custo de saída. Contas, domínio e acessos de recuperação devem ficar sob controlo institucional. Não definir domínio fictício nem criar contas nesta fase.

**B10:** cópias de segurança. **P/D08:** definir RPO (perda máxima de dados admissível) e RTO (tempo máximo de recuperação), periodicidade e retenção. Não há valores aprovados. A frequência deve acompanhar os pedidos e conteúdo, e não apenas a conveniência do fornecedor.

Backups propostos devem cobrir base de dados, media e configuração necessária, com protecção de segredos, cópia independente do servidor, acesso limitado e restauro isolado comprovado. Git não substitui backup de pedidos/media; backup existente não comprova restauro. Política de retenção deve abranger cópias e dados pessoais, com tratamento de eliminação após recuperação. Documentar quem restaura, quem autoriza e como verifica consistência sem reenviar notificações antigas.

## 13. Manutenção e operação

**B15, secção 17, p. 8:** rotina semanal de formulários/pedidos/cursos/notícias urgentes; mensal de calendário, cursos, eventos, artigos e tráfego; trimestral de serviços, portefólio, contactos, SEO e conversões; anual de posicionamento, resultados, políticas, segurança e plano editorial.

**P:** revisão de segurança adicional por risco ou alerta, sem esperar pela revisão anual; monitorização de disponibilidade, expiração de domínio/TLS, erros de submissão, entrega de e-mail e backups. Definir responsável técnico, editorial, formação/comercial, suporte, escalonamento, cobertura e tempo de resposta contratual. Não criar monitores ou automações nesta tarefa.

Documentação de entrega futura: arquitectura efectivamente escolhida, configuração sem segredos, inventário e licenças, responsáveis, publicação, backups/restauro, incidentes, renovação de contas, edição corrente e plano de saída/migração. Registrar alterações e revalidar critérios afectados após actualizações relevantes.

## 14. Custos operacionais e custo total

Não há orçamento, cotação ou volume fornecido. Não apresentar preços inventados nem plano gratuito como garantia. A tabela orienta pedidos de proposta e decisão D05; a comparação é qualitativa e sujeita a validação.

| Rubrica | A: CMS integrado | B: frontend + CMS separado | C: aplicação modular |
| --- | --- | --- | --- |
| Construção inicial | Tendencialmente menor a média, conforme tema e regras | Média a maior pela integração editorial/publicação | Maior se exigir CMS e operação próprios |
| Alojamento/runtime/BD | Possibilidade de pacote concentrado | Vários serviços ou autoalojamento mais exigente | Aplicação, BD e tarefas operacionais |
| Licenças | Extensões/tema/segurança a avaliar, mesmo com base sem custo | CMS, condições de uso e quotas a verificar | Painel/pacotes e suporte, se adoptados |
| Manutenção técnica | Compatibilidades, extensões, core e restauro | Frontend, CMS, publicação, APIs e contratos | Código específico, dependências e infraestrutura |
| Media/tráfego/e-mail | Variável com uso e fornecedor | Tráfego entre serviços e quotas podem acrescer | Variável com uso e infraestrutura |
| Formação/editorial | Obrigatória em todas; varia com ergonomia do CMS | Acrescentar operação de pré-visualização/publicação | Pode requerer formação específica |

**Modelo de comparação P:** custo anual = domínio e renovações + alojamento/runtime + BD + media/tráfego + e-mail profissional/transaccional + licenças + backups/monitorização + manutenção/suporte + operação editorial. Custo total a três anos = construção + migração/formação + custos anuais + evoluções aprovadas + reserva de contingência definida pela empresa. Não existe percentagem de contingência aprovada.

Para cotar, obter cenários de volume baixo/base/pico, número de editores e caixas, GB de media, pedidos/mês, região, suporte, retenção, recuperação e exportação. Separar custo fixo, variável, pagamento anual/mensal, moeda, impostos aplicáveis, câmbio e renovação; confirmar tudo com fornecedor e financeiro. Avaliar capacidade da empresa para pagar/renovar serviços e recuperar contas. Software sem licença paga continua a exigir operação.

## 15. Decisão e revisão futura

Antes de D04, fechar D01 e as regras de operação; recolher V14; comparar propostas com o mesmo âmbito e custo total; avaliar a experiência editorial e a portabilidade. Qualquer protótipo ou prova de conceito só poderá ocorrer numa fase posteriormente autorizada. Não é necessário construir uma aplicação para concluir este estudo documental.

Registar a decisão escolhida com alternativas rejeitadas e motivos, custos, suporte, riscos, responsáveis, versões compatíveis e evidência de aprovação. A documentação técnica externa consultada em 02/12/2026 apoia características das alternativas; não fornece dados institucionais nem substitui avaliação de versões, licenças e contratos na contratação.

## 16. Arquitectura seleccionada e operação local autorizada

**Decisão D04, 02/12/2026:** o responsável pelo desenvolvimento, através do prompt do utilizador, seleccionou Next.js App Router + React + TypeScript strict + Payload CMS integrado + adaptador oficial PostgreSQL + Tailwind + Playwright + ESLint, com pnpm. As alternativas anteriores ficam preservadas como histórico e deixam de estar em selecção para esta intervenção.

Justificação: uma única aplicação e fronteira operacional, CMS/autenticação/REST fornecidos pelo Payload, conteúdo servido por Server Components e cliente limitado à navegação/recuperação de erro. Sem Prisma, Auth.js, microserviços ou LMS. PostgreSQL é mantido sem substituição. Compatibilidade verificada antes da instalação: [Payload](https://payloadcms.com/docs/getting-started/installation), [Next.js](https://nextjs.org/docs/app/getting-started/installation) e peerDependencies dos pacotes exactos do registo npm.

Estrutura: src/app/(public), src/app/(payload), src/cms, src/domains, src/config, src/components; migrations em src/migrations; testes em tests/e2e e scripts/test-access.ts. Toda consulta pública Local API usa overrideAccess:false e selecção explícita. Bootstrap administrativo pela CLI; /api/users/first-register bloqueado. Instituição e utilizadores sem leitura anónima; media só público com autorização; rascunhos privados.

Operação: pnpm db:setup cria cluster PostgreSQL isolado em .local/postgres, porta 55439, ligado apenas a 127.0.0.1, com papel de aplicação sem superutilizador e segredos aleatórios em .env protegido. Não toca no PostgreSQL do sistema. push:false; alterações de schema por migrações explícitas. MEDIA_DIR aponta a storage/media, fora de public e com acesso mediado pelo CMS. Em produção deve apontar a volume persistente; backups devem incluir BD e media e ser restaurados em ensaio antes de lançamento.

ALLOW_INDEXING=false por omissão, robots/metadata/cabeçalho HTTP restringem indexação. Isto não é controlo de acesso: desenvolvimento liga apenas a loopback; eventual homologação externa requer restrição de rede/autenticação própria. GraphQL desactivado. Sem SMTP ou fornecedor externo configurado. Credenciais/segredos não fazem parte da entrega documental.

README.md concentra comandos operacionais e auditoria/ guarda evidências efectivamente obtidas. Configuração de produção requer DATABASE_URL, PAYLOAD_SECRET, URL HTTPS e volume persistente; domínio, alojamento, TLS, e-mail, backup operativo e suporte continuam dependentes de futura decisão/contratação.

Compatibilidade do lint: ESLint 10 com plugin oficial @next/eslint-plugin-next e typescript-eslint compatíveis, em vez da configuração agregada que ainda incluía peers limitados ao ESLint 9. A CLI transitiva @esbuild-kit/core-utils recebe esbuild 0.25.12 por override específico, devido ao [advisory GHSA-67mh-4wv8-2f99](https://github.com/advisories/GHSA-67mh-4wv8-2f99); não se usa o servidor esbuild. O lockfile fixa esta correcção; migrações e testes devem continuar a validar essa compatibilidade. Auditoria de produção após a correcção: zero vulnerabilidades reportadas na consulta desta intervenção, sem equivaler a garantia de ausência de falhas.

A revisão artística posterior (documento mestre, secção 14) fica limitada à composição pública, componentes, estilos e verificações. Não altera stack, versões, esquema/migrações, autenticação ou fronteiras de acesso. A auditoria própria conserva capturas e medições locais comparáveis; não substitui testes operacionais de produção, dados de campo ou aceite institucional.

Na página inicial revista, a consulta editorial é aguardada no Server Component antes de entregar a composição completa. A substituição de um fallback público de Suspense foi retirada após observação de conteúdo oculto e deslocações de layout; o conteúdo institucional permanece legível sem JavaScript. O controlo de acesso e a consulta do CMS mantêm-se inalterados.

## 17. Fonte institucional partilhada (03/12/2026)

Extensão local autorizada no documento mestre, secção 15. Reutiliza `pages` e as versões existentes, acrescentando o grupo `institutional`, condicionado no painel ao slug `sobre`. Não cria um CMS paralelo nem torna público o global `institution`, que conserva configuração/contactos privados. Migração aditiva `20261203_221600_institutional_content`, incluindo tabelas de valores, indicadores e fotografias e os respectivos históricos. `push:false` mantém-se.

`getInstitutionContent` lê a versão publicada com `overrideAccess:false`, selecciona campos e projecta apenas dados de apresentação; React cache partilha a leitura na mesma renderização. Não existe fallback a ficheiro privado para reexpor um rascunho ou conteúdo retirado. Proveniência é privada; indicadores não autorizados são filtrados; a referência ao laboratório exige comprovativo, autorização e aprovação administrativa, com referências privadas ocultas. Media futuro passa pelo controlo público de `media`, mesmo em pedidos de profundidade zero. Editores podem guardar rascunhos; publicação e campos de aprovação são administrativos. A omissão de `_status` não permite editar silenciosamente uma versão publicada como editor.

`scripts/integrate-institutional.ts` cria exclusivamente a fonte inexistente, conserva páginas e global anteriores, regista origem/âmbito e recusa uma página `sobre` de outra proveniência. Repetição com a mesma chave não escreve documentos ou versões. A execução de manutenção usa contexto interno explícito, nunca uma conta fictícia ou credenciais no código. Cópia privada anterior e ensaio de restauro/migração são mantidos fora dos artefactos públicos; a migração de reversão remove os novos campos e só deve ser usada numa cópia descartável ou com autorização/plano de recuperação.

Referências técnicas consultadas: [migrações Payload](https://payloadcms.com/docs/database/migrations), [acesso a campos](https://payloadcms.com/docs/access-control/fields) e [rascunhos](https://payloadcms.com/docs/versions/drafts). Não houve alteração de versões ou instalação de dependências.


## 18. Colecção de serviços e campos legais (04/12/2026)

Autoridade no documento mestre, secção 16. `services` reúne nome, slug único estável, resumo, âmbito, descrição, necessidades, intervenções, benefícios, método, blocos editoriais, relações, media autorizado, ordem, composição e SEO. Versões e rascunhos nativos; publicação/aprovação por administrador e fonte/evidência obrigatórias. Leitura anónima exige published + approved; hooks removem relações não públicas e media sem autorização nas profundidades 0/1/2. Proveniência e notas são privadas. Consultas de apresentação usam overrideAccess:false e projecção explícita. Os campos NIF/matrícula e chave privada da adenda foram adicionados a pages.institutional e ao histórico. Migração 20261204_213432_services_and_legal é aditiva em up; down é destrutivo e não foi executado na base de trabalho. A integração recusa conflitos editoriais e conserva as chaves anteriores; repetir serviços:integrate preserva alterações e versões existentes. Referências primárias: https://payloadcms.com/docs/database/migrations, https://payloadcms.com/docs/versions/drafts e https://payloadcms.com/docs/access-control/overview. Sem alterações de dependências.


## 19. Extensão da Academia (05/12/2026)

Colecções Payload `courses` e `course-editions`, com versões/rascunhos, separação editorial/operacional e migração aditiva. Relação edição→curso, consultas públicas com controlo de acesso, projecção explícita, paginação e filtros no servidor. Acesso às edições depende também da publicação/aprovação/visibilidade do curso. Sem dependências adicionais ou reconstrução. Páginas dinâmicas avaliam estados temporais a cada pedido. Backup e restauro isolado antes de alterar a base de trabalho; testes de escrita exclusivamente na cópia. Operação, integridade e desenho futuro das inscrições em [Academia — operação](ACADEMIA-OPERACAO.md). Resultados efectivos na auditoria de 05/12; não existe recolha pública ou LMS.


## 20. Infraestrutura V6 (06/12/2026)

Global `institution` privado e versionado com projecção pública explícita da versão aprovada/publicada. `commercial-intake` privado regula quatro finalidades; `commercial-requests` e `notification-outbox` privadas. Recepção numa transacção PostgreSQL com limites persistentes e advisory lock, HMAC de deduplicação/idempotência, validação e origem exacta. Outbox sem cópia de dados pessoais e sem adaptador real. Nenhuma dependência ou serviço adicional. Operação, limites e condições de futura activação em RELACIONAMENTO-OPERACAO.md. Fonte de autoridade e limites: Documento mestre, secção 18.

Auditoria mínima de eliminação V6: tabela técnica privada `commercial_deletion_audit`, na mesma transacção da eliminação, guarda autor/data e HMACs de referência, fundamento e política, sem cópia dos dados recebidos. Sem endpoint público; retenção desta categoria deve integrar a política futura. Migração aditiva específica de 06/12/2026, independente da tabela de pedidos.

## 21. Infraestrutura V7 (07/12/2026)

Origem U V7 e B05/B10/B13; âmbito no Documento mestre, secção 19. `registrations` privada, relações estáveis, `canManageRegistrations` e `enrollment-intake` independentes da V6. Sem nova dependência ou entidade permanente de pessoa. Transacções Payload partilham `req`; PostgreSQL serializa por edição com advisory lock e bloqueio de linha, recontagem de confirmações, contador V7 protegido e restrição de capacidade. Contagem legada V5 preservada separadamente. Chave idempotente única e HMACs de contacto; possíveis duplicados exigem revisão, sem fundir pessoas. Estados/notas/histórico vêm do servidor e usam leitura actual após bloqueio.

Outbox V6 estendida por inscrição/evento/audiência, persistida na mesma transacção e sem contactos copiados. Apenas adaptadores sintéticos na base isolada V7. Sessão anónima assinada HttpOnly/SameSite e origem exacta; JSON até 8 KiB, validação/honeypot e limites persistentes independentes da V6. Não se confia em cabeçalhos de IP/proxy. Limites técnicos e condicionantes de produção descritos no manual da Academia. Eliminação administrativa fundamentada de estados terminais, sem automatismo e com auditoria mínima HMAC; política futura deve abranger backups. Fontes primárias consultadas: [transacções Payload](https://payloadcms.com/docs/database/transactions), [bloqueios PostgreSQL 16](https://www.postgresql.org/docs/16/explicit-locking.html), além do código instalado; verificação da implementação nas evidências V7.
