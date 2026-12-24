// Dados das hunts, conferidos em 22 e 23/12/2026.
// Elementos, na ordem usada em MOBS.r
const ELEM={fisico:['Físico','#cfd9e6'],terra:['Terra','#8fd05c'],fogo:['Fogo','#ff8250'],morte:['Morte','#a7a9c9'],energia:['Energia','#c39bff'],sagrado:['Sagrado','#ffe08a'],gelo:['Gelo','#8fdcff'],dreno:['Dreno de vida','#f0719a']};
const ORD=['fisico','terra','fogo','morte','energia','sagrado','gelo'];
const VOC={EK:'Knight',RP:'Paladin',MS:'Sorcerer',ED:'Druid',EM:'Monk'};
// o que cada classe consegue bater
const USA={EK:['fisico','fogo','gelo','terra','energia'],RP:['sagrado','fisico','fogo','gelo','terra','energia'],MS:['fogo','energia','morte'],ED:['terra','gelo'],EM:['fisico','terra','energia']};
// imbuement que protege de cada elemento
const IMB={morte:'Lich Shroud',gelo:'Quara Scale',energia:'Cloud Fabric',terra:'Snake Skin',fogo:'Dragon Hide',sagrado:'Demon Presence'};

// r = quanto o mob toma de cada elemento (100 = dano normal); v = elemento que ele devolve
const MOBS={
'Gazer Spectre':{hp:4500,xp:4200,r:[15,100,30,100,100,100,130],v:'fogo'},
'Ripper Spectre':{hp:3800,xp:3500,r:[30,80,120,100,110,100,100],v:'terra'},
'Arachnophobica':{hp:5000,xp:4700,r:[100,100,100,50,50,140,100]},
'Burster Spectre':{hp:6500,xp:6000,r:[0,100,120,100,100,100,30],v:'gelo'},
'Norcferatu Heartless':{hp:5700,xp:5900,r:[90,110,100,70,95,105,100]},
'Norcferatu Nightweaver':{hp:6100,xp:6370,r:[100,105,100,75,90,95,110]},
'Varg':{hp:5400,xp:5630,r:[95,100,105,75,90,95,105]},
'Gloom Maw':{hp:8700,xp:7550,r:[100,110,105,75,110,105,100]},
'Dworc Shadowstalker':{hp:8900,xp:7680,r:[95,95,105,60,105,100,105]},
'Orclops Bloodbreaker':{hp:10300,xp:8820,r:[95,100,110,70,100,100,105]},
'Falcon Knight':{hp:9000,xp:6300,r:[70,100,100,50,100,110,100]},
'Falcon Paladin':{hp:8500,xp:6900,r:[90,100,100,50,100,110,100]},
'Flimsy Lost Soul':{hp:4000,xp:4500,r:[50,80,100,0,80,120,100]},
'Mean Lost Soul':{hp:5000,xp:5580,r:[45,80,100,0,70,130,100]},
'Freakish Lost Soul':{hp:7000,xp:7020,r:[40,30,100,0,65,140,100]},
'Grim Reaper':{hp:3900,xp:5500,r:[75,60,110,20,110,110,35]}};

