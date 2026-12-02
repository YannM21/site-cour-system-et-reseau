COURSE.registerExos({
  id: "m02-c04",
  exercices: [
    {
      titre: "Situer un réglage dans le registre",
      niveau: 1,
      enonce: `
<p>Pour chaque réglage ou information, indiquez la clé racine concernée (HKLM ou HKCU), le chemin le plus probable parmi ceux du cours, et le type de valeur attendu quand il est demandé.</p>
<ol>
  <li>Afficher les extensions de fichiers pour l'utilisateur <code>j.martin</code> seulement (valeur <code>HideFileExt</code>, 0 ou 1).</li>
  <li>Le type de démarrage du service Spouleur d'impression.</li>
  <li>La liste des logiciels installés, avec leur commande de désinstallation, y compris une ancienne application 32 bits.</li>
  <li>Un programme lancé à l'ouverture de session de <strong>tous</strong> les utilisateurs du poste.</li>
  <li>Un réglage imposé par une stratégie de groupe pour l'ordinateur.</li>
  <li>Le chemin <code>%SystemRoot%&#92;system32</code>, qui doit être développé à la lecture.</li>
  <li>La correspondance entre le SID d'un utilisateur et le dossier de son profil.</li>
</ol>
<p>Indiquez ensuite dans quels fichiers sont stockées les branches <code>HKLM&#92;SOFTWARE</code> et <code>HKCU</code> de <code>j.martin</code>, et pourquoi <code>HKLM&#92;HARDWARE</code> n'a pas de fichier.</p>`,
      correction: `
<ol>
  <li><strong>HKCU</strong>, <code>HKCU&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced</code>, valeur <code>HideFileExt</code> de type <strong>REG_DWORD</strong> (0 pour afficher les extensions). C'est une préférence de l'utilisateur : elle doit être posée <strong>dans sa session</strong> ou dans sa ruche chargée.</li>
  <li><strong>HKLM</strong>, <code>HKLM&#92;SYSTEM&#92;CurrentControlSet&#92;Services&#92;Spooler</code> : la configuration de chaque service se trouve sous <code>Services</code>. On la modifie avec <code>services.msc</code>, <code>sc.exe</code> ou <code>Set-Service</code>, pas à la main.</li>
  <li><strong>HKLM</strong>, <code>HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Uninstall</code> pour les applications 64 bits, et la même clé sous <code>HKLM&#92;SOFTWARE&#92;WOW6432Node</code> pour les applications 32 bits.</li>
  <li><strong>HKLM</strong>, <code>HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run</code> ; la clé <code>Run</code> sous HKCU ne concerne que l'utilisateur courant. Ces clés sont aussi des emplacements favoris des logiciels malveillants.</li>
  <li><strong>HKLM</strong>, sous <code>HKLM&#92;SOFTWARE&#92;Policies</code> : une modification manuelle y sera écrasée à la prochaine application des stratégies.</li>
  <li>Type <strong>REG_EXPAND_SZ</strong> : la variable <code>%SystemRoot%</code> est développée à la lecture.</li>
  <li><strong>HKLM</strong>, <code>HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion&#92;ProfileList</code>, une sous-clé par SID avec la valeur <code>ProfileImagePath</code>.</li>
</ol>
<p><strong>Fichiers</strong> : <code>HKLM&#92;SOFTWARE</code> est stockée dans <code>C:&#92;Windows&#92;System32&#92;config&#92;SOFTWARE</code> ; la branche HKCU de <code>j.martin</code> dans <code>C:&#92;Users&#92;j.martin&#92;NTUSER.DAT</code>, chargée seulement quand il ouvre sa session (elle apparaît alors sous <code>HKU&#92;</code> suivi de son SID). <code>HKLM&#92;HARDWARE</code> est <strong>reconstruite à chaque démarrage</strong> à partir du matériel détecté : elle n'existe qu'en mémoire.</p>
<p><strong>Erreurs fréquentes</strong> : poser une préférence d'utilisateur dans HKLM ou, à l'inverse, un réglage machine dans HKCU ; chercher la clé d'une application 32 bits uniquement sous <code>SOFTWARE</code> ; confondre la ruche (fichier) et la clé racine (vue de regedit).</p>`
    },
    {
      titre: "Lire un fichier .reg avant de l'importer",
      niveau: 1,
      enonce: `
<p>Un prestataire envoie par courriel le fichier <code>optimisation.reg</code> en demandant de « double-cliquer dessus sur tous les postes ». Avant toute chose, vous l'ouvrez dans le Bloc-notes :</p>
<pre class="terminal">Windows Registry Editor Version 5.00

[HKEY_CURRENT_USER&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced]
"HideFileExt"=dword:00000000

[-HKEY_CURRENT_USER&#92;Software&#92;TransportsDurand]

[HKEY_LOCAL_MACHINE&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run]
"OutilMaj"="C:&#92;&#92;Users&#92;&#92;Public&#92;&#92;outilmaj.exe"

[HKEY_LOCAL_MACHINE&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate]
"WUServer"=-</pre>
<ol>
  <li>Décrivez précisément l'effet de chacun des quatre blocs.</li>
  <li>Quels blocs exigent les droits d'administrateur, et lequel ne s'appliquera qu'à l'utilisateur qui fait l'import ?</li>
  <li>Quel bloc vous alarme le plus, et pourquoi ?</li>
  <li>Quelle est votre décision, et que faites-vous avant d'importer un fichier <code>.reg</code> légitime ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Bloc 1</strong> : crée ou modifie la valeur <code>HideFileExt</code> de type DWORD à 0 : les extensions de fichiers s'affichent dans l'Explorateur.</li>
      <li><strong>Bloc 2</strong> : le signe moins devant le chemin entre crochets <strong>supprime la clé entière</strong> <code>HKCU&#92;Software&#92;TransportsDurand</code> et tout son contenu.</li>
      <li><strong>Bloc 3</strong> : ajoute à la clé <code>Run</code> de la machine une valeur qui lance <code>C:&#92;Users&#92;Public&#92;outilmaj.exe</code> à l'ouverture de session de <strong>tous</strong> les utilisateurs. Dans un fichier <code>.reg</code>, les barres obliques inverses d'une chaîne sont doublées.</li>
      <li><strong>Bloc 4</strong> : <code>"WUServer"=-</code> <strong>supprime la valeur</strong> <code>WUServer</code>, celle qui dirige le poste vers le serveur de mises à jour interne.</li>
    </ul>
  </li>
  <li>Les blocs 3 et 4 touchent HKLM : ils exigent une élévation. Les blocs 1 et 2 touchent HKCU : ils s'appliquent à l'utilisateur <strong>qui importe</strong> le fichier, donc au technicien si c'est lui qui double-clique depuis son compte.</li>
  <li>Le <strong>bloc 3</strong> : un exécutable placé dans un dossier accessible en écriture à tous (<code>C:&#92;Users&#92;Public</code>) et lancé à chaque session par la clé <code>Run</code>, c'est exactement le mécanisme de persistance des logiciels malveillants. Le <strong>bloc 4</strong> est également suspect : il retire le poste du pilotage des mises à jour de l'entreprise (et, s'il s'agit d'une valeur de stratégie, elle reviendra à la prochaine application des GPO).</li>
  <li><strong>On n'importe pas</strong> : on signale le courriel au responsable (il peut s'agir d'une tentative d'hameçonnage ou d'un prestataire imprudent) et l'on vérifie l'origine auprès du prestataire par un autre canal. Pour un fichier légitime : savoir pourquoi (source fiable), <strong>exporter</strong> les clés concernées (<code>reg export</code>), créer un point de restauration si l'intervention est lourde, tester sur un seul poste, puis documenter. En entreprise, un réglage de parc se distribue par stratégie de groupe, pas par un fichier envoyé par courriel.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : croire qu'un fichier <code>.reg</code> ne peut qu'ajouter des valeurs ; importer « pour voir » sur son propre poste ; oublier que le double-clic fusionne le contenu après une simple confirmation.</p>`
    },
    {
      titre: "Diagnostiquer quatre réglages de registre qui « ne marchent pas »",
      niveau: 2,
      enonce: `
<p>Quatre interventions sur le registre n'ont pas donné le résultat attendu. Pour chacune, trouvez la cause et proposez la bonne méthode.</p>
<ol>
  <li><strong>Cas A.</strong> Pour afficher les extensions, un stagiaire a créé la valeur dans regedit. Vous contrôlez :
<pre class="terminal">C:&#92;&gt; reg query "HKCU&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced" /v HideFileExt

HKEY_CURRENT_USER&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced
    HideFileExt    REG_SZ    0</pre></li>
  <li><strong>Cas B.</strong> Sur le poste de <code>j.martin</code>, connecté, le technicien ouvre une console « en tant qu'administrateur » avec son compte <code>adm.dupont</code> et exécute <code>reg add "HKCU&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced" /v HideFileExt /t REG_DWORD /d 0 /f</code>. L'opération réussit, mais <code>j.martin</code> ne voit aucun changement.</li>
  <li><strong>Cas C.</strong> Un technicien a modifié à la main une valeur sous <code>HKLM&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate&#92;AU</code> sur un poste joint au domaine. Le lendemain, l'ancienne valeur est revenue.</li>
  <li><strong>Cas D.</strong> Vous cherchez les réglages d'un ancien logiciel de comptabilité 32 bits sous <code>HKLM&#92;SOFTWARE&#92;EditeurCompta</code> : la clé n'existe pas, alors que le logiciel fonctionne.</li>
</ol>
<p>Pour le cas B, écrivez la suite de commandes qui permet de faire la modification pour <code>j.martin</code> pendant qu'il est déconnecté.</p>`,
      correction: `
<ol>
  <li><strong>Mauvais type.</strong> La valeur est en <code>REG_SZ</code> (chaîne) alors que l'option est documentée en <code>REG_DWORD</code> : Windows l'ignore sans message d'erreur. On la recrée avec le bon type (<code>reg add … /t REG_DWORD /d 0 /f</code>, ou <code>Set-ItemProperty … -Type DWord</code>). Réflexe : vérifier chemin exact, nom exact et type.</li>
  <li><strong>Mauvais profil.</strong> HKCU désigne le profil de l'utilisateur <strong>qui exécute la commande</strong> : la valeur a été écrite dans le profil d'<code>adm.dupont</code>. Deux méthodes : faire la modification <strong>dans la session de j.martin</strong> (sans élévation, HKCU ne demande aucun droit particulier), ou, s'il est déconnecté, <strong>charger sa ruche</strong> :
<pre><code class="lang-cmd">rem Console élevée, j.martin déconnecté (NTUSER.DAT doit être libre)
reg load HKU&#92;Profil_jmartin C:&#92;Users&#92;j.martin&#92;NTUSER.DAT
reg export "HKU&#92;Profil_jmartin&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced" C:&#92;Temp&#92;jmartin-advanced-avant.reg /y
reg add "HKU&#92;Profil_jmartin&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced" /v HideFileExt /t REG_DWORD /d 0 /f
reg unload HKU&#92;Profil_jmartin</code></pre>
  Le <code>reg unload</code> est impératif : une ruche laissée chargée reste verrouillée et peut empêcher l'utilisateur d'ouvrir sa session.</li>
  <li><strong>Valeur de stratégie.</strong> Tout ce qui se trouve sous <code>Software&#92;Policies</code> vient des stratégies de groupe et est réécrit à leur prochaine application. En domaine, on corrige la <strong>GPO</strong> (m10-c05), pas le registre.</li>
  <li><strong>Application 32 bits.</strong> Sur un Windows 64 bits, les réglages des applications 32 bits sont sous <code>HKLM&#92;SOFTWARE&#92;WOW6432Node</code> : cherchez <code>HKLM&#92;SOFTWARE&#92;WOW6432Node&#92;EditeurCompta</code>.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : supposer qu'une modification réussie (« L'opération a réussi ») est une modification efficace ; oublier <code>reg unload</code> ; modifier la ruche d'un utilisateur connecté, dont le fichier est verrouillé.</p>`
    },
    {
      titre: "Organiser le déploiement des mises à jour de décembre par anneaux",
      niveau: 2,
      enonce: `
<p>Transports Durand applique trois anneaux par stratégie de groupe, comme dans le cas réel du cours : postes du service Informatique sans report (anneau 1), un poste référent par service avec trois jours de report (anneau 2), le reste du parc avec sept jours de report et une échéance d'installation à dix jours (anneau 3).</p>
<ol>
  <li>Quelle est la date du Patch Tuesday de décembre 2026 ? Calculez les dates de mise à disposition de la cumulative pour chaque anneau et la date d'échéance de l'anneau 3.</li>
  <li>Un poste de l'anneau 3 était éteint depuis septembre (congé long). Combien de cumulatives devra-t-il installer en décembre, et pourquoi ?</li>
  <li>Le 14 décembre, le poste référent de l'Exploitation (anneau 2) n'affiche plus correctement l'application de suivi des tournées après la cumulative. Que faites-vous pour l'anneau 3 ?</li>
  <li>Le 9 décembre, Microsoft signale une faille activement exploitée corrigée par cette cumulative. Que changez-vous au calendrier, et quel est l'arbitrage ?</li>
  <li>Le responsable hésite entre trois solutions pour piloter ces anneaux : stratégies Windows Update par GPO, Windows Autopatch, ou WSUS. Sachant que l'entreprise a un domaine Active Directory, aucun poste géré par Intune, et seulement un WSUS d'essai sur SRV-FIC01 qui ne dessert que quelques postes, que lui conseillez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>Le Patch Tuesday est le <strong>deuxième mardi</strong> du mois : le 1<sup>er</sup> décembre 2026 étant un mardi, c'est le <strong>mardi 8 décembre 2026</strong>. Anneau 1 : 8 décembre ; anneau 2 : <strong>11 décembre</strong> (J+3) ; anneau 3 : <strong>15 décembre</strong> (J+7), avec une échéance d'installation au <strong>18 décembre</strong> (J+10), au-delà de laquelle installation et redémarrage sont forcés.</li>
  <li><strong>Une seule</strong> : les mises à jour de qualité sont <strong>cumulatives</strong>. La cumulative de décembre contient tous les correctifs publiés depuis la sortie de la version et remplace les précédentes.</li>
  <li>L'anneau 2 a joué son rôle de détecteur : on <strong>suspend le déploiement pour l'anneau 3</strong> (dans la GPO de l'anneau, pause des mises à jour de qualité) le temps que Microsoft publie un correctif, on consigne l'incident et l'on surveille les problèmes connus de la version. Le poste référent touché peut être traité par désinstallation de la cumulative (m02-c05).</li>
  <li>Pour une faille <strong>activement exploitée</strong>, on <strong>raccourcit</strong> le calendrier : anneau 2 le jour même après un contrôle rapide sur l'anneau 1, anneau 3 dès le lendemain, avec une échéance courte. L'arbitrage est entre le risque d'une régression (que le report limite) et le risque d'exploitation (que le report augmente) : ici, le second l'emporte, mais un contrôle minimal sur les applications métier reste indispensable.</li>
  <li>Les <strong>stratégies Windows Update par GPO</strong> (ex-Windows Update for Business) : aucune infrastructure à ajouter, les postes téléchargent chez Microsoft, et les GPO fixent reports, version cible et échéances par anneau. <strong>Autopatch</strong> suppose des postes gérés par Intune et des licences adaptées, que l'entreprise n'a pas. <strong>WSUS</strong> est <strong>déprécié</strong> depuis septembre 2024 : il reste présent et supporté dans Windows Server 2025, mais pour un nouveau projet on examine d'abord les alternatives ; il demanderait en plus un serveur, du stockage et l'approbation de chaque mise à jour.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : compter le premier mardi ; croire qu'un poste en retard installe toutes les cumulatives manquées une à une ; laisser l'anneau 3 se mettre à jour pendant l'analyse d'un incident de l'anneau 2 ; choisir WSUS « parce que c'est gratuit » sans tenir compte de sa dépréciation.</p>`
    },
    {
      titre: "Réparer un poste dont les mises à jour échouent en boucle",
      niveau: 3,
      enonce: `
<p>Le poste <code>PC-SIE-033</code> (Windows 11 Pro 25H2) échoue chaque mois à installer la cumulative. L'entreprise utilise pour ce poste un serveur WSUS installé sur <code>SRV-FIC01</code>. Vous relevez, dans une console élevée (exemple représentatif) :</p>
<pre class="terminal">PS C:&#92;&gt; Get-Volume -DriveLetter C | Select-Object DriveLetter, @{ Name = 'Libre (Go)'; Expression = { [math]::Round($_.SizeRemaining / 1GB, 1) } }

DriveLetter Libre (Go)
----------- ----------
          C        3,8

PS C:&#92;&gt; Get-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate' | Select-Object WUServer
WUServer
--------
http://SRV-FIC01:8530

PS C:&#92;&gt; Get-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate&#92;AU' | Select-Object UseWUServer
UseWUServer
-----------
          1

PS C:&#92;&gt; DISM /Online /Cleanup-Image /ScanHealth
(...)
Le magasin de composants est réparable.

PS C:&#92;&gt; DISM /Online /Cleanup-Image /RestoreHealth
(...)
Erreur : 0x800f081f
Les fichiers sources sont introuvables.</pre>
<p>Le même poste n'arrive pas non plus à installer les outils RSAT demandés par un technicien.</p>
<ol>
  <li>Analysez chacune des sorties.</li>
  <li>Pourquoi <code>/RestoreHealth</code> échoue-t-il, et pourquoi l'installation des RSAT échoue-t-elle aussi ?</li>
  <li>Écrivez la procédure complète de réparation, dans le bon ordre, avec les commandes, en partant d'une ISO de Windows 11 25H2 que vous montez sur le poste (lecteur D:).</li>
  <li>Si <code>sfc /scannow</code> annonce à la fin que certains fichiers corrompus n'ont pas pu être réparés, où regardez-vous et que faites-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>3,8 Go libres</strong> sur C: : beaucoup trop peu pour installer une cumulative ; c'est une cause d'échec à traiter en premier.</li>
      <li><code>WUServer</code> = <code>http://SRV-FIC01:8530</code> (port HTTP par défaut de WSUS) et <code>UseWUServer</code> = 1 : le poste est <strong>dirigé vers le WSUS interne</strong>.</li>
      <li><code>/ScanHealth</code> : le <strong>magasin de composants</strong> (<code>C:&#92;Windows&#92;WinSxS</code>) est endommagé mais réparable.</li>
      <li><code>/RestoreHealth</code> échoue faute de <strong>source</strong> de composants sains.</li>
    </ul>
  </li>
  <li>Sans option <code>/Source</code>, DISM cherche les composants sains sur <strong>Windows Update</strong>, auquel ce poste n'a pas accès puisqu'il est dirigé vers WSUS. Les RSAT sont des <strong>fonctionnalités à la demande</strong> téléchargées elles aussi depuis Windows Update : même cause, même échec. La stratégie « Spécifier les paramètres d'installation de composants facultatifs et de réparation de composants » (Configuration ordinateur, Modèles d'administration, Système) permet d'autoriser ce téléchargement direct.</li>
  <li>Procédure :
<pre><code class="lang-cmd">rem 0. Libérer de l'espace : Assistant Stockage (Paramètres, Système, Stockage) et nettoyage des composants
DISM /Online /Cleanup-Image /StartComponentCleanup

rem 1. Identifier l'index de l'édition installée (Professionnel) dans l'image de l'ISO montée en D:
DISM /Get-WimInfo /WimFile:D:&#92;sources&#92;install.wim

rem 2. Réparer le magasin de composants à partir de cette source, sans interroger Windows Update
DISM /Online /Cleanup-Image /RestoreHealth /Source:wim:D:&#92;sources&#92;install.wim:6 /LimitAccess

rem 3. Réparer ensuite les fichiers système à partir du magasin assaini
sfc /scannow

rem 4. Relancer la mise à jour cumulative, puis vérifier l'historique
</code></pre>
  Points clés : l'ISO doit être de la <strong>même version</strong> (25H2) ; l'index (ici <code>6</code>, à titre d'exemple) doit être celui de l'<strong>édition installée</strong>, lu dans la sortie de <code>/Get-WimInfo</code> ; <code>/LimitAccess</code> empêche DISM d'interroger Windows Update. L'ordre est impératif : <strong>DISM d'abord, sfc ensuite</strong>, car sfc répare à partir du magasin de composants : si la référence est endommagée, sfc ne peut rien. En PowerShell, <code>Repair-WindowsImage -Online -RestoreHealth</code> est l'équivalent de l'étape 2 ; sfc n'a pas de cmdlet.</li>
  <li>Le détail est dans <code>C:&#92;Windows&#92;Logs&#92;CBS&#92;CBS.log</code>. On relance DISM avec une source fiable (ISO vérifiée, bon index), puis sfc. Si la corruption persiste, on remonte l'échelle de réparation vue en m02-c05 (réinstallation en conservant les fichiers et applications). Enfin, chercher la <strong>cause</strong> : erreurs de la source « disk » ou « Ntfs » dans le journal Système, arrêts brutaux (41) pendant une installation, et documenter le ticket.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : lancer <code>sfc /scannow</code> d'abord et conclure à l'échec ; utiliser une ISO d'une autre version ou le mauvais index ; supprimer des fichiers à la main dans <code>WinSxS</code> pour gagner de la place ; oublier l'espace disque, cause la plus simple.</p>`
    },
    {
      titre: "Corriger un plan de maintenance dangereux",
      niveau: 3,
      enonce: `
<p>Un technicien propose la procédure suivante pour le poste <code>PC-SIE-019</code>, équipé d'un <strong>SSD</strong>, dont le disque C: est plein à 92 % et dont le journal Système contient depuis une semaine des avertissements répétés des sources <code>disk</code> et <code>Ntfs</code> :</p>
<ol>
  <li>« Désactiver la protection du système pour récupérer de la place. »</li>
  <li>« Supprimer à la main le contenu de <code>C:&#92;Windows&#92;WinSxS</code>, qui fait 9 Go. »</li>
  <li>« Lancer <code>defrag C:</code> tous les soirs, car Windows ne défragmente pas les SSD. »</li>
  <li>« Lancer tout de suite <code>chkdsk C: /r</code> pour réparer les erreurs. »</li>
  <li>« Avant d'installer le nouveau pilote d'imprimante, créer deux points de restauration de suite avec <code>Checkpoint-Computer</code> dans PowerShell 7, par sécurité. »</li>
  <li>« Compter sur <code>C:&#92;Windows&#92;System32&#92;config&#92;RegBack</code> pour restaurer le registre en cas de problème. »</li>
</ol>
<p>Pour chaque point, expliquez l'erreur et proposez la bonne pratique avec les commandes adaptées. Proposez ensuite l'ordre d'intervention correct pour ce poste, puis un calendrier de maintenance préventive pour le parc.</p>`,
      correction: `
<ol>
  <li><strong>Non.</strong> Les points de restauration permettent d'annuler un pilote, un logiciel ou une mise à jour sans toucher aux documents ; Windows en crée avant les installations. On limite au besoin l'espace réservé (quelques pour cent du disque) dans <code>sysdm.cpl</code>, onglet Protection du système, mais on ne désactive pas la protection.</li>
  <li><strong>Jamais.</strong> Une grande partie de <code>WinSxS</code> est faite de liens vers des fichiers présents ailleurs : sa taille réelle est inférieure à celle affichée, et y supprimer des fichiers casse les mises à jour et la réparation. Méthode propre :
<pre><code class="lang-cmd">DISM /Online /Cleanup-Image /AnalyzeComponentStore
DISM /Online /Cleanup-Image /StartComponentCleanup</code></pre>
  complétée par l'<strong>Assistant Stockage</strong> (fichiers temporaires, Corbeille, Téléchargements, copies locales OneDrive) ou <code>cleanmgr</code> et son bouton « Nettoyer les fichiers système ».</li>
  <li><strong>Faux.</strong> Sur un SSD, l'outil Optimiser les lecteurs ne défragmente pas : il envoie la commande <strong>TRIM</strong> (retrim), planifiée chaque semaine par défaut. Il suffit de vérifier que TRIM est actif et que l'optimisation n'a pas été désactivée :
<pre><code class="lang-powershell">fsutil behavior query DisableDeleteNotify     # 0 = TRIM autorisé
Optimize-Volume -DriveLetter C -ReTrim -Verbose</code></pre></li>
  <li><strong>Pas tout de suite.</strong> Des erreurs <code>disk</code> répétées signalent un support peut-être défaillant : la priorité est de <strong>sauvegarder les données</strong> avant toute opération qui sollicite intensément le disque. Sur un SSD, <code>/r</code> (recherche des secteurs défectueux) est long et peu utile ; on lit plutôt les indicateurs SMART et l'outil du constructeur (m01-c04). Pour le système de fichiers : <code>chkdsk C: /scan</code> (analyse en ligne), puis <code>chkdsk C: /spotfix</code> ou <code>/f</code>, qui exigent le verrouillage du volume, donc un redémarrage pour C:. Équivalents : <code>Repair-Volume -DriveLetter C -Scan</code>, puis <code>-SpotFix</code>.</li>
  <li><strong>Deux erreurs.</strong> <code>Checkpoint-Computer</code> n'existe que dans <strong>Windows PowerShell 5.1</strong>, pas dans PowerShell 7 ; et il refuse par défaut d'en créer plus d'un par période de <strong>24 heures</strong> : le second appel n'affiche qu'un avertissement. Un seul point suffit :
<pre><code class="lang-powershell"># Windows PowerShell 5.1, console élevée
Checkpoint-Computer -Description 'Avant pilote imprimante' -RestorePointType DEVICE_DRIVER_INSTALL
Get-ComputerRestorePoint</code></pre>
  Pour un point manuel supplémentaire, l'interface de <code>sysdm.cpl</code> n'a pas cette limite.</li>
  <li><strong>Faux depuis Windows 10 version 1803</strong> : la copie automatique des ruches dans <code>RegBack</code> n'est plus effectuée par défaut, le dossier est vide ou ses fichiers sont vides. On compte sur les <strong>exports</strong> de clés (<code>reg export</code>), les <strong>points de restauration</strong> et les <strong>sauvegardes</strong>.</li>
</ol>
<p><strong>Ordre d'intervention pour PC-SIE-019</strong> : 1) sauvegarder les données de l'utilisateur ; 2) contrôler la santé du SSD (SMART, outil du constructeur) et remplacer le disque s'il est défaillant ; 3) <code>chkdsk C: /scan</code> puis réparation planifiée au redémarrage si nécessaire ; 4) libérer de l'espace (Assistant Stockage, <code>StartComponentCleanup</code>) pour repasser sous 85 % ; 5) point de restauration, puis installation du pilote ; 6) documenter.</p>
<table>
  <thead><tr><th>Fréquence</th><th>Action de maintenance préventive</th></tr></thead>
  <tbody>
    <tr><td>Chaque mois</td><td>Vérifier l'installation de la cumulative du Patch Tuesday sur tout le parc, traiter les postes en échec ; repérer les disques système occupés à plus de 85 %</td></tr>
    <tr><td>Chaque trimestre</td><td>Parcourir le Moniteur de fiabilité des postes signalés instables ; contrôler pilotes et micrologiciels du constructeur</td></tr>
    <tr><td>Chaque année</td><td>Planifier le passage à la nouvelle version de Windows 11 avant la fin de support</td></tr>
    <tr><td>Avant toute intervention lourde</td><td>Point de restauration et export des clés de registre concernées</td></tr>
  </tbody>
</table>
<p>La maintenance automatique quotidienne de Windows (optimisation des lecteurs, nettoyage des composants, analyses de Defender) constitue la base ; ces contrôles s'automatisent ensuite par script (m04-c04) et remontent dans la supervision (m14-c01).</p>
<p><strong>Erreurs fréquentes</strong> : confondre point de restauration et sauvegarde ; lancer une réparation lourde sur un disque mourant avant d'avoir sauvé les données ; appliquer à Windows 11 des conseils d'optimisation datant des premiers SSD.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Vous devez appliquer un réglage à tous les utilisateurs d'un poste, présents et futurs. Quelle clé racine visez-vous en priorité ?", choix: ["HKEY_CURRENT_USER", "HKEY_LOCAL_MACHINE", "HKEY_CURRENT_CONFIG", "HKEY_CLASSES_ROOT de l'utilisateur courant"], bonne: 1, explication: "HKLM contient la configuration de l'ordinateur, commune à tous les utilisateurs, et exige une console élevée. HKCU ne concerne que l'utilisateur connecté ; HKCC est un raccourci vers le profil matériel ; HKCR est une vue fusionnée des associations de fichiers." },
      { q: "Où se trouve la ruche qui contient la branche HKCU de l'utilisateur j.martin ?", choix: ["C:\\Windows\\System32\\config\\SOFTWARE", "C:\\Windows\\System32\\config\\DEFAULT", "C:\\Users\\j.martin\\NTUSER.DAT", "Elle n'existe qu'en mémoire"], bonne: 2, explication: "Chaque profil possède sa ruche NTUSER.DAT, chargée à l'ouverture de session. SOFTWARE stocke HKLM\\SOFTWARE, DEFAULT correspond à HKU\\.DEFAULT, et seule HKLM\\HARDWARE est construite en mémoire au démarrage." },
      { q: "Une option documentée en REG_DWORD a été créée en REG_SZ avec la bonne donnée. Que se passe-t-il ?", choix: ["Windows convertit automatiquement le type", "Windows affiche une erreur au démarrage", "Le poste ne démarre plus", "Windows ignore simplement la valeur, sans message d'erreur"], bonne: 3, explication: "Une valeur du mauvais type n'est pas prise en compte, et rien ne le signale : d'où le réflexe de vérifier le chemin, le nom et le type quand un réglage ne fonctionne pas. Windows ne convertit pas et ne bloque pas le démarrage pour cela." },
      { q: "Les réglages d'une ancienne application 32 bits sont introuvables sous HKLM\\SOFTWARE\\Editeur sur un Windows 64 bits. Où regardez-vous ?", choix: ["HKLM\\SOFTWARE\\WOW6432Node\\Editeur", "HKCU\\Software\\Classes", "HKLM\\HARDWARE", "HKLM\\SYSTEM\\CurrentControlSet\\Services"], bonne: 0, explication: "Sur un Windows 64 bits, les applications 32 bits écrivent leurs réglages machine sous WOW6432Node. Classes concerne les associations de fichiers, HARDWARE le matériel détecté et Services la configuration des services." },
      { q: "Un technicien corrige une valeur sous HKLM\\SOFTWARE\\Policies sur un poste du domaine ; elle revient le lendemain. Pourquoi ?", choix: ["Le registre a été restauré pendant la nuit depuis la copie automatique du dossier RegBack de la veille", "La valeur provient d'une stratégie de groupe, réappliquée régulièrement ; il faut corriger la GPO", "Un antivirus annule les modifications", "La ruche n'a pas été enregistrée"], bonne: 1, explication: "Les branches Policies contiennent les réglages imposés par les stratégies de groupe, réécrits à chaque application. RegBack n'est plus alimenté depuis Windows 10 1803, et une modification du registre est enregistrée immédiatement." },
      { q: "Dans un fichier .reg, que fait la ligne [-HKEY_CURRENT_USER\\Software\\TransportsDurand] ?", choix: ["Elle crée la clé TransportsDurand", "Elle masque la clé", "Elle supprime la clé et tout son contenu", "Elle exporte la clé"], bonne: 2, explication: "Un signe moins devant le chemin entre crochets supprime la clé entière ; une ligne \"Nom\"=- supprime une seule valeur. C'est pourquoi on lit toujours un fichier .reg avant de le fusionner." },
      { q: "Un tutoriel de réparation propose de recopier les ruches depuis C:\\Windows\\System32\\config\\RegBack sur un poste Windows 11. Qu'en pensez-vous ?", choix: ["C'est la méthode recommandée par Microsoft", "C'est possible seulement en mode sans échec", "Ce dossier contient une copie des ruches mise à jour chaque jour par une tâche planifiée : la méthode reste donc parfaitement fiable", "Depuis Windows 10 1803, cette copie n'est plus faite par défaut : le dossier est vide ou ses fichiers sont vides"], bonne: 3, explication: "Microsoft a cessé de copier les ruches dans RegBack par défaut pour réduire l'empreinte disque. Les tutoriels qui s'y fient sont inutilisables tels quels ; on compte sur les exports, les points de restauration et les sauvegardes." },
      { q: "Quand Microsoft publie-t-il ses correctifs de sécurité mensuels ?", choix: ["Le deuxième mardi de chaque mois (Patch Tuesday)", "Le premier lundi de chaque mois", "Le dernier vendredi de chaque mois", "Chaque jour, au fil de l'eau"], bonne: 0, explication: "Le Patch Tuesday est le deuxième mardi du mois. Les mises à jour d'évaluation non liées à la sécurité arrivent en général la quatrième semaine, et seules les mises à jour hors bande sortent hors calendrier." },
      { q: "Un poste éteint pendant trois mois est rallumé. Combien de mises à jour cumulatives de qualité doit-il installer ?", choix: ["Trois, une par mois manqué, à installer dans l'ordre chronologique de leur publication", "Aucune : il faut réinstaller Windows", "Une seule : la plus récente, qui contient tous les correctifs précédents", "Cela dépend du nombre de redémarrages"], bonne: 2, explication: "Les mises à jour de qualité sont cumulatives : la dernière contient tous les correctifs publiés depuis la sortie de la version et remplace les précédentes. Un retard n'impose donc pas d'installations successives." },
      { q: "Avec les stratégies Windows Update (ex-Windows Update for Business), quels sont les reports maximaux possibles ?", choix: ["7 jours pour tout", "30 jours pour les mises à jour de qualité, 365 jours pour les mises à jour de fonctionnalités", "365 jours pour les mises à jour de qualité, 30 jours seulement pour les mises à jour de fonctionnalités", "Aucun report n'est possible sans WSUS"], bonne: 1, explication: "Les stratégies du client Windows Update permettent de reporter jusqu'à 30 jours les mises à jour de qualité et jusqu'à 365 jours les mises à jour de fonctionnalités, de fixer une version cible et des échéances, sans serveur interne." },
      { q: "Quelle affirmation sur WSUS est exacte fin 2026 ?", choix: ["WSUS a été supprimé de Windows Server 2025", "WSUS ne distribue plus aucune mise à jour", "WSUS est la solution mise en avant par Microsoft pour les nouveaux projets de gestion des mises à jour", "WSUS est déprécié depuis 2024 mais reste inclus et supporté dans Windows Server 2025"], bonne: 3, explication: "Déprécié ne veut pas dire supprimé : WSUS ne reçoit plus de nouvelles fonctionnalités mais reste présent dans Windows Server 2025 et continue de distribuer les mises à jour. Microsoft oriente les nouveaux projets vers Intune, Autopatch ou les stratégies Windows Update." },
      { q: "Des fichiers système sont endommagés sur un poste. Dans quel ordre utilisez-vous les outils de réparation ?", choix: ["DISM /Online /Cleanup-Image /RestoreHealth, puis sfc /scannow", "sfc /scannow d'abord, puis chkdsk /r, puis DISM /Online /Cleanup-Image /RestoreHealth en dernier", "chkdsk /f, puis sfc /scannow uniquement", "sfc /scannow seul suffit toujours"], bonne: 0, explication: "sfc répare les fichiers système à partir du magasin de composants ; si ce magasin est lui-même endommagé, sfc ne peut rien. On répare donc d'abord la référence avec DISM, puis on lance sfc. chkdsk ne s'emploie qu'en cas de symptôme du système de fichiers." },
      { q: "Sur un SSD, que fait l'outil Optimiser les lecteurs de Windows 11 ?", choix: ["Une défragmentation complète chaque nuit, comme sur un disque dur mécanique", "Rien : il faut le désactiver", "Une opération TRIM (retrim), planifiée chaque semaine par défaut", "Un test des secteurs défectueux"], bonne: 2, explication: "Windows reconnaît le type de support : sur un SSD, il envoie TRIM pour signaler les blocs libérés, ce qui préserve les performances en écriture. La défragmentation concerne les disques mécaniques, et le conseil de désactiver l'optimisation date des premiers SSD." },
      { q: "chkdsk C: /f répond que le volume est en cours d'utilisation. Pourquoi ?", choix: ["Le disque est défaillant", "La réparation exige le verrouillage du volume ; pour le volume système, elle se planifie au prochain redémarrage", "Il faut d'abord lancer sfc", "L'option /f n'existe plus"], bonne: 1, explication: "/f et /r doivent verrouiller le volume ; C: étant utilisé par Windows, chkdsk propose de planifier la vérification au redémarrage. chkdsk /scan, lui, analyse en ligne sans verrouillage." },
      { q: "Dans Windows PowerShell 5.1, un technicien exécute deux fois Checkpoint-Computer dans la même journée. Que se passe-t-il au second appel ?", choix: ["Un second point de restauration est créé et s'ajoute au premier dans la liste de Get-ComputerRestorePoint", "Le premier point est remplacé", "La protection du système est désactivée", "Rien n'est créé : un avertissement signale qu'un point existe déjà dans les dernières 24 heures"], bonne: 3, explication: "Par défaut, Checkpoint-Computer refuse de créer plus d'un point de restauration par période de 24 heures et se contente d'un avertissement. L'interface de sysdm.cpl n'a pas cette limite, et la cmdlet n'existe pas dans PowerShell 7." }
    ]
  },
  tp: {
    titre: "Registre, mises à jour et maintenance d'un poste Windows 11",
    duree: "2 h 30",
    objectif: "Protéger le poste par un instantané et un point de restauration, lire, exporter, modifier et restaurer le registre, charger la ruche d'un utilisateur absent, observer l'état et le pilotage des mises à jour, vérifier et réparer l'image de Windows, puis appliquer les gestes de maintenance préventive.",
    materiel: [
      "La VM Windows 11 Entreprise d'évaluation PC-SIE-012 (4 Go de RAM), avec les comptes du TP m02-c02",
      "Un accès Internet par le réseau NAT de l'hyperviseur",
      "L'ISO d'évaluation de Windows 11 Entreprise utilisée pour l'installation, à monter dans la VM à l'étape 8",
      "Le compte local admin.local membre des Administrateurs"
    ],
    etapes: [
      { titre: "Point de contrôle : instantané et point de restauration", html: `
<p>Les étapes qui suivent modifient le registre : prenez d'abord l'instantané <code>05-avant-tp-c04</code> dans l'hyperviseur. Dans la VM, ouvrez <strong>Windows PowerShell 5.1</strong> en administrateur :</p>
<pre><code class="lang-powershell">Enable-ComputerRestore -Drive 'C:&#92;'
Checkpoint-Computer -Description 'Avant TP registre' -RestorePointType MODIFY_SETTINGS
Get-ComputerRestorePoint
Checkpoint-Computer -Description 'Deuxieme essai' -RestorePointType MODIFY_SETTINGS
Get-ComputerRestorePoint</code></pre>
<p>Le second appel n'affiche qu'un avertissement : un seul point existe, à cause de la limite de 24 heures. Ouvrez <code>sysdm.cpl</code>, onglet <strong>Protection du système</strong> : la protection est activée pour C:, et le bouton Créer permet un point manuel sans cette limite.</p>` },
      { titre: "Explorer le registre", html: `
<p>Ouvrez <code>regedit</code>, collez dans la barre d'adresse <code>HKEY_LOCAL_MACHINE&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion</code> et ajoutez la clé aux <strong>Favoris</strong>. Repérez les valeurs <code>DisplayVersion</code> et <code>CurrentBuild</code> et leur type. Parcourez <code>HKLM&#92;SYSTEM&#92;CurrentControlSet&#92;Services&#92;Spooler</code> et <code>HKLM&#92;SOFTWARE&#92;WOW6432Node</code>. En ligne de commande :</p>
<pre><code class="lang-powershell">reg query 'HKLM&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion' /v DisplayVersion
Get-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows NT&#92;CurrentVersion' |
    Select-Object DisplayVersion, CurrentBuild
Get-ChildItem -Path 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Uninstall' |
    ForEach-Object { $_.GetValue('DisplayName') } | Where-Object { $_ } | Sort-Object
Get-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run'
Get-ItemProperty -Path 'HKCU:&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Run'</code></pre>
<p>Relevez la liste des programmes installés et ce qui se lance à l'ouverture de session pour tous les utilisateurs et pour vous seul.</p>` },
      { titre: "Exporter, modifier, se tromper de type, restaurer", html: `
<p>Dans une console <strong>non élevée</strong> :</p>
<pre><code class="lang-powershell">$cle = 'HKCU:&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced'
reg.exe export 'HKCU&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced' "$env:TEMP&#92;advanced-avant.reg" /y
Get-ItemProperty -Path $cle -Name HideFileExt
Set-ItemProperty -Path $cle -Name HideFileExt -Value 0 -Type DWord
Stop-Process -Name explorer -Force      # l'Explorateur redémarre seul et relit ses réglages</code></pre>
<p>Les extensions s'affichent. Créez ensuite une clé d'entreprise, une valeur volontairement du mauvais type, et contrôlez les types :</p>
<pre><code class="lang-powershell">New-Item -Path 'HKCU:&#92;Software&#92;TransportsDurand' -Force | Out-Null
New-ItemProperty -Path 'HKCU:&#92;Software&#92;TransportsDurand' -Name 'PosteStandard' -Value '2026.11' -PropertyType String -Force
New-ItemProperty -Path 'HKCU:&#92;Software&#92;TransportsDurand' -Name 'Niveau' -Value '1' -PropertyType String -Force
(Get-Item -Path 'HKCU:&#92;Software&#92;TransportsDurand').GetValueKind('Niveau')
reg query 'HKCU&#92;Software&#92;TransportsDurand'</code></pre>
<p><code>Niveau</code> est une chaîne (<code>String</code>, <code>REG_SZ</code>) : si un logiciel l'attendait en DWORD, il l'ignorerait. Restaurez enfin le réglage d'origine de l'Explorateur avec <code>reg import "$env:TEMP&#92;advanced-avant.reg"</code>, puis relancez l'Explorateur.</p>` },
      { titre: "Lire et fusionner un fichier .reg", html: `
<pre><code class="lang-powershell">reg.exe export 'HKCU&#92;Software&#92;TransportsDurand' "$env:TEMP&#92;durand.reg" /y
notepad.exe "$env:TEMP&#92;durand.reg"</code></pre>
<p>Dans le Bloc-notes, observez le format (en-tête, clé entre crochets, valeurs). Ajoutez à la fin les lignes suivantes, enregistrez sans changer l'encodage, puis fermez :</p>
<pre class="terminal">[HKEY_CURRENT_USER&#92;Software&#92;TransportsDurand]
"Niveau"=-
"Version"=dword:00000002</pre>
<p>Importez le fichier (<code>reg import "$env:TEMP&#92;durand.reg"</code>) et contrôlez avec <code>reg query 'HKCU&#92;Software&#92;TransportsDurand'</code> : <code>Niveau</code> a disparu, <code>Version</code> existe en <code>REG_DWORD</code>. Notez qu'un double-clic sur ce fichier aurait produit le même effet après une simple confirmation.</p>` },
      { titre: "Modifier le profil d'un utilisateur absent", html: `
<p>Le compte <code>j.martin</code> doit posséder un profil : s'il ne s'est jamais connecté sur la VM, ouvrez une session avec lui une fois, puis <strong>déconnectez-le</strong>. Revenez sur <code>admin.local</code>, invite de commandes <strong>élevée</strong> :</p>
<pre><code class="lang-cmd">reg load HKU&#92;Profil_jmartin C:&#92;Users&#92;j.martin&#92;NTUSER.DAT
reg query "HKU&#92;Profil_jmartin&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced" /v HideFileExt
reg add "HKU&#92;Profil_jmartin&#92;Software&#92;Microsoft&#92;Windows&#92;CurrentVersion&#92;Explorer&#92;Advanced" /v HideFileExt /t REG_DWORD /d 0 /f
reg unload HKU&#92;Profil_jmartin</code></pre>
<p>Si <code>reg load</code> échoue, c'est que la ruche est en cours d'utilisation : <code>j.martin</code> n'est pas déconnecté. Si <code>reg unload</code> échoue, fermez regedit ou toute console positionnée dans cette clé, puis recommencez : <strong>ne laissez jamais une ruche chargée</strong>. Ouvrez une session avec <code>j.martin</code> : les extensions s'affichent pour lui.</p>` },
      { titre: "Observer l'état des mises à jour", html: `
<p>Ouvrez Paramètres, <strong>Windows Update</strong> : relevez l'état, les heures d'activité, l'option de suspension et l'<strong>historique des mises à jour</strong>. Puis, en PowerShell :</p>
<pre><code class="lang-powershell">Get-HotFix | Sort-Object -Property InstalledOn -Descending | Select-Object -First 5 HotFixID, Description, InstalledOn
Get-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate' -ErrorAction SilentlyContinue
Get-WinEvent -LogName 'Microsoft-Windows-WindowsUpdateClient/Operational' -MaxEvents 10 |
    Select-Object TimeCreated, Id, LevelDisplayName, Message
Get-WindowsUpdateLog</code></pre>
<p>La deuxième commande ne renvoie rien : aucune stratégie n'est appliquée à ce poste. <code>Get-WindowsUpdateLog</code> reconstitue le fichier <code>WindowsUpdate.log</code> sur le Bureau à partir des traces ETW : ouvrez-le et repérez la dernière recherche de mises à jour.</p>` },
      { titre: "Simuler un anneau de mises à jour par stratégie locale", html: `
<p>Ouvrez <code>gpedit.msc</code>, Configuration ordinateur, Modèles d'administration, Composants Windows, Windows Update, puis la section consacrée aux mises à jour proposées par Windows Update. Activez le paramètre qui fixe le moment de réception des <strong>mises à jour de qualité</strong> et réglez un report de <strong>7 jours</strong> (anneau 3 de Transports Durand). Appliquez, puis :</p>
<pre><code class="lang-powershell">gpupdate /force
Get-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;Policies&#92;Microsoft&#92;Windows&#92;WindowsUpdate'</code></pre>
<p>Des valeurs sont apparues sous la branche <code>Policies</code> (par exemple <code>DeferQualityUpdates</code> et <code>DeferQualityUpdatesPeriodInDays</code>), et la page Windows Update affiche « Certains paramètres sont gérés par votre organisation ». Essayez de modifier une de ces valeurs dans regedit, relancez <code>gpupdate /force</code> : la stratégie la réécrit. Repassez enfin le paramètre à <strong>Non configuré</strong>, relancez <code>gpupdate /force</code> et vérifiez que les valeurs ont disparu.</p>` },
      { titre: "Vérifier et réparer l'image de Windows", html: `
<p>Montez l'ISO de Windows 11 dans le lecteur optique virtuel de la VM (elle apparaît par exemple en D:). Invite de commandes <strong>élevée</strong> :</p>
<pre><code class="lang-cmd">DISM /Online /Cleanup-Image /CheckHealth
DISM /Online /Cleanup-Image /ScanHealth
DISM /Get-WimInfo /WimFile:D:&#92;sources&#92;install.wim
DISM /Online /Cleanup-Image /RestoreHealth
sfc /scannow
DISM /Online /Cleanup-Image /AnalyzeComponentStore</code></pre>
<p>Notez le résultat de chaque commande et l'index de l'édition Entreprise dans <code>install.wim</code> (si l'ISO contient un <code>install.esd</code> au lieu d'un <code>install.wim</code>, remplacez le nom du fichier). Sur une VM saine, sfc annonce qu'il n'a trouvé aucune violation d'intégrité. Écrivez dans votre compte rendu la commande <code>/RestoreHealth</code> que vous utiliseriez avec cette ISO comme source et l'option <code>/LimitAccess</code>, et localisez le fichier <code>C:&#92;Windows&#92;Logs&#92;CBS&#92;CBS.log</code>.</p>` },
      { titre: "Maintenance préventive du stockage", html: `
<p>Paramètres, Système, <strong>Stockage</strong> : activez l'<strong>Assistant Stockage</strong>, réglez la suppression des fichiers de la Corbeille après 30 jours, puis consultez la répartition de l'espace et les recommandations de nettoyage. Ouvrez <code>dfrgui</code> : relevez le type de support détecté et la planification.</p>
<pre><code class="lang-powershell">fsutil behavior query DisableDeleteNotify
Get-PhysicalDisk | Select-Object FriendlyName, MediaType
chkdsk C: /scan</code></pre>
<p>Si le disque virtuel est vu comme un disque dur, l'optimisation fait une défragmentation ; dans VirtualBox, la case <strong>Disque SSD</strong> du disque, dans les paramètres de stockage de la VM éteinte, le fait reconnaître comme SSD : <code>Optimize-Volume -DriveLetter C -ReTrim -Verbose</code> effectue alors un retrim. Lancez enfin <code>chkdsk C: /f</code> : notez la proposition de planifier la vérification au prochain redémarrage, et répondez non.</p>` },
      { titre: "Revenir en arrière avec le point de restauration", html: `
<p>Créez une clé de test machine qui n'existait pas lors du point de restauration :</p>
<pre><code class="lang-powershell">New-Item -Path 'HKLM:&#92;SOFTWARE&#92;TransportsDurand' -Force | Out-Null
New-ItemProperty -Path 'HKLM:&#92;SOFTWARE&#92;TransportsDurand' -Name 'TestRestauration' -Value 1 -PropertyType DWord -Force</code></pre>
<p>Lancez <code>rstrui</code>, choisissez le point « Avant TP registre » et confirmez : le poste redémarre et restaure. Après la restauration, vérifiez avec <code>Test-Path 'HKLM:&#92;SOFTWARE&#92;TransportsDurand'</code> que la clé a disparu, et que vos documents n'ont pas été touchés. Supprimez enfin la clé de test HKCU (<code>Remove-Item -Path 'HKCU:&#92;Software&#92;TransportsDurand' -Recurse</code>) si elle existe encore.</p>` }
    ],
    verification: [
      "Un seul point de restauration « Avant TP registre » existe malgré deux appels à Checkpoint-Computer",
      "La version et la build du poste sont relevées par reg query et Get-ItemProperty",
      "La valeur Niveau est identifiée comme String (REG_SZ) par GetValueKind, puis supprimée par le fichier .reg fusionné, et Version existe en REG_DWORD",
      "Les extensions s'affichent pour j.martin après chargement, modification et déchargement de sa ruche",
      "Les valeurs de report apparaissent sous Software\\Policies après gpupdate, sont réécrites après une modification manuelle et disparaissent quand la stratégie est non configurée",
      "Les résultats de CheckHealth, ScanHealth, RestoreHealth et sfc /scannow sont notés, ainsi que l'index de l'édition dans install.wim",
      "Le type de support, l'état de TRIM et le résultat de chkdsk /scan sont relevés",
      "Après rstrui, la clé HKLM\\SOFTWARE\\TransportsDurand n'existe plus"
    ],
    pourAllerPlusLoin: `
<p>Installez sur une VM Windows Server 2025 d'évaluation le rôle WSUS sans le configurer complètement, et observez dans le registre d'un poste de test l'effet d'une stratégie qui le dirige vers ce serveur (valeurs <code>WUServer</code> et <code>UseWUServer</code>). Tentez ensuite d'installer une fonctionnalité à la demande sur ce poste, constatez l'échec, puis activez la stratégie « Spécifier les paramètres d'installation de composants facultatifs et de réparation de composants » pour autoriser le téléchargement depuis Windows Update. Enfin, comparez sur la page officielle d'état des versions de Windows les dates de fin de support de la version installée en édition Professionnel et Entreprise.</p>`
  }
});
