COURSE.registerExos({
  id: "m01-c02",
  exercices: [
    {
      titre: "Lire les processeurs d'un parc : cœurs, threads et références",
      niveau: 1,
      enonce: `
<p>Vous préparez l'inventaire de trois postes de Transports Durand. La commande vue au chapitre m01-c01 donne, sur chacun d'eux :</p>
<pre class="terminal">PS C:&#92;&gt; Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors   # poste A, portable

Name                           NumberOfCores NumberOfLogicalProcessors
----                           ------------- -------------------------
Intel(R) Core(TM) Ultra 7 155H            16                        22

PS C:&#92;&gt; Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors   # poste B, mini-PC

Name                                          NumberOfCores NumberOfLogicalProcessors
----                                          ------------- -------------------------
AMD Ryzen 7 PRO 8700G w/ Radeon 780M Graphics             8                        16

PS C:&#92;&gt; Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors   # poste C, station de CAO

Name                           NumberOfCores NumberOfLogicalProcessors
----                           ------------- -------------------------
Intel(R) Core(TM) Ultra 9 285K            24                        24</pre>
<ol>
  <li>Pour chaque poste, indiquez si le multithreading simultané (SMT, Hyper-Threading) est utilisé et justifiez à partir des deux nombres.</li>
  <li>Expliquez pourquoi le poste A n'affiche pas 32 processeurs logiques.</li>
  <li>Décodez les références suivantes : <code>Core Ultra 7 265K</code>, <code>Core Ultra 5 225F</code>, <code>Ryzen 5 PRO 8600G</code>. Que signifient les suffixes H, U, T, et les mentions vPro et PRO ?</li>
  <li>Le poste C sera-t-il deux fois plus rapide que le poste B sur un export comptable qui n'utilise qu'un seul cœur ? Justifiez.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Poste A</strong> : 16 cœurs pour 22 threads ; le nombre de threads est supérieur au nombre de cœurs, mais pas double : seule une partie des cœurs utilise le SMT. <strong>Poste B</strong> : 8 cœurs, 16 threads ; chaque cœur présente deux threads, AMD conservant le SMT sur ses Ryzen. <strong>Poste C</strong> : 24 cœurs, 24 threads ; aucun SMT, car les Core Ultra de série 200 n'ont plus d'Hyper-Threading.</li>
  <li>Le Core Ultra 7 155H est un processeur <strong>hybride</strong> : 6 cœurs performants (P-cores) avec Hyper-Threading, soit 12 threads, plus 8 cœurs économes (E-cores) et 2 cœurs basse consommation, sans Hyper-Threading, soit 10 threads. Total : 12 + 10 = <strong>22 threads</strong>. La règle « threads = 2 × cœurs » ne s'applique plus aux processeurs hybrides.</li>
  <li>
    <ul>
      <li><strong>Core Ultra 7 265K</strong> : gamme Core Ultra, niveau 7 (échelle 3, 5, 7, 9), série 200, suffixe K : déverrouillé, pour poste fixe.</li>
      <li><strong>Core Ultra 5 225F</strong> : niveau 5, série 200, suffixe F : <strong>sans puce graphique intégrée</strong>. Un poste équipé de ce processeur exige une carte graphique dédiée, sinon il n'affiche rien.</li>
      <li><strong>Ryzen 5 PRO 8600G</strong> : gamme Ryzen 5, mention PRO (fonctions d'administration et de sécurité pour l'entreprise), suffixe G (puce graphique performante).</li>
      <li>H : portable performant ; U : portable basse consommation ; T : basse consommation pour poste fixe compact. vPro (Intel) et PRO (AMD) signalent la gestion à distance du matériel et une sécurité renforcée, recherchées dans un parc d'entreprise.</li>
    </ul>
  </li>
  <li><strong>Non.</strong> Un traitement qui n'utilise qu'un seul cœur ne profite pas du nombre de cœurs. Sa vitesse dépend de la fréquence réellement atteinte par ce cœur (le turbo, s'il est tenu par le refroidissement) et du nombre d'instructions par cycle (IPC) de la génération. Comparer des fréquences entre générations n'a pas de sens : seule une mesure de performance tranche.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : conclure que le poste C est « en panne d'Hyper-Threading » ; croire que 22 threads signifient 11 cœurs ; oublier qu'un processeur à suffixe F n'a pas de sortie vidéo utilisable sans carte graphique.</p>`
    },
    {
      titre: "Calculer la bande passante et la latence de la mémoire",
      niveau: 1,
      enonce: `
<p>Trois postes du siège ont donné les relevés suivants (la propriété <code>SMBIOSMemoryType</code> vaut 26 pour la DDR4 et 34 pour la DDR5) :</p>
<pre class="terminal">PS C:&#92;&gt; Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, Speed, SMBIOSMemoryType   # poste 1

DeviceLocator    Capacity Speed SMBIOSMemoryType
-------------    -------- ----- ----------------
DIMM A2       17179869184  3200               26

PS C:&#92;&gt; Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, Speed, SMBIOSMemoryType   # poste 2

DeviceLocator   Capacity Speed SMBIOSMemoryType
-------------   -------- ----- ----------------
DIMM A2       8589934592  3200               26
DIMM B2       8589934592  3200               26

PS C:&#92;&gt; Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, Speed, SMBIOSMemoryType   # poste 3

DeviceLocator                 Capacity Speed SMBIOSMemoryType
-------------                 -------- ----- ----------------
Controller0-ChannelA-DIMM0 17179869184  5600               34
Controller1-ChannelA-DIMM0 17179869184  5600               34</pre>
<ol>
  <li>Pour chaque poste, donnez la génération, la quantité totale de mémoire en Go, le nombre de canaux utilisés et la bande passante théorique.</li>
  <li>Le poste 1 et le poste 2 ont la même quantité de mémoire. Lequel offrira l'affichage le plus fluide sur deux écrans, sans carte graphique dédiée ? Pourquoi ?</li>
  <li>La barrette du poste 1 est une DDR4-3200 CL22 ; celles du poste 3 sont des DDR5-5600 CL46. Calculez la latence réelle en nanosecondes. La DDR5 est-elle « plus lente » parce que son CL est deux fois plus élevé ?</li>
  <li>Un utilitaire de diagnostic affiche « 1 600 MHz » pour la barrette du poste 1. Est-elle mal configurée ?</li>
</ol>`,
      correction: `
<ol>
  <li>La bande passante d'un canal vaut <strong>débit en MT/s × 8 octets</strong> (un canal de 64 bits).
    <table>
      <thead><tr><th>Poste</th><th>Génération</th><th>Total</th><th>Canaux</th><th>Bande passante théorique</th></tr></thead>
      <tbody>
        <tr><td>1</td><td>DDR4 (type 26)</td><td>16 Go (17 179 869 184 octets = 16 × 1024<sup>3</sup>)</td><td>1</td><td>3 200 × 8 = 25 600 Mo/s, soit environ <strong>25,6 Go/s</strong></td></tr>
        <tr><td>2</td><td>DDR4 (type 26)</td><td>2 × 8 = 16 Go</td><td>2 (A et B)</td><td>2 × 25,6 = <strong>51,2 Go/s</strong></td></tr>
        <tr><td>3</td><td>DDR5 (type 34)</td><td>2 × 16 = 32 Go</td><td>2 (deux contrôleurs)</td><td>2 × 5 600 × 8 = <strong>89,6 Go/s</strong></td></tr>
      </tbody>
    </table>
  </li>
  <li>Le <strong>poste 2</strong>. Ses deux barrettes sont réparties sur les canaux A et B : il fonctionne en double canal et dispose du double de bande passante. La puce graphique intégrée utilisant la RAM comme mémoire vidéo, c'est elle qui profite le plus du double canal. Le poste 1, avec une seule barrette de 16 Go, fonctionne en simple canal. Solution : ajouter une barrette identique dans l'emplacement B2, ou remplacer par deux barrettes de 8 Go.</li>
  <li>Latence réelle = <strong>CL × 2 000 / débit en MT/s</strong>. DDR4-3200 CL22 : 22 × 2 000 / 3 200 = <strong>13,75 ns</strong>. DDR5-5600 CL46 : 46 × 2 000 / 5 600 ≈ <strong>16,4 ns</strong>. Les cycles de la DDR5 sont plus courts : malgré un CL deux fois plus élevé, la latence réelle est du même ordre. La DDR5 apporte surtout du débit.</li>
  <li><strong>Non.</strong> La DDR transfère deux fois par cycle d'horloge : 3 200 MT/s correspondent à une horloge réelle de 1 600 MHz. Le chiffre « 3 200 MHz » du commerce est un abus de langage ; l'outil affiche la fréquence réelle.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : multiplier par 64 au lieu de 8 (on compte des octets, pas des bits) ; additionner les capacités pour déduire la bande passante ; juger une mémoire sur son seul CL.</p>`
    },
    {
      titre: "Choisir un support selon son endurance",
      niveau: 2,
      enonce: `
<p>Deux projets attendent votre avis. Hypothèses : garantie de 5 ans pour tous les supports, 1 To = 1 000 Go.</p>
<p><strong>Projet 1.</strong> L'agence de Grenoble installe un enregistreur de vidéosurveillance qui écrira en continu environ <strong>0,6 To par jour</strong>. Trois supports de 2 To sont proposés :</p>
<ul>
  <li>A : SSD grand public QLC, 720 TBW ;</li>
  <li>B : SSD grand public TLC, 1 200 TBW ;</li>
  <li>C : disque dur CMR conçu pour la vidéosurveillance.</li>
</ul>
<p><strong>Projet 2.</strong> Une base de données hébergée sur l'hyperviseur écrira environ <strong>1,5 To par jour</strong> sur un SSD de serveur de 1,92 To. Le fournisseur propose une version « lecture intensive » à 1 DWPD et une version « usage mixte » à 3 DWPD.</p>
<ol>
  <li>Projet 1 : calculez la durée de vie théorique des SSD A et B, le TBW nécessaire pour tenir cinq ans et le DWPD correspondant. Quel support recommandez-vous ?</li>
  <li>Projet 2 : convertissez les deux offres en TBW et comparez au besoin sur cinq ans. Laquelle retenez-vous, et pourquoi ?</li>
  <li>Un SSD de poste de 1 To à 600 TBW est-il adapté à un poste bureautique qui écrit 25 Go par jour ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Projet 1.</strong>
    <ul>
      <li>SSD A : 720 ÷ 0,6 = <strong>1 200 jours</strong>, soit environ 3,3 ans : il atteint sa limite garantie bien avant cinq ans.</li>
      <li>SSD B : 1 200 ÷ 0,6 = <strong>2 000 jours</strong>, soit environ 5,5 ans : il tient tout juste la période, sans aucune marge si les caméras sont ajoutées ou si la qualité d'image augmente.</li>
      <li>Besoin sur cinq ans : 0,6 × 365 × 5 = <strong>1 095 TBW</strong> ; DWPD = 0,6 ÷ 2 = <strong>0,3</strong>.</li>
      <li>Recommandation : le <strong>support C</strong>, un disque dur CMR spécialisé. L'écriture d'une vidéo est séquentielle et continue : le disque dur y excelle, coûte beaucoup moins cher par téraoctet et ne s'use pas en écriture comme la mémoire flash. C'est exactement la leçon du cas réel du cours, où un SSD QLC a été épuisé en 288 jours.</li>
    </ul>
  </li>
  <li><strong>Projet 2.</strong> TBW = DWPD × capacité × 365 × années.
    <ul>
      <li>1 DWPD : 1 × 1,92 × 365 × 5 = <strong>3 504 TBW</strong>.</li>
      <li>3 DWPD : 3 × 1,92 × 365 × 5 = <strong>10 512 TBW</strong>.</li>
      <li>Besoin : 1,5 × 365 × 5 = <strong>2 737,5 TBW</strong>, soit 1,5 ÷ 1,92 ≈ 0,78 DWPD.</li>
    </ul>
    La version à 1 DWPD couvre le besoin, mais avec une marge d'environ 28 % seulement. Une base de données grossit et un RAID ajoute ses propres écritures (parité, reconstruction, voir m01-c05) : on retient la version <strong>usage mixte à 3 DWPD</strong>, qui laisse une large réserve.</li>
  <li><strong>Oui, largement.</strong> 600 ÷ (1 × 365 × 5) ≈ 0,33 DWPD, soit environ 330 Go par jour pendant cinq ans. À 25 Go par jour, il faudrait plus de 60 ans pour consommer les 600 TBW : l'endurance n'est pas un critère pour un poste bureautique.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : comparer les capacités au lieu des volumes écrits ; oublier le facteur 365 ; choisir un SSD par réflexe « parce que c'est plus rapide » alors que l'usage est une écriture séquentielle continue.</p>`
    },
    {
      titre: "Interpréter des compteurs SMART",
      niveau: 2,
      enonce: `
<p>Pendant l'inventaire trimestriel, vous relevez l'état de deux disques.</p>
<p><strong>Disque 1</strong> : disque dur d'un poste du service Commercial, <code>PC-SIE-034</code>, démarré sur une clé Linux pour le diagnostic. Au trimestre précédent, l'attribut 5 valait 40.</p>
<pre class="terminal">$ sudo smartctl -H /dev/sda
SMART overall-health self-assessment test result: PASSED

$ sudo smartctl -A /dev/sda
ID# ATTRIBUTE_NAME          FLAG     VALUE WORST THRESH TYPE      UPDATED  WHEN_FAILED RAW_VALUE
  1 Raw_Read_Error_Rate     0x000f   117   099   006    Pre-fail  Always       -       153836544
  5 Reallocated_Sector_Ct   0x0033   098   098   010    Pre-fail  Always       -       152
  9 Power_On_Hours          0x0032   072   072   000    Old_age   Always       -       24937
194 Temperature_Celsius     0x0022   036   045   000    Old_age   Always       -       36
197 Current_Pending_Sector  0x0012   100   100   000    Old_age   Always       -       0
198 Offline_Uncorrectable   0x0010   100   100   000    Old_age   Offline      -       0</pre>
<p><strong>Disque 2</strong> : SSD NVMe de 1 To (600 TBW, garantie 5 ans) d'un portable utilisé environ 10 heures par jour.</p>
<pre class="terminal">$ sudo smartctl -a /dev/nvme0
SMART overall-health self-assessment test result: PASSED

SMART/Health Information (NVMe Log 0x02)
Critical Warning:                   0x00
Temperature:                        38 Celsius
Available Spare:                    100%
Available Spare Threshold:          10%
Percentage Used:                    4%
Data Units Read:                    61,776,219 [31.6 TB]
Data Units Written:                 45,312,887 [23.2 TB]
Power On Hours:                     9,874
Media and Data Integrity Errors:    0</pre>
<ol>
  <li>Le disque 1 est-il sain ? Interprétez le verdict, l'attribut 5 et son évolution, puis les attributs 197 et 198.</li>
  <li>Que décidez-vous pour le disque 1, et dans quel ordre ?</li>
  <li>Le disque 2 est-il sain ? Citez les quatre indicateurs NVMe que vous avez vérifiés.</li>
  <li>Estimez le volume écrit par jour sur le disque 2 et commentez le « Percentage Used » de 4 %.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Non, le disque 1 se dégrade.</strong> Le verdict « PASSED » signifie seulement qu'aucun seuil constructeur, souvent très tolérant, n'est franchi : il ne prouve pas la bonne santé. L'attribut <strong>5 (Reallocated Sector Count)</strong> vaut 152 : 152 secteurs défectueux ont été remplacés par des secteurs de réserve. Surtout, il est passé de 40 à 152 en un trimestre : <strong>une valeur qui augmente est un signal d'alerte</strong>. Les attributs 197 et 198 à 0 indiquent qu'aucun secteur n'est actuellement en attente ni illisible : la surface se dégrade, mais les données sont encore lisibles. Le disque a fonctionné 24 937 heures, soit l'équivalent de près de trois ans en service continu.</li>
  <li>Ordre des actions : <strong>vérifier que les données du poste sont sauvegardées</strong> (copie du dossier local vers le serveur de fichiers <code>SRV-FIC01</code>) ; <strong>planifier le remplacement</strong> du disque, de préférence par un SSD, sans attendre la panne ; noter les valeurs relevées dans l'inventaire. La méthode complète de diagnostic d'un disque suspect, avec les autotests, est l'objet du chapitre m01-c04.</li>
  <li><strong>Oui, le disque 2 est sain.</strong> <strong>Critical Warning</strong> vaut 0x00 (toute autre valeur signalerait un problème) ; <strong>Available Spare</strong> est à 100 %, très au-dessus du seuil de 10 % ; <strong>Percentage Used</strong> n'est que de 4 % ; <strong>Media and Data Integrity Errors</strong> vaut 0.</li>
  <li>23,2 To écrits en 9 874 heures de fonctionnement, à 10 heures par jour, soit environ 987 jours : 23 200 Go ÷ 987 ≈ <strong>23,5 Go par jour</strong>, un volume bureautique classique. 4 % des 600 TBW représentent 24 To, cohérent avec les 23,2 To écrits. À ce rythme, l'usure n'atteindra pas 100 % avant plusieurs décennies.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : s'arrêter au mot « PASSED » ; lire la colonne VALUE (valeur normalisée par le constructeur) au lieu de RAW_VALUE ; ne pas comparer avec le relevé précédent, alors que c'est l'évolution qui alerte.</p>`
    },
    {
      titre: "Arbitrer trois demandes d'achat",
      niveau: 3,
      enonce: `
<p>Le responsable informatique de Transports Durand vous transmet trois demandes. Pour chacune, donnez une recommandation argumentée en vous appuyant sur des critères techniques précis.</p>
<p><strong>Demande 1.</strong> Renouveler les quatre postes de la Comptabilité (bureautique, logiciel comptable, Teams, deux écrans, données sur <code>SRV-FIC01</code>). Trois offres de mini-PC au même prix, toutes en Windows 11 Professionnel :</p>
<table>
  <thead><tr><th>Offre</th><th>Processeur</th><th>Mémoire</th><th>Stockage</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>x86-64 récent, 6 cœurs</td><td>8 Go DDR5 (1 barrette, 2 emplacements)</td><td>SSD NVMe QLC 256 Go</td></tr>
    <tr><td>B</td><td>x86-64 récent, 8 cœurs, gamme grand public</td><td>16 Go DDR5 (1 barrette de 16 Go, 2 emplacements)</td><td>SSD NVMe TLC 512 Go PCIe 4.0</td></tr>
    <tr><td>C</td><td>x86-64 récent, 8 cœurs, gamme vPro</td><td>16 Go DDR5 (2 barrettes de 8 Go, 2 emplacements)</td><td>SSD NVMe TLC 512 Go PCIe 4.0</td></tr>
  </tbody>
</table>
<p><strong>Demande 2.</strong> Un commercial réclame un portable ARM à processeur Snapdragon X pour son autonomie. Il utilise le client VPN de l'entreprise, l'antivirus et l'agent de gestion du parc, une petite imprimante portable USB et un lecteur de cartes conducteur.</p>
<p><strong>Demande 3.</strong> Pour économiser, un collègue propose de transformer un poste de jeu récent en NAS de sauvegarde pour l'agence : « il a de la DDR5 avec ECC, et j'ai trouvé quatre disques durs de 8 To SMR en promotion ».</p>`,
      correction: `
<p><strong>Demande 1 : offre C.</strong></p>
<ul>
  <li>L'offre A est éliminée : 8 Go provoquent une pagination permanente sous Windows 11 avec Teams et un navigateur (16 Go sont le minimum raisonnable en 2026), et un SSD QLC de 256 Go se remplit et ralentit vite.</li>
  <li>Entre B et C, la quantité de mémoire est identique, mais la configuration diffère : <strong>deux barrettes de 8 Go fonctionnent en double canal</strong>, ce qui double la bande passante et profite directement à la puce graphique intégrée qui pilote les deux écrans. L'offre B, avec une seule barrette, fonctionne en simple canal.</li>
  <li>La gamme <strong>vPro</strong> apporte la gestion à distance du matériel et une sécurité renforcée, utiles dans un parc d'entreprise.</li>
  <li>Le SSD TLC de 512 Go en PCIe 4.0 offre des IOPS élevées et une capacité suffisante, les données étant sur le serveur de fichiers ; un modèle PCIe 5.0 n'apporterait rien de perceptible en bureautique.</li>
  <li>Point de vigilance : l'offre C n'a plus d'emplacement libre. Pour passer à 32 Go, il faudra remplacer les deux barrettes. C'est acceptable pour un usage bureautique ; à défaut, demander une variante 2 × 16 Go.</li>
  <li>À vérifier dans tous les cas : TPM 2.0 et démarrage sécurisé, exigés par Windows 11 (m01-c03).</li>
</ul>
<p><strong>Demande 2 : refus en l'état, ou validation conditionnelle.</strong> Sur ARM64, les applications x86 sont émulées (Prism), mais <strong>les pilotes et les composants noyau ne s'émulent pas</strong>. Il faut vérifier, avant tout achat, la disponibilité d'une version ARM64 native pour : le client VPN, l'antivirus ou l'EDR, l'agent de gestion du parc, le pilote de l'imprimante USB et celui du lecteur de cartes conducteur. Si un seul manque, le poste est inutilisable en déplacement : c'est exactement le cas réel du directeur commercial décrit dans le cours. L'alternative est un portable x86-64 basse consommation (suffixe U ou V), qui offre une bonne autonomie sans risque de compatibilité.</p>
<p><strong>Demande 3 : refus, pour deux raisons.</strong></p>
<ul>
  <li>« DDR5 avec ECC » sur un poste grand public désigne presque toujours l'<strong>ECC interne aux puces</strong> (on-die ECC), présente sur toute DDR5 : elle ne protège pas le transfert vers le processeur et ne signale rien au système. Ce n'est pas de la mémoire ECC. La vraie ECC exige des barrettes ECC, un processeur et une carte mère qui la gèrent.</li>
  <li>Des disques <strong>SMR</strong> dans une grappe RAID peuvent rendre une reconstruction interminable, car leurs écritures aléatoires sont très lentes. Pour un NAS, on exige des disques <strong>CMR</strong> de gamme NAS, conçus pour fonctionner en continu et en grappe.</li>
</ul>
<p>Proposition : un NAS du commerce, ou un petit serveur avec mémoire ECC, équipé de disques CMR pour NAS ; le dimensionnement du RAID est traité au chapitre m01-c05.</p>
<p><strong>Erreurs fréquentes</strong> : départager B et C sur le seul nombre de gigaoctets ; valider le portable ARM parce que « Office fonctionne » ; prendre l'argument « DDR5 ECC » au pied de la lettre.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quel gain de performance apporte généralement le multithreading simultané (SMT, Hyper-Threading) par rapport au même cœur sans SMT ?", choix: ["Entre 10 et 30 % selon les applications", "Exactement le double", "Aucun : il ne sert qu'à économiser de l'énergie", "Entre 50 et 80 %"], bonne: 0, explication: "Le SMT exploite les unités de calcul laissées inoccupées pendant qu'un thread attend une donnée : le gain se situe généralement entre 10 et 30 %. Le cœur ne double pas sa puissance, et le SMT n'est pas une fonction d'économie d'énergie." },
      { q: "L'inventaire d'une station de CAO indique 24 cœurs et 24 processeurs logiques pour un Core Ultra 9 285K. Qu'en concluez-vous ?", choix: ["L'Hyper-Threading est désactivé dans l'UEFI, il faut l'activer", "C'est normal pour un Core Ultra de série 200", "La commande d'inventaire est erronée", "Le processeur est défectueux"], bonne: 1, explication: "Les Core Ultra de série 200 (Arrow Lake, Lunar Lake) ne proposent plus d'Hyper-Threading : un 285K affiche 24 cœurs et 24 threads. Il n'y a rien à activer, la commande est juste et le processeur fonctionne normalement." },
      { q: "Un utilisateur se plaint : son portable fin « à 4,8 GHz » est lent pendant les longs exports comptables de fin de mois. Quelle explication est la plus probable ?", choix: ["Le processeur est en panne", "Windows limite toujours la fréquence à la valeur de base pour économiser la batterie", "Sous charge prolongée, le refroidissement impose une fréquence plus basse", "Le portable n'a pas assez de cœurs pour atteindre 4,8 GHz"], bonne: 2, explication: "La fréquence turbo est ponctuelle et dépend de la température et de l'alimentation. Dans un châssis fin, c'est le refroidissement qui décide sous charge prolongée. Windows ne bloque pas la fréquence à la valeur de base, et le nombre de cœurs ne détermine pas la fréquence maximale." },
      { q: "Le directeur commercial reçoit un portable Snapdragon X. Office et Teams fonctionnent, mais pas le client VPN de l'entreprise, disponible seulement en x86-64. Pourquoi ?", choix: ["Office est plus léger que le client VPN", "Le processeur ARM est moins puissant et ne peut pas chiffrer le trafic du VPN", "Il manque une mise à jour de Windows 11", "Les pilotes d'un VPN ne s'émulent pas : il faut une version ARM64"], bonne: 3, explication: "Windows 11 sur ARM émule les applications x86 (Prism), mais un pilote ne s'émule pas. Un client VPN, un antivirus ou un pilote d'imprimante installent des composants noyau : il leur faut une version ARM64. Ce n'est ni une question de puissance ni une mise à jour manquante." },
      { q: "Quelle est la bande passante théorique de deux barrettes DDR4-3200 en double canal ?", choix: ["25,6 Go/s", "51,2 Go/s", "6,4 Go/s", "409,6 Go/s"], bonne: 1, explication: "Un canal de 64 bits transfère 8 octets : 3 200 MT/s × 8 = 25,6 Go/s par canal, soit 51,2 Go/s pour deux canaux. 25,6 Go/s correspond à un seul canal ; 409,6 Go/s résulterait d'une multiplication par 64 bits au lieu de 8 octets, puis par deux." },
      { q: "Une fiche commerciale de poste grand public annonce « mémoire DDR5 avec ECC ». Que faut-il comprendre ?", choix: ["Presque toujours l'ECC interne aux puces de toute DDR5, pas la vraie ECC", "Le poste corrige et consigne toutes les erreurs mémoire comme un serveur", "La mémoire est de type RDIMM", "Le poste accepte indifféremment de la DDR4 et de la DDR5"], bonne: 0, explication: "L'on-die ECC de la DDR5 corrige des erreurs à l'intérieur de la puce, mais ne protège pas le transfert vers le processeur et ne signale rien au système. La vraie ECC exige barrettes, processeur et carte mère compatibles. Les RDIMM sont des barrettes de serveur, et DDR4 et DDR5 sont incompatibles." },
      { q: "Un poste sans carte graphique dédiée, équipé d'une seule barrette de 16 Go, saccade sur deux écrans. Un emplacement mémoire est libre. Quelle action est la plus efficace ?", choix: ["Remplacer la barrette par une barrette de 32 Go", "Activer le profil XMP dans l'UEFI", "Ajouter une barrette identique pour passer en double canal", "Augmenter la taille du fichier d'échange sur le SSD du poste"], bonne: 2, explication: "La puce graphique intégrée utilise la RAM comme mémoire vidéo : le double canal double la bande passante disponible. Une barrette unique de 32 Go resterait en simple canal. En entreprise, les profils XMP restent désactivés, et le fichier d'échange ne joue pas sur la fluidité de l'affichage." },
      { q: "Pourquoi un ancien poste équipé d'un disque dur met-il plusieurs minutes à démarrer, alors que son débit séquentiel atteint 200 Mo/s ?", choix: ["Parce que le débit séquentiel d'un disque dur baisse avec l'âge", "Parce qu'un disque dur ne fournit qu'environ 100 à 200 IOPS", "Parce que le disque dur utilise l'interface NVMe", "Parce que Windows désactive le cache du disque dur au démarrage"], bonne: 1, explication: "Le démarrage de Windows et l'ouverture des applications reposent sur des accès aléatoires de petits blocs : c'est l'indicateur IOPS qui gouverne, et un disque dur en offre environ mille fois moins qu'un SSD. Un disque dur n'utilise jamais NVMe, et le débit séquentiel n'est pas en cause." },
      { q: "Vous installez un SSD NVMe PCIe 5.0 dans le port M.2 PCIe 4.0 d'un poste. Que se passe-t-il ?", choix: ["Le SSD n'est pas reconnu", "Le SSD fonctionne au débit du PCIe 5.0", "Le port M.2 est endommagé", "Le SSD fonctionne, au débit du PCIe 4.0"], bonne: 3, explication: "Les générations PCIe sont rétrocompatibles : le SSD fonctionne, mais plafonne au débit du PCIe 4.0 (environ 7,9 Go/s en x4). Il n'y a ni incompatibilité ni dommage, mais pas non plus de gain de débit." },
      { q: "Un SSD de 1 To est garanti 5 ans pour 600 TBW. Quelle est son endurance en DWPD ?", choix: ["0,33 DWPD", "3 DWPD", "1,2 DWPD", "120 DWPD"], bonne: 0, explication: "DWPD = TBW ÷ (capacité en To × 365 × années) = 600 ÷ (1 × 365 × 5) ≈ 0,33, soit environ 330 Go d'écriture par jour pendant cinq ans. 120 est le résultat de 600 ÷ 5 sans tenir compte des jours. Pour ce disque de 1 To garanti 5 ans, 1,2 DWPD correspondrait à 1,2 × 365 × 5 = 2 190 TBW et 3 DWPD à 5 475 TBW, des valeurs de SSD de serveur bien supérieures aux 600 TBW annoncés." },
      { q: "Le disque dur d'un poste affiche le verdict SMART « PASSED », mais l'attribut 197 (Current Pending Sector) vaut 16. Que faites-vous ?", choix: ["Rien, puisque le verdict global est PASSED", "Une défragmentation complète pour déplacer les données hors des secteurs défectueux", "Sauvegarder immédiatement les données et planifier le remplacement du disque", "Désactiver la surveillance SMART"], bonne: 2, explication: "Un attribut 197 supérieur à 0 signale des secteurs illisibles en attente de réallocation : on sauvegarde immédiatement. Le verdict global ne bascule qu'au franchissement de seuils très tolérants, un disque peut afficher PASSED jusqu'à sa mort. La défragmentation ajouterait des lectures et écritures sur un disque fragile." },
      { q: "Sur un SSD NVMe, quel indicateur SMART doit valoir 0, toute autre valeur signalant un problème (réserve épuisée, température, passage en lecture seule) ?", choix: ["Percentage Used", "Power On Hours", "Available Spare", "Critical Warning"], bonne: 3, explication: "Critical Warning doit valoir 0. Percentage Used estime l'usure (de 0 à plus de 100 %), Power On Hours compte les heures de fonctionnement et Available Spare indique la réserve restante, normalement proche de 100 %." },
      { q: "La commande fsutil behavior query DisableDeleteNotify renvoie « NTFS DisableDeleteNotify = 0 ». Qu'en déduisez-vous ?", choix: ["TRIM est désactivé : il faut l'activer", "TRIM est actif", "Le disque n'est pas un SSD", "La défragmentation est désactivée"], bonne: 1, explication: "La question posée est « la notification de suppression est-elle désactivée ? » : 0 signifie non, donc TRIM est actif. La commande ne dit rien du type de disque ni de la défragmentation." },
      { q: "Pour le NAS de sauvegarde de l'agence, monté en RAID, un fournisseur propose des disques durs SMR de bureau moins chers. Que répondez-vous ?", choix: ["Accepter : SMR et CMR sont équivalents", "Exiger des disques CMR de gamme NAS", "Accepter à condition de les formater en NTFS", "Remplacer tous les disques par des SSD QLC"], bonne: 1, explication: "L'enregistrement en tuiles (SMR) rend les écritures aléatoires très lentes, ce qui pénalise fortement la reconstruction d'une grappe. Un NAS exige des disques CMR prévus pour fonctionner en continu et en grappe. Le système de fichiers n'y change rien, et des SSD QLC sont peu endurants et coûteux pour une cible de sauvegarde." }
    ]
  },
  tp: {
    titre: "Relever et interpréter processeur, mémoire et stockage",
    duree: "1 h 30",
    objectif: "Relever les caractéristiques du processeur, de la mémoire et du stockage d'un poste réel et d'une machine virtuelle Debian, calculer la bande passante mémoire, vérifier TRIM et l'état SMART, puis rédiger une fiche de diagnostic argumentée.",
    materiel: [
      "Votre poste sous Windows 10 ou 11 (machine hôte), avec un compte pouvant ouvrir une console PowerShell en administrateur",
      "La machine virtuelle Debian 13 DEB-INVENTAIRE créée au TP du chapitre m01-c01 (VirtualBox 7 ou Hyper-V), ou une VM Debian 13 équivalente",
      "La fiche technique du processeur et, si possible, celle du SSD de l'hôte (site du constructeur)",
      "Un tableur ou un éditeur de texte pour la fiche de diagnostic"
    ],
    etapes: [
      { titre: "Identifier le processeur de l'hôte", html: `
<p>Dans une console PowerShell (sans droits particuliers) :</p>
<pre><code class="lang-powershell">Get-CimInstance Win32_Processor | Select-Object Name, NumberOfCores, NumberOfLogicalProcessors</code></pre>
<p>Résultat obtenu sur un portable équipé d'un Core Ultra 7 155H :</p>
<pre class="terminal">Name                           NumberOfCores NumberOfLogicalProcessors
----                           ------------- -------------------------
Intel(R) Core(TM) Ultra 7 155H            16                        22</pre>
<p>Ouvrez ensuite le Gestionnaire des tâches (<kbd>Ctrl</kbd> + <kbd>Maj</kbd> + <kbd>Échap</kbd>), onglet <strong>Performance</strong>, <strong>Processeur</strong>, et relevez « Cœurs », « Processeurs logiques » et la vitesse de base. Répondez dans votre fiche :</p>
<ul>
  <li>Le processeur utilise-t-il le SMT sur tous ses cœurs, une partie seulement, ou pas du tout ?</li>
  <li>Décodez sa référence (gamme, niveau, génération ou série, suffixe).</li>
  <li>Dans la fiche du constructeur, relevez la puissance de base et la puissance turbo maximale (ou le TDP chez AMD), et la présence d'un NPU.</li>
</ul>` },
      { titre: "Relever la mémoire et calculer sa bande passante", html: `
<pre><code class="lang-powershell">Get-CimInstance Win32_PhysicalMemory | Select-Object DeviceLocator, Capacity, Speed, PartNumber, SMBIOSMemoryType
(Get-CimInstance Win32_PhysicalMemoryArray).MemoryDevices</code></pre>
<p>Résultat obtenu sur le même portable (la référence est complétée par des espaces, d'où la largeur de la colonne) :</p>
<pre class="terminal">DeviceLocator                 Capacity Speed PartNumber           SMBIOSMemoryType
-------------                 -------- ----- ----------           ----------------
Controller0-ChannelA-DIMM0 17179869184  5600 CT16G56C46S5.M8G1                  34
Controller1-ChannelA-DIMM0 17179869184  5600 CT16G56C46S5.M8G1                  34

2</pre>
<p>Pour votre poste, déterminez :</p>
<ul>
  <li>la génération (26 = DDR4, 34 = DDR5) et la capacité de chaque barrette en Go (divisez <code>Capacity</code> par 1 073 741 824) ;</li>
  <li>le nombre de canaux utilisés (barrettes réparties sur deux canaux ou deux contrôleurs, ou une seule barrette) ;</li>
  <li>la bande passante théorique : <code>Speed</code> × 8 octets × nombre de canaux. Exemple ci-dessus : 5 600 × 8 × 2 = 89 600 Mo/s, soit 89,6 Go/s ;</li>
  <li>le nombre d'emplacements libres.</li>
</ul>
<p>Dans le Gestionnaire des tâches, onglet Performance, Mémoire, relevez la mémoire utilisée, la valeur « Validée » et les « Emplacements utilisés ». Une utilisation durablement supérieure à 85 à 90 % signale un manque de mémoire.</p>` },
      { titre: "Relever les disques de l'hôte et leur état", html: `
<pre><code class="lang-powershell">Get-PhysicalDisk | Select-Object FriendlyName, MediaType, BusType, Size</code></pre>
<pre class="terminal">FriendlyName                   MediaType BusType          Size
------------                   --------- -------          ----
NVMe Micron_2400_MTFDKBA512QFM SSD       NVMe     512110190592
NVMe CT1000P3SSD8              SSD       NVMe    1000204886016
WD My Passport 2626            HDD       USB     1000170586112</pre>
<p>Lancez ensuite la lecture des compteurs de fiabilité, d'abord dans une console <strong>sans</strong> droits d'administration :</p>
<pre><code class="lang-powershell">Get-PhysicalDisk | Get-StorageReliabilityCounter |
    Select-Object DeviceId, Temperature, Wear, PowerOnHours, ReadErrorsUncorrected</code></pre>
<p>Vous obtenez une erreur dont le message est « L’accès à une ressource CIM n’était pas disponible pour le client. » : ces compteurs exigent une console ouverte <strong>en administrateur</strong>. Relancez la commande dans une telle console. Selon le disque et son pilote, certaines colonnes restent vides : notez celles qui sont renseignées. <code>Wear</code> correspond à l'usure en pourcentage (l'équivalent du « Percentage Used » des SSD NVMe).</p>` },
      { titre: "Vérifier TRIM sous Windows", html: `
<p>Dans une invite de commandes ou une console PowerShell :</p>
<pre><code class="lang-powershell">fsutil behavior query DisableDeleteNotify</code></pre>
<pre class="terminal">NTFS DisableDeleteNotify = 0   (Autorise l’envoi d'opérations TRIM au dispositif de stockage)
ReFS DisableDeleteNotify = 0   (Autorise l’envoi d'opérations TRIM au dispositif de stockage)</pre>
<p>La valeur 0 signifie que TRIM est <strong>actif</strong>. Dans une console PowerShell en administrateur, lancez une optimisation manuelle du volume système ; elle envoie un TRIM global au SSD et ne défragmente rien :</p>
<pre><code class="lang-powershell">Optimize-Volume -DriveLetter C -ReTrim -Verbose</code></pre>
<p>Ouvrez enfin l'outil « Défragmenter et optimiser les lecteurs » (<code>dfrgui</code>) : vérifiez que le type de support indiqué pour le volume C: est bien « Disque SSD » et relevez la date de la dernière optimisation. Notez aussi le taux de remplissage du volume : au-delà de 85 à 90 %, un SSD ralentit.</p>` },
      { titre: "Relever la configuration de la machine virtuelle", html: `
<p>Démarrez la VM Debian, connectez-vous puis exécutez :</p>
<pre><code class="lang-bash">LC_ALL=C lscpu | grep -E "Model name|Thread|Core|Socket"   # LC_ALL=C : libellés en anglais
LC_ALL=C free -h
lsblk -o NAME,SIZE,ROTA,TRAN,MODEL</code></pre>
<p>Exemple représentatif dans une VM VirtualBox à deux processeurs virtuels et 2 Go de mémoire (après l'étape 6 du TP m01-c01, vous verrez environ 2,9 Gi et le disque <code>sdb</code> de 5 Go en plus) :</p>
<pre class="terminal">Model name:                           Intel(R) Core(TM) Ultra 7 155H
Thread(s) per core:                   1
Core(s) per socket:                   2
Socket(s):                            1
               total        used        free      shared  buff/cache   available
Mem:           1.9Gi       412Mi       1.3Gi       2.1Mi       327Mi       1.5Gi
Swap:          975Mi          0B       975Mi
NAME     SIZE ROTA TRAN MODEL
sda       20G    1 sata VBOX HARDDISK
├─sda1    19G    1
├─sda2     1K    1
└─sda5   975M    1
sr0     1024M    1 ata  VBOX CD-ROM</pre>
<p>Comparez avec l'hôte : la VM voit le <strong>vrai modèle</strong> de processeur, mais seulement les processeurs virtuels qui lui sont attribués (un thread par cœur virtuel). Son disque virtuel est annoncé comme rotatif (<code>ROTA</code> = 1) alors qu'il est stocké sur un SSD de l'hôte : c'est le réglage par défaut du contrôleur virtuel.</p>` },
      { titre: "Tenter une lecture SMART et un TRIM dans la VM", html: `
<pre><code class="lang-bash">sudo apt install -y smartmontools
sudo smartctl -i /dev/sda
sudo smartctl -H /dev/sda
systemctl status fstrim.timer
sudo fstrim -av</code></pre>
<p>Observez et expliquez :</p>
<ul>
  <li><code>smartctl -i</code> identifie un disque « VBOX HARDDISK » (ou « Virtual Disk » sous Hyper-V) et signale que SMART n'est pas disponible : un disque <strong>virtuel</strong> n'a pas de compteurs physiques. Les compteurs SMART se lisent sur le matériel réel, depuis l'hôte (étape 3) ou un système démarré directement sur la machine.</li>
  <li><code>fstrim.timer</code> est-il actif (<code>active (waiting)</code>) ou inactif ? S'il est inactif, activez-le avec <code>sudo systemctl enable --now fstrim.timer</code>.</li>
  <li><code>fstrim -av</code> affiche, selon la configuration du disque virtuel, soit les volumes « rognés » avec la quantité libérée, soit un message indiquant que l'opération de suppression n'est pas prise en charge : par défaut, le disque virtuel n'annonce pas la fonction TRIM au système invité.</li>
</ul>` },
      { titre: "Rédiger la fiche de diagnostic", html: `
<p>Rassemblez vos relevés dans une fiche, telle que vous la joindriez à une demande de mise à niveau :</p>
<pre class="schema">Poste                  :
Processeur             : référence, cœurs / threads, SMT (oui / partiel / non), puissance de base
Mémoire                : ___ Go, DDR_, ___ MT/s, ___ barrette(s), canaux : ___, emplacements libres : ___
Bande passante calculée: ___ Go/s
Stockage               : modèle, type (HDD / SSD SATA / NVMe), capacité, remplissage du volume C: ___ %
État SMART             : usure (Wear) ___ %, heures ___, erreurs non corrigées ___
TRIM                   : actif / inactif (DisableDeleteNotify = _)
Endurance              : TBW constructeur ___ ; DWPD = TBW ÷ (capacité en To × 365 × années) = ___
Diagnostic             : composant limitant éventuel et justification
Recommandation         : action, coût estimé, priorité</pre>
<p>Si vous connaissez le TBW de votre SSD (fiche du constructeur), calculez son DWPD. Pour estimer le volume écrit par jour, divisez le volume écrit total (indiqué par l'outil du fabricant du SSD ou par CrystalDiskInfo) par le nombre de jours d'utilisation.</p>` }
    ],
    verification: [
      "Le nombre de cœurs et de threads de l'hôte est relevé et le mode SMT (total, partiel ou absent) est justifié",
      "La génération, la capacité et le nombre de canaux de la mémoire sont déterminés, et la bande passante théorique est calculée avec la formule MT/s × 8 × canaux",
      "Les compteurs Get-StorageReliabilityCounter ont été lus dans une console administrateur, et l'erreur obtenue sans ces droits est expliquée",
      "L'état de TRIM sous Windows est vérifié (DisableDeleteNotify = 0) et une optimisation ReTrim a été lancée sans erreur",
      "Les différences entre matériel réel et virtuel (processeur, disque annoncé rotatif, absence de SMART) sont expliquées",
      "La fiche de diagnostic est complète et se termine par une recommandation argumentée"
    ],
    pourAllerPlusLoin: `
<p>Installez CrystalDiskInfo sur l'hôte et comparez ses compteurs avec ceux de <code>Get-StorageReliabilityCounter</code> : volume total écrit, heures de fonctionnement, usure. Calculez la durée de vie restante de votre SSD au rythme actuel. Dans VirtualBox, explorez les options du disque virtuel qui permettent d'annoncer un support non rotatif avec la fonction TRIM, puis relancez <code>lsblk -o NAME,ROTA</code> et <code>fstrim -av</code> dans la VM : la colonne <code>ROTA</code> et le résultat changent-ils ? Notez précisément le réglage modifié dans votre fiche, car il dépend de la version de l'hyperviseur.</p>`
  }
});
