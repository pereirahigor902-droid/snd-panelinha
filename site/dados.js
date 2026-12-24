// Dados das hunts, conferidos em 24/12/2026. Mobs, dano e quanto cada elemento bate: TibiaStats. Elemento de cada classe: TibiaPal. Resistência, golpes dos mobs e itens: TibiaWiki BR. O que bate em 3 hunts e a região no quadro: Hunt Stats da Blackout no TibiaKaiser.
// Elementos, na ordem usada em MOBS.r
const ELEM={fisico:['Físico','#cfd9e6'],terra:['Terra','#8fd05c'],fogo:['Fogo','#ff8250'],morte:['Morte','#a7a9c9'],energia:['Energia','#c39bff'],sagrado:['Sagrado','#ffe08a'],gelo:['Gelo','#8fdcff'],dreno:['Dreno de vida','#f0719a'],afoga:['Afogamento','#5cc9c0']};
const ORD=['fisico','terra','fogo','morte','energia','sagrado','gelo'];
const VOC={EK:'Knight',RP:'Paladin',MS:'Sorcerer',ED:'Druid',EM:'Monk'};
// o que cada classe consegue bater
const USA={EK:['fisico','fogo','gelo','terra','energia','morte'],RP:['sagrado','fisico','fogo','gelo','terra','energia'],MS:['fogo','energia','morte'],ED:['terra','gelo','fogo','energia'],EM:['fisico','terra','energia']};
// letras dos números do TibiaStats: 'F37D21' = físico 37 e dreno de vida 21
const LE={F:'fisico',T:'terra',O:'fogo',M:'morte',E:'energia',S:'sagrado',G:'gelo',D:'dreno',A:'afoga'};
const nu=s=>Object.fromEntries([...(s||'').matchAll(/([A-Z])(-?\d+)/g)].map(x=>[LE[x[1]],+x[2]]));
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
// u = página no TibiaStats; d = de onde vem o dano (%); b = quanto cada elemento bate a mais ou a menos ali (%)
// md = dano medido em hunts reais no HuntAnalyser (lido em 22/12/2026); p = andar que abre primeiro; lv e lp = menor level no TibiaPal, solo e em PT
// dw = o dano é conta com os golpes na TibiaWiki BR (maior golpe de cada elemento, por mob), pesada por: n = quantos nascem ali, k = quantos a Blackout mata por hora, i = cada mob valendo igual
// fonte: g = guia do TibiaPal, m = guia mais a conta das resistências, c = conta das resistências, t = conta do TibiaStats
const DV='Divine Barrage e Divine Caldera';
const AVA=['Avalanche Rune','Great Fireball Rune'];
const ALM={EK:[['fogo','gelo'],'Arma ou imbuement de fogo, como no guia. Gelo bate igual.','m'],RP:[['sagrado','fogo'],DV+', com Firestorm Arrow.','g',['Firestorm Arrow']],MS:[['fogo'],'Morte não faz dano nenhum nas almas.','g'],ED:[['gelo','fogo'],'Avalanche e Forked Glacier. Great Fireball bate igual.','t',AVA],EM:[['energia','terra'],'Os dois batem quase igual.','t']};
const ALG={...ALM,EK:[['fogo'],'Gelo bate igual nas almas, mas quase nada no Grim Reaper.','g'],ED:[['fogo','gelo'],'Great Fireball pega em todos. Avalanche e Forked Glacier batem igual nas almas, mas quase nada no Grim Reaper.','c',AVA],EM:[['terra','energia'],'O guia usa terra. No Grim Reaper, energia bate mais.','m']};
const DWO='O Dworc Shadowstalker ficou fora da conta: a TibiaWiki BR diz que ele bate de físico e morte, mas não diz quanto.';
const NEE={EK:[['gelo','terra','fogo'],'Os três batem quase igual.','g'],RP:[['fisico'],'Diamond Arrow e Ethereal Barrage.','g',['Diamond Arrow']],MS:[['fogo'],'Morte bate bem menos aqui.','g'],ED:[['terra','gelo'],'Alterne Forked Thorns e Forked Glacier.','g'],EM:[['terra'],'Arma ou imbuement de terra.','g']};
const GAZ='Fogo não: o Gazer nasce aqui e devolve.';
const HUNTS=[
{re:/cathedral/i,t:'Buried Cathedral',c:'Venore',p:'Burster Spectre',lv:350,fl:[
 {n:'Andar -5',u:'buried-cathedral-5',m:{'Gazer Spectre':43,'Ripper Spectre':29,'Burster Spectre':17,'Arachnophobica':12},d:'F37D21T15O14G6M4E4',b:'S5G1E-3T-6M-6O-21F-73',k:{
  EK:[['gelo','fogo'],'O guia usa os dois. Gelo volta no Burster e fogo volta no Gazer: troque conforme o mob.','g'],
  RP:[['sagrado','energia'],DV+', com Thunderstorm Arrow, que não volta em nenhum mob.','c',['Thunderstorm Arrow']],
  MS:[['energia','morte'],GAZ,'c'],
  ED:[['gelo','terra'],'Gelo volta no Burster e terra volta no Ripper. Troque conforme o mob.','c'],
  EM:[['terra','energia'],'O guia usa terra, que volta no Ripper. Energia não volta.','m']}},
 {n:'Andar -6',u:'buried-cathedral-6',m:{'Gazer Spectre':64,'Ripper Spectre':35,'Arachnophobica':26},d:'F37D19O16T15M7E7',b:'G15S8T-6E-8M-10O-30F-63',k:{
  EK:[['gelo'],'Arma ou imbuement de gelo. Sem Burster neste andar, ele não volta.','c'],
  RP:[['sagrado','gelo'],DV+', com Froststorm Arrow.','c',['Froststorm Arrow']],
  MS:[['energia','morte'],GAZ,'c'],
  ED:[['gelo'],'Sem Burster neste andar, o gelo não volta.','c'],
  EM:[['terra','energia'],'O guia usa terra, que volta no Ripper. Energia não volta.','m']}},
 {n:'Andar -7',u:'buried-cathedral-7',m:{'Gazer Spectre':54,'Burster Spectre':33,'Ripper Spectre':25},d:'F36D27O15T12G10',b:'E2M0S0T-4G-6O-23F-86',k:{
  EK:[['energia'],'Fogo, gelo e terra voltam em algum mob daqui. Energia não.','c'],
  RP:[['sagrado','energia'],DV+', com Thunderstorm Arrow.','c',['Thunderstorm Arrow']],
  MS:[['energia','morte'],GAZ,'c'],
  ED:[['terra','gelo'],'Terra volta no Ripper e gelo volta no Burster. Troque conforme o mob.','c'],
  EM:[['energia','terra'],'O guia usa terra, que volta no Ripper. Energia não volta em nenhum e bate mais aqui.','m']}},
 {n:'Andar -8',p:1,lp:250,u:'buried-cathedral-8',m:{'Burster Spectre':24,'Gazer Spectre':21,'Arachnophobica':14,'Ripper Spectre':6},d:'F35D24G12O10M7E7T5',b:'S9T-2E-10M-11O-13G-16F-71',k:{
  EK:[['terra','energia'],'Terra bate mais e só volta no Ripper, que é pouco aqui. Energia não volta.','c'],
  RP:[['sagrado'],DV+'. O guia usa Firestorm Arrow, que volta no Gazer. Thunderstorm não volta.','m',['Thunderstorm Arrow']],
  MS:[['energia','morte'],GAZ,'c'],
  ED:[['terra'],'Forked Thorns. O guia completa com GFB, que volta no Gazer.','g'],
  EM:[['terra','energia'],'O guia usa terra, que só volta no Ripper, e ele é pouco aqui. Energia não volta.','m']},
  md:[{n:'Na frente, bloqueando',s:'2 hunts de Knight',v:{fisico:35,gelo:16,morte:13,fogo:13,dreno:10,energia:7,terra:6}},{n:'Atrás, à distância',s:'1 hunt de Druid',v:{gelo:38,dreno:21,fogo:13,energia:11,morte:7,terra:5,fisico:5}}]}]},
{re:/norcf/i,t:'Norcferatu',c:'Yalahar',p:'Norcferatu Heartless',lv:500,fl:[
 {n:'West',x:/west/i,lv:600,lp:400,u:'norcferatu-dungeons',m:{'Norcferatu Heartless':43,'Norcferatu Nightweaver':40,'Orclops Bloodbreaker':40,'Gloom Maw':37,'Varg':37,'Dworc Shadowstalker':32},d:'F46M31D12E6T4',dw:'n',av:DWO,b:'O4G4T4S0E-2F-4M-29',k:NEE},
 {n:'East',x:/east/i,lv:600,lp:400,u:'norcferatu-dungeons-east',m:{'Dworc Shadowstalker':72,'Gloom Maw':50,'Orclops Bloodbreaker':47,'Norcferatu Heartless':15,'Norcferatu Nightweaver':12,'Varg':7},d:'F44D23M22T9E2',dw:'n',av:DWO+' Ele é o que mais nasce deste lado.',b:'O5G4E3T2S1F-4M-32',k:NEE},
 {n:'Castelo',x:/fort|castel/i,lv:500,u:'norcferatu-fortress',m:{'Norcferatu Heartless':62,'Norcferatu Nightweaver':54,'Varg':40,'Gloom Maw':20,'Orclops Bloodbreaker':17,'Dworc Shadowstalker':12},d:'F48M33D12E5T2',b:'T5G4O3S0F-5E-5M-28',k:{...NEE,EK:[['terra','gelo'],'Fogo fica logo atrás.','g']},md:[{n:'',s:'4 hunts no castelo',v:{fisico:46,morte:33,terra:16,dreno:5}}]}]},
{re:/falcon/i,t:'Falcon Bastion',c:'Edron',p:'Falcon Knight',lv:400,lp:300,fl:[
 {n:'',u:'falcon-bastion',m:{'Falcon Knight':26,'Falcon Paladin':22},d:'F41E22T21S15',b:'S10O0G0E0T0F-21M-50',k:{
  EK:[['fogo','gelo','terra','energia'],'Qualquer arma elemental serve. Só físico perde, principalmente no Falcon Knight.','c'],
  RP:[['sagrado'],DV+', com Diamond Arrow.','g',['Diamond Arrow']],
  MS:[['fogo','energia'],'Os dois batem igual. Morte bate metade.','g'],
  ED:[['terra','gelo'],'Forked Thorns e Forked Glacier batem igual.','g'],
  EM:[['energia','terra'],'Os dois batem igual.','g']},md:[{n:'',s:'3 hunts',v:{fisico:62,energia:24,terra:9,sagrado:5}}]}]},
{re:/((alminha|flims).*(port|hope))|netherworld/i,t:'Alminha de Port Hope',c:'Port Hope',p:'Flimsy Lost Soul',lv:400,fl:[
 {n:'',u:'netherworld',m:{'Flimsy Lost Soul':60,'Mean Lost Soul':53,'Freakish Lost Soul':18},d:'M28D26F25E22',dw:'n',b:'S27O0G0E-26T-27F-53M-100',k:ALM}]},
{re:/((alminha|flims).*ven)|brain ground/i,t:'Alminha de Venore',c:'Venore',p:'Mean Lost Soul',lv:300,fl:[
 {n:'Andar -1',lv:300,lp:250,u:'brain-grounds-1',m:{'Flimsy Lost Soul':26,'Grim Reaper':4},d:'M31F26E22D21',b:'S19O1G-9E-16T-23F-47M-97',k:ALG},
 {n:'Andar -2',lv:500,lp:250,u:'brain-grounds-2',m:{'Flimsy Lost Soul':18,'Mean Lost Soul':15,'Grim Reaper':2},d:'M29F26D24E20',dw:'n',b:'S24O1G-4T-21E-23F-51M-99',k:{...ALG,EK:[ALG.EK[0],ALG.EK[1],'t']}},
 {n:'Andar -3',lv:800,u:'brain-grounds-3',m:{'Mean Lost Soul':20,'Freakish Lost Soul':16,'Flimsy Lost Soul':1},d:'D29M26F24E21',dw:'n',b:'S34O0G0E-32T-42F-57M-100',k:{...ALM,EK:[['fogo','gelo'],'Arma ou imbuement de fogo ou de gelo. Os dois batem igual.','t'],MS:[['fogo'],ALM.MS[1],'t'],EM:[['energia'],'O Freakish quase não toma terra.','c']}}]}];
