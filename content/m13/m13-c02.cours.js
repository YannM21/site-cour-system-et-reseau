COURSE.registerChapter({
  id: "m13-c02",
  objectifs: [
    "Expliquer le principe du durcissement et s'appuyer sur un guide de référence (ANSSI, CIS Benchmarks, références de sécurité Microsoft)",
    "Contrôler et durcir un poste ou un serveur Windows : mises à jour, Microsoft Defender, pare-feu, BitLocker, Credential Guard, protocoles obsolètes",
    "Mettre en place la gestion des mots de passe des administrateurs locaux avec Windows LAPS",
    "Durcir un serveur Linux : mises à jour automatiques de sécurité, services inutiles, pare-feu local, AppArmor, auditd",
    "Organiser la gestion des correctifs comme un processus : inventaire, veille, test, déploiement par vagues, vérification",
    "Vérifier par des commandes l'état de sécurité d'un système et documenter les écarts"
  ],
  prerequis: [
    "Chapitre m13-c01 : principes de sécurité et menaces",
    "Chapitres m02-c02 et m02-c04 : comptes, UAC et mises à jour Windows",
    "Chapitres m03-c04 et m03-c06 : paquets, services systemd et SSH",
    "Chapitre m10-c05 : stratégies de groupe (GPO)"
  ],
  cours: `
<h2>Introduction : réduire ce qui peut être attaqué</h2>
<p>Un système fraîchement installé est conçu pour fonctionner partout, pour tout le monde, avec un minimum de friction. Ce compromis de l'éditeur n'est pas celui d'une entreprise : des services inutiles tournent, des protocoles anciens restent activés pour la compatibilité, les journaux sont réduits au minimum. Le <strong>durcissement</strong> (<em>hardening</em>) consiste à adapter la configuration d'un système à son usage réel pour réduire sa surface d'attaque et renforcer ses protections, sans casser ce dont les utilisateurs ont besoin.</p>
<p>Ce chapitre applique les principes vus en m13-c01 (moindre privilège, réduction de la surface d'attaque, défense en profondeur) aux postes Windows 11, aux serveurs Windows Server 2025 et Debian 13 de Transports Durand, puis rappelle ce qui concerne les équipements réseau. Il se termine par la gestion des correctifs, qui n'est pas un geste ponctuel mais un processus. Le filtrage réseau est traité en m13-c03, l'authentification en m13-c05.</p>

<h2>1. Le principe du durcissement</h2>
<h3>Une démarche, pas une liste de cases</h3>
<p>Durcir un système, c'est appliquer quatre idées simples :</p>
<ul>
  <li><strong>Supprimer</strong> ce qui ne sert pas : rôles, services, logiciels, comptes, protocoles.</li>
  <li><strong>Restreindre</strong> ce qui reste : droits minimaux, accès d'administration limités à des postes et réseaux identifiés, filtrage local.</li>
  <li><strong>Protéger</strong> : mises à jour, antivirus ou EDR, chiffrement du disque, protection des secrets d'authentification.</li>
  <li><strong>Tracer</strong> : journaux activés, conservés et centralisés pour détecter et analyser.</li>
</ul>
<p>Chaque mesure doit être <strong>testée</strong> avant son déploiement général : une désactivation trop brutale peut empêcher une vieille imprimante de numériser vers un partage, ou bloquer une application métier. La bonne méthode est toujours la même : appliquer d'abord sur un groupe pilote, observer, ajuster, puis généraliser. Chaque écart accepté (« ce serveur garde SMB1 pour l'automate de l'entrepôt jusqu'à son remplacement en mars ») est documenté, justifié et assorti d'une date de fin.</p>
<h3>Les guides de référence</h3>
<p>Inutile de réinventer les bonnes pratiques : des organismes les publient, gratuitement, et les tiennent à jour.</p>
<table>
  <thead><tr><th>Référence</th><th>Éditeur</th><th>Contenu et usage</th></tr></thead>
  <tbody>
    <tr><td>Guides et recommandations de l'ANSSI</td><td>ANSSI</td><td>Guide d'hygiène informatique (mesures de base pour toute organisation), recommandations de configuration d'un système GNU/Linux, de sécurité de l'Active Directory, de journalisation, d'administration sécurisée. En français, avec des niveaux de durcissement progressifs.</td></tr>
    <tr><td>CIS Benchmarks</td><td>Center for Internet Security (organisme américain à but non lucratif)</td><td>Listes de paramètres détaillées par produit et par version (Windows 11, Windows Server 2025, Debian, Ubuntu, navigateurs, équipements Cisco), en deux niveaux : le niveau 1, peu contraignant, et le niveau 2, plus strict.</td></tr>
    <tr><td>Références de sécurité Microsoft (<em>security baselines</em>)</td><td>Microsoft</td><td>Ensembles de paramètres recommandés, fournis sous forme de GPO importables avec le Security Compliance Toolkit ; Windows Server 2025 propose aussi une base de sécurité appliquée par l'outil OSConfig.</td></tr>
  </tbody>
</table>
<div class="callout tip"><strong>Astuce de pro</strong><p>N'appliquez jamais un référentiel entier d'un coup en production. Importez les GPO de la référence Microsoft dans un environnement de test, comparez-les à votre configuration avec l'outil Policy Analyzer du Security Compliance Toolkit, puis déployez les paramètres par lots cohérents sur une unité d'organisation pilote (voir m10-c05 pour le ciblage des GPO).</p></div>

<h2>2. Durcir Windows</h2>
<h3>Les mises à jour</h3>
<p>Microsoft publie ses correctifs de sécurité le deuxième mardi de chaque mois (le <em>Patch Tuesday</em>), et en dehors de ce calendrier pour les failles activement exploitées. La première mesure de durcissement est de s'assurer que chaque machine les reçoit et les installe, ce qui suppose un redémarrage : un correctif téléchargé mais en attente de redémarrage ne protège pas. Le processus complet est décrit en section 5 ; les mécanismes de Windows Update ont été vus en m02-c04.</p>
<h3>Microsoft Defender et l'EDR</h3>
<p>Windows 11 et Windows Server 2025 intègrent <strong>Microsoft Defender Antivirus</strong>, un antivirus de bonne qualité qui suffit comme socle sur les postes d'une PME, à condition qu'il soit actif, à jour et protégé contre la désactivation. La <strong>protection contre les falsifications</strong> (<em>Tamper Protection</em>) empêche un logiciel malveillant, ou un utilisateur, de désactiver Defender ; elle doit rester activée.</p>
<pre><code class="lang-powershell"># État de Microsoft Defender : protection active, signatures, protection contre les falsifications
Get-MpComputerStatus | Select-Object AMRunningMode, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated, IsTamperProtected

# Lancer une analyse rapide
Start-MpScan -ScanType QuickScan</code></pre>
<p>Un antivirus classique compare les fichiers à des signatures et à des comportements connus. Un <strong>EDR</strong> (<em>Endpoint Detection and Response</em>) va plus loin : il enregistre en continu l'activité du poste (processus lancés, connexions réseau, modifications du registre), détecte les comportements suspects même sans signature (un traitement de texte qui lance PowerShell, un outil qui lit la mémoire du processus LSASS) et permet d'<strong>isoler</strong> un poste du réseau à distance pendant une enquête. Microsoft Defender for Endpoint, ou des solutions d'autres éditeurs, en sont des exemples. L'ANSSI recommande ce type d'outil, et de nombreux assureurs l'exigent désormais. Un EDR suppose quelqu'un pour traiter les alertes : en PME, on le confie souvent à un prestataire qui assure une surveillance continue (offre dite MDR, <em>Managed Detection and Response</em>).</p>
<h3>Les règles de réduction de la surface d'attaque (ASR)</h3>
<p>Microsoft Defender propose des <strong>règles ASR</strong> (<em>Attack Surface Reduction</em>) qui bloquent des comportements typiques des attaques plutôt que des fichiers précis. Quelques exemples : empêcher les applications Office de créer des processus enfants, bloquer le contenu exécutable reçu par la messagerie, bloquer le vol d'identifiants dans la mémoire du processus LSASS, bloquer les processus lancés depuis une clé USB qui ne sont ni signés ni approuvés. Chaque règle s'identifie par un GUID publié dans la documentation de Microsoft et se configure par GPO, par Intune ou en PowerShell, en mode <strong>audit</strong> (on journalise sans bloquer) puis en mode <strong>blocage</strong>.</p>
<pre><code class="lang-powershell"># Activer en mode audit la règle « bloquer le vol d'identifiants depuis LSASS »
# (GUID issu de la documentation Microsoft des règles ASR)
Add-MpPreference -AttackSurfaceReductionRules_Ids 9e6c4e1f-7d60-472f-ba1a-a39ef669e4b2 -AttackSurfaceReductionRules_Actions AuditMode

# Lister les règles configurées et leur mode (0 = désactivé, 1 = blocage, 2 = audit, 6 = avertissement)
Get-MpPreference | Select-Object AttackSurfaceReductionRules_Ids, AttackSurfaceReductionRules_Actions</code></pre>
<p>Les événements d'audit apparaissent dans l'Observateur d'événements, journal <em>Microsoft-Windows-Windows Defender/Operational</em>. Après deux à quatre semaines sans faux positif gênant, passez la règle en blocage.</p>
<h3>Le pare-feu Windows</h3>
<p>Le pare-feu Windows Defender doit rester <strong>actif sur les trois profils</strong> (domaine, privé, public), y compris sur les serveurs. Le désactiver « pour que ça marche » est une faute fréquente : on ouvre au contraire précisément le flux nécessaire. Le fonctionnement des profils et la création de règles sont détaillés en m13-c03 ; ici, contrôlez l'état :</p>
<pre><code class="lang-powershell">Get-NetFirewallProfile | Select-Object Name, Enabled, DefaultInboundAction, DefaultOutboundAction, LogBlocked</code></pre>
<pre class="terminal">Name    Enabled DefaultInboundAction DefaultOutboundAction LogBlocked
----    ------- -------------------- --------------------- ----------
Domain     True        NotConfigured         NotConfigured      False
Private    True        NotConfigured         NotConfigured      False
Public     True        NotConfigured         NotConfigured      False</pre>
<p>« NotConfigured » signifie que la valeur par défaut de Windows s'applique : blocage des connexions entrantes non autorisées, autorisation des sorties. Remarquez que la journalisation des paquets bloqués est désactivée par défaut ; activez-la par GPO sur les serveurs pour pouvoir diagnostiquer et détecter.</p>
<h3>BitLocker : chiffrer les disques</h3>
<p>Un portable volé dans une voiture ou un disque de serveur remplacé et mal recyclé exposent toutes leurs données si le disque n'est pas chiffré. <strong>BitLocker</strong> chiffre le volume entier ; la clé est protégée par la puce <strong>TPM</strong> de la machine, qui ne la libère que si la chaîne de démarrage n'a pas été modifiée (démarrage sécurisé UEFI, voir m01-c03). Pour les portables, l'ANSSI recommande d'ajouter un code PIN au démarrage (TPM + PIN), qui protège contre certaines attaques physiques. Depuis Windows 11 24H2, le chiffrement automatique de l'appareil est activé dans davantage de cas lors d'une installation neuve, ce qui rend la gestion des clés de récupération encore plus importante.</p>
<pre><code class="lang-powershell"># État du chiffrement de tous les volumes
Get-BitLockerVolume | Select-Object MountPoint, VolumeStatus, EncryptionPercentage, ProtectionStatus

# Équivalent en ligne de commande classique
manage-bde -status C:</code></pre>
<div class="callout warn"><strong>Piège fréquent</strong><p>Un disque chiffré dont on a perdu la clé de récupération est un disque perdu. Avant tout déploiement, configurez par GPO la <strong>sauvegarde automatique des clés de récupération dans l'Active Directory</strong> (ou dans Entra ID pour les postes gérés dans le cloud) et vérifiez qu'elles y apparaissent. Une mise à jour du micrologiciel, un changement de carte mère ou une modification de l'ordre de démarrage peuvent déclencher une demande de clé de récupération au démarrage : le support doit pouvoir la retrouver en quelques minutes.</p></div>
<h3>Credential Guard : protéger les secrets d'authentification</h3>
<p>Lorsqu'un utilisateur ouvre une session, Windows conserve en mémoire, dans le processus <strong>LSASS</strong>, des éléments d'authentification (empreintes de mots de passe, tickets Kerberos) pour éviter de redemander le mot de passe. Un attaquant qui obtient les droits d'administrateur sur un poste cherche à les extraire pour se connecter ailleurs (attaques de type pass-the-hash, introduites en m13-c05). <strong>Credential Guard</strong> isole ces secrets dans un environnement protégé par la virtualisation (VBS, <em>Virtualization-Based Security</em>), inaccessible même à un administrateur du système. Il est activé par défaut sur les postes Windows 11 récents des éditions Entreprise et Éducation joints à un domaine lorsque le matériel le permet, et Microsoft l'active également par défaut sur Windows Server 2025 dans les mêmes conditions, à l'exception des contrôleurs de domaine. Vérifiez son état dans <code>msinfo32</code> (ligne « Services de sécurité basée sur la virtualisation en cours d'exécution ») ou en PowerShell :</p>
<pre><code class="lang-powershell">(Get-CimInstance -Namespace root/Microsoft/Windows/DeviceGuard -ClassName Win32_DeviceGuard).SecurityServicesRunning
# La valeur 1 dans le résultat indique que Credential Guard est en cours d'exécution</code></pre>
<p>En complément, la <strong>protection LSA</strong> (exécution de LSASS en processus protégé, paramètre <code>RunAsPPL</code>) empêche les programmes non signés par Microsoft de lire sa mémoire ; elle est elle aussi activée par défaut sur les installations neuves de Windows 11 22H2 et ultérieures, sous conditions de compatibilité.</p>
<h3>Désactiver les protocoles obsolètes : SMB1, LLMNR, NetBIOS</h3>
<p>Trois protocoles hérités sont encore présents sur beaucoup de réseaux et servent régulièrement aux attaquants :</p>
<ul>
  <li><strong>SMB1</strong>, la première version du protocole de partage de fichiers, date des années 1980. Elle ne chiffre rien, ne protège pas l'intégrité des échanges et a été exploitée par les vers WannaCry et NotPetya en 2017. Elle n'est plus installée par défaut depuis Windows 10 version 1709 ; vérifiez qu'aucune machine ne l'a réactivée pour un vieux copieur ou un NAS ancien.</li>
  <li><strong>LLMNR</strong> (<em>Link-Local Multicast Name Resolution</em>) et <strong>NetBIOS sur TCP/IP</strong> (NBT-NS) sont des mécanismes de résolution de noms de secours : quand le DNS ne connaît pas un nom (une faute de frappe dans un chemin réseau, par exemple), le poste demande à tout le réseau local « qui est ce nom ? ». N'importe quelle machine peut répondre, et un attaquant présent sur le réseau répond « c'est moi » pour recevoir la tentative d'authentification du poste et capturer son empreinte de mot de passe. Dans un domaine Active Directory où le DNS fonctionne correctement (module m09), ces protocoles sont inutiles. Microsoft a d'ailleurs annoncé leur abandon progressif au profit du DNS et de mDNS.</li>
</ul>
<pre class="schema">
  PC-SIE-012 : l'utilisateur tape &#92;&#92;SRV-FIQ01&#92;Compta  (faute de frappe)

  1. DNS (SRV-DC01)     « SRV-FIQ01 ? »  →  nom inconnu
  2. LLMNR / NBT-NS     « Qui est SRV-FIQ01 ? » diffusé à tout le VLAN 20
  3. Machine piégée     « C'est moi ! »      (n'importe qui peut répondre)
  4. PC-SIE-012         envoie sa tentative d'authentification à la machine piégée
                        → l'empreinte du mot de passe est capturée

  Parade : LLMNR et NetBIOS désactivés → l'étape 2 n'existe plus,
           la résolution échoue proprement après l'étape 1.
</pre>
<pre><code class="lang-powershell"># SMB1 : vérifier, puis supprimer la fonctionnalité sur un poste Windows 11
Get-WindowsOptionalFeature -Online -FeatureName SMB1Protocol | Select-Object FeatureName, State
Disable-WindowsOptionalFeature -Online -FeatureName SMB1Protocol -NoRestart

# SMB1 côté serveur : vérifier qu'il est refusé
Get-SmbServerConfiguration | Select-Object EnableSMB1Protocol, RequireSecuritySignature, EncryptData</code></pre>
<p>LLMNR se désactive par GPO : <em>Configuration ordinateur, Modèles d'administration, Réseau, Client DNS</em>, paramètre « Désactiver la résolution de noms multidiffusion » à <strong>Activé</strong>. NetBIOS sur TCP/IP se désactive par carte réseau (propriétés IPv4, Avancé, onglet WINS) ou, pour tous les postes clients DHCP, par l'option DHCP propre à Microsoft prévue à cet effet sur l'étendue. Testez d'abord : de très anciennes applications ou imprimantes peuvent encore en dépendre.</p>
<div class="callout info"><strong>À savoir</strong><p>Windows 11 24H2 et Windows Server 2025 exigent désormais par défaut la <strong>signature SMB</strong> sur les connexions sortantes, ce qui protège contre les attaques par relais. Certains NAS anciens ou copieurs multifonctions qui ne la prennent pas en charge ne sont plus accessibles après la mise à jour : la bonne réponse est de mettre à jour ou de remplacer l'équipement, pas de désactiver la signature sur tout le parc.</p></div>
<h3>Les comptes administrateurs locaux et Windows LAPS</h3>
<p>Chaque machine Windows possède un compte Administrateur local. Si son mot de passe est identique sur tous les postes (ce qui arrive quand on déploie une image commune), un attaquant qui le récupère sur un seul poste peut se connecter à tous les autres : c'est l'un des accélérateurs de mouvement latéral les plus fréquents. Les règles sont donc :</p>
<ul>
  <li>retirer les utilisateurs du groupe local Administrateurs (ils travaillent avec un compte standard, l'UAC demandant une élévation par un technicien si besoin, voir m02-c02) ;</li>
  <li>donner à chaque compte administrateur local un <strong>mot de passe unique, aléatoire et renouvelé automatiquement</strong>.</li>
</ul>
<p>C'est le rôle de <strong>Windows LAPS</strong> (<em>Local Administrator Password Solution</em>), intégré à Windows depuis les mises à jour d'avril 2023 (Windows 10, Windows 11, Windows Server 2019 et ultérieurs). Il remplace l'ancien « Microsoft LAPS » qu'il fallait installer séparément et qui est désormais obsolète. Le mot de passe est stocké dans un attribut protégé de l'objet ordinateur dans l'Active Directory (ou dans Entra ID), lisible seulement par les groupes autorisés, et changé selon la période définie par GPO. Windows Server 2025 y ajoute notamment la gestion automatique du compte et des phrases de passe plus faciles à lire et à dicter.</p>
<pre><code class="lang-powershell"># Une seule fois, par un administrateur du schéma : préparer l'AD pour Windows LAPS
Update-LapsADSchema

# Autoriser les ordinateurs d'une UO à mettre à jour leur propre mot de passe
Set-LapsADComputerSelfPermission -Identity "OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example"

# Après application de la GPO LAPS : consulter le mot de passe d'un poste (droits requis)
Get-LapsADPassword -Identity PC-SIE-012 -AsPlainText</code></pre>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de négoce de 80 postes, tous les ordinateurs avaient été installés à partir de la même image, avec le même mot de passe d'administrateur local, connu de trois générations de techniciens et de deux prestataires. Lors d'un incident, un attaquant ayant compromis un seul poste par hameçonnage a récupéré l'empreinte de ce mot de passe et s'est connecté en quelques minutes à l'ensemble du parc, puis à un serveur sur lequel le même mot de passe avait été réutilisé. L'audit réalisé après l'incident a conduit au déploiement de Windows LAPS en une journée, au retrait des droits d'administration des utilisateurs et à la création de comptes d'administration nominatifs. Ces mesures, gratuites, auraient cantonné l'attaque à un seul poste.</p></div>
<h3>Le contrôle des applications : AppLocker et App Control</h3>
<p>Par défaut, un utilisateur peut exécuter n'importe quel programme qu'il télécharge ou qu'il reçoit, y compris depuis son dossier de profil. Le <strong>contrôle des applications</strong> renverse la logique : seuls les programmes autorisés (par éditeur signataire, par chemin ou par empreinte) peuvent s'exécuter. Windows en propose deux mécanismes :</p>
<ul>
  <li><strong>AppLocker</strong>, configurable par GPO, relativement simple à mettre en œuvre ; une première étape classique consiste à interdire l'exécution depuis les dossiers inscriptibles par l'utilisateur (<code>%USERPROFILE%</code>, <code>%TEMP%</code>), d'où partent la plupart des logiciels malveillants ;</li>
  <li><strong>App Control for Business</strong> (anciennement WDAC, <em>Windows Defender Application Control</em>), plus robuste car appliqué au niveau du noyau, mais plus exigeant à concevoir. Microsoft le présente comme la solution d'avenir.</li>
</ul>
<p>Ces deux outils se déploient toujours en mode audit pendant plusieurs semaines avant le blocage, et demandent un inventaire précis des applications. C'est une mesure très efficace contre les rançongiciels, à envisager une fois les bases (correctifs, LAPS, comptes séparés) en place.</p>
<h3>Récapitulatif Windows</h3>
<table>
  <thead><tr><th>Mesure</th><th>Vérification rapide</th><th>Déploiement</th></tr></thead>
  <tbody>
    <tr><td>Correctifs à jour</td><td><code>Get-HotFix</code>, console de déploiement</td><td>Windows Update for Business, WSUS, Intune</td></tr>
    <tr><td>Defender actif et protégé</td><td><code>Get-MpComputerStatus</code></td><td>GPO ou Intune</td></tr>
    <tr><td>Règles ASR</td><td><code>Get-MpPreference</code></td><td>GPO ou Intune, audit puis blocage</td></tr>
    <tr><td>Pare-feu actif sur les trois profils</td><td><code>Get-NetFirewallProfile</code></td><td>GPO</td></tr>
    <tr><td>BitLocker et clés sauvegardées</td><td><code>Get-BitLockerVolume</code></td><td>GPO, sauvegarde des clés dans l'AD</td></tr>
    <tr><td>Credential Guard</td><td><code>msinfo32</code>, classe Win32_DeviceGuard</td><td>Par défaut sur matériel compatible, sinon GPO</td></tr>
    <tr><td>SMB1, LLMNR, NetBIOS désactivés</td><td><code>Get-WindowsOptionalFeature</code>, GPO résultante</td><td>GPO, option DHCP</td></tr>
    <tr><td>Administrateur local unique (LAPS)</td><td><code>Get-LapsADPassword</code></td><td>GPO Windows LAPS</td></tr>
  </tbody>
</table>

<h2>3. Durcir un serveur Linux</h2>
<p>Les principes sont identiques ; les outils changent. Les exemples portent sur <code>SRV-LNX01</code> (Debian 13) et valent pour Ubuntu Server 24.04 LTS.</p>
<h3>Les mises à jour automatiques de sécurité</h3>
<p>Sur Debian et Ubuntu, le paquet <strong>unattended-upgrades</strong> installe automatiquement les mises à jour de sécurité. Il est installé et actif par défaut sur Ubuntu Server ; sur Debian, on l'installe et on l'active :</p>
<pre><code class="lang-bash">sudo apt install unattended-upgrades apt-listchanges
sudo dpkg-reconfigure -plow unattended-upgrades     # répondre « Oui » pour activer

# Vérifier la configuration (origines autorisées : la ligne security doit être active)
grep -v '^//' /etc/apt/apt.conf.d/50unattended-upgrades | grep -i security

# Simuler une exécution pour voir ce qui serait installé
sudo unattended-upgrade --dry-run --debug

# Les mises à jour appliquées sont journalisées ici
sudo less /var/log/unattended-upgrades/unattended-upgrades.log</code></pre>
<p>Une mise à jour du noyau ou d'une bibliothèque n'est effective qu'après redémarrage du système ou du service concerné. L'outil <code>needrestart</code> signale les services à relancer ; le fichier <code>/var/run/reboot-required</code> existe quand un redémarrage est nécessaire. Prévoyez une fenêtre de redémarrage régulière plutôt que de laisser un serveur tourner deux ans avec un noyau vulnérable.</p>
<h3>Supprimer les services inutiles</h3>
<p>Commencez par dresser l'inventaire de ce qui tourne et de ce qui écoute sur le réseau :</p>
<pre><code class="lang-bash">systemctl list-units --type=service --state=running   # services actifs
sudo ss -tulpn                                        # ports en écoute et processus associés</code></pre>
<pre class="terminal">$ sudo ss -tulpn
Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
udp   UNCONN 0      0            0.0.0.0:631        0.0.0.0:*     users:(("cups-browsed",pid=812,fd=7))
tcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*     users:(("sshd",pid=701,fd=3))
tcp   LISTEN 0      4096       127.0.0.1:631        0.0.0.0:*     users:(("cupsd",pid=790,fd=7))
tcp   LISTEN 0      511          0.0.0.0:80         0.0.0.0:*     users:(("nginx",pid=905,fd=6))</pre>
<p>Sur un serveur web sans imprimante, le service d'impression CUPS n'a rien à faire. On l'arrête, on le désactive au démarrage, puis on désinstalle le paquet si rien n'en dépend :</p>
<pre><code class="lang-bash">sudo systemctl disable --now cups.service cups-browsed.service
sudo apt purge cups cups-browsed</code></pre>
<p>Une installation minimale (sans environnement graphique, en ne cochant que « serveur SSH » et « utilitaires usuels du système » dans l'installateur Debian) évite dès le départ la plupart de ces services.</p>
<h3>SSH durci</h3>
<p>L'accès SSH est la porte d'administration du serveur. Sa configuration sécurisée a été détaillée en m03-c06 : authentification par clé, connexion directe de <code>root</code> interdite, mot de passe désactivé une fois les clés en place, accès limité à certains comptes ou groupes. Ajoutez-y un filtrage réseau : seul le VLAN 99 ADMIN (<code>10.10.99.0/24</code>) doit pouvoir joindre le port 22.</p>
<h3>Le pare-feu local : nftables et ufw</h3>
<p>Sur Debian 13, le pare-feu du noyau se pilote avec <strong>nftables</strong>, successeur d'iptables (les commandes <code>iptables</code> encore présentes sont le plus souvent une couche de compatibilité qui écrit des règles nftables). Sur Ubuntu, l'outil <strong>ufw</strong> (<em>Uncomplicated Firewall</em>) offre une syntaxe simplifiée qui s'appuie lui aussi sur le pare-feu du noyau ; il est également disponible sur Debian. La syntaxe complète de nftables est présentée en m13-c03 ; voici la politique type d'un serveur web avec ufw :</p>
<pre><code class="lang-bash">sudo apt install ufw
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 10.10.99.0/24 to any port 22 proto tcp   # SSH depuis le VLAN ADMIN seulement
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose</code></pre>
<div class="callout warn"><strong>Piège fréquent</strong><p>Activer un pare-feu à distance avec une politique de refus par défaut avant d'avoir autorisé SSH vous coupe immédiatement l'accès. Ajoutez toujours la règle d'administration en premier et, sur un serveur virtuel, gardez la console de l'hyperviseur ouverte pendant l'opération.</p></div>
<h3>AppArmor : confiner les programmes</h3>
<p><strong>AppArmor</strong> est un module de sécurité du noyau Linux, activé par défaut sur Debian (depuis Debian 10) et sur Ubuntu. Il applique à certains programmes un <strong>profil</strong> qui limite les fichiers qu'ils peuvent lire ou écrire et les capacités qu'ils peuvent utiliser, même s'ils tournent avec des droits élevés. Si un service web est compromis, son profil l'empêche par exemple de lire <code>/etc/shadow</code>. Un profil fonctionne en mode <em>enforce</em> (blocage) ou <em>complain</em> (journalisation seulement).</p>
<pre class="terminal">$ sudo aa-status
apparmor module is loaded.
31 profiles are loaded.
29 profiles are in enforce mode.
   /usr/bin/man
   /usr/sbin/chronyd
   nginx
   ...
2 profiles are in complain mode.</pre>
<p>Dans cet extrait, les points de suspension remplacent une liste raccourcie. Ne désactivez pas AppArmor pour résoudre un problème d'application : consultez les refus dans le journal (<code>journalctl -k | grep apparmor</code>) et ajustez le profil. Les distributions de la famille Red Hat utilisent un mécanisme équivalent, SELinux.</p>
<h3>auditd : tracer les actions sensibles</h3>
<p>Le démon <strong>auditd</strong> enregistre de manière détaillée des événements choisis par l'administrateur : modification d'un fichier sensible, exécution d'une commande, changement de droits. Il complète les journaux de systemd (journald) pour la traçabilité.</p>
<pre><code class="lang-bash">sudo apt install auditd
# Surveiller toute écriture ou modification d'attributs des fichiers de comptes
sudo auditctl -w /etc/passwd -p wa -k comptes
sudo auditctl -w /etc/sudoers -p wa -k sudoers
# Rechercher les événements correspondants
sudo ausearch -k comptes --interpret</code></pre>
<p>Les règles saisies avec <code>auditctl</code> sont perdues au redémarrage ; pour les rendre permanentes, placez-les dans un fichier du répertoire <code>/etc/audit/rules.d/</code>. Le guide de l'ANSSI sur la configuration d'un système GNU/Linux propose un jeu de règles de départ. Les journaux d'audit doivent ensuite être centralisés (voir m14-c04), car un attaquant qui obtient les droits root peut les effacer localement.</p>
<h3>Autres mesures de base</h3>
<ul>
  <li>Des comptes nominatifs, l'usage de <code>sudo</code> plutôt que de sessions <code>root</code>, et une revue du fichier sudoers (voir m03-c03).</li>
  <li>Des droits stricts sur les fichiers sensibles (clés privées en 600, configurations non lisibles par tous).</li>
  <li>La synchronisation horaire (chrony ou systemd-timesyncd) : des journaux sans heure fiable sont inexploitables lors d'une enquête.</li>
  <li>L'envoi des journaux vers un serveur central de journalisation.</li>
</ul>

<h2>4. Les équipements réseau</h2>
<p>Commutateurs, routeurs et pare-feu se durcissent eux aussi. Les mesures ont été vues dans les modules m07 et m08 et sont seulement rappelées ici : administration en SSH version 2 uniquement (jamais Telnet ni HTTP), accès d'administration restreints au VLAN 99 ADMIN par ACL, mots de passe chiffrés et comptes nominatifs, bannière légale, désactivation des services inutiles (serveur HTTP, CDP sur les ports utilisateurs), mise à jour du micrologiciel, sauvegarde des configurations, et sécurité des ports d'accès (port security, BPDU Guard, désactivation des ports inutilisés) détaillée en m07-c05. N'oubliez pas les équipements « invisibles » : imprimantes multifonctions, bornes Wi-Fi, onduleurs administrables, caméras, dont les mots de passe par défaut sont une porte d'entrée classique.</p>

<h2>5. La gestion des correctifs comme processus</h2>
<p>Installer une mise à jour est simple ; garantir que <strong>toutes</strong> les machines de l'entreprise reçoivent <strong>tous</strong> les correctifs nécessaires <strong>dans un délai maîtrisé</strong> sans casser la production est un processus qui se pilote.</p>
<figure class="schema">
  <svg viewBox="0 0 640 300" role="img" aria-label="Cycle de gestion des correctifs en six étapes : inventaire, veille, évaluation, test, déploiement, vérification">
    <rect class="s-accent" x="250" y="20" width="140" height="48" rx="10"/>
    <text class="s-text" x="320" y="49" text-anchor="middle">1. Inventaire</text>
    <rect class="s-box" x="460" y="80" width="150" height="48" rx="10"/>
    <text class="s-text" x="535" y="109" text-anchor="middle">2. Veille</text>
    <rect class="s-box" x="460" y="180" width="150" height="48" rx="10"/>
    <text class="s-text" x="535" y="209" text-anchor="middle">3. Évaluation</text>
    <rect class="s-warm" x="250" y="235" width="140" height="48" rx="10"/>
    <text class="s-text" x="320" y="264" text-anchor="middle">4. Test (pilote)</text>
    <rect class="s-box" x="30" y="180" width="150" height="48" rx="10"/>
    <text class="s-text" x="105" y="209" text-anchor="middle">5. Déploiement</text>
    <rect class="s-ok" x="30" y="80" width="150" height="48" rx="10"/>
    <text class="s-text" x="105" y="109" text-anchor="middle">6. Vérification</text>
    <path class="s-line-accent" d="M390 44 L460 95 M535 128 V180 M460 215 L390 250 M250 250 L180 215 M105 180 V128 M180 95 L250 44"/>
    <text class="s-small" x="320" y="135" text-anchor="middle">Cycle mensuel</text>
    <text class="s-small" x="320" y="153" text-anchor="middle">+ procédure d'urgence</text>
    <text class="s-small" x="320" y="171" text-anchor="middle">pour les failles exploitées</text>
  </svg>
  <figcaption>Le cycle de gestion des correctifs : on ne corrige bien que ce que l'on connaît, et on ne considère un correctif comme appliqué qu'après vérification.</figcaption>
</figure>
<ol>
  <li><strong>Inventaire</strong> : connaître toutes les machines, leurs systèmes, leurs logiciels et leurs versions, y compris les équipements réseau et les logiciels tiers (navigateurs, lecteurs PDF, Java, outils de prise en main à distance). Une machine absente de l'inventaire n'est jamais corrigée.</li>
  <li><strong>Veille</strong> : suivre les publications des éditeurs et les avis et alertes du CERT-FR (voir m13-c01).</li>
  <li><strong>Évaluation</strong> : pour chaque correctif, déterminer les machines concernées et la priorité, en croisant la gravité (CVSS), l'exposition (service accessible depuis Internet ?) et l'exploitation réelle.</li>
  <li><strong>Test</strong> : appliquer d'abord à un groupe pilote représentatif (quelques postes du service Informatique, un serveur de test) pendant quelques jours.</li>
  <li><strong>Déploiement par vagues</strong> (<em>rings</em>) : pilote, puis premiers utilisateurs, puis l'ensemble du parc, puis les serveurs critiques dans une fenêtre de maintenance annoncée, avec un plan de retour arrière.</li>
  <li><strong>Vérification</strong> : contrôler le taux de conformité, relancer les machines en échec ou non redémarrées, traiter les exceptions.</li>
</ol>
<p>Fixez des délais cibles par niveau de priorité et faites-les valider par la direction, par exemple : correctif d'une faille activement exploitée sur un équipement exposé à Internet sous 48 heures, faille critique sous 7 jours, autres correctifs dans le cycle mensuel. Les machines qui ne peuvent pas être corrigées (système en fin de support piloté par un automate, par exemple) sont isolées dans un segment réseau dédié et documentées comme exceptions.</p>
<table>
  <thead><tr><th>Outil</th><th>Périmètre</th><th>Remarque</th></tr></thead>
  <tbody>
    <tr><td>WSUS</td><td>Windows, sur site</td><td>Encore très répandu ; Microsoft l'a déclaré déprécié en 2024 (plus de nouvelles fonctionnalités, mais toujours pris en charge et présent dans Windows Server 2025)</td></tr>
    <tr><td>Windows Update for Business, Intune, Windows Autopatch</td><td>Windows, piloté depuis le cloud</td><td>Gestion par anneaux de déploiement et rapports de conformité</td></tr>
    <tr><td>unattended-upgrades</td><td>Debian, Ubuntu</td><td>Correctifs de sécurité automatiques sur chaque serveur</td></tr>
    <tr><td>Outils de gestion de parc et de configuration</td><td>Multisystème</td><td>Inventaire, déploiement des logiciels tiers, rapports</td></tr>
  </tbody>
</table>
<div class="callout info"><strong>À savoir : la fin de support</strong><p>Un système qui ne reçoit plus de correctifs de sécurité ne peut plus être sécurisé. Windows 10 est arrivé en fin de support le 14 octobre 2025 ; seules les organisations souscrivant au programme payant de mises à jour de sécurité étendues (ESU) reçoivent encore des correctifs, pour une durée limitée. Debian 12, encore très présent en production, n'est plus suivi par l'équipe de sécurité de Debian depuis mi-2026 environ, un an après la sortie de Debian 13 ; il reste couvert pour une partie des paquets par le support à long terme (LTS) communautaire, jusqu'en 2028 selon le calendrier annoncé ; Ubuntu 24.04 LTS bénéficie de cinq ans de support standard. Tenez dans l'inventaire la date de fin de support de chaque système et planifiez les migrations à l'avance.</p></div>
<div class="callout cas"><strong>Cas réel</strong><p>En 2023, une faille critique dans un logiciel de transfert de fichiers sécurisé, très utilisé par les entreprises pour échanger des documents avec leurs partenaires, a été exploitée massivement par un groupe criminel avant même la publication du correctif. Des centaines d'organisations dans le monde ont vu leurs données dérobées en quelques jours, puis ont été soumises à un chantage à la publication. Les organisations qui disposaient d'un inventaire à jour ont su en quelques heures si elles étaient concernées, ont coupé l'accès Internet au service en attendant le correctif, puis ont recherché dans les journaux les traces d'exploitation. Les autres ont parfois découvert qu'elles utilisaient le logiciel en lisant la presse. L'inventaire et la capacité à réagir vite comptent autant que le correctif lui-même.</p></div>

<h2>6. Contrôler et documenter</h2>
<p>Le durcissement n'est pas fait une fois pour toutes : une nouvelle application, un dépannage pressé ou une GPO mal ciblée peuvent défaire une mesure. Prévoyez des contrôles réguliers :</p>
<ul>
  <li>un script d'inventaire de sécurité (PowerShell, Bash) qui relève l'état des mesures clés et signale les écarts, sur le modèle du projet du module m04 ;</li>
  <li>des outils d'évaluation : la console de sécurité de l'EDR, le score de sécurité des outils cloud, un scanner de vulnérabilités, ou pour l'Active Directory l'outil d'audit gratuit proposé par l'ANSSI à ses bénéficiaires ou des outils libres équivalents ;</li>
  <li>une fiche de configuration par type de machine (poste, serveur de fichiers, serveur Linux), qui décrit l'état attendu et les exceptions validées.</li>
</ul>

<h2>Conclusion</h2>
<p>Durcir un système, c'est supprimer l'inutile, restreindre le nécessaire, protéger et tracer, en s'appuyant sur des référentiels reconnus plutôt que sur l'intuition. Sous Windows, les gains les plus rapides viennent des correctifs, de Defender correctement configuré, de BitLocker avec des clés sauvegardées, de Windows LAPS et de la désactivation des protocoles hérités ; sous Linux, des mises à jour automatiques de sécurité, d'une installation minimale, d'un pare-feu local et d'AppArmor. La gestion des correctifs, enfin, est un processus continu qui commence par l'inventaire. Le chapitre suivant (m13-c03) élargit la perspective au réseau : pare-feu, DMZ et filtrage des flux.</p>
`,
  resume: [
    "Durcir, c'est supprimer l'inutile, restreindre le reste, protéger et tracer ; chaque mesure se teste sur un groupe pilote et chaque exception se documente.",
    "Les référentiels de durcissement sont les guides de l'ANSSI, les CIS Benchmarks et les références de sécurité Microsoft.",
    "Microsoft Defender doit rester actif, à jour et protégé contre les falsifications ; un EDR ajoute la détection comportementale et l'isolement à distance.",
    "Les règles ASR bloquent des comportements typiques d'attaque ; on les déploie en audit puis en blocage.",
    "BitLocker protège les données en cas de vol ; les clés de récupération doivent être sauvegardées dans l'AD avant le déploiement.",
    "Credential Guard isole les secrets d'authentification de LSASS ; SMB1, LLMNR et NetBIOS sur TCP/IP sont à désactiver après test.",
    "Windows LAPS, intégré à Windows depuis 2023, donne à chaque administrateur local un mot de passe unique et renouvelé automatiquement.",
    "Sous Linux : unattended-upgrades pour les correctifs de sécurité, suppression des services inutiles, SSH durci, ufw ou nftables, AppArmor et auditd.",
    "La gestion des correctifs est un cycle : inventaire, veille, évaluation, test, déploiement par vagues, vérification, avec une procédure d'urgence.",
    "Un système en fin de support ne peut plus être sécurisé : on suit les dates de fin de support et on isole les exceptions."
  ],
  glossaire: [
    { terme: "Durcissement", definition: "Hardening : adaptation de la configuration d'un système à son usage pour réduire sa surface d'attaque et renforcer ses protections." },
    { terme: "CIS Benchmarks", definition: "Guides de configuration sécurisée publiés par le Center for Internet Security, par produit et par version, en deux niveaux." },
    { terme: "Security baseline", definition: "Référence de sécurité Microsoft : ensemble de paramètres recommandés, fournis sous forme de GPO importables." },
    { terme: "EDR", definition: "Endpoint Detection and Response : outil qui enregistre l'activité des postes, détecte les comportements suspects et permet d'isoler une machine." },
    { terme: "Règles ASR", definition: "Attack Surface Reduction : règles de Microsoft Defender qui bloquent des comportements typiques d'attaque, en mode audit ou blocage." },
    { terme: "BitLocker", definition: "Chiffrement intégral de volume de Windows, dont la clé est protégée par la puce TPM, éventuellement complétée d'un code PIN." },
    { terme: "TPM", definition: "Trusted Platform Module : composant de sécurité qui stocke des clés et vérifie l'intégrité de la chaîne de démarrage." },
    { terme: "LSASS", definition: "Processus Windows qui gère l'authentification et conserve en mémoire des éléments d'identification des sessions ouvertes." },
    { terme: "Credential Guard", definition: "Fonction Windows qui isole les secrets d'authentification dans un environnement protégé par la virtualisation (VBS)." },
    { terme: "LLMNR / NBT-NS", definition: "Protocoles de résolution de noms de secours par diffusion sur le réseau local, exploitables pour capturer des authentifications ; à désactiver." },
    { terme: "Windows LAPS", definition: "Solution intégrée à Windows qui génère, renouvelle et stocke dans l'AD ou Entra ID un mot de passe unique pour le compte administrateur local." },
    { terme: "App Control for Business", definition: "Nouveau nom de WDAC : contrôle des applications de Windows appliqué au niveau du noyau, plus robuste qu'AppLocker." },
    { terme: "unattended-upgrades", definition: "Paquet Debian et Ubuntu qui installe automatiquement les mises à jour, en particulier de sécurité." },
    { terme: "AppArmor", definition: "Module de sécurité du noyau Linux qui confine des programmes à l'aide de profils, en mode enforce ou complain." },
    { terme: "auditd", definition: "Démon Linux d'audit qui journalise des événements choisis : accès à des fichiers, exécutions, changements de droits." },
    { terme: "Patch Tuesday", definition: "Publication mensuelle des correctifs de sécurité de Microsoft, le deuxième mardi du mois." },
    { terme: "Fin de support", definition: "Date à partir de laquelle l'éditeur ne publie plus de correctifs de sécurité pour un produit." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Nombreux tutoriels francophones sur Windows LAPS, BitLocker, la désactivation de LLMNR et SMB1, et le durcissement Active Directory." },
    { type: "recherche", titre: "Windows LAPS tutoriel Active Directory", detail: "Mise en place pas à pas de Windows LAPS : schéma, GPO, lecture du mot de passe." },
    { type: "recherche", titre: "durcissement Windows 11 GPO sécurité baseline", detail: "Application des références de sécurité Microsoft et comparaison avec Policy Analyzer." },
    { type: "recherche", titre: "sécuriser serveur Debian ufw unattended-upgrades", detail: "Durcissement de base d'un serveur Linux : mises à jour automatiques, pare-feu, services." },
    { type: "chaine", titre: "Xavki", detail: "Vidéos francophones sur l'administration Linux, utiles pour AppArmor, auditd et la sécurité des services." }
  ]
});
