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
│  └─ dados/
│     ├─ noticias.js      ← conteúdo gerado (não editar à mão)
│     ├─ config.js        ← identidade/cores (editável pelo painel)
│     ├─ overrides.js     ← moderação: ocultar/destacar (editável pelo painel)
│     └─ imagens/         ← imagens baixadas
├─ feeds.json             ← fontes de notícias (edite para trocar/adicionar)
├─ atualizar.py           ← coletor de notícias
├─ atualizar.bat          ← atalho para atualizar
├─ servir.bat             ← servidor local
└─ agendar.ps1            ← agendamento automático no Windows
```

## Painel de administração (repositório separado)

O painel de admin agora vive em um **repositório e domínio próprios**:
**`gazetaminas-admin`** (https://github.com/NicholasSaas309/gazetaminas-admin).

Ele edita este repositório do site (`gazetaminas-backup`) pela API do GitHub e dispara a
coleta automática. O login é por **usuário e senha** e os segredos ficam nas variáveis de
ambiente do projeto do painel no Vercel. Veja o `README.md` daquele repositório para a
configuração (variáveis, domínio).

> Os arquivos que o painel altera continuam aqui: `jornal/dados/config.js` (identidade/
> cores), `jornal/dados/overrides.js` (moderação) e `feeds.json` (fontes).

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