// Por hunt e andar: m = quantos mobs de cada tipo; k = classe: [elementos, dica, fonte, munição ou runa]
// p = andar que vale para a hunt toda; sem = elemento medido em outro andar que não existe neste
// fonte: g = guia, c = conta das resistências
const DV='Divine Barrage e Divine Caldera';
const ALM={EK:[['fogo','gelo'],'Arma ou imbuement de fogo, como no guia. Gelo bate igual.','g'],RP:[['sagrado','fogo'],DV+', com Firestorm Arrow.','g',['Firestorm Arrow']],MS:[['fogo'],'Morte não faz dano nenhum nas almas.','g'],ED:[['gelo'],'Avalanche e Forked Glacier.','g',['Avalanche Rune']]};
const NEE={RP:[['fisico'],'Diamond Arrow e Ethereal Barrage.','g',['Diamond Arrow']],MS:[['fogo'],'Morte bate bem menos aqui.','g'],ED:[['terra','gelo'],'Alterne Forked Thorns e Forked Glacier.','g'],EM:[['terra'],'Arma ou imbuement de terra.','g']};
const GAZ='Fogo não: o Gazer nasce aqui e devolve.';
const HUNTS=[
{re:/cathedral/i,t:'Buried Cathedral',c:'Venore',p:'Burster Spectre',fl:[
 {n:'1º andar',sem:'gelo',dn:'Medido no 3º andar, tirando o gelo: o Burster, que é quem bate de gelo, não nasce aqui. Sem número, porque este andar ninguém mediu.',m:{'Gazer Spectre':21,'Ripper Spectre':15,'Arachnophobica':12},k:{
  EK:[['gelo'],'Arma ou imbuement de gelo. Sem Burster neste andar, ele não volta.','g'],
  RP:[['sagrado','gelo'],DV+', com Froststorm Arrow.','c',['Froststorm Arrow']],
  MS:[['energia','morte'],GAZ,'c'],
  ED:[['gelo'],'Sem Burster neste andar, o gelo não volta.','c'],
  EM:[['terra','energia'],'O guia usa terra, que volta no Ripper. Energia não volta.','g']}},
 {n:'2º andar',m:{'Gazer Spectre':24,'Burster Spectre':18,'Ripper Spectre':16},k:{
  EK:[['energia'],'Fogo, gelo e terra voltam em algum mob daqui. Energia não.','c'],
  RP:[['sagrado','energia'],DV+', com Thunderstorm Arrow.','c',['Thunderstorm Arrow']],
  MS:[['energia','morte'],GAZ,'c'],
  ED:[['terra','gelo'],'Terra volta no Ripper e gelo volta no Burster. Troque conforme o mob.','c'],
  EM:[['energia','terra'],'Terra volta no Ripper. Energia não volta em nenhum.','c']}},
 {n:'3º andar',p:1,m:{'Burster Spectre':24,'Gazer Spectre':21,'Arachnophobica':15,'Ripper Spectre':6},k:{
  EK:[['terra','energia'],'Terra bate mais e só volta no Ripper, que é pouco aqui. Energia não volta.','c'],
  RP:[['sagrado'],DV+'. O guia usa Firestorm Arrow, que volta no Gazer. Thunderstorm não volta.','g',['Thunderstorm Arrow']],
  MS:[['energia','morte'],GAZ,'c'],
  ED:[['terra'],'Forked Thorns. O guia completa com GFB, que volta no Gazer.','g'],
  EM:[['terra','energia'],'É o elemento do guia. Só volta no Ripper, que é pouco aqui.','g']}}],
 df:[{n:'Na frente, bloqueando',v:{fisico:35,gelo:16,morte:13,fogo:13,dreno:10,energia:7,terra:6}},{n:'Atrás, à distância',v:{gelo:38,dreno:21,fogo:13,energia:11,morte:7,terra:5,fisico:5}}],
 dn:'Medido no 3º andar.'},
{re:/norcf/i,t:'Norcferatu',c:'Yalahar',p:'Norcferatu Heartless',fl:[
 {n:'West',x:/west/i,m:{'Norcferatu Heartless':43,'Norcferatu Nightweaver':40,'Orclops Bloodbreaker':40,'Gloom Maw':37,'Varg':37,'Dworc Shadowstalker':32},k:{...NEE,EK:[['gelo','terra','fogo'],'Os três batem igual na média.','g']},df:[{n:'',v:{fisico:48,morte:30,dreno:12,terra:9}}],dn:'Média de 5 hunts nas dungeons.'},
 {n:'Castelo',x:/fort|castel/i,m:{'Norcferatu Heartless':62,'Norcferatu Nightweaver':54,'Varg':40,'Gloom Maw':20,'Orclops Bloodbreaker':17,'Dworc Shadowstalker':12},k:{...NEE,EK:[['terra','gelo'],'Fogo fica logo atrás.','c']},df:[{n:'',v:{fisico:46,morte:33,terra:16,dreno:5}}],dn:'Média de 4 hunts no castelo.'}]},
{re:/falcon/i,t:'Falcon Bastion',c:'Edron',p:'Falcon Knight',fl:[
 {n:'',m:{'Falcon Knight':26,'Falcon Paladin':22},k:{
  EK:[['fogo','gelo','terra','energia'],'Qualquer arma elemental serve. Só físico perde, principalmente no Falcon Knight.','c'],
  RP:[['sagrado'],DV+', com Diamond Arrow.','g',['Diamond Arrow']],
  MS:[['fogo','energia'],'Os dois batem igual. Morte bate metade.','g'],
  ED:[['terra','gelo'],'Forked Thorns e Forked Glacier batem igual.','g'],
  EM:[['energia','terra'],'Os dois batem igual.','g']}}],
 df:[{n:'',v:{fisico:62,energia:24,terra:9,sagrado:5}}],dn:'Média de 3 hunts.'},
{re:/((alminha|flims).*(port|hope))|netherworld/i,t:'Alminha de Port Hope',c:'Port Hope',p:'Flimsy Lost Soul',fl:[
 {n:'Andar -1',m:{'Flimsy Lost Soul':73,'Mean Lost Soul':42},k:{...ALM,EM:[['terra'],'Energia fica logo atrás.','g']}},
 {n:'Andar -2',m:{'Mean Lost Soul':34,'Freakish Lost Soul':26,'Flimsy Lost Soul':25},k:{...ALM,EM:[['energia'],'O Freakish quase não toma terra.','c']}}],
 df:[{n:'',v:{fisico:48,dreno:30,morte:15,energia:7}}],dn:'Medido em Venore, onde as almas são as mesmas.'},
{re:/((alminha|flims).*ven)|brain ground/i,t:'Alminha de Venore',c:'Venore',p:'Mean Lost Soul',fl:[
 {n:'Andar -1',m:{'Flimsy Lost Soul':45,'Mean Lost Soul':20,'Grim Reaper':6},k:{...ALM,EK:[['fogo'],'Gelo bate igual nas almas, mas quase nada no Grim Reaper.','g'],ED:[['gelo'],'No Grim Reaper troque para terra.','c'],EM:[['terra','energia'],'Quase igual nas almas. No Grim Reaper, energia bate mais.','g']}},
 {n:'Andar -2',m:{'Flimsy Lost Soul':30,'Mean Lost Soul':23,'Grim Reaper':3},k:{...ALM,EK:[['fogo'],'Gelo bate igual nas almas, mas quase nada no Grim Reaper.','g'],ED:[['gelo'],'No Grim Reaper troque para terra.','c'],EM:[['terra','energia'],'Quase igual nas almas. No Grim Reaper, energia bate mais.','g']}},
 {n:'Andar -3',m:{'Mean Lost Soul':31,'Freakish Lost Soul':30},k:{...ALM,EM:[['energia'],'O Freakish quase não toma terra.','c']}}],
 df:[{n:'',v:{fisico:48,dreno:30,morte:15,energia:7}}],dn:'Medido com um Sorcerer.'}];

// cidade do Rashid por dia da semana (domingo = 0), muda no server save
const RASHID=['Carlin','Svargrond','Liberty Bay','Port Hope','Ankrahmun','Darashia','Edron'];

