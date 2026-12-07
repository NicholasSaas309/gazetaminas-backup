# GAZETA MINAS — jornal digital

Site de notícias próprio, leve e sem WordPress. As notícias são buscadas
automaticamente de feeds públicos (Agência Brasil / EBC, licença Creative
Commons — reprodução permitida com crédito) e o site exibe tudo direto no
navegador.

## Como ver o site

**Opção rápida:** abra `jornal/index.html` com um duplo-clique.

**Opção recomendada (servidor local):** rode `servir.bat` e acesse
`http://localhost:8000`. Evita restrições do navegador e funciona igual ao
site publicado.

## Como atualizar as notícias

- **Manual:** dê um duplo-clique em `atualizar.bat` (ou rode `python atualizar.py`).
- **Automático:** rode uma vez
  `powershell -ExecutionPolicy Bypass -File agendar.ps1`
  e o Windows passa a atualizar sozinho a cada 2 horas.
  Para mudar o intervalo: `... agendar.ps1 -IntervaloHoras 1`.
  Para desativar: `... agendar.ps1 -Remover`.

> Requer **Python 3** instalado (https://www.python.org/downloads/).
> Marque "Add Python to PATH" na instalação. Nenhuma biblioteca extra é necessária.

## Estrutura

```
GAZETA MINAS/
├─ jornal/                ← o site (publique SÓ esta pasta)
│  ├─ index.html          ← capa
│  ├─ editoria.html       ← lista por editoria e busca
│  ├─ noticia.html        ← página da notícia
│  ├─ css/estilo.css      ← identidade visual (cores em :root)
│  ├─ js/app.js           ← motor do site + seus contatos (GM_CONFIG)
│  └─ dados/
│     ├─ noticias.js      ← conteúdo gerado (não editar à mão)
│     └─ imagens/         ← imagens baixadas
├─ feeds.json             ← fontes de notícias (edite para trocar/adicionar)
├─ atualizar.py           ← coletor de notícias
├─ atualizar.bat          ← atalho para atualizar
├─ servir.bat             ← servidor local
└─ agendar.ps1            ← agendamento automático no Windows
```

## Personalizar

- **Cores / identidade:** edite as variáveis no topo de `jornal/css/estilo.css`
  (`--marinho`, `--vermelho`, etc.).
- **Nome, contatos, redes sociais, texto do rodapé:** edite `GM_CONFIG`
  no topo de `jornal/js/app.js`.
- **Fontes de notícias / editorias:** edite `feeds.json` e rode `atualizar.bat`.

## Publicar na internet

A pasta `jornal/` é 100% estática — pode ser hospedada de graça em
GitHub Pages, Netlify ou Vercel. Para manter atualizado no ar, rode o
`atualizar.py` (ex.: via GitHub Actions ou na sua máquina com `agendar.ps1`)
e suba a pasta `jornal/` novamente.
