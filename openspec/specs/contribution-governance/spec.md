# contribution-governance Specification

## Purpose

Define comportamentos observáveis para abertura de issues, pull requests verificáveis e conclusão de changes OpenSpec no Admin Design System, distinguindo a integração comum por squash do fluxo de release e mantendo archive, aprovação e merge como gates da PR.

## Requirements

### Requirement: Formulários de contribuição

O repositório SHALL oferecer formulários para bug, enhancement e documentation, usando os labels existentes e coletando escopo, critérios de aceite, referências e validação.

#### Scenario: Relatar erro

- **WHEN** a pessoa abre uma issue de bug
- **THEN** o formulário solicita reprodução, resultado esperado, evidências e impacto

#### Scenario: Propor documentação

- **WHEN** a pessoa escolhe documentation
- **THEN** o formulário aplica a classificação documentation e solicita fontes, aceitação e validação

### Requirement: Pull requests verificáveis

A PR SHALL fornecer checklist de rastreabilidade, validações efetivamente executadas, riscos, archive/sync e revisão humana, distinguindo integração comum de release.

#### Scenario: Concluir change antes do squash

- **WHEN** todas as tasks da change estão concluídas e o archive autorizado foi feito na branch da PR
- **THEN** as specs sincronizadas e o diff final são novamente revisados e validados antes de permitir squash

#### Scenario: Release

- **WHEN** a PR possui label release e segue o fluxo de release
- **THEN** deve permanecer exigido merge commit e os controles próprios de release, sem aplicar squash de PR comum

### Requirement: Instrução consistente para agentes e contribuidores

O repositório SHALL documentar um fluxo de contribuição que remete à fonte normativa e não obriga atividades administrativas de archive e merge como tarefas implementáveis da change.

#### Scenario: Retomar trabalho

- **WHEN** outro agente assume uma issue com change e PR existentes
- **THEN** encontra links às regras, identifica o SHA e confere tasks e CI antes de agir

### Requirement: Contribuição externa com responsabilidade explícita

O repositório SHALL documentar o fluxo de contribuição via fork para pessoas sem acesso de escrita, identificar o mantenedor responsável e preservar o fluxo de integração de PRs próprias sem exigir aprovação de terceiros.

#### Scenario: Propor contribuição

- **WHEN** uma pessoa deseja corrigir ou melhorar o ADS
- **THEN** encontra orientações de triagem de issues, escopo, critérios de aceite, labels de entrada e alinhamento com o mantenedor

#### Scenario: Submeter PR externa

- **WHEN** um contribuidor prepara uma branch a partir de develop no fork
- **THEN** consegue identificar o destino develop do upstream, os requisitos de OpenSpec e validação, a revisão pelo mantenedor e o procedimento de atualização e squash

#### Scenario: Integrar PR própria do mantenedor

- **WHEN** o mantenedor prepara uma PR própria e os gates obrigatórios estão satisfeitos
- **THEN** pode autorizar a integração sem depender de aprovação de outro usuário, sem bypass dos checks

#### Scenario: Identificar responsável

- **WHEN** uma PR externa elegível altera arquivos do repositório
- **THEN** a configuração de ownership da branch base identifica o mantenedor para revisão, sem tornar sua aprovação um gate obrigatório universal

### Requirement: Reporte privado de vulnerabilidades

O repositório SHALL orientar o reporte confidencial de vulnerabilidades por meio do canal nativo do GitHub, sem publicar detalhes sensíveis em issues ou PRs comuns.

#### Scenario: Reportar vulnerabilidade

- **WHEN** uma pessoa identifica uma possível vulnerabilidade
- **THEN** encontra a política de segurança, as instruções do canal privado, as informações úteis para reprodução e a orientação de não divulgar dados sensíveis publicamente

#### Scenario: Canal ainda não verificado

- **WHEN** a habilitação administrativa do reporte privado não pode ser confirmada
- **THEN** o mantenedor registra a limitação e não declara o canal operacional até verificar sua disponibilidade

### Requirement: Validação segura de contribuições externas

O repositório SHALL preservar os gates de qualidade e segurança e distinguir revisão estática de workflows, execução de CI interna e execução real de PR externa.

#### Scenario: Validação de código externo

- **WHEN** uma PR de fork é submetida às verificações
- **THEN** são preservados os checks obrigatórios e o isolamento de privilégios especificado em security-gates, sem disponibilizar secrets de escrita

#### Scenario: Evidência externa indisponível

- **WHEN** não há execução real de uma PR de fork externo
- **THEN** a limitação é registrada explicitamente, a validação operacional é acompanhada em issue própria e os resultados de CI interna não são apresentados como comprovação do fluxo externo
