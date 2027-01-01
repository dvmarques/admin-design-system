## 1. Inventário e política

- [ ] Conferir inventário lockfile e SBOM real em npm 11, incluindo workspaces e variantes opcionais.
- [ ] Implementar política, relatório, avaliação de expressões e exceções com evidências.
- [ ] Revisar dependências não permissivas e assets, conferir avisos e tarballs reais.

## 2. Validação e integração

- [ ] Implementar testes de política, escopo, cobertura e falhas técnicas; rodar testes e prova de bloqueio/correção.
- [ ] Integrar em modo advisory ao Security Gate e comprovar execução; habilitar enforce somente após aprovação do mantenedor.
- [ ] Documentar comandos, limites, critérios e procedimento de revisão.
- [ ] Executar `npm run format`, `npm run lint`, `npm run build`, `npm run typecheck`, `npm run test:quality`, `npm run test:e2e` e `openspec.cmd validate --all --strict` (ou equivalente Linux); conferir CI no SHA final. Nenhuma mudança visual ou de API prevista.
