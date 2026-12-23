"""Datos de mercado de la portada (corre en GitHub Actions del repo público bulletcripto-web, cada 3 h).

Decisión del auditor 23-dic 12:50: mismas APIs públicas que el agente B, sin claves y sin secretos.
Escribe datos/mercado.json. Si una fuente falla, ese dato queda en null y la web muestra «—»;
la web, además, descarta en el navegador cualquier dato más viejo que su límite.
Solo usa la biblioteca estándar de Python.
"""
from __future__ import annotations

import json
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

SALIDA = Path(__file__).resolve().parents[1] / "datos" / "mercado.json"
AGENTE = "bulletcripto-web/1.0 (datos de mercado de la portada)"
CLASE_FNG = {"Extreme Fear": "Miedo extremo", "Fear": "Miedo", "Neutral": "Neutral",
             "Greed": "Codicia", "Extreme Greed": "Codicia extrema"}


def http_json(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": AGENTE, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8"))


def ahora_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def miedo_codicia() -> dict:
    d = http_json("https://api.alternative.me/fng/?limit=1")["data"][0]
    cuando = datetime.fromtimestamp(int(d["timestamp"]), tz=timezone.utc)
    return {"valor": int(d["value"]), "clase": CLASE_FNG.get(d["value_classification"], d["value_classification"]),
            "fuente": "alternative.me", "hora_iso": cuando.isoformat()}


def btc() -> dict:
    m = http_json("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin"
                  "&price_change_percentage=24h")[0]
    return {"precio_usd": m["current_price"], "cambio_24h_pct": round(m["price_change_percentage_24h_in_currency"], 1),
            "desde_maximo_pct": round(m["ath_change_percentage"], 1), "fuente": "CoinGecko",
            "hora_iso": m.get("last_updated") or ahora_iso()}


def stablecoins() -> dict:
    d = http_json("https://stablecoins.llama.fi/stablecoins?includePrices=false")
    total = sum((s.get("circulating") or {}).get("peggedUSD") or 0 for s in d.get("peggedAssets", []))
    if total <= 0:
        raise ValueError("total vacío")
    return {"total_usd": total, "fuente": "DefiLlama", "hora_iso": ahora_iso()}


def main() -> int:
    out = {"generado": ahora_iso()}
    fallos = []
    for nombre, f in (("miedo_codicia", miedo_codicia), ("btc", btc), ("stablecoins", stablecoins)):
        try:
            out[nombre] = f()
        except Exception as e:  # una fuente caída no tumba las demás
            out[nombre] = None
            fallos.append(f"{nombre}: {type(e).__name__}")
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"mercado.json escrito · fallos: {', '.join(fallos) or 'ninguno'}")
    return 0 if len(fallos) < 3 else 1


if __name__ == "__main__":
    sys.exit(main())
