# GES-SAÚDE | Operação da Academia

Actualização vigente: 07/12/2026. O capítulo «Inscrições V7 — operação local com recolha desactivada» documenta a infraestrutura autorizada no Documento mestre, secção 19. Os capítulos datados anteriores conservam a evolução histórica.

Data: 05/12/2026. Âmbito autorizado e autoridade: Documento mestre, secção 17. Fonte institucional: briefing v1.0, secção 5 (p. 4); conversão e técnica nas secções 12–14 (pp. 6–7). Esta documentação descreve a implementação local; a preparação das inscrições abaixo é uma proposta técnica para futura aprovação, sem recolha activa.

## Conteúdo e publicação

Em **Academia → Cursos**, criar nome e slug estável. Os separadores Apresentação, Programa e SEO e publicação organizam resumo, descrição, área, imagens, objectivos, competências, destinatários, requisitos, módulos, horas, metodologia, modalidades, certificação/declaração, entidade e perguntas frequentes. Campos não recebidos são omitidos no website. A formulação da certificação exige evidência institucional; o CMS não confere acreditação.

Editores podem preparar e guardar rascunhos e consultar histórico. Só administradores aprovam e publicam, incluindo alterações de documentos já publicados. Publicar requer resumo, descrição, área, aprovação, fonte e evidência. Para apresentação pública, seleccionar também visibilidade Pública. Privado e Arquivado mantêm o registo e histórico sem exposição pública. Um rascunho posterior conserva a versão pública anterior até publicação. Alterar o slug requer um trabalho explícito de redireccionamentos; não é permitido silenciosamente.

Em **Academia → Edições de cursos**, criar uma edição para um curso publicado e aprovado. Cada edição tem calendário, horário com fuso explícito, modalidade prevista no curso, local/plataforma, formadores autorizados e condições próprias. Não inserir credenciais ou links privados de aulas em campos públicos. Publicar exige datas de início/término, horário, modalidade e local/plataforma. O curso associado é estável. A sucessão de edições não altera o programa pedagógico do curso.

O separador Participação organiza abertura/prazo de inscrição, capacidade opcional, contador interno de confirmações, investimento, taxa, moeda e condições de pagamento/participação/cancelamento. Não existem valores comerciais predefinidos. AOA aparece primeiro na lista de moedas; seleccionar explicitamente a moeda. Zero é um valor explícito, não ausência de informação. Não é assumido que a taxa esteja incluída ou acresça ao investimento; essa relação deve ser explicada nas condições oficiais.

Datas são armazenadas como instantes ISO; o horário textual deve informar o fuso aplicável. A interface pública apresenta datas em Africa/Luanda, incluindo aviso de consulta do fuso de cada edição. O prazo de inscrição inclui hora explícita de Angola, coerente com o instante usado no cálculo. O editor deve conferir a hora após a introdução no painel, cuja selecção de data/hora segue o navegador.

## Regras de estado

Publicação editorial (`_status` e visibilidade) é independente do estado operacional: planeada, período de inscrição aberto, inscrições encerradas, em realização, concluída e cancelada. Cancelada e concluída são terminais; criar outra edição para nova actividade. O administrador pode corrigir dados, conservando o estado terminal e histórico.

O estado efectivo é calculado a cada leitura: cancelamento prevalece; término ou conclusão indicam concluída; início ou realização indicam em realização; encerramento explícito, prazo expirado ou capacidade preenchida impedem disponibilidade. A janela só existe se a edição estiver operacionalmente aberta, a data de abertura tiver chegado e as condições estiverem completas. No instante exacto do prazo, a disponibilidade encerra. Uma janela futura permanece planeada.

A abertura exige janela de inscrição, investimento e taxa explícitos, moeda, condições de pagamento e participação, política de cancelamento e identificação de formadores. Datas invertidas, prazo posterior ao início, abertura posterior/igual ao prazo, valores negativos ou não finitos, mais de duas casas monetárias, capacidade não inteira/positiva e contador não inteiro/negativo ou superior à capacidade são recusados no servidor, incluindo em rascunhos. Estado em realização deve coincidir com as datas e conclusão não pode preceder o término. Modalidade publicada deve estar prevista no curso.

