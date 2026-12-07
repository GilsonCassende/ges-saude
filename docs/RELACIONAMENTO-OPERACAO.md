# GES-SAÚDE | Operação do relacionamento institucional

Data: 06/12/2026, Africa/Luanda. Âmbito U: Documento mestre, secção 18; pedido V6 e contactos oficiais preservados em `referencias/`. Desenvolvimento local, sem autorização de lançamento ou recolha real.

## Contactos públicos

Em **Administração → Configuração institucional**, editar telefone principal/secundário, WhatsApp, e-mail, eventuais e-mails departamentais, redes sociais, horário por dia, fuso e localização confirmada. Não preencher morada ou mapa por aproximação. Números internacionais, URLs HTTPS sem credenciais e horários coerentes são validados no servidor. Dados legais e slogan mantêm a fonte institucional existente na página Sobre nós.

Guardar rascunho conserva a versão pública anterior. Publicar requer contactos aprovados e proveniência. A página `/contactos`, os destinos `tel:`, `mailto:`, WhatsApp e rodapé recebem a mesma versão publicada na próxima requisição; não existe cache persistente destes dados. Alterações administrativas posteriores não são sobrescritas pelo integrador. A API do global, as versões e a proveniência continuam privadas. A projecção pública do servidor é explícita e não inclui notas/configuração operacional.

A integração inicial usa `scripts/integrate-contacts.ts`, com o runtime aprovado, `.env` privado e `NODE_ENV=production`. A chave `official-contacts:2026-12-06` torna a repetição inócua. Campos já preenchidos e divergentes ou arrays existentes interrompem a importação para preservar a edição administrativa. Nenhum formulário é activado pelo integrador.

WhatsApp abre uma mensagem editável; o visitante confirma o envio na aplicação. O website não lê conversas nem regista cliques como pedidos recebidos. Cursos/edições só são contextualizados a partir das consultas públicas; as seis referências históricas não são divulgadas.

## Activação futura — bloqueada nesta entrega

Em **Relacionamento → Activação de formulários**, cada uma das quatro finalidades tem um interruptor independente, desactivado por defeito. Activação exige evidência de finalidade aprovada, aviso integral e versão, política de retenção, responsável com capacidade comercial, canal aprovado, segurança e condições operacionais aprovadas. O servidor recusa configurações incompletas e revalida o responsável na recepção. Alterar o texto do aviso exige nova versão. O formulário envia a versão apresentada; se o aviso mudar entretanto, a API recusa a recepção e pede revisão da página antes de novo envio. Desactivar retira o formulário e recusa a API, sem persistir os dados do pedido ou criar outbox.

A implementação destes campos não aprova as decisões. Não activar na base principal nesta intervenção. Antes de futura activação: decisão institucional/jurídica sobre fundamento, aviso, retenção/eliminação e backups; responsáveis e canal; configuração de proxy/limites adequada à operação; ensaios e autorização expressa de recolha. Contactos oficiais não constituem autorização para notificações. Inscrições na Academia permanecem desactivadas, independentemente destes interruptores.

## Gestão de pedidos

Em **Administração → Utilizadores**, apenas o administrador pode atribuir **Capacidade de tratamento comercial**. Um editor de conteúdos sem essa capacidade não lê pedidos, notas, outbox ou relações privadas. Administradores conservam acesso de supervisão. As permissões aplicam-se à REST e Local API (`overrideAccess:false`). O serviço interno de recepção é a única via de criação e usa um contexto privado não fornecido pelo browser.

Em **Relacionamento → Pedidos comerciais**, pesquisar por referência, nome, instituição ou assunto; usar os filtros nativos Payload por tipo, estado, responsável e período de recepção. A referência pública aleatória tem 96 bits; não é credencial de consulta. Não existe endpoint de consulta pública da referência, exportação comercial, confirmação de contrato, inscrição ou pagamento.

Estados: Recebido → Em análise / Spam / Encerrado. Em análise → Em acompanhamento / Resolvido / Spam / Encerrado. Em acompanhamento → Em análise / Resolvido / Spam / Encerrado. Resolvido → Em acompanhamento / Encerrado. Spam → Encerrado. Encerrado é terminal. Os dados recebidos são imutáveis; atribuição, mudança de estado, notas e revisão de retenção acrescentam eventos com autor e data. Notas são acrescentadas pelo campo próprio; não se reescreve o histórico pelo cliente. Responsáveis só podem ser administradores ou utilizadores com capacidade comercial.

Retenção: o pedido conserva o aviso/versão/política aplicados na recepção. Não há prazo legal inventado nem eliminações automáticas de pedidos. O administrador deve documentar evidência/fundamento e marcar a eliminação como aprovada antes de eliminar. A operação elimina notas, histórico e metadados da outbox ligados ao pedido. Na mesma transacção, a tabela técnica privada `commercial_deletion_audit` conserva apenas autor administrativo, data e HMACs da referência, fundamento e política; não copia nome, canal, mensagem, notas ou texto do fundamento. Esta tabela não tem endpoint público. A política futura deve abranger também esta categoria de auditoria; não há expurgo arbitrário. O tratamento de cópias de segurança depende da política institucional futura; eliminar no CMS não apaga backups históricos. Não existem versões integrais de dados pessoais em colecção paralela.

