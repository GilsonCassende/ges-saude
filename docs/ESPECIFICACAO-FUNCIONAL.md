# GES-SAÚDE | Especificação funcional

Actualização vigente de 07/12/2026: infraestrutura local de inscrições V7 autorizada no Documento mestre, secção 19. Recolha pública e envios reais desactivados; testes activos exclusivamente sintéticos e isolados.

Versão: 0.7 | Data: 06/12/2026 | Estado: recorte técnico local autorizado na secção 11; âmbito de lançamento integral pendente.

Actualização anterior de 06/12/2026: contactos e relacionamento V6 no Documento mestre, secção 18. Recolha pública e envios reais desactivados; sem lançamento comercial.

Actualização anterior de 05/12/2026: Academia e gestão de formações autorizadas no Documento mestre, secção 17. Preservar V4; seis referências históricas apenas em rascunho privado; recolha pública de inscrições desactivada.

Actualização de 04/12/2026 (histórico preservado): área de serviços e adenda legal/Política da Qualidade autorizadas no Documento mestre, secção 16. A aprovação V2/V3 é comunicada no pedido. Os registos anteriores permanecem históricos; a fonte nova prevalece apenas nos campos expressamente abrangidos. Sem autorização comercial definitiva.

Convenções F/V/B/R/P/D/U, requisitos B01-B16, pendências V01-V14 e decisões D01-D10: [Documento mestre](DOCUMENTO-MESTRE.md). Fonte: briefing v1.0, pp. 2-8. O recorte técnico autorizado consta da secção 11. As restantes páginas e comportamentos propostos não estão automaticamente autorizados nesta intervenção.

## 1. Limites e arquitectura da informação

O briefing exige páginas próprias de serviços e cursos, catálogo, CMS, calendário e formulários. O mapa da secção 8 é expressamente **recomendado**, não um mapa aprovado. Abaixo operacionaliza-se esse mapa; endereços são propostas P, sujeitos a revisão na fase 2. Não publicar páginas vazias nem provas de credibilidade não validadas.

| Página/área | Conteúdo e objectivo | Origem | Condição de publicação |
| --- | --- | --- | --- |
| Início `/` | Apresentação, serviços, cursos próximos, contacto; impacto, testemunhos e parceiros quando autorizados | R, secções 8-9; pp. 5-6 | Textos aprovados; retirar blocos sem evidência, mediante decisão editorial |
| Sobre nós `/sobre` | História, missão, visão, valores, liderança, equipa e compromisso | R, secções 8, 10; pp. 5-6 | V01/V02/V10/V11 |
| Serviços `/servicos` | Visão das áreas e acesso às páginas individuais | R/B01, pp. 3, 5 | Confirmar serviços activos |
| Serviço `/servicos/{servico}` | Descrição, benefícios, etapas, adequação e pedido de proposta | B01, secção 4; p. 3 | Conteúdo técnico/comercial aprovado |
| Formação `/formacao` | Catálogo pesquisável, filtros, inscrições abertas, edições anteriores, formação à medida e perguntas frequentes | B02-B04 e R, pp. 4-6 | V05; FAQ é recomendação do mapa |
| Curso `/formacao/{curso}` e edição associada | Ficha completa, edições e inscrição | B02/B04, p. 4; URLs e separação em entidades são P | Não tornar visível uma edição sem ficha aprovada |
| Calendário `/calendario` ou integrado em Formação/Eventos | Datas de formação e eventos editáveis | B03, p. 6; disposição P | Fonte de datas consistente e responsável definido |
| GIIS 360° `/giis-360` | Conceito, pilares, dimensões e pedido de diagnóstico | R, secções 6, 8; pp. 4-5 | V08/D01; página condicionada, não oferta activa presumida |
| Projectos e Impacto `/projectos-impacto` | Casos, indicadores contextualizados, testemunhos e parcerias | B12 quanto à veracidade; mapa R, p. 5 | V06/V07/V09/V11; sem relações inferidas |
| Eventos e Notícias `/eventos`, `/noticias` | Agenda, notícias, artigos e cobertura; páginas de detalhe | R, pp. 5-7; gestão B06, p. 6 | Separação das duas áreas é P; datas e conteúdos aprovados |
| Contactos `/contactos` | Morada, mapa, horário, telefone, WhatsApp, e-mail, redes e formulário | R/B07, pp. 2, 5-7 | V04; tipo de formulário de contacto geral por decidir |
| Privacidade, termos e condições de participação | Identificação legal, tratamento de dados e regras de inscrição | Enumerados na arquitectura recomendada, p. 5 | V01/V12; revisão jurídica e versões aprovadas |
| Cookies | Informação e preferências adequadas às tecnologias efectivas | Condicional expresso, p. 5 | Apenas após inventário de tecnologias e D06 |
| Pesquisa sem resultados, confirmação, erro e página não encontrada | Estados de uso e recuperação | P | Conteúdo funcional claro e acessível |