**Recolha desactivada:** mesmo uma janela temporal válida é apresentada como «Período previsto de inscrição», com indicação de canal ainda indisponível. Não há formulário, submissão ou confirmação de vaga. O contador interno não é um sistema de inscrições e não autoriza operação comercial. Não são anunciados lugares restantes a partir de contagens não aprovadas.

## Consultas e privacidade

Leitura pública exige documento publicado, aprovado e com visibilidade pública. Edições exigem também curso nestas condições; retirar/arquivar o curso retira as suas edições das consultas públicas. Isto aplica-se à API e à Local API com `overrideAccess:false`, não apenas ao HTML. Versões, proveniência, referências privadas, notas internas e contador de confirmações não são públicos. Media sem autorização é removido também em relações com depth=0, evitando exposição dos IDs. GraphQL permanece desactivado.

As páginas usam projecções públicas explícitas, pesquisa e filtros no servidor, paginação de 12 resultados e profundidade limitada. O filtro de disponibilidade identifica cursos através de páginas de IDs de edições, sem carregar conteúdos completos. O catálogo distingue próximas edições/em realização, anteriores e canceladas; não promete inscrições funcionais. O calendário usa as mesmas edições e relações. Não existe uma cópia estática dos programas publicados.

As leituras React são memorizadas só dentro do pedido. Páginas dinâmicas reavaliam publicação e tempo em cada pedido, evitando cache persistente de inscrições. Não há polling, carregamento integral de fichas ou biblioteca de calendário adicional. O sitemap continua vazio enquanto `ALLOW_INDEXING` não for aprovado/activado. Quando autorizado no futuro, as consultas que o alimentam mantêm os filtros públicos e paginação.

## Migração e recuperação local

Backup privado pré-schema: `.local/backups/pre-academia-2026-12-05.dump`, modo 0600. Migração aditiva `20261205_212733_academy`, com snapshot versionado. O `up` cria novas tabelas/enums/relações de bloqueios; não reescreve conteúdo institucional ou serviços. O `down` remove dados da Academia e não deve ser executado na base principal sem plano e autorização específicos.

Ensaio: `node scripts/academy-database.mjs restore`, `node scripts/academy-environment.mjs migrate`, `node scripts/academy-database.mjs verify`. O primeiro comando cria uma base de nome fixo e recusa conflito; nunca elimina bases existentes. A comparação SHA-256 considera todas as colunas/linhas das tabelas de conteúdo/histórico anteriores; exclui migrações, bloqueios e preferências operacionais. Os hashes ficam na auditoria, sem exportar o conteúdo privado.

Integração: executar com `NODE_ENV=production`, o Node aprovado e ambiente `.env` o ficheiro `scripts/integrate-academy.ts`. Transacção única, chave de origem única por curso, seis rascunhos, zero edições. A repetição não altera documentos/versões existentes; conflito de origem aborta e preserva tudo. Não substitui futuras alterações editoriais. Fonte de nomes: briefing p. 4. As áreas atribuídas aos rascunhos são classificações editoriais por tema, sujeitas à mesma validação; não constituem oferta aprovada. A referência histórica a 30 horas é preservada no PDF e não é importada como carga actual aprovada.

Recuperação prevista: parar o servidor local afectado; restaurar o dump numa **nova** base de recuperação; conferir hashes, conteúdos e versões; seleccionar essa base apenas após verificação, mantendo a base original para investigação. Restaurar também media a partir da cópia que lhe corresponde quando existam alterações de ficheiros. Esta intervenção não remove media oficial. O restauro isolado executado não estabelece SLA, RPO/RTO nem operação de produção aprovada.

## Preparação histórica V5 de inscrições — substituída no recorte técnico pela V7

