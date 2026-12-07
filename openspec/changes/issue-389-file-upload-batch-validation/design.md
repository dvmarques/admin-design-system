## Context

A seleção nativa já calcula aceitações e rejeições por tipo, tamanho e quantidade antes de atualizar o estado. O filtro de extensão explícita já funciona quando o MIME está vazio.

## Goals / Non-Goals

**Goals:** permitir validação atômica opcional, manter o comportamento padrão e oferecer feedback acessível.

**Non-Goals:** inferir tipos MIME, validar bytes do arquivo, realizar upload ou introduzir uma política de negócio na biblioteca.

## Decisions

- `onValidateSelection?: (selection: AdsFileSelection) => boolean | void` recebe `files` (seleção integral na ordem original), `accepted` e `rejections`. O retorno explícito `false` veta todo o lote; `true` ou ausência de retorno mantém o processamento atual.
- O callback é chamado uma vez para toda seleção não vazia e não bloqueada, mesmo quando todos os arquivos são rejeitados. É anterior a `onFilesChange` e `onReject`. O veto não altera a seleção anterior, nem em estado controlado nem interno. As rejeições locais continuam sendo anunciadas e entregues a `onReject`; para veto por regra própria, o consumidor fornece `error`.
- Usar listas somente leitura no contrato e cópias das listas entregues ao callback. Não alterar a ordem ou prioridade de validação existente. Alternativas: callback apenas informativo não atende ao veto no modo interno; prop de tudo ou nada isolada não permite regras do consumidor.
- `accept=".xml,application/xml,text/xml"` aceita extensão XML explícita sem MIME. Filtro apenas MIME continua exigindo MIME correspondente; não ampliar silenciosamente o filtro de aplicações existentes.
- A fronteira Client Component, o input nativo, foco, ARIA, estados, tokens semânticos e CSS compilado permanecem os mesmos. Não há CSS novo, conflitos adicionais, dependências ou mudança de fronteira entre pacotes; o pequeno acréscimo de lógica não requer biblioteca adicional.

## Risks / Trade-offs

- O veto preserva arquivos anteriores; consumidores que desejam limpá-los devem fazê-lo explicitamente em estado controlado.
- A decisão é síncrona; não aguarda Promises. A API não é uma barreira de segurança, nem garante conteúdo XML válido.
- Rollback: remover o uso da nova prop do consumidor restaura a aceitação parcial padrão.
