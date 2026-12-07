# GES-SAÚDE | Instruções permanentes do agente

## 1. Ler antes de agir

- Consultar `docs/DOCUMENTO-MESTRE.md` para fonte, hierarquia, classificações, validações V01-V14 e decisões D01-D10.
- Consultar os documentos do domínio afectado: `docs/ESPECIFICACAO-FUNCIONAL.md`, `docs/ARQUITETURA-TECNICA.md`, `docs/DIRECAO-VISUAL.md` e `docs/ROADMAP.md`.
- Preservar o PDF original e restantes materiais em `referencias/`. Não renomear, substituir ou apagar fontes sem autorização; inventariar novos materiais e distinguir fonte oficial de referência auxiliar.
- Aplicar instruções expressas do utilizador e decisões aprovadas com evidência; usar o briefing como fonte institucional principal, mantendo as reservas que ele próprio declara. Documentos derivados e implementação não podem aprovar decisões por inferência.
- Quando houver conflito, identificar as fontes e o impacto e obter decisão da autoridade competente; continuar trabalho independente dentro do âmbito autorizado.

## 2. Âmbito autorizado e decisões

- A autorização actual (prompt «IMPLEMENTAÇÃO REAL: FUNDAÇÃO TECNOLÓGICA E IDENTIDADE DIGITAL», 02/12/2026) abrange aplicação local real, Next.js App Router/React/TypeScript strict, Payload integrado, PostgreSQL oficial, Tailwind e Playwright; CMS inicial, design system, página inicial e componentes globais. Preservar as restrições: sem commits, pushes, deploys, contratação, pagamentos ou LMS. Não gerar marca ou fotografia fictícia. Não instalar serviços de sistema nem alterar configurações globais.
- O pedido posterior «INTERVENÇÃO DE DIRECÇÃO ARTÍSTICA E ENGENHARIA FRONTEND DE ALTO NÍVEL», de 02/12/2026, autoriza reformulação profunda da composição pública, revisão responsiva, testes e pacote de evidências. Registo central em `docs/DOCUMENTO-MESTRE.md`, secção 14. Não autoriza reconstrução da arquitectura, novos módulos administrativos ou publicação; aprovação artística final permanece com o responsável e a empresa.
- O pedido «INTEGRAÇÃO DE CONTEÚDOS INSTITUCIONAIS OFICIAIS E EXPANSÃO DO WEBSITE», de 03/12/2026, comunica aprovação V2 e autoriza conteúdos, homepage, Sobre nós, Política da Qualidade e expansão editorial do CMS com migrações/testes/evidências. Registo central na secção 15 do documento mestre; preservar reservas do laboratório, formulação geográfica e fotografias. Sem autorização comercial definitiva.
- O pedido «DESENVOLVIMENTO INTEGRAL DA ÁREA DE SERVIÇOS ESPECIALIZADOS», com adenda de 04/12/2026, autoriza página geral e sete serviços, CMS, migrações/testes/evidências, dados legais fornecidos e nova Política da Qualidade. Registo na secção 16 do documento mestre. Preservar as demais reservas e a ausência de autorização comercial.
- O pedido «DESENVOLVIMENTO DA ACADEMIA E PLATAFORMA DE GESTÃO DE FORMAÇÕES», recebido em 05/12/2026, autoriza Academia, cursos, edições, calendário e gestão CMS, com backup/migrações/testes/evidências; registo no documento mestre, secção 17. Programas históricos apenas em rascunho privado. Não activar recolha pública de dados pessoais, inscrições, pagamentos, LMS, indexação ou publicação comercial. Preservar V4 e usar base isolada nos testes de escrita.
- O pedido V6 «PLATAFORMA DE RELACIONAMENTO COMERCIAL, CONTACTOS OFICIAIS E GESTÃO DE PEDIDOS», recebido em 06/12/2026, autoriza Contactos, canais oficiais, percursos, CMS e infraestrutura privada de pedidos/outbox com backup/migrações/testes/evidências. Registo central no documento mestre, secção 18. Formulários desactivados na base principal; cenários activos só em base isolada/sintética. Sem SMTP/envios reais, inscrições, indexação ou lançamento comercial.
- O pedido V7 «SISTEMA DE INSCRIÇÕES E GESTÃO ADMINISTRATIVA DE FORMANDOS», recebido em 07/12/2026, autoriza inscrições por edição, capacidade transaccional, gestão privada no Payload, migrações/testes/evidências e activação condicionada; registo central na secção 19 do documento mestre. Recolha pública, registo manual/lista de espera na base principal e notificações externas permanecem desactivados. Ensaios activos apenas em base isolada/sintética. Preservar todas as demais restrições.
- Iniciar actividades de fases posteriores apenas quando o utilizador as autorizar. A presença deste ficheiro, de uma proposta ou de um roadmap não concede essa autorização.
- Não escolher unilateralmente stack, CMS, fornecedores, alojamento, orçamento, identidade final, política de dados, condições comerciais ou âmbito de lançamento.
- Antes de incorporar uma decisão estratégica, verificar se já existe aprovação na conversa ou no registo. Quando faltar, apresentar alternativas, consequências e recomendação concreta e solicitar decisão. Não repetir pedidos já resolvidos nem pedir aprovação para correcções documentais rotineiras dentro do âmbito autorizado.
- Registar aprovação com decisão, âmbito, responsável, data e evidência. Nunca atribuir aprovação à Direcção sem prova. Uma aprovação parcial não aprova automaticamente os restantes documentos ou conteúdos.
- Não acrescentar nem retirar funcionalidades arbitrariamente. Identificar origem B/R/P e impacto de qualquer mudança; submeter alterações estratégicas de âmbito.

