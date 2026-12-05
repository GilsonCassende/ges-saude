# GES-SAÚDE — Fundação da Academia e gestão de formações

Intervenção local autorizada em 05/12/2026 pelo utilizador/responsável. Arquitectura e identidade digital V4 preservadas. Este relatório distingue a implementação e as verificações técnicas da aprovação da oferta comercial e do lançamento do website.

## 1. Resultado e âmbito

Implementadas a área pública de Formação, fichas dinâmicas de cursos e calendário, com gestão de cursos e edições no Payload existente. Pesquisa, filtros e paginação funcionam no servidor, incluindo sem JavaScript. A composição sem oferta mantém informação institucional útil, sem cartões fictícios ou filtros vazios.

A base principal contém apenas seis referências históricas em rascunho privado, aprovação pendente, sem carga horária ou programa curricular inventado, sem condições comerciais e sem edições. Nenhum curso histórico foi publicado como activo. Não existe recolha pública de dados pessoais, endpoint de inscrição, pagamento online ou LMS. O canal de inscrição permanece indisponível mesmo numa edição cujo período temporal seja válido.

Não foram efectuados commits, pushes, deploys, contratação, instalação de serviços ou alterações globais. A indexação pública continua desactivada. A execução não declara o website integralmente concluído nem encerra G1–G6.

## 2. Fontes e rastreabilidade

- Pedido integral preservado em `referencias/PEDIDO-ACADEMIA-2026-12-05.md`; decisão e limites no Documento mestre, secção 17, com responsável, data e evidência.
- Briefing institucional original v1.0, secção 5, p. 4: programas históricos, informação pedagógica/comercial e catálogo; secções 12–14, pp. 6–7: CMS, conversão, dados e técnica. O PDF permanece intacto; hash na evidência de fontes.
- Conteúdos oficiais recebidos em 03/12 e 04/12, implementação e relatório de serviços: mantêm os respectivos âmbitos e reservas, sem inferir validação de oferta activa, parcerias, certificações ou fotografias.
- Tipos, migrações, regras de acesso e testes existentes consultados e preservados. Os documentos derivados e a implementação não atribuem aprovação à Direcção sem prova.

A classificação temática dos rascunhos é editorial e pendente de validação. Os nomes provêm da fonte; a referência antiga a 30 horas não foi convertida em carga actual aprovada. Não se publicam parceiros ou direitos de marcas a partir da simples menção no briefing.

## 3. Páginas e integração

| Rota | Comportamento |
| --- | --- |
| `/formacao` | Abertura institucional, áreas de capacitação, catálogo público paginado, pesquisa por nome/resumo/descrição, filtros de área/modalidade/disponibilidade, calendário e formação à medida. Sem conteúdos públicos, omite pesquisa/filtros e apresenta informação útil. |
| `/formacao/{slug}` | Apenas curso publicado/aprovado/público; ficha, campos opcionais, módulos, media autorizado, edições/condições e FAQ. Rascunho ou inexistente devolve HTTP 404 ao anónimo. |
| `/formacao/calendario` | Edições públicas em ordem cronológica, curso, datas, horário/fuso, modalidade, local, estado efectivo e condições. Filtros, paginação e alternativa quando não há resultados ou edições. |

Cabeçalho, menu mobile e rodapé usam a rota dedicada. A secção de formação da homepage encaminha para a Academia. O serviço Formação e Capacitação liga à nova área, e a Academia liga ao serviço. Os restantes destinos foram preservados. O sitemap mantém a exclusão de indexação e, para uma activação futura autorizada, consulta apenas cursos públicos em páginas de IDs/slugs.

A composição usa Manrope e Instrument Serif, paleta, superfícies e grelha existentes: abertura editorial, directório de programas, módulos numerados e calendário em lista. Sem biblioteca de calendário, dependência adicional, fotografia fictícia, estrelas, resultados ou preços inventados. As evidências preenchidas são identificadas como exclusivamente sintéticas.

## 4. Modelo e administração

**Cursos (`courses`):** nome oficial, slug único estável, área, resumo, descrição, objectivos, competências, destinatários, pré-requisitos, módulos, carga horária, metodologia, modalidades, certificação/declaração, entidade formadora, imagens autorizadas, FAQ, SEO, visibilidade, aprovação, proveniência e notas. Separadores Apresentação, Programa e SEO e publicação. Rascunhos e histórico nativos, com até 30 versões por documento novo.

**Edições (`course-editions`):** relação estável com o curso, designação, início/término, horário/fuso, modalidade, local/plataforma, formadores autorizados, abertura/prazo de inscrição, vagas opcionais, contador interno, investimento, taxa, moeda, condições de pagamento/participação/cancelamento, estado operacional e controlo editorial independente. Separadores Calendário, Participação e investimento e Estado e publicação. Histórico próprio, até 30 versões por edição. Não se duplica o programa em cada edição.

Editores preparam rascunhos e consultam histórico. Apenas administradores aprovam e publicam, incluindo alterações de documentos publicados. Publicação exige origem e evidência; curso exige área, resumo e descrição. Edição publicada exige curso público/aprovado, modalidade aplicável, calendário, horário e local/plataforma. A visibilidade Privado ou Arquivado retira o conteúdo da leitura pública, conservando o histórico. A edição de contactos/configuração institucional privada não foi aberta.

