## Why

A issue #411 corrige a divergência entre `engines.npm >=11.0.0` e o bloqueio exato de npm 11.19.1 que impediu preparar a 0.1.6 com npm 12.2.3.

Perfil **Critical**: mudança no contrato do processo de release e na compatibilidade da toolchain.

## What Changes

- Aceitar npm estável 11 ou superior na preparação local, mantendo a versão fixa de referência na CI e na publicação.
- Preservar a instalação offline, coordenação de versões, aprovação editorial e demais gates.
- Atualizar testes, orientações e spec; comprovar compatibilidade do lockfile entre npm 11 e 12.

Fora do escopo: alteração da versão de referência da CI, publicação, APIs públicas, componentes, tokens e apps de demonstração.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `release-process`: flexibiliza a versão local do npm e mantém a referência automatizada.

## Impact

Scripts de release, testes e documentação. Nenhum pacote distribuído ou API pública é alterado; não há impacto visual, acessibilidade, estilos, bundle ou comportamento dos apps. Consumidores recebem releases pelo mesmo processo validado.
