# BrainArcade — Manual de Uso Web e Celular (Português do Brasil)

**Idiomas:** [English (US)](./USER_MANUAL.md) · [Español (España)](./USER_MANUAL.es-ES.md) · **Português (Brasil)**

Bem-vindo ao **BrainArcade**, uma plataforma educacional gratuita de quizzes, trivias e quebra-cabeças multiplayer em tempo real para salas de aula, grupos de estudo, eventos ao vivo e noites de jogos em família. Os jogadores entram na hora com um PIN de 6 dígitos — sem precisar de conta — enquanto os criadores montam, geram com IA e apresentam partidas ao vivo em qualquer computador ou celular.

- **Idiomas da interface:** Inglês (EUA), Espanhol (Espanha) e Português (Brasil) — altere a qualquer momento pelo seletor de idioma na barra superior.

---

## 1. Endereços de Acesso Rápido (URLs Web e Celular)

| Ação | URL Direta | Quem usa? |
| :--- | :--- | :--- |
| **Página Inicial** | https://brain-arcade-lake.vercel.app | Todos (campo rápido de PIN e visão geral) |
| **Entrar em uma Sala (PIN)** | https://brain-arcade-lake.vercel.app/join | **Jogadores** (Modo Convidado — sem cadastro) |
| **Cadastro / Login de Criador** | https://brain-arcade-lake.vercel.app/auth | **Criadores e Anfitriões** (e-mail ou Google) |
| **Painel do Criador** | https://brain-arcade-lake.vercel.app/dashboard | **Criadores conectados** (gerenciar e abrir jogos) |
| **Manual no App** | https://brain-arcade-lake.vercel.app/manual | Todos (manual Web e Celular em `pt-BR`, `en-US` e `es-ES`) |

---

## 2. Perfis de Acesso

| Perfil | Precisa de conta? | O que pode fazer? |
| :--- | :--- | :--- |
| **Jogador (Modo Convidado)** | **Não** | Entrar em salas ao vivo com PIN de 6 dígitos ou QR code, escolher avatar e apelido, responder aos 4 tipos de pergunta e disputar o placar ao vivo. |
| **Criador / Anfitrião** | **Sim** *(E-mail ou Google)* | Criar jogos manualmente ou com Assistente IA, importar modelos em 1 clique, conferir o Índice de Inclusão, abrir salas ao vivo e controlar o ritmo da partida. |

---

## 3. Instalação e Uso na Web e no Celular (Navegador + App PWA)

O BrainArcade roda direto em qualquer navegador moderno e também pode ser instalado como **Progressive Web App (PWA)** em tela cheia, com ícone na tela inicial (`display: standalone`, em pé ou deitado).

### Web no Computador (Windows, macOS, Linux, ChromeOS)

1. Acesse https://brain-arcade-lake.vercel.app no **Chrome**, **Edge**, **Safari** ou **Firefox**.
2. **Opcional — Instalar como aplicativo no computador (Chrome / Edge):**
   - Clique no botão **Instalar App** na barra superior de navegação (ou no ícone de instalação na barra de endereço) e confirme.
   - O BrainArcade abrirá em uma janela própria, sem abas do navegador ocupando espaço.

### Celular Android (Chrome / Edge / Samsung Internet)

1. Acesse https://brain-arcade-lake.vercel.app no seu celular ou tablet.
2. Toque em **Instalar App** na barra superior do BrainArcade (quando disponível) ou abra o menu **`⋮`** do navegador e toque em **Adicionar à tela inicial** / **Instalar aplicativo**.
3. Confirme em **Instalar**. O app aparecerá na tela inicial junto com os demais aplicativos.

### iPhone e iPad (iOS / iPadOS — Safari)

1. Acesse https://brain-arcade-lake.vercel.app no **Safari** *(o iOS exige o Safari para instalar apps web na tela inicial)*.
2. Toque no botão **Compartilhar** (quadrado com seta para cima).
3. Role para baixo e toque em **Adicionar à Tela de Início**.
4. Confirme o nome (**BrainArcade**) e toque em **Adicionar**.

> [!NOTE]
> **Conexão necessária:** Salas ao vivo, entrada por PIN e placares em tempo real exigem internet ativa. Se ficar sem rede, o app exibirá a tela `/offline` (**Você está offline**) com o botão **Tentar reconectar**.

