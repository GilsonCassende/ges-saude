# GES-SAÚDE | Documento mestre

Actualização vigente de 07/12/2026: infraestrutura local de inscrições V7 autorizada no Documento mestre, secção 19. Recolha pública e envios reais desactivados; testes activos exclusivamente sintéticos e isolados.

Versão documental: 0.8 | Data: 07/12/2026 | Estado: fundação e intervenção visual locais autorizadas; validação institucional parcial.

Actualização anterior de 06/12/2026: contactos oficiais e recorte V6 autorizados na secção 18. Substitui a indisponibilidade histórica dos canais expressamente recebidos. Formulários, inscrições e envios reais permanecem desactivados.

Actualização anterior de 05/12/2026: Academia e gestão de formações autorizadas no Documento mestre, secção 17. Preservar V4; seis referências históricas apenas em rascunho privado; recolha pública de inscrições desactivada.

Actualização de 04/12/2026 (histórico preservado): área de serviços e adenda legal/Política da Qualidade autorizadas no Documento mestre, secção 16. A aprovação V2/V3 é comunicada no pedido. Os registos anteriores permanecem históricos; a fonte nova prevalece apenas nos campos expressamente abrangidos. Sem autorização comercial definitiva.

## 1. Finalidade e autoridade documental

Este documento estabelece a base estratégica e a rastreabilidade da fundação documental. A autorização inicial foi exclusivamente documental. O prompt «IMPLEMENTAÇÃO REAL: FUNDAÇÃO TECNOLÓGICA E IDENTIDADE DIGITAL», recebido em 02/12/2026, autoriza agora os trabalhos técnicos e visuais locais descritos na secção 13, sem autorizar publicação comercial, commits ou contratação.

Fonte institucional principal: [Briefing Institucional Ges-Saúde para Criação do Website](../referencias/Briefing_Institucional_Ges-Saude_Criacao_do_Site%20%281%29.pdf), versão 1.0, Dezembro de 2026, oito páginas, secções 1 a 18. O próprio briefing declara ser documento de trabalho sujeito a validação e não substituir verificação jurídica, administrativa, comercial e técnica (pp. 1 e 8). As referências a páginas neste conjunto documental usam a numeração impressa do PDF, coincidente com a ordem das oito páginas.

### Convenção de classificação

| Código | Significado | Como utilizar |
| --- | --- | --- |
| F | Informação confirmada como presente no briefing | Confirma a fonte documental, sem equivaler a prova externa ou autorização de publicação |
| V | Informação reportada, incompleta ou pendente de validação | Não apresentar como facto público aprovado |
| B | Requisito expresso do briefing | Preservar na base de requisitos; execução e lançamento dependem de aprovação do âmbito |
| R | Recomendação ou sugestão do briefing | Submeter a decisão; não transformar automaticamente em obrigação |
| P | Proposta adicional desta análise | Justificar e aprovar antes de incorporar no âmbito de execução |
| D | Decisão estratégica por aprovar | Exigir responsável, data e evidência da decisão |
| U | Instrução expressa do utilizador nesta fase | Obrigatória para o trabalho autorizado, incluindo limites de actuação e qualidade |

Origem, estado de validação e estado de aprovação são dimensões diferentes. Um requisito B não torna verdadeiros os dados V que irá apresentar. Uma recomendação R não passa a B por ser detalhada nestes documentos. Nenhuma proposta P está aprovada por constar num ficheiro. A aprovação da estrutura documental também não constitui aprovação dos textos públicos.

### Hierarquia e documentos derivados

1. Instruções expressas do utilizador e decisões posteriores explicitamente aprovadas, com evidência e âmbito.
2. Briefing original como fonte institucional, respeitando as suas reservas de validação.
3. Este documento como consolidação estratégica, inventário e registo de pendências.
4. [Especificação funcional](ESPECIFICACAO-FUNCIONAL.md), [arquitectura técnica](ARQUITETURA-TECNICA.md), [direcção visual](DIRECAO-VISUAL.md) e [roadmap](ROADMAP.md), cada um no seu domínio.
5. Implementação e materiais operacionais futuros, que deverão demonstrar conformidade com as decisões aprovadas.

Conflitos devem ser registados e resolvidos pela autoridade adequada; não escolher silenciosamente uma versão conveniente. [AGENTS.md](../AGENTS.md) define como o agente aplica esta hierarquia, sem substituir os requisitos.

## 2. Inspecção inicial e preservação

Inventário em 02/12/2026, incluindo ficheiros ocultos na área acessível: um único ficheiro de conteúdo encontrado. Não foram encontrados aplicação, dependências, documentos anteriores, logótipo, manual de marca ou fotografias.

```text
ges-saude/
├── .agents/                    [directório reservado, sem ficheiros visíveis]
├── .aws/                       [directório reservado, sem ficheiros visíveis]
├── .codex/                     [directório reservado, sem ficheiros visíveis]
├── .git/                       [directório reservado, sem ficheiros visíveis]
└── referencias/
    ├── Briefing_Institucional_Ges-Saude_Criacao_do_Site (1).pdf
    ├── fotografias/            [vazio]
    └── identidade-visual/      [vazio]
```

A presença de `.git/` não comprova um repositório Git operacional: não há metadados visíveis no directório inspeccionado. Não foi inicializado nem alterado. Os directórios reservados não foram modificados.

| Propriedade da fonte | Resultado |
| --- | --- |
| Tamanho | 68 871 bytes |
| SHA-256 | `4744a82d1ce74c3944d317f033f51cadde2385b3218a70a1bc8c118cd407dc66` |
| Formato | PDF 1.4, A4, oito páginas, sem encriptação |
| Verificação | Texto integral extraído e oito páginas renderizadas e inspeccionadas visualmente |
| Limitações de leitura | Não foram detectadas páginas ilegíveis, omissões na extracção ou tabelas truncadas |
| Limitações de evidência | Sem anexos de comprovação, materiais oficiais de marca ou acesso às interacções anteriores mencionadas pelo briefing |

