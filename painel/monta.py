"""Junta modelo.html, estilo.css, painel.js e base.json em site/index.html.

    python painel/monta.py            grava o site
    python painel/monta.py --confere  só verifica se o site está igual à fonte
"""
import json
import sys
from pathlib import Path

PASTA = Path(__file__).parent
SITE = PASTA.parent / "site" / "index.html"


def le(nome):
    return (PASTA / nome).read_text(encoding="utf-8")


def monta():
    base = json.dumps(json.loads(le("base.json")), ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    pagina = le("modelo.html")
    for marca, texto in (("/*ESTILO*/", le("estilo.css")), ("/*BASE*/", base), ("/*CODIGO*/", le("painel.js"))):
        if pagina.count(marca) != 1:
            raise SystemExit(f"modelo.html precisa ter {marca} uma vez")
        pagina = pagina.replace(marca, texto)
    return pagina


if __name__ == "__main__":
    nova = monta()
    if "--confere" in sys.argv:
        sys.exit(0 if SITE.read_text(encoding="utf-8") == nova else "site/index.html está diferente da fonte: rode python painel/monta.py")
    SITE.write_text(nova, encoding="utf-8")
    print(f"site/index.html: {len(nova) // 1000} KB")