---

## 4. Como se Cadastrar e Entrar (Apenas Criadores e Anfitriões)

> [!TIP]
> **Jogadores NÃO precisam fazer cadastro:** Alunos e convidados entram direto sem conta em https://brain-arcade-lake.vercel.app/join.

Se você deseja criar, salvar ou apresentar quizzes pela Web ou Celular:

1. Acesse https://brain-arcade-lake.vercel.app/auth (ou toque em **Login de Criador** na barra superior / **Abrir Estúdio do Criador** na página inicial).
2. Escolha uma das duas formas de cadastro:
   - **Opção A — Cadastro com E-mail e Senha:**
     1. Selecione a aba **Criar Conta**.
     2. Preencha seu **Nome de exibição** (ex.: `Prof. Nova`), **E-mail** e **Senha**.
     3. Toque em **Criar Conta de Criador**.
     4. Abra sua caixa de entrada e clique no link de confirmação (*"Verifique seu e-mail para confirmar a conta e depois faça login."*).
     5. Volte para https://brain-arcade-lake.vercel.app/auth, abra a aba **Entrar** e clique em **Entrar no Estúdio**.
   - **Opção B — Conta do Google:**
     - Toque em **Continuar com o Google** e escolha sua conta. Você entrará direto no painel de criador (`/dashboard`).
3. *(Apenas em desenvolvimento local sem Supabase)*: No **Modo Arcade Local**, clique em **Entrar no Estúdio Local (Demo Instantânea)** para testar na hora com quizzes prontos salvos no navegador.

---

## 5. Como Jogar (Guia do Jogador — Web e Celular)

### Passo 1: Entrar em uma Sala ao Vivo

Você pode entrar em uma partida de **três formas**:

1. **Ler QR Code (Celular):** Aponte a câmera do celular para o QR code na tela do anfitrião para abrir a sala com o PIN já preenchido.
2. **Abrir Link de Convite:** Toque ou clique no link enviado pelo anfitrião.
3. **Digitar o PIN manualmente:**
   - Acesse https://brain-arcade-lake.vercel.app, digite o **PIN do jogo de 6 dígitos** em **Entre em um Jogo** e toque em **Entrar na Sala Arcade**, **ou**
   - Vá direto para https://brain-arcade-lake.vercel.app/join (ou toque em **Entrar com PIN** no topo) e digite o **PIN do Jogo (6 Dígitos)**.

### Passo 2: Escolher Avatar e Apelido

1. Em `/join`, toque em **Trocar** ao lado de **Avatar Arcade** para escolher seu personagem.
2. Digite seu **Apelido** (use um nome adequado; o anfitrião pode remover apelidos impróprios).
3. Toque em **Entrar no Jogo**.
4. Ao ver **"Você entrou!"** e **"Pronto para Jogar"**, confira se seu nome apareceu na tela do anfitrião e aguarde o início (**INICIAR JOGO**).

> [!TIP]
> **Se você for removido da sala:** Se o anfitrião remover seu apelido, aparecerá **Removido da Sala**. Toque em **Voltar à Tela de Entrada** e entre novamente com outro apelido.

### Passo 3: Responder às Perguntas (Os 4 Modos de Jogo)

Cada rodada começa com uma contagem de 3 segundos (**Olhos Atentos!**), seguida pela pergunta ativa. Após enviar, sua resposta fica travada (**Resposta Confirmada!**) até os demais responderem ou o tempo acabar.

#### 1. Quiz Clássico
- **Sinais visuais:** De 2 a 4 botões grandes identificados por **cores**, **formas geométricas** (`▲`, `◆`, `●`, `■`) e **letras** (`A`, `B`, `C`, `D`).
- **Celular:** Toque no botão escolhido.
- **Web no Computador:** Clique no botão ou pressione as teclas numéricas **`1`**, **`2`**, **`3`** ou **`4`**.

#### 2. Verdadeiro / Falso
- **Celular:** Toque em **Verdadeiro** ou **Falso**.
- **Web no Computador:** Clique ou pressione **`T`**, **`V`** ou **`1`** para **Verdadeiro**, e **`F`** ou **`2`** para **Falso**.

