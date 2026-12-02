COURSE.registerChapter({
  id: "m12-c01",
  objectifs: [
    "Expliquer les menaces qui justifient une sauvegarde (panne, erreur humaine, rançongiciel, sinistre, obligation légale)",
    "Dresser la liste de ce qu'il faut sauvegarder dans une PME : données, systèmes, configurations, annuaire, bases de données",
    "Appliquer la règle 3-2-1 et vérifier qu'une architecture respecte la règle 3-2-1-1-0",
    "Définir et chiffrer un RPO (PMA) et un RTO (DMIA) pour une application à partir des besoins métier",
    "Concevoir un schéma de rétention GFS et calculer le nombre de jeux de sauvegarde conservés",
    "Rédiger les rubriques d'une politique de sauvegarde, y compris le chiffrement, la gestion des clés et les contraintes du RGPD"
  ],
  prerequis: [
    "Chapitre m01-c05 : serveurs, RAID et salle serveur",
    "Chapitre m10-c02 : notions d'Active Directory (domaine, contrôleur de domaine)",
    "Chapitre m11-c01 : notions de virtualisation et d'hyperviseur"
  ],
  cours: `
<h2>Introduction : la sauvegarde, dernière ligne de défense</h2>
<p>Un lundi matin, la comptable de Transports Durand appelle le support : le fichier Excel de suivi des factures fournisseurs, sur lequel elle travaille depuis trois ans, s'ouvre avec un message d'erreur. Le même jour, dans une autre entreprise, un rançongiciel a chiffré pendant la nuit l'ensemble des serveurs. Dans les deux cas, une seule question compte : <strong>peut-on revenir en arrière, jusqu'à quand, et en combien de temps ?</strong> La réponse ne s'improvise pas le jour de l'incident. Elle dépend de décisions prises des mois plus tôt : que sauvegarde-t-on, à quelle fréquence, où, combien de temps, et qui vérifie que cela fonctionne.</p>
<p>La sauvegarde est souvent présentée comme une tâche technique ingrate. C'est en réalité la <strong>dernière ligne de défense</strong> de l'entreprise : quand le pare-feu, l'antivirus, le RAID et la vigilance des utilisateurs ont échoué, il ne reste qu'elle. Le technicien systèmes et réseaux en est généralement le premier responsable opérationnel : il configure les tâches, surveille les rapports chaque matin, réalise les restaurations et signale les risques à sa hiérarchie.</p>
<p>Ce chapitre ouvre le module m12. Il pose la stratégie : les menaces, le périmètre, la règle 3-2-1, les objectifs RPO et RTO, la rétention, la politique écrite, le chiffrement et le RGPD. Les types de sauvegarde et les supports sont traités au chapitre m12-c02, les outils au chapitre m12-c03, la restauration et les plans de continuité au chapitre m12-c04.</p>

<h2>1. Pourquoi sauvegarder ?</h2>
<p>Une <strong>sauvegarde</strong> (<em>backup</em>) est une copie de données, conservée séparément de l'original, qui permet de restaurer ces données dans un état antérieur. Les deux mots importants sont « séparément » et « antérieur » : une copie qui partage le sort de l'original, ou qui reproduit instantanément ses modifications, n'est pas une sauvegarde. Cinq familles de menaces justifient l'effort.</p>
<h3>La panne matérielle</h3>
<p>Un disque dur finit toujours par tomber en panne ; un SSD aussi, souvent sans signe avant-coureur. Le RAID protège contre la perte d'un ou deux disques (voir m01-c05), mais pas contre la panne du contrôleur RAID qui corrompt la grappe, ni contre la destruction du serveur. La panne matérielle est la menace la mieux connue, et aujourd'hui l'une des moins fréquentes grâce à la redondance des serveurs.</p>
<h3>L'erreur humaine</h3>
<p>C'est la cause la plus fréquente des restaurations : un fichier supprimé, un dossier déplacé par glisser-déposer au mauvais endroit, un tableur écrasé par une ancienne version, une commande lancée sur le mauvais serveur. L'erreur peut aussi venir de l'administrateur : un script de purge mal testé, une mise à jour qui corrompt une base de données. Ces incidents sont souvent découverts tard, parfois plusieurs semaines après les faits : la <strong>profondeur d'historique</strong> (la rétention) compte alors autant que la fréquence.</p>
<h3>Le rançongiciel et la malveillance</h3>
<p>Un rançongiciel (<em>ransomware</em>) chiffre les données et exige une rançon pour les déchiffrer. Les groupes criminels actuels ne se contentent plus de chiffrer les postes : ils s'introduisent dans le réseau, obtiennent des droits d'administrateur du domaine, <strong>recherchent et détruisent les sauvegardes en ligne</strong>, exfiltrent des données pour faire pression, puis déclenchent le chiffrement, souvent une nuit de week-end. La sauvegarde doit donc être conçue en supposant qu'un attaquant disposant des droits d'administrateur tentera de l'effacer. C'est ce qui a fait évoluer la règle 3-2-1 vers la règle 3-2-1-1-0 présentée plus loin.</p>
<h3>Le sinistre</h3>
<p>Incendie, dégât des eaux, inondation, vol, coupure électrique prolongée : un sinistre détruit ou rend inaccessibles tous les équipements d'un site d'un seul coup, y compris les sauvegardes stockées dans la même pièce. Seule une copie <strong>hors site</strong> (<em>offsite</em>) y survit.</p>
<h3>Les obligations légales et contractuelles</h3>
<p>Certaines données doivent être conservées pendant des durées fixées par la loi : en France, les documents comptables et pièces justificatives pendant dix ans (Code de commerce), les doubles des bulletins de paie pendant cinq ans par l'employeur. Le RGPD impose par ailleurs de pouvoir « rétablir la disponibilité des données à caractère personnel et l'accès à celles-ci dans des délais appropriés en cas d'incident physique ou technique » (article 32). Enfin, la directive européenne NIS 2 cite explicitement la gestion des sauvegardes et la reprise après sinistre parmi les mesures de sécurité attendues des entités concernées ; un transporteur de marchandises comme Transports Durand n'est pas forcément visé directement, mais ses clients soumis à NIS 2 peuvent lui imposer des exigences comparables (voir m13-c06 pour le cadre réglementaire).</p>

<div class="callout cas"><strong>Cas réel</strong><p>Dans la nuit du 10 mars 2021, un incendie a détruit un bâtiment de centre de données d'OVHcloud à Strasbourg et endommagé un bâtiment voisin. Des milliers de sites et de serveurs ont été arrêtés. Les clients qui avaient choisi l'option de sauvegarde fournie par l'hébergeur, mais stockée dans le même campus, ont parfois perdu à la fois la production et la sauvegarde. Ceux qui disposaient d'une copie dans une autre région, ou chez un autre prestataire, ont pu redémarrer en quelques jours. La leçon est universelle : <strong>la sauvegarde qui partage le sort de l'original ne protège pas contre le sinistre</strong>, et confier ses serveurs au cloud ne dispense pas de réfléchir à l'emplacement de ses copies.</p></div>

<h2>2. Que sauvegarder ?</h2>
<p>La première étape d'une stratégie consiste à inventorier ce qui a de la valeur. On distingue cinq catégories, avec des méthodes différentes.</p>
<table>
  <thead><tr><th>Catégorie</th><th>Exemples chez Transports Durand</th><th>Particularités</th></tr></thead>
  <tbody>
    <tr><td>Données utilisateurs et métiers</td><td>Partages de <code>SRV-FIC01</code> (Comptabilité, Exploitation, Direction), documents scannés des lettres de voiture</td><td>Ce qui coûte le plus cher à recréer, souvent impossible à reconstituer</td></tr>
    <tr><td>Systèmes</td><td>Machines virtuelles de <code>SRV-HV01</code>, système de <code>SRV-LNX01</code> (Debian 13, application web interne de suivi des tournées sous nginx)</td><td>Une image complète accélère la reprise ; on peut aussi réinstaller, mais c'est plus long</td></tr>
    <tr><td>Configurations des équipements</td><td>Routeurs <code>RT-SIE-01</code> et <code>RT-GRE-01</code>, commutateurs <code>SW-SIE-01</code> à <code>03</code>, pare-feu <code>FW-SIE-01</code></td><td>Petits fichiers texte, souvent oubliés ; sans eux, reconfigurer un pare-feu prend des jours</td></tr>
    <tr><td>Annuaire</td><td>Active Directory sur <code>SRV-DC01</code> et <code>SRV-DC02</code>, DNS intégré</td><td>Sauvegarde de l'état du système ; une durée de validité limitée (voir m12-c03)</td></tr>
    <tr><td>Bases de données</td><td>Base du logiciel de gestion du transport (TMS), base de la comptabilité</td><td>Exigent une sauvegarde cohérente (applicative), jamais une simple copie des fichiers ouverts</td></tr>
  </tbody>
</table>
<p>Il faut y ajouter ce qui vit <strong>hors des serveurs de l'entreprise</strong> : messagerie et fichiers Microsoft 365 (que Microsoft ne sauvegarde pas au sens où on l'entend ici, voir m12-c03), applications en mode SaaS dont il faut au minimum pouvoir exporter les données, et la documentation d'exploitation elle-même, qui doit rester accessible quand tout le reste est en panne (voir m12-c04).</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Les données stockées sur les postes de travail (bureau, dossier Documents local, clé USB) échappent souvent aux sauvegardes des serveurs. La bonne réponse est organisationnelle autant que technique : rediriger les dossiers utilisateurs vers le serveur ou vers OneDrive par stratégie de groupe (voir m10-c05), et annoncer clairement aux utilisateurs que ce qui est stocké en local n'est pas sauvegardé.</p></div>

<h2>3. La règle 3-2-1 et ses évolutions</h2>
<h3>La règle de base</h3>
<p>La règle 3-2-1, popularisée dans les années 2000, reste le socle de toute stratégie :</p>
<ul>
  <li><strong>3 copies</strong> des données : l'original de production et deux sauvegardes. Deux copies indépendantes ont très peu de chances d'être perdues en même temps.</li>
  <li><strong>2 supports différents</strong> : par exemple un serveur de sauvegarde à disques et un stockage objet dans le cloud, ou des disques et des bandes. Un défaut propre à une technologie (série de disques défectueuse, bogue d'un micrologiciel) n'atteint pas les deux.</li>
  <li><strong>1 copie hors site</strong> : dans un autre bâtiment, une autre ville ou un cloud, pour survivre au sinistre.</li>
</ul>
<h3>La règle 3-2-1-1-0</h3>
<p>Face aux rançongiciels, les éditeurs et l'ANSSI recommandent d'aller plus loin. On ajoute deux exigences :</p>
<ul>
  <li><strong>1 copie hors ligne ou immuable</strong> : une copie qu'un attaquant ne peut ni modifier ni supprimer, même avec les droits d'administrateur. Hors ligne (<em>offline</em>, <em>air gap</em>) signifie physiquement déconnectée : bande éjectée, disque débranché et rangé. Immuable (<em>immutable</em>) signifie que le système de stockage refuse toute modification ou suppression avant une date d'expiration : verrouillage d'objets dans un stockage S3, référentiel Linux durci, support WORM (voir m12-c02).</li>
  <li><strong>0 erreur</strong> à la vérification : chaque sauvegarde est contrôlée (sommes de contrôle, rapport sans erreur) et des restaurations sont testées régulièrement. Une sauvegarde jamais testée n'a qu'une valeur supposée (voir m12-c04).</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 660 330" role="img" aria-label="Schéma de la règle 3-2-1-1-0 appliquée à Transports Durand : production, serveur de sauvegarde, cloud immuable, vérification">
    <text class="s-title" x="330" y="24" text-anchor="middle">Règle 3-2-1-1-0 chez Transports Durand</text>
    <rect class="s-box" x="20" y="50" width="180" height="110" rx="10"/>
    <text class="s-title" x="110" y="78" text-anchor="middle">Copie 1</text>
    <text class="s-text" x="110" y="100" text-anchor="middle">Production</text>
    <text class="s-small" x="110" y="120" text-anchor="middle">SRV-FIC01, VM, bases</text>
    <text class="s-small" x="110" y="138" text-anchor="middle">siège de Lyon</text>
    <rect class="s-accent" x="240" y="50" width="180" height="110" rx="10"/>
    <text class="s-title" x="330" y="78" text-anchor="middle">Copie 2</text>
    <text class="s-text" x="330" y="100" text-anchor="middle">SRV-SAV01</text>
    <text class="s-small" x="330" y="120" text-anchor="middle">Debian 13, 10.10.10.50</text>
    <text class="s-small" x="330" y="138" text-anchor="middle">autre salle du siège</text>
    <rect class="s-warm" x="460" y="50" width="180" height="110" rx="10"/>
    <text class="s-title" x="550" y="78" text-anchor="middle">Copie 3</text>
    <text class="s-text" x="550" y="100" text-anchor="middle">Stockage objet S3</text>
    <text class="s-small" x="550" y="120" text-anchor="middle">hors site, verrouillé</text>
    <text class="s-small" x="550" y="138" text-anchor="middle">30 jours (immuable)</text>
    <path class="s-line-accent" d="M200 105 H240 M420 105 H460"/>
    <rect class="s-ok" x="20" y="200" width="620" height="44" rx="8"/>
    <text class="s-text" x="330" y="227" text-anchor="middle">2 supports : disques locaux + stockage objet chez un hébergeur</text>
    <rect class="s-ok" x="20" y="260" width="300" height="50" rx="8"/>
    <text class="s-text" x="170" y="282" text-anchor="middle">1 hors site + 1 immuable</text>
    <text class="s-small" x="170" y="300" text-anchor="middle">la copie 3 remplit les deux rôles</text>
    <rect class="s-ok" x="340" y="260" width="300" height="50" rx="8"/>
    <text class="s-text" x="490" y="282" text-anchor="middle">0 erreur</text>
    <text class="s-small" x="490" y="300" text-anchor="middle">rapport quotidien + test mensuel</text>
  </svg>
  <figcaption>La règle 3-2-1-1-0 : trois copies, deux supports, une copie hors site, une copie hors ligne ou immuable, zéro erreur à la vérification.</figcaption>
</figure>
<div class="callout info"><strong>À savoir</strong><p>Une même copie peut satisfaire plusieurs critères : un stockage objet distant avec verrouillage est à la fois hors site et immuable. En revanche, une copie hors site mais modifiable (un NAS dans l'agence de Grenoble joignable avec un compte du domaine) ne protège pas contre un rançongiciel qui aurait compromis ce compte. Posez-vous toujours la question : « un administrateur du domaine malveillant pourrait-il effacer cette copie ? »</p></div>

<h2>4. RPO et RTO : traduire le besoin métier en chiffres</h2>
<h3>Deux questions à poser à la direction</h3>
<p>Une stratégie de sauvegarde ne se décide pas dans le bureau informatique : elle découle de ce que l'activité peut supporter. Deux indicateurs normalisés traduisent ce besoin.</p>
<ul>
  <li><strong>RPO</strong> (<em>Recovery Point Objective</em>), en français <strong>PMA</strong>, perte de données maximale admissible : la quantité de travail, exprimée en temps, que l'entreprise accepte de perdre. Un RPO de 24 heures signifie qu'on accepte de perdre une journée de saisie ; il impose au minimum une sauvegarde par jour.</li>
  <li><strong>RTO</strong> (<em>Recovery Time Objective</em>), en français <strong>DMIA</strong>, durée maximale d'interruption admissible : le temps maximal entre le début de l'incident et le retour du service. Un RTO de 4 heures impose que la détection, la décision, la préparation du matériel et la restauration elle-même tiennent en 4 heures.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 660 230" role="img" aria-label="Frise chronologique : dernière sauvegarde, incident, retour du service ; le RPO mesure la perte avant l'incident, le RTO la durée d'interruption après">
    <path class="s-line" d="M30 120 H630"/>
    <circle class="s-ok" cx="120" cy="120" r="10"/>
    <text class="s-text" x="120" y="96" text-anchor="middle">Dernière sauvegarde</text>
    <text class="s-small" x="120" y="152" text-anchor="middle">lundi 22 h 00</text>
    <circle class="s-warm" cx="340" cy="120" r="12"/>
    <text class="s-title" x="340" y="94" text-anchor="middle">Incident</text>
    <text class="s-small" x="340" y="152" text-anchor="middle">mardi 15 h 00</text>
    <circle class="s-accent" cx="560" cy="120" r="10"/>
    <text class="s-text" x="560" y="96" text-anchor="middle">Service rétabli</text>
    <text class="s-small" x="560" y="152" text-anchor="middle">mardi 18 h 30</text>
    <rect class="s-warm" x="120" y="175" width="220" height="34" rx="6"/>
    <text class="s-text" x="230" y="197" text-anchor="middle">Perte réelle : 17 h (RPO)</text>
    <rect class="s-accent" x="340" y="175" width="220" height="34" rx="6"/>
    <text class="s-text" x="450" y="197" text-anchor="middle">Interruption : 3 h 30 (RTO)</text>
  </svg>
  <figcaption>Le RPO regarde vers le passé (quelles données sont perdues), le RTO vers l'avenir (combien de temps le service est arrêté).</figcaption>
</figure>
<h3>Exemples chiffrés</h3>
<p>Prenons trois applications de Transports Durand et confrontons le besoin exprimé par les services à la réalité technique.</p>
<table>
  <thead><tr><th>Application</th><th>Besoin exprimé</th><th>RPO / RTO retenus</th><th>Conséquence technique</th></tr></thead>
  <tbody>
    <tr><td>TMS (planification des tournées, base de données)</td><td>« Sans le TMS, les 25 camions ne partent pas le matin. »</td><td>RPO 1 h / RTO 4 h</td><td>Sauvegarde des journaux de transactions toutes les heures, VM restaurable rapidement depuis un disque local</td></tr>
    <tr><td>Partages de fichiers <code>SRV-FIC01</code></td><td>« On peut ressaisir une demi-journée. »</td><td>RPO 4 h / RTO 8 h</td><td>Clichés instantanés à 8 h, 12 h et 16 h, plus une sauvegarde nocturne</td></tr>
    <tr><td>Archives comptables des exercices clos</td><td>« Consultées deux fois par an. »</td><td>RPO 24 h / RTO 5 jours</td><td>Sauvegarde hebdomadaire suffisante, restauration depuis le cloud acceptable</td></tr>
  </tbody>
</table>
<p>Faisons le calcul pour le TMS. Si la base fait 60 Go et que la restauration depuis <code>SRV-SAV01</code> se fait sur un réseau à 1 Gbit/s, le débit utile réaliste est d'environ 100 Mo/s : 60 000 Mo / 100 Mo/s = 600 secondes, soit 10 minutes de copie. Ajoutons 30 minutes pour détecter l'incident et décider, 30 minutes pour vérifier l'intégrité et rejouer les journaux, 20 minutes pour les tests avec un utilisateur : on tient environ 1 h 30, bien en dessous des 4 heures. Mais si la seule copie saine est dans le cloud, derrière une liaison Internet de 200 Mbit/s (environ 20 Mo/s utiles), le seul transfert prend 3 000 secondes, soit 50 minutes, et il faut d'abord reconstruire un hyperviseur si le serveur a brûlé. Le RTO se calcule donc <strong>pour chaque scénario</strong>, pas seulement pour le cas favorable.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Quand un responsable de service vous dit « je ne veux rien perdre et tout doit repartir immédiatement », ne discutez pas technique : chiffrez. Un RPO proche de zéro exige de la réplication synchrone et un RTO de quelques minutes un second site équipé en permanence ; le coût se compte en dizaines de milliers d'euros. Présentez deux ou trois options avec leur prix et laissez la direction arbitrer : c'est sa responsabilité, pas la vôtre.</p></div>
<p>Retenez enfin que le RPO s'apprécie en travail perdu (les heures où personne ne saisit rien ne comptent pas) et que le RPO réel dépend de l'heure de l'incident : avec une sauvegarde à 22 h, un incident à 21 h 59 fait perdre presque 24 heures de travail, un incident à 22 h 30 seulement 30 minutes. Le RPO annoncé correspond toujours au <strong>pire cas</strong>, à condition que la dernière sauvegarde ait réussi. Si la sauvegarde de la veille a échoué sans que personne ne le remarque, le RPO réel double : d'où l'importance de la supervision (voir m12-c03 et m14-c04).</p>

<h2>5. Rétention et rotation : le schéma GFS</h2>
<h3>Pourquoi conserver plusieurs versions</h3>
<p>La <strong>rétention</strong> est la durée pendant laquelle une sauvegarde est conservée avant d'être supprimée ou écrasée. Conserver uniquement la sauvegarde de la veille ne suffit pas : une corruption silencieuse, un rançongiciel resté dormant plusieurs semaines ou un fichier supprimé et remarqué un mois plus tard exigent de remonter loin dans le temps. Mais conserver chaque sauvegarde quotidienne pendant dix ans coûterait une fortune en stockage. Le compromis classique est la rotation <strong>GFS</strong> (<em>Grandfather-Father-Son</em>, grand-père, père, fils).</p>
<ul>
  <li><strong>Les fils</strong> : les sauvegardes quotidiennes, conservées une ou deux semaines.</li>
  <li><strong>Les pères</strong> : une sauvegarde par semaine (par exemple celle du vendredi), conservée quatre à cinq semaines.</li>
  <li><strong>Les grands-pères</strong> : une sauvegarde par mois (la dernière du mois), conservée douze mois, parfois plus. On y ajoute souvent une sauvegarde annuelle conservée plusieurs années pour les obligations légales.</li>
</ul>
<pre class="schema">
  Semaine :   L   M   M   J   V   S   D
  Fils        F   F   F   F   .   F   F    quotidiennes, gardées 14 jours
  Pères                       P            hebdomadaire (vendredi), gardée 5 semaines
  Grands-pères                             la dernière sauvegarde du mois devient G,
                                           gardée 12 mois

  Jeux conservés en régime établi : 14 F + 5 P + 12 G = 31 points de restauration
  pour une profondeur d'historique de 12 mois
</pre>
<p>Avec ce schéma, Transports Durand dispose de 31 points de restauration seulement, mais peut remonter un an en arrière. La granularité diminue avec l'ancienneté : on peut restaurer un fichier tel qu'il était n'importe quel jour des deux dernières semaines, n'importe quel vendredi des cinq dernières semaines, et à la fin de chacun des douze derniers mois. Les logiciels modernes appliquent ces règles automatiquement : on règle le nombre de quotidiennes, d'hebdomadaires, de mensuelles et d'annuelles à conserver (par exemple les options <code>--keep-daily</code>, <code>--keep-weekly</code> et <code>--keep-monthly</code> de restic, présenté au chapitre m12-c03).</p>
<div class="callout warn"><strong>Piège</strong><p>Les rançongiciels modernes restent souvent plusieurs jours, voire plusieurs semaines, dans le réseau avant de chiffrer. Une rétention immuable de sept jours peut ne contenir que des sauvegardes de systèmes déjà compromis (porte dérobée installée, comptes créés par l'attaquant). Prévoyez une profondeur d'au moins un mois sur la copie immuable ou hors ligne, et retenez que les données (fichiers, bases) se restaurent plus sûrement que les systèmes, qu'il vaut parfois mieux réinstaller (voir m12-c04).</p></div>

<h2>6. La politique de sauvegarde écrite</h2>
<p>Une stratégie qui n'existe que dans la tête du technicien disparaît avec son départ en congés. La <strong>politique de sauvegarde</strong> est un document de quelques pages, validé par la direction, qui fixe les règles. Il comprend au minimum les rubriques suivantes :</p>
<ol>
  <li><strong>Périmètre</strong> : liste des serveurs, applications, équipements et services cloud couverts, et ce qui est explicitement exclu (postes de travail, par exemple).</li>
  <li><strong>Objectifs</strong> : RPO et RTO de chaque application, validés par les responsables métier.</li>
  <li><strong>Méthode</strong> : type et fréquence des sauvegardes, fenêtre horaire (par exemple 21 h à 5 h), outil utilisé.</li>
  <li><strong>Emplacements</strong> : supports, sites, application de la règle 3-2-1-1-0.</li>
  <li><strong>Rétention</strong> : schéma GFS, durées légales particulières, règles de destruction des supports.</li>
  <li><strong>Sécurité</strong> : chiffrement, emplacement des clés, comptes autorisés à restaurer ou à supprimer.</li>
  <li><strong>Vérification</strong> : contrôle quotidien des rapports, calendrier des tests de restauration et de leurs comptes rendus.</li>
  <li><strong>Rôles</strong> : qui configure, qui surveille, qui remplace en cas d'absence, qui peut demander une restauration et comment (ticket).</li>
  <li><strong>Révision</strong> : la politique est relue au moins une fois par an et après chaque changement important (nouvelle application, déménagement).</li>
</ol>

<h2>7. Le coût de la sauvegarde</h2>
<p>La sauvegarde a un coût qu'il faut savoir estimer pour le défendre. Il se décompose en plusieurs postes : le matériel (serveur de sauvegarde, disques, lecteur de bandes), les licences logicielles (souvent facturées par machine virtuelle, par serveur ou par utilisateur Microsoft 365), le stockage cloud (facturé au téraoctet et par mois, avec parfois des frais de sortie lors d'une restauration massive), la bande passante, et surtout le temps humain de surveillance et de tests.</p>
<p>Prenons un exemple simplifié. Transports Durand a 3 To de données de production. Avec une rétention GFS et la déduplication, le référentiel local occupe environ 6 To : un serveur avec quatre disques de 8 To en RAID 6 (16 To utiles) suffit, avec une marge de croissance. Pour la copie hors site, si un hébergeur facture le stockage objet environ 8 € HT par To et par mois (un ordre de grandeur, les tarifs varient fortement selon les prestataires et les options), 6 To reviennent à environ 48 € par mois, soit moins de 600 € par an. Face à ces sommes, le coût d'un arrêt est sans commune mesure : si les 25 camions restent au dépôt une journée, la perte de chiffre d'affaires et les pénalités de retard se chiffrent en dizaines de milliers d'euros. C'est cet argument, chiffré, qui convainc une direction.</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de négoce de 30 salariés sauvegardait son serveur de fichiers chaque nuit sur un NAS installé dans la même baie, monté comme lecteur réseau sur le serveur et accessible avec le compte administrateur du domaine. Un rançongiciel, entré par un accès bureau à distance mal protégé, a chiffré le serveur et le NAS dans la même nuit. La direction a dû choisir entre payer la rançon, sans garantie, et reconstituer six mois de factures à partir des courriels et des copies papier. Après l'incident, l'architecture a été refaite : compte de sauvegarde dédié hors domaine, NAS non monté en lecteur réseau, copie quotidienne vers un stockage objet verrouillé trente jours, et une rotation de disques externes emportés chaque vendredi par le gérant.</p></div>

<h2>8. Chiffrement des sauvegardes et gestion des clés</h2>
<h3>Pourquoi chiffrer</h3>
<p>Une sauvegarde contient, par définition, toutes les données de l'entreprise : fichiers de paie, contrats, base clients, parfois les condensats des mots de passe de l'annuaire. Un disque externe perdu dans un train, une bande volée ou un compte cloud compromis exposent la totalité de ce patrimoine. Les sauvegardes qui quittent la salle serveur, et de préférence toutes, doivent donc être chiffrées. Les logiciels de sauvegarde utilisent en général l'algorithme AES avec une clé de 256 bits, dérivée d'une phrase de passe ou générée et stockée dans un gestionnaire de clés.</p>
<p>On distingue deux moments :</p>
<ul>
  <li><strong>Le chiffrement en transit</strong> : les données circulent dans un tunnel chiffré (TLS, SSH) entre le serveur sauvegardé et le stockage.</li>
  <li><strong>Le chiffrement au repos</strong> : les données sont stockées chiffrées sur le support. L'idéal est un chiffrement <strong>côté client</strong>, réalisé avant l'envoi : le prestataire cloud ne détient alors jamais de données lisibles.</li>
</ul>
<h3>La clé : le point de défaillance unique</h3>
<p>Le chiffrement déplace le problème : <strong>sans la clé, la sauvegarde est inutilisable</strong>, y compris pour vous. Si la phrase de passe n'est connue que du technicien qui a configuré l'outil, ou si elle est stockée uniquement sur le serveur de sauvegarde détruit par l'incendie, les sauvegardes hors site deviennent des blocs de données illisibles. Les bonnes pratiques :</p>
<ul>
  <li>conserver la clé ou la phrase de passe <strong>en dehors du système qu'elle protège</strong> : gestionnaire de mots de passe de l'équipe, et copie papier sous enveloppe scellée dans un coffre (voir m12-c04) ;</li>
  <li>s'assurer qu'au moins deux personnes peuvent y accéder ;</li>
  <li>tester une restauration complète depuis une machine neuve, en partant uniquement de la clé documentée ;</li>
  <li>noter dans la politique de sauvegarde où se trouve la clé, sans jamais y écrire la clé elle-même.</li>
</ul>
<div class="callout warn"><strong>Danger</strong><p>Certains outils (BorgBackup en mode <code>repokey</code>, par exemple) stockent la clé chiffrée dans le dépôt de sauvegarde et la protègent par une phrase de passe ; d'autres la stockent sur le client. Dans tous les cas, lisez la documentation de l'outil pour savoir exactement quels éléments sont nécessaires à une restauration (clé, phrase de passe, fichier de configuration) et sauvegardez-les séparément. Une clé perdue ne se récupère pas : c'est précisément ce qui fait la solidité du chiffrement.</p></div>

<h2>9. Sauvegardes et RGPD</h2>
<p>Le Règlement général sur la protection des données (RGPD) s'applique aux sauvegardes comme aux données de production, puisqu'elles contiennent des données personnelles : salariés, chauffeurs, clients, destinataires des livraisons. Trois points concernent directement le technicien ; le cadre général est présenté au chapitre m13-c06.</p>
<h3>La durée de conservation</h3>
<p>Les données personnelles ne doivent pas être conservées plus longtemps que nécessaire. Une rétention de sauvegarde de dix ans « par précaution » sur l'ensemble du serveur de fichiers est difficile à justifier : la durée doit découler des besoins de restauration et des obligations légales. On sépare donc souvent les archives à conservation longue (comptabilité, paie) des sauvegardes opérationnelles (quelques semaines à un an).</p>
<h3>Le droit à l'effacement</h3>
<p>Quand une personne obtient l'effacement de ses données, l'entreprise les supprime en production. Les supprimer à l'intérieur de chaque sauvegarde est le plus souvent techniquement impossible, et contraire à l'immuabilité. La pratique admise, conforme aux recommandations de la CNIL sur le sujet, consiste à :</p>
<ul>
  <li>laisser les données dans les sauvegardes existantes, qui expireront au terme de leur rétention ;</li>
  <li>ne pas utiliser ces sauvegardes à d'autres fins que la restauration ;</li>
  <li><strong>tenir un registre des effacements</strong> et le réappliquer après toute restauration, pour que les données effacées ne réapparaissent pas en production.</li>
</ul>
<h3>La sécurité et la localisation</h3>
<p>Les sauvegardes doivent être protégées au même niveau que la production (chiffrement, contrôle des accès). Si elles sont confiées à un prestataire, celui-ci est un sous-traitant au sens du RGPD : le contrat doit le prévoir, et la localisation des données hors de l'Union européenne doit être examinée avec le délégué à la protection des données ou le référent RGPD de l'entreprise.</p>

<h2>Conclusion</h2>
<p>Une stratégie de sauvegarde part du métier et non de l'outil : on inventorie ce qui a de la valeur, on fixe avec la direction les RPO et RTO de chaque application, puis on choisit une architecture qui respecte la règle 3-2-1-1-0, une rétention de type GFS et un chiffrement dont la clé est elle-même protégée. Le tout est consigné dans une politique écrite et révisée. Le chapitre suivant (m12-c02) détaille les types de sauvegarde (complète, incrémentielle, différentielle) et les supports qui permettent de mettre cette stratégie en œuvre.</p>
`,
  resume: [
    "Une sauvegarde est une copie conservée séparément de l'original, qui permet de revenir à un état antérieur.",
    "Les menaces sont la panne, l'erreur humaine (cause la plus fréquente), le rançongiciel qui cible les sauvegardes, le sinistre et les obligations légales.",
    "On sauvegarde les données, les systèmes, les configurations des équipements réseau, l'annuaire et les bases de données, sans oublier Microsoft 365 et le SaaS.",
    "Règle 3-2-1 : 3 copies, 2 supports, 1 hors site ; règle 3-2-1-1-0 : plus 1 copie hors ligne ou immuable et 0 erreur à la vérification.",
    "Le RPO (PMA) est la perte de données maximale admissible, le RTO (DMIA) la durée maximale d'interruption admissible ; ils sont fixés par le métier et chiffrés pour chaque scénario.",
    "Le RPO réel double si la dernière sauvegarde a échoué sans être détectée : la supervision fait partie de la stratégie.",
    "La rotation GFS (fils quotidiens, pères hebdomadaires, grands-pères mensuels) donne une longue profondeur d'historique avec peu de points de restauration.",
    "La politique de sauvegarde écrite fixe périmètre, objectifs, méthode, emplacements, rétention, sécurité, vérification, rôles et révision.",
    "Chiffrer les sauvegardes est indispensable, mais sans la clé la sauvegarde est perdue : la clé se conserve hors du système protégé et à deux personnes au moins.",
    "RGPD : durée de conservation justifiée, registre des effacements réappliqué après toute restauration, prestataire encadré par contrat."
  ],
  glossaire: [
    { terme: "Sauvegarde (backup)", definition: "Copie de données conservée séparément de l'original, permettant de restaurer un état antérieur." },
    { terme: "Restauration", definition: "Opération qui remet en place des données ou un système à partir d'une sauvegarde." },
    { terme: "Règle 3-2-1", definition: "Bonne pratique : trois copies des données, sur deux supports différents, dont une hors site." },
    { terme: "Règle 3-2-1-1-0", definition: "Extension de la règle 3-2-1 : une copie hors ligne ou immuable et zéro erreur lors des vérifications." },
    { terme: "RPO / PMA", definition: "Recovery Point Objective, perte de données maximale admissible : quantité de données, exprimée en durée, que l'on accepte de perdre." },
    { terme: "RTO / DMIA", definition: "Recovery Time Objective, durée maximale d'interruption admissible : délai maximal pour rétablir un service." },
    { terme: "Rétention", definition: "Durée pendant laquelle une sauvegarde est conservée avant d'être supprimée ou écrasée." },
    { terme: "GFS", definition: "Grandfather-Father-Son : schéma de rotation qui conserve des sauvegardes quotidiennes, hebdomadaires et mensuelles avec des durées différentes." },
    { terme: "Hors site (offsite)", definition: "Copie stockée dans un lieu physiquement distinct du site de production, pour survivre à un sinistre." },
    { terme: "Hors ligne (air gap)", definition: "Copie physiquement déconnectée de tout réseau, donc inaccessible à un attaquant à distance." },
    { terme: "Immuabilité", definition: "Propriété d'un stockage qui interdit la modification ou la suppression d'une donnée avant une date d'expiration." },
    { terme: "Rançongiciel (ransomware)", definition: "Logiciel malveillant qui chiffre les données et exige une rançon ; les variantes actuelles ciblent aussi les sauvegardes." },
    { terme: "Politique de sauvegarde", definition: "Document validé par la direction qui fixe le périmètre, les objectifs, les méthodes, la rétention et les contrôles des sauvegardes." },
    { terme: "Chiffrement côté client", definition: "Chiffrement des données avant leur envoi vers le stockage, de sorte que le prestataire ne détient jamais de données lisibles." },
    { terme: "Droit à l'effacement", definition: "Droit d'une personne, prévu par le RGPD, d'obtenir la suppression de ses données personnelles dans certaines conditions." }
  ],
  videos: [
    { type: "recherche", titre: "règle 3-2-1 sauvegarde explication", detail: "Une présentation de la règle 3-2-1 et de ses variantes face aux rançongiciels." },
    { type: "recherche", titre: "RPO RTO différence explication PCA PRA", detail: "Comprendre la différence entre perte de données admissible et durée d'interruption admissible, avec exemples." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels et articles d'administration système en français ; rechercher leurs contenus sur la stratégie de sauvegarde." },
    { type: "recherche", titre: "rotation sauvegarde grand-père père fils GFS", detail: "Voir le schéma GFS appliqué à des supports et à un logiciel de sauvegarde." },
    { type: "recherche", titre: "rançongiciel sauvegarde immuable hors ligne entreprise", detail: "Retours d'expérience sur la protection des sauvegardes contre les rançongiciels." }
  ]
});