// ---------- mais hunts para escolher: elemento de cada classe pelo guia do TibiaPal (23/12/2026)
// letras: F físico, T terra, O fogo, M morte, E energia, S sagrado, G gelo, D dreno de vida; '' = o guia não fala da classe
const LE={F:'fisico',T:'terra',O:'fogo',M:'morte',E:'energia',S:'sagrado',G:'gelo',D:'dreno'};
const RPG={E:[['fisico'],'Diamond Arrow e Ethereal Barrage.',['Diamond Arrow']],D:[['sagrado','fisico'],'Divine Barrage, com Diamond Arrow.',['Diamond Arrow']],G:[['sagrado','gelo'],'Divine Barrage, com Froststorm Arrow.',['Froststorm Arrow']]};
const EDG={TG:[['terra','gelo'],'Forked Thorns e Forked Glacier.'],TF:[['terra','fogo'],'Forked Thorns e Great Fireball.',['Great Fireball Rune']],TS:[['terra'],'Forked Thorns e Stone Shower.',['Stone Shower Rune']],GA:[['gelo'],'Forked Glacier e Avalanche.',['Avalanche Rune']],GE:[['gelo','energia'],'Forked Glacier e Thunderstorm.',['Thunderstorm Rune']],GF:[['gelo','fogo'],'Forked Glacier e Great Fireball.',['Great Fireball Rune']],WG:[['gelo'],'Strong Ice Wave e Forked Glacier.']};
// nome, como reconhecer, level do guia, Knight, Paladin, Sorcerer, Druid, Monk, e o que mais se sabe: cidade, mobs (o primeiro é a capa) e dano, pelo TibiaStats
const CAT=[
['Cobra Bastion','cobra',400,'GOEM','E','M','GA','E',{c:'Ankrahmun',p:'Cobra Assassin',mb:['Cobra Assassin','Cobra Scout','Cobra Vizier'],d:{fisico:48,terra:46,morte:5}}],
['Azzilon Castle','azzi.*cast',400,'GE','E','E','TG','E',{c:'Edron',p:'Gorger Inferniarch',mb:['Gorger Inferniarch','Broodrider Inferniarch','Sineater Inferniarch'],d:{morte:44,fisico:31,fogo:25}}],
['Girtablilu (Ruins of Nuur)','girtab|nuur',500,'E','E','E','TG','E',{c:'Issavi',p:'Girtablilu Warrior',mb:['Girtablilu Warrior','Venerable Girtablilu'],d:{terra:57,morte:28,fisico:15}}],
['Issavi Surface (Goannas)','issavi.*surf|goanna',500,'G','E','E','TG','E',{c:'Issavi',mb:'Adult Goanna|Young Goanna|Manticore|Feral Sphinx'}],['Bashmu','bashmu',500,'G','E','M','TG','E',{c:'Issavi',mb:'Bashmu|Juvenile Bashmu',d:{energia:36,terra:36,fisico:28}}],['Issavi Sphinx e Crypt Warden','sphinx|crypt warden',400,'M','E','M','TG','E',{c:'Issavi',mb:'Sphinx|Crypt Warden'}],['Issavi Sewers','issavi.*sewer',500,'G','G','','TG','T',{c:'Issavi',mb:'Burning Gladiator|Black Sphinx Acolyte'}],['Issavi Ogres','ogre',500,'','D','E','WG','',{c:'Issavi',mb:'Ogre Ruffian|Ogre Rowdy|Ogre Sage'}],
['Nagas de Marapur','naga',400,'TE','E','E','TG','T',{c:'Marapur',mb:'Naga Warrior|Naga Archer'}],['Tartarugas de Marapur','turtle|tartaruga',300,'TEM','E','','TS','T',{c:'Marapur',mb:'Two-Headed Turtle'}],["Nimmersatt's Breeding Ground",'nimmers',600,'T','E','E','TG','T',{c:'Zao',mb:'Dragolisk|Mega Dragon|Wardragon'}],
['Winter Court','winter',300,'O','E','O','TF','T',{c:'Feyrist',mb:'Crazed Winter Vanguard|Crazed Winter Rearguard|Soul-Broken Harbinger'}],['Summer Court','summer',300,'G','E','M','TG','T',{c:'Feyrist',mb:'Crazed Summer Vanguard|Crazed Summer Rearguard|Insane Siren'}],['Otherworld','otherworld',350,'T','E','O','TS','T',{mb:'Reality Reaver|Dread Intruder|Sparkion|Breach Brood'}],['Deathlings','deathling',400,'TE','E','E','TS','ET',{mb:'Deathling Scout|Deathling Spellsinger'}],['Carnisylvans','carnisy',400,'O','E','O','TG','',{mb:'Hulking Carnisylvan|Dark Carnisylvan|Poisonous Carnisylvan'}],
['Weretigers','weretiger',300,'TO','E','','TS','T',{mb:'Weretiger|White Weretiger'}],['Werecrocodiles','werecroc',300,'G','D','E','TG','E',{mb:'Werecrocodile|Feral Werecrocodile'}],['Werelions','werelion',300,'','','E','WG','',{mb:'Werelion|Werelioness|White Lion'}],['Iksupan Last Stand','iks.*last',300,'E','E','','TG','E',{c:'Port Hope',mb:'Mitmah Scout|Mitmah Seer|Iks Yapunac'}],['Iksupan Occupied Sanctuary','iks.*(occup|sanct)',300,'E','E','E','TG','E',{c:'Port Hope',mb:'Mitmah Seer|Mitmah Scout'}],
['Upper Roshamuul','upper.*rosh',400,'','E','E','GE','E',{c:'Roshamuul',mb:'Guzzlemaw|Frazzlemaw|Silencer|Retching Horror|Choking Fear|Terrorsleep|Feversleep'}],['Roshamuul West','rosh.*west',300,'FG','','','','F'],['Roshamuul Prison','prison',300,'FE','','','','F'],['Roshamuul Mines','rosh.*mine|terrorsleep',300,'E','E','E','','E',{c:'Roshamuul',mb:'Terrorsleep|Feversleep'}],
['Oramond Catacombs','oramond.*cata',300,'F','','','GF','F'],['Oramond Mountain Hideout','hideout',400,'E','D','E','','E'],['Oramond Fury','fury',300,'','E','E','WG','',{c:'Oramond',mb:'Fury'}],['Floating Savants (MoTA)','savant|mota',400,'G','E','','TG','E',{mb:'Floating Savant'}],
['Warzone 1','(warzone|wz) ?1',400,'O','E','O','GF','F',{c:'Kazordoon',mb:'Humongous Fungus|Hideous Fungus'}],['Warzone 2','(warzone|wz) ?2',500,'G','D','E','GA','FE',{c:'Kazordoon',mb:'Weeper|Magma Crawler'}],['Warzone 3','(warzone|wz) ?3',400,'E','D','E','GE','E',{c:'Kazordoon',mb:'Cliff Strider|Ironblight'}],['Warzone 4','(warzone|wz) ?4',300,'O','','','GF','F',{c:'Kazordoon',mb:'Drillworm|Elder Wyrm|Lava Lurker|Chasm Spawn',d:{fisico:40,terra:23,fogo:15,dreno:11,energia:7,morte:4}}],['Warzone 5','(warzone|wz) ?5',300,'OGT','','','TG','',{c:'Kazordoon',mb:'Tunnel Tyrant|High Voltage Elemental|Cave Devourer'}],['Warzone 6','(warzone|wz) ?6',300,'G','','','TG','E',{c:'Kazordoon',mb:'Diremaw|Deepworm|Spit Nettle'}],['Warzone 7','(warzone|wz) ?7',500,'O','E','O','TG','E'],['Warzone 8','(warzone|wz) ?8',500,'G','E','E','TG','T'],['Warzone 9','(warzone|wz) ?9',600,'','E','M','TG','T'],
['Azzilon Walls','azzi.*wall',400,'GE','E','','','E'],['Azzilon Catacombs','azzi.*cata',600,'','E','M','TG','T',{c:'Edron',mb:'Hellhunter Inferniarch|Spellreaper Inferniarch|Brinebrute Inferniarch',d:{fisico:40,morte:33,energia:27}}],['Onyx Massif','onyx',700,'MEG','E','EM','TG','E'],['Darkfire Gorge','darkfire',700,'MEG','E','M','TG','E',{mb:'Omega Battler|Omega Bulwark|Omega Bastion|Omega Cinderflayer|Omega Moonbreaker'}],['Bloodfire Gorge','bloodfire',800,'F','E','O','TG','F',{mb:'Raubritter Skirmisher|Raubritter Marksman|Raubritter Chastener'}],['Bulltaur Lair','bulltaur',600,'T','E','M','TG','T',{c:'Venore',mb:'Bulltaur Brute|Bulltaur Forgepriest|Bulltaur Alchemist',d:{fisico:34,energia:25,morte:16,sagrado:13,gelo:13}}],
['Ingol -3','ingol.*3',800,'','E','O','GA','F',{c:'Ingol',mb:'Carnivostrich|Boar Man|Liodile|Crape Man|Harpy'}],['Ingol','ingol(?!.*[345])',600,'','E','M','TG','F',{c:'Ingol',mb:'Harpy|Rhindeer|Crape Man'}],['True Asuras','true asura',800,'E','E','E','TG','FET',{c:'Port Hope',mb:'True Dawnfire Asura|True Midnight Asura|True Frost Flower Asura'}],['Asura Citadel','citadel',800,'T','E','E','TG','T'],['Asura Mirror','asura.*mirr',300,'','','E','GE','',{c:'Port Hope',mb:'Dawnfire Asura|Midnight Asura|Frost Flower Asura',d:{fisico:49,morte:25,fogo:12,gelo:8,dreno:6}}],['Asura Palace','asura.*pal',300,'','','','GE','',{c:'Port Hope',mb:'Midnight Asura|Dawnfire Asura|Frost Flower Asura'}],
['Candia','candia|nibble',300,'','','E','TG','',{mb:'Nibblemaw'}],['Deep Desert','deep desert',500,'','E','E','TG','T',{mb:'Undead Elite Gladiator|Skeleton Elite Warrior'}],['Usurpers','usurper',500,'','E','M','TG','',{mb:'Usurper Knight|Usurper Archer|Usurper Warlock'}],['Crypt Warriors','crypt warrior',400,'','D','OE','TG','E',{mb:'Crypt Warrior'}],['Podzilla (Quaras)','podzilla|quara',800,'','E','E','TS','T',{mb:'Quara Plunderer|Quara Raider|Quara Looter|Rootthing Nutshell|Rootthing Bug Tracker|Rootthing Amber Shaper'}],['Forsaken Crypt','forsaken',1000,'','E','M','TG',''],
['Feru Plague Seal','plague',700,'E','','','','E'],['Feru Pumin Seal','pumin',800,'E','E','E','','E'],['Feru Infernatil Seal','infernatil',600,'G','','','','E'],['Feru DT Seal','feru.*dt|dark torturer',600,'G','E','','','F',{mb:'Dark Torturer'}],['Feru Juggernauts','juggernaut',600,'','E','E','GE','E',{mb:'Juggernaut'}],['Feru Mazoran','mazoran',600,'','E','E','GA','F'],['Feru Undead Dragons','undead dragon',600,'','E','E','GE','FE',{c:'Roshamuul',mb:'Undead Dragon|Hellflayer|Vexclaw|Blightwalker',d:{fisico:32,dreno:19,morte:17,fogo:14,terra:13,energia:6}}],['Ferumbras Way','feru.*way',600,'G','E','','','F'],
['Rattica -7','rattica',300,'TF','','E','TG','FT'],['Greed Dimension','greed',300,'EGM','','M','WG','E',{mb:'Greater Greed|Greedweaver|Greed Elemental|Greedcarrier Rat'}],
['Lower Roshamuul','lower.*rosh',0,'','','','','',{c:'Roshamuul',mb:'Frazzlemaw|Guzzlemaw|Silencer'}],['Secret Library (Fogo)','library.*(fogo|fire)',0,'','','','','',{mb:'Burning Book|Guardian of Tales|Ink Blob'}],['Secret Library (Gelo)','library.*(gelo|ice)',0,'','','','','',{mb:'Icecold Book|Squid Warden|Animated Feather'}],['Secret Library (Energia)','library.*energ',0,'','','','','',{mb:'Energetic Book|Brain Squid|Knowledge Elemental'}],['Secret Library (Terra)','library.*(terra|earth)',0,'','','','','',{mb:'Cursed Book'}],
["Carnivora's Rocks",'carnivora',0,'','','','','',{mb:'Lumbering Carnivor|Menacing Carnivor|Spiky Carnivor'}],['Claustrophobic Inferno','claustro',0,'','','','','',{mb:'Brachiodemon|Infernal Demon|Infernal Phantom'}],['Rotten Wasteland','rotten.*waste',0,'','','','','',{mb:'Branchy Crawler|Mould Phantom|Rotten Golem'}],['Ebb and Flow','ebb',0,'','','','','',{mb:'Bony Sea Devil|Capricious Phantom|Turbulent Elemental'}],['Furious Crater','furious|crater',0,'','','','','',{mb:'Cloak of Terror|Vibrant Phantom|Courage Leech'}],['Mirrored Nightmare','mirrored',0,'','','','','',{mb:'Many Faces|Distorted Phantom'}],
['Gloom Pillars','gloom.*pillar',0,'','','','','',{mb:'Wandering Pillar'}],['Darklight Core','darklight',0,'','','','','',{mb:'Walking Pillar|Darklight Source|Darklight Striker|Darklight Matter'}],['Gnomprona','gnomprona',0,'','','','','',{mb:'Sulphider|Sulphur Spouter|Nighthunter|Stalking Stalk|Undertaker|Headpecker|Mantosaurus|Mercurial Menace|Noxious Ripptor'}]
].map(([t,re,lv,ek,rp,ms,ed,em,x={}])=>{const e=s=>[...s].map(c=>LE[c]),nm=a=>a.map(k=>ELEM[k][0].toLowerCase()).join(', ').replace(/, (?=[^,]*$)/,' ou '),k={},w=(s,f)=>{const a=e(s);return [a,f(nm(a)),'g']};
 if(ek)k.EK=w(ek,n=>`Arma ou imbuement de ${n}.`);if(rp)k.RP=[RPG[rp][0],RPG[rp][1],'g',RPG[rp][2]];if(ms)k.MS=w(ms,n=>`Magias de ${n}.`);if(ed)k.ED=[EDG[ed][0],EDG[ed][1],'g',EDG[ed][2]||[]];if(em)k.EM=w(em,n=>`Arma ou imbuement de ${n}.`);
 const mb=typeof x.mb==='string'?x.mb.split('|'):x.mb||[];
 return{re:new RegExp(re,'i'),t,lv,c:x.c||'',p:x.p||mb[0]||'',mb,cat:1,fl:[{n:'',m:{},k}],df:x.d?[{n:'',v:x.d}]:[],dn:x.d?'Conta do TibiaStats, pelos ataques dos mobs daqui.':''}});