#### 3. Ordenar Sequência
- Os itens chegam embaralhados. Organize na ordem cronológica ou lógica correta de cima (**1**) para baixo.
- **Celular e Computador:** Toque nos botões grandes (`48×48` px) de **Subir (`↑`)** e **Descer (`↓`)** ao lado de cada item (ou use `Tab` + `Enter` no teclado).
- Ao terminar, toque em **Confirmar Sequência**.

#### 4. Digitar Resposta
- Digite sua resposta no campo de texto e toque em **Enviar Resposta** (ou `Enter`).
- Espaços extras no início, fim ou duplicados são ignorados automaticamente. Letras maiúsculas e minúsculas só importam se o criador ativar **Diferenciar maiúsculas**.

### Passo 4: Pontuação, Sequências e Resultados

- **Pontos por Velocidade:**
  - Cada acerto padrão vale entre **500 e 1.000 pontos base**: responder na hora garante até **1.000 pts**, enquanto responder no limite do tempo vale **500 pts**.
  - **Rodada de Pontos em Dobro (`2X PONTOS EM DOBRO`):** Os pontos base dobram para **1.000–2.000 pts**.
  - **Modo Sem Tempo:** Se o anfitrião ativar **Sem tempo (Anfitrião)**, não há cronômetro (`∞`).
- **Bônus de Sequência (Streak):**
  - Acertos seguidos geram bônus a partir do **2.º acerto consecutivo (`+100 pts`)**, somando `+100` a cada rodada certa até o máximo de **`+500 pts`** (com 6 ou mais acertos seguidos).
  - Errar ou estourar o tempo rende **`0 pts`** e zera sua sequência.
- **Telas de Resultado e Fim de Jogo:**
  - **Resultado da Pergunta:** Mostra **Correto!**, **Não foi dessa vez!** ou **Tempo Esgotado!**, pontos ganhos, sequência atual e colocação.
  - **Placar:** Mostra os **Melhores Jogadores** e sua posição (`#rank`).
  - **Pódio Final:** Celebra o 1.º, 2.º e 3.º lugar junto à **Classificação Final**. Toque em **Entrar em Outro Jogo** ao encerrar.

---

## 6. Como Criar e Apresentar Jogos (Guia de Criador e Anfitrião)

Criadores podem montar, editar e iniciar jogos tanto pelo **Computador** quanto pelo **Celular / App PWA**.

### Passo 1: Gerenciar Jogos no Painel

Acesse https://brain-arcade-lake.vercel.app/dashboard (**Seus Jogos Arcade**) para:
- **Modelos Prontos em 1 Clique:** Importar quizzes educacionais prontos para jogar.
- **Criar Jogo:** Começar um quiz em branco do zero.
- **Gerador de Quiz com IA:** Criar um jogo inteiro automaticamente com o Gemini.
- **Ações por jogo:** **Iniciar ao Vivo**, **Editar**, **Duplicar** ou **Excluir** (toque novamente em **Confirmar**).

### Passo 2: Editar e Revisar no Estúdio (`/studio/[gameId]`)

1. **Cabeçalho do Jogo:** Defina o **Título do Jogo**, **Categoria** e cor da capa (exibe o nome da cor em texto acessível, ex.: *"Cor selecionada: ..."*).
2. **Perguntas:** Toque em **Adicionar Pergunta**, navegue entre perguntas (`P1`, `P2`...) ou reordene/duplique.
3. **Configurar cada Pergunta:**
   - **Modo da Pergunta:** `Quiz Clássico`, `Verdadeiro / Falso`, `Ordenar Sequência` ou `Digitar Resposta`.
   - **Tempo:** Duração por pergunta.
   - **Multiplicador de Pontos:** `Padrão (1x)` ou `Dobro (2x)`.
   - **Enunciado da Pergunta** e **URL da Imagem (Opcional)**.
   - **Texto Alternativo (Leitores de Tela):** Sempre que adicionar uma imagem, descreva o conteúdo (ex.: *"Diagrama do sistema solar mostrando Marte"*) para participantes cegos ou com baixa visão.
   - **Respostas:** Marque o visto na alternativa correta no Quiz Clássico, escolha Verdadeiro/Falso, ordene as etapas em Ordenar Sequência (`1 → total`) ou liste as respostas aceitas separadas por vírgula em Digitar Resposta.
