## Context

Os dois modos resolvem a opção confirmada por value, priorizando options sobre os fallbacks existentes. O input diferencia seleção de texto livre; o popover separa pesquisa da seleção.

## Goals / Non-Goals

**Goals:** descrição atualizada no render, sem estado redundante, acessível e opt-in; preservação do layout legado e dos contratos de formulário.

**Non-Goals:** alterar seleção, pesquisa, validação, dependências ou temas.

## Decisions

- Derivar a descrição da opção resolvida em cada render; no input, não exibir quando o texto representa edição livre. Não adicionar efeitos ou caches.
- Manter a descrição abaixo do controle tanto aberto quanto fechado, quando houver seleção confirmada. Usar ID estável e compor aria-describedby sem sobrescrever descrições e erros de AdsField. No popover customizado, fornecer a relação em triggerProps.
- Não criar elementos nem mudar classes quando a descrição estiver ausente ou desabilitada. Quando visível, usar espaçamento e tipografia semânticos existentes, quebra de palavras e layout vertical. A ancoragem do overlay deve permanecer no controle.
- Alternativa descartada: repetir a descrição no label, pois alteraria o nome acessível e truncaria informações; usar AdsField externamente duplicaria a resolução da opção.
- Manter a fronteira Client Component, classes estáticas compiladas pelo Tailwind e tokens existentes para ambos os temas, sem CSS global novo ou dependência de configuração do consumidor Next.js.

## Risks / Trade-offs

- Mudança de altura opt-in: verificar posicionamento dos overlays e descrições extensas em telas estreitas.
- Descrição ausente ou texto livre: remover o elemento e a referência ARIA juntos.
- Consumidores atuais não precisam migrar; rollback por remoção da prop. Impacto mínimo no bundle, sem dependências adicionais.

## Evidência de distribuição

O job de artefatos da CI 1872 mediu 311827 bytes de JS/CSS publicados em components, acima do teto anterior de 310500. O teto foi ajustado para 312000 bytes (+1500 bytes, menos de 0,5%). A CI 1874 confirmou essa métrica e mediu 93264 bytes gzip por arquivo, acima do teto anterior de 93000. Ajustar o teto gzip para 93500 bytes (+500 bytes, cerca de 0,54%), preservando os limites de distribuição total e cenários. A validação dos novos tetos e das demais métricas permanece obrigatória.