for(const h of HUNTS)for(const f of h.fl)Object.assign(f,{ts:nu(f.d),b:nu(f.b),df:f.md||[{n:'',v:nu(f.d)}]});

// cidade do Rashid por dia da semana (domingo = 0), muda no server save
const RASHID=['Carlin','Svargrond','Liberty Bay','Port Hope','Ankrahmun','Darashia','Edron'];

// ---------- mais hunts para escolher: elemento de cada classe pelo guia do TibiaPal; mobs, dano e o que bate pelo TibiaStats (24/12/2026)
// '' = o TibiaPal não fala da classe ali, e o site usa a conta do TibiaStats
const RPG={E:[['fisico'],'Diamond Arrow e Ethereal Barrage.',['Diamond Arrow']],D:[['sagrado','fisico'],'Divine Barrage, com Diamond Arrow.',['Diamond Arrow']],G:[['sagrado','gelo'],'Divine Barrage, com Froststorm Arrow.',['Froststorm Arrow']],O:[['sagrado','fogo'],'Divine Barrage, com Firestorm Arrow.',['Firestorm Arrow']]};
const EDG={TG:[['terra','gelo'],'Forked Thorns e Forked Glacier.'],TF:[['terra','fogo'],'Forked Thorns e Great Fireball.',['Great Fireball Rune']],TS:[['terra'],'Forked Thorns e Stone Shower.',['Stone Shower Rune']],GA:[['gelo'],'Forked Glacier e Avalanche.',['Avalanche Rune']],GE:[['gelo','energia'],'Forked Glacier e Thunderstorm.',['Thunderstorm Rune']],GF:[['gelo','fogo'],'Forked Glacier e Great Fireball.',['Great Fireball Rune']],WG:[['gelo'],'Strong Ice Wave e Forked Glacier.']};
// nome, como reconhecer, level solo, level em PT, Knight, Paladin, Sorcerer, Druid, Monk, e: c = cidade ou região no quadro da Blackout (sem ela lá, a mais perto no mapa), mb = mobs (o primeiro é a capa), u = página no TibiaStats,
// d = de onde vem o dano, b = quanto cada elemento bate, f = andares [nome, página, dano, bate, mobs], tp = dica própria da classe, av = aviso do dano, nd = o que se sabe do dano quando não há número, mu = de onde vêm os mobs quando não é o TibiaStats
// bk = 'b' veio das hunts da Blackout: [número do respawn, quantas hunts]; bw = 'b' é a conta das resistências na TibiaWiki BR; dw = como nos andares de cima
const CAT=[
['Cobra Bastion','cobra',400,300,'GOEM','E','M','GA','E',{c:'Ankrahmun',mb:'Cobra Assassin|Cobra Scout|Cobra Vizier',u:'cobra-bastion',d:'F48T46M5',b:'S2O0G0M0E-1F-9T-99'}],
['Azzilon Castle','azzi.*cast',450,400,'GE','E','E','TG','E',{c:'Edron',mb:'Gorger Inferniarch|Broodrider Inferniarch|Sineater Inferniarch',u:'azzilon-castle',d:'M44F31O25',b:'G10E7S5F2T-3M-12O-47'}],
['Girtablilu (Ruins of Nuur)','girtab|nuur',500,0,'E','E','E','TG','E',{c:'Issavi',mb:'Girtablilu Warrior|Venerable Girtablilu',u:'ruins-of-nuur',d:'T57M28F15',av:'Na TibiaWiki BR, o golpe mais forte do Girtablilu Warrior é o de morte: a terra pode estar alta demais.',b:'S14E13F0O0G0M-9T-14'}],
['Issavi Surface (Goannas)','issavi.*surf|goanna',500,400,'G','E','E','TG','E',{c:'Issavi',mb:'Adult Goanna|Young Goanna|Feral Sphinx|Manticore|Lamassu|Sphinx',u:'issavi-surface-linked',d:'T42F24O19S10E5',b:'G8E7M5F0S-6O-8T-12'}],
['Bashmu','bashmu',500,0,'G','E','M','TG','E',{c:'Issavi',mb:'Bashmu|Juvenile Bashmu',u:'bashmu',d:'E36T36F28',b:'S14G7M4O0F-3E-5T-14'}],
['Issavi Sphinx e Crypt Warden','sphinx|crypt warden',400,0,'M','E','M','TG','E',{c:'Issavi',mb:'Sphinx|Burning Gladiator|Crypt Warden|Black Sphinx Acolyte',u:'kilmaresh-catacombs',d:'F25O24T19S14E11M7',b:'G10S-4F-5E-5T-7M-9O-11'}],
['Issavi Sewers','issavi.*sewer',500,0,'G','G','','TG','T',{c:'Issavi',mb:'Burning Gladiator|Black Sphinx Acolyte|Priestess of the Wild Sun',u:'issavi-sewers',d:'O31F29T17M16E8',b:'S14G11T-5F-11E-11O-16M-46'}],
['Issavi Ogres','ogre',500,0,'','D','E','WG','',{c:'Issavi',mb:'Ogre Ruffian|Ogre Rowdy|Ogre Sage|Clomp',b:'G20E7S1O-11M-11F-21T-40',bk:[189,5],nd:'A TibiaWiki BR só lista ataque físico nestes mobs, sem dizer quanto.'}],
['Nagas de Marapur','naga',300,0,'TE','E','E','TG','T',{c:'Marapur',mb:'Naga Warrior|Makara|Naga Archer',u:'temple-of-the-moon-goddess',d:'F42D23G22M13',b:'S13T10E9F-4M-5O-11G-17',tp:{EM:'Arma ou imbuement de terra. Com Soulkamas, o guia troca para energia.'}}],
['Tartarugas de Marapur','turtle|tartaruga',275,0,'TEM','E','M','TS','T',{c:'Marapur',mb:'Two-Headed Turtle|Foam Stalker',u:'great-pearl-fan-reef',d:'F38D25E22G15',b:'T15M7E1F0S0G-42O-58'}],
['Nimmersatt\'s Breeding Ground','nimmers',500,0,'T','E','E','TG','T',{c:'Farmine',mb:'Dragolisk|Wardragon|Mega Dragon',u:'nimmersatts-breeding-ground',d:'F33O32M30G5',b:'T10S10E4G1M-5F-6O-35'}],
['Winter Court','winter',275,200,'O','E','O','TF','T',{c:'Feyrist',mb:'Crazed Winter Vanguard|Crazed Winter Rearguard|Soul-Broken Harbinger|Arachnophobica',u:'court-of-winter',d:'G63F22M8E8',b:'O20S10T9F0E-2M-26G-36'}],
['Summer Court','summer',300,250,'G','E','M','TG','T',{c:'Feyrist',mb:'Crazed Summer Vanguard|Crazed Summer Rearguard|Insane Siren|Arachnophobica',u:'court-of-summer',d:'O59F25M8E8',b:'G19F5T0S-6E-12M-12O-36'}],
['Otherworld','otherworld',300,0,'T','E','O','TS','T',{mb:'Reality Reaver|Dread Intruder|Breach Brood|Sparkion',u:'otherworld',d:'E44F31D19M6',b:'T8S3F0O-11M-21G-30E-86'}],
['Deathlings','deathling',400,250,'TE','E','E','TS','ET',{c:'Gray Island',mb:'Deathling Scout|Deathling Spellsinger',u:'deathlings-gray-island',d:'F39S32T29',b:'E10T10F0S0M-10O-100G-100'}],
['Carnisylvans','carnisy',400,0,'O','E','O','TG','',{c:'Issavi',mb:'Hulking Carnisylvan|Dark Carnisylvan|Poisonous Carnisylvan',u:'forest-of-life',d:'F55T45',b:'O18G8F0S0E-5M-12T-18'}],
['Weretigers','weretiger',250,0,'TO','E','O','TS','T',{c:'Oskayaat',mb:'Weretiger|White Weretiger|Cunning Werepanther',u:'weretigers-2',d:'F64E36',b:'T20O18F3M3S-15G-30E-35'}],
['Werecrocodiles','werecroc',300,0,'G','D','E','TG','E',{c:'Oskayaat',mb:'Werecrocodile|Feral Werecrocodile|Werepanther',u:'werecrocodiles-1',d:'F49M26O18D6',b:'S20G18E7F-12T-12O-27M-35'}],
['Werelions','werelion',200,0,'G','E','E','WG','E',{c:'Darashia',mb:'Werelion|Werelioness|White Lion',u:'werelions-2',d:'S36O33F31',b:'G24S2F0E0O-29T-43M-46'}],
['Iksupan Last Stand','iks.*last',275,0,'E','E','E','TG','E',{c:'Port Hope',mb:'Mitmah Seer|Mitmah Scout|Iks Yapunac',u:'iksupan-last-stand',d:'F40M36E24',b:'E12T3S-2M-3G-5F-7O-12'}],
['Iksupan Occupied Sanctuary','iks.*(occup|sanct)',300,0,'E','E','E','TG','E',{c:'Port Hope',mb:'Mitmah Seer|Mitmah Scout|Iks Yapunac',u:'iksupan-occupied-sanctuary',d:'F40M36E24',b:'E12T3S-2M-3G-5F-7O-12'}],
['Upper Roshamuul','upper.*rosh',400,0,'','E','E','GE','EF',{c:'Roshamuul',mb:'Retching Horror|Silencer|Terrorsleep|Feversleep|Frazzlemaw|Choking Fear',u:'upper-roshamuul',d:'F55D13O13A9M5T5',b:'S10E-2F-9G-10M-41O-45T-89',tp:{EM:'Energia do 400 ao 600 e físico daí em diante.'}}],
['Roshamuul West','rosh.*west',250,250,'FG','E','','','F',{c:'Roshamuul',mb:'Frazzlemaw|Guzzlemaw|Silencer|Sight of Surrender',d:'F63D37',dw:'k',b:'S12F-5G-9E-15O-17M-30T-49',bk:[296,178]}],
['Roshamuul Prison','prison',450,200,'FE','','','','F',{c:'Roshamuul',f:[['Andar -1','prison-1','F50E23D21T4M2','S8F-10G-14E-14M-26T-57O-88','Demon Outcast|Dark Torturer|Plaguesmith|Energy Elemental|Blightwalker|Nightmare'],['Andar -2','prison-2','F53D24E21T2','S8E-1G-3F-9M-21T-61O-88','Demon Outcast|Dark Torturer|Plaguesmith|Juggernaut']]}],
['Roshamuul Mines','rosh.*mine|terrorsleep',300,0,'E','E','E','','E',{c:'Roshamuul',mb:'Feversleep|Terrorsleep',u:'roshamuul-mines',d:'F40A30D10M10T10',av:'A TibiaWiki BR só lista golpes de físico e morte nestes mobs: o afogamento pode estar alto demais.',b:'S10E5G-5F-15O-35M-55T-100'}],
['Oramond Catacombs','oramond.*cata',250,200,'F','E','','GF','F',{c:'Oramond',mb:'Demon|Dark Torturer|Grim Reaper|Destroyer|Hellhound|Juggernaut',u:'oramond-catacombs',d:'F67D10M9O7E4T3',b:'S8G-4F-17M-22E-30T-40O-62'}],
['Oramond Mountain Hideout','hideout',400,0,'E','D','E','','E',{c:'Oramond',mb:'Undead Dragon|Fury|Dark Torturer|Betrayed Wraith|Lost Soul',d:'F57M25D9T6O4',dw:'k',b:'S11F1E-5G-23M-66T-75O-100',bk:[427,34]}],
['Oramond Fury','fury',250,0,'E','E','E','WG','E',{c:'Oramond',mb:'Fury|Worm Priestess|Undead Dragon|Mooh\'Tah Warrior|Execowtioner|Spectre|Moohtant|Nightmare|Dark Torturer|Lost Soul|Betrayed Wraith',u:'oramond-fury-dungeon',d:'F46M17D12T11E7A3O3',b:'S3E-4F-8G-10M-39O-42T-52'}],
['Floating Savants (MoTA)','savant|mota',400,0,'G','E','','TG','E',{c:'Thais',mb:'Floating Savant|Fury|Demon|Hellhound',u:'the-extension-site',d:'M27F22O22E19D9T1',b:'G5F1E-1T-3S-9M-25O-100'}],
['Warzone 1','(warzone|wz) ?1',400,0,'O','E','O','GF','F',{c:'Kazordoon',mb:'Armadile|Stone Devourer|Humongous Fungus|Hideous Fungus',u:'warzone-1',d:'F79T10D10',b:'O-2F-7G-21E-21S-21M-39T-100'}],
['Warzone 2','(warzone|wz) ?2',500,0,'G','D','E','GA','FE',{c:'Kazordoon',mb:'Magma Crawler|Weeper|Lava Golem|Lost Berserker',u:'warzone-2',d:'O56F23M15D6',b:'G0S0E-10F-11M-26O-82T-100'}],
['Warzone 3','(warzone|wz) ?3',400,0,'E','D','E','GE','E',{c:'Kazordoon',mb:'Lost Berserker|Ironblight|Orewalker|Cliff Strider',u:'warzone-3',d:'F46T36G11D7',b:'S0E-2G-14F-17M-28O-38T-100'}],
['Warzone 4','(warzone|wz) ?4',230,0,'O','E','O','GF','F',{c:'Kazordoon',mb:'Drillworm|Elder Wyrm|Lava Lurker|Chasm Spawn',u:'warzone-4',d:'F40T23O15D11E7M4',b:'F0G-4M-4S-4E-29T-44O-49'}],
['Warzone 5','(warzone|wz) ?5',230,0,'OGT','E','O','TG','T',{c:'Kazordoon',mb:'Tunnel Tyrant|High Voltage Elemental|Cave Devourer',u:'warzone-5',d:'F58E22T9M6O5',b:'O7T5M-2S-2F-12G-23E-40'}],
['Warzone 6','(warzone|wz) ?6',230,0,'G','E','O','TG','E',{c:'Kazordoon',mb:'Diremaw|Deepworm|Spit Nettle',u:'warzone-6',d:'T64F36',b:'O10F0G0M0S0E-33T-47'}],
['Warzone 7','(warzone|wz) ?7',500,0,'O','E','O','TG','EF',{c:'Kazordoon',mb:'Blemished Spawn|Eyeless Devourer|Afflicted Strider',u:'antrum-of-the-fallen',d:'T51F27E15M7',b:'O9F3G0S0E-2M-7T-10',tp:{EM:'Energia do 500 ao 600 e físico daí em diante.'}}],
['Warzone 8','(warzone|wz) ?8',500,0,'G','E','E','TG','T',{c:'Kazordoon',mb:'Lavaworm|Streaked Devourer|Lavafungus',u:'grotto-of-the-lost',d:'O38M35F26',b:'G15F0E0T0S0M-5O-12'}],
['Warzone 9','(warzone|wz) ?9',600,0,'','E','M','TG','T',{c:'Kazordoon',mb:'Cave Chimera|Tremendous Tyrant|Varnished Diremaw',u:'dwelling-of-the-forgotten',d:'G39S35F26',b:'T12M4F2O0S0G-10E-18'}],
['Azzilon Walls','azzi.*wall',400,0,'GE','E','','','E',{c:'Edron',mb:'Gorger Inferniarch|Broodrider Inferniarch|Sineater Inferniarch',u:'azzilon-castle',d:'M44F31O25',b:'G10E7S5F2T-3M-12O-47',av:'É a conta do castelo, que tem os mesmos três mobs.',mu:'https://tibiaroute.com/hunting-places/Azzilon-Walls'}],
['Azzilon Catacombs','azzi.*cata',600,600,'','E','M','TG','T',{c:'Edron',mb:'Hellhunter Inferniarch|Spellreaper Inferniarch|Brinebrute Inferniarch',u:'azzilon-catacombs',d:'F40M33E27',b:'T13M13O3S0G-8F-13E-43'}],
['Onyx Massif','onyx',700,0,'MEG','E','EM','TG','E',{c:'Bounac',mb:'Omega Bulwark|Omega Bastion|Omega Battler',u:'onyx-massif',d:'F36O35T20M9',dw:'i',b:'M9S9E7G6F-4T-6O-11'}],
['Darkfire Gorge','darkfire',700,700,'MEG','E','M','TG','E',{c:'Bounac',mb:'Omega Battler|Omega Bulwark|Omega Bastion|Omega Cinderflayer|Omega Moonbreaker',u:'darkfire-gorge',d:'F40O30T24M5',dw:'i',b:'M9S9E7G6F-5T-6O-11'}],
['Bloodfire Gorge','bloodfire',800,500,'F','E','O','TG','F',{c:'Isle of Ada',mb:'Raubritter Skirmisher|Raubritter Marksman|Raubritter Chastener',u:'bloodfire-gorge',d:'E37F24O24S15',b:'F16O11T10M0E-12S-15G-20'}],
['Bulltaur Lair','bulltaur',600,0,'T','E','M','TG','T',{c:'Venore',mb:'Bulltaur Brute|Bulltaur Forgepriest|Bulltaur Alchemist',u:'bulltaur-lair',d:'F34E25M16S13G13',b:'T13M5S5E2G-5O-8F-27'}],
['Ingol -3','ingol.*3',800,400,'','E','O','GA','F',{c:'Ingol',mb:'Boar Man|Liodile|Carnivostrich|Crape Man|Harpy|Rhindeer',u:'deeper-ingol',d:'F33E28M21D16T1',b:'S13G3F1O0M-3T-11E-18'}],
['Ingol','ingol(?!.*[345])',600,400,'','E','M','TG','F',{c:'Ingol',mb:'Crape Man|Rhindeer|Harpy|Carnivostrich',u:'ingol-surface',d:'F44E36T20',b:'M7O5G5S2F-4T-12E-13',av:'É a conta da superfície.'}],
['True Asuras','true asura',800,400,'E','E','E','TG','FET',{c:'Port Hope',mb:'True Midnight Asura|True Dawnfire Asura|True Frost Flower Asura|Hellspawn|Hellhound',u:'asura-vaults',d:'F35O25M22G11D6T1',b:'E5F0T-15S-20G-21O-36M-36'}],
['Asura Citadel','citadel',500,0,'T','E','E','TG','T',{c:'Marapur',mb:'True Midnight Asura|True Frost Flower Asura|Winged Jaracal|Silverfrost Sentinel|Iceplume Strider',u:'asura-citadel',d:'F41G26M24D9',b:'T8F2E1O-1S-18M-23G-25'}],
['Asura Mirror','asura.*mirr',250,250,'EG','E','E','GE','E',{c:'Port Hope',mb:'Midnight Asura|Dawnfire Asura|Frost Flower Asura',u:'asura-mirror',d:'F49M25O12G8D6',b:'E7T7F4G-18S-18O-33M-64'}],
['Asura Palace','asura.*pal',200,130,'','E','E','GE','FE',{c:'Port Hope',mb:'Dawnfire Asura|Hellspawn|Midnight Asura|Frost Flower Asura',u:'asura-palace',d:'F38O36M18D8G1',b:'G3E2F1S-15T-22M-36O-53'}],
['Candia','candia|nibble',200,0,'E','E','E','TG','E',{c:'Feyrist',mb:'Nibblemaw|Candy Horror|Honey Elemental|Fruit Drop|Sugar Cube Worker',u:'chocolate-mines',d:'M34T34F31',b:'E10S9G0O-5F-10T-11M-38'}],
['Deep Desert','deep desert',500,0,'','E','E','TG','T',{c:'Darashia',mb:'Undead Elite Gladiator|Skeleton Elite Warrior|Sandcrawler',u:'deep-desert',d:'F77M12D11',b:'S5T2F0G0E-5O-22M-32'}],
['Usurpers','usurper',500,0,'','E','M','TG','',{c:'Bounac',mb:'Usurper Knight|Usurper Warlock|Usurper Archer',u:'bounac',d:'G40M31F29D1',b:'M13E0T0O-8F-12S-18G-22'}],
['Crypt Warriors','crypt warrior',300,0,'','D','OE','TG','E',{c:'Edron',mb:'Crypt Warrior',u:'bounacean-lion',d:'F41M31D28',dw:'n',b:'S25O5E5F0G0T-5M-100'}],
['Podzilla (Quaras)','podzilla|quara',800,0,'','E','E','TS','T',{c:'Podzilla Bottom',mb:'Quara Looter|Quara Plunderer|Quara Raider',u:'quara-grotto',d:'D33G24F22M20',b:'E13T10F2M-7S-12O-20G-100'}],
['Forsaken Crypt','forsaken',1000,0,'','E','M','TG','',{c:'Ab\'Dendriel',mb:'Roaming Dread|Cyclursus|Crypt Mage',u:'forsaken-crypt',b:'M13O4G4E4T4S1F0',nd:'A TibiaWiki BR só lista morte e energia, do Crypt Mage, sem dizer quanto.'}],
['Feru Plague Seal','plague',500,500,'E','','','','E',{c:'Darashia',mb:'Grimeleech|Plaguesmith|Hellflayer|Defiler',u:'grounds-of-plague',d:'F36D33T13M12O6',b:'E4S4F0G-9O-26M-32T-61'}],
['Feru Pumin Seal','pumin',500,500,'E','E','E','','E',{c:'Darashia',mb:'Grimeleech|Spectre|Hellflayer|Vexclaw|Hand of Cursed Fate',u:'grounds-of-despair',d:'D34F33A14M11O7E2',b:'E5S1G-1O-20F-38T-62M-68'}],
['Feru Infernatil Seal','infernatil',600,500,'G','','','','E',{c:'Darashia',mb:'Hellfire Fighter|Vexclaw|Hellhound|Hellflayer|Fury|Grimeleech',u:'grounds-of-fire',d:'O38F27D15M10E6T3',b:'G8S1E-8F-15T-18M-18O-83'}],
['Feru DT Seal','feru.*dt|dark torturer',600,500,'G','E','','','F',{c:'Darashia',mb:'Dark Torturer|Vexclaw|Hellflayer|Grimeleech',u:'grounds-of-damnation',d:'F62D13O12E11M2',b:'S9G6F-2E-17M-18T-61O-84'}],
['Feru Juggernauts','juggernaut',600,500,'','E','E','GE','E',{c:'Darashia',mb:'Juggernaut|Vexclaw|Hellflayer|Fury|Destroyer',u:'grounds-of-destruction',d:'F61O15E10D10M4',b:'S6E-1G-2M-13F-14T-27O-57'}],
['Feru Mazoran','mazoran',600,500,'','E','E','GA','F',{c:'Darashia',mb:'Hellfire Fighter|Vexclaw|Hellhound|Hellflayer|Fury|Grimeleech',u:'grounds-of-fire',d:'O38F27D15M10E6T3',b:'G8S1E-8F-15T-18M-18O-83'}],
['Feru Undead Dragons','undead dragon',600,500,'','E','E','GE','FE',{c:'Darashia',mb:'Undead Dragon|Blightwalker|Hellflayer|Vexclaw',u:'grounds-of-undeath',d:'F32M21D19T17O10E1',b:'S21F1E-6G-9O-75T-76M-76'}],
['Ferumbras Way','feru.*way',600,0,'G','E','','','F',{c:'Darashia',mb:'Grimeleech|Vexclaw|Demon|Hellflayer',u:'hell-hub',d:'D32F31O15E12M9',b:'S6G4F-7E-12M-34T-37O-62'}],
['Rattica -7','rattica',300,0,'TF','E','E','TG','FT',{c:'Thais',mb:'Greedcarrier Rat|Hoarder Rat|Giant Rat',d:'F47E36M18',dw:'i',b:'F10T10O0E0M-25S-25G-25',bw:1,mu:'https://tibia.gg/en/articles/winter-update-2026-guide'}],
['Greed Dimension','greed',300,300,'EGM','E','M','WG','E',{c:'Thais',mb:'Greater Greed|Greedweaver|Greed Elemental',d:'G42F34S23',dw:'i',b:'M12E12G12F0T-17O-17S-22',bw:1,mu:'https://tibia.gg/en/articles/winter-update-2026-guide'}],
['Lower Roshamuul','lower.*rosh',230,130,'FG','E','','','F',{c:'Roshamuul',mb:'Frazzlemaw|Silencer|Shock Head',u:'lower-roshamuul',d:'F58D35E6',b:'S9F-6G-10E-14M-23O-26T-48'}],
['Secret Library (Fogo)','library.*(fogo|fire)',1000,500,'','','','','T',{c:'Carlin',mb:'Burning Book|Guardian of Tales|Ink Blob',u:'fire-library',d:'O46F32M13T10',b:'G9E1F0S0T-12M-12O-88'}],
['Secret Library (Gelo)','library.*(gelo|ice)',1000,500,'','','','','T',{c:'Carlin',mb:'Icecold Book|Animated Feather|Squid Warden',u:'ice-library',d:'G66F34',b:'O13F0E0T0M0S0G-100'}],
['Secret Library (Energia)','library.*energ',1000,500,'','','','','T',{c:'Carlin',mb:'Energetic Book|Knowledge Elemental|Brain Squid',u:'energy-library',d:'E44S34F22',b:'M10T5F0O0G0S-86E-100'}],
['Secret Library (Terra)','library.*(terra|earth)',0,500,'','','','','',{c:'Carlin',mb:'Cursed Book|Ink Blob',d:'T67F33',dw:'i',b:'E9F0O0M0S0G0T-100',bw:1}],
['Carnivora\'s Rocks','carnivora',250,0,'OG','O','O','TG','E',{c:'Port Hope',mb:'Spiky Carnivor|Menacing Carnivor|Lumbering Carnivor',u:'carnivoras-rocks',d:'F61T39',dw:'n',b:'O20G8E0T0M0S0F-41'}],
['Claustrophobic Inferno','claustro',0,600,'','','','','',{c:'Yalahar',mb:'Brachiodemon|Infernal Demon|Infernal Phantom',u:'claustrophobic-inferno',d:'M40O38F22',b:'S28G22T2E0F-8O-45M-62'}],
['Rotten Wasteland','rotten.*waste',0,600,'','','','','',{c:'Yalahar',mb:'Mould Phantom|Rotten Golem|Branchy Crawler',u:'rotten-wasteland',d:'S45T36F19',b:'O11M11E7G0F-3S-27T-46'}],
['Ebb and Flow','ebb',0,600,'','','','','',{c:'Yalahar',mb:'Turbulent Elemental|Bony Sea Devil|Capricious Phantom',u:'ebb-and-flow',d:'T41G37F22',b:'O10E4S3F-1M-2G-31T-43'}],
['Furious Crater','furious|crater',0,600,'','','','','',{c:'Yalahar',mb:'Vibrant Phantom|Courage Leech|Cloak of Terror',u:'furious-crater',d:'E52S36F12',b:'M18T12F0O0G0S-26E-42'}],
['Mirrored Nightmare','mirrored',0,600,'','','','','',{c:'Yalahar',mb:'Many Faces|Distorted Phantom',u:'mirrored-nightmare',d:'G41F33S26',b:'M16O11E0F-5T-6G-16S-26'}],
['Gloom Pillars','gloom.*pillar',0,800,'','','','','',{c:'Rotten Blood',mb:'Darklight Construct|Darklight Emitter|Wandering Pillar|Converter',u:'gloom-pillars',d:'O35S31F25T9',b:'M18F16E8G2T-6S-37O-47'}],
['Darklight Core','darklight',0,800,'','','','','',{c:'Rotten Blood',mb:'Walking Pillar|Darklight Striker|Darklight Matter|Darklight Source',u:'darklight-core',d:'E48F43G9',b:'O15T13F5M-3S-3G-34E-48'}],
['Jaded Roots','jaded',0,800,'','','','','',{c:'Rotten Blood',mb:'Mycobiontic Beetle|Oozing Corpus|Bloated Man-Maggot|Sopping Corpus',u:'jaded-roots',d:'T52F32O16',b:'G17E14S6M-2O-27F-33T-49'}],
['Putrefactory','putref',0,800,'','','','','',{c:'Rotten Blood',mb:'Sopping Carcass|Oozing Carcass|Meandering Mushroom|Rotten Man-Maggot',u:'putrefactory',d:'G32M31F28E8',b:'S20T18O8F0E-31G-42M-49'}],
['Gnomprona','gnomprona',0,600,'','','','','',{f:[['Crystal Enigma','crystal-enigma','F36E33T31','G5M4T-2E-3O-4F-5S-44','Noxious Ripptor|Mantosaurus|Mercurial Menace|Headpecker|Shrieking Cry-Stal'],['Monster Graveyard','monster-graveyard','F32M28O20T20','S11F7G6E6T-9O-14M-17','Sulphur Spouter|Undertaker|Sulphider|Stalking Stalk|Nighthunter'],['Sparkling Pools','sparkling-pools','F88E12','T9M3S3G0F-12O-15E-25','Gore Horn|Hulking Prehemoth|Gorerilla|Emerald Tortoise']]}]
].map(([t,re,lv,lp,ek,rp,ms,ed,em,x={}])=>{const e=s=>[...s].map(c=>LE[c]),nm=a=>a.map(k=>ELEM[k][0].toLowerCase()).join(', ').replace(/, (?=[^,]*$)/,' ou '),k={},w=(s,f)=>{const a=e(s);return [a,f(nm(a)),'g']},l=s=>s?s.split('|'):[];
 if(ek)k.EK=w(ek,n=>`Arma ou imbuement de ${n}.`);if(rp)k.RP=[RPG[rp][0],RPG[rp][1],'g',RPG[rp][2]];if(ms)k.MS=w(ms,n=>`Magias de ${n}.`);if(ed)k.ED=[EDG[ed][0],EDG[ed][1],'g',EDG[ed][2]||[]];if(em)k.EM=w(em,n=>`Arma ou imbuement de ${n}.`);
 for(const v in x.tp||{})k[v][1]=x.tp[v];
 const fl=(x.f||[['',x.u,x.d,x.b,x.mb]]).map(([n,u='',d,b,mb])=>({n,u,m:{},k,mb:l(mb),ts:nu(d),b:nu(b),av:x.av||'',dw:x.dw||'',bk:x.bk||null,bw:x.bw||0,nd:x.nd||'',...(d?{df:[{n:'',v:nu(d)}]}:{})})),mb=[...new Set(fl.flatMap(f=>f.mb))];
 return{re:new RegExp(re,'i'),t,lv,lp,c:x.c||'',p:mb[0]||'',mb,mu:x.mu||'',cat:1,fl}});

