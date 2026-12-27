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

Um toast MUST NOT ficar inerte por causa de um modal aberto. Com um modal aberto, `F6`/`Shift+F6` MUST alternar o foco entre a camada modal superior e as notificações operáveis, sem liberar o `Tab` para a página; nas notificações, o `Tab` MUST ciclar só entre os controles dos toasts. O retorno MUST ir ao elemento lembrado do modal (ou ao primeiro elegível/painel), inclusive ao dispensar com origem inerte/desconectada. Sem modal ou toast operável, o `F6` MUST NOT ser interceptado.

#### Scenario: Toast exibido com um diálogo aberto

- **WHEN** um toast está visível enquanto um diálogo está aberto
- **THEN** o toast continua anunciado a tecnologias assistivas e o seu controle de fechar continua operável

#### Scenario: F6 alcança ação e fechar durante o modal e volta

- **WHEN** um toast com ação está visível com um diálogo aberto e o usuário pressiona `F6`, tabula entre ação e fechar e pressiona `Shift+F6`
- **THEN** o foco entra nas notificações, cicla só entre os controles do toast e volta ao elemento do diálogo de onde saiu, com o resto da página inerte o tempo todo

#### Scenario: Origem inerte ou desconectada ao dispensar no modal

- **WHEN** um toast disparado da página é dispensado pelas notificações com um diálogo aberto e a origem está inerte ou foi removida do DOM
- **THEN** o foco volta ao elemento lembrado do diálogo, sem cair no `body` nem na página inerte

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

Cada toast MUST ser removido após sua duração (`duration` em ms, por toast ou padrão do provider de 5000 ms), salvo duração persistente (`null`/`Infinity`). Hover e foco dentro do toast MUST pausar a contagem de forma independente, retomando pelo tempo restante ao sair de ambos. A pausa por foco MUST ser reconciliada com o foco real após alterações de controles, antes de armar o temporizador, inclusive na restauração sem blur: restaurar MUST NOT roubar o foco e refocar MUST pausar de novo.

#### Scenario: Toast expira sozinho

- **WHEN** um toast com duração de 3000 ms é exibido sem interação
- **THEN** ele é removido após 3000 ms e o próximo da fila é promovido

#### Scenario: Hover pausa e retoma pelo restante

- **WHEN** o ponteiro permanece sobre um toast durante parte da duração e depois sai
- **THEN** o toast só expira após consumir o tempo restante fora do hover

#### Scenario: Controle removido e restaurado volta a pausar ao refocar

- **WHEN** o único controle focado de um toast é removido por `update` sem blur, o foco volta à origem, o controle é restaurado e o usuário o refoca antes da expiração
- **THEN** a restauração não rouba o foco, o toast permanece além da duração enquanto focado e, ao sair, expira pelo tempo restante

#### Scenario: Toast persistente

- **WHEN** um toast é criado com `duration: null`
- **THEN** ele permanece visível até ser dispensado manualmente, por ação ou por `dismiss(id)`

### Requirement: Atualização de toast existente

`update(id, options)` MUST atualizar mensagem, variante, duração, ação, `announcement` e demais opções sem remontar o toast, reiniciando o temporizador pela duração cheia. Sem `duration`, mudar a variante MUST adotar o padrão do provider. Se o update remover o controle focado, o foco MUST ir a outro controle do toast ou à origem, sem roubar de quem já mudou de elemento. `dismiss`/`update` de id desconhecido MUST ser no-op e `id` explícito repetido MUST substituir no lugar.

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

O provider MUST aceitar `position` (quatro cantos e centros superior/inferior), com padrão `bottom-right`, sem overflow horizontal em telas estreitas. Com toasts visíveis, a pilha MUST ser um landmark nomeado; vazia, MUST NOT expor landmark. A altura MUST ser limitada a `calc(100dvh - 2rem)` (com fallback) e, ao transbordar, a pilha MUST rolar por teclado, toque e roda; o tab stop da região MUST existir só quando ela rola.

#### Scenario: Pilha no canto superior esquerdo

- **WHEN** o provider é montado com `position="top-left"` e um toast é disparado
- **THEN** a pilha aparece no canto superior esquerdo, empilhando na ordem de chegada

