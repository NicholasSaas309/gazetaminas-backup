# -*- coding: utf-8 -*-
"""
GAZETA MINAS - Coletor de noticias
==================================
Le os feeds RSS definidos em feeds.json (Agencia Brasil / EBC, licenca Creative
Commons), baixa as imagens de destaque e gera o arquivo de conteudo do site
(jornal/dados/noticias.js), que o site le direto no navegador.

Uso:
    python atualizar.py

Nao precisa instalar nada: usa apenas a biblioteca padrao do Python 3.
Agende 'atualizar.bat' no Windows para o site ficar sempre atualizado.
"""

import os
import re
import json
import html
import hashlib
import datetime
import urllib.request
import urllib.parse
from email.utils import parsedate_to_datetime

AQUI = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(AQUI, "jornal")
DADOS = os.path.join(SITE, "dados")
IMAGENS = os.path.join(DADOS, "imagens")
SAIDA_JS = os.path.join(DADOS, "noticias.js")

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) GazetaMinas/1.0 "
      "(coletor de noticias; +contato)")

TAGS_PERMITIDAS = {"p", "br", "strong", "b", "em", "i", "u", "h3", "h4",
                   "ul", "ol", "li", "blockquote", "a"}


# --------------------------------------------------------------------------- #
# Utilidades
# --------------------------------------------------------------------------- #
def log(msg):
    print(msg, flush=True)


def url_segura(url):
    """Percent-encode caracteres nao-ASCII (ex.: aspas curvas) na URL."""
    return urllib.parse.quote(url, safe=":/?#[]@!$&'()*+,;=%~")