// na biblioteca oficial, o arquivo de alguns mobs não tem o nome do mob (lista do TibiaData, 24/12/2026)
const RACA={'Branchy Crawler':'ghostlycrawler','Burning Book':'burningcursedbook','Dark Carnisylvan':'carnisylvandark','Hulking Carnisylvan':'carnisylvanhulking','Poisonous Carnisylvan':'carnisylvanpoisonous','Dawnfire Asura':'asura','Midnight Asura':'asuranight','True Dawnfire Asura':'truedawnfire','True Midnight Asura':'truemidnight','True Frost Flower Asura':'truefrostflower','Lava Lurker':'lavablob','Liodile':'liodileman','Skeleton Elite Warrior':'skeletonelite','Venerable Girtablilu':'girtablilu','Flimsy Lost Soul':'lostsoulweak','Mean Lost Soul':'lostsoulmedium','Freakish Lost Soul':'lostsoulhard','Gloom Maw':'batface','Dworc Shadowstalker':'norcferatudworc','Betrayed Wraith':'wraith','Worm Priestess':'wormpriest',
// estes só aparecem quando matam alguém da PT
'Massive Earth Elemental':'earthelementalmassive','Massive Energy Elemental':'energyelementalmassive','Massive Fire Elemental':'hellfireelemental','Massive Water Elemental':'waterelementalmassive','Rage Squid':'ragingbrainsquid','Broken Shaper':'degeneratedshaper','True Feverbloom Asura':'feverbloomasura','Ravenous Lava Lurker':'aggressivelavalurker','Enraged Crystal Golem':'crystalgolem','Lost Basher':'lostdwarfbasher','Lost Husher':'lostdwarfhusher','Orclops Bloodbreaker':'norcferatuorclops','Orclops Doomhauler':'orclops','Corym Charlatan':'charlatan','Corym Skirmisher':'skirmisher','Corym Vanguard':'vanguard','Exotic Bat':'caribbeanbat','Exotic Cave Spider':'caribbeancavespider','Vicious Manbat':'viscountmanbat',"Druid's Apparition":'apparitionofadruid','Seacrest Serpent':'seacrest','Deepsea Blood Crab':'bloodcrabunderwater','Misguided Bully':'misguidedmelee','Misguided Thief':'misguidedranged','Diamond Servant Replica':'replicadiamondservant','Golden Servant Replica':'replicagoldenservant','Iron Servant Replica':'replicaironservant','Pirate Cook':'cook','Pirate Gunner':'gunner','Pirate Navigator':'navigator','Pirate Quartermaster':'quartermaster','Acolyte of the Cult':'cultacolyte','Adept of the Cult':'cultadept','Enlightened of the Cult':'cultpriest','Novice of the Cult':'cultnovice','Monk of the Order':'lionmonk','Azure Frog':'frogazure','Butterfly':'butterflypurple'};

