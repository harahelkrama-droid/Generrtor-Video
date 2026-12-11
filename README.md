# Anime Photo Studio 📷⚡

Editor de fotos **100% no navegador** que aplica temas de anime nas suas fotos
para deixá-las mais bonitas no Instagram. Nada é enviado para servidores —
tudo acontece no seu dispositivo.

## Temas disponíveis

| Tema | Estilo |
|------|--------|
| 🔮 **Jujutsu Kaisen** | Energia amaldiçoada: roxo + ciano, contraste alto, brasas de energia subindo, vinheta forte |
| ❄️ **Re:Zero** | Melancolia gelada: azul frio, névoa no topo, tons cinematográficos |
| 📺 **Persona 4** | TV do mundo: amarelo vintage, sépia quente, linhas de scan de CRT |
| 🃏 **Persona 5** | Ladrões fantasma: vermelho + preto, contraste dramático, faixas diagonais |
| ⚔️ **Fate/Zero** | Noite de servos: azul-marinho sombrio, brilho dourado, partículas de comandos |
| 🌅 **Fate/stay night** | Unlimited Blade Works: céu carmesim, névoa quente de deserto, sépia dramático |
| 🍥 **Naruto** | Vila da Folha: laranja quente + verde folha, brasa de chakra |
| 🐉 **Dragon Ball** | Ki dourado: laranja + céu azul, aura de Super Saiyajin subindo |
| 💙 **KonoSuba** | Caos alegre: cores super saturadas, brilhos ciano e magenta, leve |
| 🐉 **Dragon Maid** | Kobayashi: pastel aconchegante, névoa quente, clima doméstico |
| ⛩️ **Demon Slayer** | Respiração do Sol: carmesim sombrio, brasas de fogo subindo, vinheta forte |
| 🕵️ **Spy × Family** | Espionagem elegante: verde musgo + rosa suave, névoa clara, toque vintage |
| 🏴‍☠️ **One Piece** | Grand Line: azul oceano + sol dourado, cores vibrantes de aventura |

## Como usar

1. **Envie sua foto** — arraste e solte (ou clique para escolher) JPG, PNG ou WEBP.
2. **Escolha o tema** — Jujutsu Kaisen, Re:Zero, Persona 4 ou Persona 5.
3. **Ajuste** — intensidade do tema, brilho, contraste e cor.
4. **Formato do post** — Original, 1:1 (feed), 4:5 (retrato) ou 9:16 (stories).
5. **Baixar** — salva em PNG em alta resolução, pronto para publicar.

## Extras

- **Selo do tema** — pequena placa com o nome do anime no canto da foto.
- **Granulação** — textura de filme para acabamento analógico.
- O recorte é automático em "cover" (sempre preenche o formato escolhido).

## Rodando localmente

Sem build, sem dependências:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

Ou qualquer servidor estático equivalente.

## Formatos de saída

- **Original** — até 1600px no maior lado, mantendo a proporção
- **1:1 Feed** — 1080 × 1080
- **4:5 Retrato** — 1080 × 1350 (melhor alcance no feed do Instagram)
- **9:16 Stories** — 1080 × 1920

## Privacidade

Suas fotos nunca saem do navegador. Não há upload, não há API, não há tracking.