O PDF permanece no local e com o nome original. Extracções e imagens de leitura foram produzidas apenas em `/tmp/ges-saude-pdf-review/` e `/tmp/ges-saude-briefing.txt`, sem constituírem novos materiais institucionais. A apresentação tipográfica e as cores do PDF não comprovam a identidade oficial da marca.

## 3. Contexto institucional

**F, pp. 1-3:** o briefing apresenta a Ges-Saúde como empresa angolana de consultoria, formação profissional e desenvolvimento organizacional especializada no sector da saúde, com Angola como mercado prioritário. Usa o nome de comunicação Ges-Saúde e indica a denominação Ges-Saúde Prestação de Serviços (SU), LDA; a grafia legal exacta permanece em V01.

As áreas documentadas são gestão e administração em saúde; Sistemas de Gestão da Qualidade (SGQ); qualidade assistencial, segurança do paciente e riscos; auditoria interna e clínica; formação; consultoria organizacional, processos e melhoria contínua. O portefólio inclui também eventos técnicos e científicos (p. 3).

**V:** o ano de fundação referido é 2022 e exige confirmação. Não há prova de registo, NIF, licença, sede, contactos ou habilitações no material fornecido. Não atribuir à empresa estatuto de organismo certificador. A menção de apoio a instituições e profissionais de saúde não fundamenta funcionalidades clínicas ou recolha de dados de pacientes.

**R, p. 2:** missão, visão e valores são propostas, ainda não declarações oficiais. A missão proposta combina consultoria, formação, investigação aplicada e boas práticas de gestão, qualidade e segurança. A visão proposta pretende referência nacional na capacitação e transformação da gestão. Os valores sugeridos são ética, excelência, inovação, cooperação, responsabilidade, melhoria contínua e foco no paciente. O objectivo institucional recomendado é melhorar desempenho, qualidade, eficiência e sustentabilidade das instituições. A referência a investigação aplicada nesta proposta não comprova uma actividade actualmente operacional.

## 4. Visão do produto digital

**B/F, pp. 2 e 8:** criar um website profissional que apresente a organização, explique serviços, demonstre experiência verificável, gere contactos comerciais e facilite inscrições em formação. Deve apoiar relações com instituições, profissionais, formandos e parceiros e permitir actualizações pela equipa.

**P:** tratar o primeiro lançamento como plataforma institucional e comercial com catálogo formativo e operação editorial. A expressão «plataforma formativa» não constitui, por si, requisito de LMS, aulas alojadas, exames, certificados automáticos ou área de aluno. Esta interpretação de âmbito precisa de confirmação em D01.

## 5. Objectivos estratégicos e posicionamento

**B, secção 1, p. 2:**

- Reforçar o posicionamento da empresa na gestão da saúde em Angola.
- Tornar compreensíveis consultoria, SGQ, auditoria, riscos e formação.
- Gerar oportunidades de consultoria, parcerias, inscrições e participação em eventos.
- Disponibilizar informação actualizada de cursos, calendários, modalidades, investimento e requisitos.
- Demonstrar experiência e resultados sem violar a confidencialidade.
- Facilitar contactos por WhatsApp, telefone, e-mail e formulários.

**R, secções 3 e 18, pp. 3 e 8:** comunicar como parceira técnica especializada, com autoridade, clareza e orientação prática à realidade angolana. A assinatura «Consultoria, Formação e Desenvolvimento Organizacional em Saúde» é posicionamento recomendado, sujeito a validação. «Empresa de referência» é uma ambição; não deve tornar-se alegação de liderança de mercado sem evidência.

**U:** a presença digital deve transmitir autoridade institucional, confiança, sofisticação, competência técnica, excelência, modernidade e identidade angolana. Qualidade visual não substitui substância documental.

## 6. Públicos-alvo

**F/B, secção 3, p. 3:**

| Público | Necessidade a servir | Conversão prevista |
| --- | --- | --- |
| Direcções, administrações e gestores de hospitais, clínicas e centros médicos | Entender serviços, método, experiência e adequação institucional | Proposta ou conversa de diagnóstico |
| Direcções clínicas, de enfermagem, qualidade e risco | Melhorar processos, segurança e competências | Consultoria ou formação à medida |
| Médicos, enfermeiros, farmacêuticos, técnicos e profissionais de apoio | Avaliar formação relevante e condições | Inscrição numa edição |
| Auditores, responsáveis de processos e técnicos de qualidade | Capacitação e acompanhamento técnico | Formação ou contacto especializado |
| Estudantes e recém-formados | Conhecer destinatários e pré-requisitos dos cursos | Inscrição quando elegíveis |
| Instituições públicas/privadas, entidades formadoras, parceiros e patrocinadores | Avaliar colaboração e eventos | Pedido de parceria ou contacto |

Necessidades e conversões acima operacionalizam o briefing; não representam entrevistas ou investigação de utilizadores já realizadas.

## 7. Âmbito e requisitos fundamentais