Registo histórico de 05/12/2026. A infraestrutura foi posteriormente autorizada e implementada na V7 abaixo; a recolha real permanece desactivada. Proposta original, dependente de D06/D07/V12/V13:

| Aspecto | Estrutura proposta e decisão necessária |
| --- | --- |
| Dados mínimos | Nome, edição, um canal de contacto validado (e-mail ou telefone conforme processo aprovado); profissão/instituição só se necessários à elegibilidade. Sem documentos, dados clínicos, bancários ou marketing implícito. |
| Relações | Inscrição privada → edição; a edição determina o curso. Guardar versão dos termos/aviso aplicáveis e data da recepção. Não confiar num preço ou estado enviado pelo browser. |
| Estados | Recebida → em validação → confirmada ou recusada; cancelada com motivo mínimo. «Recebida» nunca reserva ou confirma vaga por si. Autoridades e transições dependem de aprovação operacional. |
| Validação | Limites de tamanho, normalização, formatos e regras no servidor, edição pública e janela efectiva, elegibilidade e condições comerciais aprovadas. Erros associados aos campos; mensagens sem eco de dados sensíveis. |
| Duplicação | Chave idempotente única por submissão e unicidade edição/contacto normalizado conforme regra aprovada; reenvio devolve a mesma recepção sem duplicar. Não bloquear outra edição pelo mesmo contacto. |
| Capacidade | Confirmar em transacção PostgreSQL com bloqueio da edição e contagem/reserva atómica; teste concorrente para última vaga. Contador interno desta fase não substitui essa transacção. Lista de espera/reserva temporária só após decisão. |
| Spam | Limites por origem/janela com retenção mínima, honeypot acessível e controlo servidor. Desafio externo só após necessidade demonstrada e aprovação do fornecedor/dados. |
| Privacidade | Colecção sem acesso anónimo a leitura/listagem/actualização/versões, papéis comerciais próprios aprovados, minimização e registo de operações sem conteúdo pessoal em logs. Validar fundamento jurídico, aviso, direitos e localização/fornecedores. |
| Retenção | Responsável e prazo por finalidade aprovados antes de activar; expurgo verificável e tratamento coerente de backups. Não se inventa prazo legal. |
| Notificações | Recepção persistida antes do envio; outbox restrita e tentativas limitadas/idempotentes. Falha de e-mail não apaga pedido nem gera confirmação falsa. Fornecedor/destino oficial e canais de alerta pendentes. |
| Confirmação | Acção administrativa autorizada verifica elegibilidade, capacidade e condições/pagamento manual quando aplicável. Mensagens separam pedido recebido, em validação e vaga confirmada. Não há pagamento online. |

Critérios antes de activar: termos comerciais e cancelamento, aviso e retenção juridicamente aprovados, contactos/destinos e responsáveis, testes concorrentes/idempotência/spam/falha de notificação/recuperação, permissões e consentimento quando aplicável, aceite institucional. Nenhuma tabela de dados pessoais nem endpoint foi criado por esta proposta.

O servidor isolado usa a mesma origem do build (localhost:3000); parar o servidor principal antes do ensaio e alternar apenas a ligação privada à base. Não executar ambos simultaneamente na mesma porta, nem alargar CORS/CSRF para acomodar uma origem de teste diferente.

O executor isolado regista código de saída e sinais em JSON. `ACADEMY_LOG_FILE` permite transmitir e guardar a saída; `ACADEMY_STATUS_FILE` escolhe o ficheiro de estado por lote. Aguardar o encerramento dos streams do filho e o relatório final antes de contar o lote como concluído. Para execuções prolongadas neste ambiente, usar terminal supervisionado com PTY e acompanhar o processo; a origem dos encerramentos 143 observados é descrita no relatório da auditoria, sem os converter em testes aprovados.


