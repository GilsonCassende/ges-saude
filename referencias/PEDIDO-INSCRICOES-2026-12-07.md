# GES-SAÚDE — V7: SISTEMA DE INSCRIÇÕES E GESTÃO ADMINISTRATIVA DE FORMANDOS

## 1. CONTEXTO E AUTORIZAÇÃO

A aplicação Ges-Saúde possui fundação tecnológica baseada em Next.js, Payload CMS, PostgreSQL, TypeScript strict e Tailwind CSS, com arquitectura monolítica modular e identidade visual própria.

Estão implementadas as páginas institucionais, serviços especializados, Academia, cursos, edições, calendário, contactos oficiais e infraestrutura de relacionamento comercial.

A intervenção V6 terminou com 83 testes E2E, 216 verificações de regras e acessos, TypeScript, ESLint, build e migrações aprovados.

Está autorizada a implementação real do sistema de inscrições e gestão administrativa de formandos.

A recolha pública de dados pessoais, as notificações externas e as inscrições comerciais permanecem desactivadas até autorização institucional.

Preservar a arquitectura, os dados, a identidade visual e as funcionalidades existentes.

Não realizar outro redesign global.

## 2. FONTES DE AUTORIDADE

Consultar:

- AGENTS.md.
- Documentação oficial do projecto.
- Briefing institucional original.
- Conteúdos institucionais e contactos oficiais recebidos.
- Manual ACADEMIA-OPERACAO.md.
- Manual RELACIONAMENTO-OPERACAO.md.
- Relatórios das intervenções V5 e V6.
- Colecções de cursos e edições existentes.
- Infraestrutura de pedidos comerciais.
- Regras de acesso, migrações e testes existentes.

Inspeccionar a implementação real antes de tomar decisões.

Não duplicar mecanismos existentes sem justificação.

## 3. OBJECTIVO

Construir um sistema profissional que permita à Ges-Saúde receber, analisar, acompanhar e confirmar inscrições nas suas formações.

Implementar:

- Inscrições associadas a edições específicas.
- Validação de disponibilidade.
- Gestão administrativa de candidatos e formandos.
- Confirmação controlada de vagas.
- Gestão de capacidade.
- Prevenção de duplicados.
- Histórico operacional.
- Protecção de dados pessoais.
- Integração com a Academia.
- Preparação de notificações futuras.
- Activação institucional controlada.

Não desenvolver um LMS, sistema de propinas, facturação, pagamentos online, exames, emissão automática de certificados ou portal de aluno.

## 4. PRINCÍPIOS DE NEGÓCIO

Distinguir rigorosamente:

1. Pedido de informação sobre uma formação.
2. Inscrição submetida.
3. Inscrição em análise.
4. Inscrição aceite.
5. Vaga confirmada.
6. Participação efectiva na formação.

Uma inscrição recebida não constitui automaticamente uma vaga reservada, pagamento confirmado ou direito a certificação.

Não inventar regras comerciais que a Direcção ainda não definiu.

Implementar mecanismos configuráveis quando tecnicamente apropriado, mantendo desactivadas as condições que dependem de aprovação institucional.

## 5. MODELO DE DADOS

Avaliar a estrutura existente e implementar uma colecção privada de inscrições relacionada com as edições de cursos.

Cada inscrição deverá suportar:

- Identificador interno.
- Referência pública não previsível.
- Curso e edição associados.
- Nome completo.
- Telefone.
- E-mail, quando aplicável.
- Profissão.
- Instituição, quando aplicável.
- Data de submissão.
- Estado administrativo.
- Responsável atribuído.
- Notas internas.
- Histórico de tratamento.
- Origem da inscrição.
- Aviso de privacidade apresentado.
- Versão do aviso.
- Política de retenção aplicável.

Utilizar minimização de dados.

Não exigir dados que não sejam necessários à finalidade.

Não solicitar bilhete de identidade, dados clínicos, documentos pessoais ou anexos nesta intervenção.

Avaliar se existe necessidade real de uma entidade autónoma de formando.

