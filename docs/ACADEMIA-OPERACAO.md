# GES-SAÚDE | Operação da Academia

Data: 05/12/2026. Âmbito autorizado e autoridade: Documento mestre, secção 17. Fonte institucional: briefing v1.0, secção 5 (p. 4); conversão e técnica nas secções 12–14 (pp. 6–7). Esta documentação descreve a implementação local; a preparação das inscrições abaixo é uma proposta técnica para futura aprovação, sem recolha activa.

## Conteúdo e publicação

Em **Academia → Cursos**, criar nome e slug estável. Os separadores Apresentação, Programa e SEO e publicação organizam resumo, descrição, área, imagens, objectivos, competências, destinatários, requisitos, módulos, horas, metodologia, modalidades, certificação/declaração, entidade e perguntas frequentes. Campos não recebidos são omitidos no website. A formulação da certificação exige evidência institucional; o CMS não confere acreditação.

Editores podem preparar e guardar rascunhos e consultar histórico. Só administradores aprovam e publicam, incluindo alterações de documentos já publicados. Publicar requer resumo, descrição, área, aprovação, fonte e evidência. Para apresentação pública, seleccionar também visibilidade Pública. Privado e Arquivado mantêm o registo e histórico sem exposição pública. Um rascunho posterior conserva a versão pública anterior até publicação. Alterar o slug requer um trabalho explícito de redireccionamentos; não é permitido silenciosamente.

Em **Academia → Edições de cursos**, criar uma edição para um curso publicado e aprovado. Cada edição tem calendário, horário com fuso explícito, modalidade prevista no curso, local/plataforma, formadores autorizados e condições próprias. Não inserir credenciais ou links privados de aulas em campos públicos. Publicar exige datas de início/término, horário, modalidade e local/plataforma. O curso associado é estável. A sucessão de edições não altera o programa pedagógico do curso.

O separador Participação e investimento organiza abertura/prazo de inscrição, capacidade opcional, contador interno de confirmações, investimento, taxa, moeda e condições de pagamento/participação/cancelamento. Não existem valores comerciais predefinidos. AOA aparece primeiro na lista de moedas; seleccionar explicitamente a moeda. Zero é um valor explícito, não ausência de informação. Não é assumido que a taxa esteja incluída ou acresça ao investimento; essa relação deve ser explicada nas condições oficiais.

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

## Preparação futura de inscrições — não activada

Proposta técnica, dependente de D06/D07/V12/V13:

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
