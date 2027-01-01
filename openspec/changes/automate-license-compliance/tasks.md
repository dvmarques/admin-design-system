## 1. Inventário e política

- [x] Conferir inventário lockfile e SBOM real em npm 11, incluindo workspaces e variantes opcionais.
- [x] Implementar política, relatório, avaliação de expressões e exceções com evidências.
- [ ] Revisar dependências não permissivas e assets, conferir avisos e tarballs reais.

## 2. Validação e integração

- [x] Implementar testes de política, escopo, cobertura e falhas técnicas; rodar testes e prova de bloqueio/correção.
- [x] Integrar em modo advisory ao Security Gate e comprovar execução.
- [ ] Habilitar enforce somente após revisão do inventário e aprovação do mantenedor.
- [x] Documentar comandos, limites, critérios e procedimento de revisão.
- [ ] Executar `npm run format`, `npm run lint`, `npm run build`, `npm run typecheck`, `npm run test:quality`, `npm run test:e2e` e `openspec.cmd validate --all --strict` (ou equivalente Linux); conferir CI no SHA final. Nenhuma mudança visual ou de API prevista.

## Evidências de validação

- SHA `8012e65207180113879799a0823e11963c027b9c`: [Security Gate](https://github.com/dvmarques/admin-design-system/actions/runs/53207364398), auditoria em advisory concluída com 577 ocorrências permitidas, 39 em revisão, zero restritas e zero exceções; [relatório](https://github.com/dvmarques/admin-design-system/actions/runs/53207364398/artifacts/18428189844).
- [CI](https://github.com/dvmarques/admin-design-system/actions/runs/53207364440): format, lint, tipos, distribuição, testes Node (incluindo os oito testes da auditoria), Vitest e E2E nos três navegadores aprovados. A validação estrita OpenSpec e a conferência do SHA final continuam pendentes; os comandos locais agregados não foram executados.
