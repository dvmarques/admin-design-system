## ADDED Requirements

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