// na biblioteca oficial, o arquivo de alguns mobs não tem o nome do mob (lista do TibiaData, 24/12/2026)
const RACA={'Branchy Crawler':'ghostlycrawler','Burning Book':'burningcursedbook','Dark Carnisylvan':'carnisylvandark','Hulking Carnisylvan':'carnisylvanhulking','Poisonous Carnisylvan':'carnisylvanpoisonous','Dawnfire Asura':'asura','Midnight Asura':'asuranight','True Dawnfire Asura':'truedawnfire','True Midnight Asura':'truemidnight','True Frost Flower Asura':'truefrostflower','Lava Lurker':'lavablob','Liodile':'liodileman','Skeleton Elite Warrior':'skeletonelite','Venerable Girtablilu':'girtablilu','Flimsy Lost Soul':'lostsoulweak','Mean Lost Soul':'lostsoulmedium','Freakish Lost Soul':'lostsoulhard','Gloom Maw':'batface','Dworc Shadowstalker':'norcferatudworc'};

// nomes que aparecem ao marcar uma hunt, além dos que têm guia
const NOMES=['Buried Cathedral','Norcferatu West','Norcferatu East','Norcferatu Fortress','Falcon Bastion','Alminha de Port Hope','Alminha de Venore',...CAT.map(h=>h.t),'Jaded Roots','Putrefactory'];