Não criar um cadastro permanente e duplicado de pessoas apenas para satisfazer uma preferência arquitectural.

Caso exista uma entidade de formando, justificar a sua necessidade, regras de deduplicação, permissões e política de retenção.

## 6. ESTADOS E TRANSIÇÕES

Definir estados administrativos coerentes, contemplando:

- Recebida.
- Em análise.
- Confirmada.
- Lista de espera, quando autorizada.
- Recusada.
- Cancelada.
- Spam ou inválida.

Definir explicitamente as transições permitidas.

Uma inscrição confirmada apenas pode resultar de uma operação autorizada e devidamente validada.

Não permitir que um visitante altere directamente o estado administrativo.

Registar alterações com autor, data, estado anterior, novo estado e fundamento quando necessário.

Não permitir manipulação indevida do histórico.

## 7. DISPONIBILIDADE DAS EDIÇÕES

Preservar a distinção existente entre publicação editorial e estado operacional.

Antes de aceitar uma inscrição, validar no servidor:

- Existência da edição.
- Publicação do curso.
- Publicação da edição.
- Aprovação institucional.
- Estado operacional.
- Período de inscrição.
- Data de encerramento.
- Condições de participação configuradas.
- Capacidade, quando limitada.
- Activação institucional da recolha.

Utilizar Africa/Luanda para as regras de negócio dependentes do horário local.

Armazenar instantes temporais de forma consistente.

Não confiar exclusivamente em valores enviados pelo browser.

Uma edição privada, cancelada, encerrada ou indisponível não deve aceitar inscrições por pedidos directos à API.

## 8. GESTÃO DE CAPACIDADE E CONCORRÊNCIA

Implementar gestão transaccional de vagas.

Distinguir inscrições recebidas de vagas efectivamente confirmadas.

Por defeito, pedidos recebidos não devem consumir automaticamente uma vaga definitiva, salvo futura regra institucional aprovada.

Garantir que duas operações simultâneas não conseguem confirmar a mesma última vaga.

Utilizar as capacidades transaccionais do PostgreSQL e os mecanismos de bloqueio ou integridade adequados.

Não depender de contadores mantidos exclusivamente no frontend.

Verificar cenários de:

- Capacidade ilimitada.
- Capacidade limitada.
- Última vaga.
- Confirmações concorrentes.
- Edição completamente preenchida.
- Cancelamento de inscrição confirmada.
- Alteração administrativa de capacidade.
- Tentativa de reduzir capacidade abaixo das vagas já confirmadas.

Não activar automaticamente uma lista de espera sem regras aprovadas.

## 9. PREVENÇÃO DE DUPLICADOS

Implementar idempotência de submissões e prevenção de inscrições duplicadas na mesma edição.

Considerar normalização dos contactos e identificadores adequados.

Não utilizar nomes de pessoas como único identificador.

Não bloquear uma pessoa de participar legitimamente em edições diferentes.

Não fundir automaticamente inscrições de pessoas diferentes com base em dados insuficientes.

Distinguir reenvio técnico, possível duplicado e nova inscrição legítima.

Não revelar a terceiros se uma determinada pessoa está inscrita numa formação.

## 10. EXPERIÊNCIA PÚBLICA DE INSCRIÇÃO

Integrar o formulário nas páginas de cursos e edições.

Implementar um percurso claro e acessível:

1. Seleccionar uma edição disponível.
2. Consultar as condições de participação.
3. Preencher os dados necessários.
4. Consultar o aviso de privacidade.
5. Confirmar a submissão.
6. Receber confirmação de recepção.

A confirmação deve explicar claramente que a vaga ainda depende de validação administrativa.

Não apresentar sucesso antes da persistência efectiva.

Implementar estados de processamento, erro recuperável, indisponibilidade e duplicação.

Não expor identificadores internos, dados administrativos ou informações privadas.

Enquanto as inscrições públicas estiverem desactivadas, apresentar apenas os canais de informação efectivamente disponíveis, incluindo o WhatsApp comercial oficial.