Actualização de 06/12/2026: os contactos oficiais foram recebidos e integrados no âmbito V6 (Documento mestre, secção 18). Academia e fichas publicadas encaminham pedidos de informação pelo WhatsApp; este contacto não activa inscrições ou reserva vagas. A infraestrutura comercial partilha princípios de segurança/outbox com futuras inscrições, mas não é um sistema de inscrições. Os registos anteriores de ausência de contactos são históricos.

## Inscrições V7 — operação local com recolha desactivada

Data: 07/12/2026, Africa/Luanda. Autoridade: Documento mestre, secção 19, pedido integral V7. Os capítulos anteriores descrevem a evolução V5/V6; este capítulo substitui apenas a preparação técnica das inscrições. A infraestrutura existe; a base principal não está autorizada a receber inscrições reais.

### Dados, acesso e pesquisa

Em **Administração → Utilizadores**, apenas administrador atribui **Capacidade de gestão de inscrições (dados pessoais)**. É independente de edição de cursos e tratamento comercial. Administradores têm supervisão; restantes editores/comerciais não obtêm acesso aos formandos por herança. A criação inicial de conta mantém o procedimento local seguro existente, sem credencial predefinida.

Em **Academia → Inscrições**, a lista mostra referência, nome, edição, estado, responsável e recepção. Pesquisa por referência/nome/telefone/e-mail/instituição; filtros Payload por curso, edição, estado e período de recepção. Paginação e filtros são executados no servidor. A referência pública tem 128 bits aleatórios, não é credencial de consulta e não existe consulta pública por referência. Não há cadastro permanente de pessoas ou exportação de dados pessoais criada nesta intervenção.

Separadores: **Candidato e edição**, **Tratamento**, **Histórico**, **Privacidade e retenção**. Curso é determinado pela edição. Nome e telefone são necessários ao contacto operacional; e-mail, profissão e instituição são opcionais. Números angolanos de nove dígitos normalizam para +244; internacionais preservam o indicativo. Sem anexos, BI, dados clínicos, bancários ou marketing implícito. Dados da recepção são imutáveis; correcções materiais exigem procedimento aprovado e, quando necessário, cancelamento e novo registo fundamentado, sem apagar o anterior por rotina.

### Estados e confirmação

| Estado actual | Próximos estados permitidos |
| --- | --- |
| Recebida | Em análise, Cancelada, Spam/inválida |
| Em análise | Aceite, Lista de espera autorizada, Recusada, Cancelada, Spam/inválida |
| Aceite — vaga por confirmar | Em análise, Confirmada, Lista de espera autorizada, Recusada, Cancelada |
| Lista de espera | Em análise, Aceite, Recusada, Cancelada |
| Vaga confirmada | Cancelada |
| Recusada / Cancelada / Spam | Terminais |

Guardar o mesmo estado não cria uma nova transição/notificação. Notas só se acrescentam através de **Adicionar nota interna**. Estado anterior/novo, autor administrativo, data e fundamento são acrescentados pelo servidor; substituir arrays no browser/API não reescreve o histórico. Notas e histórico concorrentes são preservados a partir da leitura após bloqueio.

Para confirmar: analisar a candidatura, passar a **Aceite**, seleccionar **Vaga confirmada**, registar **Fundamento da decisão** e assinalar a verificação das regras de participação, confirmação e condições comerciais aplicáveis. Guardar. O servidor revalida activação, responsável, curso/edição publicados/aprovados, janela, condições e capacidade. Fundamento também obrigatório em recusa, cancelamento e spam. Não assinalar um pagamento, contrato ou direito a certificado por inferência: este módulo não gere esses processos.

**Participação efectiva** permanece «Não registada» até uma operação humana explícita, com fundamento, vaga confirmada e início da edição. Cancelar não inventa nem elimina um registo de presença passado. Não existe LMS, avaliação ou emissão de certificado.

### Capacidade e duplicados