// ---------- itens para levar. Proteções, level e duração: TibiaWiki BR (23/12/2026)
// número do item no Tibia (acha a foto oficial) e nome | tipo (! = poucas cargas, para apuro; ~ = só na lista, o site não sugere sozinho) | level | classes (K P S D M; vazio = todas) | proteção em % (* = todos os elementos) | bônus | dura | cores do desenho
const TI={colar:'Colar',anel:'Anel',trinket:'Trinket',imb:'Imbuement',mun:'Munição',runa:'Runa',poc:'Poção',outro:'Outro'};
const ITENS=`16113 Prismatic Necklace|colar|150||F10 E15||750 cargas|#c9d4e4 #8fe3ff
16108 Gill Necklace|colar|150||F15 T10||750 cargas|#9fb7a8 #6fd6a8
814 Terra Amulet|colar|60||T20 O-10||200 cargas|#b98d4d #6cc14b
817 Magma Amulet|colar|60||O20 G-10||200 cargas|#d6a24a #ff6a3c
815 Glacier Amulet|colar|60||G20 E-10||200 cargas|#c7d7e6 #6cc9ff
816 Lightning Pendant|colar|60||E20 T-10||200 cargas|#d9c25a #b088ff
3083 Garlic Necklace|colar|0||D20||150 cargas|#c9b48a #f3ead2
51275 Greater Garlic Necklace|colar~|0||D50||500 cargas|#d6b25e #fff6dc
3082 Elven Amulet|colar~|0||*5||50 cargas|#8fc7a4 #e6f7c7
21183 Glooth Amulet|colar~|75|SD|*10||20 cargas|#8c9a5b #c7e25c
31631 The Cobra Amulet|colar~|250||M9||não gasta|#c79a3d #4c9a5f
34158 Lion Amulet|colar~|230||F3 G7||não gasta|#e0b65a #f7dd97
30323 Rainbow Necklace|colar~|220||F3 O6 G-5||não gasta|#ff9ac0 #ffd36a
45641 Candy Necklace|colar~|220||F3 E6 T-5||não gasta|#ff8fb4 #fff0f6
35523 Exotic Amulet|colar~|180||F4 T5||não gasta|#b58a4e #63c08d
27565 Foxtail Amulet|colar~|100||F5||não gasta|#c98a4c #ff9a4d
3081 Stone Skin Amulet|colar!|0||F80 M80||5 cargas|#8b8f98 #b9bec8
9302 Sacred Tree Amulet|colar!|80||F60 T40||5 cargas|#8c6a3f #79c65a
9301 Bonfire Amulet|colar!|80||F60 O40||5 cargas|#a0573a #ff8a3c
9303 Leviathan's Amulet|colar!|80||F60 G40||5 cargas|#5a7fa8 #8adcff
9304 Shockwave Amulet|colar!|80||F60 E40||5 cargas|#6d62a8 #c9a4ff
39233 Enchanted Turtle Amulet|colar|200|K|F7 G15|+3 skill|2 h|#7fa08a #59b7c9
54510 Enchanted Flamingo Amulet of Valor|colar|270|K|F7 O12|+4 skill, +1 shielding|3 h|#e0b65a #ff7d9c
23544 Collar of Red Plasma|colar|150|K|F5|+4 skill|30 min|#ff4d4d #ffb0a0 p
30342 Enchanted Sleep Shawl|colar|180|P|F7 T24|+3 distance|1 h|#6a5a9c #a7c7ff
30344 Enchanted Pendulet|colar|180|P|F5 E18|+3 distance|2 h|#c7a24d #b088ff
54511 Enchanted Flamingo Amulet of Precision|colar|270|P|F5 O14|+4 distance, +1 em sagrado|3 h|#e0b65a #ff9ab0
23542 Collar of Blue Plasma|colar|150|P||+4 distance, +2 magic level|30 min|#3f8cff #a8d0ff p
30403 Enchanted Theurgic Amulet|colar|220|SD|F3 T14|+3 magic level|2 h|#c9b46a #8de06a
54512 Enchanted Flamingo Amulet of Destruction|colar|270|S|F3 O11|+3 magic level, +1 em energia|3 h|#e0b65a #c77dff
54513 Enchanted Flamingo Amulet of Nature|colar|270|D|F3 O11|+3 magic level, +1 em gelo|3 h|#e0b65a #7dd6ff
23543 Collar of Green Plasma|colar|150|SD||+3 magic level|30 min|#3fd06a #b8ffc8 p
50154 Enchanted Merudri Brooch|colar|220|M|F4 O15|+3 fist, +1 magic level|2 h|#d6a24a #ff9a4d
54514 Enchanted Swan Amulet of Balance|colar|270|M|F4 G12|+4 fist, +2 magic level|3 h|#dfe8f5 #8fdcff
50152 Collar of Orange Plasma|colar|150|M||+4 fist, +2 magic level|30 min|#ff9a3c #ffd9a8 p
16114 Prismatic Ring|anel|120||F10 E8||1 h|#d3dcea #8fe3ff
31557 Enchanted Blister Ring|anel|220||O6||1 h|#b5654a #ff7a45
32621 Enchanted Ring of Souls|anel|200||F2 D10||2 h|#5f7f8f #9ff0e0
25698 Butterfly Ring|anel~|50||M3||não gasta|#d6b25e #ff9ad6
6299 Death Ring|anel~|0||M5|−10 shielding|7 min|#6d7078 #a7a9c9
0 Warding Ring of the Gullet|anel~|300||*5||1 h|#a03a4a #ffb0b8
3051 Energy Ring|anel~|0|KPM|||10 min|#d9c25a #b088ff|Escudo de mana
3052 Life Ring|anel~|0||||20 min|#d6b25e #ff6f7d|Regenera vida e mana
3098 Ring of Healing|anel~|0||||7 min|#d3dcea #7de0a0|Regenera mais rápido
3048 Might Ring|anel!|0||*20||20 cargas|#e0b65a #ffe28a
39177 Charged Spiritthorn Ring|anel|400|K|F8 O4 T4 E4 G4|+3 skill|3 h|#c94f4f #ffb0a0
39180 Charged Alicorn Ring|anel|400|P|O4 T4 E4 G4 S4 M4|+3 distance, +1 magic level|3 h|#f3e2b0 #ffe08a
39183 Charged Arcanomancer Sigil|anel|400|S|O4 T4 E4 G4|+2 magic level, +1 em fogo e energia|3 h|#8a63d6 #ff9a5c
39186 Charged Arboreal Ring|anel|400|D|O4 T4 E4 G4|+2 magic level|3 h|#8c6a3f #8fe07a
50147 Charged Ethereal Ring|anel|400|M|F4 O4 T4 E4 G4|+3 fist, +2 magic level|3 h|#9fd0e8 #e6fbff
23533 Ring of Red Plasma|anel|100|K|F3|+3 skill|30 min|#ff4d4d #ffb0a0
23529 Ring of Blue Plasma|anel|100|P||+3 distance, +1 magic level|30 min|#3f8cff #a8d0ff
23531 Ring of Green Plasma|anel|100|SD||+2 magic level|30 min|#3fd06a #b8ffc8
50150 Ring of Orange Plasma|anel|100|M|F2|+3 fist, +1 magic level|30 min|#ff9a3c #ffd9a8
25975 Moon Mirror|trinket|0||M5||não gasta|#8fa4c9 #dfe8ff
25977 Sun Catcher|trinket|0||O5||não gasta|#d6963a #ffd36a
43740 Scarab Ocarina|trinket|0||T2||não gasta|#a8843f #7fcf9a
51454 Lich Shroud|imb|0|||||#a7a9c9|Protege de morte
51449 Dragon Hide|imb|0|||||#ff8250|Protege de fogo
51457 Quara Scale|imb|0|||||#8fdcff|Protege de gelo
51461 Snake Skin|imb|0|||||#8fd05c|Protege de terra
51447 Cloud Fabric|imb|0|||||#c39bff|Protege de energia
51448 Demon Presence|imb|0|||||#ffe08a|Protege de sagrado
51459 Scorch|imb~|0|KP||||#ff8250|Arma bate de fogo
51465 Venom|imb~|0|KPM||||#8fd05c|Arma bate de terra
51453 Frost|imb~|0|KP||||#8fdcff|Arma bate de gelo
51450 Electrify|imb~|0|KPM||||#c39bff|Arma bate de energia
51458 Reap|imb~|0|KP||||#a7a9c9|Arma bate de morte
51464 Vampirism|imb~|0|||||#ff6f7d|Rouba vida
51467 Void|imb~|0|||||#6fa8ff|Rouba mana
51462 Strike|imb~|0|||||#ffd36a|Dano crítico
35901 Diamond Arrow|mun|0|P||||#c9f3ff #ffffff|Físico
53169 Firestorm Arrow|mun|0|P||||#ff8250 #ffd36a|Fogo
53171 Froststorm Arrow|mun|0|P||||#8fdcff #ffffff|Gelo
53172 Thunderstorm Arrow|mun|0|P||||#c39bff #f3e6ff|Energia
35902 Spectral Bolt|mun|0|P||||#9ff0e0 #ffffff|Virote
3161 Avalanche Rune|runa|0|||||#8fdcff|Gelo em área
3202 Thunderstorm Rune|runa|0|||||#c39bff|Energia em área
3191 Great Fireball Rune|runa|0|||||#ff8250|Fogo em área
3175 Stone Shower Rune|runa|0|||||#8fd05c|Terra em área
3155 Sudden Death Rune|runa|0|||||#a7a9c9|Morte, um alvo
3180 Magic Wall Rune|runa|0|||||#ffe08a|Fecha a passagem
3156 Wild Growth Rune|runa|0|||||#6cc14b|Fecha a passagem
23375 Supreme Health Potion|poc|0|K||||#ff4d5e|Vida
7643 Ultimate Health Potion|poc|0|K||||#e8485a|Vida
23374 Ultimate Spirit Potion|poc|0|PM||||#c77dff|Vida e mana
7642 Great Spirit Potion|poc|0|PM||||#b06ae0|Vida e mana
23373 Ultimate Mana Potion|poc|0|SD||||#4d8cff|Mana
238 Great Mana Potion|poc|0|SD||||#5f9cff|Mana
7440 Mastermind Potion|poc|0|SD||||#7de0a0|Mais magic level
7443 Bullseye Potion|poc|0|P||||#ffd36a|Mais distance
7439 Berserk Potion|poc|0|K||||#ff9a4d|Mais skill`.split('\n').map(l=>{const[x,c,lv,v,pr,s,q,cor='',w]=l.split('|'),k=x.indexOf(' '),id=+x.slice(0,k),n=x.slice(k+1),p={};
 for(const x of pr.split(' ').filter(Boolean)){const e=x[0],k=+x.slice(1);if(e==='*')for(const z of ORD)p[z]=k;else p[LE[e]]=k}
 const[a,b,f]=(cor||'').split(' ');return{n,id,c:c.replace(/[!~]/,''),ap:c.endsWith('!'),so:c.endsWith('~'),l:+lv,v:v?[...v].map(x=>({K:'EK',P:'RP',S:'MS',D:'ED',M:'EM'})[x]):null,p,s,q,a,b,f,w:w||''}});
