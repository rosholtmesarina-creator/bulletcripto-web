# bulletcripto.com

Sitio estático, sin compilación. Se publica copiando esta carpeta al repo público `bulletcripto-web` (GitHub Pages, dominio en Porkbun). Publicar requiere la aprobación de Bala.

- `index.html` + `portada.css` + `js/`: portada v1 (encargo del auditor 23-dic-2026, Bloque A) sobre el diseño aprobado `docs/web/diseno_v1/portada.dc.html`.
- `privacidad/` y `terminos/`: páginas legales del Bloque 1 (22-dic), con `site.css`, `tokens.css` y `base.css`.
- `js/herramientas/`: cada herramienta es un módulo independiente con `montar(elemento)`; se registran en `index.js`. Pruebas: `node --test web/js/herramientas/pruebas.test.mjs`.
- Datos (decisión del auditor 23-dic 12:50):
  - `datos/mercado.json`: lo escribe `scripts/mercado.py` en el workflow `.github/workflows/mercado.yml` del repo público, cada 3 h, con las APIs públicas del agente B y solo el `GITHUB_TOKEN`.
  - `datos/hoy.json`: noticia, interés, largo y flujo de ETF. Lo genera `motor/web/datos_web.py` en la PC y se sube tras verificar cada publicación.
  - Si un dato falta o pasa su límite de antigüedad, la página muestra «—» (también se comprueba en el navegador).
- Nunca entra aquí nada de `privado/`, `.env`, tokens, guiones sin publicar ni grabaciones.