| ID | Base | Requisito ou orientação | Referência |
| --- | --- | --- | --- |
| B01 | B | Apresentação institucional e serviços com páginas próprias, benefícios, etapas e pedido de proposta | Secções 1, 4; pp. 2-3 |
| B02 | B | Área de formação pesquisável, páginas individuais, distinção entre inscrições abertas, edições anteriores e formação à medida | Secção 5; p. 4 |
| B03 | B | Filtros por área, modalidade e estado de inscrição; calendário editável de formações e eventos | Secção 12; p. 6 |
| B04 | B | Informação obrigatória completa por curso, incluindo condições comerciais e descrição rigorosa da certificação | Secção 5; p. 4 |
| B05 | B | Formulários de inscrição e proposta/diagnóstico; encaminhamento para e-mail institucional definido | Secções 12, 14; pp. 6-7 |
| B06 | B | CMS para páginas, cursos, notícias, eventos, imagens e documentos, sem dependência do programador para edição corrente | Secções 11-12; p. 6 |
| B07 | B | WhatsApp Business, e-mail e redes oficiais; canais de contacto acessíveis | Secções 1, 12; pp. 2, 6 |
| B08 | B | Mobile, legibilidade, contraste, acessibilidade e carregamento rápido | Secção 11; p. 6 |
| B09 | B | SEO técnico, análise de tráfego e Search Console | Secção 12; p. 6 |
| B10 | B | HTTPS, backups, actualizações, protecção contra spam e controlo de acessos | Secção 12; p. 6 |
| B11 | B | Domínio próprio, alojamento fiável e e-mail profissional | Secção 12; p. 6 |
| B12 | B | Não divulgar informação confidencial; usar testemunhos, logótipos e imagens com autorização; não sugerir estatuto certificador indevido | Secções 4, 7, 11; pp. 3, 5-6 |
| B13 | B | Recolha mínima de dados com finalidade explicada | Secção 14; p. 7 |
| B14 | B | Validação pela Direcção de conteúdos, cursos, contactos e indicadores; testes, formação administrativa, documentação e entrega segura de acessos | Secção 16; p. 8 |
| B15 | B | Nomear responsável interno e manter rotina editorial e acompanhamento de indicadores | Secção 17; p. 8 |
| R01 | R | Mapa do site, blocos de início, formulários com campos sugeridos e página GIIS condicionada | Secções 6, 8-9, 14; pp. 4-7 |
| R02 | R | Conteúdos editoriais regulares e palavras-chave iniciais | Secção 13; p. 7 |
| B16 | B | Adiar pagamentos online até decisão sobre meios de pagamento | Secção 12; p. 6 |

O âmbito de lançamento ainda não está aprovado. A especificação distingue o núcleo expresso, as recomendações e as propostas, sem eliminar requisitos silenciosamente. Privacidade, identificação legal e condições de participação estão expressamente listadas na secção 8, dentro da arquitectura recomendada: são base de preparação e validação jurídica, não textos legais já aprovados.

**Futuro fora da proposta inicial:** pagamentos online (explicitamente posteriores); LMS, portal de aluno, certificados automáticos, CRM avançado, área de clientes, aplicação móvel e integrações clínicas (adições sem requisito expresso). Não executar estas extensões sem novo âmbito aprovado.

## 8. Princípios de desenvolvimento e restrições

- **U:** engenharia proporcional à complexidade real, excelente experiência e capacidade de evolução; stack ainda não escolhida.
- **B/U:** rastreabilidade entre fonte, requisito, decisão, conteúdo e evidência de aceitação; nunca completar lacunas com dados inventados.
- **P:** separar conteúdo institucional público de pedidos com dados pessoais; limitar acesso e retenção por finalidade.
- **U:** design próprio, editorial e acessível, sem templates repetitivos nem aparência genérica; identidade final depende dos materiais oficiais.
- **P:** centralizar cursos/edições/calendário para evitar condições divergentes em várias páginas.
- **P:** manter alternativas de portabilidade, backups restauráveis e documentação operacional; evitar complexidade sem necessidade comprovada.
- **U na fundação documental inicial:** a restrição era exclusivamente documental. O avanço técnico posterior está autorizado na secção 13; mantêm-se proibidos demonstrações fictícias, contratação, commits, pushes, deploys, pagamentos e LMS nesta intervenção.

Restrições conhecidas: só existe um briefing de trabalho; faltam activos, validações e operação definida. Orçamento, data de lançamento, volume de tráfego/pedidos, equipa de manutenção e fornecedores não foram informados. Não presumir disponibilidade de contas, domínio ou infraestrutura por existirem directórios reservados no ambiente.

## 9. Registo central de validação institucional

Todos os itens estão **pendentes**. Responsáveis abaixo são papéis propostos, não nomeações realizadas. Para encerrar cada item, registar documento/evidência, decisão, aprovador, data, versão e eventual limite de utilização.

| ID | Informação a validar | Evidência ou acção necessária | Papel sugerido / momento limite |
| --- | --- | --- | --- |
| V01 | Denominação exacta, ano 2022, NIF, sede, registo e licença | Documentação oficial e identificação pública autorizada | Direcção/administrativo; antes dos textos finais |
| V02 | Missão, visão, valores, objectivo e posicionamento propostos | Aprovação ou redacção revista | Direcção; fase 2 |
| V03 | Logótipo, variantes, cores, tipografia e direitos | Ficheiros oficiais e manual; confirmação de uso | Marca/Direcção; antes do design |
| V04 | Contactos, morada, mapa, horário e canais activos | Lista oficial verificada; destino de cada formulário | Operação; antes dos testes de contacto |
| V05 | Catálogo activo e histórico; preços, taxas, moeda, calendário, locais, horas, formadores, requisitos, cancelamentos e pagamento | Ficha aprovada de cada curso/edição, incluindo entidade e certificação | Formação/comercial; fase 2 e revisão pré-publicação |
| V06 | Mais de 300 formandos em Gestão Hospitalar; 50 em SGQ; 80 em Segurança do Paciente; balanço de 47 turmas, 459 formandos, 16 eventos, 13 parcerias, 6 hospitais e 5 clínicas | Reconciliar períodos, contagens únicas, sobreposições, fonte, metodologia e data; não somar séries distintas | Direcção/formação; antes de qualquer divulgação |
| V07 | Academia Ges-Saúde, Decifer Comércio Geral e Centro de Formação de Saúde da Clínica Multiperfil | Estado dos acordos, designações, cursos e autorização de divulgação | Direcção/parcerias; antes de usar nomes ou logótipos |
| V08 | GIIS 360°, metodologia, direitos e serviços activos | Validar seis pilares e quatro dimensões; decidir se existe oferta publicável | Direcção/técnico; antes de aprovar a página |
| V09 | Projectos, clientes e certificações referidos | Comprovar relação, âmbito, resultados e autorizações escritas | Direcção/clientes; antes de estudos de caso |
| V10 | Nelson Cassende, cargo, licenciatura em Administração Pública, pós-graduação em Gestão e Administração em Saúde, 18 anos em Gestão da Saúde e 13 em Gestão da Qualidade; restante equipa | Currículo actualizado com data de referência, cargos, qualificações, fotografias e autorizações | Direcção/recursos humanos; fase 2 |
| V11 | Fotografias, testemunhos, marcas e documentos para download | Origem, titularidade, consentimento/autorizações e limites de utilização | Marca/editorial; antes de publicar cada activo |
| V12 | Privacidade, cookies, termos, condições de inscrição e serviços | Revisão jurídica adequada a Angola, finalidades, fundamentos, prazos, direitos e fornecedores; aprovar versões | Direcção/assessoria jurídica; antes de recolher dados |
| V13 | Operação comercial e administrativa | Responsáveis, estados dos pedidos, resposta, confirmação de inscrição, lotação, elegibilidade e cancelamento | Comercial/formação; antes da implementação dos fluxos |
| V14 | Recursos de operação técnica | Orçamento, domínio e titularidade, contas, alojamento, e-mail, volume previsto, manutenção, recuperação e localização de dados | Direcção/técnico; antes da contratação e desenvolvimento |

