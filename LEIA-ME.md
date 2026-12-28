# PT SND (Panelinha)

Site da guild para marcar hunts, escolher quantas pessoas vão, confirmar presença e receber aviso com som.
De 5 em 5 minutos ele lê no Tibia (API pública TibiaData) o level de cada um, quem está online e quem morreu. A aba Loot divide o loot a partir do texto do Party Hunt.
Ao marcar uma hunt, a lista já traz o guia de cada classe: com o que bater, o que mais dá dano e o que levar. Líder, vice e ADM podem ajustar o guia, criar o de uma hunt nova e colocar a foto de cada item.
A aba XP mostra quanto cada um fez de XP em cada dia (de um server save ao outro), quem fez mais no dia, na semana, no mês, desde o começo ou entre as datas que a pessoa escolher (De e até), e o recorde de cada um e da PT. De hora em hora o servidor procura cada membro no ranking de experiência do Tibia (o top 1000 do mundo, pela TibiaData) e guarda a primeira e a última leitura de cada dia na tabela `xp` do banco. Quem está fora do top 1000 entra pela XP mínima do level e aparece com ≈.
Em Meu outfit, cada um cola o código que o próprio Tibia copia (Customise Character, botão Copy (all)) e o personagem aparece igual em todo o site: outfit, addons, cores e montaria. Também dá para escolher um por um.
Roda de graça no Cloudflare: um Worker entrega as páginas e o banco D1 guarda hunts, membros e presença.

- `site/`: as páginas, os estilos e as imagens
- `worker.js`: o servidor (entrada com nick e PIN, convite por link, gravação das hunts)
- `wrangler.jsonc`: configuração do Cloudflare

O primeiro a entrar no site novo vira o líder. Depois disso, só entra quem tem o link de convite.
Hunts, nicks e PINs ficam só no banco do Cloudflare, nunca neste repositório.

Tibia é marca da CipSoft GmbH. Este é um site de fã, sem ligação com a CipSoft.
As fotos dos mobs e dos itens são mostradas direto do servidor oficial (static.tibia.com), sem cópia aqui. Se uma faltar, entra um desenho próprio do site.
Os outfits com as cores de cada um vêm do gerador público outfit-images.ots.me. Se ele cair, aparece a foto oficial nas cores de fábrica.

## Trocar a versão do site
1. Suba as mudanças para o GitHub e copie o código do commit (40 letras e números).
2. No banco, anote o código novo junto do atual na tabela `meta`, chave `versoes`, separados por vírgula. Sem isso, quem abre o site bem na hora da troca pode receber arquivos misturados.
3. Só depois mude a variável `VERSAO` do Worker para o código novo.