4. **Gerar com Assistente IA:**
   - Clique em **Assistente IA**, informe um **Tema ou Texto de Apoio**, ajuste a quantidade de perguntas nos botões grandes (`48×48`) **`-` / `+`**, escolha a **Dificuldade** (`Fácil`, `Médio`, `Difícil`) e os **Modos de Pergunta**.
5. **Conferir o Índice de Inclusão (`X/4`):**
   - Verifica texto alternativo das imagens, enunciados claros, tempos adequados (`>= 15s` / `>= 20s` em ordem) e texto independente de cor (evita instruções como *"clique no botão vermelho"*).
6. **Testar no Simulador de Visão:**
   - Expanda **Simular Visão** no estúdio para visualizar a tela em **Normal**, **Protanopia**, **Deuteranopia**, **Tritanopia**, **Escala de Cinza** e **Baixa Visão**.
7. Clique em **Salvar** e depois em **Iniciar ao Vivo**.

### Passo 3: Apresentar a Partida ao Vivo (`/host/[sessionId]`)

#### Fluxo da Partida ao Vivo

```mermaid
flowchart LR
    lobby["SALA DE ESPERA (Ritmo, PIN e QR)"] --> intro["CONTAGEM (3s Prepare-se!)"]
    intro --> active["PERGUNTA ATIVA (Tempo e Respostas)"]
    active --> result["RESULTADOS (Gráfico e Gabarito)"]
    result --> board["PLACAR (Melhores Jogadores)"]
    board -->|Mais perguntas| intro
    board -->|Última pergunta| podium["PÓDIO FINAL (1.º, 2.º e 3.º)"]
```

#### Controles do Anfitrião
- **Compartilhar Sala:** Mostre o **PIN** e o **QR code** em projetor/tela compartilhada ou clique em **Copiar Link**.
- **Testar antes de começar:** Use **Abrir Aba de Jogador** ou **+ Bot Demo** para testar o fluxo sozinho.
- **Moderar Sala:** Clique em **Remover** ao lado de qualquer apelido inadequado.
- **Som:** Silencie ou ative os efeitos sonoros no topo da tela do anfitrião.
- **Escolher Ritmo Inclusivo da Partida** *(antes de iniciar)*:
  - **Padrão (`1x`):** Mantém o tempo configurado em cada pergunta.
  - **Estendido (`1.5x`):** Dá 50% mais tempo por pergunta.
  - **Relaxado (`2x`):** Dobra o tempo de cada pergunta.
  - **Sem tempo (Anfitrião):** Remove o cronômetro automático (`∞`); avance manualmente com **Encerrar Pergunta**.
- **Conduzir a Partida:** Clique em **INICIAR JOGO** e use **Encerrar Pergunta**, **Mostrar Placar**, **Próxima Pergunta** e **Mostrar Pódio Final** (com **Jogar Novamente** ao final).

---

## 7. Acessibilidade e Recursos Inclusivos (Web e Celular)

Toque no botão **Acessibilidade** na barra superior (também presente nas telas ao vivo de Anfitrião e Jogador) para abrir **Configurações de Acessibilidade**. Pressione **`Esc`** ou toque em **Fechar** para sair. As preferências ficam salvas automaticamente no navegador.

| Configuração | O que faz | Indicado para |
| :--- | :--- | :--- |
| **Modo Alto Contraste (AAA)** | Muda para fundo preto puro `#000000` com bordas de altíssimo contraste. | Baixa visão, salas muito claras, reflexo no celular |
| **Paleta Segura para Daltonismo** | Usa botões **Okabe-Ito verificados >= 4.5:1** (Protanopia, Deuteranopia, Tritanopia) e avisos Azul/Âmbar junto a formas e letras. | Protanopia, Deuteranopia, Tritanopia e daltonismo |
| **Modo Leitura para Dislexia** | Ativa a fonte **Atkinson Hyperlegible** com maior espaçamento entre letras e linhas. | Dislexia e cansaço visual na leitura |
| **Tamanho do Texto (`100%` / `125%` / `150%`)** | Amplia textos da interface mantendo o zoom com os dedos habilitado no celular. | Baixa visão e leitura confortável |
| **Reduzir Movimento** | Desativa pulsação do cronômetro, animações e confetes no pódio (também respeita o ajuste do sistema). | Sensibilidade a movimento e foco |
| **Ler Perguntas Automaticamente e Velocidade (`0.8x`–`1.25x`)** | Lê novas perguntas em voz alta com **legendas destacadas palavra por palavra**; inclui botões manuais **Ouvir / Parar**. | Leitura auditiva, baixa visão e crianças |
| **Alertas por Vibração** | Vibração tátil discreta ao tocar opções e ver resultados em celulares compatíveis. | Retorno tátil sem áudio |
| **Dicas de Atalhos de Teclado** | Mostra teclas `1–4` e `T/F` diretamente nos botões de resposta. | Uso ágil com teclado ou acionadores |

