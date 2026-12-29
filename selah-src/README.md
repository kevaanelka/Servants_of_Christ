# Selah source
Editable source of the game. `selah/index.html` is the single-file build (style.css and every local script inlined; `config.js` stays separate).
Build: inline `<link href="style.css">` and each `<script src="x.js">` (except `config.js` and external URLs) into index.html.
