## 1. Inventário e política

- [x] Conferir inventário lockfile e SBOM real em npm 11, incluindo workspaces e variantes opcionais.
- [x] Implementar política, relatório, avaliação de expressões e exceções com evidências.
- [x] Triar as 39 ocorrências por licença, escopo, proveniência e grafo de dependências; documentar proposta de política.
- [x] Concluir verificação de distribuição e atribuições no escopo atual, comprovar os tarballs upstream com proveniência divergente e registrar aceites aprovados.

## 2. Validação e integração

- [x] Implementar testes de política, escopo, cobertura e falhas técnicas; rodar testes e prova de bloqueio/correção.
- [x] Integrar em modo advisory ao Security Gate e comprovar execução.
- [x] Configurar enforce após revisão do inventário e aprovação do mantenedor.
- [x] Documentar comandos, limites, critérios e procedimento de revisão.
- [ ] Executar `npm run format`, `npm run lint`, `npm run build`, `npm run typecheck`, `npm run test:quality`, `npm run test:e2e` e `openspec.cmd validate --all --strict` (ou equivalente Linux); conferir CI no SHA final. Nenhuma mudança visual ou de API prevista.

## Evidências de validação

- SHA `8012e65207180113879799a0823e11963c027b9c`: [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/53207364398), auditoria em advisory concluída com 577 ocorrências permitidas, 39 em revisão, zero restritas e zero exceções; [relatório](https://github.com/dvmarques/admin-design-system/actions/runs/53207364398/artifacts/18428189844).
- [CI](https://github.com/dvmarques/admin-design-system/actions/runs/53207364440): format, lint, tipos, distribuição, testes Node (incluindo os oito testes da auditoria), Vitest e E2E nos três navegadores aprovados. A [validação estrita OpenSpec](https://github.com/dvmarques/admin-design-system/actions/runs/53207364440/job/164768196759) também passou neste SHA; a conferência do SHA final continua pendente e os comandos locais agregados não foram executados.
- [Triagem de licenças e proposta de política](../../../docs/security/license-review-480.md): 39 ocorrências classificadas por grupo, com ações e pendências explícitas. Adicionadas checagens de distribuição e cópias de avisos no Pages; confirmar CI no novo SHA.
- [Evidência de proveniência](https://github.com/dvmarques/admin-design-system/actions/runs/53209932796/job/164776191927): três pares de tarballs com integridade e conteúdo idênticos; dois pares com avisos idênticos, wasm-util sem aviso separado. [CI](https://github.com/dvmarques/admin-design-system/actions/runs/53209932784) e [Pages](https://github.com/dvmarques/admin-design-system/actions/runs/53209932798) aprovados no SHA `33edb3b`. Aceites, revisão da atribuição e CI final pendentes.
- Política aprovada em 2027-01-01: BlueOak na allowlist, 35 exceções específicas com revisão em 2027-04-01. O modo obrigatório foi configurado; comprovar execução real na CI final. Wasm-util aceito somente no toolchain, aviso MIT upstream preservado como referência complementar; revisar antes de redistribuir.
