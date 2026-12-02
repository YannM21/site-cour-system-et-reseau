COURSE.registerExos({
  id: "m10-c07",
  exercices: [
    {
      titre: "Reconnaître le rôle FSMO en cause",
      niveau: 1,
      enonce: `
<p>Pour chaque situation, indiquez le rôle FSMO concerné, sa portée (forêt ou domaine) et l'urgence de l'intervention.</p>
<ol>
  <li>Un éditeur demande d'étendre le schéma pour son logiciel de sauvegarde, mais l'opération échoue : le détenteur du rôle requis est arrêté pour maintenance.</li>
  <li>Depuis l'arrêt de SRV-DC01 hier soir, les horloges des postes dérivent et des utilisateurs qui viennent de changer leur mot de passe sont refusés par SRV-DC02 pendant quelques minutes.</li>
  <li>Le service informatique veut créer un domaine enfant pour une filiale : l'assistant ne trouve pas le contrôleur qui autorise l'ajout de domaines.</li>
  <li>SRV-DC01 est arrêté depuis trois semaines ; ce matin, SRV-DC02 refuse de créer de nouveaux comptes d'utilisateur.</li>
  <li>Le maître d'infrastructure est hors service dans le domaine unique de Transports Durand.</li>
</ol>
<p>Indiquez enfin la commande en ligne de commande et les deux commandes PowerShell qui montrent les détenteurs des cinq rôles.</p>`,
      correction: `
<table>
  <thead><tr><th>Situation</th><th>Rôle</th><th>Portée</th><th>Urgence</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Maître de schéma</td><td>forêt</td><td>Faible : invisible au quotidien, on attend le retour du serveur.</td></tr>
    <tr><td>2</td><td>Émulateur PDC</td><td>domaine</td><td>Forte : c'est le seul rôle dont l'absence se remarque en quelques heures (référence horaire, arbitre des mots de passe récents et des verrouillages).</td></tr>
    <tr><td>3</td><td>Maître d'attribution de noms de domaine</td><td>forêt</td><td>Faible : rare, on attend.</td></tr>
    <tr><td>4</td><td>Maître RID</td><td>domaine</td><td>Croissante : SRV-DC02 a épuisé sa réserve de 500 identifiants relatifs et ne peut plus créer de SID, donc ni compte ni groupe.</td></tr>
    <tr><td>5</td><td>Maître d'infrastructure</td><td>domaine</td><td>Nulle : sans effet dans une forêt à domaine unique.</td></tr>
  </tbody>
</table>
<p>Commandes : <code>netdom query fsmo</code>, puis :</p>
<pre><code class="lang-powershell">Get-ADDomain | Format-List PDCEmulator, RIDMaster, InfrastructureMaster
Get-ADForest | Format-List SchemaMaster, DomainNamingMaster</code></pre>
<p>Dans les situations 2 et 4, la bonne réponse dépend de la durée prévue de l'arrêt : si SRV-DC01 revient bientôt, on le répare ; s'il est perdu, on saisit les rôles (exercice 3).</p>`
    },
    {
      titre: "Lire un résumé de réplication",
      niveau: 1,
      enonce: `
<p>Le contrôle quotidien du lundi affiche (exemple représentatif) :</p>
<pre class="terminal">C:&#92;&gt; repadmin /replsummary
Source DSA          largest delta    fails/total %%   error
 SRV-DC01                 08m:12s    0 /   5    0
 SRV-DC02              2d.14h:05m    5 /   5  100  (1722) The RPC server is unavailable.

Destination DSA     largest delta    fails/total %%   error
 SRV-DC01              2d.14h:05m    5 /   5  100  (1722) The RPC server is unavailable.
 SRV-DC02                 08m:12s    0 /   5    0</pre>
<ol>
  <li>Dans quel sens la réplication échoue-t-elle ? Depuis quand ?</li>
  <li>Pourquoi y a-t-il cinq liens par contrôleur ?</li>
  <li>Que signifie le code 1722, et quelles causes vérifiez-vous dans l'ordre ? Que signifieraient les codes 8524 et 8453 ?</li>
  <li>Quelles commandes utilisez-vous pour le détail, puis pour forcer la réplication une fois la cause corrigée ?</li>
  <li>Quelle conséquence concrète aurait cet incident pour un compte créé vendredi sur SRV-DC02 ?</li>
</ol>`,
      correction: `
<ol>
  <li>Les échecs concernent la réplication <strong>de SRV-DC02 vers SRV-DC01</strong> : SRV-DC02 est source en échec et SRV-DC01 destination en échec. Dans l'autre sens, tout va bien (8 minutes de delta, 0 échec). La dernière réplication réussie date d'environ 2 jours et 14 heures, donc du vendredi soir.</li>
  <li>Une par partition répliquée entre les deux contrôleurs : schéma, configuration, domaine, <code>DomainDnsZones</code> et <code>ForestDnsZones</code>.</li>
  <li>1722 : <strong>serveur RPC indisponible</strong>. Dans l'ordre : SRV-DC02 est-il allumé et joignable (réseau) ? Un pare-feu bloque-t-il les flux de SRV-DC01 vers SRV-DC02 ? Les services de l'annuaire sont-ils démarrés ? Le nom se résout-il correctement ? 8524 signalerait un échec de la recherche DNS du partenaire, 8453 un accès refusé à la réplication.</li>
  <li>Détail : <code>repadmin /showrepl SRV-DC01</code> (dernière tentative, dernière réussite, erreur par partition et partenaire) et <code>repadmin /queue</code> ; en PowerShell, <code>Get-ADReplicationPartnerMetadata</code> et <code>Get-ADReplicationFailure</code>. Après correction : <code>repadmin /syncall /AdeP</code>, puis de nouveau <code>repadmin /replsummary</code>.</li>
  <li>Le compte existe sur SRV-DC02 mais pas sur SRV-DC01 : un utilisateur authentifié par SRV-DC01 ne pourrait pas ouvrir de session, et si SRV-DC02 tombait définitivement, le compte serait perdu. C'est exactement le danger d'une réplication en échec que personne ne surveille, d'où le contrôle quotidien automatisé.</li>
</ol>`
    },
    {
      titre: "Transférer, puis saisir les rôles",
      niveau: 2,
      enonce: `
<p><strong>Partie A.</strong> SRV-DC01 doit être arrêté une journée pour un remplacement matériel. Écrivez les commandes qui transfèrent les cinq rôles vers SRV-DC02, puis celles qui reconfigurent la source de temps sur les deux contrôleurs, sachant que la source externe est <code>0.fr.pool.ntp.org</code>. Indiquez sur quel serveur s'exécute chaque commande <code>w32tm</code> et comment vous vérifiez le résultat.</p>
<p><strong>Partie B.</strong> Quelques mois plus tard, SRV-DC01 est détruit (panne de l'hôte et des disques, sans sauvegarde de l'état du système exploitable) alors qu'il détenait de nouveau les cinq rôles.</p>
<ol>
  <li>Écrivez la commande qui saisit les rôles sur SRV-DC02.</li>
  <li>Le prestataire retrouve finalement un disque fonctionnel de SRV-DC01 et propose de le remettre en service. Que répondez-vous ?</li>
  <li>Quelles traces de SRV-DC01 faut-il nettoyer, et comment ?</li>
  <li>Que faut-il vérifier côté DNS, DHCP et catalogue global maintenant que SRV-DC02 est seul ?</li>
</ol>`,
      correction: `
<p><strong>Partie A.</strong> Transfert, les deux contrôleurs étant en ligne :</p>
<pre><code class="lang-powershell">Move-ADDirectoryServerOperationMasterRole -Identity 'SRV-DC02' -OperationMasterRole SchemaMaster, DomainNamingMaster, PDCEmulator, RIDMaster, InfrastructureMaster
Get-ADDomain | Format-List PDCEmulator, RIDMaster, InfrastructureMaster
Get-ADForest | Format-List SchemaMaster, DomainNamingMaster</code></pre>
<p>L'émulateur PDC ayant changé de serveur, l'heure change de référence :</p>
<pre><code class="lang-cmd">rem Sur SRV-DC02, nouveau détenteur de l'émulateur PDC
w32tm /config /manualpeerlist:0.fr.pool.ntp.org /syncfromflags:manual /reliable:yes /update
rem Sur SRV-DC01, remis dans la hiérarchie du domaine
w32tm /config /syncfromflags:domhier /reliable:no /update
rem Vérification sur chacun
w32tm /query /source
w32tm /query /status</code></pre>
<p>Sans cette étape, deux contrôleurs se déclareraient sources fiables, ou aucun. Après la maintenance, on peut retransférer les rôles vers SRV-DC01 et inverser la configuration horaire, ou les laisser sur SRV-DC02 en mettant à jour la documentation.</p>
<p><strong>Partie B.</strong></p>
<ol>
  <li>Saisie, dernier recours :
<pre><code class="lang-powershell">Move-ADDirectoryServerOperationMasterRole -Identity 'SRV-DC02' -OperationMasterRole SchemaMaster, DomainNamingMaster, PDCEmulator, RIDMaster, InfrastructureMaster -Force</code></pre>
  Puis configurer SRV-DC02 en source de temps fiable comme en partie A.</li>
  <li><strong>Refus catégorique.</strong> Un contrôleur dont on a saisi les rôles ne doit jamais revenir en ligne sur le réseau de production : il se croirait encore détenteur des rôles, et deux maîtres RID distribueraient des identifiants en double. De plus, une copie ancienne remise en service provoquerait une restauration de numéros USN. On réinstalle un serveur neuf, qu'on promeut en second contrôleur.</li>
  <li>Les métadonnées : supprimer le compte d'ordinateur de SRV-DC01 dans l'UO <code>Domain Controllers</code> (<code>dsa.msc</code>, en cochant <em>Ce contrôleur de domaine est définitivement hors connexion</em>), puis son objet serveur dans <em>Sites et services</em> ; supprimer à la main ses enregistrements dans la zone DNS du domaine et dans <code>_msdcs</code>. L'ancienne méthode <code>ntdsutil</code>, <em>metadata cleanup</em>, reste disponible.</li>
  <li>Retirer <code>10.10.10.10</code> de l'option 006 du DHCP, des cartes réseau des serveurs (SRV-DC02 en tête, SRV-FIC01) et des redirecteurs qui le mentionneraient ; vérifier que SRV-DC02 est bien DNS et catalogue global ; promouvoir rapidement un second contrôleur, car un domaine à un seul contrôleur est en sursis. Contrôle final : <code>dcdiag /e /q</code>.</li>
</ol>`
    },
    {
      titre: "Retrouver un verrouillage et restaurer un compte supprimé",
      niveau: 2,
      enonce: `
<p><strong>Partie A.</strong> Le compte de Sandrine Bernard se verrouille chaque matin depuis son changement de mot de passe. Le helpdesk l'a déjà déverrouillé huit fois.</p>
<ol>
  <li>Sur quel contrôleur et dans quel journal cherchez-vous l'origine ? Quel événement ?</li>
  <li>Écrivez le script qui affiche, pour <code>s.bernard</code>, l'heure et l'ordinateur source des 50 derniers verrouillages.</li>
  <li>Le résultat désigne <code>PC-GRE-007</code>, un ancien poste de l'agence resté allumé dans une réserve. Que cherchez-vous sur ce poste ?</li>
</ol>
<p><strong>Partie B.</strong> Un technicien a supprimé par erreur le compte de Lucas Petit, membre de <code>GG_Commercial</code>. La corbeille Active Directory a été activée à la création de la forêt.</p>
<ol>
  <li>Écrivez la commande de restauration et dites ce qui est récupéré.</li>
  <li>Que se serait-il passé si la corbeille avait été activée seulement après la suppression ?</li>
  <li>Si l'UO <code>Commercial</code> entière avait été supprimée, dans quel ordre restaurer ?</li>
  <li>Le même technicien a supprimé la GPO <code>GPO-U-Lecteurs-Reseau</code>. La corbeille aide-t-elle ?</li>
</ol>`,
      correction: `
<p><strong>Partie A.</strong></p>
<ol>
  <li>Sur l'<strong>émulateur PDC</strong>, qui reçoit en priorité les verrouillages : journal <em>Sécurité</em>, événement <strong>4740</strong>, qui contient le nom de l'ordinateur appelant (l'audit de la gestion des comptes est actif par défaut sur les contrôleurs).</li>
  <li>
<pre><code class="lang-powershell">$pdc = (Get-ADDomain).PDCEmulator
Get-WinEvent -ComputerName $pdc -FilterHashtable @{ LogName = 'Security'; Id = 4740 } -MaxEvents 50 |
    Where-Object { $_.Properties[0].Value -eq 's.bernard' } |
    Select-Object TimeCreated, @{ Name = 'Compte'; Expression = { $_.Properties[0].Value } }, @{ Name = 'Ordinateur source'; Expression = { $_.Properties[1].Value } }</code></pre>
  La deuxième propriété de l'événement est le nom de l'ordinateur appelant.</li>
  <li>Une session ouverte avec l'ancien mot de passe, des identifiants enregistrés dans le Gestionnaire d'identification, un lecteur réseau mappé avec un compte explicite, une tâche planifiée. Le plus simple : éteindre le poste, puis le remettre au parc. C'est le cas réel du cours : un symptôme qui revient appelle la recherche de sa cause, pas la répétition du déverrouillage.</li>
</ol>
<p><strong>Partie B.</strong></p>
<ol>
  <li>
<pre><code class="lang-powershell">Get-ADObject -Filter 'sAMAccountName -eq "l.petit" -and isDeleted -eq $true' -IncludeDeletedObjects | Restore-ADObject
Get-ADUser -Identity 'l.petit' -Properties MemberOf | Select-Object DistinguishedName, Enabled, MemberOf</code></pre>
  La condition <code>isDeleted -eq $true</code> écarte un éventuel compte actif homonyme. Avec la corbeille, l'objet est restauré à l'identique : <strong>même SID</strong>, tous ses attributs, ses appartenances aux groupes (<code>GG_Commercial</code>), donc tous ses accès. Le Centre d'administration (<code>dsac.msc</code>), conteneur <em>Deleted Objects</em>, bouton <em>Restaurer</em>, fait la même chose.</li>
  <li>L'activation est <strong>irréversible</strong> et ne concerne que les suppressions <strong>postérieures</strong>. Le compte supprimé avant aurait perdu la plupart de ses attributs, dont ses groupes ; il aurait fallu une restauration faisant autorité depuis une sauvegarde de l'état du système (mode DSRM, <code>ntdsutil</code>), ou recréer le compte, avec un nouveau SID et sans ses droits. D'où la consigne : activer la corbeille dès la création de la forêt.</li>
  <li>D'abord l'UO <code>Commercial</code>, puis sa sous-UO <code>Utilisateurs</code>, puis les comptes : un objet ne peut être restauré que si son parent existe. Sinon, <em>Restaurer vers</em> une autre destination.</li>
  <li><strong>Non.</strong> La corbeille ne protège pas les GPO : on la restaure depuis la sauvegarde <code>Backup-GPO</code> (m10-c05), puis on recrée ses liens vers <code>OU=Siege</code> et <code>OU=Grenoble</code>, que la restauration ne rétablit pas.</li>
</ol>`
    },
    {
      titre: "Analyser deux incidents graves de l'annuaire",
      niveau: 3,
      enonce: `
<p><strong>Incident 1.</strong> Après l'échec d'une mise à jour, un technicien restaure SRV-DC02 à partir d'un instantané de machine virtuelle pris dix-huit jours plus tôt, sur un ancien hyperviseur sans prise en charge du VM-GenerationID. Deux semaines plus tard : comptes créés sur SRV-DC02 absents de SRV-DC01, changements de mot de passe perdus, utilisateurs tantôt acceptés, tantôt refusés. Sur SRV-DC02, le service Netlogon est suspendu.</p>
<p><strong>Incident 2.</strong> Un contrôleur de l'ancienne agence de Chambéry, éteint et stocké depuis sept mois, est rebranché « pour récupérer des fichiers ». La réplication avec lui est refusée.</p>
<ol>
  <li>Pour chaque incident, nommez le phénomène, expliquez le mécanisme à partir des USN ou de la durée de vie des objets supprimés, et citez l'événement et le journal qui le confirment.</li>
  <li>Pourquoi le premier incident est-il passé inaperçu pendant deux semaines ? Quelle routine l'aurait détecté le lendemain ?</li>
  <li>Décrivez la remédiation de chaque incident. Pourquoi ne faut-il pas « forcer » la réplication dans le second cas ?</li>
  <li>Rédigez trois règles d'exploitation à inscrire dans la procédure de l'entreprise pour éviter qu'ils se reproduisent.</li>
  <li>Proposez le plan de diagnostic que vous appliqueriez si, à l'avenir, des ouvertures de session échouaient de façon aléatoire, dans l'ordre du cours.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Incident 1 : restauration de numéros USN</strong> (<em>USN rollback</em>). SRV-DC01 mémorise le dernier USN reçu de SRV-DC02. L'instantané ramène SRV-DC02 à un USN plus bas ; il réutilise ensuite des numéros déjà vus par SRV-DC01, qui ignore donc ses nouvelles modifications : l'annuaire diverge silencieusement. Windows, quand il la détecte, met le contrôleur en quarantaine (Netlogon suspendu, réplication désactivée) et journalise l'événement <strong>2095</strong> dans le journal <em>Directory Service</em>. <code>repadmin /showrepl</code> confirme l'anomalie.</li>
      <li><strong>Incident 2 : risque d'objets persistants</strong> (<em>lingering objects</em>). Un objet supprimé devient une pierre tombale purgée après la durée de vie des objets supprimés, <strong>180 jours</strong>. Absent sept mois, le contrôleur ignore des suppressions dont les traces ont disparu partout ailleurs et réintroduirait ces objets. Windows bloque la réplication et journalise l'événement <strong>2042</strong> dans le journal <em>Directory Service</em>.</li>
    </ul>
  </li>
  <li>Rien ne « tombe » : les deux contrôleurs répondent, seuls certains objets divergent. Le contrôle quotidien automatisé de <code>repadmin /replsummary</code> (ou d'un script fondé sur <code>Get-ADReplicationFailure</code>) et la lecture hebdomadaire de <code>dcdiag /e /q</code> et des journaux <em>Directory Service</em> auraient montré les échecs dès le lendemain.</li>
  <li>
    <ul>
      <li>Incident 1 : rétrograder de force SRV-DC02, nettoyer ses métadonnées (compte dans <code>Domain Controllers</code>, objet serveur dans <em>Sites et services</em>, enregistrements DNS), réinstaller un serveur neuf et le promouvoir ; recréer à la main les objets créés sur SRV-DC02 pendant la divergence. Vérifier que les rôles FSMO et la source de temps sont sur SRV-DC01.</li>
      <li>Incident 2 : ne pas le reconnecter au domaine ; le rétrograder de force et le réinstaller, récupérer les fichiers par un autre moyen (disque monté sur un serveur isolé). Forcer la réplication réintroduirait les objets persistants dans tout l'annuaire : la protection de Windows est justement là pour l'empêcher.</li>
    </ul>
  </li>
  <li>Règles :
    <ul>
      <li>aucun instantané de contrôleur de domaine ; la seule restauration supportée est la sauvegarde de l'état du système (m12) ; le VM-GenerationID est une protection, pas une autorisation ;</li>
      <li>un contrôleur hors ligne plus de 180 jours n'est jamais rebranché : il est rétrogradé de force, nettoyé et réinstallé ;</li>
      <li>contrôle quotidien automatisé de la réplication avec alerte, <code>dcdiag</code> hebdomadaire, test annuel de restauration en laboratoire.</li>
    </ul>
  </li>
  <li>Ordre du cours :
    <ol>
      <li><strong>DNS du client</strong> : <code>ipconfig /all</code>, <code>nltest /dsgetdc:ad.durand-transports.example</code> ;</li>
      <li><strong>heure</strong> : <code>w32tm /query /status</code> et <code>/source</code> sur le client et le contrôleur (au-delà de 5 minutes, Kerberos échoue) ;</li>
      <li><strong>canal sécurisé</strong> : <code>nltest /sc_verify:ad.durand-transports.example</code> ;</li>
      <li><strong>santé des contrôleurs</strong> : <code>dcdiag /e /q</code>, <code>repadmin /replsummary</code> ; un caractère aléatoire selon le contrôleur oriente vers une divergence de réplication ;</li>
      <li><strong>objet</strong> : UO, groupes, compte verrouillé ou désactivé, <code>gpresult /r</code> ;</li>
      <li><strong>journaux</strong> : Directory Service, DNS Server, Réplication DFS, Système, GroupPolicy.</li>
    </ol>
  </li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Combien existe-t-il de rôles FSMO, et comment se répartissent-ils ?", choix: ["Trois par forêt et deux par domaine", "Cinq : deux par forêt et trois par domaine", "Un par contrôleur de domaine, chacun détenant le rôle de ses propres objets", "Cinq par site Active Directory"], bonne: 1, explication: "Maître de schéma et maître d'attribution de noms de domaine sont uniques dans la forêt ; maître RID, émulateur PDC et maître d'infrastructure sont uniques dans chaque domaine." },
      { q: "Quel rôle FSMO manque le plus vite au quotidien quand son détenteur est arrêté ?", choix: ["Le maître de schéma", "Le maître d'infrastructure", "L'émulateur PDC", "Le maître d'attribution de noms de domaine, sollicité à chaque ouverture de session"], bonne: 2, explication: "L'émulateur PDC est la référence horaire du domaine, l'arbitre des mots de passe récents et des verrouillages : son absence se remarque en quelques heures. Les rôles de forêt sont invisibles au quotidien ; le maître d'infrastructure est sans effet dans un domaine unique." },
      { q: "SRV-DC01, détenteur du maître RID, est arrêté depuis longtemps. Quel symptôme finit par apparaître ?", choix: ["Les postes ne trouvent plus le DNS", "Le schéma passe en lecture seule et plus aucun attribut ne peut être modifié sur les comptes du domaine", "SRV-DC02 ne peut plus créer de comptes ni de groupes une fois sa réserve de RID épuisée", "Les GPO cessent de s'appliquer"], bonne: 2, explication: "Le maître RID distribue des réserves de 500 identifiants relatifs. Chaque contrôleur continue tant que sa réserve dure, puis ne peut plus créer de SID, donc ni compte ni groupe." },
      { q: "Avant une maintenance d'une journée sur SRV-DC01, que faites-vous des rôles FSMO ?", choix: ["Rien : une journée ne justifie aucune action", "Je les transfère vers SRV-DC02, les deux contrôleurs étant en ligne", "Je les saisis avec -Force sur SRV-DC02, ce qui évite d'attendre que SRV-DC01 confirme le transfert", "Je les supprime puis les recrée après la maintenance"], bonne: 1, explication: "Le transfert est l'opération normale, avant une maintenance prévue ou un retrait. La saisie (-Force) est réservée à un détenteur définitivement perdu." },
      { q: "Après le transfert de l'émulateur PDC de SRV-DC01 vers SRV-DC02, que faut-il faire en plus ?", choix: ["Reconfigurer la source NTP externe sur SRV-DC02 et remettre SRV-DC01 dans la hiérarchie du domaine", "Redémarrer tous les postes", "Réinitialiser le compte krbtgt pour que les tickets soient émis par le nouveau détenteur, puis redémarrer tous les postes du domaine", "Recréer la zone DNS du domaine"], bonne: 0, explication: "La source externe se configure sur le détenteur de l'émulateur PDC (w32tm /config /manualpeerlist... /reliable:yes) ; l'ancien détenteur repasse en /syncfromflags:domhier /reliable:no. Sinon, deux sources fiables ou aucune." },
      { q: "Les rôles de SRV-DC01 ont été saisis après sa panne. On le répare ensuite. Que faites-vous ?", choix: ["Le reconnecter : il rendra les rôles automatiquement", "Le reconnecter, puis retransférer proprement les rôles vers lui une fois la réplication rattrapée", "Le reconnecter en mode DSRM", "Ne jamais le remettre en ligne : on le réinstalle après avoir nettoyé ses traces"], bonne: 3, explication: "Il se croirait encore détenteur des rôles : deux maîtres RID distribueraient des identifiants en double. Un contrôleur dont on a saisi les rôles ne revient jamais sur le réseau de production." },
      { q: "Quelle commande sert au contrôle quotidien de la réplication ?", choix: ["repadmin /syncall /AdeP", "repadmin /replsummary", "dcdiag /test:dns", "netdom query fsmo, qui affiche aussi l'état de réplication de chaque rôle"], bonne: 1, explication: "/replsummary donne, par contrôleur source et destination, le plus grand delta et le nombre d'échecs. /syncall force une réplication après correction, dcdiag /test:dns vérifie le DNS et netdom query fsmo liste les rôles." },
      { q: "repadmin affiche l'erreur 1722 entre deux contrôleurs. Que vérifiez-vous d'abord ?", choix: ["La joignabilité réseau du partenaire, un pare-feu ou un contrôleur arrêté", "Le niveau fonctionnel de la forêt", "La taille de la base ntds.dit", "Les droits NTFS de SYSVOL et du partage NETLOGON sur les deux contrôleurs"], bonne: 0, explication: "1722 signifie « serveur RPC indisponible » : réseau, pare-feu ou contrôleur arrêté. 8524 orienterait vers le DNS et 8453 vers un accès refusé à la réplication." },
      { q: "Une GPO est correcte dans l'annuaire mais ses réglages diffèrent selon le contrôleur qui la sert. Que soupçonnez-vous ?", choix: ["Une restauration de numéros USN", "Un rôle FSMO mal placé, l'édition des GPO étant réservée au détenteur du maître de schéma", "Un défaut de réplication de SYSVOL, assurée par DFSR indépendamment de l'annuaire", "Une durée de vie des objets supprimés dépassée"], bonne: 2, explication: "Le GPC est répliqué par l'annuaire, le GPT (SYSVOL) par DFSR. On vérifie le journal Réplication DFS (événement 2213 après un arrêt brutal), dfsrmig /getmigrationstate et un test de fichier dans NETLOGON." },
      { q: "Quelle est la durée de vie des objets supprimés dans une forêt récente, et pourquoi compte-t-elle ?", choix: ["30 jours ; au-delà, la corbeille se vide", "180 jours ; un contrôleur absent plus longtemps ne doit plus répliquer, sous peine d'objets persistants", "10 heures ; c'est le délai de la clé KDS", "90 jours ; c'est le délai de suppression des comptes désactivés prévu par la procédure de départ, appliqué automatiquement par l'annuaire"], bonne: 1, explication: "Une pierre tombale est purgée après 180 jours. Un contrôleur absent plus longtemps ignore des suppressions dont les traces ont disparu et réintroduirait les objets ; Windows bloque la réplication (événement 2042)." },
      { q: "Pourquoi la restauration d'un contrôleur à partir d'un instantané ancien est-elle dangereuse ?", choix: ["Elle efface la corbeille Active Directory et les sauvegardes de l'état du système, ce qui interdit toute restauration ultérieure de l'annuaire", "Elle change le nom NetBIOS du domaine", "Elle supprime les rôles FSMO", "Le contrôleur revient à un USN plus bas et ses nouvelles modifications sont ignorées par ses partenaires"], bonne: 3, explication: "C'est la restauration de numéros USN : les partenaires croient avoir déjà reçu ces numéros, l'annuaire diverge silencieusement. Windows met le contrôleur en quarantaine et journalise l'événement 2095." },
      { q: "Dans dcdiag, le test SystemLog échoue à cause d'une erreur de pilote d'imprimante survenue il y a vingt minutes. Quelle réaction est la bonne ?", choix: ["Lire l'événement, constater qu'il est hors sujet, relancer plus tard", "Rétrograder le contrôleur", "Forcer la réplication avec repadmin /syncall", "Saisir les rôles FSMO"], bonne: 0, explication: "SystemLog échoue dès qu'une erreur figure dans le journal Système des 60 dernières minutes (DFSREvent : journal Réplication DFS des dernières 24 heures), même sans rapport avec l'annuaire. À l'inverse, un échec d'Advertising ou de Replications est toujours grave." },
      { q: "Des ouvertures de session échouent sur plusieurs postes. Dans quel ordre le cours recommande-t-il de vérifier ?", choix: ["Journaux, objet, santé des DC, canal sécurisé, heure, DNS, en commençant par le plus détaillé", "Rôles FSMO, schéma, réplication, DNS", "DNS du client, heure, canal sécurisé, santé des DC, objet, journaux", "Canal sécurisé, GPO, heure, DNS"], bonne: 2, explication: "L'ordre va du plus fréquent au plus rare ; dans la grande majorité des cas, la cause est le DNS ou l'heure, comme annoncé dès m10-c02." },
      { q: "Pourquoi active-t-on la corbeille Active Directory dès la création de la forêt ?", choix: ["Parce qu'elle protège aussi les GPO, les fichiers des partages et les dossiers redirigés des utilisateurs", "Parce qu'elle ne s'applique qu'aux suppressions postérieures à son activation, irréversible", "Parce qu'elle accélère la réplication", "Parce qu'elle est exigée par le niveau fonctionnel 2025"], bonne: 1, explication: "La corbeille conserve l'objet supprimé avec tous ses attributs, son SID et ses groupes, mais seulement pour les suppressions faites après son activation. Elle ne protège ni les GPO ni le contenu des fichiers." }
    ]
  },
  tp: {
    titre: "Surveiller, diagnostiquer et réparer l'annuaire de Transports Durand",
    duree: "3 h",
    objectif: "Relever et transférer les rôles FSMO avec la source de temps, contrôler la réplication de l'annuaire et de SYSVOL, provoquer et diagnostiquer une panne de réplication, activer la corbeille et restaurer un compte, retrouver l'origine d'un verrouillage, puis automatiser le contrôle quotidien.",
    materiel: [
      "SRV-DC01, SRV-DC02, SRV-FIC01 et PC-SIE-012 des TP précédents",
      "Comptes de test s.bernard et l.petit, compte d'administration adm.dupont",
      "Aucun instantané de contrôleur ne doit être restauré pendant ce TP"
    ],
    etapes: [
      { titre: "Relever les rôles FSMO", html: `
<p>Sur <code>SRV-DC01</code>, en session <code>DURAND&#92;adm.dupont</code> :</p>
<pre><code class="lang-cmd">netdom query fsmo
w32tm /query /source
w32tm /query /status</code></pre>
<pre><code class="lang-powershell">Get-ADDomain | Format-List PDCEmulator, RIDMaster, InfrastructureMaster
Get-ADForest | Format-List SchemaMaster, DomainNamingMaster</code></pre>
<p>Notez le détenteur de chaque rôle et la source de temps de chaque contrôleur. Dans le réseau isolé <code>LAB</code>, l'émulateur PDC n'a pas de source externe joignable : notez la source affichée.</p>` },
      { titre: "Contrôler la réplication de l'annuaire et de SYSVOL", html: `
<pre><code class="lang-cmd">repadmin /replsummary
repadmin /showrepl SRV-DC02
repadmin /queue
dfsrmig /getmigrationstate</code></pre>
<p>Créez un compte de test sur <code>SRV-DC02</code> et vérifiez sa présence sur <code>SRV-DC01</code> :</p>
<pre><code class="lang-powershell">New-ADUser -Name 'Test Replication' -SamAccountName 'test.repli' -Path 'OU=Desactives,DC=ad,DC=durand-transports,DC=example' -Server 'SRV-DC02'
Get-ADUser -Identity 'test.repli' -Server 'SRV-DC01'
Get-ADReplicationPartnerMetadata -Target 'SRV-DC01', 'SRV-DC02' | Format-Table Server, Partner, LastReplicationSuccess, LastReplicationResult</code></pre>
<p>Enfin, créez un fichier <code>test-sysvol.txt</code> dans <code>&#92;&#92;SRV-DC01&#92;NETLOGON</code> et vérifiez qu'il apparaît dans <code>&#92;&#92;SRV-DC02&#92;NETLOGON</code> dans la minute. Supprimez-le ensuite.</p>` },
      { titre: "Faire le bilan de santé avec dcdiag", html: `
<pre><code class="lang-cmd">dcdiag /e /q
dcdiag /test:dns /e /v &gt; C:&#92;Temp&#92;dcdiag-dns.txt
dcdiag /s:SRV-DC02 /v /f:C:&#92;Temp&#92;dcdiag-dc02.txt</code></pre>
<p>Créez <code>C:&#92;Temp</code> au besoin. Pour chaque échec, identifiez le test concerné, lisez l'événement cité et classez-le : grave (Advertising, Replications), à relativiser (SystemLog, DFSREvent pour une erreur ancienne ou étrangère à l'annuaire), ou attendu dans le laboratoire (redirecteurs injoignables dans le test DNS).</p>` },
      { titre: "Transférer les rôles et la source de temps", html: `
<pre><code class="lang-powershell">Move-ADDirectoryServerOperationMasterRole -Identity 'SRV-DC02' -OperationMasterRole SchemaMaster, DomainNamingMaster, PDCEmulator, RIDMaster, InfrastructureMaster</code></pre>
<p>Confirmez chaque transfert. Sur <code>SRV-DC02</code>, faites-en la source de temps fiable, et remettez <code>SRV-DC01</code> dans la hiérarchie (dans le laboratoire, la source externe ne répondra pas : l'objectif est la configuration) :</p>
<pre><code class="lang-cmd">rem Sur SRV-DC02
w32tm /config /manualpeerlist:0.fr.pool.ntp.org /syncfromflags:manual /reliable:yes /update
rem Sur SRV-DC01
w32tm /config /syncfromflags:domhier /reliable:no /update
w32tm /resync
w32tm /query /source</code></pre>
<p>Vérifiez avec <code>netdom query fsmo</code>, puis refaites l'opération en sens inverse pour ramener les rôles et la source de temps sur <code>SRV-DC01</code>, conformément à la documentation du laboratoire.</p>` },
      { titre: "Provoquer et diagnostiquer une panne de réplication", html: `
<p>Arrêtez proprement <code>SRV-DC02</code> (<code>Stop-Computer</code> sur sa console). Sur <code>SRV-DC01</code>, créez un compte <code>test.panne</code> dans <code>OU=Desactives</code>, attendez quelques minutes, puis :</p>
<pre><code class="lang-cmd">repadmin /replsummary
repadmin /showrepl SRV-DC01</code></pre>
<pre><code class="lang-powershell">Get-ADReplicationFailure -Target 'SRV-DC01'</code></pre>
<p>Relevez le code d'erreur et son texte, et rattachez-le à la liste du cours. Redémarrez <code>SRV-DC02</code>, forcez la réplication avec <code>repadmin /syncall /AdeP</code>, vérifiez que <code>test.panne</code> existe sur <code>SRV-DC02</code> (<code>Get-ADUser test.panne -Server SRV-DC02</code>) et que les échecs disparaissent. Supprimez enfin <code>test.repli</code> et <code>test.panne</code>.</p>` },
      { titre: "Activer la corbeille et restaurer un compte", html: `
<pre><code class="lang-powershell">Enable-ADOptionalFeature -Identity 'Recycle Bin Feature' -Scope ForestOrConfigurationSet -Target 'ad.durand-transports.example'
Get-ADOptionalFeature -Filter 'Name -like "Recycle*"' | Format-List Name, EnabledScopes
Get-ADUser -Identity 'l.petit' -Properties MemberOf | Select-Object DistinguishedName, MemberOf</code></pre>
<p>Notez les groupes de <code>l.petit</code>. Dans <code>dsa.msc</code>, supprimez son compte (décochez au besoin la protection contre la suppression accidentelle). Restaurez-le :</p>
<pre><code class="lang-powershell">Get-ADObject -Filter 'sAMAccountName -eq "l.petit" -and isDeleted -eq $true' -IncludeDeletedObjects | Restore-ADObject
Get-ADUser -Identity 'l.petit' -Properties MemberOf, objectSid | Select-Object DistinguishedName, objectSid, MemberOf</code></pre>
<p>Vérifiez que le compte a retrouvé son UO, ses groupes et son SID (comparez avec le SID noté dans la console avant la suppression, onglet <em>Éditeur d'attributs</em>). Recommencez la suppression et la restauration depuis le Centre d'administration (<code>dsac.msc</code>), conteneur <em>Deleted Objects</em>.</p>` },
      { titre: "Retrouver l'origine d'un verrouillage", html: `
<p>Dans la GPMC, modifiez la <em>Default Domain Policy</em> (laboratoire uniquement) : <em>Configuration ordinateur</em>, <em>Stratégies</em>, <em>Paramètres Windows</em>, <em>Paramètres de sécurité</em>, <em>Stratégies de comptes</em>, <em>Stratégie de verrouillage du compte</em> : seuil de 5 tentatives. Sur <code>SRV-DC01</code>, <code>gpupdate /force</code>. Sur <code>PC-SIE-012</code>, en session <code>j.martin</code>, tentez six fois une connexion avec un mauvais mot de passe pour le compte <code>s.bernard</code> :</p>
<pre><code class="lang-cmd">net use &#92;&#92;SRV-FIC01&#92;Commun /user:DURAND&#92;s.bernard MauvaisMotDePasse1</code></pre>
<p>Sur <code>SRV-DC01</code>, émulateur PDC, exécutez le script de la section 5 du cours et vérifiez que l'ordinateur source affiché est <code>PC-SIE-012</code>. Déverrouillez ensuite le compte (<code>Unlock-ADAccount s.bernard</code>), puis remettez le seuil de verrouillage à sa valeur précédente, que vous aviez notée.</p>` },
      { titre: "Automatiser le contrôle quotidien", html: `
<p>Sur <code>SRV-DC01</code>, enregistrez en UTF-8 avec BOM le script <code>C:&#92;Admin&#92;Controle-AD.ps1</code> :</p>
<pre><code class="lang-powershell">$journal = "C:&#92;Admin&#92;Journaux&#92;controle-ad-$(Get-Date -Format 'yyyy-MM-dd').txt"
New-Item -ItemType Directory -Path 'C:&#92;Admin&#92;Journaux' -Force | Out-Null
$echecs = @(Get-ADReplicationFailure -Target 'ad.durand-transports.example' -Scope Domain | Where-Object FailureCount -gt 0)
$partenaires = Get-ADReplicationPartnerMetadata -Target 'SRV-DC01', 'SRV-DC02' | Where-Object LastReplicationResult -ne 0
repadmin /replsummary | Out-File -FilePath $journal -Encoding utf8
if ($echecs.Count -gt 0 -or $partenaires) {
    Add-Content -Path $journal -Value 'ALERTE : réplication en échec' -Encoding UTF8
    exit 1
}
Add-Content -Path $journal -Value 'OK : aucune erreur de réplication' -Encoding UTF8
exit 0</code></pre>
<p>Exécutez-le avec <code>powershell.exe -NoProfile -File C:&#92;Admin&#92;Controle-AD.ps1</code>, puis <code>echo $LASTEXITCODE</code> dans PowerShell, et lisez le journal produit. Arrêtez <code>SRV-DC02</code> quelques minutes, relancez le script et vérifiez le code de sortie 1. Planifiez-le chaque matin avec une tâche planifiée appelant <code>powershell.exe -NoProfile -File</code> (m04).</p>` }
    ],
    verification: [
      "Les détenteurs des cinq rôles et la source de temps de chaque contrôleur sont relevés avant et après le double transfert",
      "Un compte créé sur SRV-DC02 apparaît sur SRV-DC01 et un fichier de NETLOGON est répliqué",
      "Le code d'erreur observé pendant l'arrêt de SRV-DC02 est relevé et expliqué, puis repadmin /replsummary revient à 0 échec",
      "La corbeille est active et l.petit est restauré avec son SID et ses groupes",
      "L'événement 4740 désigne PC-SIE-012 comme ordinateur source et le seuil de verrouillage est rétabli",
      "Le script de contrôle renvoie 0 quand la réplication est saine et 1 quand SRV-DC02 est arrêté"
    ],
    pourAllerPlusLoin: `
<p>Installez une VM temporaire <code>SRV-DC03</code> (Windows Server 2025, membre du domaine), promouvez-la en contrôleur supplémentaire, vérifiez sa réplication, puis retirez-la proprement avec <code>Uninstall-ADDSDomainController</code>. Contrôlez ensuite dans <em>Sites et services</em>, dans la zone DNS et dans <code>_msdcs</code> qu'il ne reste aucune trace. Rédigez enfin la fiche de routine de maintenance de Transports Durand (quotidien, hebdomadaire, mensuel, annuel) en vous appuyant sur le tableau de la section 7 du cours.</p>`
  }
});