Em **Academia → Edições → Participação**, a **Contagem legada anterior ao módulo de inscrições** conserva o contador V5; não altera inscrições. A capacidade considera esta contagem mais as vagas confirmadas pelo V7. O contador V7 é protegido e actualizado transaccionalmente a partir dos registos confirmados. O resumo mostra recebidas no estado actual, em análise, confirmadas, canceladas e vagas disponíveis, ou ausência de limite. Não somar recebidas e confirmadas como pessoas distintas nem confundir contagens por estado com acumulados históricos.

Recebida, Em análise, Aceite e Lista de espera não consomem vagas definitivas. Confirmação e cancelamento partilham bloqueio por edição com alterações de capacidade; o PostgreSQL verifica a restrição de lotação. A última vaga só pode ser confirmada por uma operação concorrente. Reduzir capacidade abaixo da ocupação é recusado; não usar SQL manual para contornar esta regra. Uma edição/curso com inscrições não pode ser eliminado; usar os estados/visibilidade apropriados.

Uma chave idempotente conserva a mesma recepção; repetir a chave com outro conteúdo é recusado. A chave tem de permanecer estável após falha de rede e muda quando o visitante altera os dados. Contacto normalizado já associado à mesma edição é um possível duplicado, não prova de identidade. A resposta pública não revela a inscrição anterior, estado ou referência. Não se fundem pessoas. O mesmo contacto pode candidatar-se noutra edição. Contactos partilhados ou nova candidatura legítima após estado terminal exigem revisão humana; só administrador pode criar excepção manual com **Fundamento para novo registo após revisão de possível duplicado**, ficando um evento de revisão no histórico.

### Activação futura e registo manual

Em **Academia → Activação de inscrições**, manter tudo desligado na base principal. Este global tem aprovação independente da V6. Activação requer cumulativamente finalidade aprovada, aviso integral/versão, política de retenção, responsável com capacidade de inscrições, regras de participação e confirmação, condições comerciais, segurança e operação aprovadas. O servidor revalida também a conta do responsável na recepção/confirmação; revogar a capacidade bloqueia novas recepções. Alterar o aviso exige versão nova; condições da edição/regras têm uma versão derivada, revalidada a cada submissão para evitar aceitar termos antigos.

O interruptor **Autorizar lista de espera administrativa** exige regras próprias e não é accionado por lotação. O interruptor **Autorizar registo administrativo de inscrições externas** exige aprovação de tratamento externo e não activa automaticamente o canal WhatsApp. No registo manual, escolher edição, origem externa, dados mínimos, evidência de autorização e confirmar que o aviso e condições actuais foram efectivamente comunicados. Não converter mensagens antigas em inscrições sem autorização. Aplicam-se as mesmas regras de disponibilidade, duplicação, privacidade e confirmação; o registo começa sempre Recebida.

Sequência de futura activação: obter decisão institucional/jurídica e responsáveis; validar oferta efectiva e condições de cada edição; aprovar aviso, fundamento jurídico e retenção de todas as categorias; conferir operação, acessos, proxy e limites com volume real; repetir ensaios isolados e restauro; documentar autorização expressa de recolha; só então configurar/publicar o recorte aprovado e verificar o percurso. SMTP/envios reais e lançamento/indexação são decisões distintas; nenhum é activado por este interruptor.

### Segurança, rede e limites

`POST /api/enrollment-intake`: origem exacta, JSON até 8 KiB, leitura em fluxo limitada, lista de campos/tipos/referências, validação integral e honeypot. Usa sessão anónima aleatória assinada, cookie HttpOnly/SameSite=Strict (Secure em HTTPS), criada por GET da mesma rota; não contém nome, contacto ou ID administrativo. Dados pessoais são enviados só no corpo POST, sem query strings. Referência e resultado só são devolvidos após commit. Não existe autorização baseada em parâmetros visuais do cliente.