## 3. Integridade institucional e de dados

- Distinguir factos presentes no briefing, dados reportados a validar, requisitos, recomendações, propostas e decisões pendentes, usando a convenção do documento mestre.
- Não inventar contactos, NIF, datas, preços, cursos activos, equipa, clientes, parcerias, números, testemunhos, acreditações ou credenciais profissionais.
- Não publicar itens V sem evidência e aprovação adequadas ao uso. Não somar indicadores com períodos ou bases diferentes.
- Não apresentar a Ges-Saúde como organismo certificador sem acreditação formal comprovada; descrever correctamente a entidade e o âmbito de certificações referidas.
- Exigir autorização adequada para marcas, logótipos, testemunhos e fotografias. Não expor informação clínica, operacional confidencial ou dados pessoais desnecessários.
- Preservar dados existentes. Em trabalho futuro autorizado, alterações destrutivas, migrações e importações exigem plano de segurança, restauro e autorização compatível com o impacto; não usar dados reais em testes sem necessidade e autorização.

## 4. Qualidade de engenharia em fases autorizadas

- Implementar apenas requisitos e decisões aprovados; manter ligação a critérios de aceitação. Ajustes internos reversíveis podem ser decididos tecnicamente se respeitarem essas decisões.
- Preferir estrutura simples, modular e mantível, proporcional ao volume real; justificar dependências e complexidade adicional.
- Modelar conteúdo e estados com consistência; validar entradas e regras no servidor; não confundir pedido recebido, inscrição confirmada e pagamento.
- Garantir edição autónoma de conteúdos previstos no briefing, com permissões adequadas, sem comprometer estrutura visual e acessibilidade.
- Documentar configuração, operação e mudanças relevantes. Não fixar versões, custos ou capacidades de serviços com base apenas em memória; verificar fontes primárias antes de decidir.

## 5. Qualidade visual

- Aplicar `docs/DIRECAO-VISUAL.md` e marca oficialmente recebida/aprovada. Não transformar as cores do briefing ou uma proposta em identidade oficial.
- Usar composição editorial, hierarquia tipográfica, espaçamento, contraste e fotografia autêntica autorizada; cuidar de telemóvel e estados de erro/vazio/confirmação.
- Rejeitar templates genéricos, repetição de cartões, gradientes excessivos, glassmorphism, ícones sem função, animação gratuita e textos artificiais. Não preencher layouts com provas fictícias.
- Verificar acessibilidade e desempenho nas jornadas reais; só declarar conformidade ou metas atingidas com evidência e condições de medição.

## 6. Segurança e operação

- Nunca escrever segredos, tokens, passwords ou dados pessoais em código, documentação pública, logs ou relatório. Entregar credenciais por canal seguro.
- Aplicar menor privilégio e controlo servidor; distinguir conteúdo público, rascunhos, media privados e pedidos. Não considerar URL desconhecida ou `robots.txt` protecção de acesso.
- Propor recolha mínima, finalidade, retenção e fornecedores; obter decisões jurídicas/institucionais antes de recolher dados ou contratar serviços afectados.
- Em fases autorizadas, prever HTTPS, protecção contra spam, actualizações, backups e restauro testado; atribuir responsáveis e documentar recuperação.
- Não declarar segurança, disponibilidade, conformidade legal ou capacidade de recuperação com base apenas em intenção/configuração não verificada.

## 7. Testes e documentação

- Verificar fonte e coerência documental e executar TypeScript, ESLint, build, migrações, inicialização Payload, acessos por API/Local API e testes end-to-end/visuais aplicáveis; registar resultados reais e limitações.
- Em implementação autorizada, executar testes proporcionais às alterações e aos critérios de aceitação, incluindo falhas de formulários/notificação, permissões e integridade quando afectados.
- Distinguir testes executados, resultados, limitações e verificações pendentes. Não dizer «testado» ou «concluído» sem evidência.
- Actualizar documentos afectados quando houver decisões aprovadas ou novas evidências; evitar duplicar regras e registos já centralizados.
- Não marcar fases concluídas sem satisfazer critérios e evidências de `docs/ROADMAP.md`. A fundação documental não encerra a descoberta/validação institucional.

## 8. Comunicação de resultados

- Comunicar em português adequado ao contexto do projecto, com clareza e precisão; manter terminologia institucional validada.
- Explicar o que foi feito, porquê, que verificações ocorreram, limitações e pendências. Separar trabalho concluído de proposta e aprovação pendente.
- Referenciar fontes e ficheiros reais; indicar página/secção do briefing para requisitos institucionais. Não usar pesquisa externa para completar silenciosamente dados da empresa.
- Apresentar riscos concretos e decisões necessárias sem inventar urgências ou pedir confirmação desnecessária de tarefas já autorizadas.
