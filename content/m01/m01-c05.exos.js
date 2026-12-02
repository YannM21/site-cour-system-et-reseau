COURSE.registerExos({
  id: "m01-c05",
  exercices: [
    {
      titre: "Calculer capacités et tolérance aux pannes des niveaux RAID",
      niveau: 1,
      enonce: `
<ol>
  <li>Un serveur reçoit quatre disques durs de 4 To. Pour chacun des niveaux RAID 0, 5, 6 et 10, donnez la capacité utile en To, le nombre de pannes tolérées et la capacité affichée par Windows (en Tio, sous l'étiquette « To »).</li>
  <li>Un collègue a monté un RAID 5 avec trois disques de 4 To et un disque de 8 To « récupéré ». Quelle est la capacité utile ? Que devient le reste du disque de 8 To ?</li>
  <li>Les deux SSD M.2 de 480 Go qui portent le système de l'hyperviseur sont en RAID 1. Capacité utile ? Pourquoi un miroir et pas un RAID 0 ?</li>
  <li>Dans un RAID 10 de quatre disques (miroir 1 : disques A et B ; miroir 2 : disques C et D), deux disques tombent en panne. Dans quels cas les données sont-elles perdues ?</li>
</ol>`,
      correction: `
<ol>
  <li>Capacité utile avec n = 4 disques de t = 4 To ; Windows affiche des Tio (2<sup>40</sup> octets) sous l'étiquette « To » : on divise par environ 1,0995.
    <table>
      <thead><tr><th>Niveau</th><th>Calcul</th><th>Capacité utile</th><th>Affichée par Windows</th><th>Pannes tolérées</th></tr></thead>
      <tbody>
        <tr><td>RAID 0</td><td>n × t = 4 × 4</td><td>16 To</td><td>environ 14,55</td><td>Aucune</td></tr>
        <tr><td>RAID 5</td><td>(n − 1) × t = 3 × 4</td><td>12 To</td><td>environ 10,91</td><td>1</td></tr>
        <tr><td>RAID 6</td><td>(n − 2) × t = 2 × 4</td><td>8 To</td><td>environ 7,28</td><td>2, quels qu'ils soient</td></tr>
        <tr><td>RAID 10</td><td>(n / 2) × t = 2 × 4</td><td>8 To</td><td>environ 7,28</td><td>1 garantie, 2 si elles touchent des miroirs différents</td></tr>
      </tbody>
    </table>
  </li>
  <li>Tous les disques sont ramenés à la taille du plus petit : (4 − 1) × 4 = <strong>12 To</strong>. Les 4 To supplémentaires du disque de 8 To restent <strong>inutilisés</strong>. Le mélange n'apporte rien ; il faudra en outre remplacer ce disque par un modèle d'au moins 4 To en cas de panne.</li>
  <li><strong>480 Go</strong> utiles (environ 447 Gio affichés). Le système de l'hyperviseur doit survivre à la panne d'un SSD : le miroir la tolère, alors qu'en RAID 0 la perte d'un seul SSD rendrait le serveur inutilisable. Le RAID 1 est le niveau de référence pour les disques système.</li>
  <li>Les données sont perdues si les deux disques en panne appartiennent au <strong>même miroir</strong> (A et B, ou C et D) : la moitié des bandes n'existe plus nulle part. Si les pannes touchent un disque de chaque miroir (A et C, A et D, B et C, B et D), le volume survit, en mode dégradé. Sur les six combinaisons possibles de deux disques, deux sont fatales : d'où « 1 panne garantie, davantage si elles touchent des miroirs différents ».</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : croire que le RAID 10 tolère toujours deux pannes ; additionner les capacités de disques de tailles différentes ; s'inquiéter d'une « capacité manquante » qui n'est qu'une différence entre To et Tio.</p>`
    },
    {
      titre: "Lire l'état d'un RAID logiciel dégradé",
      niveau: 2,
      enonce: `
<p>Quelques mois après l'installation de ses nouveaux disques (choix étudié à l'exercice 5), le serveur de sauvegarde <code>SRV-SAV01</code> (Debian 13) utilise deux grappes <code>mdadm</code> : <code>md0</code> pour le système, sur deux SSD, et <code>md1</code> pour le dépôt de sauvegarde, sur six disques durs de 8 To. Un lundi matin, vous lisez :</p>
<pre class="terminal">$ cat /proc/mdstat
Personalities : [raid1] [raid6] [raid5] [raid4]
md1 : active raid6 sdc[0] sdd[1] sde[2] sdf[3] sdh[5]
      31255576576 blocks super 1.2 level 6, 512k chunk, algorithm 2 [6/5] [UUUU_U]
      bitmap: 12/59 pages [48KB], 65536KB chunk

md0 : active raid1 sda2[0] sdb2[1]
      467727360 blocks super 1.2 [2/2] [UU]
      bitmap: 1/4 pages [4KB], 65536KB chunk

unused devices: &lt;none&gt;

$ sudo mdadm --detail /dev/md1 | grep -E "Level|Array Size|State|Devices|removed|sync"
        Raid Level : raid6
        Array Size : 31255576576 (29.11 TiB 32.01 TB)
      Raid Devices : 6
     Total Devices : 5
             State : clean, degraded
    Active Devices : 5
   Working Devices : 5
    Failed Devices : 0
     Spare Devices : 0
    Number   Major   Minor   RaidDevice State
       0       8       32        0      active sync   /dev/sdc
       1       8       48        1      active sync   /dev/sdd
       2       8       64        2      active sync   /dev/sde
       3       8       80        3      active sync   /dev/sdf
       -       0        0        4      removed
       5       8      112        5      active sync   /dev/sdh</pre>
<ol>
  <li>Quel est l'état de chaque grappe ? Que signifient <code>[6/5]</code> et <code>[UUUU_U]</code> ?</li>
  <li>Vérifiez la capacité de <code>md1</code> par le calcul et expliquez les deux valeurs affichées entre parenthèses.</li>
  <li>Quelle protection reste-t-il à <code>md1</code> ? Si la grappe avait été en RAID 5, quelle serait la situation ?</li>
  <li>Décrivez les étapes du remplacement, de l'identification du disque à la fin de la reconstruction, et estimez la durée de celle-ci.</li>
  <li>Le disque a lâché vendredi soir. Pourquoi ne le découvre-t-on que lundi, et que faut-il corriger ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>md0</code> est <strong>sain</strong> : <code>[2/2] [UU]</code>, deux disques actifs sur deux. <code>md1</code> est <strong>dégradé</strong> : <code>[6/5]</code> signifie cinq disques actifs sur six attendus, et <code>[UUUU_U]</code> que le cinquième membre (position 4 en partant de 0) est absent ; <code>mdadm --detail</code> le confirme (<code>removed</code> en position 4, <code>State : clean, degraded</code>). Le service continue, à partir des données et des parités des autres disques.</li>
  <li>RAID 6 : (n − 2) × t = (6 − 2) × 8 = <strong>32 To</strong>. <code>mdadm</code> affiche 32.01 TB en unités décimales et 29.11 TiB en unités binaires : c'est la même capacité, exprimée en To et en Tio. L'écart minime avec 32 To vient de la taille exacte des disques et de l'espace réservé aux métadonnées.</li>
  <li>En RAID 6 dégradé d'un disque, <code>md1</code> tolère <strong>encore une panne</strong>, ou une erreur de lecture pendant la reconstruction : c'est précisément pour cela que le cours recommande le RAID 6 pour de gros disques durs. En RAID 5, la grappe n'aurait <strong>plus aucune protection</strong> : une seconde panne ou une erreur de lecture irrécupérable pendant la reconstruction, et le dépôt de sauvegarde serait perdu.</li>
  <li>Remplacement :
    <ol>
      <li>Identifier le disque manquant : comparer les numéros de série des disques présents (<code>sudo smartctl -i /dev/sdX</code>) à l'inventaire, ou consulter les messages du noyau (<code>sudo dmesg -T</code>) pour retrouver le nom du disque disparu, probablement <code>sdg</code>.</li>
      <li>Localiser physiquement le bon tiroir : faire clignoter son voyant depuis le BMC ou l'outil du contrôleur, vérifier le numéro d'emplacement et l'étiquette. Retirer un disque sain d'une grappe dégradée, c'est provoquer soi-même la seconde panne.</li>
      <li>Remplacer le disque à chaud par un modèle de capacité au moins égale (8 To, CMR de gamme NAS ou entreprise), demandé sous garantie si possible (m01-c04).</li>
      <li>Ajouter le nouveau disque à la grappe (<code>sudo mdadm /dev/md1 --add /dev/sdg</code>, commande mise en œuvre dans le TP) et suivre la reconstruction avec <code>cat /proc/mdstat</code>.</li>
      <li>Durée : un disque de 8 To relu à 150 Mo/s demande au moins 8 × 10<sup>12</sup> ÷ (150 × 10<sup>6</sup>) ≈ 53 300 secondes, soit <strong>environ 14,8 heures</strong> ; plus de 44 heures si les sauvegardes nocturnes ne laissent que 50 Mo/s à la reconstruction. Pendant ce temps, les disques restants, du même lot et du même âge, travaillent intensément.</li>
      <li>Vérifier le retour à <code>[6/6] [UUUUUU]</code> et documenter : numéros de série ancien et nouveau, date.</li>
    </ol>
  </li>
  <li>Aucune alerte n'est parvenue à un humain : la grappe n'est pas surveillée, ou ses alertes partent vers une boîte que personne ne lit. Une redondance que personne ne surveille ne protège que jusqu'à la première panne. Correction : faire remonter l'état des grappes et les alertes du BMC dans l'outil de supervision (module m14) et vérifier régulièrement les destinataires. Un <strong>disque de secours</strong> aurait aussi permis une reconstruction automatique dès vendredi soir.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : lire <code>[UUUU_U]</code> comme « le sixième disque est absent » (la numérotation commence à 0 et le tiret marque la cinquième position) ; croire que le RAID 6 dégradé n'offre plus aucune protection ; remplacer un disque sans l'avoir formellement identifié.</p>`
    },
    {
      titre: "Diagnostiquer un serveur à distance par son BMC",
      niveau: 2,
      enonce: `
<p>Nous sommes le 18 novembre 2026, en fin de journée. Depuis le poste d'administration, vous interrogez le BMC de <code>SRV-HV01</code>, joignable à l'adresse <code>10.10.99.21</code> du VLAN 99 ADMIN :</p>
<pre class="terminal">$ ipmitool -I lanplus -H 10.10.99.21 -U adm.dupont -a sel list
Password:
   1 | 11/02/2026 | 03:12:44 | Power Supply #0x62 | Power Supply AC lost | Asserted
   2 | 11/09/2026 | 14:30:05 | Memory #0x02 | Correctable ECC | Asserted
   3 | 11/12/2026 | 09:47:51 | Memory #0x02 | Correctable ECC | Asserted
   4 | 11/16/2026 | 22:05:13 | Memory #0x02 | Correctable ECC | Asserted
   5 | 11/18/2026 | 15:40:02 | Temperature #0x01 | Upper Non-critical going high | Asserted
   6 | 11/18/2026 | 16:55:37 | Temperature #0x01 | Upper Non-critical going high | Deasserted</pre>
<p>L'interface web du BMC précise : l'événement 1 concerne l'alimentation PSU2 ; les événements 2 à 4 concernent la barrette en emplacement B3 ; le capteur de l'événement 5 mesure la température d'entrée d'air, qui a atteint 31 °C. Par ailleurs, un collègue vous signale qu'il ouvre aussi l'interface du BMC depuis son poste du VLAN 20 UTILISATEURS, « c'est plus pratique ».</p>
<ol>
  <li>Interprétez chaque événement et classez-les par priorité.</li>
  <li>Le serveur fonctionne normalement. Pourquoi faut-il pourtant agir sur l'alimentation ?</li>
  <li>Que faites-vous pour la barrette B3, et avec quels éléments ?</li>
  <li>Quel est le problème soulevé par le collègue ? Que corrigez-vous, et quelles autres vérifications de sécurité faites-vous sur ce BMC ?</li>
  <li>Pourquoi l'option <code>-a</code> est-elle utilisée dans la commande ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <table>
      <thead><tr><th>Événement</th><th>Interprétation</th><th>Priorité</th></tr></thead>
      <tbody>
        <tr><td>1</td><td>PSU2 a perdu son alimentation secteur depuis le 2 novembre : le serveur ne tient plus que sur PSU1.</td><td>Haute</td></tr>
        <tr><td>2 à 4</td><td>Erreurs mémoire <strong>corrigées</strong> par l'ECC sur la barrette B3, de plus en plus rapprochées.</td><td>Haute</td></tr>
        <tr><td>5 et 6</td><td>Température d'entrée d'air au-dessus du seuil non critique pendant environ 1 h 15, puis revenue à la normale (<code>Deasserted</code>). 31 °C dépasse la plage recommandée de 18 à 27 °C.</td><td>Moyenne : à expliquer</td></tr>
      </tbody>
    </table>
  </li>
  <li>Les deux alimentations sont redondantes : la perte de l'une ne coupe pas le serveur, c'est leur rôle. Mais <strong>la redondance a disparu</strong> depuis seize jours : une panne de PSU1, ou de son circuit électrique, arrêterait l'hyperviseur et toutes les machines virtuelles. On vérifie d'abord la cause la plus simple, le câble ou le bandeau de prises (PDU B) sur lequel PSU2 est branchée, puis l'alimentation elle-même, remplaçable à chaud, sous garantie si elle est en cause.</li>
  <li>Une barrette qui accumule des erreurs corrigées <strong>annonce sa panne</strong> : il faut la faire remplacer avant qu'une erreur non corrigible n'arrête le serveur. On ouvre une demande de garantie en fournissant l'emplacement (B3), le journal SEL et le <strong>rapport de diagnostic complet</strong> collecté par le BMC, que le support du constructeur demande avant toute intervention. Le remplacement se planifie dans une fenêtre de maintenance, en respectant le guide de peuplement (barrette identique, même emplacement).</li>
  <li>Le BMC donne le contrôle total du serveur, sous le système d'exploitation : il ne doit être joignable <strong>que depuis le VLAN d'administration</strong>. Il faut bloquer, sur le pare-feu ou le routeur entre VLAN, tout accès depuis le VLAN 20 vers <code>10.10.99.0/24</code>, sauf depuis les postes d'administration autorisés. Autres vérifications : mot de passe d'usine changé, comptes nominatifs (comme <code>adm.dupont</code>) plutôt qu'un compte partagé, micrologiciel du BMC à jour, alertes envoyées vers la supervision. Le durcissement est traité au chapitre m13-c02.</li>
  <li><code>-a</code> fait demander le mot de passe de façon interactive (<code>Password:</code>) au lieu de l'écrire dans la commande, où il resterait dans l'historique du shell.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : négliger l'alimentation « puisque le serveur tourne » ; attendre la panne de la barrette ; considérer l'accès au BMC depuis le réseau des utilisateurs comme une simple commodité.</p>`
    },
    {
      titre: "Dimensionner l'onduleur de l'agence de Grenoble",
      niveau: 2,
      enonce: `
<p>Le local technique de l'agence de Grenoble reçoit une petite baie. Consommations mesurées : routeur <code>RT-GRE-01</code> 30 W, commutateur PoE qui alimente les téléphones et la borne Wi-Fi 190 W, NAS de sauvegarde locale 65 W, boîtier de l'opérateur 25 W. Le responsable exige une autonomie d'au moins 10 minutes à pleine charge, et l'arrêt propre du NAS avant l'épuisement des batteries.</p>
<table>
  <thead><tr><th>Modèle</th><th>Technologie</th><th>Puissance apparente</th><th>Puissance active</th><th>Autonomie à 310 W (courbe du constructeur)</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>Interactive</td><td>500 VA</td><td>300 W</td><td>sans objet</td></tr>
    <tr><td>B</td><td>Interactive</td><td>750 VA</td><td>450 W</td><td>7 min</td></tr>
    <tr><td>C</td><td>Interactive</td><td>1 000 VA</td><td>600 W</td><td>13 min</td></tr>
    <tr><td>D</td><td>Double conversion</td><td>1 000 VA</td><td>900 W</td><td>11 min</td></tr>
  </tbody>
</table>
<ol>
  <li>Calculez la puissance à couvrir avec une marge de 25 %.</li>
  <li>Un collègue propose le modèle A : « 500 VA, c'est plus que 390 W ». Que lui répondez-vous ?</li>
  <li>Quel modèle retenez-vous ? Justifiez par la puissance, l'autonomie et la technologie.</li>
  <li>Comment organisez-vous l'arrêt automatique du NAS, et quelle maintenance prévoyez-vous ?</li>
  <li>Quelle quantité de chaleur la climatisation du local doit-elle évacuer en continu ?</li>
</ol>`,
      correction: `
<ol>
  <li>30 + 190 + 65 + 25 = <strong>310 W</strong> ; avec 25 % de marge : 310 × 1,25 = <strong>387,5 W</strong>, soit environ 390 W.</li>
  <li>Il compare des grandeurs différentes. Un onduleur se dimensionne d'après sa <strong>puissance active en watts</strong>, et non d'après sa puissance apparente en voltampères, mise en avant dans les noms commerciaux. Le modèle A ne fournit que <strong>300 W</strong> : il ne couvre même pas la charge sans marge.</li>
  <li>
    <ul>
      <li>En puissance, les modèles B (450 W), C (600 W) et D (900 W) dépassent les 387,5 W.</li>
      <li>En autonomie, seuls C (13 min) et D (11 min) atteignent les 10 minutes exigées ; B est éliminé.</li>
      <li>La technologie interactive régule les variations de tension et est courante dans les petites baies de PME ; la double conversion, sans aucun temps de bascule, est la référence pour les serveurs.</li>
    </ul>
    Pour un local sans serveur critique, le modèle <strong>C</strong> répond au besoin avec la meilleure autonomie. Le modèle D se justifierait si l'agence hébergeait un serveur ou si l'alimentation électrique du bâtiment était de mauvaise qualité. Les deux choix sont défendables s'ils sont argumentés ; B et A ne le sont pas.</li>
  <li>Relier l'onduleur au NAS (en USB, ou par une carte de gestion réseau) et configurer sur le NAS l'arrêt ordonné à un seuil de charge restante, par exemple 50 %, au moyen du logiciel du constructeur de l'onduleur ou de NUT (<em>Network UPS Tools</em>). Maintenance : autotests réguliers avec alerte vers la supervision, test réel de coupure prévenu une fois par an, et date de remplacement des batteries (tous les trois à cinq ans) inscrite dans l'inventaire.</li>
  <li>La chaleur dégagée correspond pratiquement à toute la puissance électrique consommée : environ <strong>310 W en continu</strong>, été comme hiver. Une fenêtre ou un simple ventilateur ne suffisent pas ; une sonde de température reliée à la supervision est recommandée.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : comparer des VA à des W ; oublier la marge ; choisir sur la seule puissance sans lire la courbe d'autonomie ; installer l'onduleur sans configurer l'arrêt automatique.</p>`
    },
    {
      titre: "Auditer la salle serveur du siège et choisir le RAID du dépôt de sauvegarde",
      niveau: 3,
      enonce: `
<p>Le nouveau responsable informatique de Transports Durand vous demande un audit du local technique du siège. Vos constats :</p>
<ol>
  <li>Les deux alimentations de <code>SRV-HV01</code> sont branchées sur le bandeau de prises PDU A.</li>
  <li>Le port du BMC de <code>SRV-SAV01</code> est câblé sur un port du VLAN 20 UTILISATEURS ; son mot de passe est celui d'usine.</li>
  <li>Deux emplacements vides (2U), sans obturateurs, séparent le pare-feu de <code>SRV-HV01</code>.</li>
  <li>La climatisation est réglée à 16 °C ; aucune sonde de température n'est reliée à la supervision.</li>
  <li>Le dernier autotest de l'onduleur date de quatorze mois ; l'arrêt automatique est configuré pour <code>SRV-HV01</code> mais pas pour <code>SRV-SAV01</code>.</li>
  <li>Des cartons d'archives sont stockés au sol ; l'extincteur du local est à eau.</li>
  <li>Les cordons ne sont étiquetés qu'à une extrémité.</li>
  <li>Les alertes du contrôleur RAID de <code>SRV-HV01</code> sont envoyées à l'adresse d'un technicien parti il y a un an.</li>
  <li>La porte du local reste ouverte en journée « pour aérer ».</li>
</ol>
<p>Par ailleurs, <code>SRV-SAV01</code> va recevoir six disques durs CMR de 8 To pour son dépôt de sauvegarde. Le prestataire propose un RAID 5 « pour maximiser la capacité ». Enfin, le directeur demande s'il est encore utile de payer la copie externalisée des sauvegardes, « puisque tout est en RAID ».</p>
<ol>
  <li>Classez les constats par gravité (critique, important, à planifier) et proposez pour chacun l'action corrective.</li>
  <li>Comparez RAID 5, RAID 6 et RAID 10 pour les six disques de 8 To : capacité, pannes tolérées, risque pendant la reconstruction. Que recommandez-vous ?</li>
  <li>Rédigez en quelques lignes la réponse au directeur.</li>
</ol>`,
      correction: `
<p><strong>1. Classement des constats</strong></p>
<table>
  <thead><tr><th>Gravité</th><th>Constat</th><th>Action corrective</th></tr></thead>
  <tbody>
    <tr><td>Critique</td><td>2. BMC sur le VLAN utilisateurs, mot de passe d'usine</td><td>Recâbler sur le VLAN 99 ADMIN, changer le mot de passe, créer des comptes nominatifs, mettre à jour son micrologiciel. Quiconque sur le réseau des utilisateurs peut aujourd'hui prendre le contrôle du serveur.</td></tr>
    <tr><td>Critique</td><td>8. Alertes RAID vers une boîte abandonnée</td><td>Rediriger vers la supervision et une adresse de service, tester l'envoi, vérifier les destinataires régulièrement. C'est le scénario exact du cas réel du cabinet d'architectes : mode dégradé ignoré pendant des mois.</td></tr>
    <tr><td>Critique</td><td>9. Porte ouverte</td><td>Accès contrôlé (clé ou badge), liste nominative, registre des interventions : quiconque accède à un serveur peut le démarrer sur une clé USB ou emporter ses disques.</td></tr>
    <tr><td>Important</td><td>1. Deux alimentations sur le même PDU</td><td>Brancher une alimentation sur chaque bandeau (voies A et B), alimentés par deux circuits distincts ; sinon, la redondance ne protège pas contre la panne du bandeau ou du circuit.</td></tr>
    <tr><td>Important</td><td>5. Onduleur non testé, arrêt incomplet</td><td>Autotest immédiat puis mensuel avec alerte, configuration de l'arrêt ordonné de <code>SRV-SAV01</code>, test réel de coupure annuel prévenu, contrôle de l'âge des batteries.</td></tr>
    <tr><td>Important</td><td>6. Cartons et extincteur à eau</td><td>Vider le local de tout matériau combustible ; extincteur adapté aux feux électriques, à dioxyde de carbone, jamais à eau.</td></tr>
    <tr><td>Important</td><td>4. Climatisation à 16 °C sans sonde</td><td>Viser une température d'entrée des serveurs entre 18 et 27 °C (recommandations de l'ASHRAE), ce qui économise l'énergie ; installer une sonde reliée à la supervision, avec alerte vers l'astreinte.</td></tr>
    <tr><td>À planifier</td><td>3. Pas d'obturateurs</td><td>Poser des obturateurs : l'air chaud rejeté à l'arrière revient sinon vers l'avant des équipements.</td></tr>
    <tr><td>À planifier</td><td>7. Étiquetage partiel</td><td>Étiqueter chaque câble aux deux extrémités (équipement et port opposés), mettre à jour le plan de baie et le schéma de câblage.</td></tr>
  </tbody>
</table>
<p><strong>2. RAID du dépôt de sauvegarde</strong> (n = 6, t = 8 To)</p>
<table>
  <thead><tr><th>Niveau</th><th>Capacité utile</th><th>Pannes tolérées</th><th>Pendant la reconstruction</th></tr></thead>
  <tbody>
    <tr><td>RAID 5</td><td>(6 − 1) × 8 = 40 To</td><td>1</td><td>Plus aucune protection ; il faut relire sans faute 5 × 8 = 40 To</td></tr>
    <tr><td>RAID 6</td><td>(6 − 2) × 8 = 32 To</td><td>2, quels qu'ils soient</td><td>Tolère encore une panne ou une erreur de lecture</td></tr>
    <tr><td>RAID 10</td><td>(6 / 2) × 8 = 24 To</td><td>1 garantie, jusqu'à 3</td><td>Le miroir du disque perdu n'est plus protégé</td></tr>
  </tbody>
</table>
<p>Pendant une reconstruction en RAID 5, il faut lire 40 To, soit 3,2 × 10<sup>14</sup> bits. Avec la spécification d'un disque d'entrée de gamme prise au pied de la lettre (au plus une erreur irrécupérable pour 10<sup>14</sup> bits lus), on attend en moyenne 3,2 erreurs ; dans un modèle simple, la probabilité d'en rencontrer au moins une est d'environ 1 − e<sup>−3,2</sup> ≈ 96 %. Les disques réels font mieux que leur spécification, mais le risque reste trop élevé pour le dernier rempart de l'entreprise. La reconstruction d'un disque de 8 To dure en outre de 15 à plus de 44 heures selon la charge. <strong>Recommandation : RAID 6</strong>, 32 To utiles (environ 29,1 Tio affichés). Le RAID 10, plus performant en écriture, sacrifierait 8 To sans nécessité : un dépôt de sauvegarde écrit surtout de gros fichiers de manière séquentielle. Les disques doivent être en CMR, ce qui est le cas.</p>
<p><strong>3. Réponse au directeur</strong></p>
<blockquote><p>Le RAID protège contre une seule chose : la panne physique d'un ou deux disques. Il ne protège ni contre une suppression accidentelle, ni contre un rançongiciel qui chiffre les données, ni contre la corruption d'une base, ni contre le vol, l'incendie ou le dégât des eaux : dans tous ces cas, il réplique fidèlement et instantanément la catastrophe sur tous les disques. Seule une sauvegarde sur un autre support, dont une copie hors site et hors ligne ou immuable, permet de revenir en arrière. La copie externalisée doit donc être maintenue ; c'est la règle 3-2-1 présentée au chapitre m12-c01.</p></blockquote>
<p><strong>Erreurs fréquentes</strong> : classer l'étiquetage comme critique et le BMC exposé comme secondaire ; choisir le RAID 5 sur le seul critère de capacité ; présenter le RAID comme une sauvegarde.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Combien mesure une unité de hauteur (1U) dans une baie de serveurs ?", choix: ["1 pouce, soit 25,4 mm", "1,75 pouce, soit 44,45 mm", "19 pouces, soit 482,6 mm", "10 cm"], bonne: 1, explication: "L'unité de rack vaut 1,75 pouce, soit 44,45 mm : un serveur 2U mesure donc 88,9 mm de haut. 19 pouces est la largeur standard des équipements, pas une unité de hauteur ; 1 pouce et 10 cm ne correspondent à aucune norme de baie." },
      { q: "Un serveur possède deux alimentations enfichables à chaud. Comment les raccordez-vous ?", choix: ["Sur deux bandeaux alimentés par deux circuits distincts", "Les deux sur la même prise murale avec une multiprise", "Une seule branchée, l'autre gardée en secours dans un tiroir", "Les deux sur le même bandeau, pour simplifier le câblage"], bonne: 0, explication: "Chaque alimentation peut alimenter seule le serveur ; les brancher sur deux circuits distincts protège aussi contre la panne d'un bandeau, d'un disjoncteur ou d'un circuit. Sur le même bandeau ou la même prise, la redondance ne couvre que la panne de l'alimentation elle-même." },
      { q: "Le système de SRV-HV01 ne démarre plus et le serveur est à 50 km. Quelle fonction du BMC permet de le réinstaller à distance ?", choix: ["Le journal SEL", "Les alertes SNMP", "La console virtuelle et le média virtuel", "La mise à jour du micrologiciel du serveur depuis le BMC"], bonne: 2, explication: "La console virtuelle donne l'écran, le clavier et la souris du serveur dès le POST ; le média virtuel monte une image ISO comme si elle était insérée dans le serveur. Ensemble, ils permettent d'installer ou de réparer un système sans se déplacer. Le SEL et les alertes servent au diagnostic." },
      { q: "Sur quel réseau raccordez-vous le port dédié du BMC d'un serveur de Transports Durand ?", choix: ["Sur le VLAN 20 UTILISATEURS, pour que chacun puisse vérifier l'état du serveur", "Sur Internet, pour l'administrer depuis n'importe où", "Sur le VLAN 40 WIFI-INVITES", "Sur le VLAN 99 ADMIN, réservé à l'administration"], bonne: 3, explication: "Le BMC donne le contrôle total du serveur, sous le système d'exploitation : il ne doit jamais être joignable depuis Internet ni depuis le réseau des utilisateurs. On le place dans le VLAN d'administration (10.10.99.0/24), avec mot de passe changé et comptes nominatifs." },
      { q: "Quelle est la capacité utile de quatre disques de 4 To en RAID 5 ?", choix: ["16 To", "8 To", "12 To", "4 To"], bonne: 2, explication: "En RAID 5, la capacité utile vaut (n − 1) × t = 3 × 4 = 12 To ; l'équivalent d'un disque est consacré à la parité, répartie sur tous les disques. 16 To serait du RAID 0, 8 To du RAID 6 ou du RAID 10." },
      { q: "Dans un RAID 10 de quatre disques, deux disques tombent en panne et les données sont perdues. Que s'est-il passé ?", choix: ["Les deux disques appartenaient au même miroir", "Le RAID 10 ne tolère aucune panne", "Les deux disques appartenaient à des miroirs différents", "Le contrôleur n'avait pas de disque de secours"], bonne: 0, explication: "Le RAID 10 répartit les bandes sur des paires de disques en miroir : la perte des deux disques d'un même miroir fait disparaître la moitié des données. Avec des pannes sur des miroirs différents, le volume aurait survécu. Il tolère au moins une panne, et l'absence de disque de secours n'explique pas la perte." },
      { q: "Trois disques de 4 To et un disque de 8 To sont assemblés en RAID 5. Quelle est la capacité utile ?", choix: ["20 To", "12 To", "16 To", "15 To"], bonne: 1, explication: "Tous les disques sont ramenés à la taille du plus petit : (4 − 1) × 4 = 12 To, et 4 To du grand disque restent inutilisés. 20 To serait la somme brute, et 16 To résulterait d'un calcul qui ne retire pas l'équivalent d'un disque de parité." },
      { q: "Un volume RAID 5 de 12 To n'apparaît qu'avec environ 10,9 To dans l'Explorateur de Windows. Que se passe-t-il ?", choix: ["Un disque est en mode dégradé et sa capacité n'est plus comptée", "La parité occupe 1,1 To supplémentaire", "Le système de fichiers est corrompu", "Rien d'anormal : To décimaux contre Tio binaires"], bonne: 3, explication: "12 × 10 puissance 12 octets correspondent à environ 10,91 × 2 puissance 40 octets. Windows affiche des tébioctets en les appelant « To » : rien ne manque. La parité est déjà déduite dans les 12 To, et un mode dégradé ne réduit pas la capacité affichée." },
      { q: "Pour les machines virtuelles de l'hyperviseur, pourquoi préfère-t-on souvent le RAID 10 au RAID 5 ?", choix: ["Parce que le RAID 10 offre plus de capacité utile à nombre de disques égal", "Parce que le RAID 5 pénalise les petites écritures", "Parce que le RAID 5 ne fonctionne pas avec des SSD", "Parce que le RAID 10 remplace la sauvegarde"], bonne: 1, explication: "En RAID 5, modifier un petit bloc impose de relire puis de réécrire la parité, soit environ quatre opérations, six en RAID 6, contre deux en RAID 10. Les machines virtuelles écrivent beaucoup de petits blocs. Le RAID 10 offre au contraire moins de capacité, le RAID 5 fonctionne avec des SSD, et aucun RAID ne remplace une sauvegarde." },
      { q: "Un vendredi à 23 h, un disque d'une grappe tombe en panne ; la reconstruction démarre seule, sans intervention. Quel élément l'a permis ?", choix: ["Un disque de secours (hot spare) installé dans le serveur", "La carte de gestion à distance", "L'onduleur", "Le cache en écriture du contrôleur"], bonne: 0, explication: "Le disque de secours est installé mais inutilisé ; dès qu'un disque de la grappe tombe en panne, le contrôleur lance automatiquement la reconstruction dessus, sans attendre un technicien ni une pièce. Le BMC signale la panne mais ne reconstruit rien ; l'onduleur et le cache n'y jouent aucun rôle." },
      { q: "Pour un dépôt de sauvegarde sur six disques durs de 8 To, pourquoi recommande-t-on le RAID 6 plutôt que le RAID 5 ?", choix: ["Parce que le RAID 6 est plus rapide en écriture grâce à sa double parité", "Parce que le RAID 5 est limité à 2 To", "Parce qu'un RAID 5 en reconstruction n'a plus aucune protection", "Parce que le RAID 6 offre plus de capacité"], bonne: 2, explication: "La reconstruction relit tous les disques restants pendant de longues heures ; une erreur de lecture irrécupérable ou une seconde panne fait alors perdre un RAID 5. Le RAID 6 garde une protection pendant cette phase. Il est au contraire plus lent en écriture et offre moins de capacité, et le RAID 5 n'a pas de limite de 2 To." },
      { q: "Un rançongiciel chiffre les fichiers de SRV-FIC01, dont les disques sont en RAID 6. Que permet le RAID ?", choix: ["De restaurer les fichiers d'origine depuis les blocs de parité de la grappe", "De revenir à l'état d'avant l'attaque grâce au miroir", "D'isoler automatiquement les disques chiffrés", "Rien : le chiffrement a été répliqué sur tous les disques"], bonne: 3, explication: "Le RAID ne protège que contre la panne physique de disques. Il réplique fidèlement toute modification, y compris un chiffrement malveillant ou une suppression. Seule une sauvegarde sur un autre support, dont une copie hors ligne ou immuable et hors site, permet la restauration (règle 3-2-1, m12-c01)." },
      { q: "Quelle est la différence essentielle entre un NAS et un SAN ?", choix: ["Le NAS partage des fichiers, le SAN prête des volumes en mode bloc", "Le NAS est toujours plus rapide que le SAN", "Le SAN partage des dossiers aux postes des utilisateurs par SMB et NFS", "Il n'y en a aucune : ce sont deux noms du même équipement"], bonne: 0, explication: "Le NAS partage des fichiers : les postes y voient des dossiers. Le SAN prête des disques : les serveurs reçoivent des volumes qu'ils formatent comme des disques locaux. La vitesse dépend de l'équipement, pas de l'architecture." },
      { q: "La baie du siège consomme 1 090 W. Avec 25 % de marge, un onduleur « 1 500 VA » de facteur de puissance 0,9 convient-il ?", choix: ["Oui, car 1 500 VA dépassent largement 1 090 W", "Non : 1 350 W disponibles pour 1 363 W nécessaires", "Oui, à condition d'ajouter une extension de batteries", "On ne peut pas conclure sans connaître la marque"], bonne: 1, explication: "1 090 × 1,25 ≈ 1 363 W, alors que 1 500 VA × 0,9 = 1 350 W. On dimensionne en watts, pas en voltampères. Une extension de batteries allonge l'autonomie mais n'augmente pas la puissance que l'onduleur peut fournir." },
      { q: "Le local technique est climatisé à 16 °C « pour être tranquille ». Que conseillez-vous ?", choix: ["De descendre à 12 °C pour prolonger la vie des serveurs", "De couper la climatisation l'hiver", "De viser 18 à 27 °C à l'entrée des serveurs, avec une sonde", "D'ouvrir la porte du local pour économiser l'énergie de la climatisation"], bonne: 2, explication: "Les recommandations de l'ASHRAE situent la température d'entrée des serveurs entre 18 et 27 °C : maintenir 16 °C gaspille de l'énergie. Les serveurs dégagent de la chaleur été comme hiver, et une porte ouverte compromet la sécurité physique. Une sonde reliée à la supervision permet de réagir à une panne de climatisation." }
    ]
  },
  tp: {
    titre: "RAID logiciel avec mdadm : création, panne simulée et reconstruction",
    duree: "2 h",
    objectif: "Créer un RAID 5 logiciel avec disque de secours sur une machine virtuelle Debian 13, y stocker des données contrôlées par empreintes, simuler des pannes de disque, observer le mode dégradé et la reconstruction automatique, remplacer un disque, puis vérifier par l'expérience les formules de capacité des niveaux RAID.",
    materiel: [
      "Une machine virtuelle Debian 13 DEB-RAID (2 processeurs, 2 Go de RAM, disque système de 20 Go), sur VirtualBox 7 ou Hyper-V, avec un accès Internet par le réseau NAT",
      "Quatre disques virtuels supplémentaires de 2 Go chacun, à allocation dynamique",
      "Le compte administrateur de la VM (sudo)",
      "Aucune manipulation de ce TP ne se fait sur un poste ou un serveur réel"
    ],
    etapes: [
      { titre: "Ajouter quatre disques virtuels et les identifier", html: `
<p>VM arrêtée, ajoutez quatre disques virtuels dynamiques de 2 Go : avec VirtualBox, paramètres de la VM, <strong>Stockage</strong>, contrôleur SATA, « Ajouter un disque dur », « Créer » ; avec Hyper-V, dans une console PowerShell en administrateur :</p>
<pre><code class="lang-powershell">1..4 | ForEach-Object {
    New-VHD -Path "C:&#92;VM&#92;DEB-RAID-d$_.vhdx" -SizeBytes 2GB -Dynamic
    Add-VMHardDiskDrive -VMName 'DEB-RAID' -Path "C:&#92;VM&#92;DEB-RAID-d$_.vhdx"
}</code></pre>
<p>Démarrez la VM et identifiez les disques :</p>
<pre><code class="lang-bash">lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS</code></pre>
<p>Vous devez voir le disque système <code>sda</code> (20 Go, avec ses partitions) et quatre disques vides de 2 Go, normalement <code>sdb</code>, <code>sdc</code>, <code>sdd</code> et <code>sde</code>. <strong>Vérifiez ces noms avant chaque commande</strong> : s'ils diffèrent chez vous, adaptez toutes les commandes du TP. Une erreur de nom sur le disque système détruirait la VM.</p>` },
      { titre: "Créer un RAID 5 avec un disque de secours", html: `
<p>Installez <code>mdadm</code> sans ses paquets recommandés (qui ajouteraient un serveur de messagerie), puis créez la grappe : trois disques actifs et un disque de secours.</p>
<pre><code class="lang-bash">sudo apt update
sudo apt install -y --no-install-recommends mdadm
sudo mdadm --create /dev/md0 --level=5 --raid-devices=3 --spare-devices=1 /dev/sdb /dev/sdc /dev/sdd /dev/sde
cat /proc/mdstat</code></pre>
<p>Juste après la création, une synchronisation initiale calcule la parité ; suivez-la jusqu'à son terme (quelques dizaines de secondes sur des disques de 2 Go) :</p>
<pre><code class="lang-bash">watch -n 2 cat /proc/mdstat      # quitter avec Ctrl + C quand [3/3] [UUU] s'affiche
sudo mdadm --detail /dev/md0</code></pre>
<p>Exemple représentatif d'extrait de <code>mdadm --detail</code> une fois la synchronisation terminée :</p>
<pre class="terminal">        Raid Level : raid5
        Array Size : 4188160 (3.99 GiB 4.29 GB)
      Raid Devices : 3
     Total Devices : 4
             State : clean
    Active Devices : 3
   Working Devices : 4
    Failed Devices : 0
     Spare Devices : 1</pre>
<p>Vérifiez la formule du cours : (n − 1) × t = (3 − 1) × 2 Go, soit environ 4 Go ; le disque de secours n'apporte aucune capacité.</p>` },
      { titre: "Créer un système de fichiers et des données de contrôle", html: `
<pre><code class="lang-bash">sudo mkfs.ext4 /dev/md0
sudo mkdir -p /srv/raid
sudo mount /dev/md0 /srv/raid
sudo cp -r /usr/share/doc /srv/raid/
cd /srv/raid &amp;&amp; sudo find doc -type f -exec sha256sum {} + | sudo tee /root/empreintes.txt &gt; /dev/null
sudo wc -l /root/empreintes.txt
df -h /srv/raid</code></pre>
<p>Le fichier <code>/root/empreintes.txt</code> contient l'empreinte SHA-256 de chaque fichier copié : il permettra de prouver, après chaque panne simulée, que les données sont restées intactes. Le formatage et le montage des disques sont détaillés au chapitre m03-c05 ; ici, le montage n'est pas rendu permanent.</p>` },
      { titre: "Enregistrer la configuration de la grappe", html: `
<pre><code class="lang-bash">sudo mdadm --detail --scan | sudo tee -a /etc/mdadm/mdadm.conf
sudo update-initramfs -u
sudo systemctl reboot</code></pre>
<p>La ligne <code>ARRAY /dev/md0 ...</code> ajoutée à <code>/etc/mdadm/mdadm.conf</code> décrit la grappe par son identifiant unique (UUID) ; elle garantit que la grappe sera réassemblée sous le même nom au démarrage. Après le redémarrage, vérifiez puis remontez le volume :</p>
<pre><code class="lang-bash">cat /proc/mdstat
sudo mount /dev/md0 /srv/raid
cd /srv/raid &amp;&amp; sudo sha256sum -c --quiet /root/empreintes.txt &amp;&amp; echo "Données intactes"</code></pre>` },
      { titre: "Simuler une panne : mode dégradé et reconstruction automatique", html: `
<p>Déclarez le disque <code>sdc</code> défaillant, puis observez immédiatement :</p>
<pre><code class="lang-bash">sudo mdadm /dev/md0 --fail /dev/sdc
cat /proc/mdstat
sudo mdadm --detail /dev/md0 | grep -E "State|Rebuild|faulty|spare"</code></pre>
<p>Exemple représentatif pendant la reconstruction :</p>
<pre class="terminal">Personalities : [raid6] [raid5] [raid4]
md0 : active raid5 sdd[3] sde[4] sdc[1](F) sdb[0]
      4188160 blocks super 1.2 level 5, 512k chunk, algorithm 2 [3/2] [U_U]
      [=======&gt;.............]  recovery = 37.5% (785280/2094080) finish=0.1min speed=261760K/sec

unused devices: &lt;none&gt;</pre>
<p>Lisez : <code>sdc[1](F)</code> est marqué défaillant (<em>faulty</em>), la grappe fonctionne avec deux disques sur trois (<code>[3/2] [U_U]</code>), et la <strong>reconstruction a démarré seule</strong> sur le disque de secours <code>sde</code>. Pendant ce temps, vérifiez que les données restent accessibles :</p>
<pre><code class="lang-bash">cd /srv/raid &amp;&amp; sudo sha256sum -c --quiet /root/empreintes.txt &amp;&amp; echo "Données intactes"</code></pre>
<p>Attendez le retour à <code>[3/3] [UUU]</code>. Notez que la grappe n'a plus de disque de secours : <code>Spare Devices : 0</code>.</p>` },
      { titre: "Remplacer le disque défaillant", html: `
<p>On simule le remplacement physique : retrait du disque défaillant de la grappe, effacement de ses métadonnées RAID (comme s'il s'agissait d'un disque neuf), puis ajout :</p>
<pre><code class="lang-bash">sudo mdadm /dev/md0 --remove /dev/sdc
sudo mdadm --zero-superblock /dev/sdc
sudo mdadm /dev/md0 --add /dev/sdc
sudo mdadm --detail /dev/md0 | grep -E "State|Devices|spare"</code></pre>
<p>La grappe étant complète, le disque ajouté devient le <strong>nouveau disque de secours</strong> : <code>Spare Devices : 1</code>. C'est le fonctionnement décrit dans le cours : le disque remplacé prend le rôle du secours. Sur un serveur réel, on aurait d'abord identifié le bon tiroir en faisant clignoter son voyant.</p>` },
      { titre: "Deux pannes successives : jusqu'où la grappe tient-elle ?", html: `
<p>Déclarez <code>sdb</code> défaillant, attendez la fin de la reconstruction sur le secours <code>sdc</code> (<code>watch -n 2 cat /proc/mdstat</code>), puis déclarez <code>sdd</code> défaillant à son tour :</p>
<pre><code class="lang-bash">sudo mdadm /dev/md0 --fail /dev/sdb
watch -n 2 cat /proc/mdstat      # attendre [3/3] [UUU], puis Ctrl + C
sudo mdadm /dev/md0 --fail /dev/sdd
cat /proc/mdstat
sudo mdadm --detail /dev/md0 | grep -E "State|Spare Devices"</code></pre>
<p>La grappe est maintenant <code>clean, degraded</code>, en <code>[3/2]</code>, <strong>sans disque de secours</strong> : les données sont accessibles (vérifiez les empreintes), mais <strong>plus aucune protection ne subsiste</strong>. Une troisième panne détruirait le volume. Rétablissez la situation en remplaçant les deux disques comme à l'étape 6 :</p>
<pre><code class="lang-bash">for disque in /dev/sdb /dev/sdd; do
    sudo mdadm /dev/md0 --remove "$disque"
    sudo mdadm --zero-superblock "$disque"
    sudo mdadm /dev/md0 --add "$disque"
done
watch -n 2 cat /proc/mdstat      # attendre [3/3] [UUU] : un disque reconstruit, l'autre en secours</code></pre>
<p>Vérifiez une dernière fois les empreintes : malgré trois pannes successives, aucune donnée n'a été perdue, parce que chaque panne a été traitée avant la suivante.</p>` },
      { titre: "Comparer les capacités des niveaux RAID", html: `
<p>Démontez et supprimez la grappe, puis recréez successivement un RAID 10 et un RAID 6 avec les quatre disques. Ces commandes effacent le contenu de <code>md0</code>, ce qui est voulu ici.</p>
<pre><code class="lang-bash">cd / &amp;&amp; sudo umount /srv/raid
sudo mdadm --stop /dev/md0
sudo mdadm --zero-superblock /dev/sdb /dev/sdc /dev/sdd /dev/sde
sudo sed -i '/^ARRAY &#92;/dev&#92;/md0/d' /etc/mdadm/mdadm.conf     # retire la ligne de l'ancienne grappe

sudo mdadm --create /dev/md0 --level=10 --raid-devices=4 /dev/sdb /dev/sdc /dev/sdd /dev/sde
sudo mdadm --detail /dev/md0 | grep -E "Raid Level|Array Size"
sudo mdadm --stop /dev/md0
sudo mdadm --zero-superblock /dev/sdb /dev/sdc /dev/sdd /dev/sde

sudo mdadm --create /dev/md0 --level=6 --raid-devices=4 /dev/sdb /dev/sdc /dev/sdd /dev/sde
sudo mdadm --detail /dev/md0 | grep -E "Raid Level|Array Size"</code></pre>
<p>Si <code>mdadm</code> demande confirmation (« Continue creating array? »), répondez <code>y</code>. Complétez le tableau : RAID 5 sur 3 disques + 1 secours (étape 2), RAID 10 sur 4 disques, RAID 6 sur 4 disques. Avec quatre disques, RAID 6 et RAID 10 offrent la <strong>même capacité</strong>, (4 − 2) × 2 = (4 / 2) × 2 = 4 Go environ ; le RAID 6 tolère deux pannes quelles qu'elles soient, le RAID 10 écrit plus vite. Avec six disques, les capacités divergeraient : refaites le calcul pour six disques de 2 Go.</p>` },
      { titre: "Documenter la grappe comme sur un serveur réel", html: `
<p>Rédigez la fiche que vous placeriez dans la documentation du serveur pour la grappe RAID 6 finale :</p>
<pre class="schema">Serveur / grappe        : DEB-RAID / md0
Niveau RAID             :            disques : ___ × ___ Go          secours : ___
Capacité utile          : calcul ___ ; valeur affichée par mdadm ___
Pannes tolérées         :
Surveillance            : commande de contrôle, destinataire des alertes
Procédure de remplacement (dans l'ordre) :
  1. identifier le disque (nom, numéro de série, emplacement physique)
  2. ...
Vérification finale     : état attendu dans /proc/mdstat</pre>
<p>Terminez par deux phrases : pourquoi le disque de secours a permis de traverser trois pannes sans perte, et pourquoi cette grappe ne dispense pas de sauvegarder <code>/srv/raid</code>.</p>` }
    ],
    verification: [
      "La grappe RAID 5 md0 est créée avec trois disques actifs et un disque de secours, et sa capacité d'environ 4 Go est justifiée par la formule (n − 1) × t",
      "Après le passage de sdc en défaillant, /proc/mdstat montre [3/2] puis la reconstruction automatique sur le disque de secours, jusqu'à [3/3] [UUU]",
      "La commande sha256sum -c ne signale aucune erreur après chaque panne simulée",
      "Le disque retiré puis réintégré apparaît comme disque de secours (Spare Devices : 1)",
      "L'état degraded sans secours de l'étape 7 est observé et expliqué, puis la grappe est rétablie",
      "Les capacités mesurées des grappes RAID 10 et RAID 6 sur quatre disques sont relevées et comparées aux formules du cours",
      "La fiche de documentation de la grappe est complète"
    ],
    pourAllerPlusLoin: `
<p>Configurez la surveillance : dans <code>/etc/mdadm/mdadm.conf</code>, la directive <code>MAILADDR</code> désigne le destinataire des alertes envoyées par le mode surveillance de <code>mdadm</code> ; consultez la page de manuel (<code>man mdadm.conf</code>) et identifiez le service systemd qui assure cette surveillance sur votre version de Debian. Si vous disposez d'une VM Windows Server 2025 en évaluation, refaites l'exercice avec les espaces de stockage : un pool de quatre disques virtuels, puis un disque virtuel en miroir (<code>New-StoragePool</code>, <code>New-VirtualDisk -ResiliencySettingName Mirror</code>), et comparez la capacité obtenue avec celle d'un RAID 10. Enfin, calculez la durée de reconstruction d'un disque de 8 To à 150 Mo/s, puis à 50 Mo/s, et rapprochez-la des quelques secondes observées dans ce TP.</p>`
  }
});