#### Scenario: Pilha em tela estreita

- **WHEN** um toast é exibido numa viewport estreita com posição central
- **THEN** o toast ocupa a largura disponível com margens, sem overflow horizontal

#### Scenario: Pilha alta em viewport estreita

- **WHEN** quatro toasts visíveis transbordam a altura de uma viewport estreita e baixa
- **THEN** a pilha rola verticalmente dentro de `calc(100dvh - 2rem)`, sem overflow horizontal, a região é um landmark nomeado e focável, e o último controle de fechar continua alcançável por teclado

### Requirement: Anúncio acessível na pilha

O provider MUST manter regiões anunciadoras persistentes polida/assertiva, vazias na montagem, na camada de toast; a superfície visual da pilha MUST NOT ser região viva (o solo mantém o anúncio próprio). Cada toast visível MUST ocupar um nó na região da severidade, preservando simultâneas e repetidas, sem roubar foco e disponível com modal. Toast em fila MUST NOT anunciar antes da promoção; `update` de mensagem ou variante MUST reanunciar, inclusive mudando de região.

#### Scenario: Erro na pilha não rouba foco

- **WHEN** `toast.error('Falha ao salvar')` é chamado com o foco num campo do formulário
- **THEN** a mensagem é anunciada assertivamente e o foco permanece no campo

#### Scenario: Mensagens simultâneas, repetidas e mudança de severidade

- **WHEN** dois toasts com o mesmo texto e um erro são disparados ao mesmo tempo, e depois um `update` muda um deles de `info` para `error` com o mesmo texto
- **THEN** a região polida contém um nó para cada texto repetido, a assertiva contém o erro, e o toast atualizado passa a anunciar na região assertiva sem duplicar na polida

### Requirement: Texto anunciado do toast

O texto anunciado MUST ser o `announcement` explícito quando informado (vazio suprime); sem ele, MUST ser extraído do texto apresentado da mensagem renderizada, sem duplicar interativos nem ocultar controles. A validação com tecnologia assistiva real segue pendente e MUST ser documentada como limitação.

#### Scenario: Conteúdo rico com anúncio explícito

- **WHEN** um toast só com ícone é disparado com `announcement: 'Registro salvo.'`
- **THEN** a região anunciadora contém "Registro salvo." e o conteúdo visual permanece como apresentado

### Requirement: Foco e labels na pilha

O nome do fechar MUST vir de `labels.toast.close` do `AdsProvider`, com o `closeLabel` do toast vencendo, e o landmark da pilha MUST ser nomeado por `labels.toast.region` enquanto há toasts visíveis. Dispensar um toast com foco MUST devolver o foco a quem o disparou, se ainda puder recebê-lo; com um modal aberto e a origem inerte ou desconectada, MUST devolver ao elemento lembrado do modal. Entrada MUST respeitar movimento reduzido e a variante MUST ser distinguível em cores forçadas.

#### Scenario: Fechar traduzido pelo provider de labels

- **WHEN** `AdsProvider` define `labels={{ toast: { close: 'Dismiss notification' } }}` e um toast é disparado sem `closeLabel`
- **THEN** o controle de fechar tem nome acessível "Dismiss notification", e um `closeLabel` próprio do toast continua vencendo

#### Scenario: Foco retorna ao dispensar pelo teclado

- **WHEN** o usuário tabula até o fechar de um toast e o aciona
- **THEN** o toast é removido e o foco volta ao elemento que estava focado quando o toast foi disparado

#### Scenario: Controle focado removido por update

- **WHEN** o usuário está com o foco na ação de um toast e um `update` remove a ação (`action: null`)
- **THEN** o foco vai para o controle de fechar do mesmo toast, a contagem reinicia pela duração cheia e continua pausada enquanto o foco estiver dentro, mesmo se o hover sair

#### Scenario: Candidatos inelegíveis são pulados ao restaurar o foco

- **WHEN** um `update` remove o controle focado e restam candidatos ocultos, inertes ou desabilitados (inclusive por `fieldset`) antes de um interativo válido da mensagem
- **THEN** o foco vai ao interativo válido; sem nenhum candidato elegível, volta à origem ou, com um modal aberto, ao elemento lembrado do modal
