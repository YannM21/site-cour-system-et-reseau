COURSE.registerProjet({
  module: "m15",
  titre: "Traiter une file de 10 tickets réalistes",
  duree: "6 h",
  contexte: `
<p>Lundi 7 décembre 2026, 7 h 45. Vous prenez votre poste de technicien au service Informatique de Transports Durand (50 salariés, siège de Lyon et agence de Grenoble). Votre collègue adm.dupont est en congé jusqu'à midi : vous êtes seul au centre de services jusqu'à son retour. Le responsable informatique, joignable par téléphone, vous confie la file ci-dessous :</p>
<blockquote><p>« Dix tickets sont arrivés depuis vendredi soir et ce matin. Je veux une file triée, chaque ticket diagnostiqué et traité, ou escaladé avec un dossier propre, des clôtures exploitables et les communications nécessaires. Préviens-moi pour tout ce qui dépasse ton périmètre ou tes droits. »</p></blockquote>
<p>Référentiel : celui du parcours (VLAN, adresses, serveurs, comptes). SLA interne : P1 prise en charge 15 min, résolution 4 h ; P2 30 min et 8 h ouvrées ; P3 2 h et 2 jours ouvrés ; P4 1 jour et 5 jours ouvrés ; P5 2 jours ouvrés, selon planification. Fenêtre de maintenance : mardi 19 h-21 h. Toutes les sorties ci-dessous sont des exemples représentatifs.</p>

<h3>Ticket 1 — 7 h 32, j.martin (Comptabilité), PC-SIE-021</h3>
<p>« Pour la troisième nuit de suite, mon poste a redémarré tout seul : ce matin, le classeur Excel que j'avais laissé ouvert vendredi n'a pas été enregistré. Votre informatique plante ! »</p>
<pre class="terminal">PS C:&#92;&gt; Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 41, 6008, 1074; StartTime = (Get-Date).AddDays(-4) } | Select-Object TimeCreated, Id, ProviderName

TimeCreated             Id ProviderName
-----------             -- ------------
07/12/2026 03:02:11   1074 User32
06/12/2026 03:01:48   1074 User32
05/12/2026 03:02:30   1074 User32</pre>
<p>Le message des trois événements indique un redémarrage lancé par le service de mise à jour de Windows pour le compte Système, raison « Système d'exploitation : Service Pack (Planifié) ». Aucun événement 41 ni 6008.</p>

<h3>Ticket 2 — 7 h 38, chef d'équipe d'exploitation (siège)</h3>
<p>« L'export PDF des feuilles de route de l'application de suivi des tournées échoue depuis ce matin ; la consultation à l'écran fonctionne. » Sur SRV-LNX01 :</p>
<pre class="terminal">adm.dupont@srv-lnx01:~$ df -h /
Sys. de fichiers Taille Utilisé Dispo Uti% Monté sur
/dev/sda2           38G     37G  1,1G  98% /
adm.dupont@srv-lnx01:~$ sudo du -xh --max-depth=1 /srv/suivi | sort -h | tail -n 3
1,2G    /srv/suivi/app
29G     /srv/suivi/exports
31G     /srv/suivi
adm.dupont@srv-lnx01:~$ sudo journalctl -u suivi-tournees --since today | tail -n 1
déc. 07 07:31:12 SRV-LNX01 node[1504]: Error: ENOSPC: no space left on device, write '/srv/suivi/tmp/fr-0712-0731.pdf'</pre>
<p>Les exports quotidiens sont conservés depuis la mise en service, il y a deux ans ; aucune purge n'existe.</p>

<h3>Ticket 3 — 7 h 40, s.bernard (agence de Grenoble)</h3>
<p>« Le chauffeur-livreur qui a repris le bureau 4 vendredi n'a pas de réseau sur PC-GRE-007, que nous avons déplacé depuis le bureau 2. »</p>
<pre class="terminal">SW-GRE-01# show interfaces status | include Gi0/4
Gi0/4     BUREAU-4           err-disabled 20           auto   auto 10/100/1000BaseTX
SW-GRE-01# show port-security interface GigabitEthernet0/4
Port Security              : Enabled
Port Status                : Secure-shutdown
Violation Mode             : Shutdown
Maximum MAC Addresses      : 1
Sticky MAC Addresses       : 1
Last Source Address:Vlan   : 00e0.4c68.1f27:20
Security Violation Count   : 1</pre>

<h3>Ticket 4 — 7 h 52, standard du siège</h3>
<p>« Quatre collègues arrivés après 7 h 45 n'ont ni lecteurs réseau ni application de suivi des tournées ; ceux arrivés plus tôt n'ont aucun problème. » Sur un poste touché, <code>ipconfig</code> affiche une adresse 169.254.x.x. Sur SRV-DC01 :</p>
<pre class="terminal">PS C:&#92;&gt; Get-DhcpServerv4ScopeStatistics | Select-Object ScopeId, Free, InUse, PercentageInUse

ScopeId      Free InUse PercentageInUse
-------      ---- ----- ---------------
10.10.20.0      0    99             100
10.10.30.0     74    27              27</pre>
<p>La semaine dernière, un organisme de formation a animé trois jours de stage au siège avec 25 portables, branchés sur les prises de la salle de formation (VLAN 20). Le bail est de 8 jours.</p>

<h3>Ticket 5 — 8 h 01, l.petit (Commercial)</h3>
<p>« Mon compte est bloqué tous les matins depuis que j'ai changé mon mot de passe jeudi. On me le débloque, et ça recommence le lendemain. » Sur SRV-DC01, l'événement 4740 de ce matin indique comme ordinateur appelant <strong>PC-SIE-030</strong>, une salle de réunion où l.petit a fait une présentation mercredi.</p>

<h3>Ticket 6 — 8 h 05, Exploitation (siège)</h3>
<p>« Personne n'imprime sur l'imprimante de l'Exploitation depuis son remplacement vendredi par le prestataire. Les bons de chargement doivent sortir avant 9 h. »</p>
<pre class="terminal">C:&#92;&gt; ping -n 2 10.10.20.101
Délai d'attente de la demande dépassé.
Délai d'attente de la demande dépassé.

PS C:&#92;&gt; Get-DhcpServerv4Lease -ScopeId 10.10.20.0 | Where-Object HostName -like "imp-*" | Select-Object IPAddress, ClientId, HostName

IPAddress     ClientId          HostName
---------     --------          --------
10.10.20.163  a4-5d-36-0e-91-c2 imp-sie-expl01</pre>
<p>La file d'impression du serveur pointe vers 10.10.20.101, adresse réservée sur SRV-DC01 pour l'adresse MAC de l'ancienne imprimante.</p>

<h3>Ticket 7 — 8 h 10, alerte Zabbix</h3>
<p>« Âge de la dernière sauvegarde de SRV-LNX01 supérieur à 26 h (valeur : 55 h ; dernière réussite samedi 5 décembre à 1 h). » Sur SRV-SAV01 :</p>
<pre class="terminal">adm.dupont@srv-sav01:~$ tail -n 3 /var/log/sauvegarde-lnx01.log
rsync: [receiver] write failed on "/srv/sauvegardes/srv-lnx01/2026-12-07/exports/fr-0412.pdf": No space left on device (28)
rsync error: error in file IO (code 11) at receiver.c(381) [receiver=3.4.1]
2026-12-07 01:00:06 ECHEC code 11
adm.dupont@srv-sav01:~$ df -h /srv
Sys. de fichiers Taille Utilisé Dispo Uti% Monté sur
/dev/sdb1          2,0T    2,0T     0 100% /srv</pre>
<p>Le registre des changements indique que la tâche de purge des copies de plus de 30 jours a été supprimée par erreur lors de la migration de SRV-SAV01 sous Debian 13, il y a cinq semaines.</p>

<h3>Ticket 8 — 8 h 15, l.petit (Commercial)</h3>
<p>« À 7 h 25, dans le train, j'ai reçu sur mon téléphone professionnel (en 4G) un courriel “Votre boîte aux lettres est pleine” ; j'ai cliqué et saisi mon identifiant et mon mot de passe sur la page. Ensuite, la page a affiché une erreur. Mes collègues ont reçu le même courriel. »</p>

<h3>Ticket 9 — 8 h 20, la Direction</h3>
<p>« Un nouveau commercial, Paul Garnier, arrive lundi prochain. Il lui faut tout : compte, messagerie, poste, accès au partage Commercial et à l'application de suivi. C'est urgent, faites-le passer en premier. »</p>

<h3>Ticket 10 — 7 h 55, plusieurs appels simultanés</h3>
<p>« Plus d'Internet » au siège ; l'agence de Grenoble, qui sort par le siège, appelle aussi. Les partages et l'application de suivi des tournées fonctionnent. Les commerciaux en VPN depuis chez eux sont déconnectés.</p>
<pre class="terminal">C:&#92;&gt; tracert -d 198.51.100.53

Détermination de l'itinéraire vers 198.51.100.53 avec un maximum de 30 sauts.

  1    &lt;1 ms    &lt;1 ms    &lt;1 ms  10.10.20.254
  2     1 ms     1 ms     1 ms  10.255.0.6
  3     *        *        *     Délai d'attente de la demande dépassé.
  4     *        *        *     Délai d'attente de la demande dépassé.</pre>
<p>La console de FW-SIE-01 montre son interface externe (adresse publique 203.0.113.10) « déconnectée, pas de porteuse » depuis 7 h 41. Le boîtier de l'opérateur, dans la baie, a un voyant de synchronisation éteint. Le contrat de l'opérateur prévoit une garantie de temps de rétablissement de 4 heures.</p>`,
  cahierDesCharges: [
    "Classer chaque ticket : incident, demande de service ou problème à ouvrir, avec le domaine concerné (poste Windows, Linux, réseau, DNS/DHCP, AD/GPO, impression, sauvegarde, sécurité, demande, incident majeur).",
    "Attribuer à chaque incident un impact, une urgence et une priorité selon la matrice de m15-c04, avec le délai de prise en charge du SLA ; justifier l'ordre de traitement, y compris entre tickets de même priorité.",
    "Pour chaque ticket : hypothèses classées, tests dans l'ordre (non intrusifs d'abord), interprétation des extraits fournis, cause racine.",
    "Pour chaque ticket : correction ou contournement avec les commandes exactes, précautions (sauvegarde, retour arrière, reload in 10 sur un équipement distant), vérification avec l'utilisateur.",
    "Pour chaque ticket : mesure de prévention, et ouverture d'un problème ou d'une RFC quand elle est justifiée.",
    "Escalader ce qui doit l'être (fournisseur, sécurité, responsable), avec un dossier d'escalade complet ; ne jamais contourner une règle de sécurité.",
    "Rédiger la clôture de chaque ticket traité (cause, action, vérification, prévention) et au moins un suivi public adapté à l'utilisateur.",
    "Rédiger les communications collectives de l'incident majeur (début, point d'étape, fin) et la réponse à la Direction pour la demande de service.",
    "Respecter la vie privée et le consentement en cas de prise en main à distance, et n'écrire aucun mot de passe dans un ticket."
  ],
  livrables: [
    "Le tableau de priorisation des 10 tickets (type, domaine, impact, urgence, priorité, délai de prise en charge, rang de traitement) avec la justification de l'ordre",
    "Une fiche par ticket : hypothèses, tests et résultats, cause, correction et commandes, vérification, prévention",
    "Les 10 clôtures ou dossiers d'escalade rédigés, avec au moins un suivi public par ticket d'incident",
    "Les trois messages de l'incident majeur et le dossier transmis à l'opérateur",
    "La réponse écrite à la Direction pour le ticket 9 et la liste des tâches de la demande",
    "Une RFC (purge des sauvegardes ou des exports) et un article de base de connaissances au choix parmi les tickets traités"
  ],
  etapes: [
    { titre: "Lire toute la file avant d'agir", html: `
<p>Lisez les dix tickets sans rien faire. Pour chacun, notez en une ligne le périmètre (un poste, un compte, un service, un site, toute l'entreprise) et l'élément qu'il désigne (m15-c01). Repérez les tickets qui ne sont pas des incidents, ceux qui imposent une escalade immédiate et ceux qui partagent une cause.</p>` },
    { titre: "Prioriser et organiser la matinée", html: `
<p>Construisez le tableau de priorisation : impact, urgence, priorité, délai de prise en charge, rang. Justifiez l'ordre entre tickets de même priorité (sécurité, utilisateurs bloqués, échéance, risque d'extension). Prévoyez ce que vous déléguez à l'utilisateur (redémarrer un appareil, valider une solution) et ce que vous escaladez tout de suite, pour ne pas laisser le P1 sans suivi pendant que vous traitez le reste.</p>` },
    { titre: "Traiter l'incident majeur", html: `
<p>Pour le ticket 10, suivez le chemin à partir du tracert, identifiez l'élément défaillant, décidez de l'escalade fournisseur et rédigez le dossier transmis à l'opérateur. Rédigez les trois messages collectifs : début d'incident, point d'étape, fin d'incident. Indiquez les contournements possibles et ce qui fonctionne encore.</p>` },
    { titre: "Traiter les incidents de priorité 2", html: `
<p>Tickets 8, 4, 6 et 7 : pour chacun, hypothèses, tests, cause, correction avec commandes exactes et précautions, vérification. Pour le ticket 8, appliquez la démarche de sécurité (contenir, escalader, préserver) avant toute autre considération.</p>` },
    { titre: "Traiter les incidents de priorité 3 et 4", html: `
<p>Tickets 2, 3, 5 et 1. Pour les équipements réseau distants, prévoyez la sécurité du redémarrage programmé. Pour le ticket 1, distinguez bien la panne supposée par l'utilisateur et le comportement réel du système, et préparez une réponse courtoise.</p>` },
    { titre: "Instruire la demande de service", html: `
<p>Ticket 9 : expliquez pourquoi il ne s'agit pas d'un incident, quel circuit il suit (validations, changement standard), listez les tâches avec leur ordre et leurs dépendances, et rédigez la réponse à la Direction, ferme sur le principe et constructive sur le délai.</p>` },
    { titre: "Prévenir et documenter", html: `
<p>Rédigez les clôtures selon les quatre questions de m15-c04. Ouvrez les problèmes justifiés, rédigez une RFC (purge des sauvegardes de SRV-SAV01 ou des exports de SRV-LNX01) avec plan de retour arrière et tests, et un article de base de connaissances. Terminez par un bilan de la matinée : SLA tenus ou non, et ce qui a retardé la prise en charge.</p>` }
  ],
  corrige: `
<h3>1. Priorisation</h3>
<table>
  <thead><tr><th>Rang</th><th>Ticket</th><th>Type et domaine</th><th>Impact</th><th>Urgence</th><th>Priorité</th><th>Prise en charge</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>10 Plus d'Internet</td><td>Incident majeur, réseau et opérateur</td><td>Élevé (deux sites, VPN)</td><td>Élevée</td><td>P1</td><td>15 min</td></tr>
    <tr><td>2</td><td>8 Identifiants saisis sur une page piégée</td><td>Incident de sécurité</td><td>Moyen (un compte, plusieurs destinataires, risque d'extension)</td><td>Élevée (compte utilisable par un attaquant)</td><td>P2, escalade immédiate</td><td>30 min, en pratique immédiate</td></tr>
    <tr><td>3</td><td>6 Imprimante de l'Exploitation</td><td>Incident, impression et DHCP</td><td>Moyen (un service)</td><td>Élevée (bons avant 9 h)</td><td>P2</td><td>30 min</td></tr>
    <tr><td>4</td><td>4 Postes en APIPA</td><td>Incident, DHCP</td><td>Moyen (arrivants du VLAN 20, nombre croissant)</td><td>Élevée (bloqués)</td><td>P2</td><td>30 min</td></tr>
    <tr><td>5</td><td>7 Sauvegarde en échec</td><td>Incident, sauvegarde</td><td>Élevé (plus aucune sauvegarde de SRV-LNX01)</td><td>Moyenne (aucun utilisateur bloqué)</td><td>P2</td><td>30 min</td></tr>
    <tr><td>6</td><td>2 Export PDF en échec</td><td>Incident, serveur Linux</td><td>Moyen (Exploitation)</td><td>Moyenne (consultation possible, risque d'aggravation)</td><td>P3</td><td>2 h</td></tr>
    <tr><td>7</td><td>3 Port err-disabled</td><td>Incident, réseau L2</td><td>Faible (un poste)</td><td>Élevée (un chauffeur sans poste)</td><td>P3</td><td>2 h</td></tr>
    <tr><td>8</td><td>5 Compte verrouillé chaque matin</td><td>Incident, AD</td><td>Faible</td><td>Élevée</td><td>P3</td><td>2 h</td></tr>
    <tr><td>9</td><td>1 Redémarrages nocturnes</td><td>Incident supposé, poste Windows</td><td>Faible</td><td>Moyenne</td><td>P4</td><td>1 jour</td></tr>
    <tr><td>10</td><td>9 Nouvel arrivant</td><td colspan="4">Demande de service, circuit propre (délai : lundi prochain)</td><td>Selon catalogue</td></tr>
  </tbody>
</table>
<ul>
  <li>Le P1 est pris en charge en premier, mais il se traite surtout par l'escalade à l'opérateur : une fois le ticket opérateur ouvert et le premier message envoyé (vers 8 h 05), le technicien enchaîne sur les P2 en gardant l'heure du prochain point.</li>
  <li>Entre P2 : la <strong>sécurité</strong> passe d'abord (chaque minute laisse le compte à un attaquant), puis les utilisateurs bloqués avec échéance (l'impression avant 9 h, les arrivants en APIPA dont le nombre augmente), enfin la sauvegarde, sans utilisateur bloqué.</li>
  <li>Le ticket 2 est P3, mais il est lié au ticket 7 (les exports gonflent aussi les copies de sauvegarde) : on les traite avec une vue commune.</li>
  <li>Le ticket 9 n'a pas de priorité d'incident : « urgent » et la fonction du demandeur ne changent pas sa nature.</li>
</ul>

<h3>2. Ticket 10 : perte de l'accès Internet (incident majeur)</h3>
<p><strong>Diagnostic.</strong> Périmètre : les deux sites et les nomades, pour Internet seulement ; les flux internes fonctionnent. On ne diagnostique donc aucun poste : on regarde l'élément central (arbre « pas d'accès Internet », m15-c02). Le tracert franchit RT-SIE-01 puis FW-SIE-01 (10.255.0.6) et s'arrête au-delà : le chemin s'interrompt après le pare-feu. L'interface externe sans porteuse depuis 7 h 41 et le voyant de synchronisation éteint du boîtier opérateur désignent la liaison de l'opérateur (couche 1). Les VPN tombent avec elle, puisqu'ils arrivent sur 203.0.113.10.</p>
<p><strong>Action.</strong> Vérification physique rapide et non intrusive : câble entre FW-SIE-01 et le boîtier en place, boîtier alimenté. On ne redémarre pas le pare-feu « pour voir ». Escalade fonctionnelle vers le <strong>fournisseur</strong> (contrat de sous-traitance, garantie de 4 h) et escalade hiérarchique (information du responsable informatique et de la Direction). Dossier transmis à l'opérateur :</p>
<pre><code class="lang-text">Client : Transports Durand, accès 203.0.113.10, siège de Lyon
Début  : 07:41 (perte de porteuse sur l'interface externe du pare-feu)
Constat : voyant de synchronisation du boîtier éteint ; câble et alimentation
          contrôlés ; aucune intervention interne depuis vendredi (registre
          des changements vide)
Tests  : tracert vers 198.51.100.53 interrompu après notre pare-feu ;
          réseau interne et pare-feu fonctionnels
Impact : deux sites et télétravailleurs sans Internet ni VPN
Demande : intervention dans le cadre de la garantie de rétablissement de 4 h
Contact : centre de services, 7h45-18h</code></pre>
<p><strong>Communication</strong> (m15-c04) :</p>
<pre><code class="lang-text">08:00 — [Incident en cours] Accès Internet indisponible (siège, agence, VPN)
Depuis 7 h 41, l'accès à Internet est coupé pour les deux sites et le
télétravail. Les partages, l'impression et l'application de suivi des
tournées fonctionnent. L'opérateur est saisi. Contournement : partage de
connexion du téléphone professionnel pour un besoin urgent et ponctuel.
Prochain point : 9 h. Inutile d'appeler le support pour cet incident.

09:00 — [Point d'étape] Accès Internet : l'opérateur a confirmé un défaut sur
sa ligne ; technicien annoncé avant 11 h. Prochain point : 10 h 30.

11:20 — [Incident résolu] L'accès Internet et le VPN sont rétablis depuis
11 h 10 (défaut de la ligne réparé par l'opérateur). Merci de nous signaler
toute anomalie persistante.</code></pre>
<p><strong>Vérification</strong> : interface externe connectée, <code>tracert -d 198.51.100.53</code> complet depuis le siège et l'agence, un VPN de test rétabli. <strong>Prévention</strong> : étudier une seconde liaison de secours (RFC et décision budgétaire de la Direction), et une sonde de supervision sur l'interface externe de FW-SIE-01 pour être alerté avant les utilisateurs. Revue après incident : délai de rétablissement comparé à la garantie contractuelle.</p>

<h3>3. Ticket 8 : identifiants saisis sur une page d'hameçonnage</h3>
<p><strong>Analyse.</strong> Un courriel alarmiste, un lien, une page qui demande les identifiants puis affiche une erreur : schéma classique d'hameçonnage (m13-c01). Le compte de l.petit doit être considéré comme <strong>compromis</strong> depuis 7 h 25, et d'autres salariés ont reçu le message.</p>
<p><strong>Actions dans l'ordre</strong> : remercier l'utilisateur de l'avoir signalé (on veut que les autres le fassent aussi) ; <strong>escalader immédiatement</strong> au responsable informatique selon la procédure de réponse à incident ; réinitialiser le mot de passe (l'utilisateur en choisit un nouveau en présence du technicien, jamais dicté ni écrit dans le ticket) et fermer ses sessions ouvertes :</p>
<pre><code class="lang-powershell">Set-ADAccountPassword -Identity l.petit -Reset
Set-ADUser -Identity l.petit -ChangePasswordAtLogon $true</code></pre>
<p>Puis, avec le responsable : vérifier dans la console de la messagerie les connexions récentes du compte et l'absence de règle de transfert ou de suppression créée depuis 7 h 25 (la messagerie étant hébergée en ligne, ces vérifications se font depuis un partage de connexion 4G tant que l'accès Internet du siège est coupé) ; rechercher les autres destinataires du courriel, supprimer le message des boîtes et bloquer l'expéditeur et le domaine du lien ; demander aux destinataires s'ils ont cliqué ; prévenir tous les salariés par un message court. On conserve le courriel (en pièce jointe) pour l'analyse : on ne le supprime pas de la boîte de l.petit avant de l'avoir transmis. <strong>Prévention</strong> : authentification multifacteur sur la messagerie, sensibilisation avec cet exemple réel, filtrage des liens. Clôture rédigée seulement après validation du responsable sécurité.</p>

<h3>4. Ticket 6 : l'imprimante remplacée sans mise à jour de la réservation</h3>
<p><strong>Diagnostic.</strong> Tout un service, une seule ressource, depuis un changement (remplacement vendredi). 10.10.20.101 ne répond pas ; le bail montre l'imprimante <code>imp-sie-expl01</code> en 10.10.20.163 avec une nouvelle adresse MAC. Cause : la réservation DHCP suit l'adresse MAC de l'ancienne imprimante (m09-c05) ; la nouvelle a reçu une adresse quelconque de la plage, et la file d'impression pointe toujours vers 10.10.20.101.</p>
<p><strong>Correction</strong> (sur SRV-DC01, compte d'administration) :</p>
<pre><code class="lang-powershell">Remove-DhcpServerv4Lease -IPAddress 10.10.20.163
Set-DhcpServerv4Reservation -IPAddress 10.10.20.101 -ClientId "a4-5d-36-0e-91-c2" -Description "IMP-SIE-EXPL01 remplacée le 04/12/2026"
Invoke-DhcpServerv4FailoverReplication -Name "SIE-DC01-DC02" -Force</code></pre>
<p>Le bail en cours de la nouvelle imprimante est supprimé d'abord, pour que la même adresse MAC ne soit pas à la fois titulaire d'un bail et d'une réservation.</p>
<p>Puis on redémarre l'imprimante (ou on renouvelle son bail depuis son panneau) : elle obtient 10.10.20.101. La réplication vers le partenaire de basculement évite que SRV-DC02 lui distribue une autre adresse. Contournement possible pendant ce temps, si l'échéance de 9 h est menacée : modifier temporairement le port de la file vers 10.10.20.163. <strong>Vérification</strong> : <code>ping 10.10.20.101</code>, page de test, puis un bon de chargement imprimé par l'Exploitation. <strong>Prévention</strong> : ajouter « mettre à jour la réservation DHCP avec la nouvelle adresse MAC avant le branchement » à la procédure de remplacement des imprimantes, et la communiquer au prestataire.</p>

<h3>5. Ticket 4 : étendue DHCP épuisée</h3>
<p><strong>Diagnostic.</strong> Les postes arrivés tôt ont renouvelé leur bail, les suivants n'obtiennent rien : symptôme d'une étendue pleine, confirmé par <code>PercentageInUse</code> à 100 % pour 10.10.20.0. Cause : les 25 portables du stage ont pris 25 baux de 8 jours dans le VLAN 20, qui ne compte que 101 adresses (dont réservation et exclusion).</p>
<p><strong>Correction</strong> : identifier puis supprimer les baux des portables de formation (noms ou adresses MAC hors parc), et lancer <code>ipconfig /renew</code> sur les postes touchés :</p>
<pre><code class="lang-powershell">Get-DhcpServerv4Lease -ScopeId 10.10.20.0 | Sort-Object HostName | Select-Object IPAddress, ClientId, HostName, LeaseExpiryTime
Get-DhcpServerv4Lease -ScopeId 10.10.20.0 | Where-Object HostName -like "form-*" | Remove-DhcpServerv4Lease</code></pre>
<p>On vérifie la liste avant de la passer à la suppression : un poste du parc ne doit pas être visé. Le filtre <code>form-*</code> suppose que les portables du stage portaient ce préfixe ; sinon, on s'appuie sur les adresses MAC relevées. <strong>Vérification</strong> : statistiques de l'étendue revenues autour de 75 %, les quatre postes en 10.10.20.x avec lecteurs et messagerie. <strong>Prévention</strong> : placer les prises de la salle de formation dans le VLAN 40 WIFI-INVITES (bail de 2 heures), alerte de supervision au-delà de 90 % d'occupation, et rappel dans la procédure d'accueil des prestataires.</p>

<h3>6. Ticket 7 : sauvegarde en échec, disque de SRV-SAV01 plein</h3>
<p><strong>Diagnostic.</strong> L'alerte d'âge a joué son rôle (m15-c05). Le journal indique <code>No space left on device (28)</code> et le code rsync 11 ; <code>df</code> confirme /srv plein. Cause : la purge des copies de plus de 30 jours a disparu lors de la migration de SRV-SAV01 ; le volume a fini par se remplir, accéléré par la croissance des exports de SRV-LNX01 (ticket 2).</p>
<p><strong>Correction</strong>, prudente car il s'agit de sauvegardes : lister avant de supprimer, puis appliquer la politique de rétention de 30 jours, rétablir la tâche de purge, relancer la sauvegarde à la main et vérifier :</p>
<pre><code class="lang-bash">sudo find /srv/sauvegardes/srv-lnx01 -mindepth 1 -maxdepth 1 -type d -mtime +30 | sort
sudo find /srv/sauvegardes/srv-lnx01 -mindepth 1 -maxdepth 1 -type d -mtime +30 -exec rm -r {} +
df -h /srv
sudo /usr/local/sbin/sauvegarde-lnx01.sh; echo "code $?"
tail -n 1 /var/log/sauvegarde-lnx01.log</code></pre>
<p>La liste est jointe au ticket avant la suppression, et l'on s'assure que la rétention de 30 jours est bien celle de la politique écrite (m12). <strong>Vérification</strong> : ligne OK, âge de la dernière copie remis à zéro dans Zabbix, <strong>test de restauration</strong> d'un fichier. <strong>Prévention</strong> : RFC pour réinstaller la purge (tâche cron versionnée et documentée), sonde Zabbix sur l'espace libre de /srv (alerte sous 15 %), et inscription de la purge dans la liste de contrôle de toute migration de serveur. Les deux jours sans sauvegarde sont signalés au responsable.</p>

<h3>7. Ticket 2 : disque de SRV-LNX01 presque plein</h3>
<p><strong>Diagnostic.</strong> Une seule fonction échoue (l'écriture d'un PDF temporaire) avec <code>ENOSPC</code> : le disque racine est à 98 %, dont 29 Go d'exports accumulés depuis deux ans. La consultation fonctionne encore, mais le prochain export de nuit ou la croissance des journaux arrêtera l'application : le risque d'aggravation justifie de le traiter dans la matinée.</p>
<p><strong>Correction</strong> : sans rien supprimer à l'aveugle, faire valider par l'Exploitation la durée de conservation des exports (par exemple un an sur le serveur), archiver les plus anciens vers SRV-SAV01 en vérifiant la copie, puis seulement les supprimer du serveur :</p>
<pre><code class="lang-bash">sudo find /srv/suivi/exports -type f -mtime +365 | wc -l
sudo find /srv/suivi/exports -type f -mtime +365 -printf "%P&#92;n" &gt; /tmp/exports-anciens.txt
sudo rsync -a --files-from=/tmp/exports-anciens.txt /srv/suivi/exports/ sauvegarde@srv-sav01:/srv/archives/exports/</code></pre>
<p>Après vérification de l'archive (nombre de fichiers et taille), suppression des fichiers listés, puis <code>df -h /</code>. <strong>Vérification</strong> : un export PDF réussi par le chef d'équipe. <strong>Prévention</strong> : purge ou archivage automatique planifié (RFC), sonde Zabbix sur l'espace libre de la partition racine de SRV-LNX01 (alerte sous 15 %), et demande à l'éditeur d'une option de rétention des exports. Un problème est ouvert, rattaché aussi au ticket 7.</p>

<h3>8. Ticket 3 : port err-disabled après un déménagement de poste</h3>
<p><strong>Diagnostic.</strong> La sécurité des ports du bureau 4 (maximum une adresse MAC, apprise en mode sticky) a mémorisé l'ancien poste de ce bureau ; PC-GRE-007, déplacé depuis le bureau 2, présente une autre adresse MAC (<code>00e0.4c68.1f27</code>) : violation, port en <code>Secure-shutdown</code> (m07-c05, m15-c02). Il ne s'agit pas d'un appareil pirate, mais d'un déménagement non accompagné de la mise à jour de la sécurité des ports. On vérifie tout de même que l'adresse MAC relevée est bien celle de PC-GRE-007 (<code>ipconfig /all</code> sur le poste, ou inventaire).</p>
<p><strong>Correction</strong> à distance, avec la sécurité du redémarrage programmé :</p>
<pre><code class="lang-cisco">SW-GRE-01# reload in 10
SW-GRE-01# clear port-security sticky interface GigabitEthernet0/4
SW-GRE-01# configure terminal
SW-GRE-01(config)# interface GigabitEthernet0/4
SW-GRE-01(config-if)# shutdown
SW-GRE-01(config-if)# no shutdown
SW-GRE-01(config-if)# end
SW-GRE-01# show port-security interface GigabitEthernet0/4
SW-GRE-01# reload cancel
SW-GRE-01# copy running-config startup-config</code></pre>
<p>Le port réapprend l'adresse du poste ; on fait de même sur le port du bureau 2 si un poste doit y être installé. <strong>Vérification</strong> : port <code>connected</code>, adresse en 10.20.20.x, ouverture de session du chauffeur. <strong>Prévention</strong> : procédure de déménagement de poste qui inclut la mise à jour de la sécurité des ports, demandée par ticket au service Informatique ; article de base de connaissances.</p>

<h3>9. Ticket 5 : verrouillage quotidien du compte</h3>
<p><strong>Diagnostic.</strong> Verrouillage répété depuis le changement de mot de passe, ordinateur appelant PC-SIE-030 : une session de l.petit est restée ouverte (déconnectée) sur ce poste de salle de réunion depuis mercredi, avec l'ancien mot de passe ; ses tentatives d'accès aux ressources du réseau échouent et verrouillent le compte. Vérification :</p>
<pre><code class="lang-powershell">Get-ADUser -Identity l.petit -Properties LockedOut, BadLogonCount, LastBadPasswordAttempt
quser /server:PC-SIE-030</code></pre>
<p><strong>Correction</strong> : fermer la session restée ouverte (<code>logoff</code> suivi de son numéro et de <code>/server:PC-SIE-030</code>, ou fermeture sur place), puis <code>Unlock-ADAccount -Identity l.petit</code>. Vérification le lendemain matin : aucun nouvel événement 4740. Rechercher aussi d'autres appareils (téléphone, lecteur réseau mappé avec des identifiants enregistrés). <strong>Prévention</strong> : stratégie de fermeture des sessions déconnectées sur les postes de salle de réunion (délai fixé par GPO), article de base de connaissances « Compte verrouillé après un changement de mot de passe ».</p>

<h3>10. Ticket 1 : les redémarrages nocturnes</h3>
<p><strong>Diagnostic.</strong> Aucun événement 41 ni 6008 : aucun arrêt brutal. Les trois événements 1074 à 3 h, lancés pour le compte Système avec une raison « Planifié », montrent des <strong>redémarrages de mise à jour</strong> : ce n'est pas une panne, mais le fonctionnement normal de Windows Update sur un poste laissé allumé avec une mise à jour en attente. L'utilisateur, de bonne foi, interprète ; on vérifie les faits sans le contredire sèchement.</p>
<p><strong>Réponse</strong> : expliquer que le poste a installé des mises à jour de sécurité et redémarré la nuit, que c'est voulu pour la protection de l'entreprise, et que le travail non enregistré est perdu dans ce cas ; conseiller d'enregistrer et de fermer ses documents le soir (et d'utiliser l'enregistrement automatique sur le partage). Vérifier que les redémarrages ont cessé une fois la mise à jour installée (<code>Get-HotFix</code>), et, si trois nuits de suite paraissent anormales, contrôler qu'une mise à jour n'échoue pas en boucle. Suivi public :</p>
<pre><code class="lang-text">Bonjour Monsieur Martin,
Votre poste n'est pas en panne : il a redémarré la nuit pour terminer
l'installation de mises à jour de sécurité, ce qui est prévu. Malheureusement,
un document ouvert et non enregistré est alors perdu. Je vous conseille
d'enregistrer et de fermer vos fichiers avant de partir le soir. Je vérifie
demain matin que les mises à jour sont terminées et que les redémarrages
ont cessé.
Le service Informatique</code></pre>
<p><strong>Prévention</strong> : vérifier dans la GPO des mises à jour les heures d'activité et la notification avant redémarrage ; un article public « Pourquoi mon poste a-t-il redémarré cette nuit ? ».</p>

<h3>11. Ticket 9 : la demande de service</h3>
<p>Ce n'est pas un incident : rien n'est interrompu. C'est une demande de service, avec une échéance (lundi prochain) qui laisse le temps de suivre le circuit normal. Elle déclenche des <strong>changements standard</strong> (création de compte, préparation d'un poste du catalogue) et une <strong>validation</strong> pour les accès (responsable du service Commercial pour le partage, responsable de l'application de suivi). Tâches dans l'ordre : recueil des informations (nom exact, service, date, responsable, poste fixe ou portable) ; création du compte dans <code>OU=Commercial</code> et ajout au groupe du service ; boîte aux lettres ; préparation et inventaire du poste ; droits sur l'application après validation ; test d'ouverture de session et des accès par le technicien ; remise du poste lundi avec un mot de passe initial à changer à la première connexion, communiqué selon la procédure et jamais par courriel ni dans le ticket. Réponse à la Direction :</p>
<pre><code class="lang-text">Bonjour,
La demande d'arrivée de M. Paul Garnier est enregistrée. Pour que tout soit
prêt lundi à 9 h (compte, messagerie, poste, partage Commercial, application
de suivi), il me manque : son poste (fixe ou portable) et la validation des
accès par le responsable Commercial, que je sollicite aujourd'hui. Ce matin,
le service traite une coupure d'Internet qui touche les deux sites ; votre
demande sera réalisée cette semaine et je vous confirme jeudi que tout est prêt.
Le service Informatique</code></pre>

<h3>12. Synthèse et pièges</h3>
<ul>
  <li><strong>Problèmes à ouvrir</strong> : stockage non maîtrisé (tickets 2 et 7, cause commune : aucune politique de rétention appliquée) ; éventuellement procédures de déménagement et de remplacement de matériel (tickets 3 et 6, cause commune : un changement physique sans mise à jour de la configuration réseau).</li>
  <li><strong>« Qu'est-ce qui a changé ? »</strong> donnait la piste en une minute pour les tickets 3, 5, 6 et 7 ; la délimitation du périmètre désignait l'élément en cause pour tous.</li>
  <li>Pièges fréquents : traiter les tickets par ordre d'arrivée ou passer la demande de la Direction en premier ; diagnostiquer des postes pendant la coupure d'Internet ; redémarrer le pare-feu ; supprimer les sauvegardes ou les exports sans liste préalable ni validation ; réactiver le port err-disabled sans effacer l'adresse apprise ; débloquer le compte de l.petit sans fermer la session de PC-SIE-030 (il se reverrouille le lendemain) ; demander à l.petit son ancien mot de passe ou noter le nouveau dans le ticket ; supprimer le courriel d'hameçonnage avant de l'avoir transmis ; répondre au ticket 1 que « le poste a planté ».</li>
  <li>Une bonne matinée se juge aussi au SLA : le P1 pris en charge en moins de 15 minutes, les P2 en moins de 30 minutes après leur arrivée ou après la stabilisation du P1, chaque utilisateur informé du délai.</li>
</ul>`,
  grille: [
    { critere: "Priorisation : types, impact, urgence, priorités, délais du SLA et ordre justifié, demande de service correctement isolée", points: 3 },
    { critere: "Diagnostic : hypothèses classées, tests non intrusifs d'abord, extraits correctement interprétés, cause racine juste pour chaque ticket", points: 5 },
    { critere: "Résolution : commandes exactes, précautions (liste avant suppression, reload in 10, réplication DHCP), vérification avec l'utilisateur", points: 4 },
    { critere: "Sécurité et escalade : démarche de réponse au ticket 8, escalade fournisseur du ticket 10 avec dossier complet, aucun contournement de règle", points: 3 },
    { critere: "Prévention : problèmes ouverts, RFC avec retour arrière et tests, article de base de connaissances", points: 2 },
    { critere: "Rédaction et communication : clôtures selon les quatre questions, suivis publics, messages de l'incident majeur, réponse à la Direction", points: 3 }
  ]
});
