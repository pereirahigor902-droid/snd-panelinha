# PT SND (Panelinha)

Site da guild para marcar hunts, escolher quantas pessoas vão, confirmar presença e receber aviso com som.
Roda de graça no Cloudflare: um Worker entrega as páginas e o banco D1 guarda hunts, membros e presença.

- `site/`: as páginas, os estilos e as imagens
- `worker.js`: o servidor (entrada com nick e PIN, convite por link, gravação das hunts)
- `wrangler.jsonc`: configuração do Cloudflare

O primeiro a entrar no site novo vira o líder. Depois disso, só entra quem tem o link de convite.
Hunts, nicks e PINs ficam só no banco do Cloudflare, nunca neste repositório.

Tibia é marca da CipSoft GmbH. Este é um site de fã, sem ligação com a CipSoft.