**P de navegação:** entradas principais Início, Sobre, Serviços, Formação, Projectos e Impacto, Eventos/Notícias e Contactos; GIIS só após validação. Acções prioritárias: consultar cursos, solicitar proposta e falar com a empresa. Rodapé com dados legais e canais oficiais. A organização final depende de testes de compreensão e do volume de conteúdo. Não acrescentar megamenu ou pesquisa global sem necessidade demonstrada.

## 2. Serviços e método

**B01, p. 3:** prever páginas para as sete áreas descritas: Consultoria em Gestão e Administração em Saúde; Sistemas de Gestão da Qualidade; Auditoria e avaliação; Qualidade assistencial e segurança do paciente; Formação e capacitação; Processos, protocolos e indicadores; Eventos técnicos e científicos. A navegação pode remeter Formação e Eventos para as suas áreas, mas não omitir o serviço sem decisão registada.

**B:** cada página deve explicar serviço, benefícios e etapas e permitir solicitar proposta. Não prometer resultados, prazos, certificações ou garantias não documentadas. ISO 9001 surge como referência de SGQ; ISO 19011 pode ser referida como orientação de auditoria. Não inferir acreditação da Ges-Saúde ou publicar versão normativa sem validação técnica.

**Orientação expressa de conteúdo, secção 6, p. 4:** diagnosticar, planear, capacitar, implementar, monitorizar e melhorar. A adaptação do método por serviço requer revisão técnica. GIIS permanece condicionado a V08, sem transformar as quatro dimensões reportadas em produtos já disponíveis.

## 3. Catálogo de formação

### 3.1 Programas reportados, sem confirmação de oferta actual

**V05, secção 5, p. 4:**

- Gestão Hospitalar, Qualidade e Segurança do Paciente, referido como recorrente, com edições presenciais e online.
- Segurança do Paciente, Auditoria Clínica e Auditoria Médica.
- Sistema de Gestão da Qualidade e Auditoria em Saúde.
- Logística Hospitalar.
- Gestão de Serviços Hospitalares e Equipamentos Médicos, com 30 horas anteriormente referidas.
- NANDA-I para Enfermagem.
- Outras acções em gestão em saúde, supervisão de equipamentos médicos, qualidade e desenvolvimento organizacional, sem títulos fechados.

Esta lista não é um catálogo pronto para publicação. Confirmar nomes, estado, edição, direitos de utilização, disponibilidade, formadores e descrição da certificação. Não aplicar a duração de 30 horas a outros cursos. Uma edição online não implica alojamento das aulas no website.

### 3.2 Informação por curso/edição

**B04, p. 4:** objectivo geral, competências, destinatários, pré-requisitos, conteúdo programático, carga horária, metodologia, modalidade, local, calendário, formadores, investimento, taxa de inscrição, condições de pagamento, política de cancelamento, entidade formadora responsável, certificação/declaração e parceiros descritos rigorosamente, botão de inscrição e contacto de esclarecimento.

**P de modelação:** separar Curso, com conteúdo pedagógico estável, de Edição, com calendário, vagas se aplicável, modalidade, local, formadores e condições comerciais. Não criar esquema ou base de dados nesta fase. Prever ainda áreas temáticas e estados de inscrição, ligados à mesma fonte de informação usada na ficha, catálogo e calendário.