No mesmo painel, toque em **Declaração de Acessibilidade e Atalhos** para consultar a conformidade WCAG 2.1 AA / EN 301 549 ou toque em **Restaurar Padrões**.

- **Leitores de tela (TalkBack, VoiceOver, NVDA, JAWS):** Conta com link **Pular para o conteúdo principal** (`Tab` no topo), foco visível `:focus-visible`, anúncios `aria-live` para contagem regressiva e transições, e rótulos descritivos nos gráficos.

---

## 8. Comparativo Web vs. Celular e Atalhos de Teclado

### Web no Computador vs. Web no Celular / PWA

| Aspecto | Web no Computador | Web no Celular e App PWA |
| :--- | :--- | :--- |
| **Uso ideal** | Tela do **Anfitrião** (projetor / videochamada) e criação rápida no Estúdio. | Controle individual do **Jogador** e apresentação portátil. |
| **Comandos** | Mouse ou teclado (`1–4`, `T`, `F`, `Tab` + `Enter`). | Botões grandes de toque e setas de **`48×48` px** + vibração opcional. |
| **Instalação** | Botão **Instalar App** no Chrome / Edge. | **Adicionar à tela inicial** / **Instalar App** no Android e Safari iOS. |
| **Zoom e Fonte** | Zoom do navegador + **Tamanho do Texto (`100–150%`)**. | **Zoom com pinça** habilitado + **Tamanho do Texto (`100–150%`)**. |

### Atalhos de Teclado Ao Vivo

| Tecla | Ação |
| :--- | :--- |
| **`Tab` / `Shift + Tab`** | Navegar controles (o primeiro `Tab` exibe **Pular para o conteúdo principal**; ordena sequências) |
| **`Enter` / `Espaço`** | Acionar botão focado, mover itens da sequência ou enviar resposta digitada |
| **`1` `2` `3` `4`** | Escolher opções `A`, `B`, `C`, `D` no **Quiz Clássico** |
| **`T` / `V` / `1`** e **`F` / `2`** | Escolher **Verdadeiro** ou **Falso** em **Verdadeiro / Falso** |
| **`Esc`** | Fechar **Configurações de Acessibilidade** ou janelas modais |

---

## 9. Solução de Problemas e Perguntas Frequentes

- **Aparece "Sala de jogo não encontrada" ao digitar o PIN:**
  Confira os 6 dígitos e verifique com o anfitrião se a sala ainda está aberta.
- **Link de confirmação de e-mail falhou ou expirou ao criar conta:**
  Volte para https://brain-arcade-lake.vercel.app/auth para se cadastrar ou entrar novamente, ou clique em **Continuar com o Google**. Confira também a caixa de spam.
- **Botão "Instalar App" não aparece no iPhone ou iPad:**
  No iOS/iPadOS, abra https://brain-arcade-lake.vercel.app no **Safari**, toque em **Compartilhar** e selecione **Adicionar à Tela de Início**.
- **Leitura em voz alta ou efeitos sonoros não saem no celular:**
  Navegadores móveis costumam exigir um primeiro toque na tela para liberar voz ou áudio. Toque em **Ouvir** em uma pergunta ou ative o som na tela do anfitrião e verifique o volume de mídia.
- **Sem vibração nos alertas táteis:**
  A vibração via web funciona em celulares Android compatíveis (Chrome/Edge/Firefox); o Safari no iOS bloqueia a API de vibração web.
- **Aparece "Você está offline":**
  Verifique o Wi-Fi ou dados móveis e toque em **Tentar reconectar**.
