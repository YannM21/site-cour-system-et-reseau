COURSE.registerProjet({
  module: "m12",
  titre: "Politique de sauvegarde et test de restauration",
  duree: "8 h",
  contexte: `
<p>Transports Durand (50 salariés, siège à Lyon, agence à Grenoble) sauvegarde aujourd'hui ses serveurs « au cas par cas » : une tâche WSB vers un partage réseau sur <code>SRV-FIC01</code>, rien de régulier sur <code>SRV-LNX01</code>, et personne ne lit les rapports. Après la lecture d'un article sur un transporteur paralysé par un rançongiciel, la direction vous confie la mission suivante :</p>
<blockquote><p>« Je veux une politique de sauvegarde écrite, que je puisse signer, et la preuve qu'on sait restaurer. Mettez en place la solution sur une maquette, chiffrez ce que cela coûte en place et en temps, et montrez-moi un vrai test de restauration avec un compte rendu. »</p></blockquote>

<h3>Périmètre du projet</h3>
<p>Les machines virtuelles sont sauvegardées en production par Veeam vers <code>SRV-SAV01</code>, déjà dimensionné pour cela (voir m12-c01 et m12-c03). Le projet porte sur les sauvegardes qui complètent ce socle et sur la copie hors site :</p>
<table>
  <thead><tr><th>Élément</th><th>Données</th><th>Volume</th><th>Évolution quotidienne</th><th>RPO / RTO (BIA, m12-c04)</th></tr></thead>
  <tbody>
    <tr><td><code>SRV-DC01</code>, <code>SRV-DC02</code> (10.10.10.10 et .11)</td><td>État du système (annuaire, SYSVOL)</td><td>environ 15 Go chacun</td><td>faible</td><td>24 h / 4 h (socle de toute reprise)</td></tr>
    <tr><td><code>SRV-FIC01</code> (10.10.10.20)</td><td>Partage <code>Partages</code> = <code>D:&#92;Partages</code> (Compta, Exploitation, Direction)</td><td>500 Go</td><td>20 Go modifiés par jour, sur un ensemble de travail d'environ 100 Go (le reste ne change pas)</td><td>4 h / 8 h</td></tr>
    <tr><td><code>SRV-LNX01</code> (10.10.10.30)</td><td><code>/srv/tournees</code> (dont l'export de la base PostgreSQL <code>tournees</code>) et <code>/etc/nginx</code></td><td>40 Go</td><td>5,5 Go par jour (export de 5 Go réécrit chaque nuit et 0,5 Go de fichiers), ensemble de travail de 10 Go</td><td>24 h / 1 jour</td></tr>
  </tbody>
</table>
<p>Hypothèses communes : croissance des données de 10 % par an, débit utile de 100 Mo/s sur le réseau local et de 20 Mo/s vers l'hébergeur (liaison de 200 Mbit/s), 1 Go = 1 000 Mo, stockage objet facturé environ 8 € HT par To et par mois (ordre de grandeur du cours), fenêtre de sauvegarde de 21 h à 5 h. Le dépôt <code>SRV-SAV01</code> (10.10.10.50, Debian 13) n'est pas membre du domaine, n'accepte SSH que depuis le VLAN 99 ADMIN et tire les données.</p>

<h3>La maquette</h3>
<ul>
  <li><strong>SRV-DC01</strong> : Windows Server 2025 évaluation, contrôleur du domaine <code>ad.durand-transports.example</code> (TP du module m10), un second disque de 40 Go pour le volume <code>E:</code> ;</li>
  <li><strong>SRV-FIC01</strong> : Windows Server 2025 évaluation, membre du domaine, disque <code>D:</code> de 10 Go (données) et disque <code>E:</code> de 50 Go (sauvegardes) ;</li>
  <li><strong>SRV-LNX01</strong> et <strong>SRV-SAV01</strong> : Debian 13, comme au TP de m12-c03 (compte <code>sauvegarde</code>, clé <code>/root/.ssh/id_sauvegarde</code>) ; 20 Go libres sur SRV-SAV01 ;</li>
  <li>réseau interne VirtualBox <code>LAB</code> (et <code>LAB-RESTAU</code> pour un test isolé), environ 10 Go de RAM sur l'hôte.</li>
</ul>
<p>Simplifications de laboratoire, à rappeler dans votre dossier : <code>SRV-DC02</code> n'est pas monté (sa procédure est celle de SRV-DC01) ; Veeam est absent, et les partages de SRV-FIC01 sont tirés par SRV-SAV01 à travers un montage SMB en lecture seule ; le compartiment S3 verrouillé est remplacé par un dépôt restic local <code>/srv/hors-site/restic</code>, sans immutabilité réelle ; la purge restic, qui devrait se faire depuis une machine d'administration, est faite sur SRV-SAV01.</p>`,
  cahierDesCharges: [
    "Inventorier le périmètre (données, systèmes, configurations, annuaire, bases) et écrire explicitement ce qui est exclu.",
    "Reprendre pour chaque élément le RPO et le RTO du BIA et montrer que la méthode retenue les respecte, scénario par scénario (panne d'un serveur, perte de la salle serveur).",
    "Concevoir une architecture conforme à la règle 3-2-1-1-0 et justifier le choix de chaque outil (WSB, export pg_dump, rsnapshot en mode tiré, restic chiffré).",
    "Appliquer une rétention GFS 14 quotidiennes / 5 hebdomadaires / 12 mensuelles et calculer le nombre de points, l'espace occupé sur SRV-SAV01 et hors site à 3 ans, et le coût annuel de la copie hors site.",
    "Planifier toutes les tâches dans la fenêtre de 21 h à 5 h en respectant les dépendances (export de la base avant sa copie, niveaux rsnapshot du plus haut au plus bas, copie hors site en dernier) et calculer leurs durées.",
    "Mettre en œuvre sur la maquette : WSB de l'état du système de SRV-DC01 et de SRV-FIC01 (sauvegarde de copie), export cohérent de la base de SRV-LNX01, rsnapshot sur SRV-SAV01, copie restic, le tout planifié.",
    "Contrôler automatiquement chaque matin la réussite et la fraîcheur (moins de 26 heures) de chaque sauvegarde, avec un code de sortie exploitable par la supervision.",
    "Réaliser trois tests de restauration sans jamais écraser la production : un fichier de SRV-FIC01, la base de SRV-LNX01 restaurée à côté, et la copie restic avec le seul mot de passe documenté ; mesurer les durées et les comparer aux RTO.",
    "Rédiger la politique de sauvegarde (rubriques du cours, emplacement des clés sans les écrire, contraintes du RGPD) et le compte rendu de test au format du cours."
  ],
  livrables: [
    "La politique de sauvegarde (3 à 5 pages), prête à être validée par la direction",
    "La note de calcul : volumes, nombre de points, espace à 3 ans, durées, coût",
    "Le planning nocturne sous forme de tableau",
    "Les scripts et fichiers de configuration (export-tournees.sh, rsnapshot.conf, sauve-nuit.sh, controle-sauvegardes.sh, tâches planifiées Windows)",
    "Les captures ou relevés prouvant le fonctionnement (versions WSB, arborescence rsnapshot, instantanés restic, codes de sortie des contrôles)",
    "Le compte rendu de test de restauration"
  ],
  etapes: [
    { titre: "1. Analyser et chiffrer", html: `
<p>Dressez l'inventaire du périmètre et des exclusions. Pour chaque élément, reprenez RPO et RTO et calculez : durée de la première copie et des copies quotidiennes vers SRV-SAV01, durée de la première copie hors site et des copies suivantes, durée d'une restauration complète des partages depuis SRV-SAV01 et depuis l'hébergeur. Estimez l'espace occupé par la rétention 14 / 5 / 12, avec l'hypothèse suivante : un point conservé occupe en propre le volume des fichiers modifiés depuis le point conservé précédent, plafonné à l'ensemble de travail. Projetez à 3 ans et chiffrez la copie hors site.</p>` },
    { titre: "2. Concevoir l'architecture et le planning", html: `
<p>Dessinez l'architecture (copies 1, 2, 3, supports, emplacements, sens des flux, comptes utilisés) et vérifiez chaque critère de la règle 3-2-1-1-0 en vous posant la question du cours : « un administrateur du domaine malveillant pourrait-il effacer cette copie ? ». Construisez le planning nocturne et vérifiez qu'il tient dans la fenêtre.</p>` },
    { titre: "3. Sauvegardes Windows", html: `
<p>Sur SRV-DC01 et SRV-FIC01 : installez la fonctionnalité, formatez <code>E:</code>, lancez une première sauvegarde à la main, puis créez les tâches planifiées (compte SYSTEM, élévation). Pas de <code>-vssFull</code> : en production, Veeam est l'outil qui fait les sauvegardes VSS complètes. Activez aussi les clichés instantanés de <code>D:</code> sur SRV-FIC01 (8 h, 12 h, 16 h).</p>` },
    { titre: "4. Export cohérent de la base sur SRV-LNX01", html: `
<p>Installez PostgreSQL, créez une base <code>tournees</code> avec une table de 5 000 lignes, puis écrivez et planifiez le script d'export à 22 h 30. Vérifiez que le compte <code>sauvegarde</code> peut lire l'export.</p>` },
    { titre: "5. Dépôt SRV-SAV01 : rsnapshot, montage SMB, restic", html: `
<p>Créez sur le domaine un compte dédié <code>svc.sauvegarde</code> doté du seul droit de lecture sur le partage <code>Partages</code>. Sur SRV-SAV01, préparez le montage en lecture seule, configurez rsnapshot (tabulations), initialisez le dépôt restic, écrivez le script d'orchestration nocturne et planifiez-le. Lancez-le à la main deux fois et relevez l'arborescence produite.</p>` },
    { titre: "6. Contrôler chaque matin", html: `
<p>Installez le contrôle Windows (<code>Contrôle-SauvegardeWSB.ps1</code> du cours) sur SRV-DC01 et SRV-FIC01, et un contrôle de fraîcheur sur SRV-SAV01. Provoquez au moins un échec par contrôle (tâche désactivée, fichier témoin vieilli) et relevez les codes de sortie.</p>` },
    { titre: "7. Tester la restauration", html: `
<p>Réalisez les trois tests du cahier des charges, en chronométrant chacun, sans jamais restaurer par-dessus la production. Rédigez le compte rendu au format du cours.</p>` },
    { titre: "8. Rédiger la politique", html: `
<p>Rédigez la politique en neuf rubriques (périmètre, objectifs, méthode, emplacements, rétention, sécurité, vérification, rôles, révision), en y reportant vos calculs et les écarts constatés lors des tests.</p>` }
  ],
  corrige: `
<h3>1. Périmètre et objectifs</h3>
<ul>
  <li><strong>Inclus</strong> : état du système des deux DC, partages de SRV-FIC01, base et fichiers de l'application de suivi des tournées, configuration nginx ; en production s'y ajoutent les VM (Veeam), les configurations de <code>RT-SIE-01</code>, <code>RT-GRE-01</code>, <code>SW-SIE-01</code> à <code>03</code> et <code>FW-SIE-01</code>, et Microsoft 365 (offre dédiée).</li>
  <li><strong>Exclus</strong> : les postes de travail. Contrepartie écrite : dossiers utilisateurs redirigés vers SRV-FIC01 par GPO, et information des utilisateurs (« ce qui est en local n'est pas sauvegardé »).</li>
  <li>Les RPO et RTO sont ceux du BIA, validés par les responsables métier : l'informatique ne les fixe pas, elle montre qu'elle sait les tenir et dit quand elle ne le sait pas.</li>
</ul>

<h3>2. Architecture 3-2-1-1-0</h3>
<pre class="schema">
 Copie 1  Production : SRV-DC01/02, SRV-FIC01 (+ clichés 8 h, 12 h, 16 h), SRV-LNX01
   │        WSB local sur E: (état du système des DC, volumes de SRV-FIC01)
   │
   ▼  SRV-SAV01 TIRE les données (SSH par clé dédiée, SMB en lecture seule)
 Copie 2  SRV-SAV01 (disques, autre salle du siège) : rsnapshot 14 / 5 / 12
   │        + référentiel Veeam des VM en production
   ▼  restic, chiffrement côté client (AES-256)
 Copie 3  Stockage objet S3 chez un hébergeur, Object Lock mode conformité 30 jours
          clés d'accès de SRV-SAV01 sans droit de suppression ; purge depuis le VLAN 99
</pre>
<table>
  <thead><tr><th>Critère</th><th>Réponse</th></tr></thead>
  <tbody>
    <tr><td>3 copies</td><td>Production, SRV-SAV01, stockage objet</td></tr>
    <tr><td>2 supports</td><td>Disques locaux et stockage objet chez un hébergeur</td></tr>
    <tr><td>1 hors site</td><td>La copie 3</td></tr>
    <tr><td>1 immuable</td><td>La copie 3, verrouillée 30 jours (au moins un mois, à cause des intrusions qui précèdent le chiffrement de plusieurs semaines) ; un administrateur du domaine ne peut ni l'effacer ni la modifier</td></tr>
    <tr><td>0 erreur</td><td>Contrôle automatique chaque matin, <code>restic check</code> hebdomadaire, tests de restauration mensuels (fichier), trimestriels (base, VM) et annuel (PRA)</td></tr>
  </tbody>
</table>
<p>Choix des outils : WSB pour l'état du système des DC (petit, rapide, indispensable à une restauration faisant autorité, à garder récent à cause des 180 jours de durée de vie des objets désactivés) ; <code>pg_dump</code> pour la cohérence de la base, car copier ses fichiers ouverts donnerait un ensemble incohérent ; rsnapshot en mode tiré pour des versions lisibles sans outil, sans qu'un serveur compromis puisse effacer le dépôt ; restic pour la déduplication et le chiffrement côté client de la copie hors site. Limite à signaler : la copie SMB ne conserve pas les droits NTFS ; ils sont conservés par WSB, et en production par Veeam.</p>

<h3>3. Calculs</h3>
<p><strong>Points de restauration</strong> : 14 + 5 + 12 = <strong>31 points</strong> pour 12 mois d'historique.</p>
<p><strong>Espace rsnapshot sur SRV-SAV01</strong> (hypothèse de l'étape 1) :</p>
<table>
  <thead><tr><th>Élément</th><th>14 quotidiennes</th><th>5 hebdomadaires</th><th>12 mensuelles</th><th>Total</th></tr></thead>
  <tbody>
    <tr><td>SRV-FIC01</td><td>500 + 13 × 20 = 760 Go</td><td>5 × min(7 × 20 ; 100) = 500 Go</td><td>12 × 100 = 1 200 Go</td><td>2 460 Go</td></tr>
    <tr><td>SRV-LNX01</td><td>40 + 13 × 5,5 = 111,5 Go</td><td>5 × min(38,5 ; 10) = 50 Go</td><td>12 × 10 = 120 Go</td><td>281,5 Go</td></tr>
    <tr><td><strong>Total</strong></td><td></td><td></td><td></td><td><strong>≈ 2,74 To</strong></td></tr>
  </tbody>
</table>
<p>Commentaires : sur les 31 points, ce sont les <strong>mensuelles</strong> qui coûtent le plus, car chacune garde sa propre version de l'ensemble de travail ; rsnapshot copie fichier par fichier, et un fichier modifié d'un octet est recopié en entier dans la nouvelle version. À 3 ans : 2,74 × 1,1³ = 2,74 × 1,331 ≈ <strong>3,65 To</strong>, à ajouter aux 6 To du référentiel Veeam : les 16 To utiles du RAID 6 de SRV-SAV01 (m12-c01) suffisent, avec une marge à surveiller.</p>
<p><strong>Copie hors site</strong> : restic déduplique par blocs et compresse ; le volume par fichiers est un majorant, soit au plus ≈ 2,74 To aujourd'hui. Coût : 2,74 × 8 ≈ <strong>22 € HT par mois</strong>, environ <strong>263 € par an</strong> (≈ 29 € par mois à 3 ans), plus les éventuels frais de sortie lors d'une restauration massive et le surplus lié au verrouillage (les blocs supprimés restent facturés jusqu'à l'expiration de leur verrou). Face à une journée d'immobilisation des 25 camions, l'argument est sans appel.</p>
<p><strong>Durées</strong> :</p>
<table>
  <thead><tr><th>Opération</th><th>Calcul</th><th>Durée</th></tr></thead>
  <tbody>
    <tr><td>Première copie des partages vers SRV-SAV01</td><td>500 000 Mo / 100 Mo/s</td><td>5 000 s ≈ 1 h 23</td></tr>
    <tr><td>Copie quotidienne des partages</td><td>20 000 Mo / 100 Mo/s</td><td>200 s, plus le parcours des fichiers (à mesurer)</td></tr>
    <tr><td>Première copie de SRV-LNX01 / quotidienne</td><td>40 000 / 100 ; 5 500 / 100</td><td>400 s ≈ 7 min ; 55 s</td></tr>
    <tr><td>Premier envoi restic</td><td>540 000 Mo / 20 Mo/s</td><td>27 000 s = <strong>7 h 30</strong></td></tr>
    <tr><td>Envoi restic quotidien</td><td>25 500 Mo / 20 Mo/s</td><td>1 275 s ≈ 21 min</td></tr>
    <tr><td>Restauration des partages depuis SRV-SAV01</td><td>500 000 / 100</td><td>≈ 1 h 23 : RTO de 8 h tenu</td></tr>
    <tr><td>Restauration des partages depuis l'hébergeur</td><td>500 000 / 20</td><td>25 000 s ≈ 6 h 57 de transfert seul</td></tr>
  </tbody>
</table>
<p>Deux conclusions à écrire dans la politique : le <strong>premier envoi restic ne tient pas</strong> dans la fenêtre nocturne (il reste 6 heures après 23 h) et se lance un vendredi soir pour se terminer le samedi ; dans le scénario « perte de la salle serveur », 6 h 57 de transfert plus la reconstruction d'un hyperviseur dépassent le RTO de 8 h des fichiers : on restaure d'abord les dossiers prioritaires (Comptabilité, Exploitation), et la direction arbitre entre accepter ce délai ou financer un débit plus élevé.</p>

<h3>4. Planning nocturne</h3>
<table>
  <thead><tr><th>Heure</th><th>Machine</th><th>Tâche</th><th>Dépendance</th></tr></thead>
  <tbody>
    <tr><td>21 h 00</td><td>SRV-DC01</td><td>WSB état du système vers <code>E:</code></td><td>aucune</td></tr>
    <tr><td>21 h 20</td><td>SRV-DC02</td><td>idem</td><td>décalée pour ne pas charger l'hyperviseur</td></tr>
    <tr><td>21 h 30</td><td>SRV-FIC01</td><td>WSB <code>D:</code> et volumes critiques vers <code>E:</code> (copie)</td><td>aucune</td></tr>
    <tr><td>22 h 30</td><td>SRV-LNX01</td><td>Export <code>pg_dump</code></td><td>doit finir avant 23 h</td></tr>
    <tr><td>23 h 00</td><td>SRV-SAV01</td><td><code>sauve-nuit.sh</code> : montage SMB, rsnapshot (mensuel, hebdo, puis quotidien), démontage, restic, fichier témoin</td><td>après l'export ; restic après rsnapshot</td></tr>
    <tr><td>dimanche 3 h 00</td><td>machine d'administration (VLAN 99)</td><td><code>restic forget --prune</code> et <code>restic check</code></td><td>hors des sauvegardes</td></tr>
    <tr><td>7 h 00</td><td>chaque serveur</td><td>contrôles de réussite et de fraîcheur (26 h), remontés à SRV-SUP01</td><td>après la fenêtre</td></tr>
  </tbody>
</table>
<p>Les sauvegardes de la nuit s'achèvent vers 23 h 30 en régime établi : la marge jusqu'à 5 h absorbe la croissance et les relectures complètes après incident.</p>

<h3>5. Mise en œuvre Windows</h3>
<pre><code class="lang-powershell"># SRV-DC01 (même chose sur SRV-DC02 à 21:20), console d'administrateur
Install-WindowsFeature -Name Windows-Server-Backup
wbadmin start systemstatebackup -backupTarget:E: -quiet

$action = New-ScheduledTaskAction -Execute 'C:&#92;Windows&#92;System32&#92;wbadmin.exe' -Argument 'start systemstatebackup -backupTarget:E: -quiet'
$declencheur = New-ScheduledTaskTrigger -Daily -At '21:00'
$compte = New-ScheduledTaskPrincipal -UserId 'NT AUTHORITY&#92;SYSTEM' -LogonType ServiceAccount -RunLevel Highest
Register-ScheduledTask -TaskName 'Sauvegarde etat du systeme' -TaskPath '&#92;Durand&#92;' -Action $action -Trigger $declencheur -Principal $compte</code></pre>
<pre><code class="lang-powershell"># SRV-FIC01 : sauvegarde de copie (pas de -vssFull, Veeam fait les complètes en production)
Install-WindowsFeature -Name Windows-Server-Backup
$action = New-ScheduledTaskAction -Execute 'C:&#92;Windows&#92;System32&#92;wbadmin.exe' -Argument 'start backup -backupTarget:E: -include:D: -allCritical -quiet'
$declencheur = New-ScheduledTaskTrigger -Daily -At '21:30'
$compte = New-ScheduledTaskPrincipal -UserId 'NT AUTHORITY&#92;SYSTEM' -LogonType ServiceAccount -RunLevel Highest
Register-ScheduledTask -TaskName 'Sauvegarde volumes' -TaskPath '&#92;Durand&#92;' -Action $action -Trigger $declencheur -Principal $compte
Start-ScheduledTask -TaskPath '&#92;Durand&#92;' -TaskName 'Sauvegarde volumes'
Get-WBSummary | Select-Object LastSuccessfulBackupTime, LastBackupResultHR, NumberOfVersions</code></pre>
<p><code>-allCritical</code> garde la restauration à nu possible ; <code>E:</code> ne fait pas partie des volumes sauvegardés. Un volume (et non un partage) conserve plusieurs versions : c'est l'erreur de départ de Transports Durand, dont la tâche vers un partage n'en gardait qu'une. Le contrôle du matin est le script <code>Contrôle-SauvegardeWSB.ps1</code> du cours, appelé par <code>powershell.exe -NoProfile -File</code> pour que son <code>exit 2</code> devienne le code de la tâche.</p>

<h3>6. Export cohérent de la base (SRV-LNX01)</h3>
<pre><code class="lang-bash">sudo apt install -y postgresql
sudo -u postgres createdb tournees
sudo -u postgres psql -d tournees -c "CREATE TABLE tournee (id serial PRIMARY KEY, chauffeur text, jour date);"
sudo -u postgres psql -d tournees -c "INSERT INTO tournee (chauffeur, jour) SELECT 'chauffeur ' || g, current_date - g FROM generate_series(1, 5000) g;"
sudo mkdir -p /srv/tournees/exports
sudo chown postgres:postgres /srv/tournees/exports</code></pre>
<pre><code class="lang-bash">#!/usr/bin/env bash
# /usr/local/sbin/export-tournees.sh : export cohérent de la base, lancé à 22 h 30
set -euo pipefail
EXPORT="/srv/tournees/exports/tournees.sql"
pg_dump --dbname=tournees --file="$EXPORT.tmp"
mv "$EXPORT.tmp" "$EXPORT"
echo "Export terminé : $(du -h "$EXPORT" | cut -f1)"</code></pre>
<pre><code class="lang-text"># /etc/cron.d/export-tournees
30 22 * * *   postgres  /usr/local/sbin/export-tournees.sh</code></pre>
<p>L'export est écrit dans un fichier temporaire puis renommé : la copie de 23 h ne voit jamais un export à moitié écrit, et si <code>pg_dump</code> échoue, l'export de la veille reste intact. Le fichier, créé avec les droits 644, est lisible par le compte <code>sauvegarde</code> (le « Permission denied » de l'exercice 2 de m12-c03 ne peut pas se produire). Un export SQL texte se compresse très bien.</p>

<h3>7. Dépôt SRV-SAV01</h3>
<p>Montage SMB en lecture seule, utilisé seulement pendant la copie (<code>sudo apt install -y cifs-utils rsnapshot restic</code>) :</p>
<pre><code class="lang-text"># /etc/fstab (ligne ajoutée)
//10.10.10.20/Partages  /mnt/fic01  cifs  ro,noauto,credentials=/root/.smb-fic01,vers=3.1.1  0  0

# /root/.smb-fic01 (droits 600)
username=svc.sauvegarde
password=un mot de passe robuste de votre choix
domain=DURAND</code></pre>
<p>Compromis assumé : un identifiant du domaine est stocké sur SRV-SAV01 ; il ne donne qu'un droit de lecture, n'appartient à aucun groupe d'administration, et la source ne détient toujours aucun accès au dépôt. En production, Veeam remplace ce montage.</p>
<pre><code class="lang-text"># /etc/rsnapshot.conf (lignes modifiées, champs séparés par des TABULATIONS)
snapshot_root	/srv/sauvegardes/rsnapshot/
cmd_ssh	/usr/bin/ssh
ssh_args	-i /root/.ssh/id_sauvegarde -o StrictHostKeyChecking=yes
retain	quotidien	14
retain	hebdo	5
retain	mensuel	12
backup	sauvegarde@10.10.10.30:/srv/tournees/	srv-lnx01/
backup	sauvegarde@10.10.10.30:/etc/nginx/	srv-lnx01/
backup	/mnt/fic01/	srv-fic01/</code></pre>
<pre><code class="lang-bash">#!/usr/bin/env bash
# /usr/local/sbin/sauve-nuit.sh : orchestration nocturne de SRV-SAV01 (cron, 23 h 00)
set -uo pipefail
PARTAGE="/mnt/fic01"
TEMOIN="/srv/sauvegardes/derniere-reussite"
echec=0

mountpoint -q "$PARTAGE" || mount "$PARTAGE" || { echo "ÉCHEC : montage de $PARTAGE" &gt;&amp;2; exit 2; }

# Niveaux supérieurs d'abord ; seul le quotidien copie réellement
if [ "$(date +%d)" = "01" ]; then rsnapshot mensuel || echec=1; fi
if [ "$(date +%u)" = "7" ]; then rsnapshot hebdo || echec=1; fi
rsnapshot quotidien || echec=1
umount "$PARTAGE"

# Copie hors site seulement si la copie locale est complète
if [ "$echec" -eq 0 ]; then
    source /root/restic.env
    restic backup /srv/sauvegardes/rsnapshot/quotidien.0 --tag nuit || echec=1
fi

if [ "$echec" -ne 0 ]; then
    echo "ÉCHEC d'au moins une étape de la sauvegarde nocturne" &gt;&amp;2
    exit 2
fi
touch "$TEMOIN"
echo "Sauvegarde nocturne terminée : $(date '+%F %T')"</code></pre>
<pre><code class="lang-text"># /etc/cron.d/sauvegarde (SRV-SAV01)
00 23 * * *   root  /usr/local/sbin/sauve-nuit.sh &gt;&gt; /var/log/sauve-nuit.log 2&gt;&amp;1
00 07 * * *   root  /usr/local/sbin/controle-sauvegardes.sh
# laboratoire seulement : en production, depuis la machine d'administration
00 03 * * 0   root  bash -c 'source /root/restic.env &amp;&amp; restic forget --keep-daily 14 --keep-weekly 5 --keep-monthly 12 --prune &amp;&amp; restic check --read-data-subset=5&#92;%'</code></pre>
<p>Points commentés : l'ordre mensuel, hebdo, quotidien est porté par le script au lieu de trois lignes cron ; restic ne part que si rsnapshot a réussi, pour ne pas envoyer hors site une copie incomplète ; le fichier témoin n'est touché qu'en cas de succès complet, ce qui transforme tout échec <em>et</em> tout silence en alerte. En laboratoire, <code>/root/restic.env</code> contient <code>RESTIC_REPOSITORY=/srv/hors-site/restic</code> et <code>RESTIC_PASSWORD_FILE=/root/.restic-motdepasse</code> ; en production, l'adresse du compartiment et des clés d'accès sans droit de suppression.</p>

<h3>8. Contrôle du matin (SRV-SAV01)</h3>
<pre><code class="lang-bash">#!/usr/bin/env bash
# /usr/local/sbin/controle-sauvegardes.sh : 0 = OK, 2 = CRITIQUE (seuil 26 h)
TEMOIN="/srv/sauvegardes/derniere-reussite"
SEUIL_HEURES=26

if [ ! -f "$TEMOIN" ]; then
    echo "CRITIQUE : aucune sauvegarde nocturne réussie"
    exit 2
fi
age=$(( ($(date +%s) - $(stat -c %Y "$TEMOIN")) / 3600 ))
if [ "$age" -ge "$SEUIL_HEURES" ]; then
    echo "CRITIQUE : dernière sauvegarde nocturne réussie il y a $age heures"
    exit 2
fi
echo "OK : dernière sauvegarde nocturne réussie il y a $age heures"
exit 0</code></pre>
<p>Test : <code>sudo touch -d '2 days ago' /srv/sauvegardes/derniere-reussite</code> doit produire le code 2 ; une nouvelle exécution de <code>sauve-nuit.sh</code> le ramène à 0. Le résultat est envoyé à <code>SRV-SUP01</code> (m14-c03) ; un rapport par courriel seul ne suffit pas.</p>

<h3>9. Tests de restauration</h3>
<p><strong>Test 1, fichier de SRV-FIC01</strong> (niveau 1) : restauration WSB à côté de l'original, puis comparaison de l'empreinte avec la copie rsnapshot.</p>
<pre><code class="lang-powershell">wbadmin get versions -backupTarget:E:
wbadmin start recovery -version:11/20/2026-21:30 -itemType:File -items:D:&#92;Partages&#92;Compta&#92;factures-fournisseurs.xlsx -recoveryTarget:D:&#92;Restaurations -overwrite:CreateCopy -quiet
Get-FileHash 'D:&#92;Restaurations&#92;factures-fournisseurs.xlsx' -Algorithm SHA256</code></pre>
<pre><code class="lang-bash">sudo sha256sum /srv/sauvegardes/rsnapshot/quotidien.0/srv-fic01/mnt/fic01/Compta/factures-fournisseurs.xlsx</code></pre>
<p>La version est celle affichée par <code>wbadmin get versions</code> (format <code>MM/JJ/AAAA-HH:MM</code>) ; les deux empreintes coïncident si le fichier n'a pas changé entre 21 h 30 et 23 h. rsnapshot recrée sous <code>srv-fic01/</code> le chemin complet de la source.</p>
<p><strong>Test 2, base de SRV-LNX01</strong> (niveau 2), restaurée <em>à côté</em> dans une base distincte :</p>
<pre><code class="lang-bash"># Sur SRV-SAV01 : rendre l'export lisible par adm.dupont et l'envoyer
sudo install -m 644 -o adm.dupont /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees/exports/tournees.sql /home/adm.dupont/
scp /home/adm.dupont/tournees.sql adm.dupont@10.10.10.30:/tmp/
# Sur SRV-LNX01
sudo -u postgres createdb tournees_restau
sudo -u postgres psql -d tournees_restau -f /tmp/tournees.sql
sudo -u postgres psql -d tournees_restau -c "SELECT count(*) FROM tournee;"
sudo -u postgres psql -d tournees -c "SELECT count(*) FROM tournee;"
sudo -u postgres dropdb tournees_restau</code></pre>
<p>Résultat attendu : 5 000 lignes dans les deux bases, la production n'ayant jamais été touchée.</p>
<p><strong>Test 3, copie hors site</strong> : <code>sudo -i</code>, <code>unset RESTIC_PASSWORD_FILE</code>, <code>export RESTIC_REPOSITORY=/srv/hors-site/restic</code>, puis <code>restic snapshots</code> et <code>restic restore latest --target /srv/test-restic --include /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees</code>, en saisissant le mot de passe depuis la documentation (enveloppe scellée), suivi d'un <code>diff -r</code> avec <code>quotidien.0</code>.</p>
<p>Compte rendu attendu (exemple de durées de laboratoire, les vôtres seront différentes) :</p>
<pre class="schema">
COMPTE RENDU DE TEST DE RESTAURATION             N° 2026-13
Date : 23/11/2026         Testeur : adm.dupont      Témoin métier : j.martin
Scénarios : 1. fichier factures-fournisseurs.xlsx (SRV-FIC01, WSB, à côté)
            2. base tournees restaurée dans tournees_restau (SRV-LNX01)
            3. copie restic restaurée avec le seul mot de passe documenté
Sauvegardes utilisées : WSB 20/11/2026 21:30 ; rsnapshot quotidien.0 ; restic latest
Objectifs : fichiers RPO 4 h / RTO 8 h ; suivi des tournées RPO 24 h / RTO 1 jour
Chronologie : test 1 : 10:00 → 10:12   test 2 : 10:20 → 10:41   test 3 : 10:50 → 11:05
Contrôles : empreintes identiques (test 1), 5 000 lignes (test 2), diff -r vide (test 3)
Écarts : droits NTFS absents de la copie SMB ; numéro de version WSB mal recopié
         une première fois (format américain)
Actions : documenter que les droits se restaurent depuis WSB/Veeam ; ajouter un
          exemple de version WSB à la procédure ; test de la VM complète au trimestre
Conclusion : RTO largement respectés pour ces scénarios ; scénario « salle serveur
             perdue » non couvert par le RTO des fichiers (voir note de calcul)
</pre>

<h3>10. Points clés de la politique</h3>
<ul>
  <li><strong>Sécurité</strong> : la politique indique où se trouvent le mot de passe restic et l'identifiant <code>svc.sauvegarde</code> (gestionnaire de mots de passe de l'équipe et enveloppe scellée au coffre, accessibles à deux personnes), jamais leur valeur ; seuls <code>adm.dupont</code> et son suppléant peuvent restaurer ou purger.</li>
  <li><strong>RGPD</strong> : rétention de 12 mois justifiée par les besoins de restauration ; archives comptables (dix ans) et de paie (cinq ans) conservées à part ; registre des effacements réappliqué après toute restauration ; contrat de sous-traitance avec l'hébergeur et localisation des données dans l'Union européenne vérifiée.</li>
  <li><strong>Vérification et rôles</strong> : contrôle quotidien automatique, calendrier des tests (mensuel, trimestriel, annuel), comptes rendus archivés ; demandes de restauration par ticket avec les trois questions (quoi, quelle version, où).</li>
  <li><strong>Révision</strong> : annuelle et après tout changement (nouvelle application, déménagement, migration vers Proxmox VE).</li>
</ul>`,
  grille: [
    { critere: "Périmètre et exclusions, RPO et RTO repris du BIA et vérifiés scénario par scénario", points: 2 },
    { critere: "Architecture 3-2-1-1-0 justifiée critère par critère, mode tiré et choix des outils argumentés", points: 3 },
    { critere: "Calculs : nombre de points, espace rsnapshot et hors site à 3 ans, coût, durées de copie et de restauration, conclusions sur la fenêtre et le RTO", points: 3 },
    { critere: "Planning nocturne dans la fenêtre, dépendances respectées (export, niveaux rsnapshot, restic en dernier)", points: 2 },
    { critere: "Mise en œuvre fonctionnelle : WSB planifié sans -vssFull, export cohérent, rsnapshot (tabulations), montage en lecture seule, restic, orchestration", points: 4 },
    { critere: "Contrôle automatique de la réussite et de la fraîcheur, codes de sortie relevés en cas de succès et d'échec provoqué", points: 2 },
    { critere: "Trois tests de restauration sans toucher la production, compte rendu au format du cours avec durées comparées aux RTO", points: 3 },
    { critere: "Politique rédigée : neuf rubriques, clés localisées sans être écrites, RGPD, validation par la direction", points: 1 }
  ]
});