**B02/B03:** pesquisa e filtros por área, modalidade e estado de inscrição. **P:** pesquisa textual por título/tema; combinação de filtros, limpeza fácil, total de resultados e estado sem resultados com alternativa de contacto. Não adicionar uma ferramenta de pesquisa dedicada sem avaliar o volume real.

**P de estados editoriais:** rascunho → em revisão → publicado → arquivado. **P de estados de edição:** programada, inscrições abertas, inscrições encerradas, realizada ou cancelada. Distinguir «edição anterior» de «inscrições encerradas»; um curso encerrado pode ainda não ter ocorrido. Aprovar nomes e transições em D07.

**P de integridade:** uma edição só aceita pedidos quando o estado e as datas aprovadas o permitem, com validação também no servidor. A eventual lotação e lista de espera são decisões pendentes; não inferir número de vagas nem aprovação automática. Calendários usam hora/localidade explícitas; sugerido fuso Africa/Luanda para actividades locais, a confirmar para formações online.

## 4. Jornadas dos utilizadores

| Jornada | Sequência prevista | Resultado e limites | Origem |
| --- | --- | --- | --- |
| Gestor pede consultoria | Serviço → conteúdo técnico → proposta/diagnóstico → formulário → recepção institucional → seguimento humano | Pedido recebido para análise; sem orçamento ou agenda automaticamente confirmados | Objectivo B01/B05; sequência P |
| Profissional procura curso | Formação → pesquisa/filtros → curso/edição → condições → inscrição → recepção → validação pela equipa | Interesse/inscrição recebida; confirmação comercial depende de V13 | B02-B05; estados P |
| Instituição pede formação à medida | Formação/serviço → pedido com necessidade → equipa comercial/formação | Definição posterior de programa, proposta e condições | CTA R, p. 7; fluxo P |
| Parceiro propõe colaboração | Conteúdo institucional/eventos → contacto de parceria → análise pela Direcção | Proposta recebida; não constitui acordo de parceria | R, p. 7; fluxo P |
| Visitante acompanha actividade | Notícia/evento → detalhe → contacto ou formação relacionada | Informação actual e ligação relevante; sem bilhética implícita | R, pp. 5-7 |
| Editor actualiza conteúdo | Autenticação administrativa → edição → validação → publicação → conferência pública | Equipa actualiza sem programador; permissões e fluxo editorial aprovados | B06; fluxo P |

O CTA de diagnóstico pode abrir formulário ou canal oficial; não requer agenda automática. Participação em eventos pode começar por contacto; inscrição própria e bilhética não estão expressamente detalhadas no briefing e exigem decisão.

## 5. Formulários e inscrições

A existência de inscrição e pedido de proposta/diagnóstico é **B05**. Os campos específicos e o formulário de parcerias são **R**, secção 14, p. 7. Obrigatoriedade de cada campo será aprovada segundo necessidade e V12; não tornar toda a lista obrigatória sem análise.

| Formulário | Campos recomendados pelo briefing | Regras adicionais propostas P |
| --- | --- | --- |
| Proposta/diagnóstico | Instituição, nome, função, e-mail, telefone, província, serviço e descrição da necessidade | Preencher serviço a partir da página, permitir confirmação; explicar finalidade; evitar dados clínicos no texto livre |
| Inscrição | Nome completo, telefone, e-mail, profissão/instituição, curso/edição e consentimento para tratamento necessário | Validar edição no servidor; apresentar termos e privacidade; registar versão do aviso e manifestação aplicável |
| Parcerias | Entidade, contacto, tipo de parceria e mensagem | Aprovar tipo de contacto e destino; não publicar nomes recebidos |

**B13:** recolher apenas os dados necessários, explicar finalidade e encaminhar para caixa institucional definida. **V12:** a referência a consentimento no briefing não resolve, por si, o fundamento jurídico aplicável; a formulação e o mecanismo finais exigem revisão jurídica. Não associar marketing à inscrição. Newsletter não é requisito desta fase.

**P de funcionamento:**

