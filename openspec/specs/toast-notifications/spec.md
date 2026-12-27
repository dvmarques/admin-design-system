# toast-notifications Specification

## Purpose

Disponibilizar toasts acessíveis e tematizáveis para comunicar resultados e informações transitórias sem interromper a tarefa administrativa em andamento.

## Requirements

### Requirement: Toasts não bloqueantes e composicionáveis

O sistema MUST exportar um toast público prefixado por `Ads` com área de conteúdo composicionável, variantes semânticas de informação, sucesso, aviso e erro, e opção de controle de fechamento fornecido pela aplicação.

#### Scenario: Aplicação informa uma operação concluída

- **WHEN** uma aplicação apresenta um toast de sucesso
- **THEN** o usuário visualiza uma mensagem distinguível sem perder o foco nem a capacidade de continuar a tarefa atual

### Requirement: Anúncio acessível de notificações

O toast MUST fornecer uma região de anúncio com urgência compatível com a sua variante e MUST ter nome ou conteúdo textual acessível para tecnologias assistivas.

#### Scenario: Erro é comunicado por toast

- **WHEN** uma aplicação apresenta um toast de erro
- **THEN** a mensagem é disponibilizada a tecnologias assistivas com a urgência apropriada sem mover o foco automaticamente

### Requirement: Fechamento operável por teclado

Quando um toast permitir descarte manual, o seu controle de fechar MUST possuir nome acessível e ser alcançável por teclado; seu acionamento MUST solicitar a remoção do toast à aplicação.

#### Scenario: Usuário descarta uma notificação

- **WHEN** o usuário ativa pelo teclado o controle de fechar de um toast descartável
- **THEN** a aplicação recebe a solicitação de fechamento e o toast deixa de ser apresentado quando seu estado é atualizado

### Requirement: Temas, tokens e layout responsivo

Toasts MUST usar tokens semânticos públicos para cor, borda, raio, elevação e variantes de estado, mantendo contraste nos temas claro e escuro e permanecendo dentro da largura disponível em telas estreitas.

#### Scenario: Toast é exibido em tela estreita no tema escuro

- **WHEN** uma aplicação mostra um toast em uma viewport estreita com o tema escuro ativo
- **THEN** a mensagem, a variante e o controle de fechar permanecem legíveis e utilizáveis sem overflow horizontal

### Requirement: Toast responde ao contexto compacto

AdsToast MUST usar superfície e camada semânticas e MUST adaptar espaçamento e ações em largura reduzida, preservando leitura rápida e alvo de toque do descarte.

#### Scenario: Toast é exibido em tela estreita

- **WHEN** uma notificação possui mensagem e ação de descarte em largura reduzida
- **THEN** a mensagem quebra sem sobrepor o descarte e ambos permanecem visualmente distinguíveis

### Requirement: Toast permanece disponível com um modal aberto

Um toast MUST NOT ficar inerte nem sair da árvore de acessibilidade por causa de um modal aberto, para que o anúncio e o controle de fechar continuem disponíveis.

#### Scenario: Toast exibido com um diálogo aberto

- **WHEN** um toast está visível enquanto um diálogo está aberto
- **THEN** o toast continua anunciado a tecnologias assistivas e o seu controle de fechar continua operável

### Requirement: Provider imperativo de toasts

O sistema SHALL disponibilizar `AdsToastProvider` e o hook `useAdsToast` em `@dvmarques/admin-ds-components`. O hook MUST oferecer `show`, `info`, `success`, `warning` e `error` retornando o identificador do toast, além de `dismiss(id)` e `update(id, options)`. Usar o hook sem provider ancestral MUST lançar um erro que nomeia o provider. O `AdsToast` declarativo MUST continuar funcionando sem o provider, com a mesma API.

#### Scenario: Aplicação dispara notificação imperativa

- **WHEN** um componente dentro de `AdsToastProvider` chama `toast.success('Registro salvo')`
- **THEN** um toast de sucesso é exibido na pilha sem a tela manter estado de abertura, e a chamada retorna o `id` do toast

#### Scenario: Hook sem provider

- **WHEN** um componente chama `useAdsToast` sem `AdsToastProvider` ancestral
- **THEN** um erro é lançado indicando que o hook deve ser usado dentro de `AdsToastProvider`, sem descartar a notificação silenciosamente

#### Scenario: Toast declarativo sem provider

- **WHEN** uma aplicação usa `AdsToast` com `open` e `onClose` sem nenhum provider
- **THEN** o toast é exibido e dispensado exatamente como antes desta change

### Requirement: Fila e empilhamento com limite de visíveis

O provider MUST empilhar os toasts visíveis sem sobreposição e MUST limitar quantos ficam visíveis por vez (`maxVisible`, padrão 4). Toasts além do limite MUST aguardar em fila, fora do DOM, e MUST ser promovidos em ordem de chegada quando um visível é removido, com o temporizador começando na promoção.