// poção de cada classe
const POC={EK:'Supreme Health Potion',RP:'Ultimate Spirit Potion',MS:'Ultimate Mana Potion',ED:'Ultimate Mana Potion',EM:'Ultimate Spirit Potion'};

// o que levar: colar e anel que mais tiram dano dali, os da classe, imbuement, trinket e o que salva no apuro.
// d = de que elemento vem o dano (em qualquer escala); sem isso, só dá para sugerir o que é da classe
const corta=(i,d)=>{let a=0,t=0;for(const e in d){t+=d[e];a+=d[e]*(i.p[e]||0)}return t?a/t:0};
function rec(v,d,mun=[],lv=999){const L=ITENS.filter(i=>(!i.v||i.v.includes(v))&&i.l<=lv&&!i.so),out=[],
 top=(f,min=-99)=>{const x=L.filter(f).map(i=>[i,d?corta(i,d):0]).sort((a,b)=>b[1]-a[1]||b[0].l-a[0].l)[0];if(x&&x[1]>=min&&!out.includes(x[0].n))out.push(x[0].n)};
 if(d)top(i=>i.c==='colar'&&!i.s&&!i.ap,2);top(i=>i.c==='colar'&&i.s);if(d)top(i=>i.c==='anel'&&!i.s&&!i.ap,1.5);top(i=>i.c==='anel'&&i.s);
 if(d){top(i=>i.c==='trinket',.4);const t=Object.values(d).reduce((a,b)=>a+b,0);Object.keys(d).filter(e=>IMB[e]&&d[e]/t>=.09).sort((a,b)=>d[b]-d[a]).slice(0,2).forEach(e=>out.push(IMB[e]));top(i=>i.c==='colar'&&i.ap,20)}
 if(d)out.push('Might Ring');out.push(...mun,POC[v]);return out}