1. Validar formatos, limites e campos essenciais; oferecer rótulos, instruções e erros acessíveis.
2. Validar estado da edição/serviço no servidor; aplicar anti-spam e limites de frequência.
3. Registar recepção de forma recuperável, conforme política de dados aprovada; emitir referência do pedido se adoptada.
4. Notificar a caixa institucional. Uma falha de e-mail não deve apagar um pedido já recebido.
5. Mostrar confirmação apenas após aceitação efectiva pelo sistema; distinguir falha de recepção de falha de notificação.
6. Evitar duplicação em reenvios; quando necessário, permitir uma nova edição sem bloquear a pessoa por e-mail globalmente.
7. Orientar seguimento humano segundo responsável e prazo aprovados. Não prometer resposta em 24/48 horas sem decisão.

**P:** armazenamento restrito dos pedidos, referência, notificação com repetição controlada e confirmação ao remetente são propostas operacionais, não exigências expressas de persistência ou automação do briefing. Comparar com alternativa de envio apenas por e-mail na arquitectura. Nenhuma opção deve expor inscrições em conteúdo público ou em URLs de confirmação indexáveis.

**P:** sem upload público no núcleo inicial. Não recolher documento de identidade, comprovativo, informação bancária ou dados de pacientes sem necessidade aprovada. Se futuros anexos forem autorizados, definir segurança, formato, tamanho, retenção e acesso antes de implementar.

## 6. Pedidos de consultoria e operação administrativa

**B:** solicitar proposta e diagnóstico, receber e encaminhar contactos. O briefing não exige CRM, propostas automáticas, contratos digitais, marcação sincronizada ou facturação.

**P de operação mínima:** responsável comercial recebe o pedido, classifica serviço, atribui seguimento, contacta a instituição e regista desfecho no meio aprovado. Estados candidatos: recebido, em análise, em contacto, concluído e cancelado. Inscrições podem precisar de estados distintos: recebida, em validação, confirmada, recusada ou cancelada. A modelação definitiva depende de pagamento manual, elegibilidade, lotação e V13; não codificar estes estados como regras aprovadas.

**D07:** decidir se a operação ocorre só em caixa de e-mail e processo interno ou numa lista administrativa restrita de pedidos. Exportação CSV, pesquisa de pedidos e atribuição de responsáveis são propostas opcionais; exigem controlo de acesso, minimização e auditoria. Não são um CRM completo.

## 7. Gestão de conteúdos e administração

**B06:** a equipa deve gerir páginas, cursos, notícias, eventos, imagens e documentos. Calendário e informação de contacto precisam de edição autónoma. **B10:** controlar acessos. **B14:** entregar acessos, formar administradores e documentar a operação. **B15:** nomear responsável interno.

**P de conteúdo estruturado:** serviços; cursos e edições; eventos; notícias/artigos; pessoas/formadores; casos e testemunhos autorizados; parceiros com autorização; indicadores com fonte/período; contactos e documentos. Estes tipos são uma proposta de organização do CMS, sem obrigar uma tabela por tipo.

**P de permissões, por aprovar:**

| Papel | Responsabilidade candidata | Limite |
| --- | --- | --- |
| Administrador técnico | Utilizadores, configuração, segurança e manutenção | Uso restrito, sem contas partilhadas |
| Editor institucional | Preparar páginas, artigos e media | Sem acesso automático a dados de inscrições |
| Responsável de formação/comercial | Cursos, edições e pedidos atribuídos | Apenas dados necessários à sua função |
| Aprovador institucional | Validar conteúdo e autorizar publicação | Atribuição de aprovação depende da Direcção |

Aprovar se haverá dupla revisão e quem pode publicar. Registar origem/autorização de imagens, testemunhos, números e marcas; permitir retirada. Pré-visualização, histórico de versões, registo de alterações, arquivo e recuperação são propostas P. A experiência editorial precisa de preservar a direcção visual e a acessibilidade, evitando HTML arbitrário.

## 8. Regras de negócio e pontos abertos