## 11. INTEGRAÇÃO COM WHATSAPP

Reutilizar a infraestrutura de contactos da V6.

Criar ligações contextualizadas para cursos e edições publicados.

Utilizar o número comercial centralizado no CMS.

Não enviar automaticamente informações pessoais para o WhatsApp.

Não registar um clique como inscrição recebida ou vaga confirmada.

Não apresentar inscrições por WhatsApp como sincronizadas com o painel administrativo.

Avaliar a possibilidade de registo administrativo manual de inscrições recebidas externamente.

Caso implementado, exigir permissões, origem identificada, autorização institucional para tratamento dos dados e respeito pelas mesmas regras de capacidade, duplicação e privacidade.

## 12. ACTIVAÇÃO INSTITUCIONAL CONTROLADA

Reutilizar os princípios de activação desenvolvidos na V6.

Criar configuração específica para inscrições, desactivada por defeito.

A activação efectiva deverá exigir validação no servidor de:

- Finalidade aprovada.
- Aviso de privacidade aprovado.
- Versão do aviso.
- Política de retenção.
- Responsável operacional autorizado.
- Regras de participação.
- Regras de confirmação de vagas.
- Condições comerciais aplicáveis.
- Configuração de segurança.
- Condições operacionais aprovadas.

Não reutilizar automaticamente a aprovação de formulários comerciais como aprovação de inscrições.

Uma simples alteração visual ou parâmetro enviado pelo cliente não pode activar a recolha.

Quando desactivada, a API deverá recusar submissões sem persistir dados pessoais.

Manter a activação desactivada na base principal.

## 13. GESTÃO ADMINISTRATIVA

Integrar o módulo no Payload CMS existente.

Permitir aos responsáveis autorizados:

- Consultar inscrições.
- Pesquisar candidatos.
- Filtrar por curso.
- Filtrar por edição.
- Filtrar por estado.
- Filtrar por período.
- Consultar detalhes.
- Atribuir responsáveis.
- Adicionar notas internas.
- Confirmar ou recusar inscrições.
- Cancelar inscrições.
- Consultar histórico.
- Consultar ocupação das edições.

Apresentar indicadores operacionais reais:

- Inscrições recebidas.
- Inscrições em análise.
- Vagas confirmadas.
- Vagas disponíveis, quando aplicável.
- Inscrições canceladas.

Não inventar métricas.

Não criar um segundo painel administrativo.

Organizar os dados de forma clara, evitando um formulário administrativo interminável.

Utilizar separadores, grupos de campos ou componentes adequados à estrutura existente.

## 14. PERMISSÕES ADMINISTRATIVAS

Aplicar privilégio mínimo.

Distinguir administração editorial, tratamento de pedidos comerciais e gestão de inscrições.

Não conceder automaticamente acesso a dados pessoais de formandos a todos os editores de cursos.

Definir capacidade específica para gestão de inscrições quando necessário.

Garantir que:

- Anónimos não consultam inscrições.
- Editores não autorizados não consultam dados pessoais.
- Responsáveis comerciais não obtêm automaticamente acesso aos formandos.
- Apenas utilizadores autorizados confirmam vagas.
- Apenas operações aprovadas permitem eliminar dados.
- Relações não expõem entidades privadas.
- Acesso directo por API respeita as permissões.
- Operações internas elevadas são limitadas a serviços específicos.

Testar permissões ao nível de documentos, campos, relações e operações.

## 15. SEGURANÇA E PROTECÇÃO CONTRA ABUSO

Reutilizar os mecanismos adequados da V6.

Implementar:

- Validação integral no servidor.
- Limites de tamanho das requisições.
- Validação de tipos e referências.
- Protecção contra spam.
- Rate limiting persistente.
- Idempotência.
- Protecção de origem e CSRF quando aplicável.
- Prevenção de injecção.
- Respostas sanitizadas.
- Ausência de dados pessoais em logs ou query strings.

Não copiar cegamente o limite partilhado de cinco pedidos por dez minutos utilizado na V6.