A estratégia técnica de teste usa limite persistente de 12 tentativas por sessão em 15 minutos, 6 por contacto em 15 minutos e tecto global de 240 em 10 minutos. São limites técnicos configurados no código, sem valor de capacidade comercial aprovado. Visitantes de uma mesma rede têm sessões distintas; não se repete o bucket partilhado de cinco da V6. Não há confiança em X-Forwarded-For/X-Real-IP. Um bot pode renovar sessões e partilhar contactos; o tecto global limita a persistência mas não prova resistência a ataque distribuído. Antes de produção, validar o proxy efectivo e tráfego/NAT institucional, ajustar limites e protecção de perímetro com evidência, sem contratar automaticamente fornecedor. Buckets HMAC expiram após 30 minutos durante recepções; não são prazos de retenção de candidaturas.

Os erros não devolvem dados enviados, SQL ou segredos; logs do serviço não copiam contactos. A assinatura/HMAC depende do segredo privado existente; uma rotação exige planeamento para idempotência/deduplicação e sessões. REST, Local API com `overrideAccess:false`, campos e relações preservam as capacidades; elevações ficam nos serviços específicos.

### Notificações e retenção

Outbox V6 partilhada: eventos de recepção (candidato e responsável), confirmação, recusa e cancelamento (candidato), com relação privada, chave de evento/audiência, estado, tentativas e código sanitizado. Não duplica nome/contacto/aviso/nota. Repetir a mesma transição não cria evento. A relação principal e as notificações persistem na mesma transacção; uma falha de persistência reverte ambas. Após commit, uma falha de adaptador preserva a inscrição/vaga. Não há SMTP, Gmail, destinatário externo ou envio de produção. O executor sintético V7 recusa outras bases, usa bloqueio e até três tentativas. Um fornecedor futuro deverá deduplicar a chave do evento para lidar com falha entre aceitação externa e commit; não se promete entrega exactamente uma vez.

Aviso, versão, condições e política aplicados ficam associados à inscrição. Nenhum prazo jurídico é inventado, nenhuma eliminação automática está activa. Revisão de retenção acrescenta evento. Só administrador pode aprovar eliminação, com fundamento, após estado terminal Recusada/Cancelada/Spam. A operação elimina notas, histórico e outbox, preservando auditoria mínima privada com autor/data/HMACs de referência/fundamento/política, sem contactos ou cópia do conteúdo. A futura política deve abranger candidatos, confirmados, recusados/cancelados, histórico/notificações, auditoria e backups. Apagar no CMS não apaga cópias históricas; recuperar um backup exige reaplicar eliminações autorizadas e manter envios bloqueados.

### Migrações, ensaios e recuperação

Backup privado anterior ao schema: `.local/backups/pre-inscricoes-2026-12-07.dump`, modo 0600; restauro verificado em nova base `ges_saude_enrollment_test`. Migrações `20261207_202635_enrollment` e `20261207_213000_enrollment_integrity`, aditivas. A primeira inclui snapshot Payload; a segunda inclui índices compostos, restrições e tabelas técnicas. Não executar `down` na base principal por rotina. Restauro é sempre para nova base, seguido de conferência de hashes/conteúdos/estados, sem substituir silenciosamente a original. Este ensaio local não define RPO/RTO de produção.

Runtime aprovado existente: Node 24.22.3 do ambiente do projecto. Primeiro confirmar disponibilidade com `pg_isready` no cluster local. `scripts/enrollment-environment.mjs` selecciona exclusivamente a base/media isolados, sem alterar `.env`. Acções: `migrate`, `test` (regras V7), `e2e`, `academy`, `relationship`, `foundation`, `institutional`, `services`, `start`. Usar um lote pesado de cada vez. `ENROLLMENT_LOT` distingue os registos; `scripts/enrollment-run.mjs` guarda código/sinal e tempos. O servidor/testes partilham a origem localhost:3000; parar o servidor principal antes de servir a cópia, sem alargar CSRF/CORS. Dados, contas, activações e notificações sintéticas são limpos no fim dos cenários. Evidências e interrupções efectivas ficam no relatório V7; não contar um processo interrompido como aprovado.