// desenhos próprios dos itens, trocados pela foto que o líder enviar
const DI={
anel:i=>`<ellipse cx="16" cy="20.500" rx="9.500" ry="8.500" fill="none" stroke="#0009" stroke-width="6"/><ellipse cx="16" cy="20.500" rx="9.500" ry="8.500" fill="none" stroke="${i.a}" stroke-width="4"/><path d="M7.600 17.500A9.500 8.500 0 0 1 12.500 13" fill="none" stroke="#fffc" stroke-width="1.500" stroke-linecap="round"/><path d="M16 2.500L22.500 8.500L16 15L9.500 8.500Z" fill="${i.b}" stroke="#0008"/><path d="M16 2.500L18.700 8.500H13.300Z" fill="#fff9"/>`,
colar:i=>i.f==='p'?`<ellipse cx="16" cy="16.500" rx="11" ry="9.500" fill="none" stroke="#0009" stroke-width="8"/><ellipse cx="16" cy="16.500" rx="11" ry="9.500" fill="none" stroke="${i.a}" stroke-width="6"/><ellipse cx="16" cy="16.500" rx="11" ry="9.500" fill="none" stroke="${i.b}" stroke-width="1.800" stroke-dasharray="7 4"/>`:`<path d="M4 3C5 13 10.500 16.500 16 16.500S27 13 28 3" fill="none" stroke="#0009" stroke-width="4"/><path d="M4 3C5 13 10.500 16.500 16 16.500S27 13 28 3" fill="none" stroke="${i.a}" stroke-width="2.400" stroke-dasharray="3 1.500"/><path d="M16 13.500L23.500 21L16 30L8.500 21Z" fill="${i.b}" stroke="${i.a}" stroke-width="1.800" stroke-linejoin="round"/><path d="M16 15.500L18.500 21H13.500Z" fill="#fff9"/>`,
trinket:i=>`<circle cx="16" cy="16" r="12" fill="${i.a}" stroke="#0009"/><circle cx="16" cy="16" r="8.500" fill="${i.b}"/><path d="M11 12.500A6.500 6.500 0 0 1 16 9.500" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M16 1V5M16 27V31M1 16H5M27 16H31" stroke="${i.a}" stroke-width="2.500" stroke-linecap="round"/>`,
imb:i=>`<path d="M16 2L28 9V23L16 30L4 23V9Z" fill="#101f33" stroke="${i.a}" stroke-width="2.200" stroke-linejoin="round"/><path d="M16 7.500L19 13.500L25 16L19 18.500L16 24.500L13 18.500L7 16L13 13.500Z" fill="${i.a}"/><circle cx="16" cy="16" r="2.600" fill="#fff"/>`,
mun:i=>`<g transform="rotate(45 16 16)"><path d="M16 7V28" stroke="#b58a5e" stroke-width="2.600"/><path d="M16 0L21 9H11Z" fill="${i.a}" stroke="#0008"/><path d="M16 2.500L17.600 8H14.400Z" fill="${i.b}"/><path d="M16 21L11.500 25V31L16 27.500L20.500 31V25Z" fill="#e6edf5" stroke="#0006"/></g>`,
runa:i=>`<rect x="5.500" y="3" width="21" height="26" rx="6" fill="#7d8795" stroke="#0009"/><rect x="8" y="5.500" width="16" height="21" rx="4" fill="#5c6674"/><path d="M16 8L21 16L16 24L11 16ZM16 12.500V19.500M13 16H19" fill="none" stroke="${i.a}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>`,
poc:i=>`<path d="M12.500 5H19.500V10.500L25 18A9 9 0 0 1 16 30.500A9 9 0 0 1 7 18L12.500 10.500Z" fill="#dcebf866" stroke="#dcebf8" stroke-width="1.400" stroke-linejoin="round"/><path d="M8.600 18.500H23.400A7.600 7.600 0 0 1 16 29A7.600 7.600 0 0 1 8.600 18.500Z" fill="${i.a}"/><ellipse cx="12.600" cy="22" rx="1.500" ry="2.600" fill="#fff9"/><rect x="11.500" y="1.500" width="9" height="4.500" rx="1.300" fill="#a9754a"/>`,
outro:()=>`<path d="M10 9C6 14 4 19 5 24C6 29 26 29 27 24C28 19 26 14 22 9Z" fill="#a9754a" stroke="#0009"/><path d="M9 4C12 7 20 7 23 4L21.500 10H10.500Z" fill="#c9935f" stroke="#0009"/><path d="M9.500 10H22.500" stroke="#ffe08a" stroke-width="2"/>`};