### Detalhes a preservar no tratamento de V08 e V09

**V08, p. 4:** GIIS 360° significa Gestão Inteligente de Instituições de Saúde. Pilares reportados: gestão comercial e marketing; pessoas; processos; financeira; estratégica; inovação/digitalização. Dimensões reportadas: GIIS Formação, GIIS Consultoria, GIIS Executive e GIIS Digital. Isto não comprova que todos estejam activos ou comercializados.

**V09, pp. 4-5:** o briefing refere trabalho de SGQ, formação, diagnóstico, auditoria e planos de acção na Clínica Multiperfil; implementação de SGQ na Clínica Santa Cecília e referência a certificação do laboratório por MSECB Canada. Também menciona Clínica Sagrada Esperança, Hospital Geral de Viana, Hospital Geral da Lunda Norte, Hospital Dr. Walter Strangway, Hospital Geral de Camabatela, Hospital Municipal de Ambaca e Hospital Central do Lubango em actividades e contactos. Não classificar todos como clientes, parceiros ou projectos contratados. A referência genérica anterior a clínica certificada não comprova um segundo caso independente. Validar entidade certificadora, norma, âmbito, validade e formulação; não atribuir a certificação à Ges-Saúde.

## 10. Registo de decisões pendentes

A tabela seguinte preserva as decisões inicialmente pendentes. A autorização técnica posterior e os seus limites estão registados na secção 13; não constituem aprovação institucional integral. Evidência mínima: escolha, motivo, consequências, responsável autorizado, data e referência à aprovação.


| ID | Decisão | Preparação disponível | Autoridade sugerida |
| --- | --- | --- | --- |
| D01 | Âmbito do primeiro lançamento, prioridades e páginas condicionais | Especificação funcional e pendências V05-V09 | Direcção/produto |
| D02 | Conteúdo institucional, posicionamento e responsável de aprovação | V01-V02, V06-V11 | Direcção |
| D03 | Marca e direcção visual definitiva | Direcção visual; depende de V03/V11 | Direcção/marca |
| D04 | Arquitectura, CMS, base de dados e estratégia de autenticação | Comparação na arquitectura técnica | Direcção com responsável técnico |
| D05 | Orçamento, calendário, equipa e contratação/manutenção | Roadmap e modelo de custos | Direcção |
| D06 | Política de dados, retenção, localização, fornecedores, analytics e cookies | V12 e arquitectura técnica | Direcção com assessoria jurídica/técnica |
| D07 | Operação de inscrições, propostas e parcerias; ligação WhatsApp ou API | Jornadas e regras propostas | Formação/comercial/Direcção |
| D08 | Alojamento, domínio, e-mail, backups, níveis de recuperação e titularidade das contas | V14 e arquitectura técnica | Direcção com responsável técnico |
| D09 | Metas de acessibilidade, desempenho, testes e critérios de lançamento | Arquitectura e direcção visual | Direcção/produto/técnico |
| D10 | Eventuais fases futuras: pagamentos, LMS ou outras extensões | Fora do âmbito inicial proposto | Direcção mediante novo âmbito |

## 11. Riscos e resposta proposta

| Risco | Consequência | Tratamento proposto |
| --- | --- | --- |
| Documento de trabalho tratado como aprovação | Publicação de alegações incorrectas | Bloquear conteúdos V até evidência; registar aprovação por versão |
| Indicadores com bases distintas | Contagens enganosas e dano reputacional | Reconciliar V06; nunca agregar automaticamente |
| Certificações e relações institucionais imprecisas | Falsa representação e uso indevido de marcas | V07/V09/V11 e revisão expressa do texto |
| Falta de marca e imagens autênticas | Design genérico e retrabalho | Recolher activos antes de fechar o design |
| Inscrição confundida com vaga/pagamento confirmado | Reclamações e falhas de operação | Aprovar V13/D07 e mensagens dos estados |
| Pedidos ou fotografias expõem dados sensíveis | Violação de confidencialidade | Minimização, acesso restrito e revisão de imagens/documentos |
| CMS sem operação de manutenção | Vulnerabilidades e conteúdo desactualizado | Responsável, contrato, actualizações e restauro testado |
| Stack excessiva ou orçamento apenas de alojamento | Dependência técnica e custo insustentável | Comparar custo total e capacidade real de manutenção |
| Integrações ou dados alojados fora do contexto aprovado | Dependência contratual e problemas de tratamento de dados | Rever fornecedores e fluxos antes de contratar |
| Pressa sem critérios de saída | Fases declaradas concluídas sem provas | Usar gates do roadmap e evidências de aceitação |

