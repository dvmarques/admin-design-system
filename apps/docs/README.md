# Documentação visual

`apps/docs` executa o Storybook e consome somente as APIs públicas de
`@dvmarques/admin-ds-tokens`, `@dvmarques/admin-ds-components` e `@dvmarques/admin-ds-admin`.

```powershell
npm.cmd run dev --workspace @admin-ds/docs
```

O catálogo inicia em `http://localhost:6006` e permite alternar entre os
temas claro e escuro pela barra de ferramentas.

O catálogo usa Storybook 11 com docgen no servidor e TypeScript 6. As stories
CSF 3 e as páginas MDX geradas continuam suportadas. O comando de desenvolvimento
imprime a URL; abra-a manualmente no navegador.

Atualize `storybook`, `@storybook/react-vite` e `@storybook/addon-docs` em conjunto,
regenerando o lockfile pelo npm e validando o catálogo, os temas e o site Pages.
