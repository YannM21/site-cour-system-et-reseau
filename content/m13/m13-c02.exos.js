COURSE.registerExos({
  id: "m13-c02",
  exercices: [
    {
      titre: "Supprimer, restreindre, protéger, tracer",
      niveau: 1,
      enonce: `
<p>Classez chacune des mesures suivantes dans l'une des quatre idées du durcissement (supprimer, restreindre, protéger, tracer) et indiquez la menace ou l'attaque qu'elle contre en premier lieu.</p>
<ol>
  <li>Désinstaller CUPS d'un serveur web sans imprimante.</li>
  <li>N'autoriser le port 22 de SRV-LNX01 que depuis 10.10.99.0/24.</li>
  <li>Activer BitLocker sur les portables des commerciaux.</li>
  <li>Ajouter une règle <code>auditctl -w /etc/sudoers -p wa -k sudoers</code>.</li>
  <li>Désactiver LLMNR et NetBIOS sur TCP/IP par GPO.</li>
  <li>Déployer Windows LAPS sur tous les postes.</li>
  <li>Activer la journalisation des paquets bloqués du pare-feu Windows sur les serveurs.</li>
  <li>Retirer les utilisateurs du groupe local Administrateurs.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Mesure</th><th>Idée</th><th>Menace contrée</th></tr></thead>
  <tbody>
    <tr><td>1. CUPS désinstallé</td><td>Supprimer</td><td>Exploitation d'une faille d'un service inutile exposé</td></tr>
    <tr><td>2. SSH limité au VLAN 99</td><td>Restreindre</td><td>Tentatives de connexion SSH depuis les autres réseaux, y compris depuis un poste utilisateur compromis</td></tr>
    <tr><td>3. BitLocker</td><td>Protéger</td><td>Lecture du disque d'un portable volé</td></tr>
    <tr><td>4. Règle auditd</td><td>Tracer</td><td>Modification discrète des droits sudo (persistance, élévation de privilèges)</td></tr>
    <tr><td>5. LLMNR et NetBIOS désactivés</td><td>Supprimer</td><td>Capture d'empreintes de mot de passe par une machine qui répond « c'est moi » aux résolutions de secours</td></tr>
    <tr><td>6. Windows LAPS</td><td>Protéger (et restreindre la lecture du mot de passe)</td><td>Mouvement latéral avec un mot de passe d'administrateur local commun à tous les postes</td></tr>
    <tr><td>7. Journalisation des blocages</td><td>Tracer</td><td>Absence de détection et de diagnostic</td></tr>
    <tr><td>8. Utilisateurs non administrateurs</td><td>Restreindre</td><td>Installation de logiciels malveillants, extraction des secrets de LSASS après compromission d'une session</td></tr>
  </tbody>
</table>
<p>Certaines mesures relèvent de deux idées à la fois ; l'important est de savoir quel risque chacune réduit, pour pouvoir la justifier et la prioriser.</p>`
    },
    {
      titre: "Lire l'état de sécurité d'un poste Windows",
      niveau: 2,
      enonce: `
<p>Le poste PC-SIE-012 revient d'une intervention d'un prestataire. Vous relevez son état (sorties présentées comme exemple représentatif) :</p>
<pre class="terminal">PS&gt; Get-MpComputerStatus | Select-Object AMRunningMode, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated, IsTamperProtected

AMRunningMode RealTimeProtectionEnabled AntivirusSignatureLastUpdated IsTamperProtected
------------- ------------------------- ----------------------------- -----------------
Normal                             True 23/11/2026 07:12:45                       False

PS&gt; Get-NetFirewallProfile | Select-Object Name, Enabled

Name    Enabled
----    -------
Domain     True
Private   False
Public     True

PS&gt; Get-BitLockerVolume | Select-Object MountPoint, VolumeStatus, EncryptionPercentage, ProtectionStatus

MountPoint VolumeStatus     EncryptionPercentage ProtectionStatus
---------- ------------     -------------------- ----------------
C:         FullyDecrypted                      0              Off

PS&gt; Get-WindowsOptionalFeature -Online -FeatureName SMB1Protocol | Select-Object FeatureName, State

FeatureName  State
-----------  -----
SMB1Protocol Enabled</pre>
<ol>
  <li>Relevez les quatre écarts par rapport à la configuration attendue et le risque associé à chacun.</li>
  <li>Indiquez comment corriger chaque écart, en précisant la précaution à prendre avant le chiffrement du disque.</li>
  <li>Le prestataire explique avoir activé SMB1 « pour que le poste accède au vieux NAS de l'atelier ». Que proposez-vous ?</li>
  <li>Comment éviter que ce type d'écart passe inaperçu à l'avenir ?</li>
</ol>`,
      correction: `
<ol>
  <li>Écarts :
    <ul>
      <li><strong>Protection contre les falsifications désactivée</strong> (<code>IsTamperProtected</code> à False) : un logiciel malveillant ou un utilisateur peut désactiver Defender. La protection temps réel et les signatures sont, elles, correctes.</li>
      <li><strong>Pare-feu désactivé sur le profil privé</strong> : le pare-feu doit être actif sur les trois profils ; si le poste se retrouve un jour sur un réseau classé privé, plus rien ne filtre les entrées.</li>
      <li><strong>Disque non chiffré</strong> : en cas de vol, toutes les données sont lisibles.</li>
      <li><strong>SMB1 installé</strong> : protocole sans chiffrement ni protection d'intégrité, exploité par WannaCry et NotPetya.</li>
    </ul>
  </li>
  <li>Corrections :
    <ul>
      <li>Réactiver la protection contre les falsifications dans l'application Sécurité Windows (Protection contre les virus et menaces, paramètres), ou depuis la console de gestion centralisée si le poste en dépend ; elle est conçue pour ne pas se désactiver par un simple script local.</li>
      <li>Pare-feu : réactiver le profil, et surtout vérifier la GPO qui doit l'imposer (une GPO correcte aurait empêché l'écart). En dépannage : <code>Set-NetFirewallProfile -Profile Private -Enabled True</code> (les règles sont détaillées en m13-c03).</li>
      <li>BitLocker : <strong>avant</strong> d'activer, s'assurer que la GPO de sauvegarde automatique des clés de récupération dans l'Active Directory s'applique au poste ; après activation, vérifier que la clé apparaît bien dans l'AD, puis contrôler <code>Get-BitLockerVolume</code> (ProtectionStatus à On) ou <code>manage-bde -status C:</code>.</li>
      <li>SMB1 : <code>Disable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol -NoRestart</code>, puis redémarrage planifié avec l'utilisateur.</li>
    </ul>
  </li>
  <li>Ne pas laisser SMB1 sur le poste pour un équipement obsolète : vérifier si le NAS dispose d'une mise à jour qui prend en charge SMB2 ou SMB3 ; sinon, planifier son remplacement. En attendant, l'exception est <strong>documentée, justifiée, datée</strong> et limitée au strict nécessaire (un seul poste, le NAS isolé), conformément à la démarche du cours ; la réactivation par un prestataire sans trace écrite n'est pas acceptable.</li>
  <li>Contrôles réguliers : un script d'inventaire de sécurité qui relève ces quatre points sur tout le parc et signale les écarts, des GPO qui imposent l'état attendu, et une fiche de configuration du poste type ; plus une procédure d'intervention des prestataires qui exige un compte rendu des modifications.</li>
</ol>`
    },
    {
      titre: "Déployer Windows LAPS",
      niveau: 2,
      enonce: `
<p>Les 50 postes de Transports Durand ont été installés à partir de la même image : le compte Administrateur local a le même mot de passe partout, connu de plusieurs anciens techniciens.</p>
<ol>
  <li>Expliquez à votre responsable, en trois phrases, pourquoi cette situation est dangereuse, en vous appuyant sur une tactique d'attaque.</li>
  <li>Remettez dans l'ordre et commentez les opérations suivantes : a) <code>Get-LapsADPassword -Identity PC-SIE-012 -AsPlainText</code> ; b) créer et lier la GPO Windows LAPS à l'unité d'organisation des postes ; c) <code>Update-LapsADSchema</code> ; d) <code>Set-LapsADComputerSelfPermission -Identity "OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example"</code> ; e) attendre l'application de la GPO sur un groupe pilote.</li>
  <li>Qui peut lire le mot de passe stocké dans l'AD ? Que se passe-t-il pour un technicien qui n'en a pas le droit ?</li>
  <li>Pourquoi ne faut-il pas installer « Microsoft LAPS » trouvé sur un ancien tutoriel ?</li>
  <li>LAPS suffit-il ? Quelle mesure complémentaire concerne les utilisateurs eux-mêmes ?</li>
</ol>`,
      correction: `
<ol>
  <li>« Un attaquant qui compromet un seul poste, par exemple après un hameçonnage, peut récupérer l'empreinte du mot de passe d'administrateur local. Comme ce mot de passe est le même partout, il peut alors se connecter en administrateur à tous les autres postes : c'est le mouvement latéral, qui transforme un incident sur un poste en incident sur tout le parc. De plus, d'anciens techniciens et prestataires connaissent ce mot de passe. »</li>
  <li>Ordre : <strong>c, d, b, e, a</strong>.
    <ul>
      <li>c) <code>Update-LapsADSchema</code> : une seule fois, par un administrateur du schéma, pour ajouter les attributs de Windows LAPS aux objets ordinateurs.</li>
      <li>d) <code>Set-LapsADComputerSelfPermission</code> : autorise les ordinateurs de l'UO à écrire leur propre mot de passe dans leur objet.</li>
      <li>b) La GPO Windows LAPS définit notamment l'annuaire de sauvegarde (AD), la complexité et la période de renouvellement.</li>
      <li>e) On l'applique d'abord à un pilote, comme toute mesure de durcissement.</li>
      <li>a) On vérifie qu'un mot de passe unique est bien stocké pour un poste pilote.</li>
    </ul>
  </li>
  <li>Le mot de passe est stocké dans un attribut protégé de l'objet ordinateur, <strong>lisible seulement par les groupes autorisés</strong> (les administrateurs du domaine, et les groupes auxquels on a délégué ce droit sur l'UO, par exemple le support). Un technicien sans ce droit n'obtient pas le mot de passe : la commande ne renvoie rien d'exploitable ou échoue faute d'autorisation. Le contrôle d'accès repose sur les permissions de l'attribut dans l'AD, pas sur la commande.</li>
  <li>L'ancien Microsoft LAPS, qu'il fallait installer séparément, est <strong>obsolète</strong> : Windows LAPS est intégré à Windows depuis les mises à jour d'avril 2023 (Windows 10, 11 et Server 2019 et ultérieurs) et le remplace.</li>
  <li>Non : il faut aussi <strong>retirer les utilisateurs du groupe local Administrateurs</strong> ; ils travaillent avec un compte standard et l'UAC demande l'élévation par un technicien en cas de besoin. LAPS rend le compte d'administration local unique par poste ; le moindre privilège empêche l'utilisateur, et ce qu'il lance, d'être administrateur.</li>
</ol>`
    },
    {
      titre: "Durcir SRV-LNX01",
      niveau: 2,
      enonce: `
<p>SRV-LNX01 (Debian 13) héberge l'application web interne de suivi des tournées (nginx). Vous relevez (exemple représentatif) :</p>
<pre class="terminal">$ sudo ss -tulpn
Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
udp   UNCONN 0      0            0.0.0.0:5353       0.0.0.0:*     users:(("avahi-daemon",pid=644,fd=12))
udp   UNCONN 0      0            0.0.0.0:631        0.0.0.0:*     users:(("cups-browsed",pid=812,fd=7))
tcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*     users:(("sshd",pid=701,fd=3))
tcp   LISTEN 0      4096       127.0.0.1:631        0.0.0.0:*     users:(("cupsd",pid=790,fd=7))
tcp   LISTEN 0      511          0.0.0.0:80         0.0.0.0:*     users:(("nginx",pid=905,fd=6))
tcp   LISTEN 0      511          0.0.0.0:443        0.0.0.0:*     users:(("nginx",pid=905,fd=6))</pre>
<p>Par ailleurs, <code>/var/log/unattended-upgrades/</code> n'existe pas et le fichier <code>/var/run/reboot-required</code> est présent depuis trois mois.</p>
<ol>
  <li>Quels services sont inutiles pour le rôle du serveur ? Écrivez les commandes pour les arrêter, les désactiver et les désinstaller.</li>
  <li>Que signifient l'absence du dossier de journaux d'unattended-upgrades et la présence de <code>reboot-required</code> ? Corrigez.</li>
  <li>Écrivez la politique ufw : refus des entrées par défaut, SSH depuis le VLAN 99 seulement, HTTP et HTTPS pour les utilisateurs du siège (10.10.20.0/24) et de l'agence (10.20.20.0/24). Vous êtes connecté en SSH depuis 10.10.99.20 : dans quel ordre procédez-vous ?</li>
  <li>Rendez permanentes les règles d'audit sur <code>/etc/passwd</code> et <code>/etc/sudoers</code>. Pourquoi ces journaux doivent-ils quitter le serveur ?</li>
  <li>Un développeur propose de désactiver AppArmor parce que nginx « n'arrive pas à lire » un nouveau dossier. Que répondez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>avahi-daemon</strong> (découverte de services sur le réseau local, UDP 5353) et <strong>CUPS</strong> (<code>cupsd</code> et <code>cups-browsed</code>, impression) n'ont rien à faire sur un serveur web. SSH (administration) et nginx (80, 443) sont nécessaires.
<pre><code class="lang-bash">sudo systemctl disable --now cups.service cups-browsed.service avahi-daemon.service avahi-daemon.socket
sudo apt purge cups cups-browsed avahi-daemon
sudo ss -tulpn</code></pre>
  Le socket d'avahi est désactivé aussi, sinon une requête pourrait relancer le service avant sa désinstallation. Une installation minimale les aurait évités dès le départ.</li>
  <li>Le dossier absent indique qu'<strong>unattended-upgrades n'est pas installé</strong> : aucune mise à jour de sécurité n'est appliquée automatiquement. <code>reboot-required</code> présent depuis trois mois : un noyau ou une bibliothèque mis à jour <strong>n'est pas actif</strong> ; le serveur tourne avec du code vulnérable.
<pre><code class="lang-bash">sudo apt install unattended-upgrades apt-listchanges
sudo dpkg-reconfigure -plow unattended-upgrades
grep -v '^//' /etc/apt/apt.conf.d/50unattended-upgrades | grep -i security
sudo unattended-upgrade --dry-run --debug
# Redémarrage dans la fenêtre de maintenance annoncée aux utilisateurs
sudo systemctl reboot</code></pre>
  Ensuite, une fenêtre de redémarrage régulière, et <code>needrestart</code> pour repérer les services à relancer.</li>
  <li>On ajoute <strong>d'abord</strong> la règle d'administration, on garde la console de l'hyperviseur ouverte, et on n'active qu'à la fin :
<pre><code class="lang-bash">sudo apt install ufw
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 10.10.99.0/24 to any port 22 proto tcp
sudo ufw allow from 10.10.20.0/24 to any port 80 proto tcp
sudo ufw allow from 10.10.20.0/24 to any port 443 proto tcp
sudo ufw allow from 10.20.20.0/24 to any port 80 proto tcp
sudo ufw allow from 10.20.20.0/24 to any port 443 proto tcp
sudo ufw enable
sudo ufw status verbose</code></pre>
  Les règles par défaut ne s'appliquent qu'à l'activation : comme la règle SSH du VLAN 99 existe déjà à ce moment, votre session depuis 10.10.99.20 reste ouverte. Dans l'ordre inverse, vous vous couperiez l'accès.</li>
  <li>Les règles saisies avec <code>auditctl</code> sont perdues au redémarrage ; on les écrit dans un fichier de <code>/etc/audit/rules.d/</code>, par exemple <code>/etc/audit/rules.d/comptes.rules</code> :
<pre><code class="lang-text">-w /etc/passwd -p wa -k comptes
-w /etc/sudoers -p wa -k sudoers</code></pre>
  Elles sont chargées au démarrage d'auditd (ou immédiatement avec <code>sudo augenrules --load</code>). Les journaux doivent être <strong>centralisés</strong> (m14-c04) : un attaquant devenu root peut effacer les journaux locaux, et la traçabilité disparaîtrait avec eux.</li>
  <li>Non : AppArmor confine nginx, ce qui limite les dégâts si l'application est compromise. On lit les refus (<code>journalctl -k | grep apparmor</code>) et on ajuste le profil pour autoriser précisément le nouveau dossier. Désactiver AppArmor reviendrait à retirer une couche de défense pour régler un problème de configuration.</li>
</ol>`
    },
    {
      titre: "Organiser la gestion des correctifs",
      niveau: 3,
      enonce: `
<p>La direction de Transports Durand vous demande « un vrai processus de mises à jour ». Situation actuelle : les postes se mettent à jour « quand Windows le décide », les serveurs Windows sont corrigés « quand on y pense », les commutateurs n'ont jamais été mis à jour. Trois postes de l'atelier sont encore sous Windows 10 sans programme ESU. Une ancienne VM Debian 12, SRV-ARCH01, héberge le logiciel de paie archivé, consulté deux fois par an.</p>
<ol>
  <li>Décrivez les six étapes du processus appliquées à Transports Durand : que met-on dans l'inventaire, quelles sources de veille, comment évalue-t-on la priorité ?</li>
  <li>Proposez des vagues de déploiement concrètes pour les correctifs mensuels de Microsoft (composition, délai entre les vagues).</li>
  <li>Proposez des délais cibles par niveau de priorité. Qui les valide ?</li>
  <li>Un jeudi, le CERT-FR publie une alerte sur une faille activement exploitée de la passerelle VPN. Que fait la procédure d'urgence ?</li>
  <li>Que faites-vous des trois postes Windows 10 et de SRV-ARCH01 ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Inventaire</strong> : toutes les machines (postes, serveurs, VM, hyperviseur SRV-HV01), leurs systèmes et versions, les logiciels tiers (navigateurs, lecteur PDF, outils de prise en main à distance), les équipements réseau et de sécurité (RT-SIE-01, RT-GRE-01, SW-SIE-01 à 03, FW-SIE-01, passerelle VPN), les équipements « invisibles » (copieurs, bornes Wi-Fi, onduleurs), avec la <strong>date de fin de support</strong> de chacun.</li>
      <li><strong>Veille</strong> : avis et alertes du CERT-FR, publications des éditeurs (Patch Tuesday le deuxième mardi du mois, bulletins des constructeurs réseau, sécurité Debian).</li>
      <li><strong>Évaluation</strong> : machines concernées, priorité croisant gravité CVSS, exposition (accessible depuis Internet ?) et exploitation réelle (alerte CERT-FR, catalogue KEV).</li>
      <li><strong>Test</strong> sur un pilote, <strong>déploiement par vagues</strong> avec plan de retour arrière, <strong>vérification</strong> du taux de conformité et relance des machines en échec ou non redémarrées.</li>
    </ul>
  </li>
  <li>Exemple : vague 0 (J+1) : postes du service Informatique et un serveur de test ; vague 1 (J+3) : un poste par service, choisis parmi des utilisateurs volontaires ; vague 2 (J+7) : le reste du parc ; vague 3 (J+7 à J+10) : serveurs, critiques en dernier (SRV-DC01 puis, après vérification, SRV-DC02, jamais les deux le même soir), dans une fenêtre de maintenance annoncée, après vérification de la sauvegarde.</li>
  <li>Exemple : faille activement exploitée sur un équipement exposé à Internet : <strong>48 heures</strong> ; faille critique : <strong>7 jours</strong> ; autres correctifs : cycle mensuel. Ces délais engagent l'organisation (fenêtres de maintenance, interruptions) : ils sont <strong>validés par la direction</strong>.</li>
  <li>Procédure d'urgence : vérifier dans l'inventaire la version de la passerelle ; appliquer le correctif sans attendre le cycle mensuel (le test se limite à une vérification rapide du service) ou, faute de correctif, appliquer les mesures de contournement de l'éditeur, voire couper l'accès en attendant ; prévenir les télétravailleurs ; rechercher dans les journaux des traces d'exploitation antérieures, comme l'ont fait les organisations bien préparées dans le cas réel du cours.</li>
  <li>
    <ul>
      <li><strong>Windows 10</strong> : fin de support le 14 octobre 2025 ; sans ESU, ces postes ne reçoivent plus aucun correctif et ne peuvent plus être sécurisés. Migration vers Windows 11 ou remplacement, à planifier sans délai ; en attendant, isolement dans un segment dédié, documenté comme exception avec date de fin.</li>
      <li><strong>SRV-ARCH01 (Debian 12)</strong> : plus suivi par l'équipe de sécurité de Debian depuis mi-2026 ; seul le support LTS communautaire couvre encore une partie des paquets. Options : migration vers Debian 13, ou, puisque l'usage est rare, VM éteinte en dehors des consultations, isolée et sans accès Internet, exception documentée et revue. Sa date de fin de support doit figurer dans l'inventaire.</li>
    </ul>
  </li>
</ol>`
    },
    {
      titre: "Quatre incidents après une campagne de durcissement",
      niveau: 3,
      enonce: `
<p>La semaine suivant le déploiement de nouvelles GPO de durcissement et des mises à jour de Windows 11 24H2, le support reçoit quatre tickets. Pour chacun, expliquez la cause probable, la bonne réponse et la mauvaise réponse à éviter.</p>
<ol>
  <li>Le copieur multifonction de l'Exploitation, acheté en 2014, ne parvient plus à déposer les numérisations sur le partage de SRV-FIC01.</li>
  <li>Un utilisateur se plaint qu'en tapant <code>&#92;&#92;SRV-FIQ01&#92;Compta</code>, il obtient maintenant immédiatement une erreur, alors qu'« avant ça cherchait un moment ».</li>
  <li>Après une mise à jour du micrologiciel, le portable de Lucas Petit affiche au démarrage un écran bleu demandant une clé de récupération de 48 chiffres.</li>
  <li>Un collègue a activé ufw sur un serveur Debian distant, après avoir saisi <code>ufw default deny incoming</code> ; il n'arrive plus à s'y connecter.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Cause</strong> : le copieur ne prend sans doute en charge que SMB1, désormais désactivé, ou ne gère pas la signature SMB, désormais exigée. <strong>Bonne réponse</strong> : chercher une mise à jour du micrologiciel du copieur (prise en charge de SMB2 ou SMB3 et de la signature), sinon planifier son remplacement ; en attendant, solution de contournement limitée (numérisation vers la messagerie, par exemple) et exception documentée et datée. <strong>À éviter</strong> : réactiver SMB1 ou désactiver la signature sur tout le parc.</li>
  <li><strong>Cause</strong> : LLMNR et NetBIOS sont désactivés ; après l'échec de la résolution DNS (faute de frappe dans le nom), le poste ne diffuse plus de demande de secours et l'erreur est immédiate. <strong>Bonne réponse</strong> : rassurer l'utilisateur, corriger le chemin (<code>&#92;&#92;SRV-FIC01&#92;Compta</code>) ; c'est exactement le comportement voulu, qui supprime l'occasion de capturer son empreinte de mot de passe. <strong>À éviter</strong> : réactiver LLMNR.</li>
  <li><strong>Cause</strong> : la mise à jour du micrologiciel a modifié les mesures de la chaîne de démarrage ; le TPM ne libère plus la clé et BitLocker demande la clé de récupération. <strong>Bonne réponse</strong> : vérifier l'identité de l'utilisateur, retrouver la clé dans l'AD (onglet de récupération BitLocker de l'objet ordinateur, en comparant l'identifiant de clé affiché à l'écran), la lui dicter, puis vérifier que le poste redémarre normalement. C'est pour ce cas que la sauvegarde des clés dans l'AD est un prérequis du déploiement. <strong>À éviter</strong> : réinstaller le poste, ce qui perdrait les données locales.</li>
  <li><strong>Cause</strong> : la politique de refus par défaut a été activée sans règle autorisant SSH. <strong>Bonne réponse</strong> : se connecter par la console de l'hyperviseur, ajouter <code>sudo ufw allow from 10.10.99.0/24 to any port 22 proto tcp</code>, vérifier avec <code>sudo ufw status verbose</code>. <strong>À éviter</strong> : désactiver définitivement le pare-feu ; et pour la suite, toujours ajouter la règle d'administration avant l'activation, console ouverte.</li>
</ol>
<p>Point commun : chaque mesure de durcissement a un effet de bord possible ; d'où le pilote, la documentation des exceptions et une réponse qui corrige la cause sans défaire la protection.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle démarche correspond au durcissement d'un système ?", choix: ["Installer un second antivirus en complément de Microsoft Defender sur chaque machine", "Supprimer l'inutile, restreindre, protéger et tracer", "Appliquer tout un référentiel en une fois", "Désactiver le pare-feu pour éviter les blocages"], bonne: 1, explication: "Le durcissement adapte la configuration à l'usage réel selon quatre idées : supprimer, restreindre, protéger, tracer. Un référentiel s'applique par lots, après test sur un pilote." },
      { q: "Comment déployer un référentiel de sécurité Microsoft sur le parc ?", choix: ["L'importer, le comparer avec Policy Analyzer, puis le déployer par lots sur une UO pilote", "Le lier directement à la racine du domaine pour que tous les postes et serveurs le reçoivent le jour même", "L'appliquer uniquement aux contrôleurs de domaine", "Le copier poste par poste dans la stratégie locale de sécurité"], bonne: 0, explication: "On importe les GPO dans un environnement de test, on les compare à la configuration existante avec Policy Analyzer, puis on déploie par lots cohérents sur une UO pilote avant de généraliser." },
      { q: "IsTamperProtected vaut False sur un poste. Quel est le risque ?", choix: ["Les signatures antivirus ne se mettent plus à jour automatiquement chaque jour", "L'analyse rapide est impossible", "Un logiciel malveillant peut désactiver Defender", "Le pare-feu est désactivé"], bonne: 2, explication: "La protection contre les falsifications empêche la désactivation de Defender par un programme ou un utilisateur. Elle n'a pas d'effet sur les signatures, les analyses ou le pare-feu." },
      { q: "Comment introduire une règle ASR sur le parc ?", choix: ["Directement en mode blocage", "En mode audit, puis en blocage après quelques semaines", "Uniquement sur les serveurs, les postes n'étant pas concernés par ces règles", "En désactivant d'abord Microsoft Defender"], bonne: 1, explication: "Le mode audit journalise sans bloquer et permet de repérer les faux positifs ; après deux à quatre semaines sans gêne, la règle passe en blocage." },
      { q: "Avant de déployer BitLocker sur les portables, que devez-vous mettre en place ?", choix: ["Un code PIN de 4 chiffres identique pour tous", "La désactivation du TPM", "Une copie complète de chaque disque sur une clé USB remise à l'utilisateur", "La sauvegarde automatique des clés de récupération dans l'AD"], bonne: 3, explication: "Un disque chiffré dont la clé de récupération est perdue est un disque perdu. La sauvegarde des clés dans l'AD (ou Entra ID) se configure par GPO et se vérifie avant le déploiement." },
      { q: "Que protège Credential Guard ?", choix: ["Les secrets d'authentification conservés par LSASS", "Les fichiers chiffrés par BitLocker", "Les mots de passe que les utilisateurs enregistrent dans leur navigateur web", "Les clés SSH des serveurs Linux"], bonne: 0, explication: "Credential Guard isole dans un environnement protégé par la virtualisation les secrets d'authentification (empreintes, tickets Kerberos) que LSASS conserve, ce qui gêne leur extraction pour un pass-the-hash." },
      { q: "Un utilisateur tape un nom de serveur erroné. En quoi LLMNR activé est-il dangereux ?", choix: ["Il envoie systématiquement le mot de passe de l'utilisateur en clair au serveur DNS du domaine", "Il bloque le poste pendant plusieurs minutes", "N'importe quelle machine du réseau local peut répondre et capturer l'authentification", "Il désactive temporairement la signature SMB du poste"], bonne: 2, explication: "Après l'échec du DNS, le poste diffuse sa demande ; une machine piégée répond « c'est moi » et reçoit la tentative d'authentification, dont elle capture l'empreinte du mot de passe." },
      { q: "Pourquoi Windows LAPS réduit-il le mouvement latéral ?", choix: ["Il supprime le compte Administrateur local et interdit toute administration à distance des postes", "Il interdit les connexions à distance", "Il chiffre le disque des postes", "Chaque poste a un mot de passe d'administrateur local unique et renouvelé"], bonne: 3, explication: "Avec un mot de passe identique partout, l'empreinte volée sur un poste ouvre tous les autres. Windows LAPS génère, renouvelle et stocke dans l'AD un mot de passe unique par poste, lisible seulement par les groupes autorisés." },
      { q: "Le fichier /var/run/reboot-required existe sur un serveur Debian depuis des semaines. Qu'en concluez-vous ?", choix: ["Une mise à jour installée n'est pas encore active", "unattended-upgrades est désactivé", "Le disque est plein", "Le serveur a redémarré de façon inattendue et le noyau a signalé une erreur grave"], bonne: 0, explication: "Ce fichier signale qu'un redémarrage est nécessaire pour que des mises à jour (noyau, bibliothèques) prennent effet. Tant qu'il n'a pas eu lieu, le serveur exécute encore le code vulnérable." },
      { q: "Vous activez ufw à distance sur un serveur. Quelle est la précaution essentielle ?", choix: ["Activer ufw avant d'écrire les règles", "Désactiver AppArmor pendant toute l'opération pour éviter qu'il ne bloque les règles du pare-feu local", "Autoriser SSH depuis le VLAN d'administration avant ufw enable, console ouverte", "Arrêter le service SSH"], bonne: 2, explication: "Avec une politique de refus par défaut, activer le pare-feu sans règle SSH coupe immédiatement la session. On ajoute d'abord la règle d'administration et on garde la console de l'hyperviseur ouverte." },
      { q: "Les règles ajoutées avec auditctl ont disparu après un redémarrage. Pourquoi ?", choix: ["auditd ne démarre pas automatiquement sur Debian", "auditctl ne modifie que la configuration en cours ; il faut un fichier dans /etc/audit/rules.d/", "Les règles d'audit expirent automatiquement au bout de 24 heures, quel que soit le mode de saisie", "AppArmor les a bloquées"], bonne: 1, explication: "auditctl agit sur les règles chargées en mémoire. Pour les conserver, on les écrit dans un fichier du répertoire /etc/audit/rules.d/, chargé au démarrage." },
      { q: "Par quelle étape commence le cycle de gestion des correctifs ?", choix: ["Le déploiement sur le pilote", "La veille du CERT-FR", "La vérification du taux de conformité", "L'inventaire"], bonne: 3, explication: "On ne corrige bien que ce que l'on connaît : une machine absente de l'inventaire n'est jamais corrigée. Viennent ensuite la veille, l'évaluation, le test, le déploiement par vagues et la vérification." },
      { q: "En novembre 2026, un poste Windows 10 sans abonnement ESU…", choix: ["ne reçoit plus de correctifs de sécurité", "reçoit encore les correctifs mensuels jusqu'en 2028", "passe automatiquement sous Windows 11", "est bloqué à distance par Microsoft et ne démarre plus tant qu'il n'est pas migré"], bonne: 0, explication: "Windows 10 est en fin de support depuis le 14 octobre 2025 ; sans ESU, plus aucun correctif de sécurité n'est publié pour lui. Il faut le migrer ou le remplacer, et l'isoler en attendant." }
    ]
  },
  tp: {
    titre: "Durcir et contrôler un poste Windows 11 et un serveur Debian 13",
    duree: "2 h 30",
    objectif: "Relever l'état de sécurité d'un poste Windows 11 et de SRV-LNX01, corriger les écarts (Defender, ASR, pare-feu, SMB1, services inutiles, mises à jour automatiques, ufw, auditd), vérifier AppArmor et documenter le tout dans une fiche de configuration.",
    materiel: [
      "Une VM Windows 11 en version d'évaluation (PC-SIE-012) sur le réseau interne LAB, avec un accès temporaire au réseau NAT pour les mises à jour",
      "La VM SRV-LNX01 (Debian 13) avec nginx installé, accès temporaire au réseau NAT pour les paquets",
      "Une VM du VLAN ADMIN (10.10.99.20) sur le réseau LAB pour tester les règles SSH, ou à défaut la machine hôte",
      "Un éditeur de texte pour la fiche de configuration"
    ],
    etapes: [
      { titre: "Prendre un instantané", html: `
<p>Avant toute modification, prenez un instantané (snapshot) de chacune des deux VM dans l'hyperviseur. En cas d'erreur, vous reviendrez à l'état initial. Toutes les commandes s'exécutent sur vos VM, dans le réseau isolé du laboratoire.</p>` },
      { titre: "Relever l'état de sécurité du poste Windows", html: `
<p>Dans PowerShell ouvert en administrateur :</p>
<pre><code class="lang-powershell">Get-MpComputerStatus | Select-Object AMRunningMode, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated, IsTamperProtected
Get-NetFirewallProfile | Select-Object Name, Enabled, DefaultInboundAction, DefaultOutboundAction, LogBlocked
Get-BitLockerVolume | Select-Object MountPoint, VolumeStatus, EncryptionPercentage, ProtectionStatus
Get-WindowsOptionalFeature -Online -FeatureName SMB1Protocol | Select-Object FeatureName, State
Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol, RequireSecuritySignature, EncryptData
(Get-CimInstance -Namespace root/Microsoft/Windows/DeviceGuard -ClassName Win32_DeviceGuard).SecurityServicesRunning
Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 5</code></pre>
<p>Notez chaque résultat dans votre fiche. Sur une VM, Credential Guard et BitLocker dépendent du TPM virtuel et de la sécurité basée sur la virtualisation : notez simplement leur état, sans chercher à les activer.</p>` },
      { titre: "Appliquer une règle ASR en audit et supprimer SMB1", html: `
<pre><code class="lang-powershell">Add-MpPreference -AttackSurfaceReductionRules_Ids 9e6c4e1f-7d60-472f-ba1a-a39ef669e4b2 -AttackSurfaceReductionRules_Actions AuditMode
Get-MpPreference | Select-Object AttackSurfaceReductionRules_Ids, AttackSurfaceReductionRules_Actions
Disable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol -NoRestart
Start-MpScan -ScanType QuickScan</code></pre>
<p>La valeur 2 indique le mode audit. Redémarrez la VM, puis vérifiez de nouveau l'état de SMB1. Ouvrez l'Observateur d'événements, journal <em>Microsoft-Windows-Windows Defender/Operational</em>, et repérez l'analyse rapide.</p>` },
      { titre: "Activer la journalisation des blocages du pare-feu", html: `
<p>Dans la console <code>wf.msc</code>, propriétés du pare-feu, pour chacun des trois profils : bouton « Personnaliser » de la journalisation, « Enregistrer les paquets ignorés » à Oui. Vérifiez avec <code>Get-NetFirewallProfile | Select-Object Name, LogBlocked</code>. En production, ce réglage se fait par GPO sur les serveurs.</p>` },
      { titre: "Inventorier et réduire les services de SRV-LNX01", html: `
<pre><code class="lang-bash">systemctl list-units --type=service --state=running
sudo ss -tulpn</code></pre>
<p>Pour chaque port, décidez s'il est nécessaire au rôle (SSH, nginx). Désactivez et désinstallez les services inutiles, par exemple :</p>
<pre><code class="lang-bash">sudo systemctl disable --now cups.service cups-browsed.service
sudo apt purge cups cups-browsed
sudo ss -tulpn</code></pre>
<p>Si aucun service inutile n'apparaît, notez-le dans la fiche : c'est le résultat attendu d'une installation minimale.</p>` },
      { titre: "Activer les mises à jour automatiques de sécurité", html: `
<pre><code class="lang-bash">sudo apt install unattended-upgrades apt-listchanges
sudo dpkg-reconfigure -plow unattended-upgrades
grep -v '^//' /etc/apt/apt.conf.d/50unattended-upgrades | grep -i security
sudo unattended-upgrade --dry-run --debug
ls /var/run/reboot-required</code></pre>
<p>Relevez les origines autorisées et ce que la simulation installerait. Si le fichier <code>reboot-required</code> existe, redémarrez le serveur.</p>` },
      { titre: "Mettre en place le pare-feu local", html: `
<p>Gardez la console de l'hyperviseur ouverte. Adaptez les réseaux à votre laboratoire :</p>
<pre><code class="lang-bash">sudo apt install ufw
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 10.10.99.0/24 to any port 22 proto tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose</code></pre>
<p>Testez depuis la VM d'administration (10.10.99.20) : la connexion SSH doit aboutir, et la page web doit s'afficher. Testez SSH depuis une machine d'un autre réseau : la connexion doit échouer.</p>` },
      { titre: "Vérifier AppArmor et tracer les fichiers de comptes", html: `
<pre><code class="lang-bash">sudo aa-status
sudo apt install auditd
sudo auditctl -w /etc/passwd -p wa -k comptes
sudo auditctl -w /etc/sudoers -p wa -k sudoers
sudo useradd -M test.audit
sudo ausearch -k comptes --interpret
sudo userdel test.audit</code></pre>
<p>Repérez dans <code>aa-status</code> si nginx dispose d'un profil et dans quel mode. Dans la sortie d'<code>ausearch</code>, retrouvez la commande <code>useradd</code>, le compte qui l'a lancée et l'heure. Rendez ensuite les deux règles permanentes dans un fichier de <code>/etc/audit/rules.d/</code>, redémarrez et vérifiez avec <code>sudo auditctl -l</code>.</p>` },
      { titre: "Rédiger la fiche de configuration", html: `
<p>Pour chaque machine, rédigez une fiche qui décrit l'état attendu, l'état constaté avant et après le TP, et les écarts acceptés avec leur justification et leur date de fin :</p>
<pre class="schema">Machine            : PC-SIE-012 / SRV-LNX01
Correctifs         : dernier correctif, mises à jour automatiques
Protection         : Defender, falsifications, ASR / AppArmor
Pare-feu           : profils, règles, journalisation
Chiffrement        : BitLocker (état, sauvegarde des clés)
Protocoles retirés : SMB1 / services supprimés
Traçabilité        : journaux, règles auditd
Écarts acceptés    : mesure, justification, date de fin</pre>` }
    ],
    verification: [
      "L'état initial des deux VM est relevé et consigné dans la fiche",
      "La règle ASR de protection de LSASS apparaît en mode audit (valeur 2) et SMB1 est à l'état Disabled après redémarrage",
      "LogBlocked vaut True sur les trois profils du pare-feu Windows",
      "ss -tulpn ne montre plus que SSH et nginx sur SRV-LNX01",
      "La simulation d'unattended-upgrades s'exécute et l'origine security est active",
      "ufw est actif : SSH n'aboutit que depuis le VLAN ADMIN, le site web répond",
      "ausearch retrouve la création du compte de test, et auditctl -l liste les deux règles après redémarrage"
    ],
    pourAllerPlusLoin: `
<p>Écrivez un script PowerShell qui relève sur un poste les points de l'étape 2 et produit une ligne CSV « conforme / non conforme » par mesure, puis son équivalent Bash pour SRV-LNX01 (services en écoute, unattended-upgrades, ufw, présence de <code>reboot-required</code>). Comparez ensuite votre fiche aux mesures du guide de l'ANSSI sur la configuration d'un système GNU/Linux, niveau minimal.</p>`
  }
});