// nomes que aparecem ao marcar uma hunt, além dos que têm guia
const NOMES=['Buried Cathedral','Norcferatu West','Norcferatu East','Norcferatu Fortress','Falcon Bastion','Alminha de Port Hope','Alminha de Venore',...CAT.map(h=>h.t)];

// ---------- itens para levar. Proteções, level e duração conferidos na TibiaWiki BR em 24/12/2026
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
6299 Death Ring|anel~|0||M5|−10 shielding|7,5 min|#6d7078 #a7a9c9
0 Warding Ring of the Gullet|anel~|300||*5||1 h|#a03a4a #ffb0b8
3051 Energy Ring|anel~|0|KPM|||10 min|#d9c25a #b088ff|Escudo de mana
3052 Life Ring|anel~|0||||20 min|#d6b25e #ff6f7d|Regenera vida e mana
3098 Ring of Healing|anel~|0||||7,5 min|#d3dcea #7de0a0|Regenera mais rápido
3048 Might Ring|anel!|0||*20||20 cargas|#e0b65a #ffe28a
39177 Charged Spiritthorn Ring|anel|400|K|F8 O4 T4 E4 G4|+3 skill|3 h|#c94f4f #ffb0a0
39180 Charged Alicorn Ring|anel|400|P|O4 T4 E4 G4 S4 M4|+3 distance, +1 magic level, +1 em sagrado|3 h|#f3e2b0 #ffe08a
39183 Charged Arcanomancer Sigil|anel|400|S|O4 T4 E4 G4|+2 magic level, +1 em fogo e energia|3 h|#8a63d6 #ff9a5c
39186 Charged Arboreal Ring|anel|400|D|O4 T4 E4 G4|+2 magic level, +2 em cura|3 h|#8c6a3f #8fe07a
50147 Charged Ethereal Ring|anel|400|M|F4 O4 T4 E4 G4|+3 fist, +2 magic level, +2% life leech|3 h|#9fd0e8 #e6fbff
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