## 12. Critérios gerais de sucesso

**B, p. 8:** páginas aprovadas funcionais em computador e telemóvel; formulários testados nos destinos correctos; conteúdos, indicadores, cursos e contactos validados pela Direcção; domínio, HTTPS, backups e acessos controlados; entrega de acessos, formação e documentação.

**P:** concluir o lançamento apenas com evidências por requisito, operação atribuída e ausência de falhas impeditivas. Validar metas técnicas D09 antes da execução. O website deve permitir que a equipa altere cursos e notícias e que o visitante compreenda a oferta e faça um pedido sem ambiguidade.

**B, secção 17:** acompanhar visitas e visitantes únicos, páginas de serviços/cursos, pedidos de proposta e diagnóstico, inscrições e conversão, origem do tráfego, pesquisa, abandono de formulários e tempo de resposta. Não existem metas numéricas ou linha de base fornecidas. Definir períodos, denominadores e responsabilidade; medir inscrições confirmadas separadamente de submissões e cliques. Instrumentação deve respeitar D06 e evitar dados pessoais nas métricas.

Para a fundação documental actual, o sucesso é ter fonte íntegra, leitura integral, seis entregáveis solicitados coerentes e pendências explícitas. Isso não encerra a fase 1 do briefing: continuam a faltar validação institucional, materiais e decisões.

## 13. Decisões autorizadas para implementação local (02/12/2026)

Evidência: prompt do utilizador «IMPLEMENTAÇÃO REAL: FUNDAÇÃO TECNOLÓGICA E IDENTIDADE DIGITAL», apresentado como autorização do responsável pelo desenvolvimento. Este registo distingue autoridade técnica de aprovação institucional/comercial. As restrições anteriores exclusivamente documentais são substituídas apenas no âmbito abaixo; restantes reservas mantêm-se.

- **D01, parcial:** fundação real, CMS inicial, página inicial e estrutura global; páginas adicionais só com conteúdo suficiente. Sem LMS, pagamentos, workflows avançados de inscrições/propostas/eventos ou navegação fictícia.
- **D04, aprovado tecnicamente:** monólito modular Next.js App Router, React, TypeScript strict, Payload integrado e adaptador oficial PostgreSQL, Tailwind, design system próprio, ESLint e Playwright. Sem Prisma/Auth.js ou sistemas redundantes. Versões compatíveis verificadas em documentação oficial e metadados dos pacotes, fixadas no lockfile.
- **D03, parcial:** linguagem «consultoria institucional premium em saúde, com composição editorial contemporânea» e paleta #4654A3, #0AC5A8, #FFFFFF, #F6F8FB, #172033, #5B6475, #D9E1EA. Derivações acessíveis permitidas. O ficheiro horizontal «GES - SAUDE primeira opção transparente.png» está aprovado para fundos claros. O ZIP «GES-SAÚDE-Logo (1).zip» foi posteriormente disponibilizado e extraído sem alterar bytes em referencias/identidade-visual/GES-SAÚDE. Foram inspeccionados 12 PNG e PDF de 4 páginas, com curvas vectoriais reais e fundo raster. Não existe versão branca transparente; alternativas reversas têm fundo incorporado. Sem manual completo.
- **D05/D08, parcial:** desenvolvimento local, custos mínimos, portabilidade, sem contratação externa ou alteração de serviços de sistema. PostgreSQL isolado no projecto com executáveis já disponíveis; media persistente fora de public/. Domínio/alojamento e operação de produção continuam pendentes.
- **D09, parcial:** TypeScript, lint, build, migrações, acessos, E2E e auditoria visual nas larguras solicitadas; WCAG 2.2 AA aplicável como requisito. Testes não equivalem a certificação de conformidade integral.
- **D02/D06/D07:** dados institucionais, contactos, condições comerciais, políticas e workflows continuam por validar. Autoriza-se conteúdo técnico local baseado no briefing e no prompt; não existem autorizações para publicar números, testemunhos, parceiros ou certificações reportadas.

**Impedem publicação comercial:** dados legais/contactos e políticas finais, regras adicionais de marca ainda não fornecidas, catálogo e condições se anunciado, provas e autorizações de qualquer alegação, aprovação da composição final, domínio/HTTPS/backup/restauro/contas/suporte e aceite institucional. **Não impedem trabalhos independentes:** desenho de tokens e componentes, aplicação local, autenticação, esquema inicial/migrações, permissões, estrutura de rotas, página inicial sem afirmações pendentes e testes com dados sintéticos.

Não há fases integralmente encerradas por este registo. A sequência oficial permanece no roadmap, com avanço técnico parcial expressamente autorizado e dependências abertas.

## 14. Intervenção de direcção artística e frontend (02/12/2026)

**Evidência U:** pedido anexado pelo utilizador «GES-SAÚDE — INTERVENÇÃO DE DIRECÇÃO ARTÍSTICA E ENGENHARIA FRONTEND DE ALTO NÍVEL», secções 2, 6, 21-27. **Responsável pela autorização:** utilizador/responsável do projecto, sem atribuir aprovação à Direcção institucional. **Âmbito:** reformulação pública local da página inicial e componentes globais; design system, responsividade, acessibilidade, preservação editorial e auditoria comparativa em sete larguras; relatório e ZIP sanitizado.

