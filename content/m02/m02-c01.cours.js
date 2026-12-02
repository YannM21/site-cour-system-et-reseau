COURSE.registerChapter({
  id: "m02-c01",
  objectifs: [
    "Choisir l'édition de Windows 11 adaptée à un usage (Famille, Pro, Entreprise, Éducation) et justifier ce choix",
    "Vérifier qu'un poste respecte les prérequis matériels de Windows 11 (TPM 2.0, démarrage sécurisé, processeur compatible)",
    "Créer un support d'installation et installer Windows 11 sur un disque GPT en expliquant chaque partition créée",
    "Distinguer compte local, compte Microsoft, compte Microsoft Entra ID et jonction à un domaine Active Directory",
    "Expliquer les modes d'activation (licence numérique, OEM, MAK, KMS, activation par abonnement) et contrôler l'état d'activation d'un poste",
    "Décrire une chaîne de déploiement d'entreprise (image de référence, Sysprep, WDS, Windows Autopilot et Intune)",
    "Situer une version de Windows 11 dans son cycle de vie et planifier les migrations en conséquence"
  ],
  prerequis: [
    "Chapitre m01-c03 : démarrage UEFI, démarrage sécurisé (Secure Boot), TPM, tables de partitions MBR et GPT",
    "Savoir utiliser Windows en tant qu'utilisateur (explorateur, paramètres)",
    "Un hyperviseur de laboratoire (VirtualBox ou Hyper-V) et l'image ISO d'évaluation de Windows 11 Entreprise"
  ],
  cours: `
<h2>Introduction : installer un poste, un geste quotidien du technicien</h2>
<p>Installer Windows semble à la portée de tout utilisateur : on insère une clé USB, on clique sur « Suivant » et, une demi-heure plus tard, le bureau apparaît. En entreprise, l'exercice est d'une autre nature. Le poste doit recevoir la bonne édition, la bonne licence, les bons logiciels et les bons réglages de sécurité ; il doit rejoindre l'annuaire de l'entreprise ; et surtout, il doit être <strong>identique</strong> aux quarante autres postes du parc, pour que le support reste gérable. Un technicien qui installe les postes « à la main », chacun à sa façon, fabrique les pannes de demain.</p>
<p>Ce chapitre ouvre le module consacré à Windows client. Il présente les éditions de Windows 11, les prérequis matériels, l'installation manuelle pas à pas, les différents types de comptes, l'activation, puis les méthodes de déploiement à grande échelle et le cycle de vie des versions. Les notions de démarrage UEFI, de démarrage sécurisé et de TPM ont été vues au chapitre m01-c03 : nous les supposons acquises. La création d'un domaine Active Directory et la jonction des postes sont détaillées au chapitre m10-c03. Les exemples s'appuient sur le parc de Transports Durand : quarante postes <code>PC-SIE-001</code> à <code>PC-SIE-040</code> au siège de Lyon et dix postes <code>PC-GRE-001</code> à <code>PC-GRE-010</code> à l'agence de Grenoble.</p>

<h2>1. Les éditions de Windows 11</h2>
<p>Windows 11 est décliné en plusieurs éditions qui partagent le même noyau mais n'activent pas les mêmes fonctionnalités. Le choix de l'édition conditionne directement ce que le service informatique pourra faire du poste.</p>
<table>
  <thead><tr><th>Édition</th><th>Public</th><th>Fonctions d'administration notables</th><th>Mode d'acquisition courant</th></tr></thead>
  <tbody>
    <tr><td>Famille (Home)</td><td>Particuliers</td><td>Aucune jonction à un domaine, pas de stratégies de groupe locales (<code>gpedit.msc</code>), pas de Bureau à distance en tant que serveur, chiffrement de l'appareil simplifié au lieu de la gestion BitLocker complète</td><td>Préinstallée sur les PC grand public</td></tr>
    <tr><td>Professionnel (Pro)</td><td>TPE, PME, indépendants</td><td>Jonction à un domaine Active Directory et à Microsoft Entra ID, stratégies de groupe, BitLocker, Bureau à distance, Hyper-V, gestion par Intune</td><td>Préinstallée sur les PC professionnels (licence OEM)</td></tr>
    <tr><td>Entreprise (Enterprise)</td><td>Moyennes et grandes organisations</td><td>Tout Pro, plus des fonctions de sécurité et de gestion avancées (contrôle des applications avancé, Credential Guard activé par défaut sur le matériel compatible, personnalisation poussée de l'expérience)</td><td>Licence en volume ou abonnement (Windows Enterprise E3/E5, Microsoft 365 E3/E5)</td></tr>
    <tr><td>Éducation (Education)</td><td>Établissements d'enseignement</td><td>Équivalent fonctionnel d'Entreprise, avec des réglages par défaut adaptés aux écoles</td><td>Programmes de licences éducation</td></tr>
  </tbody>
</table>
<p>Il existe d'autres déclinaisons plus spécialisées : Pro Éducation, Pro pour stations de travail (matériel haut de gamme), Entreprise LTSC (<em>Long-Term Servicing Channel</em>, une version figée sans nouvelles fonctionnalités, réservée aux machines spécialisées comme les automates ou les équipements médicaux) et IoT Entreprise pour les bornes et terminaux embarqués.</p>
<div class="callout warn"><strong>Piège classique</strong><p>Un PC acheté en grande surface est livré avec Windows 11 Famille. Il ne pourra jamais rejoindre le domaine <code>ad.durand-transports.example</code> ni recevoir les stratégies de groupe. Avant tout achat, vérifiez que l'édition est Pro au minimum. Une mise à niveau de Famille vers Pro reste possible en saisissant une clé Pro (sans réinstallation), mais elle a un coût et fait perdre du temps à chaque poste concerné.</p></div>
<p>En entreprise, on rencontre souvent un mécanisme intermédiaire : l'<strong>activation par abonnement</strong>. Le poste est installé et licencié en Pro (licence OEM d'origine), puis, lorsque l'utilisateur se connecte avec un compte professionnel Microsoft Entra ID qui dispose d'une licence Windows Enterprise E3 ou E5, le système bascule automatiquement en édition Entreprise, sans réinstallation ni saisie de clé. Si la licence est retirée, le poste redevient Pro.</p>

<h2>2. Les prérequis matériels</h2>
<h3>La configuration minimale</h3>
<p>Windows 11 a durci les exigences matérielles par rapport à Windows 10, essentiellement pour des raisons de sécurité. La configuration minimale officielle est la suivante :</p>
<table>
  <thead><tr><th>Élément</th><th>Exigence minimale</th><th>Où le vérifier</th></tr></thead>
  <tbody>
    <tr><td>Processeur</td><td>64 bits, 1 GHz, au moins 2 cœurs, présent dans la liste des processeurs pris en charge (en pratique, Intel de 8<sup>e</sup> génération et plus récents, AMD Ryzen 2000 et plus récents, certains processeurs ARM Qualcomm)</td><td><code>msinfo32</code>, liste officielle de Microsoft</td></tr>
    <tr><td>Mémoire vive</td><td>4 Go</td><td>Gestionnaire des tâches, onglet Performances</td></tr>
    <tr><td>Stockage</td><td>64 Go</td><td>Gestion des disques</td></tr>
    <tr><td>Micrologiciel</td><td>UEFI, compatible démarrage sécurisé (Secure Boot)</td><td><code>msinfo32</code> : « Mode BIOS » et « État du démarrage sécurisé »</td></tr>
    <tr><td>TPM</td><td>Version 2.0</td><td><code>tpm.msc</code> ou <code>Get-Tpm</code></td></tr>
    <tr><td>Carte graphique</td><td>Compatible DirectX 12, pilote WDDM 2.0</td><td><code>dxdiag</code></td></tr>
    <tr><td>Écran</td><td>720p, diagonale supérieure à 9 pouces</td><td>Fiche du constructeur</td></tr>
    <tr><td>Connexion</td><td>Internet obligatoire pour l'installation de l'édition Famille et pour la première configuration d'un usage personnel avec un compte Microsoft</td><td>Pendant l'installation</td></tr>
  </tbody>
</table>
<p>Ces chiffres sont des minimums pour démarrer, pas des recommandations. Pour un poste bureautique d'entreprise en 2026, visez au moins 16 Go de mémoire vive et un SSD NVMe de 256 Go : Windows 11, un navigateur moderne, la suite bureautique, l'antivirus et l'agent de gestion consomment à eux seuls plus de 8 Go en usage courant.</p>
<p>Le rôle du TPM et du démarrage sécurisé a été expliqué au chapitre m01-c03. Retenez ici leur utilité pour Windows 11 : le TPM conserve les clés de BitLocker et les secrets de Windows Hello, et le démarrage sécurisé garantit que seul un chargeur de démarrage signé est exécuté. Sur la plupart des PC professionnels, le TPM est intégré au processeur (Intel PTT, AMD fTPM) et doit simplement être activé dans l'interface UEFI.</p>

<h3>Vérifier un poste en ligne de commande</h3>
<p>Avant une migration, on vérifie les prérequis sans ouvrir chaque machine. Ces commandes PowerShell doivent être lancées dans une console ouverte en tant qu'administrateur (le langage PowerShell est étudié aux chapitres m04-c03 et m04-c04 ; ici, il suffit de recopier les commandes) :</p>
<pre><code class="lang-powershell"># État du TPM : présent, prêt, version de la spécification
Get-Tpm
Get-CimInstance -Namespace root/cimv2/security/microsofttpm -ClassName Win32_Tpm |
    Select-Object SpecVersion, IsActivated_InitialValue

# Le démarrage sécurisé est-il actif ? (True ou False ; erreur si le poste démarre en mode hérité)
Confirm-SecureBootUEFI

# Modèle du processeur, à comparer à la liste officielle
Get-CimInstance Win32_Processor | Select-Object Name</code></pre>
<p>Pour un parc entier, l'outil de gestion (Intune, Configuration Manager) ou le tableau de bord de mise à niveau fournit directement un rapport d'éligibilité. Sur un poste isolé, l'application « Contrôle d'intégrité du PC » de Microsoft donne le même verdict de façon graphique.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une association de vingt postes avait installé Windows 11 sur des PC d'environ 2008 non pris en charge, grâce à un outil tiers qui supprimait les contrôles de l'installateur. Les postes ont fonctionné deux ans, sans mises à jour de fonctionnalités automatiques. Lors du passage forcé à la version 24H2, plusieurs d'entre eux ont refusé de démarrer : cette version exige des instructions processeur (POPCNT, SSE4.2) absentes des plus vieux modèles. Le prestataire a dû réinstaller en urgence des postes de remplacement. La leçon : contourner les prérequis n'est pas une économie, c'est une dette. En entreprise, un poste non éligible se remplace ou reste sur un système pris en charge, jamais sur une installation non supportée.</p></div>

<h2>3. Préparer le support d'installation</h2>
<p>Microsoft distribue Windows 11 sous trois formes : l'outil de création de support (<em>Media Creation Tool</em>), qui prépare directement une clé USB d'au moins 8 Go ; l'image disque ISO, à télécharger depuis le site de Microsoft ; et, pour les entreprises, les images du centre de licences en volume, qui contiennent les éditions Entreprise et Éducation. Pour les laboratoires, Microsoft propose une ISO d'évaluation de Windows 11 Entreprise utilisable 90 jours, celle que nous employons dans les TP.</p>
<p>La clé USB créée par l'outil officiel est formatée en FAT32 et démarre en UEFI. Un détail technique explique certaines erreurs : le fichier <code>install.wim</code>, qui contient le système, dépasse parfois 4 Go, la taille maximale d'un fichier sur FAT32. L'outil officiel le découpe ou le compresse en <code>install.esd</code> ; si vous copiez vous-même une ISO sur une clé, ce fichier peut ne pas passer. Des outils tiers comme Rufus contournent la limite ; ils proposent aussi de supprimer les contrôles de prérequis, option à ne jamais utiliser en entreprise pour la raison exposée dans le cas précédent.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Gardez dans votre sacoche une clé USB d'installation à jour de la dernière version de Windows 11, et régénérez-la chaque année à la sortie de la nouvelle version. Une clé vieille de deux ans installe une version qui part aussitôt télécharger plusieurs gigaoctets de mises à jour, et qui peut même ne pas reconnaître le contrôleur de stockage ou la carte réseau d'un PC récent.</p></div>

<h2>4. L'installation pas à pas</h2>
<h3>Démarrer sur la clé et choisir les options</h3>
<p>On démarre le poste sur la clé, soit par le menu de démarrage ponctuel du constructeur (touche <kbd>F12</kbd> chez Dell et Lenovo, <kbd>F9</kbd> chez HP), soit en modifiant l'ordre de démarrage dans l'UEFI. L'installateur demande successivement la langue et le clavier, l'édition (lorsque la clé en contient plusieurs et qu'aucune clé de produit n'est inscrite dans le micrologiciel), l'acceptation de la licence, puis le disque de destination. Depuis la version 24H2, l'installateur a une interface remaniée, mais les étapes restent les mêmes.</p>

<h3>Le partitionnement</h3>
<p>Sur un disque vierge, choisissez simplement l'espace non alloué : l'installateur crée lui-même les partitions nécessaires sur un disque à table de partitions GPT (voir m01-c03). Vous devez néanmoins savoir à quoi elles servent, car vous les retrouverez lors des dépannages de démarrage (chapitre m02-c05).</p>
<figure class="schema">
  <svg viewBox="0 0 640 230" role="img" aria-label="Disposition des partitions créées par l'installateur de Windows 11 sur un disque GPT : partition système EFI, partition réservée MSR, partition Windows, partition de récupération">
    <text class="s-title" x="320" y="24" text-anchor="middle">Disque 0 (GPT), SSD NVMe de 512 Go</text>
    <rect class="s-warm" x="20" y="40" width="90" height="90" rx="6"/>
    <text class="s-text" x="65" y="72" text-anchor="middle">EFI</text>
    <text class="s-small" x="65" y="92" text-anchor="middle">FAT32</text>
    <text class="s-small" x="65" y="110" text-anchor="middle">~100 Mo</text>
    <rect class="s-box" x="115" y="40" width="60" height="90" rx="6"/>
    <text class="s-text" x="145" y="72" text-anchor="middle">MSR</text>
    <text class="s-small" x="145" y="92" text-anchor="middle">sans</text>
    <text class="s-small" x="145" y="110" text-anchor="middle">16 Mo</text>
    <rect class="s-accent" x="180" y="40" width="340" height="90" rx="6"/>
    <text class="s-title" x="350" y="72" text-anchor="middle">Windows (C:)</text>
    <text class="s-small" x="350" y="92" text-anchor="middle">NTFS, chiffrée par BitLocker en entreprise</text>
    <text class="s-small" x="350" y="110" text-anchor="middle">tout l'espace restant</text>
    <rect class="s-ok" x="525" y="40" width="95" height="90" rx="6"/>
    <text class="s-text" x="572" y="72" text-anchor="middle">Récupération</text>
    <text class="s-small" x="572" y="92" text-anchor="middle">NTFS, WinRE</text>
    <text class="s-small" x="572" y="110" text-anchor="middle">~1 Go</text>
    <path class="s-line" d="M65 130 V160 M145 130 V190 M350 130 V160 M572 130 V190"/>
    <text class="s-small" x="65" y="176" text-anchor="middle">chargeur de démarrage</text>
    <text class="s-small" x="145" y="206" text-anchor="middle">réservée au système</text>
    <text class="s-small" x="350" y="176" text-anchor="middle">système, programmes, profils</text>
    <text class="s-small" x="572" y="206" text-anchor="middle">environnement de réparation</text>
  </svg>
  <figcaption>Les quatre partitions d'une installation UEFI/GPT de Windows 11. Seule la partition Windows reçoit une lettre de lecteur ; les tailles exactes varient selon la version et le type de disque.</figcaption>
</figure>
<ul>
  <li><strong>La partition système EFI (ESP)</strong>, en FAT32, contient le gestionnaire de démarrage de Windows et la base de configuration du démarrage (BCD). C'est elle que lit le micrologiciel UEFI.</li>
  <li><strong>La partition réservée Microsoft (MSR)</strong>, sans système de fichiers, sert à la gestion interne des disques GPT. Elle n'apparaît pas dans la Gestion des disques.</li>
  <li><strong>La partition Windows</strong>, en NTFS, reçoit la lettre <code>C:</code>.</li>
  <li><strong>La partition de récupération</strong> héberge l'environnement de récupération Windows (WinRE), utilisé pour réparer un système qui ne démarre plus (voir m02-c05). Certaines mises à jour de WinRE exigent qu'elle dispose d'un peu d'espace libre : ne la réduisez jamais.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>En entreprise, on ne crée généralement pas de partition <code>D:</code> pour les données sur un poste de travail. Les documents des utilisateurs sont stockés sur le serveur de fichiers <code>SRV-FIC01</code> ou dans un espace en ligne synchronisé, ce qui permet de réinstaller ou de remplacer un poste sans perte. Un poste doit pouvoir être considéré comme jetable.</p></div>

<h3>La copie des fichiers et l'OOBE</h3>
<p>L'installateur copie et décompresse l'image, installe les pilotes qu'il reconnaît, puis redémarre plusieurs fois. Commence alors l'<strong>OOBE</strong> (<em>Out-Of-Box Experience</em>), la série d'écrans de première configuration : pays ou région, disposition du clavier, connexion au réseau, nom de l'appareil, choix du compte et paramètres de confidentialité (diagnostics, localisation, publicité). Sur l'édition Pro, une question déterminante apparaît : configurer l'appareil « pour une utilisation personnelle » ou « pour un usage professionnel ou scolaire ». C'est à cette étape que se décide le type de compte, objet de la section suivante.</p>
<div class="callout warn"><strong>Attention aux paramètres de confidentialité</strong><p>Les écrans de confidentialité de l'OOBE proposent par défaut un partage étendu des données de diagnostic, de localisation et de publicité. En entreprise, ces réglages ne se font pas à la main poste par poste : ils sont imposés par stratégie de groupe (voir m10-c05) ou par Intune, conformément à la politique de l'entreprise et au RGPD.</p></div>

<h2>5. Compte local, compte Microsoft, Microsoft Entra ID ou domaine ?</h2>
<p>Un utilisateur ouvre une session Windows avec un compte. Quatre types de comptes coexistent, et la confusion entre eux est à l'origine de nombreux appels au support.</p>
<table>
  <thead><tr><th>Type de compte</th><th>Où est-il stocké ?</th><th>Exemple</th><th>Usage</th></tr></thead>
  <tbody>
    <tr><td>Compte local</td><td>Dans la base SAM du poste uniquement</td><td><code>PC-SIE-012&#92;admin.local</code></td><td>Compte de secours, poste hors domaine, kiosque</td></tr>
    <tr><td>Compte Microsoft</td><td>Dans le nuage de Microsoft, service grand public</td><td>une adresse Outlook.com ou personnelle</td><td>Particuliers : synchronisation, OneDrive personnel, Microsoft Store</td></tr>
    <tr><td>Compte Microsoft Entra ID (ex-Azure AD)</td><td>Dans l'annuaire en nuage de l'organisation (Microsoft 365)</td><td><code>j.martin@durand-transports.example</code></td><td>Organisations qui gèrent leurs postes par Intune</td></tr>
    <tr><td>Compte de domaine Active Directory</td><td>Dans l'annuaire local, sur les contrôleurs de domaine</td><td><code>DURAND&#92;j.martin</code></td><td>Organisations dotées de serveurs (le cas de Transports Durand)</td></tr>
  </tbody>
</table>
<p>Le compte Microsoft personnel n'a pas sa place sur un poste d'entreprise : les données de l'entreprise finiraient dans un espace dont l'employeur n'a pas la maîtrise, et la clé de récupération BitLocker serait sauvegardée dans le compte personnel du salarié. Microsoft rend pourtant ce compte de plus en plus incontournable sur les éditions Famille et Pro en usage personnel : les astuces qui permettaient de créer un compte local pendant l'OOBE ont été progressivement supprimées des versions récentes. Ne bâtissez donc pas de procédure sur ces contournements.</p>
<h3>Le chemin à suivre en entreprise</h3>
<ul>
  <li><strong>Poste joint à Microsoft Entra ID</strong> : à l'étape « usage professionnel ou scolaire », l'utilisateur saisit son compte professionnel ; le poste est joint à l'annuaire en nuage et inscrit dans Intune. C'est le scénario cible de Windows Autopilot (section 7).</li>
  <li><strong>Poste joint à un domaine Active Directory</strong> : à cette même étape, les options de connexion proposent de « joindre un domaine à la place ». L'OOBE crée alors un compte local d'administration provisoire ; la jonction au domaine se fait ensuite, une fois le poste connecté au réseau de l'entreprise et capable de joindre les contrôleurs de domaine <code>SRV-DC01</code> et <code>SRV-DC02</code>. La procédure détaillée, et les prérequis DNS indispensables, sont expliqués au chapitre m10-c03.</li>
  <li><strong>Jonction hybride</strong> : le poste est joint au domaine local et enregistré dans Entra ID ; c'est la situation transitoire de nombreuses PME qui adoptent Microsoft 365 tout en conservant leurs serveurs.</li>
</ul>
<p>Pour information, la jonction au domaine se résume, côté poste, à une commande que nous retrouverons en m10-c03 :</p>
<pre><code class="lang-powershell"># À exécuter en administrateur, avec un compte autorisé à joindre des machines au domaine
Add-Computer -DomainName ad.durand-transports.example -Credential DURAND&#92;adm.dupont -Restart</code></pre>
<div class="callout cas"><strong>Cas réel</strong><p>Chez Transports Durand, un commercial de l'agence de Grenoble a reçu un portable neuf acheté en urgence par son responsable. Pressé, il l'a configuré lui-même avec son adresse personnelle Outlook.com. Trois mois plus tard, le portable est volé : il est bien chiffré par BitLocker, mais la clé de récupération est stockée dans le compte personnel du salarié, le poste n'apparaît dans aucun inventaire et le service informatique ne peut ni le localiser ni l'effacer à distance. Depuis, la règle est écrite dans la charte : aucun poste n'est remis à un utilisateur sans avoir été préparé par le service informatique, avec un compte de l'entreprise.</p></div>

<h2>6. Activation et licences</h2>
<p>L'activation vérifie que la copie de Windows est utilisée conformément à une licence. Un Windows non activé fonctionne, mais affiche un filigrane, interdit la personnalisation et place l'entreprise en situation irrégulière en cas d'audit de licences. Plusieurs mécanismes existent :</p>
<table>
  <thead><tr><th>Mécanisme</th><th>Principe</th><th>Contexte</th></tr></thead>
  <tbody>
    <tr><td>OEM</td><td>La clé est inscrite dans le micrologiciel du PC par le constructeur ; Windows la lit et s'active seul à la réinstallation</td><td>PC achetés avec Windows Pro préinstallé</td></tr>
    <tr><td>Licence numérique</td><td>L'activation est liée à l'empreinte matérielle du poste, enregistrée chez Microsoft ; aucune clé à saisir</td><td>Mises à niveau, achats en ligne</td></tr>
    <tr><td>Commerce (Retail)</td><td>Clé achetée en boîte ou en ligne, transférable d'un PC à l'autre</td><td>Rare en entreprise</td></tr>
    <tr><td>MAK (<em>Multiple Activation Key</em>)</td><td>Une clé en volume valable pour un nombre défini d'activations auprès de Microsoft</td><td>Postes souvent hors réseau</td></tr>
    <tr><td>KMS (<em>Key Management Service</em>)</td><td>Un serveur interne active les postes du réseau ; il faut au moins 25 postes clients pour qu'il active des Windows clients ; les postes renouvellent leur activation tous les 180 jours au plus tard</td><td>Grandes organisations avec licences en volume</td></tr>
    <tr><td>Activation par Active Directory</td><td>Variante de KMS où l'objet d'activation est stocké dans l'annuaire ; le poste joint au domaine s'active automatiquement</td><td>Organisations avec domaine et licences en volume</td></tr>
    <tr><td>Activation par abonnement</td><td>Un poste Pro passe en Entreprise grâce à la licence E3/E5 de l'utilisateur Entra ID</td><td>Organisations sous Microsoft 365</td></tr>
  </tbody>
</table>
<p>Pour contrôler l'état d'activation d'un poste, l'écran Paramètres, Système, Activation suffit. En ligne de commande, l'outil historique est <code>slmgr</code> :</p>
<pre><code class="lang-cmd">slmgr /dli      &amp;:: informations de licence résumées (édition, canal, état)
slmgr /dlv      &amp;:: informations détaillées
slmgr /xpr      &amp;:: date d'expiration de l'activation (permanente ou non)
slmgr /ato      &amp;:: forcer une tentative d'activation immédiate</code></pre>
<p>Le canal de licence affiché (<code>OEM_DM</code>, <code>RETAIL</code>, <code>VOLUME_MAK</code>, <code>VOLUME_KMSCLIENT</code>) indique le mécanisme utilisé. Notez que <code>slmgr</code> est un script VBScript ; Microsoft ayant engagé le retrait progressif de VBScript, vérifiez sa disponibilité sur les versions les plus récentes et préférez à terme les outils de gestion (Intune, Configuration Manager) pour le suivi des licences à l'échelle d'un parc.</p>
<div class="callout warn"><strong>Piège de licence</strong><p>Une licence OEM est attachée au PC sur lequel elle a été vendue : elle meurt avec lui et ne se transfère pas sur un autre poste. Par ailleurs, une licence Windows du poste ne donne aucun droit sur les serveurs : chaque utilisateur ou appareil qui accède à un serveur Windows a besoin d'une licence d'accès client (CAL), sujet traité au chapitre m10-c01.</p></div>

<h2>7. Déployer à grande échelle</h2>
<p>Installer un poste à la main prend une demi-journée une fois tous les logiciels ajoutés. Pour quarante postes, c'est inenvisageable, et chaque installation manuelle diffère légèrement des autres. Les entreprises s'appuient donc sur l'une des deux grandes approches : l'<strong>image de référence</strong>, approche historique, et le <strong>provisionnement moderne</strong> par le nuage.</p>

<h3>L'approche par image</h3>
<figure class="schema">
  <svg viewBox="0 0 640 260" role="img" aria-label="Chaîne de déploiement par image : installation de référence, Sysprep, capture d'image, distribution par le réseau, postes déployés puis jonction au domaine">
    <rect class="s-box" x="20" y="30" width="130" height="70" rx="8"/>
    <text class="s-text" x="85" y="58" text-anchor="middle">1. Poste de</text>
    <text class="s-text" x="85" y="78" text-anchor="middle">référence (VM)</text>
    <rect class="s-warm" x="180" y="30" width="130" height="70" rx="8"/>
    <text class="s-text" x="245" y="58" text-anchor="middle">2. Sysprep</text>
    <text class="s-small" x="245" y="80" text-anchor="middle">/generalize</text>
    <rect class="s-accent" x="340" y="30" width="130" height="70" rx="8"/>
    <text class="s-text" x="405" y="58" text-anchor="middle">3. Capture</text>
    <text class="s-small" x="405" y="80" text-anchor="middle">image .wim (DISM)</text>
    <rect class="s-box" x="500" y="30" width="120" height="70" rx="8"/>
    <text class="s-text" x="560" y="58" text-anchor="middle">4. Partage</text>
    <text class="s-small" x="560" y="80" text-anchor="middle">ou serveur PXE</text>
    <path class="s-line-accent" d="M150 65 H180 M310 65 H340 M470 65 H500"/>
    <path class="s-line-accent" d="M560 100 V140"/>
    <rect class="s-ok" x="40" y="150" width="120" height="50" rx="8"/>
    <text class="s-small" x="100" y="180" text-anchor="middle">PC-SIE-001</text>
    <rect class="s-ok" x="190" y="150" width="120" height="50" rx="8"/>
    <text class="s-small" x="250" y="180" text-anchor="middle">PC-SIE-002</text>
    <rect class="s-ok" x="340" y="150" width="120" height="50" rx="8"/>
    <text class="s-small" x="400" y="180" text-anchor="middle">PC-SIE-0xx</text>
    <rect class="s-box" x="490" y="140" width="130" height="70" rx="8"/>
    <text class="s-small" x="555" y="170" text-anchor="middle">5. Application</text>
    <text class="s-small" x="555" y="188" text-anchor="middle">de l'image</text>
    <path class="s-line" d="M490 175 H460 M340 175 H310 M190 175 H160"/>
    <text class="s-small" x="250" y="240" text-anchor="middle">6. OOBE automatisée (fichier de réponses), nom du poste, jonction au domaine, applications</text>
  </svg>
  <figcaption>Le déploiement par image : un poste modèle est préparé une fois, généralisé, capturé, puis appliqué sur tous les postes. Chaque poste termine sa personnalisation au premier démarrage.</figcaption>
</figure>
<p>Le principe est le suivant :</p>
<ol>
  <li><strong>On prépare un poste de référence</strong>, de préférence dans une machine virtuelle pour qu'il ne contienne aucun pilote spécifique : Windows à jour, quelques applications communes, réglages par défaut. Les bonnes pratiques actuelles privilégient une image « fine » (Windows et ses mises à jour seulement), les applications étant installées ensuite par l'outil de déploiement : une image « épaisse » doit être refaite à chaque nouvelle version d'un logiciel.</li>
  <li><strong>On le généralise avec Sysprep</strong> (<code>C:&#92;Windows&#92;System32&#92;Sysprep&#92;sysprep.exe</code>). L'option <code>/generalize</code> retire tout ce qui est propre à cette machine : identifiant de sécurité de l'ordinateur (SID), nom, pilotes détectés, journaux, état d'activation. L'option <code>/oobe</code> fait repasser la machine par l'OOBE au prochain démarrage, et <code>/shutdown</code> l'éteint pour la capture.</li>
  <li><strong>On capture l'image</strong> depuis l'environnement de préinstallation Windows (WinPE) avec <code>DISM /Capture-Image</code>, ce qui produit un fichier <code>.wim</code>.</li>
  <li><strong>On distribue l'image</strong> sur les postes, depuis une clé USB, un partage réseau ou un démarrage réseau PXE.</li>
  <li><strong>Au premier démarrage</strong>, un fichier de réponses (<code>unattend.xml</code>, préparé avec l'outil Windows System Image Manager du kit ADK) automatise l'OOBE : langue, nom du poste, jonction au domaine, compte local d'administration.</li>
</ol>
<pre><code class="lang-cmd">C:&#92;Windows&#92;System32&#92;Sysprep&#92;sysprep.exe /generalize /oobe /shutdown /unattend:C:&#92;Deploiement&#92;unattend.xml</code></pre>
<p>Les outils de cette chaîne sont réunis dans le <strong>kit de déploiement et d'évaluation Windows (ADK)</strong> et son module complémentaire WinPE, téléchargeables gratuitement. Côté serveur, plusieurs briques ont été utilisées au fil des années :</p>
<ul>
  <li><strong>WDS</strong> (<em>Windows Deployment Services</em>), rôle de Windows Server qui répond aux démarrages réseau PXE et distribue des images. Microsoft a restreint son usage avec Windows 11 : le démarrage direct de l'installateur de Windows 11 (le fichier <code>boot.wim</code> du support) par WDS n'est plus pris en charge, et WDS ne sert plus guère que de serveur PXE pour démarrer une image WinPE personnalisée, fournie par un autre outil.</li>
  <li><strong>MDT</strong> (<em>Microsoft Deployment Toolkit</em>), outil gratuit qui orchestrait des « séquences de tâches » (partitionnement, application de l'image, pilotes, applications). Il a été massivement utilisé dans les PME, mais Microsoft a annoncé son abandon : il ne reçoit plus d'évolution ni de prise en charge. Vous le rencontrerez encore sur des infrastructures existantes ; ne le retenez pas pour un nouveau projet.</li>
  <li><strong>Configuration Manager</strong> (MECM, ex-SCCM), solution complète et payante de gestion de parc, qui intègre le déploiement par séquences de tâches. Elle reste la référence des grandes organisations attachées à une gestion sur site.</li>
</ul>
<div class="callout cas"><strong>Cas réel</strong><p>Un technicien prépare l'image de référence d'un cabinet d'expertise. Au moment de lancer Sysprep, l'outil échoue avec un message laconique : « Sysprep n'a pas pu valider votre installation de Windows ». Le journal <code>C:&#92;Windows&#92;System32&#92;Sysprep&#92;Panther&#92;setupact.log</code> révèle la cause : pendant la préparation, le poste était connecté à Internet et le Microsoft Store a mis à jour une application pour l'utilisateur courant, ce qui la rend incompatible avec la généralisation. Le technicien recommence la référence en machine virtuelle, sans connexion au Store pendant la préparation. Deux réflexes à retenir : en cas d'échec de Sysprep, lisez <code>setupact.log</code> ; et préparez toujours la référence dans un environnement maîtrisé.</p></div>

<h3>Le provisionnement moderne : Windows Autopilot et Intune</h3>
<p>Avec le nuage, la logique s'inverse. Au lieu d'écraser le Windows du constructeur par une image maison, on <strong>transforme le Windows déjà installé</strong> en poste d'entreprise :</p>
<ul>
  <li><strong>Microsoft Intune</strong> est le service de gestion des appareils (MDM, <em>Mobile Device Management</em>) de Microsoft 365 : il pousse les paramètres, les applications, les règles de conformité et les mises à jour sur les postes, où qu'ils soient, par Internet.</li>
  <li><strong>Windows Autopilot</strong> automatise la première configuration. Le constructeur ou le revendeur enregistre l'identifiant matériel (empreinte) des PC achetés dans le compte de l'entreprise. Le PC est livré directement à l'utilisateur, encore sous film : à l'allumage, il se connecte à Internet, reconnaît qu'il appartient à l'entreprise, affiche le logo de celle-ci, demande le compte professionnel, se joint à Microsoft Entra ID, s'inscrit dans Intune et installe tout ce qui est prévu. Microsoft propose aujourd'hui deux variantes, l'Autopilot « classique » fondé sur l'enregistrement préalable des appareils et une version plus récente dite de préparation des appareils (<em>device preparation</em>).</li>
</ul>
<p>Ces services nécessitent des licences adaptées (Intune et Entra ID P1 au minimum, souvent inclus dans Microsoft 365 Business Premium ou E3). Ils sont introduits ici pour que vous sachiez les situer ; leur mise en œuvre dépasse le cadre de ce module.</p>
<table>
  <thead><tr><th>Critère</th><th>Image de référence</th><th>Autopilot et Intune</th></tr></thead>
  <tbody>
    <tr><td>Infrastructure</td><td>Serveurs locaux (partage, PXE, outil de déploiement)</td><td>Services en nuage, Internet suffit</td></tr>
    <tr><td>Intervention du technicien</td><td>Le poste passe par l'atelier</td><td>Le poste peut être livré directement à l'utilisateur</td></tr>
    <tr><td>Maintenance</td><td>Image à reconstruire régulièrement</td><td>Configuration décrite une fois, appliquée en continu</td></tr>
    <tr><td>Annuaire</td><td>Domaine Active Directory</td><td>Microsoft Entra ID (jonction hybride possible mais plus complexe)</td></tr>
  </tbody>
</table>
<p>Chez Transports Durand, qui dispose de deux contrôleurs de domaine et d'un serveur de fichiers, les postes sont aujourd'hui installés à partir d'une image fine puis joints au domaine. L'entreprise étudie Autopilot pour les portables des commerciaux, qui passent rarement au siège.</p>

<h2>8. Versions et cycle de vie</h2>
<h3>Le rythme des versions</h3>
<p>Windows 11 n'est pas un produit figé : Microsoft publie <strong>une mise à jour de fonctionnalités par an</strong>, au second semestre, nommée d'après l'année et le semestre (24H2, 25H2). Entre deux versions, des mises à jour cumulatives mensuelles apportent les correctifs de sécurité (chapitre m02-c04). Chaque version a un numéro de build :</p>
<table>
  <thead><tr><th>Version</th><th>Build</th><th>Disponibilité</th><th>Fin de support Famille et Pro</th><th>Fin de support Entreprise et Éducation</th></tr></thead>
  <tbody>
    <tr><td>23H2</td><td>22631</td><td>octobre 2023</td><td>novembre 2025 (terminé)</td><td>novembre 2026 (terminé)</td></tr>
    <tr><td>24H2</td><td>26100</td><td>octobre 2024</td><td>octobre 2026 (terminé)</td><td>octobre 2027</td></tr>
    <tr><td>25H2</td><td>26200</td><td>septembre 2025</td><td>octobre 2027</td><td>octobre 2028</td></tr>
  </tbody>
</table>
<p>La règle à retenir : chaque version annuelle est prise en charge <strong>24 mois</strong> pour les éditions Famille et Pro, et <strong>36 mois</strong> pour les éditions Entreprise et Éducation. Passé ce délai, elle ne reçoit plus de correctifs de sécurité. Les versions 24H2 et 25H2 partagent le même socle de code : la 25H2 s'installe sur une 24H2 à jour par un simple <strong>package d'activation</strong> (<em>enablement package</em>), un téléchargement de petite taille suivi d'un seul redémarrage. Microsoft publie parfois des versions particulières réservées à du matériel neuf (ce fut le cas de la 26H1 pour certains processeurs ARM début 2026), et des postes affichent fin 2026 une version 26H2 (build 26300), dont le statut et les dates sont à vérifier sur cette page ; la page officielle d'état des versions de Windows (<em>Windows release health</em>) fait foi pour connaître la version la plus récente et les dates exactes.</p>
<pre><code class="lang-powershell"># Version, build et édition du poste
Get-ComputerInfo -Property OsName, OSDisplayVersion, OsBuildNumber
# Raccourci graphique : touche Windows + R, puis winver</code></pre>

<h3>La fin de Windows 10</h3>
<p>Windows 10 a atteint sa <strong>fin de support le 14 octobre 2025</strong>. Depuis cette date, il ne reçoit plus de correctifs de sécurité, sauf pour les organisations qui ont souscrit le programme payant de mises à jour de sécurité étendues (ESU, <em>Extended Security Updates</em>), proposé aux entreprises pour trois ans au maximum, avec un prix qui augmente chaque année. Le programme ESU destiné aux particuliers n'a couvert qu'une année supplémentaire, jusqu'en octobre 2026. Un poste Windows 10 sans ESU encore connecté au réseau de l'entreprise est une faille ouverte : chaque nouvelle vulnérabilité découverte reste exploitable indéfiniment.</p>
<pre class="schema">
 2025        2026        2027        2028
 |-----------|-----------|-----------|
 Windows 10 : fin du support le 14/10/2025 ──► ESU entreprise (payant, au plus 3 ans)
 Win 11 24H2 Pro       ██████████████ 10/2026
 Win 11 24H2 Entreprise██████████████████████████ 10/2027
 Win 11 25H2 Pro           ██████████████████████ 10/2027
 Win 11 25H2 Entreprise    ██████████████████████████████████ 10/2028
</pre>
<div class="callout cas"><strong>Cas réel</strong><p>En 2025, Transports Durand comptait encore douze postes sous Windows 10, dont sept non éligibles à Windows 11 (processeurs de 7<sup>e</sup> génération). Le responsable informatique a fait un inventaire par script, présenté un plan à la direction en mars, commandé sept postes neufs et migré les cinq postes éligibles par mise à niveau sur place, en conservant applications et données. Un seul poste, qui pilote un ancien traceur de l'atelier dont le pilote n'existe pas pour Windows 11, a été isolé du réseau en attendant le remplacement du traceur. À la date de fin de support, plus aucun poste Windows 10 ne naviguait sur Internet. Une migration de système se planifie au moins un an à l'avance : inventaire, budget, commandes, tests des applications métiers.</p></div>

<h2>Conclusion</h2>
<p>Installer Windows 11 en entreprise, ce n'est pas seulement lancer l'installateur : c'est choisir une édition qui permet l'administration (Pro au minimum), vérifier l'éligibilité du matériel, comprendre les partitions créées, rattacher le poste à l'annuaire de l'entreprise avec le bon type de compte, s'assurer de l'activation et, dès que le parc dépasse quelques postes, industrialiser le déploiement. Gardez enfin un œil sur le calendrier : une version de Windows a une date de péremption. Le chapitre suivant (m02-c02) traite de ce que l'on fait juste après l'installation : créer les comptes, comprendre le contrôle de compte d'utilisateur et protéger les fichiers par les autorisations NTFS et les partages.</p>
`,
  resume: [
    "Windows 11 Famille ne peut ni rejoindre un domaine ni recevoir de stratégies de groupe : en entreprise, l'édition Pro est le minimum, Entreprise et Éducation ajoutent des fonctions avancées.",
    "Prérequis : processeur 64 bits pris en charge, 4 Go de RAM, 64 Go de stockage, UEFI avec démarrage sécurisé, TPM 2.0 ; contourner ces exigences crée une dette technique.",
    "Sur un disque GPT, l'installateur crée une partition système EFI (FAT32), une partition MSR, la partition Windows (C:) et une partition de récupération (WinRE).",
    "L'OOBE est la première configuration ; en entreprise, le poste est joint à Microsoft Entra ID ou à un domaine Active Directory, jamais configuré avec un compte Microsoft personnel.",
    "L'activation peut être OEM, numérique, MAK, KMS (25 clients minimum), par Active Directory ou par abonnement (Pro vers Entreprise avec une licence E3/E5).",
    "Le déploiement par image repose sur un poste de référence généralisé par Sysprep (/generalize /oobe), capturé avec DISM et appliqué avec un fichier de réponses.",
    "WDS est restreint avec Windows 11 et MDT est abandonné par Microsoft ; Configuration Manager, et surtout Windows Autopilot avec Intune, sont les solutions actuelles.",
    "Autopilot transforme le Windows du constructeur en poste d'entreprise à partir d'Internet, après enregistrement de l'empreinte matérielle du PC.",
    "Une version annuelle de Windows 11 est prise en charge 24 mois (Famille, Pro) ou 36 mois (Entreprise, Éducation) ; 25H2 s'installe sur 24H2 par un package d'activation.",
    "Windows 10 n'est plus pris en charge depuis le 14 octobre 2025, sauf souscription au programme ESU payant."
  ],
  glossaire: [
    { terme: "Édition", definition: "Déclinaison de Windows (Famille, Pro, Entreprise, Éducation) qui détermine les fonctionnalités disponibles, notamment la jonction à un domaine." },
    { terme: "TPM 2.0", definition: "Puce ou fonction du processeur qui stocke de manière sécurisée des clés cryptographiques ; exigée par Windows 11." },
    { terme: "OOBE", definition: "Out-Of-Box Experience : série d'écrans de première configuration de Windows (région, réseau, compte, confidentialité)." },
    { terme: "Partition système EFI", definition: "Partition FAT32 d'un disque GPT qui contient les chargeurs de démarrage lus par le micrologiciel UEFI." },
    { terme: "WinRE", definition: "Windows Recovery Environment : environnement de réparation stocké sur la partition de récupération." },
    { terme: "Compte Microsoft Entra ID", definition: "Compte professionnel stocké dans l'annuaire en nuage d'une organisation (anciennement Azure Active Directory)." },
    { terme: "Jonction au domaine", definition: "Opération qui inscrit un poste dans un domaine Active Directory pour qu'il accepte les comptes et les stratégies de ce domaine." },
    { terme: "KMS", definition: "Key Management Service : service interne d'activation en volume des postes Windows, qui exige un nombre minimal de clients." },
    { terme: "MAK", definition: "Multiple Activation Key : clé de licence en volume valable pour un nombre défini d'activations auprès de Microsoft." },
    { terme: "Activation par abonnement", definition: "Mécanisme qui fait passer un poste Pro en Entreprise grâce à la licence E3 ou E5 de l'utilisateur connecté." },
    { terme: "Image de référence", definition: "Installation modèle de Windows, généralisée puis capturée, destinée à être appliquée sur de nombreux postes." },
    { terme: "Sysprep", definition: "Outil de Microsoft qui généralise une installation de Windows (suppression du SID, des pilotes et de l'état propre à la machine) avant sa capture." },
    { terme: "WinPE", definition: "Windows Preinstallation Environment : système minimal démarré depuis une clé ou le réseau pour installer, capturer ou réparer Windows." },
    { terme: "WDS", definition: "Windows Deployment Services : rôle de Windows Server qui répond aux démarrages réseau PXE ; son usage est restreint avec Windows 11." },
    { terme: "Windows Autopilot", definition: "Service de Microsoft qui automatise la configuration initiale d'un PC neuf à partir d'Internet et le rattache à l'organisation." },
    { terme: "Intune", definition: "Service de gestion des appareils (MDM) de Microsoft qui déploie paramètres, applications et mises à jour par Internet." },
    { terme: "Package d'activation", definition: "Petite mise à jour qui active les fonctionnalités d'une nouvelle version de Windows déjà présentes dans le code de la version précédente (24H2 vers 25H2)." },
    { terme: "ESU", definition: "Extended Security Updates : programme payant de correctifs de sécurité au-delà de la fin de support d'un système." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur l'installation de Windows 11, Sysprep, WDS et Windows Autopilot ; rechercher sur la chaîne les vidéos consacrées au déploiement." },
    { type: "recherche", titre: "installer Windows 11 clé USB étape par étape", detail: "Voir l'installation complète, le partitionnement et les écrans de l'OOBE." },
    { type: "recherche", titre: "Sysprep Windows 11 image de référence capture DISM", detail: "Une démonstration de la préparation, de la généralisation et de la capture d'une image." },
    { type: "recherche", titre: "Windows Autopilot Intune présentation français", detail: "Comprendre le provisionnement moderne et le parcours de l'utilisateur au premier démarrage." },
    { type: "recherche", titre: "fin de support Windows 10 migration Windows 11 entreprise", detail: "Les enjeux et la méthode d'une migration de parc." }
  ]
});
