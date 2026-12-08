## Why

A issue #396 oficializa React 19 como única major suportada. Os peers atuais aceitam React 18 e majors futuras sem cobertura recorrente. Perfil **Critical**: altera o contrato público de instalação de três pacotes.

## What Changes

- **BREAKING**: restringir React e React DOM à faixa `^19.0.0` nos pacotes React e no lockfile.
- Verificar coerência dos manifests, tarballs e consumo externo com React 19; atualizar documentação e changelog.
- Preservar APIs, CSS, tokens, dependências opcionais, acessibilidade e comportamento das aplicações de demonstração e Storybook. Não criar matriz React 18, não publicar, nem alterar versões de release.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `library-distribution`: contrato de peers React 19 e verificação de distribuição.
- `nextjs-consumption`: consumo validado em React 19.

## Impact

Afeta `components`, `admin`, `highlighted-code`, consumidores Next.js e ferramentas de distribuição; `tokens` permanece independente de React. Consumidores fora de React 19 devem migrar React e React DOM juntos ou permanecer em uma versão anterior do ADS.