| Regra | Classificação | Implicação |
| --- | --- | --- |
| Não sugerir que a Ges-Saúde certifica instituições sem acreditação formal | B12, p. 3 | Rever linguagem sobre SGQ, parceiros e casos |
| Usar apenas relações comprovadas e autorizadas e não divulgar informação clínica/operacional confidencial | B12, p. 5 | Autorização e revisão antes de publicação |
| Testemunhos com nome, função e fotografia dependem de consentimento; logótipos exigem autorização escrita | B12, p. 5 | Manter evidência de uso e mecanismo de retirada |
| Condições e descrição da certificação dos cursos devem ser rigorosas | B04, p. 4 | Não prometer acreditação, reconhecimento ou certificado não confirmado |
| Indicadores reportados precisam de reconciliação, data e aprovação | V06, p. 4 | Não somar séries nem usar contadores fictícios |
| Pagamentos online são posteriores e dependem de escolha dos meios | B16, p. 6 | Sem checkout nesta proposta inicial |
| Recepção de inscrição não equivale a pagamento ou vaga confirmada | P, sujeito a V13 | Mensagens e operação devem distinguir estados |
| Campos obrigatórios, vagas, elegibilidade, fecho, cancelamento e prazo de resposta | V05/V12/V13 | Definir antes de desenvolver fluxos afectados |
| FAQ, formulário de parceria e páginas condicionadas | R/D01 | Decidir inclusão sem presumir aprovação |

## 9. Critérios de aceitação rastreáveis

Os critérios que operacionalizam B são condições de verificação propostas, a ratificar em D09; os critérios ligados apenas a P/R só entram no compromisso de entrega se forem aprovados. A situação inicial era exclusivamente documental. Os testes do recorte de implementação autorizado são registados na auditoria; não se presume aceitação dos fluxos ainda não implementados.

| ID | Base | Cenário e resultado esperado | Evidência futura |
| --- | --- | --- | --- |
| AC01 | B01/B14 | Dado o mapa aprovado, todas as páginas e serviços previstos abrem e conduzem ao contacto adequado | Inventário de páginas, revisão de ligações e aceite da Direcção |
| AC02 | B02/B03 | Uma pesquisa e combinação de filtros devolve cursos coerentes por área/modalidade/estado; sem resultados existe mensagem útil | Casos de pesquisa com catálogo de teste controlado |
| AC03 | B04 | Cada edição publicada apresenta todos os grupos de informação obrigatória; sem preço/datas/certificação aprovados não é anunciada como inscrição aberta | Ficha de aprovação e comparação com página |
| AC04 | B03/B06 | Editor altera data/estado e catálogo, detalhe e calendário passam a apresentar a mesma informação | Ensaio editorial incluindo publicação/cache |
| AC05 | B05/B13 | Submissão válida é recebida e encaminhada ao destino oficial; inválida mostra erros sem sucesso falso | Teste ponta a ponta e comprovação de recepção no destino |
| AC06 | P | Edição fechada, reenvio ou falha de notificação não gera inscrição indevida nem perda silenciosa; existem estados coerentes | Ensaios de falha/duplicação e recuperação |
| AC07 | B06/B10 | Editor autorizado altera curso/notícia sem programador; utilizador sem permissão não publica nem lê pedidos privados | Ensaio com papéis distintos e tentativas negadas |
| AC08 | B07 | Telefone, WhatsApp, e-mail e redes apontam para canais validados em telemóvel e computador | Lista oficial V04 e ensaio dos links |
| AC09 | B12/B14 | Cada número, caso, fotografia, testemunho e marca publicados têm aprovação e evidência adequadas | Matriz de conteúdo/autorizações e revisão final |
| AC10 | B08 | Navegação, catálogo e formulários funcionam em ecrãs pequenos, por teclado e com mensagens compreensíveis | Revisão responsiva, acessibilidade manual e assistiva |
| AC11 | B09 | Páginas públicas apresentam metadados e indexação adequados; medição não contém dados pessoais | Relatório SEO/instrumentação e titularidade das ferramentas |
| AC12 | B10/B11 | HTTPS, acesso restrito, anti-spam, backups e restauro demonstrados em ambiente autorizado | Relatório técnico, simulação de restauro e registo de manutenção |
| AC13 | B14/B15 | Equipa recebe formação, documentação e acessos seguros e consegue executar rotina editorial | Acta de entrega e ensaio pelo responsável designado |
| AC14 | R/D06 | Privacidade/termos/cookies correspondem aos formulários, tecnologias e condições efectivas | Aprovação jurídica/institucional e ensaio de preferências quando aplicável |
| AC15 | R/D01 | GIIS e páginas de impacto só entram quando conteúdo e direitos estiverem validados | D01, V06-V09 e evidência por página |