Manual de operação e desenho futuro das inscrições em `docs/ACADEMIA-OPERACAO.md`. O primeiro acesso administrativo continua a usar o bootstrap seguro existente; não foram criadas credenciais permanentes ou predefinidas nesta intervenção.

## 5. Regras de negócio e segurança

- Publicação editorial e disponibilidade operacional são dimensões diferentes. Estados de edição: planeada, período aberto, encerrada, em realização, concluída e cancelada. Concluída/cancelada são terminais; outra actividade requer nova edição.
- O estado efectivo considera cancelamento, início/término, encerramento explícito, prazo, abertura, capacidade e condições. Prazo exacto encerra disponibilidade. Um estado manual antigo não mantém uma edição aberta depois das datas.
- Datas invertidas, abertura igual/posterior ao prazo, prazo posterior ao início, preços negativos/não finitos ou com mais de duas casas, capacidade fraccionada/não positiva e confirmações inválidas/superiores à lotação são recusados no servidor, incluindo rascunhos.
- A abertura exige janela de inscrição, formadores e condições comerciais completas, incluindo investimento/taxa explícitos, moeda, pagamento, participação e cancelamento. Zero deve ser indicado explicitamente. AOA é a primeira opção, sem valor comercial predefinido. As condições devem explicar a relação entre taxa e investimento; não é somada ou inferida.
- «Em realização» deve coincidir com o intervalo de datas e «Concluída» não pode preceder o término. Modalidade publicada tem de estar prevista no curso. A hora do prazo é apresentada explicitamente no fuso de Angola.
- Mesmo uma janela válida é descrita como «Período previsto de inscrição», com indicação de canal indisponível. Não constitui inscrição, reserva ou confirmação de vaga.
- Acesso público exige publicação, aprovação e visibilidade pública. As edições exigem também essas condições no curso, inclusive em acesso directo por ID e relações. GraphQL continua desactivado.
- Versões, proveniência, notas, referências privadas e contador de confirmações não são públicos. Imagens sem autorização são removidas também em depth=0; nem os IDs ficam expostos. Consultas públicas da Local API usam `overrideAccess:false`.

As páginas usam projecções explícitas, profundidade limitada, paginação de 12 resultados e filtros no servidor. O catálogo não carrega fichas integrais para filtrar disponibilidade: consulta páginas de IDs de edições. A contagem que decide a presença de filtros no calendário não carrega condições ou programas. O catálogo não solicita imagens e cada detalhe carrega apenas as autorizadas. A memorização React limita-se ao pedido; páginas dinâmicas reavaliam publicação e tempo sem cache persistente de disponibilidade.

## 6. Migração e integridade

Migração aditiva `20261205_212733_academy`, com snapshot e registo no índice. Cria tabelas, enums, relações, arrays e versões da Academia; acrescenta relações de bloqueios do CMS. O `up` não reescreve páginas, serviços ou conteúdo institucional. `push:false` mantido. O `down` elimina dados da Academia e não está autorizado como procedimento de rotina na base principal.

Backup privado pré-schema: `.local/backups/pre-academia-2026-12-05.dump`, modo 0600, excluído do ZIP. Restaurado em `ges_saude_academy_test`; migração executada primeiro nessa cópia. As comparações de todas as colunas e linhas das tabelas anteriores de conteúdo/histórico confirmaram preservação na cópia e na base principal. Migrações, preferências e bloqueios operacionais não integram a comparação de conteúdo. Evidências contêm hashes, sem exportar o conteúdo privado.

A integração dos seis programas usa transacção e chave única de origem por curso. Não sobrescreve futuras alterações editoriais; conflito de origem aborta. A repetição comparou as tabelas da Academia e versões sem alterações. Zero edições foram criadas. Testes de escrita executados exclusivamente na cópia; a base principal não foi reinicializada nem usada para cenários sintéticos. A retenção de versões das colecções anteriores não foi modificada.

O ensaio de restauro local não estabelece SLA, RPO/RTO ou operação de recuperação em produção. O procedimento documentado restaura primeiro numa nova base e exige conferência antes de trocar a ligação.

## 7. Inscrições futuras e pendências

Preparada a estrutura técnica em documentação: dados mínimos, inscrição privada ligada à edição, estados recebida/em validação/confirmada/recusada/cancelada, validação servidor, chave idempotente e prevenção de duplicados por edição, confirmação transaccional de capacidade, spam, acesso restrito, aviso/retenção, outbox e falhas de notificação, confirmação administrativa. Não foi criada tabela de dados pessoais nem endpoint público por esta proposta.

Antes da activação, a Ges-Saúde deve aprovar oferta efectiva, direitos dos programas e imagens, programas completos, formadores, calendário, preços/condições, confirmação de vagas, canais e responsáveis, fundamento/aviso de tratamento e retenção, fornecedor/destino de notificações e processo comercial. Contactos oficiais continuam pendentes. Permanecem as reservas institucionais anteriores sobre laboratório, geografia, fotografias e lançamento. Não foram emitidos pareceres jurídicos ou certificações.