**D03, execução parcial:** direcção «consultoria estratégica em saúde — editorial corporativo contemporâneo», conservando a marca horizontal oficial, a paleta e as fontes existentes quando justificadas. Autoriza consolidar mensagens repetidas, expor as descrições dos sete serviços e distinguir os percursos de instituições e profissionais. São alterações de apresentação dos requisitos B01/B08 e conteúdo baseado no briefing (pp. 2-4 e 6-7), sem retirar serviços ou criar ofertas activas.

**D09, verificação do recorte:** TypeScript, ESLint, build, E2E, navegação, teclado, axe, recursos/browser, integração do CMS e capturas reais em 1920/1440/1280/1024/768/390/360 px. Evidências próprias em `auditoria/2026-12-02-direccao-artistica/`, separadas da auditoria anterior. Resultados e limitações são registados no relatório dessa pasta.

Mantêm-se a arquitectura D04, dados, migrações, autenticação, permissões, SEO e exclusão de indexação. Não há autorização para actualizar dependências por estética, criar novos módulos, contratar, efectuar commits/pushes/deploys ou divulgar elementos V. A aprovação artística definitiva e o lançamento permanecem pendentes; esta execução não encerra fases do roadmap.

## 15. Integração institucional e expansão autorizadas (03/12/2026)

**Evidência U:** pedido do utilizador «GES-SAÚDE — INTEGRAÇÃO DE CONTEÚDOS INSTITUCIONAIS OFICIAIS E EXPANSÃO DO WEBSITE», recebido em 03/12/2026 nesta conversa. O responsável comunica aprovação da direcção artística V2 como base e transmissão directa pelo Director de novos conteúdos. Registo da fonte integral: [conteúdos institucionais](../referencias/CONTEUDOS-INSTITUCIONAIS-2026-12-03.md). O briefing original fica histórico e preservado; os novos dados prevalecem exclusivamente nos campos expressamente actualizados.

- **D01, extensão local:** homepage actualizada, `/sobre` e `/politica-da-qualidade`, navegação, CMS, migração versionada, testes e evidências autorizados. Preservar stack e identidade; sem commits, pushes, deploys, pagamentos, LMS ou contratação.
- **D02, aprovação do recorte de conteúdo:** denominação, apresentação, fundação em 2022, slogan, missão, visão, seis valores, Política da Qualidade integral e seis contagens divulgáveis. A autorização vem do pedido do utilizador, que atribui a transmissão ao Director; não se inventa acta, assinatura ou aprovação jurídica. Não valida automaticamente outras afirmações do briefing.
- **D03:** V2 aprovada como base da expansão, conforme comunicação expressa do utilizador em 03/12/2026. Não equivale a aceite da expansão ainda em verificação nem a autorização comercial definitiva.
- **V01/V02, actualização parcial:** denominação e ano recebidos; NIF, registo, licença, morada e contactos não recebidos. Missão, visão, valores, slogan e Política da Qualidade substituem as propostas anteriores nos campos correspondentes.
- **V06, actualização parcial:** 50 turmas substituem 47; 459 formandos, 16 eventos, 13 parcerias, 6 hospitais e 5 clínicas, sem período de apuramento fornecido. Data de recepção não é data de medição. Não agregar, inferir crescimento ou divulgar nomes a partir das contagens.
- **V09, reserva mantida:** 1 laboratório certificado — Laboratório da Clínica Santa Cecília, ISO 9001:2015 pela MSECB Canada — é informação recebida, privada até confirmação de comprovativos e autorização de divulgação. A certificação não é da Ges-Saúde nem a torna certificadora.
- **Reserva editorial:** preservar a formulação original «Fundada em 2022, na província de Icolo e Bengo». A nota recebida identifica a criação da província em 2024. Proposta pendente: «Fundada em 2022, no território que actualmente integra a província de Icolo e Bengo». Até aprovação, publicar apenas «Fundada em 2022».
- **V11:** fotografias institucionais prometidas para momento posterior; sem imagens fictícias ou espaços vazios no website. Media futuro depende das autorizações já exigidas.
- **D09:** testes proporcionais, CMS/propagação, permissões, build, responsividade em 1440/768/390/360 px e desempenho comparado ao build V2. Resultados efectivos e limitações em `auditoria/2026-12-03-conteudos-institucionais/`.

Responsável pela autorização de execução: utilizador/responsável pelo projecto. Fonte atribuída ao Director pelo próprio pedido. Âmbito: desenvolvimento local e apresentação editorial; publicação comercial, contactos, oferta activa e demais validações V/D não abrangidas continuam pendentes. Não se encerram fases integrais do roadmap.


## 16. Área de serviços e adenda institucional (04/12/2026)

**Evidência U:** pedido «GES-SAÚDE — DESENVOLVIMENTO INTEGRAL DA ÁREA DE SERVIÇOS ESPECIALIZADOS», incluindo adenda obrigatória, recebido do utilizador/responsável nesta conversa em 04/12/2026. Comunica aprovação das bases tecnológica, V2 e V3 para continuação. Autoriza execução local da página geral `/servicos`, sete páginas individuais, gestão editorial Payload, migração aditiva com backup/restauro/ensaio isolado, integração idempotente, navegação, testes e pacote de evidências. Não autoriza reconstrução da arquitectura, redesign global, commits, pushes, deploys, contratação, pagamentos, LMS, indexação ou lançamento comercial.

**D01/D02, extensão parcial:** os sete serviços do briefing (secção 4, p. 3) e os tópicos expressos do pedido são a base autorizada. As descrições aprofundadas, necessidades, benefícios potenciais e método são adaptações editoriais fiéis; não são citações textuais atribuídas ao Director, nem novos compromissos contratuais. Não anunciam cursos/eventos activos, preços, prazos, resultados garantidos ou certificação. ISO 9001 e orientação ISO 19011 conservam o âmbito do briefing. Sem edição normativa inferida.