Avaliar os efeitos de visitantes simultâneos, redes institucionais e proxies.

Registar uma estratégia adequada para produção, sem confiar em cabeçalhos de origem não validados.

Não introduzir serviços pagos ou infraestrutura distribuída sem autorização.

## 16. PRIVACIDADE E RETENÇÃO

Preservar os princípios existentes de minimização e protecção de dados.

Implementar mecanismos compatíveis com a futura política institucional de retenção.

Considerar:

- Dados dos candidatos.
- Inscrições recusadas.
- Inscrições canceladas.
- Inscrições confirmadas.
- Histórico.
- Notificações.
- Backups.
- Auditoria de eliminações.

Não inventar prazos jurídicos de conservação.

Não activar eliminações automáticas sem política aprovada.

Não duplicar dados pessoais desnecessariamente em históricos ou notificações.

Não implementar exportação indiscriminada de dados pessoais.

## 17. NOTIFICAÇÕES

Preparar notificações futuras para:

- Recepção da inscrição.
- Confirmação administrativa.
- Recusa, quando aplicável.
- Cancelamento.
- Notificação do responsável institucional.

Reutilizar a arquitectura de notificações existente quando apropriado.

Não criar uma infraestrutura paralela sem necessidade.

Persistir a operação principal antes de qualquer envio.

Impedir duplicação de notificações por reenvios ou repetição da mesma transição.

Uma falha de notificação não pode provocar perda da inscrição ou confirmação inconsistente.

Manter todos os envios reais desactivados.

Utilizar adaptadores exclusivamente sintéticos em ambiente isolado.

Não solicitar passwords Gmail, contratar SMTP ou declarar envio externo operacional.

## 18. DIRECÇÃO ARTÍSTICA

Preservar a identidade visual aprovada da Ges-Saúde.

A experiência de inscrição deverá transmitir profissionalismo, clareza, confiança e rigor institucional.

Utilizar:

- Manrope.
- Instrument Serif quando editorialmente apropriado.
- Paleta oficial.
- Grelha consistente.
- Hierarquia tipográfica.
- Formulários refinados.
- Labels acessíveis.
- Estados de foco.
- Feedback contextualizado.
- Espaçamento equilibrado.
- Excelente adaptação mobile.

Evitar estética genérica de plataformas de cursos, formulários excessivamente longos, cartões desnecessários e efeitos gratuitos.

Não recolher dados através de um formulário visualmente disponível quando a funcionalidade estiver desactivada.

## 19. MIGRAÇÕES E INTEGRIDADE

Antes de modificar o schema:

- Inspeccionar a base actual.
- Criar backup privado.
- Verificar restauração numa base isolada.
- Preservar dados e históricos anteriores.

Criar migrações aditivas e versionadas.

Não reinicializar a base principal.

Preservar os sete serviços, os seis cursos históricos privados, os conteúdos institucionais e a configuração de contactos.

Preservar a infraestrutura de pedidos comerciais.

Utilizar dados sintéticos apenas numa base isolada.

Confirmar que não permanecem inscrições fictícias, formandos de teste ou activações indevidas na base principal.

## 20. PERFORMANCE

Evitar consultas repetitivas e carregamento desnecessário de dados.

Utilizar paginação, filtros no servidor e índices adequados às operações reais.

Não carregar dados pessoais em páginas públicas.

Verificar consultas relacionadas com capacidade e disponibilidade.

Considerar concorrência sem introduzir complexidade desnecessária.

Preservar os resultados de performance das páginas existentes.

Não iniciar optimizações globais especulativas.

## 21. TESTES OBRIGATÓRIOS

Executar:

- TypeScript strict.
- ESLint.
- Build.
- Migrações.
- Testes E2E.
- Testes de regras de negócio.
- Testes de permissões.
- Regressões das intervenções anteriores.

Testar especificamente:

- Inscrições desactivadas.
- Activação incompleta.
- Curso privado.
- Edição privada.
- Edição encerrada.
- Edição cancelada.
- Inscrição válida.
- Dados inválidos.
- Aviso de privacidade desactualizado.
- Reenvios.
- Duplicados.
- Concorrência.
- Última vaga disponível.
- Confirmação de vagas.
- Tentativas de ultrapassar capacidade.
- Cancelamento.
- Alterações administrativas.
- Histórico.
- Falha de notificação.
- Protecção de dados privados.
- Rate limiting.
- Acesso indevido através de API.
- Integração com WhatsApp.
- Responsividade.
- Acessibilidade.

Não enfraquecer testes anteriores.

Utilizar bases isoladas e dados exclusivamente sintéticos.

Organizar as execuções em lotes supervisionados, considerando os recursos do computador.

Aguardar confirmação efectiva da disponibilidade do PostgreSQL antes de iniciar os testes.

Registar códigos de saída e interrupções.

## 22. AUDITORIA VISUAL

Executar a aplicação real no browser.

Capturar e inspeccionar:

- Página de formação no estado institucional actual.
- Ficha de curso sintético com edição disponível.
- Formulário de inscrição sintético.
- Validação de campos.
- Confirmação de recepção.
- Estado de edição indisponível.
- Listagem administrativa.
- Detalhe de inscrição.
- Gestão de vagas.
- Confirmação administrativa.
- Histórico de tratamento.

Validar desktop, tablet e mobile.

Identificar claramente as capturas sintéticas.

Corrigir problemas objectivos antes da entrega.

## 23. CRITÉRIOS DE ACEITAÇÃO

A intervenção será considerada tecnicamente concluída quando:

- A infraestrutura de inscrições estiver implementada.
- A relação com cursos e edições estiver funcional.
- A gestão administrativa estiver operacional em ambiente de teste.
- A capacidade estiver protegida contra confirmações concorrentes.
- Os duplicados estiverem adequadamente tratados.
- As permissões estiverem verificadas.
- Os dados anteriores estiverem preservados.
- A Academia continuar funcional.
- As inscrições públicas permanecerem desactivadas.
- Não existirem dados sintéticos na base principal.
- Não existirem envios externos reais.
- Os testes relevantes passarem.
- As evidências visuais estiverem disponíveis.

## 24. RESTRIÇÕES

- Não reconstruir a arquitectura.
- Não realizar outro redesign global.
- Não inventar cursos, preços, calendários ou formadores.
- Não activar inscrições públicas.
- Não activar formulários comerciais.
- Não efectuar pagamentos.
- Não criar LMS.
- Não criar emissão automática de certificados.
- Não contratar serviços externos.
- Não aceder à conta Gmail.
- Não efectuar envios externos.
- Não expor dados pessoais.
- Não reinicializar a base de dados.
- Não realizar commits, pushes ou deploys.
- Não activar indexação.
- Não declarar aprovação comercial definitiva.

## 25. ENTREGA

Apresentar um relatório objectivo contendo:

1. Funcionalidades implementadas.
2. Modelo de dados e relações.
3. Regras de negócio.
4. Gestão de capacidade.
5. Protecção contra concorrência.
6. Fluxo de inscrição.
7. Gestão administrativa.
8. Segurança e permissões.
9. Mecanismos de activação.
10. Notificações.
11. Migrações e preservação dos dados.
12. Resultados dos testes.
13. Limitações.
14. Decisões institucionais pendentes.
15. Procedimento de futura activação.
16. Evidências visuais.

Actualizar pontualmente a documentação e o manual de operação da Academia.

Preparar um ZIP de auditoria com relatório, capturas, resultados dos testes e código essencial do recorte implementado.

Excluir credenciais, segredos, ficheiros de ambiente, sessões, backups e dados pessoais reais.

Verificar a integridade do ZIP.

## 26. INSTRUÇÃO FINAL

Implementar directamente na aplicação real.

Não te limites a produzir documentação ou recomendações.

O objectivo é entregar um sistema profissional, seguro e sustentável de gestão de inscrições, capaz de suportar a actividade formativa real da Ges-Saúde quando as respectivas condições institucionais e comerciais forem aprovadas.