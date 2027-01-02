## Context

A CI possui Security Gate com npm audit. O npm já fornece SBOM; o lockfile v3 preserva a declaração original de licença, escopos e variantes opcionais de outras plataformas. O SBOM pode normalizar ou omitir expressões e não prova distribuição efetiva. `docs/licensing.md` e `THIRD_PARTY_NOTICES.md` são as referências para materiais incorporados.

## Goals / Non-Goals

- Detectar declarações não autorizadas, ausentes e condicionais, com saída auditável e falhas técnicas distintas.
- Não inferir compatibilidade jurídica nem distribuição a partir de `dev` ou `optional`.
- Não mudar API, componentes, acessibilidade, temas, CSS, tokens ou bundles.

## Decisions

- Usar npm SBOM CycloneDX com lockfile e todos os workspaces; cruzar entradas pela identidade `nome@versão` do SBOM npm 11.19.1, preservando todos os caminhos, escopos e origens do lockfile; identidades compartilhadas com proveniência divergente exigem revisão. Manter a licença bruta do lockfile para não perder cláusulas WITH. Divergências e lacunas requerem revisão, não aprovação automática.
- Política inicial conservadora: allowlist, revisão e restrição; expressões OR permitem alternativa explicitamente escolhida, AND exige todas as obrigações e WITH é revisada. Sem parser externo inicialmente; sintaxe não reconhecida permanece em revisão. Exceções exatas por caminho/pacote/versão/expressão/escopo, justificativa, responsável e validade.
- Modo advisory na primeira etapa, com erro técnico bloqueante. Política aprovada em 2027-01-01; configurar enforce no job SCA após revisão e registro dos aceites específicos, preservando os checks existentes. Confirmar o modo obrigatório na CI final.
- Não tratar inventário como prova de licença real; verificar tarballs, fontes, ícones, avisos e atribuições separadamente. Rollback: remover a etapa ou voltar ao modo advisory sem desabilitar npm audit.

## Risks / Trade-offs

- Dependências de desenvolvimento podem ser incorporadas no bundle; escopo do lockfile é apenas indício. Licenças desconhecidas ou variantes de plataforma permanecem explícitas. Revisão de origem e distribuição continua obrigatória.
- O conector pode não ter permissão de workflows; caso ocorra, manter integração pendente e registrar instrução ao mantenedor.