Metas técnicas propostas e testes detalhados: [Arquitectura técnica](ARQUITETURA-TECNICA.md). Aprovação de lançamento e evidências por fase: [Roadmap](ROADMAP.md).

## 10. Evolução fora do âmbito inicial proposto

| Funcionalidade | Origem | Condição de reentrada |
| --- | --- | --- |
| Pagamentos online | Futuro explícito B16 | Meios disponíveis, taxas, reconciliação, reembolsos, segurança e aprovação comercial/jurídica |
| LMS, área de aluno, aulas, avaliações e certificados automáticos | P futura, sem exigência expressa | Modelo pedagógico, entidades certificadoras, conteúdo e operação aprovados |
| CRM, campanhas e automação de marketing | P futura | Necessidade, finalidade de dados, orçamento e integração aprovados |
| Portal de clientes, contratos e relatórios privados | P futura | Requisitos de acesso, confidencialidade e processos próprios |
| Bilhética de eventos, lista de espera e agenda automática | P futura | Regras de capacidade, confirmação e operação definidas |
| Multilinguismo, aplicação móvel e integrações clínicas | P futura | Procura comprovada e novo âmbito; dados clínicos requerem análise específica |

Estas extensões não devem orientar uma arquitectura excessiva no primeiro lançamento. Preservar capacidade de evolução através de dados consistentes, exportação e limites claros, sujeitos à decisão técnica.

## 11. Recorte autorizado para a primeira implementação real

Em 02/12/2026, o utilizador autorizou implementação técnica local: página inicial com apresentação, serviços, metodologia, formação por áreas, posicionamento e contacto; cabeçalho/menu móvel/rodapé reutilizáveis; CMS administrativo inicial. O mapa completo mantém-se como arquitectura futura, sem rotas vazias expostas. Header e CTAs apontam apenas para secções existentes.

Contactos completos não fornecidos: não há formulário de envio nem promessa de submissão. A secção de contacto comunica a indisponibilidade dos canais com clareza. Formação apresenta áreas, sem cursos anunciados como abertos, datas ou preços. Notícias, GIIS, impacto e páginas legais ficam fora da navegação até conteúdo e validação adequados.

CMS inicial: users, pages com rascunhos, media com autorização de uso e global institucional privado. A publicação editorial no CMS não significa autorização comercial: indexação permanece desligada. O conteúdo inicial utiliza a base editorial do briefing; uma página publicada com slug inicio permite editar título, apresentação e introdução da home. Demais secções permanecem conteúdo versionado nesta fundação, a expandir sem workflows avançados.

## 12. Reformulação pública autorizada

O pedido de direcção artística de 02/12/2026 autoriza nova apresentação dos mesmos conteúdos: sete serviços com descrições visíveis, cinco etapas ordenadas, áreas de formação sem oferta activa inventada e percursos distintos para instituições/profissionais. Mensagens duplicadas de posicionamento e áreas de intervenção são integradas nas secções principais. Não se acrescentam páginas individuais, catálogo, formulários ou canais sem confirmação. Título, resumo e introdução continuam a receber conteúdo publicado do CMS. Autorização e limites: documento mestre, secção 14; evidências: auditoria da intervenção artística.

## 13. Expansão institucional de 03/12/2026

Origem U e decisões: documento mestre, secção 15. `/sobre` e `/politica-da-qualidade` são agora rotas autorizadas e implementadas; as restantes reservas do mapa mantêm-se. A história pública usa apenas «Fundada em 2022». Homepage, Sobre nós, rodapé e política partilham a página CMS com slug `sobre`, eliminando cópias editoriais dos dados institucionais. A página inicial conserva o título em `inicio`, quando existente; a fonte institucional aprovada passa a fornecer a síntese e apresentação. O registo `inicio` preexistente é preservado.