#### Scenario: Excedentes aguardam e são promovidos em ordem

- **WHEN** cinco toasts são disparados com `maxVisible` igual a 2
- **THEN** apenas os dois primeiros são exibidos e anunciados, e cada remoção promove o próximo da fila na ordem de chegada

### Requirement: Auto-dismiss configurável com pausa

Cada toast MUST ser removido automaticamente após sua duração (`duration` em milissegundos, por toast ou padrão do provider de 5000 ms), salvo quando a duração é persistente (`null` ou `Infinity`). Hover ou foco dentro do toast MUST pausar a contagem, e a saída MUST retomá-la pelo tempo restante, sem reiniciar.

#### Scenario: Toast expira sozinho

- **WHEN** um toast com duração de 3000 ms é exibido sem interação
- **THEN** ele é removido após 3000 ms e o próximo da fila é promovido

#### Scenario: Hover pausa e retoma pelo restante

- **WHEN** o ponteiro permanece sobre um toast durante parte da duração e depois sai
- **THEN** o toast só expira após consumir o tempo restante fora do hover

#### Scenario: Toast persistente

- **WHEN** um toast é criado com `duration: null`
- **THEN** ele permanece visível até ser dispensado manualmente, por ação ou por `dismiss(id)`

### Requirement: Atualização de toast existente

`update(id, options)` MUST atualizar mensagem, variante, duração, ação e demais opções do toast identificado, sem remontá-lo nem mover o foco, reiniciando o temporizador. Sem `duration` no update, uma mudança de variante MUST adotar a duração padrão do provider. `dismiss` e `update` de identificador desconhecido ou já removido MUST ser no-op. Disparar com `id` explícito já existente MUST substituir o conteúdo no lugar, mantendo a posição na fila.

#### Scenario: Carregamento vira sucesso

- **WHEN** um toast persistente de carregamento é atualizado com `update(id, { variant: 'success', message: 'Salvo' })`
- **THEN** o mesmo toast passa a exibir sucesso, é reanunciado com a urgência da nova variante e expira pela duração padrão

#### Scenario: Atualização após descarte manual

- **WHEN** o usuário dispensa um toast e a aplicação depois chama `update` ou `dismiss` com o mesmo `id`
- **THEN** nada é exibido e nenhum erro é lançado

### Requirement: Ação opcional que dispensa o toast

Um toast MAY oferecer uma ação (`action` com `label` e `onAction`), exibida como controle operável por teclado com nome acessível igual ao `label`. Acionar a ação MUST executar `onAction` e dispensar o toast. O callback opcional `onDismiss` MUST ser chamado uma única vez em qualquer remoção do toast.

#### Scenario: Desfazer uma exclusão

- **WHEN** o usuário aciona a ação "Desfazer" de um toast
- **THEN** `onAction` é executado, o toast é removido e `onDismiss` é chamado uma vez

### Requirement: Posição configurável da pilha

O provider MUST aceitar `position` (`top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center` ou `bottom-right`), com padrão `bottom-right`. Em telas estreitas, a pilha MUST ocupar a largura disponível sem overflow horizontal, em qualquer posição.

#### Scenario: Pilha no canto superior esquerdo

- **WHEN** o provider é montado com `position="top-left"` e um toast é disparado
- **THEN** a pilha aparece no canto superior esquerdo, empilhando na ordem de chegada

#### Scenario: Pilha em tela estreita

- **WHEN** um toast é exibido numa viewport estreita com posição central
- **THEN** o toast ocupa a largura disponível com margens, sem overflow horizontal

### Requirement: Anúncio, foco e labels na pilha

Toasts da pilha MUST anunciar com urgência compatível com a variante, sem roubar o foco e disponíveis com modal aberto. O nome do fechar MUST vir de `labels.toast.close` do `AdsProvider`, com o `closeLabel` do toast vencendo. Dispensar um toast com foco MUST devolver o foco a quem o disparou, se ainda existir. Entrada MUST respeitar movimento reduzido e a variante MUST ser distinguível em cores forçadas.

#### Scenario: Erro na pilha não rouba foco

- **WHEN** `toast.error('Falha ao salvar')` é chamado com o foco num campo do formulário
- **THEN** a mensagem é anunciada assertivamente e o foco permanece no campo

#### Scenario: Fechar traduzido pelo provider de labels

- **WHEN** `AdsProvider` define `labels={{ toast: { close: 'Dismiss notification' } }}` e um toast é disparado sem `closeLabel`
- **THEN** o controle de fechar tem nome acessível "Dismiss notification", e um `closeLabel` próprio do toast continua vencendo

#### Scenario: Foco retorna ao dispensar pelo teclado

- **WHEN** o usuário tabula até o fechar de um toast e o aciona
- **THEN** o toast é removido e o foco volta ao elemento que estava focado quando o toast foi disparado
