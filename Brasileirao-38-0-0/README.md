# 38-0-0 Brasileirão ⚽

Versão para o **Campeonato Brasileiro Série A** do jogo [38-0-0.com](https://38-0-0.com/).

Monte o **XI perfeito** com elencos lendários do futebol brasileiro e descubra se o seu time
seria capaz de fazer uma **temporada invicta**: 38 jogos, 38 vitórias, 0 empates, 0 derrotas
— o mítico **38-0-0** que nenhum clube jamais alcançou em pontos corridos.

## Como jogar

1. **Escolha a formação** — 7 esquemas clássicos: 4-3-3, 4-4-2, 4-2-4, 3-4-3, 3-5-2, 5-3-2, 5-4-1.
2. **Escolha o modo**:
   - **Clássico** — avaliações e estrelas à mostra; monte o time mais forte possível.
   - **Especialista** — avaliações escondidas; escolha no puro conhecimento de futebol.
3. **Gire** para sortear um clube/temporada lendário (Santos de Pelé, Flamengo de Zico,
   Vasco de Romário, Galo de Ronaldinho, e muitos outros).
4. **Escolha um jogador** daquele elenco para uma vaga aberta da sua escalação.
5. Repita até completar os **11 titulares**.
6. **Simule a temporada** e veja o resultado: vitórias–empates–derrotas, pontos e estrelas.

Quanto melhor o overall do XI, maior a chance do 38-0-0 — mas, assim como no original,
é **propositalmente difícil**: só um elenco de craques em todas as posições chega lá.

## Como rodar

É um jogo 100% no navegador, sem instalação nem servidor. Basta abrir o `index.html`:

```bash
# direto
xdg-open index.html        # Linux
open index.html            # macOS

# ou via servidor local
python3 -m http.server 8000   # depois acesse http://localhost:8000
```

## Estrutura

| Arquivo       | Descrição                                                        |
|---------------|------------------------------------------------------------------|
| `index.html`  | Estrutura das três telas (configuração, draft, resultado).       |
| `styles.css`  | Estilo, campo de futebol, painéis e confete.                     |
| `data.js`     | Base de clubes/temporadas lendárias e seus jogadores.            |
| `game.js`     | Lógica do draft, sorteio de clubes e simulação das 38 rodadas.   |

## Observações

- As avaliações dos jogadores são **aproximações nostálgicas** para fins do jogo,
  não estatísticas oficiais.
- Quer adicionar mais clubes/temporadas? Basta incluir um novo objeto em `CLUBES`
  dentro de `data.js` (com `nome`, `temporada`, `apelido`, `cores` e `jogadores`).
