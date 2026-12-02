COURSE.registerChapter({
  id: "m01-c02",
  objectifs: [
    "Interpréter la fiche technique d'un processeur : cœurs, threads, fréquences, caches, architecture x86-64 ou ARM et enveloppe de puissance",
    "Calculer la bande passante théorique d'une configuration mémoire à partir de son débit en MT/s et de son nombre de canaux",
    "Distinguer la mémoire ECC véritable de la correction interne de la DDR5 et choisir la mémoire adaptée à un poste ou à un serveur",
    "Comparer disque dur, SSD SATA et SSD NVMe selon le débit, la latence, les IOPS et l'usage",
    "Évaluer l'endurance d'un SSD à partir de son TBW ou de son DWPD et lire les principaux indicateurs SMART",
    "Vérifier que la commande TRIM est active sous Windows et sous Linux"
  ],
  prerequis: [
    "Chapitre m01-c01 : composants d'un ordinateur, carte mère, socket, formats DIMM/SO-DIMM et M.2",
    "Savoir relever la configuration d'un poste avec msinfo32, Get-CimInstance ou lscpu (vu en m01-c01)",
    "Notions d'unités : bit, octet, kilo, méga, giga"
  ],
  cours: `
<h2>Introduction : choisir, dimensionner, expliquer</h2>
<p>Le chapitre m01-c01 vous a présenté le processeur, la mémoire vive et le stockage comme les trois composants qui déterminent l'essentiel des performances d'un poste. Ce chapitre entre dans leur fonctionnement, parce que le technicien est constamment sollicité sur ces trois sujets : « quel modèle commander pour la comptabilité ? », « pourquoi ce portable neuf est-il plus lent que l'ancien ? », « ce SSD peut-il tenir cinq ans dans l'enregistreur de vidéosurveillance ? ». Pour répondre, il faut savoir lire une fiche technique, repérer le chiffre qui compte et ignorer les arguments commerciaux.</p>
<p>Les exemples s'appuient sur le parc de Transports Durand : quarante postes Windows 11 au siège de Lyon (<code>PC-SIE-001</code> à <code>PC-SIE-040</code>), dix à l'agence de Grenoble, et quelques serveurs dont le serveur de fichiers <code>SRV-FIC01</code> et l'hyperviseur <code>SRV-HV01</code>. Les serveurs et le RAID sont détaillés au chapitre m01-c05 ; le diagnostic des pannes, y compris des disques, au chapitre m01-c04.</p>

<h2>1. Le processeur en détail</h2>
<h3>Cœurs et threads</h3>
<p>Un <strong>cœur</strong> (<em>core</em>) est une unité d'exécution complète, capable de dérouler un programme indépendamment des autres. Un processeur à 8 cœurs exécute réellement 8 flux d'instructions en même temps. Un <strong>thread</strong> (fil d'exécution) matériel est ce que le système d'exploitation voit comme un « processeur logique » : c'est à lui qu'il confie du travail.</p>
<p>Le <strong>multithreading simultané</strong> (SMT, appelé Hyper-Threading chez Intel) permet à un cœur de présenter deux threads au système. Le cœur ne double pas sa puissance : il exploite simplement les unités de calcul laissées inoccupées pendant qu'un thread attend une donnée en mémoire. Le gain se situe généralement entre 10 et 30 % selon les applications. La règle « threads = 2 × cœurs » a longtemps été vraie ; elle ne l'est plus :</p>
<ul>
  <li><strong>Les processeurs hybrides d'Intel</strong> (12e génération Core et suivantes) mélangent des cœurs performants (P-cores), avec Hyper-Threading, et des cœurs économes (E-cores), sans Hyper-Threading. Un Core Ultra 7 155H, fréquent dans les portables professionnels de 2024, compte 16 cœurs (6 P-cores, 8 E-cores et 2 cœurs basse consommation) pour 22 threads.</li>
  <li><strong>Les Core Ultra de série 200</strong> (Arrow Lake pour les postes fixes, Lunar Lake pour les portables) n'ont plus d'Hyper-Threading du tout : un Core Ultra 9 285K affiche 24 cœurs et 24 threads.</li>
  <li><strong>AMD</strong> conserve le SMT sur ses Ryzen et EPYC : un Ryzen 7 à 8 cœurs présente 16 threads.</li>
</ul>
<p>Sous Windows, le Gestionnaire des tâches (onglet Performance, Processeur) affiche « Cœurs » et « Processeurs logiques » ; sous Linux, <code>LC_ALL=C lscpu</code> affiche « Thread(s) per core » et « Core(s) per socket » (LC_ALL=C force les libellés anglais, traduits sur un système installé en français). Voici la sortie réelle de la commande vue en m01-c01 sur un portable équipé d'un Core Ultra 7 155H :</p>
<pre class="terminal">PS C:&#92;&gt; Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors

Name                           NumberOfCores NumberOfLogicalProcessors
----                           ------------- -------------------------
Intel(R) Core(TM) Ultra 7 155H            16                        22</pre>
<div class="callout info"><strong>À savoir</strong><p>Le nombre de cœurs a une conséquence financière sur les serveurs : Windows Server 2025 (éditions Standard et Datacenter) se licencie par cœur physique, avec un minimum de 8 cœurs par processeur et de 16 cœurs par serveur. Choisir un processeur à 32 cœurs « pour être tranquille » double le coût des licences par rapport à un modèle à 16 cœurs. Les éditions et les licences sont étudiées en m10-c01.</p></div>

<h3>Les fréquences</h3>
<p>La fréquence, exprimée en gigahertz (GHz), indique le nombre de cycles d'horloge par seconde. À architecture égale, une fréquence plus élevée signifie plus d'instructions exécutées par seconde ; entre deux générations différentes, la comparaison des fréquences n'a en revanche aucun sens, car le nombre d'instructions traitées par cycle (IPC) progresse à chaque génération.</p>
<ul>
  <li><strong>La fréquence de base</strong> est celle que le processeur garantit sous charge prolongée, dans son enveloppe de puissance nominale.</li>
  <li><strong>La fréquence maximale</strong> (Turbo Boost chez Intel, Precision Boost chez AMD) n'est atteinte que par un ou deux cœurs à la fois, pendant une durée limitée, si la température et l'alimentation le permettent.</li>
</ul>
<p>Un portable fin affiché « jusqu'à 4,8 GHz » peut donc tourner bien plus bas lors d'une longue compilation ou d'un export comptable de fin de mois : c'est le refroidissement qui décide. C'est aussi pourquoi un même processeur offre des performances différentes d'un modèle de portable à l'autre.</p>

<h3>La mémoire cache</h3>
<p>Le processeur calcule beaucoup plus vite que la RAM ne lui fournit les données (voir la hiérarchie des mémoires en m01-c01). Pour éviter qu'il attende, il conserve les données les plus utilisées dans des mémoires internes très rapides, organisées en niveaux :</p>
<figure class="schema">
  <svg viewBox="0 0 640 330" role="img" aria-label="Organisation des caches dans un processeur à quatre cœurs : L1 et L2 propres à chaque cœur, L3 partagé, puis contrôleur mémoire vers la RAM">
    <rect class="s-box" x="20" y="10" width="600" height="250" rx="10"/>
    <text class="s-title" x="320" y="34" text-anchor="middle">Processeur (une seule puce ou plusieurs puces dans un même boîtier)</text>
    <rect class="s-accent" x="40" y="50" width="130" height="110" rx="8"/>
    <text class="s-text" x="105" y="74" text-anchor="middle">Cœur 1</text>
    <rect class="s-ok" x="55" y="86" width="100" height="26" rx="4"/>
    <text class="s-small" x="105" y="104" text-anchor="middle">L1 (I + D)</text>
    <rect class="s-warm" x="55" y="120" width="100" height="26" rx="4"/>
    <text class="s-small" x="105" y="138" text-anchor="middle">L2</text>
    <rect class="s-accent" x="185" y="50" width="130" height="110" rx="8"/>
    <text class="s-text" x="250" y="74" text-anchor="middle">Cœur 2</text>
    <rect class="s-ok" x="200" y="86" width="100" height="26" rx="4"/>
    <text class="s-small" x="250" y="104" text-anchor="middle">L1 (I + D)</text>
    <rect class="s-warm" x="200" y="120" width="100" height="26" rx="4"/>
    <text class="s-small" x="250" y="138" text-anchor="middle">L2</text>
    <rect class="s-accent" x="330" y="50" width="130" height="110" rx="8"/>
    <text class="s-text" x="395" y="74" text-anchor="middle">Cœur 3</text>
    <rect class="s-ok" x="345" y="86" width="100" height="26" rx="4"/>
    <text class="s-small" x="395" y="104" text-anchor="middle">L1 (I + D)</text>
    <rect class="s-warm" x="345" y="120" width="100" height="26" rx="4"/>
    <text class="s-small" x="395" y="138" text-anchor="middle">L2</text>
    <rect class="s-accent" x="475" y="50" width="130" height="110" rx="8"/>
    <text class="s-text" x="540" y="74" text-anchor="middle">Cœur 4</text>
    <rect class="s-ok" x="490" y="86" width="100" height="26" rx="4"/>
    <text class="s-small" x="540" y="104" text-anchor="middle">L1 (I + D)</text>
    <rect class="s-warm" x="490" y="120" width="100" height="26" rx="4"/>
    <text class="s-small" x="540" y="138" text-anchor="middle">L2</text>
    <rect class="s-warm" x="40" y="180" width="565" height="34" rx="6"/>
    <text class="s-text" x="322" y="202" text-anchor="middle">Cache L3 partagé entre tous les cœurs</text>
    <rect class="s-box" x="220" y="224" width="200" height="28" rx="6"/>
    <text class="s-small" x="320" y="243" text-anchor="middle">Contrôleur mémoire intégré</text>
    <path class="s-line-accent" d="M320 252 V285"/>
    <rect class="s-box" x="180" y="285" width="280" height="36" rx="8"/>
    <text class="s-text" x="320" y="308" text-anchor="middle">Mémoire vive (RAM) sur la carte mère</text>
  </svg>
  <figcaption>Chaque cœur dispose de son cache L1 (séparé en instructions et données) et de son cache L2 ; le cache L3 est partagé. Si la donnée n'est dans aucun cache, il faut aller la chercher en RAM, ce qui coûte des centaines de cycles.</figcaption>
</figure>
<table>
  <thead><tr><th>Niveau</th><th>Taille typique (2026)</th><th>Latence approximative</th><th>Portée</th></tr></thead>
  <tbody>
    <tr><td>L1</td><td>quelques dizaines de Ko par cœur</td><td>environ 1 ns</td><td>un cœur</td></tr>
    <tr><td>L2</td><td>1 à 3 Mo par cœur (ou par grappe de cœurs économes)</td><td>3 à 5 ns</td><td>un cœur ou une grappe</td></tr>
    <tr><td>L3</td><td>8 à 128 Mo sur un poste, davantage sur un serveur</td><td>10 à 20 ns</td><td>tous les cœurs</td></tr>
  </tbody>
</table>
<p>Le cache n'est pas une mémoire que l'on gère : le processeur le remplit seul. Il compte pourtant dans le choix : les processeurs AMD dotés d'un cache L3 empilé (gamme « X3D ») gagnent nettement dans les jeux et certaines simulations, et un processeur de serveur doté d'un gros cache L3 accélère les bases de données.</p>

<h3>Architectures : x86-64 et ARM</h3>
<p>Une <strong>architecture</strong> (ou jeu d'instructions, ISA) est le « langage machine » que comprend un processeur. Un programme compilé pour une architecture ne s'exécute pas tel quel sur une autre.</p>
<table>
  <thead><tr><th>Critère</th><th>x86-64 (Intel, AMD)</th><th>ARM64 (Qualcomm, Apple, serveurs ARM)</th></tr></thead>
  <tbody>
    <tr><td>Présence en entreprise</td><td>L'immense majorité des postes Windows et des serveurs</td><td>Mac Apple Silicon, portables Windows « Copilot+ » à processeur Snapdragon X, serveurs dans le cloud (AWS Graviton, Ampere)</td></tr>
    <tr><td>Points forts</td><td>Compatibilité totale avec le logiciel existant, pilotes disponibles pour tout le matériel</td><td>Très bonne autonomie, faible échauffement, performance par watt élevée</td></tr>
    <tr><td>Logiciels x86 sur ARM</td><td>Sans objet</td><td>Émulés (Prism sous Windows 11, Rosetta 2 sous macOS) : fonctionnent souvent, plus lentement</td></tr>
    <tr><td>Point de vigilance</td><td>Consommation et chauffe des modèles puissants</td><td>Les <strong>pilotes</strong> ne s'émulent pas : imprimante, scanner, client VPN, antivirus ou carte à puce exigent une version ARM64 native</td></tr>
  </tbody>
</table>
<p>Retenez la règle qui découle de ce tableau : <strong>avant de déployer un poste ARM, vérifiez la disponibilité ARM64 de chaque logiciel qui installe un pilote ou un composant noyau</strong> (VPN, antivirus et EDR, outils de chiffrement, pilotes d'imprimante et de lecteur de badges). Les applications bureautiques et les navigateurs, eux, existent nativement.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Le directeur commercial de Transports Durand reçoit un portable léger à processeur Snapdragon X, choisi pour ses dix-huit heures d'autonomie. Office, Teams et le navigateur fonctionnent parfaitement. Mais le client VPN utilisé pour joindre le réseau du siège depuis les clients n'existe qu'en version x86-64, et le pilote du petit lecteur de cartes conducteur (le chronotachygraphe des camions) n'est pas disponible en ARM64. Le poste est inutilisable en déplacement. Le service informatique remplace le portable par un modèle x86-64 basse consommation et ajoute à sa procédure d'achat une ligne : « inventaire des pilotes et agents à installer, avec vérification de leur disponibilité ARM64 ».</p></div>

<h3>L'enveloppe thermique et la consommation</h3>
<p>Le <strong>TDP</strong> (<em>Thermal Design Power</em>) indique la quantité de chaleur, en watts, que le système de refroidissement doit pouvoir évacuer en régime soutenu. Il sert à dimensionner le ventirad et l'alimentation, mais il ne correspond pas à la consommation maximale réelle. Intel a d'ailleurs remplacé ce terme par deux valeurs plus honnêtes :</p>
<ul>
  <li><strong>Processor Base Power</strong> (puissance de base, par exemple 125 W pour un Core Ultra 9 285K) : la consommation en régime soutenu à la fréquence de base ;</li>
  <li><strong>Maximum Turbo Power</strong> (puissance turbo maximale, 250 W pour ce même modèle) : le pic que le processeur peut atteindre en turbo.</li>
</ul>
<p>AMD publie un TDP et une limite de puissance du socket (PPT) plus élevée. Pour le technicien, les ordres de grandeur suffisent : de 15 à 28 W pour un processeur de portable fin, de 35 à 65 W pour un mini-PC ou un poste bureautique, de 125 à 250 W et plus pour une station de travail, jusqu'à 400 à 500 W par processeur pour les serveurs les plus denses. Ces chiffres conditionnent la ventilation, le bruit, l'autonomie et, en salle serveur, la climatisation (voir m01-c05).</p>
<div class="callout info"><strong>À savoir</strong><p>Les processeurs récents intègrent aussi un <strong>NPU</strong> (<em>Neural Processing Unit</em>), un accélérateur dédié aux calculs d'intelligence artificielle à faible consommation (flou d'arrière-plan en visioconférence, transcription, fonctions Copilot de Windows). La puissance d'un NPU s'exprime en TOPS (milliers de milliards d'opérations par seconde) ; Microsoft exige au moins 40 TOPS pour l'appellation « Copilot+ PC ».</p></div>

<h3>Lire une référence de processeur</h3>
<p>Les noms commerciaux suivent une logique que le technicien doit savoir décoder rapidement :</p>
<ul>
  <li><strong>Intel Core Ultra 7 265K</strong> : gamme Core Ultra, niveau 7 (sur une échelle 3, 5, 7, 9), série 200, suffixe K (déverrouillé, poste fixe). Les suffixes courants sont H (portable performant), U ou V (portable basse consommation), F (sans puce graphique intégrée, voir m01-c01), T (basse consommation pour poste fixe compact).</li>
  <li><strong>AMD Ryzen 5 PRO 8600G</strong> : gamme Ryzen 5, mention PRO (fonctions d'administration et de sécurité pour l'entreprise), suffixe G (avec puce graphique performante).</li>
  <li>Les mentions <strong>vPro</strong> (Intel) et <strong>PRO</strong> (AMD) signalent des fonctions de gestion à distance du matériel et de sécurité renforcée, recherchées dans les parcs d'entreprise.</li>
</ul>

<h2>2. La mémoire vive en détail</h2>
<h3>DDR4 et DDR5</h3>
<p>La mémoire vive des postes et des serveurs est de la SDRAM DDR (<em>Double Data Rate</em>) : elle transfère des données sur le front montant et sur le front descendant de chaque cycle d'horloge, donc deux transferts par cycle. Deux générations cohabitent en 2026 :</p>
<table>
  <thead><tr><th>Caractéristique</th><th>DDR4</th><th>DDR5</th></tr></thead>
  <tbody>
    <tr><td>Débits normalisés (JEDEC)</td><td>1 600 à 3 200 MT/s</td><td>4 800 à 6 400 MT/s pour l'essentiel du marché, normes étendues au-delà</td></tr>
    <tr><td>Tension</td><td>1,2 V</td><td>1,1 V</td></tr>
    <tr><td>Organisation d'une barrette</td><td>un canal de 64 bits</td><td>deux sous-canaux indépendants de 32 bits</td></tr>
    <tr><td>Régulation de tension</td><td>sur la carte mère</td><td>sur la barrette (circuit PMIC)</td></tr>
    <tr><td>Correction d'erreurs interne à la puce</td><td>non</td><td>oui (<em>on-die ECC</em>, voir la section « La mémoire ECC »)</td></tr>
    <tr><td>Capacité par barrette courante</td><td>8 à 32 Go</td><td>16 à 64 Go (et des valeurs intermédiaires comme 24 ou 48 Go)</td></tr>
    <tr><td>Présence</td><td>Parc installé, matériel antérieur à 2022 environ</td><td>Tout le matériel récent</td></tr>
  </tbody>
</table>
<p>Sur les portables récents, vous rencontrerez aussi la <strong>LPDDR5X</strong>, une mémoire basse consommation <strong>toujours soudée</strong> (aucune évolution possible : la capacité se choisit à l'achat) et, plus rarement, le format <strong>CAMM2</strong>, un module plat vissé qui remplace le SO-DIMM sur quelques modèles professionnels.</p>

<h3>MT/s ou MHz : le bon chiffre</h3>
<p>Le débit d'une barrette se mesure en <strong>mégatransferts par seconde</strong> (MT/s). Une barrette DDR4-3200 effectue 3 200 millions de transferts par seconde avec une horloge réelle de 1 600 MHz, puisqu'elle transfère deux fois par cycle. Le commerce et de nombreux logiciels écrivent « 3 200 MHz » : c'est un abus de langage toléré, mais ne soyez pas surpris de lire 1 600 MHz dans un outil de diagnostic pour cette même barrette. Les versions récentes du Gestionnaire des tâches de Windows 11 affichent la vitesse en MT/s.</p>
<p>La bande passante théorique d'un canal se calcule ainsi : <strong>débit en MT/s × 8 octets</strong> (car un canal fait 64 bits, soit 8 octets).</p>
<pre class="schema">
  DDR4-3200, un canal  : 3 200 MT/s × 8 octets = 25 600 Mo/s  ≈ 25,6 Go/s
  DDR4-3200, deux canaux : 2 × 25,6             ≈ 51,2 Go/s
  DDR5-5600, une barrette (2 sous-canaux de 32 bits = 64 bits) : 5 600 × 8 ≈ 44,8 Go/s
  DDR5-5600, deux canaux : 2 × 44,8             ≈ 89,6 Go/s
</pre>

<h3>Latence et timings</h3>
<p>La fiche d'une barrette indique aussi des <em>timings</em>, dont le plus cité est la latence CAS (CL) : le nombre de cycles entre une demande et la livraison de la donnée. Une valeur de CL plus élevée en DDR5 ne signifie pas une mémoire plus lente, car les cycles sont plus courts. La latence réelle se calcule en nanosecondes : <strong>CL × 2 000 / débit en MT/s</strong>. Une DDR4-3200 CL22 donne 22 × 2 000 / 3 200 ≈ 13,75 ns ; une DDR5-5600 CL46 donne 46 × 2 000 / 5 600 ≈ 16,4 ns. Les deux générations ont donc des latences proches ; la DDR5 apporte surtout du débit.</p>
<p>Les barrettes « gaming » proposent des profils de surcadençage (XMP chez Intel, EXPO chez AMD) qui s'activent dans l'UEFI. En entreprise, on laisse la mémoire à ses valeurs JEDEC par défaut : la stabilité prime sur quelques pour cent de performance.</p>

<h3>Les canaux mémoire</h3>
<p>Un processeur de poste dispose de <strong>deux canaux mémoire</strong> (<em>dual channel</em>) ; un processeur de serveur en possède 8 à 12. Pour exploiter tous les canaux, il faut au moins une barrette par canal, placée dans les bons emplacements. Une seule barrette de 16 Go fonctionne, mais avec la moitié de la bande passante de deux barrettes de 8 Go.</p>
<pre class="schema">
  Carte mère à 4 emplacements (repérage habituel, à confirmer dans le manuel)

     Canal A          Canal B
   ┌───────┬───────┬───────┬───────┐
   │  A1   │  A2   │  B1   │  B2   │
   └───────┴───────┴───────┴───────┘
              ▲               ▲
      2 barrettes : A2 + B2  →  double canal
      1 barrette  : A2 seule →  simple canal, bande passante divisée par 2
      4 barrettes : tout est occupé ; la fréquence maximale peut baisser (surtout en DDR5)
</pre>
<p>La puce graphique intégrée au processeur utilise la RAM comme mémoire vidéo : sur un poste sans carte graphique dédiée, le passage du simple au double canal améliore nettement la fluidité de l'affichage sur deux écrans. Sous Windows, la commande suivante montre l'emplacement de chaque barrette ; le libellé de <code>DeviceLocator</code> dépend du constructeur :</p>
<pre class="terminal">PS C:&#92;&gt; Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, Speed, PartNumber

DeviceLocator                 Capacity Speed PartNumber
-------------                 -------- ----- ----------
Controller0-ChannelA-DIMM0 17179869184  5600 CT16G56C46S5.M8G1
Controller1-ChannelA-DIMM0 17179869184  5600 CT16G56C46S5.M8G1</pre>
<p>Ici, deux barrettes identiques de 16 Go (17 179 869 184 octets) en DDR5-5600 sont réparties sur deux contrôleurs : la configuration est bien en double canal. La propriété <code>SMBIOSMemoryType</code> de cette même classe vaut 26 pour la DDR4 et 34 pour la DDR5.</p>

<h3>La mémoire ECC</h3>
<p>Un bit de mémoire peut basculer spontanément (rayonnement cosmique, défaut de fabrication, vieillissement). Sur un poste bureautique, l'erreur passe souvent inaperçue ou provoque un plantage isolé ; sur un serveur de fichiers ou une base de données, elle peut corrompre silencieusement des données que l'on sauvegardera ensuite, corrompues.</p>
<p>La <strong>mémoire ECC</strong> (<em>Error Correcting Code</em>) ajoute des bits de contrôle à chaque mot de données : 8 bits pour 64 en DDR4 (barrette à 72 bits), 8 bits par sous-canal en DDR5 (barrette à 80 bits). Le contrôleur mémoire corrige automatiquement toute erreur d'un bit et détecte les erreurs de deux bits ; chaque correction est consignée, ce qui permet de repérer une barrette qui se dégrade avant la panne. Trois conditions doivent être réunies : des barrettes ECC, un processeur qui gère l'ECC (Xeon, EPYC, certains Ryzen PRO et Core avec un chipset adapté) et une carte mère qui l'active.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Toute DDR5 possède une correction d'erreurs <strong>interne aux puces</strong> (<em>on-die ECC</em>). Elle a été introduite pour compenser la densité accrue des puces : elle corrige des erreurs à l'intérieur de la puce, mais ne protège pas le transfert entre la barrette et le processeur et ne signale rien au système. <strong>Ce n'est pas de la mémoire ECC.</strong> Une fiche commerciale qui annonce « DDR5 avec ECC » pour un poste grand public parle presque toujours de ce mécanisme interne.</p></div>
<p>Les serveurs utilisent en outre des barrettes <strong>RDIMM</strong> (<em>Registered DIMM</em>), dotées d'un circuit tampon qui permet d'installer beaucoup plus de mémoire par canal ; elles ne sont pas compatibles avec les cartes mères de postes, qui utilisent des barrettes UDIMM (<em>Unbuffered</em>). Le chapitre m01-c05 revient sur la mémoire des serveurs.</p>

<h3>Combien de mémoire ?</h3>
<table>
  <thead><tr><th>Usage (Windows 11, fin 2026)</th><th>Capacité conseillée</th></tr></thead>
  <tbody>
    <tr><td>Minimum technique de Windows 11</td><td>4 Go (inutilisable en pratique pour un poste de travail)</td></tr>
    <tr><td>Bureautique, navigateur, Teams</td><td>16 Go (8 Go provoquent une pagination permanente)</td></tr>
    <tr><td>Poste Copilot+ (exigence Microsoft)</td><td>16 Go minimum</td></tr>
    <tr><td>Développement, CAO légère, nombreux onglets et machines virtuelles</td><td>32 Go</td></tr>
    <tr><td>Station de travail (CAO lourde, montage vidéo, calcul)</td><td>64 Go et plus</td></tr>
    <tr><td>Hyperviseur</td><td>Somme de la mémoire des machines virtuelles, plus une marge pour l'hôte (voir m11-c01)</td></tr>
  </tbody>
</table>
<p>Le signe d'un manque de mémoire est visible dans le Gestionnaire des tâches : mémoire utilisée en permanence au-delà de 85 à 90 %, valeur « Validée » proche de la limite et disque très sollicité alors que l'utilisateur ne fait rien de particulier. Le système déplace alors des pages de mémoire vers le fichier d'échange sur disque (<em>pagination</em>).</p>
<div class="callout cas"><strong>Cas réel</strong><p>Au siège de Transports Durand, les six postes du service Exploitation (<code>PC-SIE-011</code> à <code>PC-SIE-016</code>) ralentissent depuis l'arrivée du nouveau logiciel de gestion des tournées, qui affiche une carte en temps réel. L'inventaire PowerShell révèle une seule barrette DDR4 de 8 Go par poste : mémoire saturée à 95 %, et puce graphique intégrée limitée par le simple canal. Plutôt que de remplacer les postes, le technicien commande pour chacun une barrette identique de 8 Go. Résultat : la mémoire redescend à 60 % d'utilisation et la carte s'affiche sans saccades grâce au double canal. Coût de l'opération : moins d'un dixième du prix d'un poste neuf.</p></div>

<h2>3. Le stockage en détail</h2>
<h3>Les indicateurs de performance</h3>
<p>Trois indicateurs décrivent un périphérique de stockage, et le débit séquentiel affiché en gros sur les boîtes est rarement le plus important :</p>
<ul>
  <li><strong>Le débit séquentiel</strong> (Mo/s ou Go/s) : la vitesse de lecture ou d'écriture d'un gros fichier d'un seul tenant (copie d'une vidéo, d'une image disque).</li>
  <li><strong>Les IOPS</strong> (opérations d'entrée/sortie par seconde) : le nombre de petites lectures ou écritures dispersées traitées chaque seconde, généralement mesuré sur des blocs de 4 Ko. C'est l'indicateur qui gouverne le démarrage de Windows, l'ouverture d'applications et les bases de données.</li>
  <li><strong>La latence</strong> : le délai de réponse à une requête individuelle.</li>
</ul>
<table>
  <thead><tr><th>Support</th><th>Débit séquentiel</th><th>IOPS aléatoires (4 Ko)</th><th>Latence</th></tr></thead>
  <tbody>
    <tr><td>Disque dur 7 200 tr/min</td><td>150 à 280 Mo/s</td><td>environ 100 à 200</td><td>5 à 10 ms</td></tr>
    <tr><td>SSD SATA</td><td>environ 550 Mo/s (plafond de l'interface)</td><td>jusqu'à environ 100 000</td><td>environ 0,1 ms</td></tr>
    <tr><td>SSD NVMe PCIe 4.0</td><td>5 000 à 7 500 Mo/s</td><td>plusieurs centaines de milliers à plus d'un million</td><td>quelques dizaines de µs</td></tr>
  </tbody>
</table>
<p>Ces chiffres expliquent pourquoi un vieux poste équipé d'un disque dur met plusieurs minutes à démarrer : le problème n'est pas tant le débit que les quelques centaines d'IOPS, mille fois moins qu'un SSD.</p>

<h3>Le disque dur mécanique</h3>
<p>Un disque dur (HDD) enregistre les données sur des plateaux magnétiques qui tournent à vitesse constante (5 400, 7 200 et jusqu'à 15 000 tours par minute pour d'anciens disques de serveur) ; une tête montée sur un bras se déplace au-dessus de chaque surface. Chaque accès impose de déplacer le bras puis d'attendre que le bon secteur passe sous la tête : d'où sa latence de plusieurs millisecondes.</p>
<p>Le disque dur reste imbattable en coût par téraoctet. On le retrouve dans les NAS, les serveurs de sauvegarde, les enregistreurs de vidéosurveillance et l'archivage. Les modèles pour centres de données dépassent désormais 30 To. Deux distinctions comptent à l'achat :</p>
<ul>
  <li><strong>CMR ou SMR</strong> : l'enregistrement conventionnel (CMR) écrit des pistes indépendantes ; l'enregistrement en tuiles (SMR, <em>Shingled Magnetic Recording</em>) fait se chevaucher les pistes pour gagner en densité, au prix d'écritures aléatoires très lentes. Un disque SMR dans une grappe RAID peut rendre une reconstruction interminable : pour un NAS ou un serveur, exigez du CMR.</li>
  <li><strong>La gamme</strong> : disque de bureau, disque pour NAS (prévu pour fonctionner en continu et en grappe) ou disque d'entreprise (charge de travail annuelle et garantie supérieures).</li>
</ul>

<h3>Le SSD : fonctionnement</h3>
<p>Un SSD (<em>Solid State Drive</em>) stocke les données dans des puces de mémoire flash NAND, sans pièce mobile. Il est piloté par un <strong>contrôleur</strong>, un véritable petit processeur qui répartit les écritures, corrige les erreurs et gère l'usure.</p>
<figure class="schema">
  <svg viewBox="0 0 640 270" role="img" aria-label="Architecture interne d'un SSD : interface, contrôleur, cache DRAM ou HMB, et puces de mémoire flash NAND réparties sur plusieurs canaux">
    <rect class="s-box" x="10" y="20" width="620" height="230" rx="10"/>
    <rect class="s-ok" x="30" y="100" width="110" height="60" rx="8"/>
    <text class="s-text" x="85" y="126" text-anchor="middle">Interface</text>
    <text class="s-small" x="85" y="144" text-anchor="middle">SATA ou PCIe</text>
    <rect class="s-accent" x="180" y="80" width="150" height="100" rx="8"/>
    <text class="s-title" x="255" y="115" text-anchor="middle">Contrôleur</text>
    <text class="s-small" x="255" y="137" text-anchor="middle">table de correspondance,</text>
    <text class="s-small" x="255" y="153" text-anchor="middle">répartition de l'usure, ECC</text>
    <rect class="s-warm" x="190" y="200" width="130" height="34" rx="6"/>
    <text class="s-small" x="255" y="222" text-anchor="middle">Cache DRAM (ou HMB)</text>
    <path class="s-line-accent" d="M140 130 H180 M255 180 V200"/>
    <rect class="s-box" x="380" y="40" width="110" height="40" rx="6"/>
    <text class="s-small" x="435" y="65" text-anchor="middle">NAND canal 1</text>
    <rect class="s-box" x="500" y="40" width="110" height="40" rx="6"/>
    <text class="s-small" x="555" y="65" text-anchor="middle">NAND canal 2</text>
    <rect class="s-box" x="380" y="180" width="110" height="40" rx="6"/>
    <text class="s-small" x="435" y="205" text-anchor="middle">NAND canal 3</text>
    <rect class="s-box" x="500" y="180" width="110" height="40" rx="6"/>
    <text class="s-small" x="555" y="205" text-anchor="middle">NAND canal 4</text>
    <path class="s-line" d="M330 130 H360 V60 H380 M360 130 V200 H380 M490 60 H500 M490 200 H500"/>
    <text class="s-small" x="495" y="135" text-anchor="middle">Le contrôleur écrit</text>
    <text class="s-small" x="495" y="151" text-anchor="middle">en parallèle sur les canaux</text>
  </svg>
  <figcaption>Le contrôleur d'un SSD traduit les adresses demandées par le système en emplacements physiques dans la mémoire flash. Les modèles sans DRAM utilisent une partie de la RAM du poste (HMB, <em>Host Memory Buffer</em>) pour leur table de correspondance.</figcaption>
</figure>
<p>La mémoire flash a deux contraintes qui expliquent tout le reste du chapitre :</p>
<ol>
  <li><strong>On ne peut pas réécrire une cellule en place</strong> : il faut d'abord effacer un bloc entier (souvent plusieurs mégaoctets), alors que l'on écrit par pages de quelques kilo-octets. Le contrôleur écrit donc toujours dans des pages libres et récupère plus tard l'espace des pages devenues obsolètes (<em>garbage collection</em>, ramasse-miettes).</li>
  <li><strong>Chaque cellule supporte un nombre limité de cycles d'effacement</strong>. Le contrôleur répartit les écritures sur toutes les cellules (<em>wear leveling</em>) pour que l'usure soit uniforme.</li>
</ol>
<p>Le nombre de bits stockés par cellule détermine le compromis entre prix, endurance et performance : SLC (1 bit, réservé à l'industrie), MLC (2 bits, devenu rare), <strong>TLC</strong> (3 bits, le standard actuel) et <strong>QLC</strong> (4 bits, moins cher et plus capacitif, mais moins endurant et lent en écriture soutenue une fois son cache épuisé).</p>

<h3>SATA, NVMe et générations PCIe</h3>
<p>Un SSD <strong>SATA</strong> utilise la même interface qu'un disque dur, limitée à 6 Gbit/s, soit environ 550 Mo/s utiles. Un SSD <strong>NVMe</strong> (<em>Non-Volatile Memory Express</em>) dialogue directement avec le processeur par le bus PCIe, avec un protocole conçu pour la mémoire flash : des dizaines de milliers de files de commandes en parallèle, contre une seule file de 32 commandes en SATA (protocole AHCI). Son débit dépend de la génération PCIe et du nombre de voies (quatre en M.2) :</p>
<table>
  <thead><tr><th>Génération</th><th>Débit utile par voie (environ)</th><th>Plafond en x4 (SSD M.2)</th><th>SSD réels du marché</th></tr></thead>
  <tbody>
    <tr><td>PCIe 3.0</td><td>1 Go/s</td><td>environ 3,9 Go/s</td><td>jusqu'à 3 500 Mo/s</td></tr>
    <tr><td>PCIe 4.0</td><td>2 Go/s</td><td>environ 7,9 Go/s</td><td>de 5 000 à 7 500 Mo/s</td></tr>
    <tr><td>PCIe 5.0</td><td>4 Go/s</td><td>environ 15,8 Go/s</td><td>de 10 000 à 14 000 Mo/s et plus</td></tr>
    <tr><td>PCIe 6.0</td><td>8 Go/s</td><td>environ 30 Go/s</td><td>premiers modèles réservés aux serveurs</td></tr>
  </tbody>
</table>
<p>Les générations sont rétrocompatibles : un SSD PCIe 5.0 fonctionne dans un port PCIe 4.0, au débit du 4.0. Pour un poste bureautique, la différence entre un SSD PCIe 4.0 et 5.0 est imperceptible ; les modèles PCIe 5.0, plus chauds, nécessitent souvent un dissipateur. Le format M.2 se décline en longueurs : 2280 (22 mm de large, 80 mm de long, le plus courant), 2242 et 2230 (portables compacts, consoles, certains mini-PC). Vérifiez la longueur acceptée avant de commander.</p>
<p>Sur les serveurs, les SSD NVMe se présentent aussi au format <strong>U.2</strong> ou <strong>E3.S</strong> (EDSFF) : des modèles enfichables à chaud en façade, à forte endurance (voir m01-c05).</p>

<h3>Endurance : TBW et DWPD</h3>
<p>Le constructeur garantit un volume d'écriture total avant usure, exprimé de deux manières :</p>
<ul>
  <li><strong>TBW</strong> (<em>TeraBytes Written</em>) : le nombre de téraoctets que l'on peut écrire pendant la garantie. Un SSD grand public TLC de 1 To affiche couramment 600 TBW.</li>
  <li><strong>DWPD</strong> (<em>Drive Writes Per Day</em>) : le nombre de fois que l'on peut réécrire la capacité totale du disque chaque jour pendant la garantie. Les SSD de serveur se classent ainsi : environ 1 DWPD pour un usage « lecture intensive », 3 DWPD et plus pour un usage « mixte » ou « écriture intensive ».</li>
</ul>
<p>Les deux se convertissent : <strong>DWPD = TBW ÷ (capacité en To × 365 × années de garantie)</strong>. Pour le SSD de 1 To à 600 TBW garanti 5 ans : 600 ÷ (1 × 365 × 5) ≈ 0,33 DWPD, soit environ 330 Go d'écriture par jour. Un poste bureautique écrit de 10 à 50 Go par jour : ce SSD tiendra bien au-delà de sa garantie. Un serveur de base de données, un cache de sauvegarde ou un enregistreur vidéo qui écrit en continu, en revanche, peut épuiser un SSD grand public en quelques mois.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de logistique installe un enregistreur de vidéosurveillance pour ses quais, équipé par économie d'un SSD QLC grand public de 2 To garanti 720 TBW. Seize caméras y écrivent en continu environ 2,5 To par jour. Au bout de dix mois, l'enregistreur passe le disque en lecture seule : l'indicateur d'usure SMART affiche 100 %, tout le volume garanti est consommé (720 To ÷ 2,5 To par jour ≈ 288 jours, le calcul était faisable avant l'achat). Les enregistrements de la nuit d'un vol sur le quai sont perdus. Le support est remplacé par des disques durs CMR spécialisés en vidéosurveillance, adaptés à l'écriture séquentielle continue. La leçon : le calcul d'endurance fait partie du choix du support, au même titre que la capacité.</p></div>

<h3>SMART : la surveillance de l'état des disques</h3>
<p>Les disques durs et les SSD tiennent à jour des compteurs d'état appelés <strong>SMART</strong> (<em>Self-Monitoring, Analysis and Reporting Technology</em>). Ils ne prédisent pas toutes les pannes, mais certains indicateurs annoncent une mort prochaine avec une bonne fiabilité. Ceux qu'il faut connaître :</p>
<table>
  <thead><tr><th>Support</th><th>Indicateur</th><th>Signification</th></tr></thead>
  <tbody>
    <tr><td>HDD et SSD SATA</td><td>5 – Reallocated Sectors Count</td><td>Secteurs défectueux remplacés par des secteurs de réserve ; une valeur qui augmente est un signal d'alerte</td></tr>
    <tr><td>HDD</td><td>197 – Current Pending Sector Count</td><td>Secteurs illisibles en attente de réallocation ; supérieur à 0, sauvegardez immédiatement</td></tr>
    <tr><td>HDD</td><td>198 – Offline Uncorrectable</td><td>Secteurs impossibles à lire ou à corriger</td></tr>
    <tr><td>Tous</td><td>9 – Power-On Hours</td><td>Heures de fonctionnement (environ 8 760 par an en service continu)</td></tr>
    <tr><td>Tous</td><td>194 – Temperature</td><td>Température du disque</td></tr>
    <tr><td>NVMe</td><td>Critical Warning</td><td>Doit valoir 0 ; toute autre valeur signale un problème (réserve épuisée, température, lecture seule)</td></tr>
    <tr><td>NVMe</td><td>Percentage Used</td><td>Usure estimée par rapport à l'endurance garantie (peut dépasser 100 %)</td></tr>
    <tr><td>NVMe</td><td>Available Spare</td><td>Réserve de blocs de remplacement restante, comparée au seuil Available Spare Threshold</td></tr>
    <tr><td>NVMe</td><td>Media and Data Integrity Errors</td><td>Erreurs de données non corrigées ; doit rester à 0</td></tr>
  </tbody>
</table>
<p>Sous Linux, l'outil de référence est <code>smartctl</code> (paquet <code>smartmontools</code>) ; sous Windows, la cmdlet <code>Get-StorageReliabilityCounter</code> (console PowerShell ouverte en administrateur) ou un utilitaire comme CrystalDiskInfo. La méthode de diagnostic d'un disque suspect est traitée au chapitre m01-c04.</p>
<pre><code class="lang-bash">sudo apt install smartmontools
sudo smartctl -H /dev/sda        # verdict global (PASSED ou FAILED)
sudo smartctl -A /dev/sda        # tableau des attributs d'un disque SATA
sudo smartctl -a /dev/nvme0      # état complet d'un SSD NVMe</code></pre>
<pre><code class="lang-powershell"># Console PowerShell en administrateur
Get-PhysicalDisk | Get-StorageReliabilityCounter |
    Select-Object DeviceId, Temperature, Wear, PowerOnHours, ReadErrorsUncorrected</code></pre>
<div class="callout warn"><strong>Piège fréquent</strong><p>Le verdict global SMART « PASSED » ou l'état « Healthy » de Windows ne signifie pas que le disque va bien : il bascule seulement quand un seuil constructeur, souvent très tolérant, est franchi. Un disque dur dont le compteur 197 grimpe peut afficher « PASSED » jusqu'à sa mort. Lisez les compteurs, pas seulement le verdict.</p></div>

<h3>TRIM : maintenir les performances du SSD</h3>
<p>Quand vous supprimez un fichier, le système de fichiers marque l'espace comme libre dans ses propres tables, mais le SSD n'en sait rien : pour lui, ces pages contiennent toujours des données valides qu'il continue de recopier lors du ramasse-miettes. La commande <strong>TRIM</strong> (<em>Deallocate</em> en NVMe) permet au système d'informer le SSD que ces blocs sont libres. Sans TRIM, les performances d'écriture se dégradent avec le remplissage et l'usure augmente.</p>
<p>Sous Windows, TRIM est actif par défaut sur les SSD, et l'outil « Défragmenter et optimiser les lecteurs » envoie chaque semaine une optimisation (un TRIM global, et non une défragmentation, pour un SSD). Pour vérifier :</p>
<pre class="terminal">C:&#92;&gt; fsutil behavior query DisableDeleteNotify
NTFS DisableDeleteNotify = 0   (Autorise l’envoi d'opérations TRIM au dispositif de stockage)
ReFS DisableDeleteNotify = 0   (Autorise l’envoi d'opérations TRIM au dispositif de stockage)</pre>
<p>La valeur <strong>0 signifie que TRIM est actif</strong> (la question posée est « la notification de suppression est-elle désactivée ? »). Une optimisation manuelle se lance en PowerShell avec <code>Optimize-Volume -DriveLetter C -ReTrim -Verbose</code> (en administrateur).</p>
<p>Sous Linux, le service <code>fstrim.timer</code> de systemd lance un TRIM hebdomadaire sur les systèmes de fichiers montés. Selon la distribution et la version, il n'est pas toujours activé d'office : vérifiez-le.</p>
<pre><code class="lang-bash">systemctl status fstrim.timer           # le minuteur est-il actif ?
sudo systemctl enable --now fstrim.timer   # l'activer si besoin
sudo fstrim -av                         # TRIM immédiat de tous les systèmes de fichiers compatibles</code></pre>
<div class="callout tip"><strong>Astuce de pro</strong><p>Ne défragmentez jamais un SSD avec un outil tiers : la défragmentation n'apporte rien à un support sans tête de lecture et consomme inutilement des cycles d'écriture. Laissez l'outil intégré de Windows, qui reconnaît les SSD et se contente de leur envoyer un TRIM. Pensez aussi qu'un SSD rempli au-delà de 85 à 90 % ralentit : le contrôleur manque de pages libres.</p></div>

<h3>Effacement et récupération : une conséquence du fonctionnement interne</h3>
<p>Le fonctionnement des SSD a deux conséquences pratiques pour le technicien. D'abord, un fichier supprimé sur un SSD avec TRIM actif est en général <strong>irrécupérable</strong> au bout de quelques secondes ou minutes, contrairement à un disque dur où les outils de récupération retrouvent souvent les données : seule la sauvegarde protège (voir le module m12). Ensuite, réécrire un SSD avec des zéros ne garantit pas l'effacement de toutes les cellules, à cause de la répartition de l'usure et des blocs de réserve : pour effacer un SSD avant sa réforme, on utilise la commande d'effacement sécurisé du constructeur (<em>Secure Erase</em>, <em>Sanitize</em> en NVMe), ou l'on s'appuie sur un chiffrement intégral activé depuis la mise en service, dont on détruit la clé.</p>

<h2>4. Synthèse : configurer un poste en 2026</h2>
<p>Pour clore ce chapitre, voici le raisonnement que suit le service informatique de Transports Durand pour renouveler un poste bureautique, et qui servira de base au projet du module :</p>
<table>
  <thead><tr><th>Composant</th><th>Choix bureautique</th><th>Justification</th></tr></thead>
  <tbody>
    <tr><td>Processeur</td><td>x86-64 de milieu de gamme récent, 6 à 12 cœurs, gamme professionnelle (vPro ou PRO)</td><td>Compatibilité logicielle et pilotes ; gestion à distance ; prise en charge par Windows 11</td></tr>
    <tr><td>Mémoire</td><td>16 Go en deux barrettes (double canal), extensible à 32 Go</td><td>Évite la pagination ; double canal pour la puce graphique intégrée</td></tr>
    <tr><td>Stockage</td><td>SSD NVMe TLC de 512 Go, PCIe 4.0</td><td>IOPS élevées ; capacité suffisante, les données étant sur <code>SRV-FIC01</code></td></tr>
    <tr><td>Endurance</td><td>TBW standard (300 à 600)</td><td>Usage bureautique : quelques dizaines de Go écrits par jour</td></tr>
    <tr><td>Points à vérifier</td><td>Puce TPM 2.0 et démarrage UEFI sécurisé</td><td>Exigences de Windows 11, étudiées en m01-c03</td></tr>
  </tbody>
</table>
<div class="callout tip"><strong>Astuce de pro</strong><p>Quand un utilisateur se plaint de lenteur, observez le Gestionnaire des tâches pendant qu'il reproduit le problème, avant de proposer du matériel : processeur à 100 % (application trop gourmande ou processus parasite), mémoire saturée (barrette à ajouter), disque à 100 % avec un temps de réponse de plusieurs dizaines de millisecondes (disque dur à remplacer par un SSD, ou disque en fin de vie). Chaque symptôme appelle une réponse différente.</p></div>

<h2>Conclusion</h2>
<p>Le processeur se juge sur ses cœurs et threads, son architecture, ses fréquences réalistes et son enveloppe de puissance ; la mémoire sur sa capacité, son débit en MT/s et son nombre de canaux, la vraie ECC étant réservée aux serveurs et stations ; le stockage sur ses IOPS et son endurance plus que sur son débit séquentiel. Avec ces critères, vous savez lire une fiche technique et justifier un choix. Le chapitre suivant (m01-c03) explique ce qui se passe entre l'appui sur le bouton d'alimentation et le chargement du système : micrologiciel UEFI, POST, partitionnement GPT et démarrage sécurisé.</p>
`,
  resume: [
    "Un cœur exécute un flux d'instructions ; le SMT (Hyper-Threading) présente deux threads par cœur pour un gain de 10 à 30 %, et les processeurs hybrides ou sans SMT cassent la règle threads = 2 × cœurs.",
    "La fréquence de base est garantie ; la fréquence turbo est ponctuelle et dépend du refroidissement ; entre générations, seule une mesure de performance compare vraiment.",
    "Les caches L1 et L2 sont propres à chaque cœur, le L3 est partagé ; ils évitent au processeur d'attendre la RAM.",
    "Un poste ARM64 exécute les logiciels x86 par émulation, mais pas les pilotes : VPN, antivirus et pilotes d'imprimante doivent exister en ARM64.",
    "Le débit mémoire se mesure en MT/s ; la bande passante d'un canal vaut MT/s × 8 octets ; deux barrettes en double canal doublent la bande passante.",
    "La vraie mémoire ECC exige barrettes, processeur et carte mère compatibles ; l'on-die ECC de la DDR5 n'en est pas.",
    "16 Go de RAM sont le minimum raisonnable pour un poste bureautique Windows 11 en 2026.",
    "Les IOPS gouvernent la réactivité : environ 100 à 200 pour un disque dur, des centaines de milliers pour un SSD NVMe.",
    "Le SATA plafonne à environ 550 Mo/s ; un SSD NVMe x4 atteint environ 3,5 Go/s en PCIe 3.0, 7 Go/s en 4.0 et 14 Go/s en 5.0.",
    "L'endurance d'un SSD se calcule : DWPD = TBW ÷ (capacité en To × 365 × années de garantie).",
    "SMART se lit compteur par compteur (5, 197, 198 ; Percentage Used et Critical Warning en NVMe) : le verdict global ne suffit pas.",
    "TRIM est actif quand DisableDeleteNotify vaut 0 sous Windows ; sous Linux, on vérifie fstrim.timer."
  ],
  glossaire: [
    { terme: "Cœur", definition: "Unité d'exécution complète d'un processeur, capable d'exécuter un flux d'instructions indépendamment des autres." },
    { terme: "Thread matériel", definition: "Processeur logique présenté au système d'exploitation ; un cœur avec SMT en présente deux." },
    { terme: "SMT / Hyper-Threading", definition: "Technique permettant à un cœur d'exécuter deux threads en partageant ses unités de calcul." },
    { terme: "Cache L1, L2, L3", definition: "Mémoires internes au processeur, de plus en plus grandes et lentes, qui conservent les données les plus utilisées." },
    { terme: "ARM64", definition: "Architecture de processeur à faible consommation, utilisée par Apple, les portables Windows Snapdragon et des serveurs cloud." },
    { terme: "TDP", definition: "Thermal Design Power : chaleur que le refroidissement doit évacuer en régime soutenu ; Intel parle désormais de Processor Base Power et Maximum Turbo Power." },
    { terme: "NPU", definition: "Neural Processing Unit : accélérateur intégré au processeur pour les calculs d'intelligence artificielle, mesuré en TOPS." },
    { terme: "MT/s", definition: "Mégatransferts par seconde : unité de débit de la mémoire DDR, égale au double de sa fréquence d'horloge réelle." },
    { terme: "Double canal", definition: "Fonctionnement de la mémoire sur deux canaux simultanés, qui double la bande passante ; il faut une barrette par canal." },
    { terme: "ECC", definition: "Error Correcting Code : bits de contrôle permettant de corriger une erreur d'un bit et d'en détecter deux, avec barrettes, processeur et carte mère compatibles." },
    { terme: "RDIMM", definition: "Registered DIMM : barrette de serveur munie d'un circuit tampon, incompatible avec les cartes mères de postes." },
    { terme: "IOPS", definition: "Nombre d'opérations d'entrée/sortie par seconde, indicateur clé des accès aléatoires." },
    { terme: "NVMe", definition: "Non-Volatile Memory Express : protocole d'accès aux SSD par le bus PCIe, avec de nombreuses files de commandes parallèles." },
    { terme: "CMR / SMR", definition: "Modes d'enregistrement des disques durs : pistes indépendantes (CMR) ou superposées en tuiles (SMR), ce dernier étant lent en écriture aléatoire." },
    { terme: "TLC / QLC", definition: "Mémoire flash stockant 3 ou 4 bits par cellule ; la QLC est moins chère mais moins endurante." },
    { terme: "TBW / DWPD", definition: "Endurance garantie d'un SSD : téraoctets écrits au total, ou nombre de réécritures complètes par jour pendant la garantie." },
    { terme: "SMART", definition: "Self-Monitoring, Analysis and Reporting Technology : compteurs d'état tenus par les disques durs et les SSD." },
    { terme: "TRIM", definition: "Commande par laquelle le système indique au SSD les blocs devenus libres, pour préserver performances et endurance." }
  ],
  videos: [
    { type: "recherche", titre: "comment fonctionne un processeur cœurs threads cache explication", detail: "Comprendre cœurs, threads, fréquence et caches avec des animations." },
    { type: "recherche", titre: "DDR4 vs DDR5 dual channel explication français", detail: "Vérifier l'effet du double canal et la différence entre les générations de mémoire." },
    { type: "recherche", titre: "SSD NVMe vs SATA vs disque dur différences", detail: "Comparer les supports de stockage, avec des mesures de débit et de temps de démarrage." },
    { type: "chaine", titre: "Cookie connecté", detail: "Vulgarisation du matériel : rechercher ses vidéos sur les SSD, la mémoire vive et les processeurs." },
    { type: "recherche", titre: "SMART disque dur CrystalDiskInfo smartctl tutoriel", detail: "Apprendre à lire l'état de santé d'un disque et ses principaux attributs." }
  ]
});