**V01, actualização expressa:** fonte oficial atribuída ao Director pelo utilizador em 04/12/2026: `GES-SAÚDE – PRESTAÇÃO DE SERVIÇOS (SU), LDA.`, Número de Matrícula n.º `54215-22/221226`, NIF `5001317407`. Publicação editorial local autorizada. Não foi realizada verificação independente do registo comercial ou fiscal. Não se validam morada, licença, contactos, capital social ou outros dados não fornecidos.

**Política da Qualidade:** nova introdução e sete compromissos substituem integralmente a política pública anterior. Transcrição integral e proveniência em [fonte de 04/12/2026](../referencias/CONTEUDOS-INSTITUCIONAIS-2026-12-04.md); a fonte de 03/12/2026 e o histórico CMS permanecem. Data de recepção não constitui data formal de aprovação, revisão, assinatura ou certificação ISO 9001 da Ges-Saúde.

**D03:** Manrope, Instrument Serif, paleta, grelha e superfícies V2 mantidas. Variação editorial própria por natureza dos serviços. Fotografias futuras só com autorização; nenhum placeholder ou fotografia fictícia. Aceite artístico final desta intervenção pertence ao responsável e à empresa.

**D04, ajuste técnico reversível autorizado:** colecção `services` justificada pela identidade editorial, slug estável, campos estruturados, relações e versões por serviço. Dados legais continuam em `pages.institutional`, a fonte partilhada existente, com projecção pública explícita. O global de configuração/contactos permanece privado. Aprovação/publicação administrativas; rascunhos editáveis por editores; relações e imagens públicas filtradas mesmo com profundidade zero.

**D09:** evidências e resultados efectivos na pasta `auditoria/2026-12-04-servicos/`. Aplicar testes públicos/administrativos anteriores e novos, TypeScript, ESLint, build, migração, integridade, dados legais exactos, política integral, permissões, SEO, teclado, acessibilidade automática, responsividade e inspecção visual. Não inferir conformidade integral ou prontidão comercial da automação.

Responsável pela autorização: utilizador/responsável pelo projecto. Proveniência da adenda: Director, conforme declaração expressa no pedido. Reservas do laboratório, geografia e fotografias, contactos, políticas jurídicas, oferta activa e operação continuam vigentes. Não encerra G1–G6. Histórico documental anterior mantém o contexto das decisões nas respectivas datas.

## 17. Academia e gestão de formações (05/12/2026)

**Evidência U:** [pedido integral recebido](../referencias/PEDIDO-ACADEMIA-2026-12-05.md), «GES-SAÚDE — DESENVOLVIMENTO DA ACADEMIA E PLATAFORMA DE GESTÃO DE FORMAÇÕES». Autor: utilizador/responsável pelo projecto, recebido em 05/12/2026, Africa/Luanda. Comunica aprovação da intervenção anterior para continuidade, com reservas técnicas documentadas; não se atribui aprovação institucional adicional à Direcção.

**D01/D04, extensão local autorizada:** Academia em `/formacao`, cursos em `/formacao/{slug}`, calendário em `/formacao/calendario`, colecções separadas `courses` e `course-editions`, integração no website e CMS existentes, migração aditiva, backup/restauro, integração histórica idempotente, ensaios exclusivamente numa cópia isolada quando escrevem dados e pacote de evidências. Sem reconstrução da arquitectura ou redesign global. Sem commits, pushes, deploys, contratação, pagamentos, LMS ou indexação pública.

**D02/V05:** seis programas do briefing, secção 5, p. 4, apenas rascunhos privados com proveniência e validação pendente. Nenhuma carga horária, programa curricular, edição, condição comercial, formador ou certificação é inferida. O pedido proíbe transformar referências históricas em oferta activa. Oferta efectiva continua pendente de conteúdo e aprovação institucionais.

**D03:** preservar identidade digital V4, Manrope/Instrument Serif, paleta, grelha e composição editorial. Sem fotografias fictícias, espaços reservados vazios ou novos indicadores. Aprovação da implementação final pertence ao responsável e à empresa.

**D06/D07:** recolha pública de dados pessoais expressamente desactivada nesta intervenção. Preparação técnica e documental não autoriza inscrições reais. Activação depende das condições comerciais, política de tratamento de dados, responsáveis, processo de confirmação e operação de vagas. «Recebida» e «confirmada» serão estados diferentes. Sem colecção ou endpoint público de inscrições implementado. Detalhes em [operação da Academia](ACADEMIA-OPERACAO.md).

**D09:** TypeScript strict, ESLint, build, migrações, integridade, regras de datas/preços/capacidade/estados, controlos de acesso e relações, rascunhos, pesquisa/filtros, calendário, edição administrativa, regressão, acessibilidade automática e inspecção visual real. Resultados efectivos e limitações em `auditoria/2026-12-05-academia/`. Nenhum gate integral G1–G6 é encerrado por esta autorização.

Fonte nova inventariada: cópia integral do texto anexado, sem substituir qualquer fonte anterior. Os conteúdos institucionais de 03/12 e 04/12 mantêm os âmbitos e reservas das secções 15–16. Continuam pendentes contactos, fotografias, direitos de programas/marcas, oferta comercial efectiva, regras jurídicas, operação de produção e autorização de lançamento.

**Evidência técnica do recorte, 06/12/2026:** execução local com 74 E2E e 118 verificações de regras/acesso aprovados; TypeScript, ESLint, build e integridade verificados. Seis referências históricas privadas, zero cursos publicados/edições. Relatório e reservas em [auditoria da Academia](../auditoria/2026-12-05-academia/RELATORIO-ACADEMIA.md). Não constitui aceite artístico/institucional final, oferta comercial aprovada ou encerramento de G1–G6.

## 18. Relacionamento comercial e contactos oficiais (06/12/2026)