Campos editáveis: denominação, slogan, síntese, história, ano, missão, visão, valores, política integral, indicadores com autorização individual e media institucional. Proveniência, aprovação e caso do laboratório possuem protecções próprias; o laboratório não é divulgado sem ambas as evidências e aprovação. As contagens exibidas são exactamente as recebidas, sem data de apuramento inventada. Fotografias futuras usam media real com autorização e não geram placeholders. Notas internas e versões não são públicas.

Aceitação do recorte: navegação para destinos existentes, texto oficial integral da política, seis valores e seis indicadores públicos; rascunho sem alteração da versão pública; publicação administrativa e propagação entre as três páginas; permissões e APIs sem exposição de fontes privadas; responsividade e evidências nas quatro larguras requeridas. Ensaios e limitações no relatório próprio da intervenção.


## 14. Serviços e adenda autorizados (04/12/2026)

Âmbito e autoridade no documento mestre, secção 16. Rotas locais `/servicos` e `/servicos/{slug}` com sete áreas, breadcrumbs, descrição, necessidades, intervenções, benefícios potenciais, método, conteúdo específico, relações e encaminhamento para a informação de contacto funcional. Homepage e catálogo usam a colecção `services`, sem fallback estático a conteúdo retirado. Navegação e estados activos incluem os serviços. Política integral de 04/12 substitui a anterior, em sete compromissos. Denominação, NIF e matrícula vêm da fonte institucional comum no CMS e são apresentados no rodapé e Sobre nós. Sem páginas legais incompletas, formulários fictícios ou oferta activa inferida.


## 15. Academia autorizada (05/12/2026)

O pedido registado no Documento mestre, secção 17, autoriza agora a implementação local de cursos, edições e calendário. `/formacao`, `/formacao/{slug}` e `/formacao/calendario` estão implementadas. Campos pedagógicos opcionais são omitidos quando ausentes; pesquisa/filtros e paginação surgem quando existem conteúdos públicos. As seis referências históricas ficam em rascunho privado. Publicação exige aprovação administrativa e proveniência. Recolha de inscrições expressamente desactivada. Regras, operação e preparação futura em [Academia — operação](ACADEMIA-OPERACAO.md). As propostas anteriores incompatíveis com este recorte ficam históricas; restantes pendências mantêm-se.


## 16. Relacionamento V6 autorizado (06/12/2026)

`/contactos`, directório de canais oficiais, cinco percursos (consultoria/diagnóstico, formação, formação à medida, parcerias e geral), horário/redes, dados legais e ligações dinâmicas a partir do CMS. Quatro formulários reais condicionados; recolha pública desactivada. Pedidos privados, capacidade comercial, estados/histórico, retenção autorizada e outbox preparada. Origem B07/B13 e U V6; critérios do pedido V6 e AC05–AC12 aplicados ao recorte local, sem presumir aprovação jurídica ou envio efectivo. Inscrições/Academia e seis rascunhos históricos preservados. Fonte de autoridade e limites: Documento mestre, secção 18.

## 17. Inscrições V7 autorizadas (07/12/2026)

Origem B02/B04/B05/B10/B13 e U V7; autoridade no Documento mestre, secção 19. Colecção privada por edição, sem cadastro autónomo permanente, nome/telefone obrigatórios e outros campos opcionais. Curso determinado pela edição, referência aleatória, aviso/condições aplicados, estados e histórico servidor. Aceitação não confirma vaga. Apenas confirmação administrativa validada consome capacidade; cancelamento liberta-a. Sem fusão automática de candidatos ou divulgação pública de inscrições. Formulário só quando activação institucional e disponibilidade efectiva coincidem; WhatsApp continua canal de informação externo. Manual e lista de espera exigem autorizações próprias. CMS existente com capacidade específica, filtros/pesquisa/paginação, separadores e ocupação real. Critérios e evidências do pedido V7 em auditoria/2026-12-07-inscricoes; operação em ACADEMIA-OPERACAO.md. As propostas históricas incompatíveis ficam substituídas apenas neste recorte técnico. Activação, oferta/comércio real e gates integrais continuam pendentes.
