# Como contribuir com o Admin Design System

O Admin DS distribui bibliotecas React reutilizáveis e mantém uma demo Next.js e um catálogo Storybook. Para preparar o ambiente e executar as aplicações, siga o [Guia de desenvolvimento](docs/development.md). Antes de contribuir, leia [AGENTS.md](AGENTS.md) (políticas obrigatórias), [README.md](README.md), [mapa de contexto](docs/agent-context-map.md) e [processo com IA](docs/ai-development-workflow.md).

## Governança e triagem

O mantenedor responsável é `@dvmarques`, identificado em `.github/CODEOWNERS`. Contribuições externas usam forks, sem acesso de escrita ao repositório original por padrão. O mantenedor decide o escopo, revisa contribuições externas e autoriza a integração. Releases e publicação permanecem sob sua responsabilidade.

Antes de começar, consulte as [issues existentes](https://github.com/dvmarques/admin-design-system/issues), incluindo as encerradas, e as changes OpenSpec. Abra uma issue no formulário adequado se não houver uma equivalente; descreva motivação, reprodução quando aplicável, escopo, critérios de aceite, impacto e validação. Aguarde alinhamento do mantenedor antes de implementar mudanças relevantes. Não publique relatos de segurança: consulte a [política de segurança](SECURITY.md).

Os labels `good first issue` e `help wanted` indicam, respectivamente, atividades delimitadas para novos contribuidores e oportunidades de colaboração de qualquer complexidade. Confirme com o mantenedor se uma tarefa está disponível.

## Fork e branch de trabalho

Na [página do ADS](https://github.com/dvmarques/admin-design-system), use **Fork** para criar sua cópia. Substitua `SEU_USUARIO` e o exemplo de branch pelos dados da contribuição:

```sh
git clone https://github.com/SEU_USUARIO/admin-design-system.git
cd admin-design-system
git remote add upstream https://github.com/dvmarques/admin-design-system.git
git fetch upstream
git switch -c docs/123-exemplo upstream/develop
```

Se já tiver um fork, reutilize-o e confirme os remotes com `git remote -v`. Use sempre `upstream/develop` como ponto de partida de uma nova contribuição. O mantenedor pode criar a branch diretamente no repositório original.

## Preparar o ambiente

Use a versão de Node indicada em `.nvmrc` (para desenvolvimento, Node 24.15 ou superior, exigido por `jsdom` 30) e npm estável 11 ou superior (`packageManager` fixa a referência da CI e publicação); instale dependências com `npm ci`. Consulte os scripts oficiais em `package.json`. Use `npm run validate` para a validação completa e `openspec.cmd validate --all --strict` para o OpenSpec (em Windows; em outras plataformas, `openspec` na mesma versão usada pela CI, em `.github/workflows/ci.yml`). Comandos úteis estão em [docs/openspec-commands.md](docs/openspec-commands.md). Não substitua verificações por aprovação presumida.

## Issue, branch e OpenSpec

1. Procure issues/changes existentes antes de criar trabalho duplicado. Escolha os formulários bug, enhancement ou documentation.
2. Confirme escopo, critérios de aceite, dependências, riscos, consumidores afetados e aprovações; leia apenas o contexto relevante usando o mapa.
3. Parta de `develop` para uma branch de trabalho nomeada `<tipo>/<número-da-issue>-<resumo-em-kebab-case>`, com tipo `feat`, `fix`, `docs` ou `chore` (por exemplo, `docs/210-contribution-openspec-governance`). Continue a branch existente quando já houver PR. Mensagens de commit e títulos de PR seguem `tipo(escopo opcional): descrição no imperativo (#N)`, como no histórico de `develop`.
4. Use OpenSpec para mudanças relevantes, proponha, revise e só então implemente. Escolha Fast, Standard ou Critical pela política em [docs/ai-development-workflow.md](docs/ai-development-workflow.md); Fast não elimina artefatos exigidos nem gates.
5. Execute testes de unidade, tipos, build, Storybook/consumidores, acessibilidade, temas e E2E aplicáveis. Documente evidências e limitações reais. Atualize `CHANGELOG.md` ou justifique a ausência.
6. Abra PR para `develop` do repositório original usando o template e siga o processo abaixo. PR em Draft não executa os jobs automáticos de PR; marque Ready for review quando validações locais estiverem concluídas e confira CI no SHA atual.
7. Conclua a change com o procedimento de [ciclo OpenSpec](docs/openspec-lifecycle.md). PRs comuns usam squash; PRs de release seguem [processo de release](docs/release-process.md), com merge commit.

## Enviar e acompanhar a PR

Publique a branch no seu fork:

```sh
git push -u origin docs/123-exemplo
```

No GitHub, abra a PR com base `dvmarques/admin-design-system:develop` e head da branch de trabalho do seu fork. Vincule a issue, informe a change OpenSpec aplicável, o impacto, os testes, evidências e limitações. Use a palavra-chave de fechamento apenas quando todos os critérios de aceite forem atendidos; caso contrário, cite a issue e peça o vínculo manual em Development.

Novos commits enviados à mesma branch atualizam a PR automaticamente. Para sincronizar a branch de trabalho com o upstream sem descartar alterações, execute:

```sh
git fetch upstream
git merge upstream/develop
git push
```

Resolva conflitos, revise novamente o diff e repita as validações aplicáveis antes de enviar. Não altere versões coordenadas ou blocos fechados do changelog em PR comum.

A CI de PR externa pode depender de autorização inicial do mantenedor para executar workflows. Isso não concede permissões de escrita ao autor. O mantenedor revisa alterações, pode solicitar correções e decide a integração por squash após os gates obrigatórios. A aprovação formal do GitHub não é exigida pelas regras atuais de develop: PR própria do mantenedor não precisa de aprovação de terceiros, mas continua sujeita aos checks, revisão do diff e autorização humana. Não tente aprovar a própria PR.

CODEOWNERS identifica o responsável e pode solicitar revisão automaticamente em PRs externas elegíveis; não constitui um gate de aprovação. Contribuidores externos não integram PRs nem publicam releases no upstream. PRs comuns têm destino develop; master e branches de release seguem exclusivamente o processo de release.

Não exponha credenciais, dados pessoais ou material de terceiros sem licença compatível; registre licenças e atribuições conforme [docs/licensing.md](docs/licensing.md) e não adicione dependências de runtime sem justificativa. Respeite os contratos públicos `Ads*`, `ads-` e `--ads-`; mudanças públicas exigem verificação de compatibilidade retroativa. Não descreva vulnerabilidades em issues ou PRs públicas: use o canal definido em [SECURITY.md](SECURITY.md).

Para mudanças com impacto no consumidor, escreva o `CHANGELOG.md` conforme a [política editorial](docs/release-process.md#política-editorial-do-changelog-issue-286): priorize o efeito público, não o inventário de atividades internas; mantenha a rastreabilidade na PR/issue e preserve versões fechadas.

## Referências

- [Workflow adaptativo](docs/ai-development-workflow.md)
- [Ciclo de changes OpenSpec](docs/openspec-lifecycle.md)
- [Comandos do OpenSpec](docs/openspec-commands.md)
- [Release](docs/release-process.md)
- [Configuração OpenSpec](openspec/config.yaml)
