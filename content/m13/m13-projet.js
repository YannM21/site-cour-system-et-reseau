COURSE.registerProjet({
  module: "m13",
  titre: "Audit de sécurité et plan de remédiation de Transports Durand",
  duree: "8 h",
  contexte: `
<p>Transports Durand (50 salariés, siège à Lyon, agence à Grenoble) renouvelle son contrat de cyberassurance. L'assureur exige, avant le 15 janvier 2027, un état des lieux de la sécurité et un plan de remédiation daté et chiffré. Un client important, soumis à NIS 2, a par ailleurs envoyé un questionnaire de sécurité à ses transporteurs. Le directeur vous confie la mission :</p>
<blockquote><p>« Voici le dossier rassemblé la semaine dernière par M. Dupont. Je veux savoir où nous en sommes, ce qui est grave, ce qu'on corrige tout de suite et ce que coûte le reste en jours de travail. Je dois pouvoir présenter votre synthèse au comité de direction en dix minutes. »</p></blockquote>
<p>Le dossier ci-dessous a été constitué du 16 au 20 novembre 2026. Les sorties d'outils sont des exemples représentatifs, au format réel des commandes. Vous travaillez sur papier ; l'étape 6 se réalise en partie sur les VM du laboratoire (SRV-LNX01 et PC-SIE-012), jamais sur un système réel.</p>

<h3>Pièce 1 : inventaire résumé</h3>
<table>
  <thead><tr><th>Élément</th><th>Système</th><th>Remarques relevées</th></tr></thead>
  <tbody>
    <tr><td>SRV-DC01, SRV-DC02</td><td>Windows Server 2025</td><td>À jour ; hébergés sur SRV-HV01</td></tr>
    <tr><td>SRV-FIC01</td><td>Windows Server 2025</td><td>Dossiers Paie et RH de la Comptabilité</td></tr>
    <tr><td>SRV-LNX01</td><td>Debian 13</td><td>Application des tournées (nginx)</td></tr>
    <tr><td>SRV-SAV01</td><td>Debian 13</td><td>Dépôt de sauvegarde, partage réseau <code>sauvegardes</code></td></tr>
    <tr><td>SRV-WEB01 (DMZ 172.16.50.10)</td><td>Debian 13</td><td>Portail clients <code>www.durand-transports.example</code></td></tr>
    <tr><td>SRV-HV01 (10.10.99.10)</td><td>Hyperviseur</td><td>Console web joignable depuis le VLAN 20 (constaté depuis PC-SIE-012)</td></tr>
    <tr><td>Postes</td><td>Windows 11 (47), Windows 10 sans ESU (3, atelier)</td><td>Installés depuis une image commune ; mot de passe d'administrateur local identique ; utilisateurs membres du groupe Administrateurs « pour les imprimantes »</td></tr>
    <tr><td>NAS de l'atelier</td><td>Micrologiciel de 2015</td><td>Accessible uniquement en SMB1 ; SMB1 réactivé sur 6 postes pour l'atteindre</td></tr>
    <tr><td>FW-SIE-01</td><td>Pare-feu à états</td><td>Porte les passerelles des VLAN et la passerelle VPN 203.0.113.11 ; micrologiciel non mis à jour depuis 14 mois</td></tr>
  </tbody>
</table>

<h3>Pièce 2 : extrait des règles de FW-SIE-01 (évaluées de haut en bas)</h3>
<table>
  <thead><tr><th>N°</th><th>Source</th><th>Destination</th><th>Service</th><th>Action</th><th>Description</th></tr></thead>
  <tbody>
    <tr><td>3</td><td>Internet</td><td>203.0.113.10 → SRV-FIC01 (10.10.10.20)</td><td>TCP 3389</td><td>Autoriser (DNAT)</td><td>Télétravail comptable (2020)</td></tr>
    <tr><td>7</td><td>VLAN 20 UTILISATEURS</td><td>VLAN 10 SERVEURS</td><td>Tous</td><td>Autoriser</td><td>Dépannage imprimante, temporaire (mars 2025)</td></tr>
    <tr><td>9</td><td>SRV-WEB01 (DMZ)</td><td>SRV-LNX01</td><td>Tous</td><td>Autoriser</td><td>Portail à jour en temps réel</td></tr>
    <tr><td>12</td><td>VLAN 40 WIFI-INVITES</td><td>Toute</td><td>TCP 80, 443</td><td>Autoriser</td><td>Web des visiteurs</td></tr>
    <tr><td>13</td><td>VLAN 40 WIFI-INVITES</td><td>Réseaux privés</td><td>Tous</td><td>Refuser</td><td>Aucun accès interne</td></tr>
    <tr><td>20</td><td>Toute</td><td>Toute</td><td>Tous</td><td>Refuser (sans journalisation)</td><td>Refus par défaut</td></tr>
  </tbody>
</table>

<h3>Pièce 3 : poste PC-SIE-012</h3>
<pre class="terminal">PS&gt; Get-MpComputerStatus | Select-Object RealTimeProtectionEnabled, IsTamperProtected

RealTimeProtectionEnabled IsTamperProtected
------------------------- -----------------
                     True             False

PS&gt; Get-BitLockerVolume -MountPoint C: | Select-Object MountPoint, VolumeStatus, ProtectionStatus

MountPoint VolumeStatus   ProtectionStatus
---------- ------------   ----------------
C:         FullyDecrypted              Off

PS&gt; Get-LocalGroupMember -SID "S-1-5-32-544" | Select-Object Name

Name
----
PC-SIE-012&#92;Administrateur
DURAND&#92;Admins du domaine
DURAND&#92;Utilisateurs du domaine</pre>

<h3>Pièce 4 : serveur SRV-LNX01</h3>
<pre class="terminal">$ sudo ss -tulpn
Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
udp   UNCONN 0      0            0.0.0.0:631        0.0.0.0:*     users:(("cups-browsed",pid=812,fd=7))
tcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*     users:(("sshd",pid=701,fd=3))
tcp   LISTEN 0      4096       127.0.0.1:631        0.0.0.0:*     users:(("cupsd",pid=790,fd=7))
tcp   LISTEN 0      511          0.0.0.0:80         0.0.0.0:*     users:(("nginx",pid=905,fd=6))
tcp   LISTEN 0      511          0.0.0.0:443        0.0.0.0:*     users:(("nginx",pid=905,fd=6))

$ sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication)'
permitrootlogin yes
passwordauthentication yes

$ ls -l /var/run/reboot-required
-rw-r--r-- 1 root root 32 Jul 14 06:25 /var/run/reboot-required

$ dpkg -s unattended-upgrades
dpkg-query: package 'unattended-upgrades' is not installed and no information is available</pre>
<p>Aucun pare-feu local n'est actif sur le serveur.</p>

<h3>Pièce 5 : Active Directory</h3>
<pre class="terminal">PS&gt; Get-ADGroupMember -Identity "Admins du domaine" -Recursive | Select-Object SamAccountName

SamAccountName
--------------
Administrateur
adm.dupont
test.migr
svc-sauvegarde</pre>
<ul>
  <li>Stratégie de mot de passe du domaine : 8 caractères, complexité, expiration à 90 jours ; aucune PSO ; aucune liste de mots de passe interdits.</li>
  <li>63 comptes utilisateurs activés pour 50 salariés : 9 inactifs depuis plus de 90 jours, dont 4 anciens salariés (le dernier parti en juin 2026).</li>
  <li><code>svc-sauvegarde</code> porte un SPN ; mot de passe inchangé depuis 2019.</li>
  <li>Le prestataire du logiciel de tournées utilise un compte générique <code>maintenance</code>, actif en permanence, partagé par son équipe.</li>
  <li>M. Dupont utilise <code>adm.dupont</code> pour toutes les tâches, y compris sur les postes des utilisateurs ; il n'existe pas de compte de niveau distinct.</li>
  <li>Windows LAPS n'est pas déployé.</li>
</ul>

<h3>Pièce 6 : accès distants et journaux</h3>
<ul>
  <li>Le VPN des télétravailleurs (12 comptes) n'exige qu'un identifiant et un mot de passe. Le tunnel IPsec de secours vers l'agence utilise la clé prépartagée « Durand2026 ».</li>
  <li>Les journaux du VPN ne sont consultés par personne. Extrait relevé pendant l'audit :</li>
</ul>
<pre class="terminal">2026-11-18 03:12:44 vpn: login success user=l.petit src=198.51.100.77 (géolocalisation : hors Union européenne)
2026-11-18 03:13:02 vpn: tunnel assigned 10.10.60.14 user=l.petit
2026-11-18 04:41:19 vpn: logout user=l.petit bytes_in=18342 bytes_out=2147483648</pre>
<p>Lucas Petit, commercial, était chez lui à Lyon cette nuit-là et ne se souvient d'aucune connexion.</p>

<h3>Pièce 7 : sauvegardes, certificats et organisation</h3>
<ul>
  <li>Les sauvegardes nocturnes sont copiées sur le partage <code>sauvegardes</code> de SRV-SAV01, accessible en écriture par le groupe « Utilisateurs du domaine ». Aucune copie hors ligne. Dernier test de restauration : avril 2024.</li>
  <li>Certificat du portail, renouvelé à la main une fois par an :</li>
</ul>
<pre class="terminal">$ openssl x509 -in /etc/ssl/certs/portail.crt -noout -subject -dates
subject=CN=www.durand-transports.example
notBefore=Dec  2 00:00:00 2025 GMT
notAfter=Dec  2 23:59:59 2026 GMT</pre>
<ul>
  <li>nginx sur SRV-WEB01 désigne le fichier du certificat seul, sans l'intermédiaire ; des clients signalent que le portail ne s'ouvre pas sur leur téléphone.</li>
  <li>Aucune procédure de gestion des incidents, aucun annuaire de crise ; les journaux ne sont pas centralisés.</li>
  <li>La charte informatique date de 2012 et n'est pas annexée au règlement intérieur. Aucune sensibilisation depuis trois ans ; aucune adresse de signalement.</li>
  <li>Les mises à jour des postes sont laissées à Windows Update sans suivi ; les serveurs sont mis à jour « quand on y pense ».</li>
</ul>`,
  cahierDesCharges: [
    "Repérer dans le dossier tout indice d'incident en cours et le traiter avant l'audit lui-même, selon la démarche de réponse à incident (m13-c06).",
    "Établir le tableau des constats : chaque constat cite sa pièce justificative, le critère de sécurité menacé (disponibilité, intégrité, confidentialité, traçabilité, authenticité) et le principe ou la règle enfreinte.",
    "Regrouper les constats en une dizaine de risques, chacun décrit par sa menace, sa vulnérabilité et son impact, et évalué en vraisemblance et en gravité sur une échelle de 1 à 4 ; classer les risques par score.",
    "Proposer des mesures rapides réalisables en moins de cinq jours de travail au total, peu coûteuses, qui réduisent immédiatement les risques les plus élevés.",
    "Construire un plan de remédiation priorisé en trois horizons (immédiat, un mois, trois à six mois) : chaque action est reliée aux risques qu'elle traite, chiffrée en jours de travail, attribuée à un responsable et assortie d'un critère de vérification.",
    "Indiquer les décisions qui reviennent à la direction (acceptation de risques, budget, coupures, charte, notifications) et celles qui relèvent du technicien.",
    "Vérifier sur les VM du laboratoire, à l'aide de scripts de contrôle Bash et PowerShell, l'état avant et après correction de SRV-LNX01 et de PC-SIE-012.",
    "Rédiger une note de synthèse d'une page pour le comité de direction, en termes de risques métier et non de technique."
  ],
  livrables: [
    "La fiche de traitement de l'indice de compromission (qualification, actions, main courante)",
    "Le tableau des constats avec leurs pièces justificatives",
    "Le registre des risques classés (menace, vulnérabilité, impact, vraisemblance, gravité, score)",
    "La liste des mesures rapides avec leur charge",
    "Le plan de remédiation en trois horizons, chiffré en jours, avec responsables et critères de vérification",
    "Les deux scripts de contrôle et leurs résultats avant et après correction sur les VM",
    "La note de synthèse d'une page pour la direction"
  ],
  etapes: [
    { titre: "Lire le dossier et repérer l'urgence", html: `
<p>Lisez toutes les pièces avant d'écrire. Une d'entre elles contient un indice d'incident en cours : un audit ne se poursuit pas comme si de rien n'était. Qualifiez-le (événement ou incident, gravité), décrivez les actions immédiates et les personnes à prévenir, et ouvrez une main courante. Demandez-vous aussi si des données personnelles ont pu être exposées et quelles échéances en découlent.</p>` },
    { titre: "Dresser le tableau des constats", html: `
<p>Pour chaque anomalie, une ligne : numéro, constat factuel, pièce, critère menacé, principe ou règle enfreinte (moindre privilège, défense en profondeur, réduction de la surface d'attaque, refus par défaut, traçabilité, chapitre du cours concerné). Visez une trentaine de constats ; regroupez les doublons. Ne proposez pas encore de solution : un bon constat est vérifiable et neutre.</p>` },
    { titre: "Évaluer et classer les risques", html: `
<p>Regroupez les constats en une dizaine de risques. Pour chacun, décrivez la menace, la vulnérabilité et l'impact métier (arrêt des tournées, fuite de la paie, fraude au virement, sanction), notez la vraisemblance et la gravité de 1 à 4 et calculez le score. Justifiez les notes de vraisemblance par les menaces dominantes pour une PME (m13-c01) et par les indices du dossier. Classez les risques.</p>` },
    { titre: "Choisir les mesures rapides", html: `
<p>Sélectionnez les actions de moins d'une journée chacune, sans achat ou presque, qui réduisent fortement les risques les mieux classés. Pour chacune : action, risque traité, charge, effet de bord possible et précaution (par exemple, une règle de pare-feu supprimée : qui l'utilisait encore ?).</p>` },
    { titre: "Construire le plan de remédiation chiffré", html: `
<p>Répartissez toutes les actions en trois horizons : immédiat (mesures rapides et traitement de l'incident), un mois, trois à six mois. Pour chaque action : risques traités, charge en jours de travail, responsable (technicien, direction, RH, prestataire), critère de vérification. Totalisez les charges par horizon et comparez au temps réellement disponible d'un technicien seul, qui assure aussi l'exploitation courante. Signalez les achats nécessaires et les décisions de la direction.</p>` },
    { titre: "Vérifier sur les VM du laboratoire", html: `
<p>Reproduisez sur SRV-LNX01 et PC-SIE-012 les défauts des pièces 3 et 4 qui peuvent l'être sans risque (SSH par mot de passe et pour root, CUPS installé, absence d'unattended-upgrades et de pare-feu local ; SMB1 activé, utilisateur membre des Administrateurs). Écrivez un script de contrôle pour chaque machine, qui produit une ligne « mesure ; conforme ou non » par point, exécutez-le, corrigez avec les commandes des chapitres m13-c02 et m13-c03, puis réexécutez-le. Gardez la console de l'hyperviseur ouverte avant toute modification de SSH ou du pare-feu.</p>` },
    { titre: "Rédiger la note de synthèse", html: `
<p>En une page : le niveau de sécurité actuel en une phrase, les trois risques majeurs expliqués en termes métier, les mesures déjà prises, le plan en trois horizons avec la charge totale, les achats, et les décisions attendues du comité de direction. Aucun terme technique non expliqué.</p>` }
  ],
  corrige: `
<h3>1. L'indice de compromission (pièce 6) : à traiter en premier</h3>
<p>Une connexion VPN réussie de <code>l.petit</code> à 3 h 12, depuis une adresse hors Union européenne, alors que l'intéressé dormait chez lui, suivie de l'envoi d'environ 2 Go (<code>bytes_out=2147483648</code>, soit 2 Gio sortis du réseau de l'entreprise vers le client VPN) : c'est un <strong>incident</strong>, de gravité <strong>élevée</strong> (connexion d'un attaquant probable avec un compte valide, exfiltration possible), à traiter selon m13-c06 avant de poursuivre l'audit.</p>
<ul>
  <li><strong>Immédiatement</strong> : ouvrir la main courante ; désactiver le compte <code>l.petit</code> et révoquer ses sessions, réinitialiser son mot de passe après vérification de son identité ; vérifier qu'aucune session VPN suspecte n'est en cours ; exporter et hacher les journaux du VPN, du pare-feu et de SRV-FIC01 (preuves).</li>
  <li><strong>Prévenir</strong> par téléphone le directeur, qui décide de faire appel au prestataire de réponse à incident et à l'assureur ; plainte dans les 72 heures pour préserver l'indemnisation.</li>
  <li><strong>Rechercher</strong> ce que le compte a consulté depuis 10.10.60.14 (journaux des serveurs et du pare-feu), d'autres connexions anormales sur les 12 comptes VPN, des créations de comptes ou ajouts aux groupes à privilèges (4720, 4728, 4732, 4756).</li>
  <li><strong>RGPD</strong> : si les données transférées contiennent des données personnelles (paie, RH, clients), c'est une violation : registre, et notification à la CNIL dans les 72 heures suivant la certitude raisonnable de l'exfiltration ; décision de la direction, le technicien apporte les faits.</li>
  <li>Le contexte (pas de MFA, mot de passe probablement volé ou réutilisé) fait de la MFA du VPN la première mesure du plan.</li>
</ul>

<h3>2. Tableau des constats (extrait commenté)</h3>
<table>
  <thead><tr><th>N°</th><th>Constat</th><th>Pièce</th><th>Critère menacé</th><th>Principe ou règle enfreinte</th></tr></thead>
  <tbody>
    <tr><td>C1</td><td>VPN protégé par un simple mot de passe</td><td>6</td><td>Confidentialité, intégrité</td><td>Défense en profondeur ; MFA sur tout accès depuis Internet (m13-c05)</td></tr>
    <tr><td>C2</td><td>Connexion VPN suspecte non détectée, journaux non lus</td><td>6, 7</td><td>Traçabilité</td><td>Chaque couche doit détecter ; journaux centralisés (m13-c06)</td></tr>
    <tr><td>C3</td><td>RDP de SRV-FIC01 publié sur Internet (règle 3)</td><td>2</td><td>Toutes</td><td>Jamais d'administration ou de bureau à distance publié directement (m13-c03)</td></tr>
    <tr><td>C4</td><td>Règle temporaire « tout » du VLAN 20 vers les serveurs, depuis mars 2025 (règle 7)</td><td>2</td><td>Toutes</td><td>Refus par défaut ; règles temporaires datées et supprimées</td></tr>
    <tr><td>C5</td><td>DMZ autorisée vers SRV-LNX01 sur tous les services (règle 9)</td><td>2</td><td>Confidentialité, intégrité</td><td>La DMZ n'initie pas de connexion vers l'interne</td></tr>
    <tr><td>C6</td><td>Invités autorisés en web vers toute destination avant le refus des réseaux privés (règles 12 et 13)</td><td>2</td><td>Confidentialité</td><td>Ordre des règles : blocage explicite avant autorisation générale</td></tr>
    <tr><td>C7</td><td>Refus final non journalisé</td><td>2</td><td>Traçabilité</td><td>Journaliser les refus</td></tr>
    <tr><td>C8</td><td>Console de SRV-HV01 joignable depuis le VLAN 20</td><td>1</td><td>Toutes</td><td>Administration depuis le VLAN 99 seulement ; hyperviseur des DC = niveau 0</td></tr>
    <tr><td>C9</td><td>Micrologiciel du pare-feu et de la passerelle VPN non mis à jour depuis 14 mois</td><td>1</td><td>Toutes</td><td>Gestion des correctifs ; équipements de bordure prioritaires (m13-c01, m13-c02)</td></tr>
    <tr><td>C10</td><td>Clé prépartagée IPsec faible « Durand2026 »</td><td>6</td><td>Confidentialité</td><td>Clé longue et aléatoire, ou certificats (m13-c04)</td></tr>
    <tr><td>C11</td><td>Utilisateurs administrateurs de leur poste</td><td>1, 3</td><td>Toutes</td><td>Moindre privilège</td></tr>
    <tr><td>C12</td><td>Mot de passe d'administrateur local identique sur tous les postes, LAPS absent</td><td>1, 5</td><td>Toutes</td><td>Mot de passe local unique (Windows LAPS)</td></tr>
    <tr><td>C13</td><td>Protection contre les falsifications de Defender désactivée</td><td>3</td><td>Intégrité</td><td>Durcissement (m13-c02)</td></tr>
    <tr><td>C14</td><td>Disques des postes non chiffrés</td><td>3</td><td>Confidentialité</td><td>BitLocker avec clés sauvegardées dans l'AD</td></tr>
    <tr><td>C15</td><td>SMB1 réactivé sur 6 postes pour un NAS de 2015</td><td>1</td><td>Confidentialité, intégrité</td><td>Protocoles obsolètes désactivés ; exception documentée et datée</td></tr>
    <tr><td>C16</td><td>3 postes Windows 10 sans ESU</td><td>1</td><td>Toutes</td><td>Fin de support : migration ou isolement</td></tr>
    <tr><td>C17</td><td>SRV-LNX01 : connexion root et par mot de passe autorisées en SSH</td><td>4</td><td>Toutes</td><td>SSH durci (m03-c06, m13-c02)</td></tr>
    <tr><td>C18</td><td>SRV-LNX01 : CUPS inutile, aucun pare-feu local</td><td>4</td><td>Toutes</td><td>Réduction de la surface d'attaque ; pare-feu local</td></tr>
    <tr><td>C19</td><td>SRV-LNX01 : pas de mises à jour automatiques, redémarrage en attente depuis juillet</td><td>4</td><td>Toutes</td><td>Gestion des correctifs</td></tr>
    <tr><td>C20</td><td><code>test.migr</code> et <code>svc-sauvegarde</code> membres des Admins du domaine</td><td>5</td><td>Toutes</td><td>Moindre privilège ; groupes puissants réduits au minimum</td></tr>
    <tr><td>C21</td><td><code>svc-sauvegarde</code> à SPN et mot de passe de 2019</td><td>5</td><td>Toutes</td><td>Kerberoasting : gMSA ou mot de passe long (m13-c05)</td></tr>
    <tr><td>C22</td><td>Compte d'administration du domaine utilisé sur les postes</td><td>5</td><td>Toutes</td><td>Modèle de niveaux</td></tr>
    <tr><td>C23</td><td>4 comptes d'anciens salariés actifs, 9 comptes inactifs</td><td>5</td><td>Confidentialité, traçabilité</td><td>Cycle de vie des comptes, revue</td></tr>
    <tr><td>C24</td><td>Compte prestataire générique, permanent</td><td>5</td><td>Traçabilité</td><td>Comptes nominatifs, accès limités aux interventions</td></tr>
    <tr><td>C25</td><td>Politique de mots de passe à 8 caractères, rotation à 90 jours, pas de liste d'interdits, pas de PSO</td><td>5</td><td>Authenticité</td><td>NIST, CNIL, PSO des administrateurs</td></tr>
    <tr><td>C26</td><td>Partage de sauvegarde inscriptible par tous les utilisateurs, pas de copie hors ligne, aucun test depuis 2024</td><td>7</td><td>Disponibilité</td><td>Sauvegarde tirée, copie hors ligne testée (m12)</td></tr>
    <tr><td>C27</td><td>Certificat du portail expirant le 2 décembre 2026, renouvelé à la main</td><td>7</td><td>Disponibilité, authenticité</td><td>ACME et supervision des expirations (m13-c04)</td></tr>
    <tr><td>C28</td><td>Chaîne de certificats incomplète sur SRV-WEB01</td><td>7</td><td>Disponibilité</td><td>fullchain.pem</td></tr>
    <tr><td>C29</td><td>Aucune procédure d'incident, aucun annuaire de crise</td><td>7</td><td>Disponibilité</td><td>Préparation (m13-c06)</td></tr>
    <tr><td>C30</td><td>Charte de 2012 non annexée, pas de sensibilisation, pas d'adresse de signalement</td><td>7</td><td>Toutes</td><td>Cadre juridique des contrôles ; sensibilisation (m13-c01, m13-c06)</td></tr>
    <tr><td>C31</td><td>Correctifs sans processus ni suivi</td><td>7</td><td>Toutes</td><td>Cycle de gestion des correctifs (m13-c02)</td></tr>
  </tbody>
</table>

<h3>3. Registre des risques classés</h3>
<table>
  <thead><tr><th>Risque</th><th>Menace / vulnérabilité / impact</th><th>Constats</th><th>V</th><th>G</th><th>Score</th></tr></thead>
  <tbody>
    <tr><td>R1. Intrusion par les accès distants</td><td>Vol ou réutilisation de mot de passe ; VPN sans MFA, RDP publié, passerelle non à jour ; rançongiciel, fraude, fuite. Un indice est déjà présent</td><td>C1, C3, C9, C10</td><td>4</td><td>4</td><td>16</td></tr>
    <tr><td>R2. Impossibilité de restaurer après un rançongiciel</td><td>Destruction des sauvegardes ; partage inscriptible, aucune copie hors ligne, aucun test ; arrêt des tournées pendant des semaines</td><td>C26</td><td>3</td><td>4</td><td>12</td></tr>
    <tr><td>R3. Prise de contrôle du domaine</td><td>Vol d'empreintes et kerberoasting ; admins locaux, mot de passe local commun, admin du domaine sur les postes, comptes de service et de test privilégiés ; compromission totale</td><td>C11, C12, C20, C21, C22</td><td>3</td><td>4</td><td>12</td></tr>
    <tr><td>R4. Propagation interne</td><td>Mouvement latéral ; règles « tout », DMZ vers interne, console d'hyperviseur joignable, pas de pare-feu local</td><td>C4, C5, C6, C8, C18</td><td>3</td><td>3</td><td>9</td></tr>
    <tr><td>R5. Exploitation de vulnérabilités connues</td><td>Balayages automatisés ; serveurs et postes non corrigés, Windows 10 hors support, SMB1</td><td>C15, C16, C17, C19, C31</td><td>3</td><td>3</td><td>9</td></tr>
    <tr><td>R6. Comptes orphelins et partagés</td><td>Ancien salarié ou prestataire ; comptes actifs non revus, compte générique ; accès non tracé</td><td>C23, C24, C25</td><td>3</td><td>3</td><td>9</td></tr>
    <tr><td>R7. Réponse à incident désordonnée</td><td>Incident inévitable ; ni procédure, ni journaux centralisés, ni annuaire ; preuves détruites, délais légaux manqués</td><td>C2, C7, C29</td><td>3</td><td>3</td><td>9</td></tr>
    <tr><td>R8. Fraude et hameçonnage</td><td>Faux fournisseur, faux dirigeant ; aucune sensibilisation ni signalement ; virement détourné</td><td>C30</td><td>3</td><td>3</td><td>9</td></tr>
    <tr><td>R9. Indisponibilité du portail clients</td><td>Certificat expiré, chaîne incomplète ; image et service clients</td><td>C27, C28</td><td>4</td><td>2</td><td>8</td></tr>
    <tr><td>R10. Fuite par vol de matériel</td><td>Vol de portable ; disques non chiffrés ; violation de données à notifier</td><td>C14, C13</td><td>2</td><td>3</td><td>6</td></tr>
  </tbody>
</table>
<p>V : vraisemblance, G : gravité, de 1 à 4. Les notes se discutent ; ce qui est attendu, c'est leur justification. R1 est classé premier parce que la compromission de comptes sans MFA est la porte d'entrée la plus fréquente des rançongiciels et qu'un indice concret figure au dossier.</p>

<h3>4. Mesures rapides (moins de cinq jours au total)</h3>
<table>
  <thead><tr><th>N°</th><th>Action</th><th>Risques</th><th>Charge</th><th>Précaution</th></tr></thead>
  <tbody>
    <tr><td>M0</td><td>Traitement de l'indice de compromission (section 1)</td><td>R1, R7</td><td>0,5 j</td><td>Laisser l'analyse au prestataire</td></tr>
    <tr><td>M1</td><td>Supprimer la publication RDP (règle 3) ; la comptable passe par le VPN</td><td>R1</td><td>0,25 j</td><td>Prévenir l'utilisatrice ; vérifier ensuite depuis l'extérieur qu'aucun port inattendu ne répond</td></tr>
    <tr><td>M2</td><td>Retirer <code>test.migr</code> et <code>svc-sauvegarde</code> des Admins du domaine, désactiver <code>test.migr</code>, les comptes des anciens salariés et le compte <code>maintenance</code> hors intervention</td><td>R3, R6</td><td>0,5 j</td><td>Tester une sauvegarde complète après le changement de droits de <code>svc-sauvegarde</code></td></tr>
    <tr><td>M3</td><td>Retirer l'écriture des utilisateurs sur le partage de SRV-SAV01 ; faire une copie complète sur un disque déconnecté et rangé hors site</td><td>R2</td><td>0,5 j</td><td>Vérifier que la sauvegarde nocturne fonctionne toujours</td></tr>
    <tr><td>M4</td><td>Supprimer les règles 7 et 9, remonter la règle 13 au-dessus de la règle 12, journaliser le refus final</td><td>R4, R7</td><td>0,25 j</td><td>Relever les compteurs des règles 7 et 9 avant suppression pour repérer un usage légitime</td></tr>
    <tr><td>M5</td><td>Renouveler le certificat du portail et configurer <code>fullchain.pem</code></td><td>R9</td><td>0,25 j</td><td>Test par <code>openssl s_client -showcerts</code></td></tr>
    <tr><td>M6</td><td>Mettre à jour la passerelle VPN et le pare-feu, puis SRV-LNX01 avec redémarrage</td><td>R1, R5</td><td>0,5 j</td><td>Fenêtre de maintenance annoncée, sauvegarde de configuration avant</td></tr>
    <tr><td>M7</td><td>Fiche réflexe « rançongiciel » et annuaire de crise imprimés</td><td>R7</td><td>0,5 j</td><td>Validation du nom de la personne habilitée à couper Internet</td></tr>
  </tbody>
</table>
<p>Total : <strong>3,25 jours</strong>, sans achat (hormis éventuellement un disque externe).</p>

<h3>5. Plan de remédiation</h3>
<table>
  <thead><tr><th>Horizon</th><th>Action</th><th>Risques</th><th>Charge</th><th>Responsable</th><th>Vérification</th></tr></thead>
  <tbody>
    <tr><td>Immédiat</td><td>M0 à M7</td><td>R1 à R7, R9</td><td>3,25 j</td><td>Technicien, direction</td><td>Liste de contrôle signée</td></tr>
    <tr><td>1 mois</td><td>P1. MFA sur le VPN (RADIUS ou solution du constructeur), nouvelle clé IPsec longue et aléatoire</td><td>R1</td><td>3 j</td><td>Technicien</td><td>Connexion refusée sans second facteur</td></tr>
    <tr><td>1 mois</td><td>P2. Windows LAPS sur tous les postes</td><td>R3</td><td>1 j</td><td>Technicien</td><td><code>Get-LapsADPassword</code> sur un poste de chaque vague</td></tr>
    <tr><td>1 mois</td><td>P3. Retrait des droits d'administration locaux, imprimantes déployées par GPO</td><td>R3</td><td>2 j</td><td>Technicien</td><td>Script de contrôle : groupe Administrateurs limité</td></tr>
    <tr><td>1 mois</td><td>P4. Sauvegarde hors ligne ou immuable durable, tirée par SRV-SAV01, test de restauration</td><td>R2</td><td>3 j</td><td>Technicien, direction (achat)</td><td>Restauration complète de SRV-FIC01 sur une VM de test</td></tr>
    <tr><td>1 mois</td><td>P5. Politique de mots de passe (12 caractères utilisateurs, PSO 16 caractères administrateurs, liste d'interdits), procédure de réinitialisation au support</td><td>R1, R6</td><td>1,5 j</td><td>Technicien</td><td><code>Get-ADUserResultantPasswordPolicy</code></td></tr>
    <tr><td>1 mois</td><td>P6. Comptes par niveau, GPO d'interdiction d'ouverture de session, Protected Users, gMSA pour la sauvegarde</td><td>R3</td><td>2 j</td><td>Technicien</td><td>Ouverture de session refusée d'un compte de niveau 0 sur un poste</td></tr>
    <tr><td>1 mois</td><td>P7. Matrice des flux complète et refonte des règles de FW-SIE-01, console de SRV-HV01 limitée au VLAN 99</td><td>R4</td><td>3 j</td><td>Technicien</td><td>Tests depuis chaque zone</td></tr>
    <tr><td>1 mois</td><td>P8. Durcissement de SRV-LNX01 et des serveurs Debian (SSH, services, pare-feu local, unattended-upgrades)</td><td>R5</td><td>1 j</td><td>Technicien</td><td>Script de contrôle Bash</td></tr>
    <tr><td>1 mois</td><td>P9. GPO des postes : BitLocker avec clés dans l'AD, règles ASR en audit, pare-feu local, LLMNR et NetBIOS désactivés, protection contre les falsifications rétablie</td><td>R4, R10</td><td>3 j</td><td>Technicien</td><td>Script de contrôle PowerShell</td></tr>
    <tr><td>3 à 6 mois</td><td>P10. Remplacement ou migration des 3 postes Windows 10</td><td>R5</td><td>1,5 j</td><td>Technicien, direction (achat)</td><td>Inventaire sans Windows 10</td></tr>
    <tr><td>3 à 6 mois</td><td>P11. Centralisation des journaux et alertes (connexions VPN inhabituelles, échecs répartis, 4720, 4728, 1102)</td><td>R7</td><td>4 j</td><td>Technicien</td><td>Alerte déclenchée par un test</td></tr>
    <tr><td>3 à 6 mois</td><td>P12. Renouvellement ACME du portail et supervision des expirations</td><td>R9</td><td>0,5 j</td><td>Technicien</td><td><code>certbot renew --dry-run</code></td></tr>
    <tr><td>3 à 6 mois</td><td>P13. Processus de correctifs : inventaire, vagues, délais validés</td><td>R5</td><td>2 j</td><td>Technicien, direction (délais)</td><td>Taux de conformité mensuel</td></tr>
    <tr><td>3 à 6 mois</td><td>P14. Procédure arrivée, mutation, départ avec les RH ; revue trimestrielle des comptes à privilèges</td><td>R6</td><td>1 j</td><td>Technicien, RH</td><td>Revue datée et validée</td></tr>
    <tr><td>3 à 6 mois</td><td>P15. Charte révisée et charte de l'administrateur (contenu technique)</td><td>R8</td><td>1 j</td><td>Direction, RH, technicien</td><td>Charte annexée au règlement intérieur</td></tr>
    <tr><td>3 à 6 mois</td><td>P16. Sensibilisation (session, kits de Cybermalveillance.gouv.fr, adresse de signalement, procédure de vérification des RIB)</td><td>R8</td><td>1,5 j</td><td>Technicien, direction</td><td>Taux de signalement</td></tr>
    <tr><td>3 à 6 mois</td><td>P17. Remplacement du NAS SMB1, puis SMB1 désactivé sur les 6 postes</td><td>R5</td><td>1 j</td><td>Technicien, direction (achat)</td><td>SMB1 à l'état Disabled partout</td></tr>
  </tbody>
</table>
<p>Charges : immédiat 3,25 j ; un mois 19,5 j ; trois à six mois 12,5 j ; <strong>total 35,25 jours</strong>, soit environ sept semaines de travail d'un technicien à plein temps. M. Dupont assurant aussi l'exploitation, le plan doit être étalé sur six mois ou appuyé par un prestataire pour les chantiers les plus lourds (P1, P4, P11). Achats : disques ou solution de sauvegarde immuable, solution MFA si le pare-feu ne l'inclut pas, trois postes, un NAS.</p>
<p><strong>Décisions de la direction</strong> : validation du plan et du budget ; décisions liées à l'incident (prestataire, plainte, notification CNIL) ; délais cibles de correctifs ; acceptation écrite des risques résiduels (par exemple le NAS en SMB1 jusqu'à son remplacement) ; charte et règlement intérieur ; question NIS 2 au conseil juridique.</p>

<h3>6. Scripts de contrôle (partie sur VM)</h3>
<p>Sur SRV-LNX01, à exécuter avec <code>sudo</code> :</p>
<pre><code class="lang-bash">#!/bin/bash
# controle-lnx.sh : une ligne « mesure;état » par point de contrôle
echo "mesure;etat"
if dpkg -s unattended-upgrades &gt;/dev/null 2&gt;&amp;1; then echo "mises a jour automatiques;conforme"; else echo "mises a jour automatiques;NON conforme"; fi
if [ -e /var/run/reboot-required ]; then echo "redemarrage en attente;NON conforme"; else echo "redemarrage en attente;conforme"; fi
if sshd -T 2&gt;/dev/null | grep -qi '^permitrootlogin no'; then echo "ssh root interdit;conforme"; else echo "ssh root interdit;NON conforme"; fi
if sshd -T 2&gt;/dev/null | grep -qi '^passwordauthentication no'; then echo "ssh par cle seulement;conforme"; else echo "ssh par cle seulement;NON conforme"; fi
if ss -tuln | grep -q ':631 '; then echo "cups absent;NON conforme"; else echo "cups absent;conforme"; fi
if nft list ruleset 2&gt;/dev/null | grep -q 'policy drop'; then echo "pare-feu local;conforme"; else echo "pare-feu local;NON conforme"; fi</code></pre>
<p>Sur PC-SIE-012, dans PowerShell ouvert en administrateur (plusieurs commandes l'exigent) :</p>
<pre><code class="lang-powershell"># controle-poste.ps1 : un objet par point de contrôle, exporté en CSV
$profilsInactifs = @(Get-NetFirewallProfile | Where-Object { "$($_.Enabled)" -ne 'True' })
$admins = @(Get-LocalGroupMember -SID "S-1-5-32-544" | Select-Object -ExpandProperty Name)
$controles = @(
    [pscustomobject]@{ Mesure = 'Protection contre les falsifications'; Conforme = [bool](Get-MpComputerStatus).IsTamperProtected; Detail = '' }
    [pscustomobject]@{ Mesure = 'Pare-feu actif sur les trois profils'; Conforme = ($profilsInactifs.Count -eq 0); Detail = ($profilsInactifs.Name -join ', ') }
    [pscustomobject]@{ Mesure = 'BitLocker actif sur C:'; Conforme = ("$((Get-BitLockerVolume -MountPoint 'C:').ProtectionStatus)" -eq 'On'); Detail = '' }
    [pscustomobject]@{ Mesure = 'SMB1 desactive'; Conforme = ("$((Get-WindowsOptionalFeature -Online -FeatureName SMB1Protocol).State)" -eq 'Disabled'); Detail = '' }
    [pscustomobject]@{ Mesure = 'Utilisateurs non administrateurs'; Conforme = (-not ($admins -match 'Utilisateurs du domaine')); Detail = ($admins -join ', ') }
)
$controles | Export-Csv -Path "$env:USERPROFILE&#92;Desktop&#92;$env:COMPUTERNAME-securite.csv" -NoTypeInformation -Encoding UTF8 -Delimiter ';'
$controles | Format-Table -AutoSize</code></pre>
<p>Le profil du pare-feu est comparé sous forme de texte : la propriété <code>Enabled</code> n'est pas un booléen mais une énumération (<code>GpoBoolean</code>, valeurs True, False ou NotConfigured). Corrections sur les VM : <code>Disable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol -NoRestart</code> puis redémarrage, retrait du groupe avec <code>Remove-LocalGroupMember</code> ; sur SRV-LNX01, <code>PermitRootLogin no</code> et <code>PasswordAuthentication no</code> une fois la clé en place (en vérifiant avec <code>sshd -T</code> et en gardant une session ouverte), <code>systemctl disable --now</code> et <code>apt purge</code> de CUPS, installation d'unattended-upgrades, politique nftables du cours, redémarrage. Le second passage des scripts doit afficher « conforme » partout, sauf BitLocker si la VM n'a pas de TPM virtuel : on le note comme limite du laboratoire.</p>

<h3>7. Note de synthèse pour la direction (exemple)</h3>
<blockquote>
<p><strong>Niveau actuel</strong> : les protections de base existent (pare-feu, antivirus, sauvegarde), mais plusieurs portes restent grandes ouvertes ; un attaquant ordinaire, sans moyens particuliers, pourrait arrêter l'activité.</p>
<p><strong>Trois risques majeurs</strong> : 1) un mot de passe volé suffit pour entrer dans notre réseau depuis Internet, et une connexion suspecte a été constatée le 18 novembre, actuellement en cours de traitement ; 2) en cas de rançongiciel, nos sauvegardes seraient détruites avec le reste, et les tournées pourraient être arrêtées plusieurs semaines ; 3) un seul poste infecté pourrait donner à l'attaquant le contrôle de tout le système.</p>
<p><strong>Déjà fait cette semaine</strong> (3 jours) : accès suspect bloqué, accès à distance dangereux fermé, comptes inutiles désactivés, copie de sauvegarde mise à l'abri, certificat du portail renouvelé.</p>
<p><strong>Plan</strong> : 20 jours de travail dans le mois (double authentification, sauvegarde protégée, cloisonnement des droits), puis 12 jours sur six mois ; total 35 jours, avec quelques achats (sauvegarde, trois postes, un NAS).</p>
<p><strong>Décisions attendues</strong> : validation du plan et du budget, recours au prestataire pour l'incident, dépôt de plainte, notification éventuelle à la CNIL, révision de la charte avec les RH.</p>
</blockquote>`,
  grille: [
    { critere: "Indice de compromission repéré et traité en priorité : qualification, gestes, personnes prévenues, preuves, plainte, analyse RGPD", points: 3 },
    { critere: "Tableau des constats complet, factuel, chaque constat relié à sa pièce, au critère menacé et au principe enfreint", points: 4 },
    { critere: "Registre des risques : menace, vulnérabilité, impact décrits, notes justifiées, classement cohérent avec les menaces dominantes", points: 3 },
    { critere: "Mesures rapides pertinentes, peu coûteuses, chiffrées, avec précautions et effets de bord", points: 2 },
    { critere: "Plan de remédiation en trois horizons : actions reliées aux risques, charges réalistes et totalisées, responsables, vérifications, décisions de la direction identifiées", points: 4 },
    { critere: "Scripts de contrôle fonctionnels sur les VM, résultats avant et après correction", points: 2 },
    { critere: "Note de synthèse d'une page, en termes de risques métier, compréhensible par la direction", points: 2 }
  ]
});