**Evidência U:** [pedido V6 integral](../referencias/PEDIDO-RELACIONAMENTO-2026-12-06.md), recebido do utilizador/responsável pelo projecto em 06/12/2026, Africa/Luanda. Fonte institucional dos canais: [contactos oficiais](../referencias/CONTACTOS-OFICIAIS-2026-12-06.md). A autorização é do utilizador, sem atribuir aceite adicional à Direcção. Preservam-se as fontes e reservas anteriores.

**D01/D04, extensão local autorizada:** `/contactos`, contactos centralizados no global institucional existente, horário/redes, destinos telefónicos/e-mail/WhatsApp, percursos comerciais, infraestrutura privada de pedidos e outbox, capacidade comercial distinta, formulários condicionados, migração aditiva, backup/restauro, testes isolados e auditoria. Sem arquitectura nova, redesign global, contratação, commits, pushes, deploys, pagamentos, LMS ou CRM empresarial.

**V04/D02, resolução parcial expressa:** telefones +244 932 696 664 e +244 922 695 094; WhatsApp +244 932 696 664; e-mail gessaude2022@gmail.com; LinkedIn/Facebook/Instagram exactamente como recebidos; segunda a sábado, 08h00–20h00, Africa/Luanda. Domingo fora do horário regular informado. Os registos anteriores de indisponibilidade são históricos. Não se validam morada/mapa, feriados ou outros dados por inferência. Denominação, NIF e matrícula mantêm a fonte de 04/12 e são reafirmados pelo V6.

**D06/D07:** infraestrutura de recolha autorizada tecnicamente, com quatro finalidades desactivadas por defeito. Activação requer finalidade, aviso/versão, retenção, responsável, canal, segurança e operação aprovados. Testes activos exclusivamente em cópia isolada, com dados sintéticos. Os contactos não autorizam recolha, acesso Gmail, destinatários operacionais ou SMTP. WhatsApp é ligação editável com confirmação pelo visitante, sem API Business, automação ou leitura. Pedido recebido não é contrato, inscrição, reserva ou pagamento. Não se inventam prazos jurídicos de retenção nem se activam eliminações automáticas de pedidos.

**D03:** identidade V4, Manrope/Instrument Serif, grelha/paleta e composição editorial preservadas. Contactos com canal principal e directório, percursos em lista, redes e identificação legal. Sem morada/mapa presumidos, fotografia fictícia ou outro redesign. Aprovação artística/comercial final reservada.

**D09:** evidências próprias em `auditoria/2026-12-06-relacionamento/`. Verificações de schema/restauro/preservação, contactos exactos e propagação, bloqueios/permissões, validação, concorrência/idempotência/limites, outbox, regressão, acessibilidade, responsividade e desempenho. Resultados efectivos e limitações no relatório dessa pasta. [Manual de operação](RELACIONAMENTO-OPERACAO.md). Sem encerramento de G1–G6 ou autorização de lançamento/indexação.

## 19. Inscrições e gestão administrativa V7 (07/12/2026)

**Evidência U:** [pedido integral V7](../referencias/PEDIDO-INSCRICOES-2026-12-07.md), recebido do utilizador/responsável pelo projecto em 07/12/2026, Africa/Luanda. Autoriza implementação real local de inscrições por edição, capacidade transaccional, gestão no Payload existente, activação condicionada, privacidade, outbox, migrações, ensaios isolados e pacote de auditoria. O responsável comunica os resultados V6 como contexto. Não se atribui autorização jurídica/comercial adicional à Direcção.

**D01/D04, extensão técnica:** colecção privada `registrations` relacionada com `course-editions` e `courses`, capacidade administrativa `canManageRegistrations` independente da comercial/editorial e global privado `enrollment-intake`. Sem cadastro permanente de formandos: cada inscrição conserva os dados mínimos necessários à edição; evita duplicação entre entidades e retenção permanente por arquitectura. Outbox V6 ampliada por evento/audiência, sem sistema paralelo de envio. Sem reconstrução, redesign global, LMS, pagamentos, facturação, exames, certificados automáticos ou portal de aluno.

**D06/D07, preparação técnica sem activação:** recebida, em análise, aceite (vaga por confirmar), confirmada, lista de espera condicionada, recusada, cancelada e spam/inválida. Confirmação exige operação administrativa, fundamento e verificação expressa das condições aprovadas. Recepção não consome vaga definitiva, não regista pagamento nem prova participação/certificação. Participação efectiva é registo separado e explícito. Telefone e nome são o mínimo operacional; e-mail, profissão e instituição opcionais. Esta configuração técnica continua sujeita à validação da finalidade e da minimização antes de recolha real. Não recolher documentos/anexos, dados clínicos ou marketing implícito.

A lista de espera e o registo manual externo possuem interruptores e evidências próprios, desactivados. Possíveis duplicados não são fundidos; só administrador pode documentar excepção manual após análise. Contacto WhatsApp é informação externa, sem sincronização ou inscrição automática. Não autoriza tratamento real por esses canais.

**D03/D09:** identidade V4 preservada, formulário condicionado por edição, foco/labels/feedback e CMS com separadores. Backup/restauro antes do schema, migrações aditivas e testes exclusivamente sintéticos em `ges_saude_enrollment_test`, com lotes supervisionados e disponibilidade PostgreSQL confirmada. Evidências efectivas em `auditoria/2026-12-07-inscricoes/`. O relatório distingue ensaios, limitações e resultados finais; não encerra G1–G6.

**Limites vigentes:** manter recolha pública, formulários comerciais, registo manual/lista de espera na base principal e envios externos desactivados. Sem contas fictícias na base principal, commits/pushes/deploys, serviços de sistema, contratação, acesso Gmail, indexação ou lançamento comercial. Activação futura exige finalidade/aviso/versão/retenção, responsável, regras de participação/confirmação, condições comerciais, segurança e operação aprovados, mais autorização institucional expressa. Dados, históricos, fontes e reservas anteriores preservados.
