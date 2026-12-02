COURSE.registerChapter({
  id: "m10-c07",
  objectifs: [
    "Décrire les cinq rôles FSMO, leur portée et l'effet de l'indisponibilité de chacun",
    "Identifier les détenteurs des rôles, les transférer et, en dernier recours, les saisir",
    "Contrôler la réplication de l'annuaire et de SYSVOL avec repadmin, dcdiag et les cmdlets ActiveDirectory",
    "Expliquer la durée de vie des objets supprimés, les objets persistants et la restauration de numéros USN, et les prévenir",
    "Restaurer un objet supprimé grâce à la corbeille Active Directory et retirer proprement un contrôleur de domaine",
    "Mener un diagnostic méthodique d'un incident d'annuaire et appliquer une routine de maintenance"
  ],
  prerequis: [
    "Chapitre m10-c02 : réplication multi-maîtres, USN, sites, partitions, Kerberos et tolérance horaire",
    "Chapitre m10-c03 : SRV-DC01 et SRV-DC02, sites LYON-SIEGE et GRENOBLE-AGENCE",
    "Chapitre m10-c05 : structure d'une GPO (GPC et GPT)",
    "Chapitre m09-c06 : hiérarchie horaire du domaine et commande w32tm"
  ],
  cours: `
<h2>Introduction : un annuaire se surveille</h2>
<p>Un annuaire Active Directory bien installé peut fonctionner des années sans intervention visible. C'est précisément le danger : la réplication peut être en échec depuis des semaines sans que personne ne s'en aperçoive, jusqu'au jour où un contrôleur tombe et où l'on découvre que l'autre n'a pas reçu les comptes créés depuis un mois. Ce chapitre vous donne les connaissances et les outils pour maintenir l'annuaire de Transports Durand en bonne santé : les rôles particuliers que tiennent certains contrôleurs, la vérification de la réplication, les pièges qui corrompent un annuaire, la restauration d'objets supprimés et une méthode de diagnostic. La sauvegarde de l'état du système des contrôleurs relève du module m12 ; la méthodologie générale de dépannage, du module m15.</p>

<h2>1. Les rôles FSMO</h2>
<h3>Pourquoi des maîtres d'opérations</h3>
<p>La réplication multi-maîtres (m10-c02) accepte des modifications sur tous les contrôleurs et résout les conflits après coup. Certaines opérations ne supportent pas ce modèle : deux contrôleurs qui modifieraient le schéma en même temps, ou qui distribueraient le même identifiant relatif à deux comptes différents, corrompraient l'annuaire. Ces opérations sont confiées à un seul contrôleur à la fois, qui détient un <strong>rôle de maître d'opérations</strong> (FSMO, <em>Flexible Single Master Operations</em>, souvent prononcé « fizmo »). Il en existe cinq : deux par forêt, trois par domaine.</p>
<table>
  <thead><tr><th>Rôle</th><th>Portée</th><th>Fonction</th><th>Si le détenteur est indisponible</th></tr></thead>
  <tbody>
    <tr><td><strong>Maître de schéma</strong></td><td>forêt</td><td>seul DC autorisé à modifier le schéma</td><td>aucune extension de schéma possible ; invisible au quotidien</td></tr>
    <tr><td><strong>Maître d'attribution de noms de domaine</strong></td><td>forêt</td><td>ajout et suppression de domaines dans la forêt</td><td>impossible de créer ou supprimer un domaine ; invisible au quotidien</td></tr>
    <tr><td><strong>Maître RID</strong></td><td>domaine</td><td>distribue aux DC des réserves de 500 identifiants relatifs (RID) pour créer des SID</td><td>chaque DC continue tant que sa réserve n'est pas épuisée, puis ne peut plus créer de compte ni de groupe</td></tr>
    <tr><td><strong>Émulateur PDC</strong></td><td>domaine</td><td>référence horaire du domaine, arbitre des mots de passe récents, verrouillages, édition par défaut des GPO</td><td>effets visibles rapidement : dérive de l'heure, échecs d'authentification juste après un changement de mot de passe</td></tr>
    <tr><td><strong>Maître d'infrastructure</strong></td><td>domaine</td><td>met à jour les références vers des objets d'autres domaines</td><td>sans effet dans une forêt à domaine unique</td></tr>
  </tbody>
</table>
<p>Retenez que l'<strong>émulateur PDC</strong> est le rôle le plus sollicité au quotidien : c'est le seul dont l'absence se remarque en quelques heures. C'est aussi lui que l'on configure vers une source NTP externe (m09-c06) et lui qui reçoit en priorité les changements de mot de passe et les verrouillages, ce qui en fait le bon endroit pour chercher l'origine d'un verrouillage de compte (section 5).</p>
<h3>Où sont les rôles ?</h3>
<p>Le premier contrôleur d'une forêt détient les cinq rôles (m10-c03). Dans un domaine unique de deux contrôleurs, il est raisonnable de les laisser ensemble sur <code>SRV-DC01</code>, ce qui simplifie la documentation. Pour le vérifier :</p>
<pre><code class="lang-cmd">netdom query fsmo</code></pre>
<pre class="terminal">Schema master               SRV-DC01.ad.durand-transports.example
Domain naming master        SRV-DC01.ad.durand-transports.example
PDC                         SRV-DC01.ad.durand-transports.example
RID pool manager            SRV-DC01.ad.durand-transports.example
Infrastructure master       SRV-DC01.ad.durand-transports.example
The command completed successfully.</pre>
<p>(Sortie : exemple représentatif ; les libellés sont traduits sur un système en français.) L'équivalent PowerShell lit les propriétés des objets domaine et forêt :</p>
<pre><code class="lang-powershell">Get-ADDomain | Format-List PDCEmulator, RIDMaster, InfrastructureMaster
Get-ADForest | Format-List SchemaMaster, DomainNamingMaster</code></pre>
<figure class="schema">
  <svg viewBox="0 0 640 250" role="img" aria-label="Répartition des rôles FSMO dans la forêt de Transports Durand et transfert prévu vers SRV-DC02">
    <rect class="s-box" x="10" y="10" width="620" height="230" rx="12"/>
    <text class="s-title" x="320" y="34" text-anchor="middle">Forêt et domaine ad.durand-transports.example</text>
    <rect class="s-accent" x="30" y="55" width="260" height="165" rx="10"/>
    <text class="s-title" x="160" y="80" text-anchor="middle">SRV-DC01 (10.10.10.10)</text>
    <text class="s-small" x="160" y="104" text-anchor="middle">forêt : maître de schéma</text>
    <text class="s-small" x="160" y="122" text-anchor="middle">forêt : attribution de noms</text>
    <text class="s-small" x="160" y="146" text-anchor="middle">domaine : émulateur PDC (NTP externe)</text>
    <text class="s-small" x="160" y="164" text-anchor="middle">domaine : maître RID</text>
    <text class="s-small" x="160" y="182" text-anchor="middle">domaine : maître d'infrastructure</text>
    <text class="s-small" x="160" y="204" text-anchor="middle">DNS, catalogue global</text>
    <rect class="s-ok" x="350" y="55" width="260" height="165" rx="10"/>
    <text class="s-title" x="480" y="80" text-anchor="middle">SRV-DC02 (10.10.10.11)</text>
    <text class="s-small" x="480" y="110" text-anchor="middle">aucun rôle FSMO</text>
    <text class="s-small" x="480" y="134" text-anchor="middle">DNS, catalogue global</text>
    <text class="s-small" x="480" y="164" text-anchor="middle">reçoit les rôles par transfert</text>
    <text class="s-small" x="480" y="182" text-anchor="middle">avant une maintenance de SRV-DC01</text>
    <path class="s-line-accent" d="M290 137 H350"/>
    <text class="s-small" x="320" y="128" text-anchor="middle">transfert</text>
  </svg>
  <figcaption>Dans une PME à domaine unique, les cinq rôles restent sur le même contrôleur. Avant une intervention longue sur SRV-DC01 (réinstallation, remplacement matériel), on les transfère proprement vers SRV-DC02.</figcaption>
</figure>
<h3>Transférer ou saisir</h3>
<p>Le <strong>transfert</strong> est l'opération normale : les deux contrôleurs sont en ligne, l'ancien détenteur cède le rôle au nouveau après s'être assuré qu'il est à jour. On transfère avant une maintenance prévue ou avant de retirer un contrôleur.</p>
<pre><code class="lang-powershell"># Transfert des trois rôles de domaine vers SRV-DC02
Move-ADDirectoryServerOperationMasterRole -Identity 'SRV-DC02' &#96;
    -OperationMasterRole PDCEmulator, RIDMaster, InfrastructureMaster

# Saisie, si SRV-DC01 est définitivement perdu (dernier recours)
Move-ADDirectoryServerOperationMasterRole -Identity 'SRV-DC02' &#96;
    -OperationMasterRole SchemaMaster, DomainNamingMaster, PDCEmulator, RIDMaster, InfrastructureMaster -Force</code></pre>
<p>La <strong>saisie</strong> (paramètre <code>-Force</code>) s'emploie uniquement quand le détenteur est définitivement hors service : le rôle est pris sans son accord. Le contrôleur dont on a saisi les rôles <strong>ne doit jamais être remis en ligne</strong> sur le réseau de production : il croirait encore détenir les rôles, et deux maîtres RID distribueraient des identifiants en double. On le réinstalle complètement après avoir nettoyé ses traces (section 6). Une panne de quelques heures ne justifie pas une saisie : seul l'émulateur PDC manque vraiment au quotidien, et l'on attend généralement la réparation.</p>
<div class="callout warn"><strong>Déplacer l'émulateur PDC, c'est déplacer l'heure</strong><p>La source NTP externe est configurée sur le détenteur de l'émulateur PDC (m09-c06). Après un transfert vers <code>SRV-DC02</code>, configurez la source externe sur <code>SRV-DC02</code> avec la même commande <code>w32tm /config /manualpeerlist:… /syncfromflags:manual /reliable:yes /update</code>, et remettez <code>SRV-DC01</code> dans la hiérarchie du domaine avec <code>w32tm /config /syncfromflags:domhier /reliable:no /update</code>. Sinon, deux contrôleurs se déclarent sources fiables, ou aucun.</p></div>

<h2>2. Surveiller la réplication</h2>
<h3>repadmin</h3>
<p>L'outil <code>repadmin</code>, installé avec le rôle AD DS et les outils RSAT, est le stéthoscope de la réplication. Quatre commandes couvrent l'essentiel :</p>
<pre><code class="lang-cmd">repadmin /replsummary
repadmin /showrepl SRV-DC02
repadmin /queue
repadmin /syncall /AdeP</code></pre>
<ul>
  <li><code>/replsummary</code> : un tableau de synthèse, par contrôleur source et destination, du plus grand delta depuis la dernière réplication réussie et du nombre d'échecs. C'est la commande du contrôle quotidien.</li>
  <li><code>/showrepl</code> : pour un contrôleur donné, le détail par partition et par partenaire, avec l'heure de la dernière tentative, de la dernière réussite et le code d'erreur éventuel.</li>
  <li><code>/queue</code> : les demandes de réplication en attente sur le contrôleur ; une file qui ne se vide pas signale un engorgement.</li>
  <li><code>/syncall /AdeP</code> : force immédiatement la réplication de toutes les partitions (<code>A</code>), à l'échelle de l'entreprise, à travers les sites (<code>e</code>), en mode push (<code>P</code>) et en désignant les serveurs par leur nom distinctif (<code>d</code>). On l'utilise après une correction, pour ne pas attendre le cycle normal.</li>
</ul>
<pre class="terminal">Replication Summary Start Time: 2026-11-22 08:30:12

Beginning data collection for replication summary, this may take awhile:
  ......


Source DSA          largest delta    fails/total %%   error
 SRV-DC01                 08m:41s    0 /   5    0
 SRV-DC02                 07m:56s    0 /   5    0


Destination DSA     largest delta    fails/total %%   error
 SRV-DC01                 07m:56s    0 /   5    0
 SRV-DC02                 08m:41s    0 /   5    0</pre>
<p>(Sortie : exemple représentatif.) Les cinq liens correspondent aux cinq partitions répliquées entre les deux contrôleurs : schéma, configuration, domaine, <code>DomainDnsZones</code> et <code>ForestDnsZones</code>. Un <em>largest delta</em> de quelques minutes est normal entre deux contrôleurs d'un même site peu sollicité ; un delta de plusieurs heures, ou toute valeur non nulle dans la colonne des échecs, exige une investigation. L'erreur affichée est un code numérique accompagné de son texte : 1722 (serveur RPC indisponible : réseau, pare-feu, contrôleur arrêté), 8524 (échec de la recherche DNS du partenaire), 1256 (système distant indisponible), 8453 (accès refusé à la réplication).</p>
<h3>Les cmdlets ActiveDirectory</h3>
<pre><code class="lang-powershell">Get-ADReplicationPartnerMetadata -Target 'SRV-DC01', 'SRV-DC02' |
    Format-Table Server, Partner, LastReplicationSuccess, LastReplicationResult

Get-ADReplicationFailure -Target 'ad.durand-transports.example' -Scope Domain</code></pre>
<p>Ces cmdlets renvoient des objets, faciles à filtrer et à intégrer dans un script de supervision qui alerte quand <code>LastReplicationResult</code> est différent de 0.</p>
<h3>La réplication de SYSVOL</h3>
<p>Le dossier SYSVOL, qui contient la partie GPT des GPO et les scripts (m10-c05), est répliqué par DFSR, indépendamment de l'annuaire. Une GPO peut donc être cohérente dans l'annuaire et incohérente dans SYSVOL. Trois vérifications :</p>
<ul>
  <li>la migration historique vers DFSR est achevée : <code>dfsrmig /getmigrationstate</code> doit indiquer l'état <em>Eliminated</em> (toujours le cas d'une forêt créée sous Windows Server 2025, qui ne connaît plus l'ancien service FRS) ;</li>
  <li>le journal <em>Réplication DFS</em> de chaque contrôleur ne contient pas d'erreur ; l'événement 2213 signale un arrêt de la réplication après un arrêt brutal du serveur, avec dans son texte la commande qui permet de la relancer ;</li>
  <li>un test simple : créez un fichier texte dans <code>&#92;&#92;SRV-DC01&#92;NETLOGON</code> et vérifiez qu'il apparaît dans <code>&#92;&#92;SRV-DC02&#92;NETLOGON</code> dans la minute.</li>
</ul>

<h2>3. Les pièges qui corrompent un annuaire</h2>
<h3>La durée de vie des objets supprimés</h3>
<p>Quand un objet est supprimé, il n'est pas effacé immédiatement : il devient un objet <strong>supprimé</strong> (une « pierre tombale », <em>tombstone</em>), réduit à quelques attributs, qui se réplique vers tous les contrôleurs pour leur apprendre la suppression. Il est purgé définitivement à l'expiration de la <strong>durée de vie des objets supprimés</strong> (<em>tombstone lifetime</em>), de <strong>180 jours</strong> pour une forêt récente.</p>
<p>Conséquence : un contrôleur resté éteint ou déconnecté plus de 180 jours ne doit plus jamais répliquer. Il ignore des suppressions dont les traces ont disparu partout ailleurs, et il réintroduirait les objets correspondants, appelés <strong>objets persistants</strong> (<em>lingering objects</em>). Windows bloque d'ailleurs la réplication avec un tel contrôleur et journalise l'événement 2042 dans le journal <em>Directory Service</em>. La solution est de le rétrograder de force et de le réinstaller, pas de forcer la réplication.</p>
<h3>La restauration de numéros USN</h3>
<p>Chaque contrôleur numérote ses modifications par un USN croissant, et ses partenaires mémorisent le dernier USN reçu (m10-c02). Si l'on restaure un contrôleur à partir d'une copie ancienne de son disque ou d'un instantané de machine virtuelle, il revient à un USN plus bas, puis réutilise des numéros déjà vus par ses partenaires : ceux-ci ignorent ses nouvelles modifications, et l'annuaire diverge silencieusement. C'est la <strong>restauration de numéros USN</strong> (<em>USN rollback</em>). Quand Windows la détecte, il met le contrôleur en quarantaine (service Netlogon suspendu, réplication désactivée) et journalise l'événement 2095.</p>
<p>Les hyperviseurs récents (Hyper-V, VMware, Proxmox avec une configuration adaptée) exposent un identifiant de génération de machine virtuelle (<em>VM-GenerationID</em>) que Windows Server surveille : quand il change après la restauration d'un instantané, le contrôleur réinitialise son identité de réplication et se resynchronise proprement. C'est une protection, pas une autorisation : la seule méthode de restauration supportée d'un contrôleur reste la sauvegarde de l'état du système (m12), et la virtualisation est étudiée en m11.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de logistique, une mise à jour cumulative fait échouer le démarrage d'un contrôleur virtualisé sur un ancien hyperviseur. Le technicien restaure l'instantané pris trois semaines plus tôt « avant les mises à jour ». Le serveur redémarre, tout semble normal. Pendant deux semaines, des comptes créés sur ce contrôleur n'apparaissent pas sur l'autre, des changements de mot de passe se perdent, et des utilisateurs sont tantôt autorisés, tantôt refusés selon le contrôleur qui les authentifie. <code>repadmin /showrepl</code> et le journal <em>Directory Service</em> (événement 2095) révèlent la restauration de numéros USN. Le contrôleur a dû être rétrogradé de force, nettoyé et réinstallé, et les objets créés sur lui pendant ces deux semaines recréés à la main. La procédure de l'entreprise interdit désormais les instantanés de contrôleurs de domaine.</p></div>

<h2>4. dcdiag et le contrôle de santé</h2>
<p>L'outil <code>dcdiag</code> exécute une batterie de tests sur un ou plusieurs contrôleurs : connectivité, annonces dans le DNS, services, réplication, rôles FSMO, journaux d'événements récents, état de SYSVOL.</p>
<pre><code class="lang-cmd">dcdiag /q
dcdiag /e /q
dcdiag /s:SRV-DC02 /v /f:C:&#92;Temp&#92;dcdiag-dc02.txt
dcdiag /test:dns /e /v</code></pre>
<p><code>/q</code> n'affiche que les erreurs ; <code>/e</code> teste tous les contrôleurs de l'entreprise ; <code>/s:</code> désigne un contrôleur ; <code>/v</code> rend la sortie détaillée et <code>/f:</code> l'écrit dans un fichier. Le test <code>dns</code>, non exécuté par défaut, vérifie la configuration DNS de chaque contrôleur : redirecteurs, délégations, enregistrements de localisation. Les tests les plus parlants en cas de panne sont <code>Advertising</code> (le contrôleur s'annonce-t-il ?), <code>NetLogons</code> (droits et partages), <code>Replications</code>, <code>FsmoCheck</code>, <code>DFSREvent</code> et <code>SysVolCheck</code>.</p>
<div class="callout tip"><strong>Lire dcdiag avec discernement</strong><p>Le test <code>DFSREvent</code> échoue dès qu'une erreur ou un avertissement figure dans le journal Réplication DFS des dernières 24 heures, et le test <code>SystemLog</code> dès qu'une erreur figure dans le journal Système des 60 dernières minutes, y compris une erreur ancienne déjà corrigée ou sans rapport avec l'annuaire (un pilote d'imprimante, par exemple). Ne vous arrêtez pas au mot « échec » : lisez l'événement cité, vérifiez sa date, et relancez <code>dcdiag</code> le lendemain. À l'inverse, un échec de <code>Advertising</code> ou de <code>Replications</code> est toujours grave.</p></div>

<h2>5. Diagnostiquer méthodiquement</h2>
<h3>L'ordre des vérifications</h3>
<p>La méthodologie générale (m15-c01) s'applique, avec un ordre propre à l'annuaire, du plus fréquent au plus rare :</p>
<pre class="schema">Symptôme : ouverture de session lente, lecteurs absents, accès refusé, GPO non appliquée
   |
   v
1. DNS du client     ipconfig /all, nltest /dsgetdc:ad.durand-transports.example
   |                 (le client interroge-t-il uniquement les DC ?)
   v
2. Heure             w32tm /query /status et /source sur le client et sur le DC
   |                 (écart de plus de 5 minutes = Kerberos en échec)
   v
3. Canal sécurisé    nltest /sc_verify:ad.durand-transports.example  (m10-c03)
   |
   v
4. Santé des DC      dcdiag /e /q, repadmin /replsummary
   |
   v
5. Objet concerné    UO, groupes, compte verrouillé ou désactivé, gpresult /r (m10-c05)
   |
   v
6. Journaux          Directory Service, DNS Server, Réplication DFS, Système, GroupPolicy</pre>
<p>Dans la grande majorité des incidents, la cause se trouve aux étapes 1 ou 2 : DNS et heure, comme annoncé dès m10-c02.</p>
<h3>Trouver l'origine d'un verrouillage</h3>
<p>Le compte de Sandrine Bernard se verrouille trois fois par jour. Chaque verrouillage est journalisé sur l'émulateur PDC (événement de sécurité 4740), avec le nom de l'ordinateur d'où sont venues les tentatives erronées, à condition que l'audit de la gestion des comptes soit actif sur les contrôleurs, ce qui est le cas de la configuration par défaut :</p>
<pre><code class="lang-powershell">$pdc = (Get-ADDomain).PDCEmulator
Get-WinEvent -ComputerName $pdc -FilterHashtable @{ LogName = 'Security'; Id = 4740 } -MaxEvents 50 |
    Where-Object { $_.Properties[0].Value -eq 's.bernard' } |
    Select-Object TimeCreated,
        @{ Name = 'Compte'; Expression = { $_.Properties[0].Value } },
        @{ Name = 'Ordinateur source'; Expression = { $_.Properties[1].Value } }</code></pre>
<p>Dans l'événement 4740, la deuxième propriété contient le nom de l'ordinateur appelant (libellé <em>Nom de l'ordinateur appelant</em> dans l'Observateur d'événements). Si c'est un poste, cherchez-y les identifiants enregistrés (Gestionnaire d'identification), les lecteurs mappés avec un compte explicite, les tâches planifiées ; si c'est un serveur de messagerie ou un proxy, l'origine est souvent un téléphone qui présente un ancien mot de passe.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Le compte d'une assistante de direction se verrouille chaque matin vers 9 heures depuis le changement de mot de passe imposé. Le helpdesk le déverrouille quotidiennement pendant deux semaines. L'événement 4740 sur l'émulateur PDC désigne toujours le même ordinateur : un ancien portable rangé dans une armoire, resté branché et allumé, où une session ouverte avec l'ancien mot de passe tentait de reconnecter un lecteur réseau à chaque réveil. Dix minutes d'analyse ont réglé ce que quatorze déverrouillages n'avaient pas réglé. Un symptôme qui revient appelle la recherche de sa cause, pas la répétition du contournement.</p></div>

<h2>6. Restaurer, nettoyer, retirer</h2>
<h3>La corbeille Active Directory</h3>
<p>Un compte, un groupe ou une UO supprimé par erreur perd la plupart de ses attributs, dont ses appartenances aux groupes. La <strong>corbeille Active Directory</strong>, une fonctionnalité facultative de la forêt, conserve au contraire l'objet supprimé avec <strong>tous</strong> ses attributs pendant la durée de vie des objets supprimés, ce qui permet de le restaurer à l'identique, avec son SID et ses groupes. Elle n'est pas active par défaut ; son activation est <strong>irréversible</strong> et ne concerne que les suppressions postérieures. Activez-la dès la création de la forêt :</p>
<pre><code class="lang-powershell">Enable-ADOptionalFeature -Identity 'Recycle Bin Feature' &#96;
    -Scope ForestOrConfigurationSet -Target 'ad.durand-transports.example'

# Retrouver puis restaurer le compte de Lucas Petit supprimé par erreur
Get-ADObject -Filter 'sAMAccountName -eq "l.petit" -and isDeleted -eq $true' -IncludeDeletedObjects |
    Restore-ADObject</code></pre>
<p>Le Centre d'administration Active Directory (<code>dsac.msc</code>) présente un conteneur <em>Deleted Objects</em> avec un bouton <em>Restaurer</em>, plus confortable. Si l'UO parente a elle aussi été supprimée, restaurez-la d'abord, ou utilisez <em>Restaurer vers</em> pour choisir une autre destination. La corbeille ne protège pas les GPO, dont la sauvegarde a été vue en m10-c05, ni le contenu des fichiers.</p>
<h3>Restauration non faisant autorité et faisant autorité</h3>
<p>Sans corbeille, ou en cas de corruption plus étendue, on restaure un contrôleur à partir de la sauvegarde de l'état du système, en démarrant en mode DSRM (le mot de passe choisi en m10-c03 sert enfin). Une restauration <strong>non faisant autorité</strong> remet le contrôleur dans un état ancien, puis la réplication le met à jour depuis ses partenaires : c'est la méthode pour réparer un contrôleur endommagé. Une restauration <strong>faisant autorité</strong>, réalisée ensuite avec <code>ntdsutil</code> (commande <em>authoritative restore</em>) sur les objets choisis, augmente leur numéro de version pour que la copie restaurée l'emporte sur toute la forêt : c'est la méthode pour ressusciter des objets supprimés sans corbeille. Ces procédures, rares et délicates, se préparent et se testent dans le cadre du plan de reprise (m12).</p>
<h3>Retirer un contrôleur de domaine</h3>
<p>Un contrôleur qui fonctionne se retire par <strong>rétrogradation</strong>, après avoir transféré ses rôles FSMO et vérifié qu'il n'est plus le seul serveur DNS ou catalogue global d'un site :</p>
<pre><code class="lang-powershell">Uninstall-ADDSDomainController -LocalAdministratorPassword (Read-Host -AsSecureString -Prompt 'Mot de passe administrateur local')</code></pre>
<p>Le serveur redevient un serveur membre, et ses informations sont retirées proprement de l'annuaire. Un contrôleur définitivement mort, lui, laisse des <strong>métadonnées</strong> : son objet serveur dans la configuration, ses connexions de réplication, ses enregistrements DNS. Les versions actuelles de Windows Server nettoient l'essentiel automatiquement quand on supprime son compte d'ordinateur dans l'UO <code>Domain Controllers</code> (console <code>dsa.msc</code>, case <em>Ce contrôleur de domaine est définitivement hors connexion</em>), puis son objet serveur dans <em>Sites et services</em>. Il reste à supprimer à la main ses enregistrements dans la zone DNS du domaine et dans <code>_msdcs</code>, et à retirer son adresse des options DHCP et des redirecteurs qui la mentionnent. L'ancienne méthode, <code>ntdsutil</code> puis <em>metadata cleanup</em>, reste disponible.</p>

<h2>7. La routine de maintenance</h2>
<table>
  <thead><tr><th>Fréquence</th><th>Action</th><th>Outil</th></tr></thead>
  <tbody>
    <tr><td>Quotidienne (automatisée)</td><td>Réplication sans échec, services des DC démarrés, espace disque</td><td><code>repadmin /replsummary</code>, supervision (m14)</td></tr>
    <tr><td>Quotidienne</td><td>Sauvegarde de l'état du système des deux DC réussie, sauvegarde des GPO</td><td>outil de sauvegarde (m12), <code>Backup-GPO -All</code></td></tr>
    <tr><td>Hebdomadaire</td><td>Santé complète des contrôleurs, erreurs des journaux</td><td><code>dcdiag /e /q</code>, journaux Directory Service, DNS Server, Réplication DFS</td></tr>
    <tr><td>Mensuelle</td><td>Comptes inactifs et désactivés, membres des groupes privilégiés, mises à jour des DC</td><td><code>Search-ADAccount</code>, <code>Get-ADGroupMember 'Admins du domaine'</code></td></tr>
    <tr><td>Annuelle</td><td>Test de restauration d'un objet et d'un DC en laboratoire, revue de la documentation et des rôles FSMO</td><td>corbeille AD, plan de reprise (m12)</td></tr>
  </tbody>
</table>
<p>Les contrôleurs de domaine sont les serveurs les plus sensibles de l'entreprise : qui les contrôle contrôle tout le domaine. Leur durcissement (aucun logiciel superflu, pas de navigation web, administration depuis un poste dédié, comptes d'administration séparés) relève du module m13. Le membre de <em>Admins du domaine</em> qui ouvre une session sur un poste ordinaire expose son compte : c'est la raison d'être du compte distinct <code>adm.dupont</code>, réservé aux tâches d'administration.</p>

<h2>Conclusion</h2>
<p>La santé d'un annuaire tient en quelques réflexes : savoir où sont les rôles FSMO et les transférer avant d'éteindre leur détenteur, contrôler chaque jour la réplication avec <code>repadmin /replsummary</code>, ne jamais restaurer un contrôleur depuis un instantané ni rebrancher un contrôleur absent depuis plus de 180 jours, activer la corbeille Active Directory, et diagnostiquer dans l'ordre : DNS, heure, canal sécurisé, contrôleurs, objet, journaux. Le module m10 s'achève ici : vous savez construire et exploiter l'annuaire d'une PME. Le projet de synthèse du module vous fera déployer celui de Transports Durand de bout en bout.</p>
`,
  resume: [
    "Cinq rôles FSMO : maître de schéma et maître d'attribution de noms (forêt) ; maître RID, émulateur PDC et maître d'infrastructure (domaine).",
    "L'émulateur PDC est le rôle le plus sollicité : heure du domaine, mots de passe récents, verrouillages (événement 4740).",
    "netdom query fsmo, Get-ADDomain et Get-ADForest montrent les détenteurs ; Move-ADDirectoryServerOperationMasterRole transfère, -Force saisit.",
    "Un DC dont on a saisi les rôles ne revient jamais en ligne ; après un transfert de l'émulateur PDC, on reconfigure la source NTP.",
    "repadmin /replsummary (contrôle quotidien), /showrepl, /queue, /syncall /AdeP ; Get-ADReplicationFailure en PowerShell.",
    "SYSVOL est répliqué par DFSR, indépendamment de l'annuaire : dfsrmig /getmigrationstate, journal Réplication DFS, test par NETLOGON.",
    "Durée de vie des objets supprimés : 180 jours ; un DC absent plus longtemps est réinstallé, sinon objets persistants (événement 2042).",
    "Restaurer un DC depuis un instantané provoque une restauration de numéros USN (événement 2095) ; VM-GenerationID protège sans autoriser.",
    "dcdiag /e /q pour la santé, /test:dns pour le DNS ; lire les échecs SystemLog avec discernement.",
    "Ordre de diagnostic : DNS, heure, canal sécurisé, santé des DC, objet, journaux.",
    "La corbeille AD (Enable-ADOptionalFeature, irréversible) restaure un objet avec son SID et ses groupes via Restore-ADObject.",
    "Un DC se retire par Uninstall-ADDSDomainController ; un DC mort se nettoie en supprimant ses objets, puis ses enregistrements DNS."
  ],
  glossaire: [
    { terme: "FSMO", definition: "Flexible Single Master Operations : rôles confiés à un seul contrôleur à la fois pour les opérations qui ne supportent pas le multi-maîtres." },
    { terme: "Maître de schéma", definition: "Rôle FSMO de forêt autorisant les modifications du schéma." },
    { terme: "Maître d'attribution de noms de domaine", definition: "Rôle FSMO de forêt autorisant l'ajout et la suppression de domaines." },
    { terme: "Maître RID", definition: "Rôle FSMO de domaine qui distribue aux contrôleurs des réserves d'identifiants relatifs pour créer des SID." },
    { terme: "Émulateur PDC", definition: "Rôle FSMO de domaine servant de référence horaire et d'arbitre pour les mots de passe et les verrouillages." },
    { terme: "Maître d'infrastructure", definition: "Rôle FSMO de domaine qui met à jour les références vers les objets d'autres domaines." },
    { terme: "Transfert de rôle", definition: "Déplacement d'un rôle FSMO entre deux contrôleurs en ligne, avec l'accord de l'ancien détenteur." },
    { terme: "Saisie de rôle", definition: "Prise forcée d'un rôle FSMO quand son détenteur est définitivement perdu." },
    { terme: "repadmin", definition: "Outil en ligne de commande de surveillance et de pilotage de la réplication de l'annuaire." },
    { terme: "dcdiag", definition: "Outil de diagnostic qui exécute une série de tests de santé sur les contrôleurs de domaine." },
    { terme: "Tombstone lifetime", definition: "Durée de vie des objets supprimés avant leur purge définitive, 180 jours dans une forêt récente." },
    { terme: "Objet persistant", definition: "Objet supprimé ailleurs mais réintroduit par un contrôleur resté hors ligne au-delà de la durée de vie des objets supprimés." },
    { terme: "Restauration de numéros USN", definition: "Corruption de la réplication causée par la remise en service d'un contrôleur à partir d'une copie ancienne, comme un instantané." },
    { terme: "VM-GenerationID", definition: "Identifiant fourni par l'hyperviseur, qui permet à Windows Server de détecter la restauration d'un instantané." },
    { terme: "Corbeille Active Directory", definition: "Fonctionnalité facultative et irréversible de la forêt qui conserve les objets supprimés avec tous leurs attributs." },
    { terme: "Restauration faisant autorité", definition: "Restauration où les objets choisis, marqués avec ntdsutil, l'emportent sur les copies des autres contrôleurs." },
    { terme: "Rétrogradation", definition: "Opération inverse de la promotion, qui transforme un contrôleur de domaine en serveur membre." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Articles et vidéos en français sur les rôles FSMO, la corbeille Active Directory et le diagnostic de la réplication." },
    { type: "recherche", titre: "rôles FSMO Active Directory explication transfert", detail: "Comprendre les cinq rôles et réaliser un transfert proprement." },
    { type: "recherche", titre: "repadmin replsummary dcdiag diagnostic Active Directory", detail: "Vérifier la réplication et la santé des contrôleurs de domaine." },
    { type: "recherche", titre: "corbeille Active Directory activer restaurer objet supprimé", detail: "Activation de la corbeille et restauration d'un compte supprimé par erreur." },
    { type: "recherche", titre: "Active Directory USN rollback snapshot contrôleur de domaine", detail: "Pourquoi on ne restaure pas un contrôleur de domaine à partir d'un instantané." }
  ]
});
