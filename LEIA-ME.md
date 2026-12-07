# GAZETA MINAS — jornal digital

Site de notícias próprio, leve e sem WordPress. As notícias são buscadas
automaticamente de feeds gratuitos (reprodução permitida com crédito) e o site
exibe tudo direto no navegador.

**Fontes gratuitas usadas** (edite em `feeds.json`):
- **Agência Brasil / EBC** — 11 editorias (Creative Commons CC BY)
- **ONU News** (português) — Internacional (conteúdo da ONU, uso livre com crédito)
- **Agência Pública** — reportagens (CC BY-ND)
- **Brasil de Fato** — política/geral (CC BY-SA)

## Como ver o site

**Opção rápida:** abra `jornal/index.html` com um duplo-clique.

**Opção recomendada (servidor local):** rode `servir.bat` e acesse
`http://localhost:8000`. Evita restrições do navegador e funciona igual ao
site publicado.

## Como atualizar as notícias

- **No ar, 100% automático (recomendado):** o GitHub Action
  `.github/workflows/atualizar-noticias.yml` roda o coletor **de hora em hora**
  sozinho, commita as notícias novas e isso dispara o redeploy no Vercel — sem
  precisar do seu PC ligado. Também dá para rodar na hora pelo botão
  **Run workflow** na aba *Actions* do GitHub. Para mudar a frequência, edite a
  linha `cron` do arquivo.
- **No seu PC, manual:** duplo-clique em `atualizar.bat` (ou `python atualizar.py`).
- **No seu PC, agendado:** rode uma vez
  `powershell -ExecutionPolicy Bypass -File agendar.ps1`
  e o Windows atualiza sozinho a cada 2 horas
  (`-IntervaloHoras 1` muda o intervalo; `-Remover` desativa).

> O script e os atalhos do Windows exigem **Python 3**
> (https://www.python.org/downloads/, marque "Add Python to PATH"). O GitHub
> Action instala o Python sozinho. Nenhuma biblioteca extra é necessária.

## Estrutura

```
GAZETA MINAS/
├─ jornal/                ← o site (publique SÓ esta pasta)
│  ├─ index.html          ← capa
│  ├─ editoria.html       ← lista por editoria e busca
│  ├─ noticia.html        ← página da notícia
│  ├─ css/estilo.css      ← estilo (cores base em :root)
│  ├─ js/app.js           ← motor do site
│  ├─ painel/             ← PAINEL de administração (/painel/)
│  └─ dados/
│     ├─ noticias.js      ← conteúdo gerado (não editar à mão)
│     ├─ config.js        ← identidade/cores (editável pelo painel)
│     ├─ overrides.js     ← moderação: ocultar/destacar (editável pelo painel)
│     └─ imagens/         ← imagens baixadas
├─ api/                   ← backend do painel (funções Vercel: login/save/...)
├─ feeds.json             ← fontes de notícias (edite para trocar/adicionar)
├─ atualizar.py           ← coletor de notícias
├─ atualizar.bat          ← atalho para atualizar
├─ servir.bat             ← servidor local
└─ agendar.ps1            ← agendamento automático no Windows
```

## Painel de administração (`/painel/`)

Acesse em `https://<seu-site>/painel/` e entre com **usuário e senha**.
É o centro de controle do sistema — **não tem editor de notícia à mão**, porque as
notícias são automáticas. Ele tem:

- **Painel (Dashboard):** status — última coleta, total de notícias, contagem por
  editoria e por fonte, e a última execução automática.
- **Fontes (feeds):** adicionar, editar, ativar/desativar e remover as fontes de RSS.
- **Identidade & Cores:** nome, contatos, redes, texto do rodapé e paleta de cores.
- **Atualização & Moderação:** botão "Atualizar agora" e destacar/ocultar notícias.

O login/senha é verificado por um pequeno **backend** (funções em `api/`, rodam no
Vercel). Os segredos ficam em **variáveis de ambiente** do Vercel — nunca no código:

| Variável | Obrigatória | O que é |
|---|---|---|
| `ADMIN_PASSWORD` | ✅ | senha do painel |
| `GITHUB_TOKEN` | ✅ | fine-grained PAT (só este repo) com *Contents: RW* e *Actions: RW* |
| `ADMIN_USER` | — | usuário (padrão `admin`) |
| `SESSION_SECRET` | — | chave aleatória p/ assinar a sessão (recomendado) |
| `GITHUB_OWNER`/`GITHUB_REPO`/`GITHUB_BRANCH` | — | padrão `NicholasSaas309`/`gazetaminas-backup`/`main` |

Onde configurar: **Vercel → projeto → Settings → Environment Variables** (depois
*Redeploy*). O `GITHUB_TOKEN` você gera em GitHub → *Settings → Developer settings →
Fine-grained tokens* e cola só no Vercel — você nunca mais mexe nele; no painel usa só
login e senha.

> O token do GitHub fica **no servidor** (variável secreta), não no navegador nem no
> código. A sessão do painel expira em 12h. Como o painel só funciona com o backend do
> Vercel, ele **não** opera abrindo o arquivo local direto — use o site publicado
> (ou `vercel dev`).

## Personalizar (sem o painel)

- **Identidade / cores:** edite `jornal/dados/config.js` (nome, contatos, redes, `paleta`).
- **Moderação:** edite `jornal/dados/overrides.js` (`ocultar` / `destacar` por id).
- **Fontes / editorias:** edite `feeds.json` (use `"ativo": false` para pausar uma fonte)
  e rode `atualizar.bat`.

## Publicar na internet

A pasta `jornal/` é 100% estática — pode ser hospedada de graça em
GitHub Pages, Netlify ou Vercel. Para manter atualizado no ar, rode o
`atualizar.py` (ex.: via GitHub Actions ou na sua máquina com `agendar.ps1`)
e suba a pasta `jornal/` novamente.
