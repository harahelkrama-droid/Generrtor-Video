# Generrtor-Video

Site interativo que transforma um roteiro de vídeo em vídeos animados prontos para
publicação, com aprovação humana em cada etapa e agendamento para Instagram e YouTube.

## Fluxo completo

1. **Roteiro** — você coloca o roteiro do vídeo e ajusta configurações (tom, ritmo,
   público, voz da narração, plataformas).
2. **Análise da IA** — o roteiro é enviado para a IA (endpoint `/api/ai/analyze`),
   que divide em cenas, extrai palavras-chave, define durações e monta legendas.
3. **Imagens animadas** — cada cena recebe uma imagem em movimento (canvas animado:
   gradientes, motifs cinéticos, glow). Nada é estático.
4. **Áudio** — narração por voz (browser) + trilha instrumental sintetizada
   (Web Audio) por cena.
5. **Revisão** — você ouve o áudio e confere as imagens, e aprove cada etapa.
6. **Montar vídeo** — o vídeo é composto em tempo real: animação do canvas + áudio
   + legenda gravados via MediaRecorder em arquivo `.webm` real. Sempre são gerados:
   - 1 **curto** para o **Instagram** (9:16)
   - 1 **curto** para o **YouTube** (Shorts, 9:16)
   - 1 **longo** para o **YouTube** (16:9)
7. **Capa, legenda e hashtags** — capa (PNG), legenda no tempo (baixável em `.vtt`)
   e hashtags por plataforma.
8. **Liberar e aprovar** — você visualiza o vídeo final com capa, legenda e hashtags
   e aprova para liberar a publicação.
9. **Publicar** — os vídeos são agendados no **melhor horário do dia da semana**
   para cada plataforma, maximizando a visualização.

## Formato do roteiro

O roteiro pode ser um texto livre (cada parágrafo vira uma cena) ou o **formato
estruturado**, que garante que a IA gere as imagens **fielmente aos personagens
citados** — sem inventar nenhum:

```
Título: Um Natal Especial em Wuling
Duração estimada: 50 a 60 segundos
Cenário: Um pátio tradicional de Wuling decorado com lanternas.

[0:00 - 0:10] Cena 1: Abertura e Diplomacia
Visual: Endministrator e Zhuang Fangyi observam uma grande árvore decorada.
Zhuang Fangyi: (Sorrindo) "Devo admitir, Endministrator... trouxe uma paz rara."
Endministrator: "Todo mundo merece uma pausa depois de tanto trabalho."

[0:10 - 0:20] Cena 2: ...
Visual: ...
Personagem: "diálogo"

Efeito sonoro: ...
Texto na tela: ...
```

- **Cenário** define o ambiente de todas as imagens.
- Cada **Cena** tem `[tempo]`, título e `Visual:` — a imagem é gerada a partir
  dessa descrição, com os personagens citados.
- **Personagens** são extraídos dos diálogos (`Nome: "..."`) e das visuais —
  a IA só usa os citados no roteiro.
- `Efeito sonoro` e `Texto na tela` são respeitados na montagem.

### Pronúncia dos personagens e voz

A voz da narração (browser) pode pronunciar nomes estrangeiros de forma errada.
Adicione uma seção **Pronúncia** no roteiro para definir como cada nome deve
ser falado:

```
Pronúncia:
  Zhuang Fangyi = Shuang Fang-yi
  Liino = Li-ino
```

A narração do áudio usa essas formas (as legendas e imagens mantêm o nome
original). Na configuração do passo 1, escolha a **voz da narração** e use
**"Testar essa voz"** para ouvir antes de gerar o vídeo.

## GitHub Pages

> **Dica:** no passo 1, o botão **"⚡ Melhorar roteiro"** normaliza o roteiro —
> completa cenário, intervalos de tempo, descrições `Visual` e diálogos bem
> formados (e converte roteiro livre para o formato estruturado), deixando os
> prompts da IA corretos antes da análise.

O site está configurado para ser publicado no **GitHub Pages** automaticamente:

- `.github/workflows/deploy.yml` builda a exportação estática (com `basePath`
  `/Generrtor-Video`) e envia para o Pages em qualquer push para `main` ou para o
  branch atual de sessão.
- O deploy gera o site em `https://harahelkrama-droid.github.io/Generrtor-Video/`.
- Em hospedagem estática a rota `/api/ai/analyze` não existe; o frontend faz
  **fallback automático** para o motor de análise local, então o fluxo inteiro
  continua funcional no Pages.
- Para rodar o mesmo build localmente: `npm run pages:build` (gera o `out/`).

### Atenção: fonte do Pages

No **Settings → Pages** do repositório, a fonte **deve ser "GitHub Actions"**
(não "Deploy from a branch"). Com a fonte "Deploy from a branch" o Pages publica
o conteúdo cru do branch (sem o `index.html` gerado do Next.js) e o site fica
vazio. Com "GitHub Actions" o workflow dedeploy acima faz o build e publica o
site correto. Depois de mudar a fonte, basta dar um push (ou clicar em
"Run workflow" no separador Actions) para o deploy rodar.

## Como rodar

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` (o dev server já binda em `0.0.0.0` para preview).

Para produção:

```bash
npm run build
npm run start
```

## Como funciona

- **Imagens e animação**: `lib/sceneDraw.ts` pinta os frames no canvas; os previews
  usam `requestAnimationFrame` e o vídeo final é gravado com `canvas.captureStream`.
- **Áudio**: `lib/audioEngine.ts` sintetiza a trilha com `OfflineAudioContext`
  (arpejos, pad, pulso grave) e usa `speechSynthesis` para a narração no preview.
- **Vídeo**: `lib/videoRenderer.ts` combina o stream de vídeo do canvas com a trilha
  de áudio via `MediaRecorder` (Chrome/Edge recomendados).
- **Publicação**: `lib/publish.ts` contém a tabela de melhores horários por dia da
  semana e formato; o agendamento real exige a conexão das contas do Instagram e do
  YouTube (os botões de conexão são placeholders para essa integração).
- **IA**: `app/api/ai/analyze` usa um motor de análise local (sem chave de API).
  Para conectar um provedor real (OpenAI, Gemini...), troque a chamada dentro do
  endpoint — a resposta mantém o mesmo formato.