## Segurança e recepção

`POST /api/commercial-intake`: origem exacta, JSON, leitura do corpo limitada a 16 KiB, lista de campos permitidos, tipos/formatos/tamanhos, minimização (um canal suficiente), serviço publicado, honeypot, aviso reconhecido, limites persistentes, chave idempotente e fingerprint HMAC. Não aceita anexos, estados administrativos ou conteúdo HTML executável. React apresenta texto como texto.

Sem proxy aprovado, não se confia em `X-Forwarded-For` nem `X-Real-IP`: limite conservador partilhado de cinco novos pedidos por dez minutos. Não se armazena IP bruto. A activação de produção deverá avaliar um proxy de confiança e volume real; este limite partilhado pode afectar visitantes distintos. Os buckets técnicos são removidos após vinte minutos durante novas recepções. Não é prazo de retenção de pedidos. Duplicados de conteúdo exacto são reaproveitados por 24 horas; uma chave idempotente existente mantém a referência e recusa alterações de conteúdo. HMACs ficam apenas associados ao pedido. O serviço serializa recepções com advisory lock PostgreSQL na mesma transacção da persistência/outbox, apropriado ao volume inicial. Não depende de memória de uma instância.

Erros públicos não incluem dados pessoais, SQL, segredos ou detalhes operacionais. O serviço não regista mensagens nem dados pessoais nos logs. Falhas de persistência revertem pedido e outbox; sucesso é devolvido apenas após commit. Os formulários preservam os campos em falhas recuperáveis, impedem duplo clique e mostram recepção distinta de confirmação comercial.

## Notificações

A outbox persistente armazena apenas a relação com o pedido, estado, tentativas e códigos técnicos limitados. É criada na mesma transacção, após o pedido. Não há destinatário/remetente operacional aprovado, SMTP, acesso Gmail ou executor de envio real. O endereço público é independente desta configuração.

`processTestNotification` só executa na base `ges_saude_relationship_test`. Usa adaptador injectado, bloqueio transaccional, chave estável de evento, até três tentativas, estados Pendente/Enviado/Falhado e reprocessamento controlado. O adaptador futuro deverá deduplicar essa chave: sem tal garantia, uma falha de processo após aceitação pelo fornecedor e antes do commit pode repetir a notificação. Não se promete entrega exactamente uma vez a serviços externos. Futuro executor real requer autorização, credenciais por canal seguro, destinatários privados aprovados, timeouts e ensaio de entrega/falha. Nenhum envio externo ocorre nesta entrega.

## Bases, testes e recuperação

Backup pré-schema privado, modo 0600, em `.local/backups/pre-relacionamento-2026-12-06.dump`. `scripts/relationship-database.mjs backup` cria uma base nova `ges_saude_relationship_test` e compara os dados restaurados; recusa substituir um backup/base existentes. Migrações aditivas `20261206_212047_relationship` (snapshot e tabela técnica de limites) e `20261206_220000_request_deletion_audit` (auditoria mínima de eliminações). Não usar `down` na base principal: remove dados V6.

`node scripts/relationship-environment.mjs migrate|integrate|test|start|e2e` usa exclusivamente a cópia isolada, com media de ensaio em `.local/relationship-media`, separado da biblioteca principal. Executar com o Node 24.22.3 já disponível. `RELATIONSHIP_LOT` nomeia os resultados/logs; o supervisor guarda código/sinal e aguarda fecho. Um único worker e lotes sequenciais evitam sobrecarga. Parar o servidor principal antes de iniciar a cópia na mesma origem `http://localhost:3000`, sem alargar CORS/CSRF.

Antes de retomar uma sessão interrompida, verificar `db:status` e `pg_isready` na porta local 55439. Se necessário, executar `db:start` e aguardar efectivamente a aceitação de ligações: após encerramento abrupto, a recuperação PostgreSQL pode exceder o timeout do supervisor, sem significar perda de dados. Não iniciar testes durante a recuperação; confirmar depois a preservação e a integridade. `scripts/relationship-final-suite.mjs --resume` conserva apenas os lotes anteriores concluídos com código 0, arquiva a tentativa interrompida e repete o primeiro lote incompleto.

Recuperação: parar a aplicação afectada, restaurar o dump e media correspondentes numa nova base/destino, comparar conteúdo e histórico, e só depois decidir a troca da ligação. Nunca reinicializar ou substituir a base original para ensaiar. O restauro local verificado não define RPO/RTO ou operação de produção. Pacote de auditoria exclui backups, ambientes, sessões, credenciais e dados pessoais reais.

Actualização V7 de 07/12/2026: o mesmo outbox suporta eventos privados de inscrições. Capacidade comercial só permite linhas comerciais; capacidade de inscrições só permite linhas da Academia; administradores têm supervisão. `processTestNotification` passa a reconhecer também a base isolada V7 para regressões comerciais e recusa eventos de inscrição. O executor sintético de inscrições usa essa base isolada específica. Não há envio real, fornecedor novo ou activação implícita. Procedimento V7 no manual ACADEMIA-OPERACAO.md e autoridade no Documento mestre, secção 19.
