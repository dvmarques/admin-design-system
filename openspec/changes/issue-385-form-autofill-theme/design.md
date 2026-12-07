## Context

A folha de estilos do navegador pode impor cores ao estado autofill, inclusive no Chromium. Os controles compartilham `ads-form-control`; o campo de senha reutiliza `AdsInput`.

## Goals / Non-Goals

- Usar o mesmo fundo semântico do estado manual correspondente, texto e cursor, mantendo bordas e foco.
- Não interferir em valores, eventos, atributos autocomplete, semântica nativa ou integração de gerenciadores de senhas.
- Não alterar globalmente a aparência de outros controles nativos por meio de color-scheme.

## Decisions

- Selecionar elementos input e textarea com a classe compartilhada (sem alterar o select, cuja seta pode usar imagem de fundo) e as pseudo-classes nativas de autofill; limitar a correção ao estado ativo e não aplicá-la em cores forçadas.
- Cobrir o fundo imposto pelo navegador com sombra interna; compor a sombra com as utilidades de foco do Tailwind no build interno, sem exigir Tailwind ou variáveis novas do consumidor.
- Usar os tokens existentes para fundo normal, hover, somente leitura, desabilitado e texto; preservar borda, opacidade, outline e anel de foco. Compartilhar a variável interna dos estados para evitar repetir o seletor de autofill e manter o orçamento de distribuição, sem alterar os limites não afetados. A CI mediu aumento de 901 B publicados e 160 B gzip sobre a referência; o limite gzip do pacote e os limites CSS dos cenários consumidores são ajustados proporcionalmente, com confirmação na CI seguinte. Nenhum orçamento de JavaScript isolado ou distribuição completa é elevado.
- Manter as fronteiras client/server, DOM, ARIA e API existentes. Nenhum JavaScript de runtime, dependência ou mudança de distribuição.
- Validar o CSS publicado sem preflight, em ambos os temas, inclusive overrides e estados. Reutilizar a Demo Next.js e documentar nos exemplos de formulário existentes.
- Alternativas: sobrescrever background-color diretamente não supera regras nativas importantes; atrasar transições por minutos interfere na interação; color-scheme sozinho não garante as cores semânticas. A sombra interna permite preservar o comportamento nativo.

## Risks / Trade-offs

- O autofill de credenciais depende do navegador e do perfil. O teste força a pseudo-classe por CDP no Chromium; um pseudo-estado forçado não prova a integração real com o gerenciador de senhas; registrar separadamente a validação nativa.
- Verificar precedência de hover, readonly e disabled, composição do foco, contraste e personalizações. Não atualizar snapshots sem revisão intencional.
- Rollback: remover as regras localizadas, sem migração de API ou tokens.