def baixar(url, timeout=25):
    req = urllib.request.Request(url_segura(url), headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def texto(url, timeout=25):
    dados = baixar(url, timeout)
    # os feeds da EBC sao UTF-8
    return dados.decode("utf-8", errors="replace")


def slug(valor):
    base = valor.strip().lower()
    # usa o ultimo trecho do caminho da URL (o "nome" da noticia)
    if "/" in base:
        partes = [p for p in base.split("?")[0].split("/") if p]
        if partes:
            base = partes[-1]
    base = re.sub(r"[^a-z0-9]+", "-", base).strip("-")[:90]
    return base or hashlib.md5(valor.encode()).hexdigest()[:12]


def pega(tag, bloco):
    m = re.search(r"<%s[^>]*>(.*?)</%s>" % (tag, tag), bloco, re.S | re.I)
    return m.group(1).strip() if m else ""


def limpa_texto(valor):
    valor = re.sub(r"<!\[CDATA\[(.*?)\]\]>", r"\1", valor, flags=re.S)
    valor = re.sub(r"<[^>]+>", "", valor)
    valor = html.unescape(valor)
    return re.sub(r"\s+", " ", valor).strip()


def sanitiza_corpo(bruto):
    """Transforma o HTML da descricao do RSS em um corpo limpo e seguro."""
    txt = re.sub(r"<!\[CDATA\[(.*?)\]\]>", r"\1", bruto, flags=re.S)
    txt = html.unescape(txt)
    # remove imagens, scripts, estilos, pixels de rastreio e o logo da EBC
    txt = re.sub(r"<img[^>]*>", "", txt, flags=re.I)
    txt = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", txt, flags=re.S | re.I)
    # o feed costuma abrir com um link/logo da Agencia Brasil -> remove
    txt = re.sub(r"<a[^>]*>\s*</a>", "", txt, flags=re.I)

    # mantem apenas tags da lista branca; nas demais, remove a marcacao
    def filtra(m):
        fecha = m.group(1) == "/"
        nome = m.group(2).lower()
        if nome not in TAGS_PERMITIDAS:
            return ""
        if nome == "a" and not fecha:
            href = re.search(r'href\s*=\s*["\']([^"\']+)["\']', m.group(0), re.I)
            if href:
                return ('<a href="%s" target="_blank" rel="noopener nofollow">'
                        % html.escape(href.group(1), quote=True))
            return "<a>"
        return "</%s>" % nome if fecha else "<%s>" % nome

    txt = re.sub(r"<(/?)([a-zA-Z0-9]+)[^>]*>", filtra, txt)
    txt = re.sub(r"(\s*<p>\s*</p>\s*)+", "", txt)      # paragrafos vazios
    txt = re.sub(r"\n{3,}", "\n\n", txt).strip()
    return txt


def extensao_img(url):
    m = re.search(r"\.(jpe?g|png|webp|gif)(?:\?|$)", url, re.I)
    return "." + m.group(1).lower() if m else ".jpg"


def extrai_imagem(bloco):
    """Acha a imagem de destaque em varios formatos de RSS."""
    # 1. EBC (Agencia Brasil)
    m = re.search(r"<imagem-destaque[^>]*>(.*?)</imagem-destaque>", bloco, re.S | re.I)
    if m and m.group(1).strip():
        return limpa_texto(m.group(1))
    # 2. media:content / media:thumbnail
    m = re.search(r'<media:(?:content|thumbnail)[^>]*\burl=["\']([^"\']+)["\']', bloco, re.I)
    if m:
        return html.unescape(m.group(1))
    # 3. enclosure (apenas imagens)
    for e in re.finditer(r"<enclosure\b[^>]*>", bloco, re.I):
        tag = e.group(0)
        url = re.search(r'url=["\']([^"\']+)["\']', tag, re.I)
        if not url:
            continue
        tipo = re.search(r'type=["\']([^"\']+)["\']', tag, re.I)
        if (tipo and tipo.group(1).lower().startswith("image")) or \
           re.search(r"\.(jpe?g|png|webp|gif)", url.group(1), re.I):
            return html.unescape(url.group(1))
    # 4. primeiro <img> dentro do conteudo/descricao
    corpo = html.unescape(pega("content:encoded", bloco) or pega("description", bloco))
    m = re.search(r'<img[^>]*\bsrc=["\']([^"\']+)["\']', corpo, re.I)
    if m:
        return m.group(1)
    return ""


def baixar_imagem(url, nome_base):
    if not url:
        return ""
    destino = os.path.join(IMAGENS, nome_base + extensao_img(url))
    rel = "dados/imagens/" + os.path.basename(destino)
    if os.path.exists(destino) and os.path.getsize(destino) > 0:
        return rel
    try:
        dados = baixar(url, timeout=30)
        if len(dados) < 500:          # provavelmente nao e uma imagem valida
            return ""
        with open(destino, "wb") as f:
            f.write(dados)
        return rel
    except Exception as e:
        log("   ! imagem falhou (%s)" % e)
        return ""


# --------------------------------------------------------------------------- #
# Coleta
# --------------------------------------------------------------------------- #
def itens_do_feed(xml):
    return re.findall(r"<item>(.*?)</item>", xml, re.S | re.I)


def processa_item(bloco, editoria, fonte, baixar_imgs):
    link = limpa_texto(pega("link", bloco))
    if not link:
        return None
    titulo = limpa_texto(pega("title", bloco))
    if not titulo:
        return None

    ident = slug(link)
    img_url = extrai_imagem(bloco)
    # corpo: prefere o conteudo completo (content:encoded); senao, a descricao
    corpo = sanitiza_corpo(pega("content:encoded", bloco) or pega("description", bloco))
    # resumo = corpo limpo (sem tags), primeiras ~240 letras
    resumo = re.sub(r"<[^>]+>", "", corpo)
    resumo = re.sub(r"^\s*Logo Ag.ncia Brasil\s*", "", resumo)
    resumo = re.sub(r"\s+", " ", resumo).strip()
    if len(resumo) > 240:
        resumo = resumo[:240].rsplit(" ", 1)[0] + "..."
    autor = limpa_texto(pega("dc:creator", bloco)) or fonte or "Redação"

    data_raw = limpa_texto(pega("pubDate", bloco))
    try:
        dt = parsedate_to_datetime(data_raw)
        data_iso = dt.isoformat()
        ordem = dt.timestamp()
    except Exception:
        data_iso = ""
        ordem = 0

    tags = re.findall(r"<category[^>]*>(.*?)</category>", bloco, re.S | re.I)
    tags = [limpa_texto(t) for t in tags if limpa_texto(t)]
    tags = [t for t in tags if t.lower() != editoria.lower()][:6]

    imagem = baixar_imagem(img_url, ident) if (baixar_imgs and img_url) else ""
    if not imagem:
        imagem = img_url        # usa a URL remota se nao baixou

    return {
        "id": ident,
        "titulo": titulo,
        "resumo": resumo,
        "corpo_html": corpo,
        "imagem": imagem,
        "autor": autor,
        "data_iso": data_iso,
        "_ordem": ordem,
        "editoria": editoria,
        "fonte": fonte,
        "fonte_url": link,
        "tags": tags,
    }


def main():
    os.makedirs(IMAGENS, exist_ok=True)
    cfg = json.load(open(os.path.join(AQUI, "feeds.json"), encoding="utf-8"))
    max_ed = int(cfg.get("max_por_editoria", 12))
    baixar_imgs = bool(cfg.get("baixar_imagens", True))
    # aceita a chave nova ("fontes") ou a antiga ("editorias")
    lista_fontes = cfg.get("fontes") or cfg.get("editorias") or []

    vistos = set()
    noticias = []
    editorias = []          # editorias unicas, na ordem de aparicao
    fontes = []             # creditos unicos

    for src in lista_fontes:
        if src.get("ativo", True) is False:
            log("-> %s (%s) [desativada, pulando]" % (src.get("nome"), src.get("fonte", "")))
            continue
        nome = src["nome"]
        url = src["feed"]
        fonte = src.get("fonte", cfg.get("credito_fonte", "Redação"))
        if nome not in editorias:
            editorias.append(nome)
        if fonte not in fontes:
            fontes.append(fonte)
        log("-> %s (%s)" % (nome, fonte))
        try:
            xml = texto(url)
        except Exception as e:
            log("   ! feed falhou: %s" % e)
            continue
        contados = 0
        for bloco in itens_do_feed(xml):
            if contados >= max_ed:
                break
            item = processa_item(bloco, nome, fonte, baixar_imgs)
            if not item or item["id"] in vistos:
                continue
            vistos.add(item["id"])
            noticias.append(item)
            contados += 1
        log("   %d noticias" % contados)

    noticias.sort(key=lambda n: n["_ordem"], reverse=True)
    for n in noticias:
        n.pop("_ordem", None)

    pacote = {
        "titulo_site": "GAZETA MINAS",
        "fontes": fontes,
        "credito_fonte": " • ".join(fontes),
        "atualizado_em": datetime.datetime.now().astimezone().isoformat(),
        "editorias": editorias,
        "noticias": noticias,
    }

    os.makedirs(DADOS, exist_ok=True)
    with open(SAIDA_JS, "w", encoding="utf-8") as f:
        f.write("// Gerado automaticamente por atualizar.py - NAO editar a mao.\n")
        f.write("window.GM_DADOS = ")
        json.dump(pacote, f, ensure_ascii=False, indent=1)
        f.write(";\n")

    log("")
    log("OK! %d noticias gravadas em %s" % (len(noticias), SAIDA_JS))
    log("Atualizado em: %s" % pacote["atualizado_em"])


if __name__ == "__main__":
    main()
