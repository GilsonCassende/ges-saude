# GES-SAÚDE — DESENVOLVIMENTO DA ACADEMIA E PLATAFORMA DE GESTÃO DE FORMAÇÕES

## 1. Contexto e autorização

A Ges-Saúde possui uma fundação tecnológica operacional, identidade visual própria, homepage, Sobre nós, Política da Qualidade, dados legais, página geral de serviços e sete páginas individuais, integradas com o Payload CMS.

A intervenção anterior foi aprovada para continuidade do desenvolvimento, com reservas técnicas documentadas.

Está autorizada a implementação real da área de formação e da respectiva gestão administrativa.

Preservar a arquitectura, design system, dados, histórico, migrações, segurança e funcionalidades existentes.

Não realizar outro redesign global.

## 2. Fontes obrigatórias

Consultar:

- AGENTS.md.
- Documentação oficial do projecto.
- Briefing institucional original, especialmente as secções sobre formação, conversão e requisitos técnicos.
- Conteúdos institucionais recebidos em 03/12 e 04/12/2026.
- Relatório da intervenção de serviços especializados.
- Implementação actual do CMS.
- Testes e regras de acesso existentes.

Distinguir informação institucional confirmada, programas anteriormente referidos e oferta comercial efectivamente activa.

## 3. Objectivo

Construir uma plataforma profissional de divulgação e gestão de formações, capaz de evoluir para um canal comercial efectivo da Ges-Saúde.

A experiência deverá possuir qualidade editorial equivalente à de instituições profissionais de formação executiva.

Não desenvolver um LMS.

Não implementar pagamentos online.

Não inventar cursos activos, datas, preços, formadores, vagas ou certificações.

## 4. Modelo de dados

Implementar entidades separadas para cursos e edições de cursos.

### Cursos

Cada curso deverá suportar:

- Nome oficial.
- Slug único.
- Área de formação.
- Resumo.
- Descrição.
- Objectivos.
- Competências.
- Destinatários.
- Pré-requisitos.
- Conteúdo programático por módulos.
- Carga horária.
- Metodologia.
- Modalidades aplicáveis.
- Informação sobre certificação ou declaração.
- Entidade formadora.
- Imagens autorizadas.
- Perguntas frequentes.
- Metadados SEO.
- Aprovação institucional.
- Proveniência.
- Rascunhos e histórico.

### Edições de cursos

Cada edição deverá pertencer a um curso e suportar:

- Designação da edição.
- Datas de início e término.
- Horário.
- Modalidade.
- Local ou plataforma.
- Formadores.
- Número de vagas, quando aplicável.
- Prazo de inscrição.
- Investimento.
- Taxa de inscrição.
- Moeda, privilegiando AOA.
- Condições de pagamento.
- Condições de participação.
- Política de cancelamento.
- Estado editorial.
- Estado operacional.
- Aprovação institucional.

Distinguir publicação editorial da disponibilidade de inscrições.

Não utilizar valores fictícios como valores predefinidos.

Impedir combinações inválidas de datas, preços, capacidades e estados.

Definir estados coerentes para edições planeadas, abertas, encerradas, em realização, concluídas e canceladas.

O estado efectivo de inscrição deverá considerar as datas e condições aplicáveis, não apenas um campo manual.

## 5. CMS administrativo

Integrar a gestão de cursos e edições no Payload CMS existente.

Organizar os campos administrativos por grupos funcionais.

Permitir:

- Criar cursos.
- Editar programas.
- Criar sucessivas edições.
- Gerir informação comercial.
- Actualizar calendários.
- Preparar rascunhos.
- Aprovar conteúdos.
- Publicar e arquivar conteúdos.
- Consultar histórico.

Preservar a separação entre administradores e editores.

Publicação e aprovação institucional devem respeitar as regras existentes.

Cursos privados, rascunhos, edições não publicadas, notas internas, referências privadas e imagens não autorizadas não podem ser expostos por API, relações, sitemap ou consultas públicas.

Verificar profundidades de relações e acesso directo a documentos.

## 6. Programas de formação referidos no briefing

O briefing menciona:

1. Gestão Hospitalar, Qualidade e Segurança do Paciente.
2. Segurança do Paciente, Auditoria Clínica e Auditoria Médica.
3. Sistema de Gestão da Qualidade e Auditoria em Saúde.
4. Logística Hospitalar.
5. Gestão de Serviços Hospitalares e Equipamentos Médicos.
6. NANDA-I para Enfermagem.

Estes programas constituem referências históricas, não confirmação de oferta comercial activa.

Integrá-los como rascunhos editoriais, com indicação de origem e validação pendente, quando apropriado.

Não inventar programas curriculares, carga horária, condições comerciais ou edições.

Não publicar automaticamente os rascunhos.

## 7. Página pública de Formação

Implementar `/formacao`, respeitando as convenções de rotas existentes.

Criar uma composição editorial sofisticada que contemple:

- Abertura institucional.
- Posicionamento da formação profissional.
- Áreas de capacitação.
- Catálogo dinâmico de programas publicados.
- Pesquisa por palavras-chave.
- Filtros por área, modalidade e disponibilidade.
- Acesso ao calendário.
- Informação sobre formação à medida.
- Ligação à área de serviços de Formação e Capacitação.
- Encaminhamento comercial honesto.

A página deve funcionar correctamente mesmo quando não existirem cursos publicados.

Nesse caso, apresentar informação institucional útil e as áreas de capacitação sustentadas pelas fontes.

Não apresentar cartões fictícios, grandes áreas vazias ou filtros inúteis.

Activar progressivamente os componentes de pesquisa e catálogo conforme a existência de conteúdos publicados.

## 8. Páginas individuais de cursos

Preparar e implementar rotas dinâmicas para os cursos publicados.

Cada página deverá suportar:

- Título.
- Apresentação.
- Objectivos.
- Competências.
- Destinatários.
- Pré-requisitos.
- Programa.
- Carga horária.
- Modalidade.
- Certificação.
- Edições disponíveis.
- Condições comerciais.
- Perguntas frequentes.
- Encaminhamento para inscrição quando o fluxo estiver autorizado e operacional.

Omitir elegantemente campos opcionais ainda não disponibilizados.

Não expor placeholders administrativos.

Rascunhos e cursos inexistentes devem devolver HTTP 404 ao visitante anónimo.

## 9. Calendário de formações

Implementar uma experiência dinâmica de calendário baseada exclusivamente em edições publicadas.

Privilegiar uma listagem cronológica acessível e funcional, particularmente em mobile.

Uma visualização mensal poderá ser acrescentada se trouxer benefício real.

Suportar filtros úteis e apresentação clara de:

- Datas.
- Curso.
- Modalidade.
- Estado.
- Local.
- Disponibilidade de inscrição.

Não introduzir uma biblioteca de calendário pesada sem necessidade.

Não apresentar datas ou turmas fictícias.

## 10. Preparação das inscrições

Definir a estrutura técnica necessária para integrar futuramente inscrições reais por edição.

Documentar:

- Dados mínimos do formando.
- Relação com a edição.
- Estados administrativos.
- Validação de entradas.
- Prevenção de submissões duplicadas.
- Controlo de capacidade.
- Protecção contra spam.
- Privacidade.
- Retenção de dados.
- Notificações.
- Confirmação administrativa.

Nesta intervenção, não activar a recolha pública de dados pessoais nem anunciar inscrições funcionais.

A activação dependerá da aprovação das regras comerciais, política de tratamento de dados e processo de confirmação de vagas.

Podem ser desenvolvidos e testados componentes internos necessários, utilizando exclusivamente dados sintéticos em ambiente isolado.

Não confundir inscrição recebida com vaga confirmada.

## 11. Direcção artística

Preservar a identidade digital V4.

Utilizar:

- Manrope e Instrument Serif.
- Paleta oficial.
- Composição editorial.
- Hierarquia tipográfica forte.
- Grelha precisa.
- Superfícies institucionais.
- Tratamento profissional de informação académica.
- Navegação clara.
- Excelente experiência mobile.

A Academia deverá possuir personalidade própria sem parecer uma aplicação independente do website.

Não utilizar templates genéricos de plataformas de cursos.

Evitar:

- Excesso de cartões arredondados.
- Badges decorativos.
- Gradientes gratuitos.
- Glassmorphism.
- Preços ou classificações fictícios.
- Fotografias falsas de formadores.
- Indicadores inventados.
- Animações desnecessárias.

Preparar a futura integração de fotografias oficiais e cartazes de cursos sem criar espaços vazios.

## 12. Navegação e integração

Actualizar o cabeçalho, menu mobile, rodapé e secção de formação da homepage.

A ligação Formação deverá encaminhar para a nova página dedicada.

Integrar os conteúdos com a página de serviço Formação e Capacitação.

Não criar fontes duplicadas para os mesmos cursos ou edições.

Preservar os restantes destinos existentes.

## 13. Migrações e integridade

Criar migrações aditivas versionadas quando necessário.

Executar backup antes de alterar o schema.

Validar numa base isolada.

Não reinicializar a base principal.

Preservar os conteúdos institucionais, serviços, dados legais e histórico.

A integração dos programas históricos deverá ser idempotente e não sobrescrever futuras alterações editoriais.

Executar testes que escrevem conteúdos apenas numa base isolada, preservando a retenção de versões da base de trabalho.

## 14. Performance

Evitar consultas repetitivas, carregamento integral de colecções desnecessárias e problemas N+1.

Utilizar paginação e filtros no servidor quando apropriado.

Seleccionar apenas os campos públicos necessários.

Considerar estratégias de cache e invalidação compatíveis com a publicação editorial e o estado temporal das edições.

Registar o impacto das novas páginas e investigar problemas concretos de desempenho.

Não alterar dependências ou arquitectura por optimização especulativa.

## 15. Testes e validação

Executar:

- TypeScript strict.
- ESLint.
- Build de produção.
- Migrações.
- Testes de controlo de acesso.
- Testes de cursos e edições.
- Validação dos estados e condições comerciais.
- Protecção de rascunhos.
- Pesquisa e filtros.
- Calendário.
- Navegação pública.
- Edição administrativa.
- Acessibilidade.
- Responsividade.
- Regressões das funcionalidades existentes.

Utilizar dados sintéticos exclusivamente na base isolada para testar cenários de catálogo preenchido, edições abertas, encerradas, canceladas e ausência de conteúdos.

Não deixar os dados sintéticos na base principal.

Investigar o encerramento anterior com código 143 se voltar a ocorrer.

Organizar a execução de forma eficiente, considerando os recursos limitados do computador.

Não enfraquecer testes para obter resultados positivos.

## 16. Auditoria visual

Inspeccionar a aplicação real num browser.

Gerar capturas de:

- Página Formação sem oferta comercial confirmada.
- Catálogo preenchido com dados exclusivamente sintéticos, identificados como evidências de teste.
- Página individual de curso.
- Calendário.
- Pesquisa e filtros.
- Gestão administrativa de cursos.
- Gestão administrativa de edições.
- Menu mobile actualizado.

Validar desktop, tablet e mobile.

Corrigir problemas objectivos antes de finalizar.

## 17. Restrições

- Não realizar outro redesign global.
- Não reconstruir a arquitectura.
- Não inventar informações institucionais.
- Não publicar cursos históricos como activos.
- Não activar inscrições públicas sem condições aprovadas.
- Não implementar pagamentos online.
- Não desenvolver LMS.
- Não contratar serviços.
- Não efectuar commits, pushes ou deploys.
- Não activar indexação pública.
- Não declarar o website integralmente concluído.

## 18. Entrega

Apresentar um relatório objectivo contendo:

- Funcionalidades implementadas.
- Páginas e rotas.
- Modelo de dados.
- Gestão administrativa.
- Migrações.
- Regras de negócio.
- Segurança e permissões.
- Resultados efectivos dos testes.
- Limitações.
- Pendências institucionais.
- Evidências visuais.

Preparar ZIP com relatório, capturas e evidências técnicas essenciais, excluindo segredos, credenciais e dados pessoais.

Implementar directamente na aplicação real.

O objectivo é entregar a fundação funcional e editorial completa da Academia Ges-Saúde, preparada para receber a oferta formativa oficial, sem comprometer a integridade institucional ou a segurança dos utilizadores.