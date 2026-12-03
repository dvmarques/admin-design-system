## ADDED Requirements

### Requirement: Borda configurável exclusivamente para foto

AdsAvatar MUST aceitar configuração pública opcional de borda da foto com os valores control e none. A omissão MUST preservar o comportamento visual anterior. O fallback MUST preservar os tons e cores livres existentes independentemente da opção de foto.

#### Scenario: Foto com borda de controle

- **WHEN** uma foto utilizável é exibida com photoBorder control
- **THEN** a borda usa a cor semântica de borda dos controles no tema atual

#### Scenario: Foto sem borda

- **WHEN** uma foto utilizável é exibida com photoBorder none
- **THEN** não há borda visível e as dimensões externas são preservadas

#### Scenario: Fallback com opção de foto

- **WHEN** a foto está ausente ou falha com qualquer opção de borda
- **THEN** as iniciais mantêm o estilo definido pelo tom e pelas cores livres

### Requirement: Tamanho público de perfil

AdsAvatar MUST oferecer o tamanho profile, com token de 192 px na raiz padrão, proporção quadrada, cantos arredondados e fallback legível, sem alterar sm, md e lg.

#### Scenario: Foto e iniciais em perfil

- **WHEN** o consumidor seleciona profile em espaço suficiente
- **THEN** foto e fallback ocupam 192 por 192 px nos temas claro e escuro

#### Scenario: Contêiner estreito

- **WHEN** o espaço disponível é menor que o tamanho de perfil
- **THEN** o avatar mantém a proporção quadrada sem provocar overflow horizontal

### Requirement: Recuperação após retorno de origem

AdsAvatar MUST permitir nova tentativa após cada alteração de src e MUST NOT ocultar uma foto atual por falha de origem obsoleta.

#### Scenario: Retorno à origem anterior

- **WHEN** A falha, src muda para B ou fica ausente e depois retorna a A
- **THEN** A é novamente tentada e o fallback permanece disponível se falhar
