## ADDED Requirements

### Requirement: Preenchimento automático respeita o tema dos controles textuais

Os campos textuais compartilhados, incluindo `AdsInput` e `AdsPasswordInput`, MUST manter as cores semânticas do tema ativo quando o navegador os preenche automaticamente, sem modificar valores, atributos ou eventos nativos. O CSS distribuído MUST funcionar sem configuração de Tailwind no consumidor.

#### Scenario: Campo preenchido pelo navegador

- **WHEN** o navegador preenche automaticamente uma entrada no tema claro ou escuro, inclusive em um formulário Next.js
- **THEN** o fundo, o texto e o cursor seguem os tokens do mesmo estado preenchido manualmente

#### Scenario: Campo preenchido recebe foco ou validação

- **WHEN** uma entrada preenchida automaticamente recebe foco pelo teclado ou apresenta estado inválido ou sucesso
- **THEN** o indicador de foco e a borda de validação permanecem distinguíveis sem modificar a geometria do controle

#### Scenario: Campo preenchido fica indisponível ou somente leitura

- **WHEN** uma entrada preenchida automaticamente fica desabilitada ou somente leitura
- **THEN** o fundo, a opacidade e o comportamento nativo continuam correspondentes ao estado manual

#### Scenario: Tema personalizado e cores forçadas

- **WHEN** o consumidor redefine os tokens de fundo ou texto ou o sistema ativa cores forçadas
- **THEN** o campo respeita a personalização do tema ou as cores do sistema, preservando legibilidade e foco
