## ADDED Requirements

### Requirement: Reset nativo coerente dos controles de formulário

Os controles ADS que participam de formulários HTML MUST manter coerência entre valor visual, estado e submissão após reset nativo, respeitando o modo de controle, os defaults e a associação ao formulário já suportada pela API. A reconciliação dos controles compostos ocorre após a ação padrão do navegador; a leitura síncrona de FormData dentro de onReset ou imediatamente após form.reset() não faz parte do contrato. O reset MUST NOT emitir callbacks de edição ou conclusão indevidos. O MaskedInput preserva a notificação de valor restaurado no modo não controlado, conforme contrato existente, somente se o valor mudar em reset não cancelado.

#### Scenario: Reset de controle não controlado

- **WHEN** um consumidor altera um controle não controlado e aciona `form.reset()` ou um botão `type="reset"` sem cancelar o evento
- **THEN** o controle restaura o default aplicável, incluindo estado visual, valor submetido e validação nativa quando suportados

#### Scenario: Controle controlado

- **WHEN** o formulário sofre reset e o consumidor mantém ou altera a prop controlada
- **THEN** o valor efetivo respeita a prop do consumidor, sem callback sintético de edição

#### Scenario: Cancelamento e formulário externo

- **WHEN** o reset é cancelado ou pertence a outro formulário
- **THEN** o controle não sofre alteração decorrente desse reset
- **WHEN** o controle suporta associação externa por atributo HTML form
- **THEN** o reset do formulário associado segue o mesmo contrato do formulário ancestral

#### Scenario: Acessibilidade e integração

- **WHEN** o reset ocorre em uma aplicação React 19 ou Next.js nos temas claro e escuro e em largura móvel
- **THEN** valor acessível, foco, semântica, estilos tokenizados e validação aplicável permanecem coerentes, sem exigir CSS adicional do consumidor

#### Scenario: Controles sem integração nativa

- **WHEN** um controle não oferece contrato de associação ou submissão HTML
- **THEN** a documentação explicita o limite e a responsabilidade de reset do consumidor, sem introduzir submissão implícita
