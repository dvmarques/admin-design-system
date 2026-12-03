## Context

O avatar atual usa tamanhos sm/md/lg e combina borda e fundo do tom no contêiner. O menu usa sm no gatilho e lg na identidade, com tom primary por padrão. A falha é registrada por origem e há tratamento antes da hidratação.

## Goals / Non-Goals

- Permitir configuração explícita da borda da foto e tamanho de perfil, sem CSS interno no consumidor.
- Preservar defaults, acessibilidade e dimensões compactas do menu.
- Não alterar autenticação, organização ou upload.

## Decisions

1. Propor `photoBorder?: AdsAvatarPhotoBorder`, com valores `control` e `none`. Omissão preserva exatamente o estilo anterior, inclusive cores livres. Exportar o tipo no entrypoint público. A opção explícita prevalece apenas enquanto a foto é exibida; no fallback prevalecem as regras atuais de tom e cores livres.
2. Propor `size="profile"` e token semântico `--ads-dimension-avatar-profile` de 12rem (192 px na raiz padrão), integrado à fonte e geração de tokens. Usar dimensões quadradas, cantos arredondados, recorte object-cover e iniciais proporcionais; limitar a largura disponível sem deformar. Usar o token existente `--ads-color-border-control`.
3. Expor `user.avatarPhotoBorder` em AdsAccountMenuUser e repassar ao gatilho e à identidade. Não expor tamanho de perfil no menu compacto.
4. Garantir que cada mudança de src permita nova tentativa, inclusive A falha → B → A e ausência intermediária; impedir que eventos obsoletos ocultem a imagem atual. Preservar detecção de falha pré-hidratação e alt/fallback acessíveis.
5. Manter fronteiras client existentes. Usar classes estáticas e variáveis CSS semânticas, com CSS compilado distribuído pelos exports atuais; nenhuma configuração Tailwind exigida no consumidor Next.js.

Alternativas: booleano de borda é menos expressivo; tamanho CSS arbitrário perde consistência; alterar o default quebra compatibilidade visual. Não adotar essas alternativas.

## Risks / Trade-offs

- Borda pode competir com cores livres: separar o estado de foto do fallback e testar precedência.
- Tamanho maior pode exceder contêineres: testar largura reduzida e proporção.
- Regressões de hidratação e nome acessível: manter contrato existente e testar SSR, troca de origem e menu.
- Sem novas dependências; impacto de bundle limitado às classes, tokens e lógica adicional, a verificar no build.

## Migration Plan

Mudanças aditivas, sem migração obrigatória. Consumidores existentes não precisam alterar props. Rollback por reversão conjunta dos contratos, estilos, tokens e exemplos antes da publicação.

## Evidências de CI e orçamento

- A distribuição de components mediu 314010 bytes na CI do commit `4c743c6`,
  contra o limite anterior de 313500. O teto passa a 315000 bytes (+1500,
  aproximadamente 0,48%), para acomodar a API de perfil, borda e recuperação
  de imagem; o limite gzip permanece inalterado.
- A CI encontrou overflow no exemplo em grid estreito. O componente recebe
  largura mínima zero e o exemplo usa coluna flexível; o teste continua exigindo
  120 × 120 px e borda temática.
- A divergência do snapshot existente `componentes-dark` não é uma mudança
  visual pretendida; não atualizar a baseline sem identificar e revisar a causa.

- Na CI do commit `57cbb66`, components ficou em 314022 bytes e 93964 bytes
  gzip, dentro dos limites. O cenário combinado admin-public mediu 16723 bytes
  de CSS gzip, 23 acima do teto. Ajustado exclusivamente esse teto para 16800
  bytes (+100, aproximadamente 0,6%); demais orçamentos e testes preservados.