// símbolos próprios, trocados pela foto que o líder enviar
const wisp=(x,y,k,f)=>`<path transform="translate(${x} ${y}) scale(${k})" fill="${f}" d="M12 2C6 7 5 11 5 15C5 19 7 22 10 21C11 23 14 23 15 21C18 22 20 18 19 14C18 10 15 9 15 6C15 4 14 3 12 2Z"/>`;
const olho=(c,a)=>`<path fill="${c}" d="${a?'M8.5 13L11 14.5L9 15.5ZM15.5 13L13 14.5L15 15.5Z':'M9 13h2v3H9zM13 13h2v3h-2z'}"/>`;
const SYM={
'Burster Spectre':['#7a2e1c','<path fill="#ffb06b" d="M12 1L14 8L20 4L16.500 10L23 12L16.500 14L20 20L14 16L12 23L10 16L4 20L7.500 14L1 12L7.500 10L4 4L10 8Z"/><circle cx="12" cy="12" r="3" fill="#fff1d6"/>'],
'Gazer Spectre':['#17556b','<path fill="#e6fbff" d="M1.500 12C6 5 18 5 22.500 12C18 19 6 19 1.500 12Z"/><circle cx="12" cy="12" r="4.500" fill="#2b9cc4"/><path d="M12 8.500L13.500 12L12 15.500L10.500 12Z" fill="#06202b"/>'],
'Ripper Spectre':['#5a1f33','<path fill="#ffb3c0" d="M5 2C8 8 8 15 4 22C11 16 11 8 5 2ZM12 2C15 8 15 15 11 22C18 16 18 8 12 2ZM19 2C22 8 22 15 18 22C24 16 24 8 19 2Z"/>'],
'Arachnophobica':['#4a3a16','<g fill="none" stroke="#ffe08a" stroke-width="1.500" stroke-linejoin="round"><path d="M9 11L5 8L3 3M15 11L19 8L21 3M9 13L3 12L1 9M15 13L21 12L23 9M9 15L4 16L2 20M15 15L20 16L22 20M10 17L7 20L7 23M14 17L17 20L17 23"/></g><ellipse cx="12" cy="15" rx="4" ry="5" fill="#ffe08a"/><circle cx="12" cy="8.500" r="2.500" fill="#ffe08a"/>'],
'Norcferatu Heartless':['#5c1a22','<path fill="#ff8b94" d="M11 6C8 1 1 4 2 10C3 15 8 18 11.500 21L9.500 15L12.500 12L9.500 9ZM13.500 5C17 1 23 4 22 10C21 15 17 18 13.500 21L11.800 15.500L15 12L11.800 9Z"/>'],
'Norcferatu Nightweaver':['#33245e','<path fill="#d9c8ff" d="M15 2C8 3 4 8 5 14C6 20 13 23 19 20C13 19 10 15 10 11C10 7 12 4 15 2Z"/><path fill="#d9c8ff" d="M18 5L19 8L22 9L19 10L18 13L17 10L14 9L17 8Z"/>'],
'Varg':['#38465c','<g fill="#dfe8f5"><ellipse cx="5" cy="11" rx="2.200" ry="3"/><ellipse cx="9.500" cy="6.500" rx="2.200" ry="3.200"/><ellipse cx="14.500" cy="6.500" rx="2.200" ry="3.200"/><ellipse cx="19" cy="11" rx="2.200" ry="3"/><path d="M12 11C8 11 5 16 6 19C7 22 10 20 12 20C14 20 17 22 18 19C19 16 16 11 12 11Z"/></g>'],
'Gloom Maw':['#222c4d','<path fill="#ff8a6b" d="M2 6C7 2 17 2 22 6C23 12 20 21 12 22C4 21 1 12 2 6Z"/><path fill="#fff" d="M4 7L6.500 13L9 7L12 13L15 7L17.500 13L20 7ZM6 18L8.500 13L11 20L12.500 14L15 20L16.500 13L18 18C15 21 9 21 6 18Z"/>'],
'Dworc Shadowstalker':['#2b4a2c','<path fill="#e3edf7" d="M19 1L21 3L11 16L8 13Z"/><path fill="#a6d47c" d="M5 12L12 19L10.500 20.500L3.500 13.500ZM6 16L8 18L4 22L2 20Z"/>'],
'Orclops Bloodbreaker':['#4f2f1b','<path stroke="#c98d5b" stroke-width="2.400" stroke-linecap="round" d="M12 3V22"/><path fill="#e9eef6" d="M11 5C8 5 6 3 4 2C1 6 1 12 4 16C6 14 8 12 11 12ZM13 5C16 5 18 3 20 2C23 6 23 12 20 16C18 14 16 12 13 12Z"/>'],
'Falcon Knight':['#665017','<path fill="#ffe7a3" d="M12 1L21 4C21 12 19 19 12 23C5 19 3 12 3 4Z"/><path fill="#665017" d="M11 5H13V14H16V16H13V20H11V16H8V14H11Z"/>'],
'Falcon Paladin':['#5b4a22','<path fill="none" stroke="#ffe7a3" stroke-width="2.200" stroke-linecap="round" d="M6 2C20 4 20 20 6 22"/><path stroke="#fff" stroke-width=".8" d="M6 2L6 22"/><path fill="#fff" d="M2 11H17V8L23 12L17 16V13H2Z"/>'],
'Flimsy Lost Soul':['#1d5560',wisp(0,0,1,'#b9f3f7')+olho('#1d5560')],
'Mean Lost Soul':['#5a2458',wisp(0,0,1,'#f0b5ec')+olho('#5a2458',1)],
'Freakish Lost Soul':['#23365f',wisp(-2,2,.8,'#7fa8ff')+wisp(7,2,.8,'#7fa8ff')+wisp(2,-1,.9,'#c5d8ff')+'<path fill="#23365f" d="M9 11h2v3H9zM13 11h2v3h-2zM9 16h6v1.500H9z"/>'],
'Grim Reaper':['#2c2f3d','<path stroke="#b58a5e" stroke-width="2" stroke-linecap="round" d="M7 22L16 3"/><path fill="#e3e9f3" d="M17 2C10 1 4 4 1 11C6 7 11 6 15.500 7Z"/>']};
