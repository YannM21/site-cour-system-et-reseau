COURSE.registerExos({
  id: "m13-c03",
  exercices: [
    {
      titre: "Sans état ou à états ?",
      niveau: 1,
      enonce: `
<p>Un poste du VLAN 20 (10.10.20.117) consulte le site <code>https://www.example.com</code>, hébergé en 198.51.100.20.</p>
<ol>
  <li>Décrivez le paquet de la requête et celui de la réponse : adresses et ports source et destination (le poste choisit le port éphémère 51544).</li>
  <li>Avec un filtrage sans état, quelles règles faut-il écrire pour que la navigation fonctionne ? Quel est le défaut de la règle de retour ?</li>
  <li>Avec un pare-feu à états, combien de règles faut-il, et dans quel sens ? Que se passe-t-il pour un paquet entrant 198.51.100.99:443 → 10.10.20.117:40000 ?</li>
  <li>Pour la règle finale de refus côté Internet, choisiriez-vous l'action « rejeter » ou « ignorer » ? Et pour un refus entre deux VLAN internes ? Justifiez.</li>
</ol>`,
      correction: `
<ol>
  <li>Requête : <strong>10.10.20.117:51544 → 198.51.100.20:443</strong> (TCP). Réponse : <strong>198.51.100.20:443 → 10.10.20.117:51544</strong>. (Le passage par la traduction d'adresse vers 203.0.113.10 ne change pas le raisonnement.)</li>
  <li>Deux règles : une sortante (VLAN 20 vers tout, TCP port de destination 443) et une entrante (tout, port source 443, vers le VLAN 20 sur les ports 49152 à 65535). La règle de retour est <strong>trop large</strong> : un paquet forgé avec le port source 443 passerait vers n'importe quel port éphémère, sans qu'aucune connexion n'ait été ouverte.</li>
  <li><strong>Une seule règle</strong>, dans le sens de l'initiation : VLAN 20 vers Internet, TCP 443, autoriser. La connexion est inscrite dans la table des connexions et la réponse est acceptée parce qu'elle lui appartient. Le paquet 198.51.100.99:443 → 10.10.20.117:40000 ne correspond à <strong>aucune entrée</strong> de la table : il est refusé.</li>
  <li>Côté Internet, on choisit souvent <strong>ignorer</strong> (drop) : on ne donne aucune information à un balayage. Entre deux VLAN internes, <strong>rejeter</strong> est préférable : l'application reçoit immédiatement un refus explicite (TCP RST ou message ICMP) au lieu d'attendre l'expiration d'un délai, ce qui accélère le diagnostic. Dans les deux cas, le refus est journalisé.</li>
</ol>`
    },
    {
      titre: "Auditer une liste de règles",
      niveau: 2,
      enonce: `
<p>Voici les règles appliquées par FW-SIE-01 au trafic entrant par l'interface du VLAN 40 WIFI-INVITES, évaluées de haut en bas, première correspondance :</p>
<table>
  <thead><tr><th>N°</th><th>Source</th><th>Destination</th><th>Service</th><th>Action</th><th>Description</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>10.10.40.0/24</td><td>Toute</td><td>TCP 80, 443</td><td>Autoriser</td><td>Web des visiteurs</td></tr>
    <tr><td>2</td><td>10.10.40.0/24</td><td>Toute</td><td>UDP 53</td><td>Autoriser</td><td>DNS</td></tr>
    <tr><td>3</td><td>10.10.40.0/24</td><td>10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16</td><td>Tous</td><td>Refuser, journaliser</td><td>Aucun accès interne</td></tr>
    <tr><td>4</td><td>10.10.40.12</td><td>10.10.10.20</td><td>Tous</td><td>Autoriser</td><td>Dépannage portable direction (temporaire)</td></tr>
    <tr><td>5</td><td>Toute</td><td>Toute</td><td>Tous</td><td>Refuser</td><td>Refus par défaut</td></tr>
  </tbody>
</table>
<ol>
  <li>Un invité ouvre <code>https://10.10.10.30</code> (l'application des tournées sur SRV-LNX01). Quelle règle décide ? Le résultat est-il conforme à l'intention ?</li>
  <li>La règle 4 est-elle évaluée pour le flux qu'elle vise ? Quels autres défauts présente-t-elle ?</li>
  <li>Quels autres défauts relevez-vous (destination DNS, journalisation) ?</li>
  <li>Réécrivez la liste corrigée, dans le bon ordre.</li>
</ol>`,
      correction: `
<ol>
  <li>La <strong>règle 1</strong> correspond (source invités, destination « toute », TCP 443) : le flux est <strong>autorisé</strong>. C'est contraire à l'intention : la règle de blocage des réseaux privés, placée après une règle plus large, n'est jamais atteinte pour le web. Les règles de blocage explicites se placent avant les autorisations générales.</li>
  <li>Pour du trafic web, la règle 1 répond la première ; pour tout autre service, la règle 3 refuse avant d'atteindre la règle 4 : la règle 4 est <strong>masquée</strong> et ne sert jamais. Elle est en outre beaucoup trop large (tous les services vers le serveur de fichiers), fondée sur une adresse attribuée par DHCP qui peut demain appartenir à un visiteur, sans date d'expiration ni référence de ticket, et sans journalisation. Un portable de la direction n'a rien à faire sur le Wi-Fi des invités : la règle doit être <strong>supprimée</strong>.</li>
  <li>La règle 2 laisse les invités interroger n'importe quel serveur DNS, y compris les contrôleurs de domaine (10.10.10.10) : la matrice du cours limite le DNS des invités à un <strong>résolveur public</strong> désigné. La règle finale ne journalise pas : on perd la détection des balayages et le diagnostic des flux oubliés.</li>
  <li>Liste corrigée :
<table>
  <thead><tr><th>N°</th><th>Source</th><th>Destination</th><th>Service</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>10.10.40.0/24</td><td>10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16</td><td>Tous</td><td>Refuser, journaliser</td></tr>
    <tr><td>2</td><td>10.10.40.0/24</td><td>Résolveur public désigné</td><td>UDP 53</td><td>Autoriser</td></tr>
    <tr><td>3</td><td>10.10.40.0/24</td><td>Toute</td><td>TCP 80, 443</td><td>Autoriser</td></tr>
    <tr><td>4</td><td>Toute</td><td>Toute</td><td>Tous</td><td>Refuser, journaliser</td></tr>
  </tbody>
</table>
  Le service DHCP et le ping de la passerelle, s'ils sont fournis par le pare-feu lui-même, relèvent des règles propres à l'interface ; on vérifie ensuite chaque flux par un test depuis le VLAN invités.</li>
</ol>`
    },
    {
      titre: "Publier le portail clients",
      niveau: 2,
      enonce: `
<p>Transports Durand veut ouvrir aux clients le portail de suivi des livraisons, hébergé sur SRV-WEB01. Trois propositions circulent :</p>
<ul>
  <li>A : installer le portail sur SRV-LNX01 (VLAN 10) et rediriger le port 443 de 203.0.113.10 vers 10.10.10.30 ;</li>
  <li>B : placer SRV-WEB01 en DMZ (172.16.50.10) derrière FW-SIE-01, avec une redirection du port 443 ;</li>
  <li>C : comme B, et autoriser SRV-WEB01 à interroger la base de données des tournées sur SRV-LNX01 « pour que le portail soit à jour en temps réel ».</li>
</ul>
<ol>
  <li>Comparez A et B du point de vue du risque.</li>
  <li>Pour B, listez la règle NAT et les règles de filtrage nécessaires (entrée, sortie, administration). Pourquoi la règle NAT ne suffit-elle pas ?</li>
  <li>Que pensez-vous de C ? Proposez une alternative et, si le flux reste indispensable, les conditions de son ouverture.</li>
  <li>Le responsable propose aussi de publier « de la même façon » le bureau à distance de SRV-FIC01 pour les télétravailleurs. Que répondez-vous ?</li>
  <li>Quel rôle pourraient jouer un reverse proxy et un WAF devant le portail ? Remplacent-ils la mise à jour de l'application ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>A</strong> expose sur Internet un serveur du réseau interne : s'il est compromis, l'attaquant est au cœur du système d'information, à côté des contrôleurs de domaine et du serveur de fichiers. <strong>B</strong> isole le serveur exposé dans une zone qui ne peut pas initier de connexion vers l'interne : sa compromission reste contenue. B est la bonne architecture (DMZ à un pare-feu, choix habituel d'une PME).</li>
  <li>
    <ul>
      <li>NAT de destination : 203.0.113.10, TCP 443 → 172.16.50.10, TCP 443.</li>
      <li>Filtrage : Internet → SRV-WEB01 TCP 443, autoriser et journaliser ; SRV-WEB01 → Internet TCP 443 vers les dépôts de mises à jour seulement ; VLAN 99 ADMIN → SRV-WEB01 TCP 22, autoriser et journaliser ; aucune règle de la DMZ vers l'interne ; refus final journalisé.</li>
      <li>La règle NAT ne fait que traduire l'adresse : le paquet traduit doit encore être <strong>autorisé par une règle de filtrage</strong>, qui ne doit viser que ce flux.</li>
    </ul>
  </li>
  <li>C ouvre un chemin de la DMZ vers l'interne : si SRV-WEB01 est compromis, l'attaquant atteint la base des tournées. Alternative du cours : le serveur interne <strong>pousse</strong> les données de suivi vers la DMZ (la connexion part de l'interne). Si le flux reste indispensable : un seul serveur source, un seul serveur de destination, un seul port, un compte de base de données en lecture seule limité aux tables nécessaires, journalisation, et documentation dans la matrice des flux avec sa justification.</li>
  <li>Non. Publier RDP directement est l'une des premières causes de rançongiciel dans les petites structures (cas réel du cours : milliers de tentatives par jour, un mot de passe faible finit par céder). Les télétravailleurs passent par le <strong>VPN avec double authentification</strong> (m13-c04, m13-c05) ou une passerelle dédiée ; on vérifie ensuite depuis l'extérieur qu'aucun port inattendu de 203.0.113.10 ne répond.</li>
  <li>Le <strong>reverse proxy</strong>, en DMZ, reçoit les connexions, termine TLS, centralise le certificat et transmet au serveur applicatif, qui peut rester dans une zone moins exposée ; le client ne parle jamais au serveur réel. Le <strong>WAF</strong> (par exemple ModSecurity avec les règles OWASP CRS) bloque des catégories d'attaques applicatives (injection SQL, XSS). Ni l'un ni l'autre ne remplace la mise à jour de l'application.</li>
</ol>`
    },
    {
      titre: "Compléter la matrice des flux",
      niveau: 3,
      enonce: `
<p>En partant de la matrice des flux du cours, ajoutez les flux nécessaires aux besoins suivants, avec la règle de filtrage correspondante (source, destination, service, action, justification), ou expliquez pourquoi le flux doit rester fermé :</p>
<ol>
  <li>Le serveur de supervision SRV-SUP01 (10.10.10.40) doit interroger l'agent installé sur SRV-WEB01 (TCP 10050) et pinguer tous les serveurs.</li>
  <li>Le serveur de sauvegarde SRV-SAV01 (10.10.10.50) sauvegarde les fichiers de SRV-FIC01. Un collègue propose aussi d'autoriser les postes du VLAN 20 à copier leurs documents vers un partage de SRV-SAV01.</li>
  <li>Les utilisateurs du VLAN 20 doivent utiliser l'application des tournées sur SRV-LNX01 en HTTPS.</li>
  <li>Le prestataire du logiciel de tournées demande « un accès SSH à SRV-LNX01 depuis son agence ».</li>
  <li>Un utilisateur du VLAN 20 demande à pouvoir se connecter en RDP à SRV-FIC01 « pour gagner du temps ».</li>
  <li>Les postes du VLAN 20 doivent pouvoir résoudre les noms Internet.</li>
</ol>
<p>Pour chaque règle, dites dans quel sens elle s'écrit et pourquoi aucune règle de retour n'est nécessaire.</p>`,
      correction: `
<table>
  <thead><tr><th>Besoin</th><th>Source</th><th>Destination</th><th>Service</th><th>Action</th><th>Commentaire</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>SRV-SUP01 (10.10.10.40)</td><td>SRV-WEB01 (172.16.50.10)</td><td>TCP 10050 ; ICMP echo</td><td>Autoriser, journaliser</td><td>La connexion part de l'interne vers la DMZ : c'est permis. Le ping des serveurs du VLAN 10 reste dans le même VLAN et ne traverse pas FW-SIE-01 ; seuls leurs pare-feu locaux doivent l'accepter.</td></tr>
    <tr><td>2</td><td>SRV-SAV01 (10.10.10.50)</td><td>SRV-FIC01 (10.10.10.20)</td><td>Selon le logiciel de sauvegarde</td><td>Pas de règle sur FW-SIE-01</td><td>Même VLAN : le flux se règle sur le pare-feu local de SRV-FIC01, depuis la seule adresse de SRV-SAV01. La proposition du collègue est à <strong>refuser</strong> : les sauvegardes sont tirées par le serveur de sauvegarde, jamais poussées par les postes, sinon un rançongiciel sur un poste atteint les sauvegardes.</td></tr>
    <tr><td>3</td><td>VLAN 20 (10.10.20.0/24)</td><td>SRV-LNX01 (10.10.10.30)</td><td>TCP 443</td><td>Autoriser</td><td>Flux métier documenté ; l'agence (10.20.20.0/24) aura besoin de la même règle.</td></tr>
    <tr><td>4</td><td>Prestataire</td><td>SRV-LNX01</td><td>SSH</td><td>Pas d'accès direct</td><td>Aucun service d'administration ne se publie sur Internet. Le prestataire passe par le VPN, avec un compte nominatif et MFA, accès ouvert seulement pendant les interventions et journalisé ; la règle part alors du réseau des clients VPN vers SRV-LNX01 TCP 22 uniquement.</td></tr>
    <tr><td>5</td><td>VLAN 20</td><td>SRV-FIC01</td><td>TCP 3389</td><td>Refuser</td><td>Les interfaces d'administration ne sont joignables que depuis le VLAN 99 ADMIN (règle 8 du cours). Le besoin réel de l'utilisateur (accéder à des fichiers) passe par SMB, déjà autorisé.</td></tr>
    <tr><td>6</td><td>VLAN 20</td><td>SRV-DC01, SRV-DC02</td><td>UDP et TCP 53</td><td>Autoriser (inclus dans les ports AD)</td><td>Les postes interrogent les contrôleurs de domaine, qui seuls résolvent vers l'extérieur (règle 6). On n'ouvre pas le DNS des postes vers Internet : cela limiterait l'efficacité du filtrage et offrirait un canal de sortie.</td></tr>
  </tbody>
</table>
<p>Toutes ces règles s'écrivent <strong>dans le sens de l'initiation de la connexion</strong> (du client vers le serveur). FW-SIE-01 est un pare-feu à états : les réponses appartiennent à une connexion inscrite dans sa table et sont acceptées sans règle supplémentaire.</p>`
    },
    {
      titre: "Pare-feu local Windows et nftables",
      niveau: 3,
      enonce: `
<ol>
  <li>Écrivez les commandes PowerShell, à déployer ensuite par GPO, qui sur les postes du VLAN 20 : autorisent le bureau à distance uniquement depuis le VLAN 99, sur le profil Domaine ; bloquent SMB entrant ; journalisent les paquets bloqués sur les trois profils.</li>
  <li>Une application de prise de main à distance installée par un ancien prestataire a créé une règle « Autoriser TCP 445 entrant ». Votre règle de blocage SMB s'applique-t-elle ? Expliquez la différence avec un pare-feu réseau.</li>
  <li>Pourquoi ce pare-feu local est-il utile alors que FW-SIE-01 filtre déjà les flux entre VLAN ?</li>
  <li>Écrivez le fichier <code>/etc/nftables.conf</code> du serveur de sauvegarde SRV-SAV01 (Debian 13), qui tire lui-même les sauvegardes : il n'accepte en entrée que SSH depuis le VLAN 99, le ping depuis SRV-SUP01, les réponses aux connexions qu'il a ouvertes, le trafic local et ICMPv6, et journalise les refus. Donnez les commandes de vérification et d'application.</li>
</ol>`,
      correction: `
<pre><code class="lang-powershell"># 1. Règles des postes du VLAN 20
New-NetFirewallRule -DisplayName "RDP depuis VLAN 99 ADMIN" -Direction Inbound -Protocol TCP -LocalPort 3389 -RemoteAddress 10.10.99.0/24 -Profile Domain -Action Allow
New-NetFirewallRule -DisplayName "Blocage SMB entrant poste" -Direction Inbound -Protocol TCP -LocalPort 445 -Action Block
Set-NetFirewallProfile -Profile Domain,Private,Public -LogBlocked True -LogFileName "%SystemRoot%&#92;System32&#92;LogFiles&#92;Firewall&#92;pfirewall.log"

# Contrôle : règles entrantes actives qui autorisent un flux
Get-NetFirewallRule -Direction Inbound -Enabled True -Action Allow | Select-Object DisplayName, Profile | Sort-Object DisplayName</code></pre>
<ol start="2">
  <li><strong>Oui</strong> : dans le pare-feu Windows, une règle de blocage l'emporte sur une règle d'autorisation, quel que soit l'ordre d'affichage. SMB entrant reste bloqué. Sur un pare-feu réseau, c'est la <strong>première règle qui correspond</strong> qui s'applique : l'ordre y est décisif. La règle du prestataire doit quand même être supprimée après vérification, car elle n'a pas de raison d'être.</li>
  <li>FW-SIE-01 ne voit pas le trafic <strong>à l'intérieur d'un même VLAN</strong>. Le pare-feu local empêche un poste compromis de se connecter en SMB ou en RDP aux autres postes du VLAN 20, ce qui freine fortement la propagation d'un rançongiciel : c'est la défense en profondeur au plus près des machines.</li>
  <li>Fichier de SRV-SAV01, sur le modèle du cours :
<pre><code class="lang-text">#!/usr/sbin/nft -f
# /etc/nftables.conf - SRV-SAV01 (10.10.10.50)
flush ruleset

table inet filtre {
    chain entree {
        type filter hook input priority filter; policy drop;

        ct state established,related accept
        ct state invalid drop
        iif "lo" accept
        meta l4proto ipv6-icmp accept
        ip saddr 10.10.10.40 icmp type echo-request accept   # supervision
        ip saddr 10.10.99.0/24 tcp dport 22 accept           # administration

        log prefix "nft-refus: " counter
    }
    chain transit {
        type filter hook forward priority filter; policy drop;
    }
    chain sortie {
        type filter hook output priority filter; policy accept;
    }
}</code></pre>
<pre><code class="lang-bash">sudo nft -c -f /etc/nftables.conf
sudo systemctl enable --now nftables
sudo nft list ruleset
sudo journalctl -k | grep nft-refus</code></pre>
  Les sauvegardes que SRV-SAV01 tire de SRV-FIC01 sont des connexions <strong>sortantes</strong> : la chaîne de sortie les accepte et le suivi d'état (<code>ct state established,related</code>) accepte les réponses. Aucun port n'est ouvert en entrée pour les postes. On applique la politique avec la console de l'hyperviseur ouverte, et on ne combine pas ce fichier avec ufw.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle est la différence essentielle entre un pare-feu sans état et un pare-feu à états ?", choix: ["Le pare-feu à états suit les connexions dans une table et accepte les réponses qui leur appartiennent", "Le pare-feu sans état est toujours un logiciel, alors que le pare-feu à états est toujours un boîtier matériel dédié", "Le pare-feu sans état est réservé à IPv6 et ne sait pas traiter le trafic IPv4 des réseaux d'entreprise", "Le pare-feu à états ne sait filtrer que le trafic sortant et ignore complètement le trafic entrant"], bonne: 0, explication: "Le pare-feu à états tient une table des connexions et accepte automatiquement les réponses aux connexions autorisées ; le pare-feu sans état examine chaque paquet isolément, comme une ACL de routeur." },
      { q: "Sur un pare-feu à états, que faut-il écrire pour que le VLAN 20 navigue en HTTPS ?", choix: ["Deux règles symétriques, l'une pour la requête et l'autre pour la réponse, avec la plage des ports éphémères", "Une seule règle, du VLAN 20 vers Internet en TCP 443, dans le sens de l'initiation", "Une règle entrante depuis le port source 443 vers tous les ports éphémères du VLAN 20", "Aucune règle, car le trafic chiffré en HTTPS traverse toujours les pare-feu sans contrôle"], bonne: 1, explication: "On n'écrit que la règle dans le sens de l'initiation ; la réponse appartient à une connexion inscrite dans la table et est acceptée sans autre règle." },
      { q: "Quelle fonction est propre à un NGFW ?", choix: ["Le suivi des connexions TCP établies dans une table d'états", "La traduction d'adresses sortante (PAT) vers l'adresse publique de l'entreprise", "L'identification des applications quel que soit le port", "Le filtrage selon les adresses IP source et destination"], bonne: 2, explication: "Le NGFW ajoute au filtrage à états l'identification des applications et des utilisateurs, l'IPS, le filtrage d'URL et l'inspection TLS. Suivi d'état, NAT et filtrage par adresses existent sur des pare-feu classiques." },
      { q: "Pourquoi l'inspection TLS demande-t-elle une décision de la direction ?", choix: ["Parce qu'elle est interdite en France dans tous les cas, sauf autorisation préalable de l'ANSSI", "Parce qu'elle double le prix de la licence du pare-feu chaque année", "Parce qu'elle oblige à désactiver HTTPS sur tous les postes de l'entreprise", "Parce qu'elle donne au pare-feu accès à des données sensibles des salariés (banque, santé)"], bonne: 3, explication: "Le pare-feu déchiffre le trafic : banque, santé, messageries personnelles. On exclut ces catégories, on informe les salariés dans la charte et on vérifie la conformité au droit du travail et au RGPD." },
      { q: "Une règle d'autorisation « 10.10.20.0/24 vers toute destination, TCP 443 » est placée au-dessus d'une règle « 10.10.20.0/24 vers 10.10.10.50, tous services, refuser ». Que se passe-t-il pour un flux HTTPS vers 10.10.10.50 ?", choix: ["Il est autorisé, car la première règle qui correspond est l'autorisation placée au-dessus", "Il est refusé, car une règle de refus l'emporte toujours sur une autorisation, quel que soit son rang", "Le pare-feu signale un conflit de règles et bloque tout le trafic du VLAN jusqu'à correction", "Il est autorisé uniquement si la connexion a été journalisée auparavant par le pare-feu"], bonne: 0, explication: "Un pare-feu réseau applique la première règle qui correspond. La règle de refus, plus spécifique, devrait être placée au-dessus. Le blocage prioritaire est propre au pare-feu local de Windows." },
      { q: "Qu'est-ce qu'une règle masquée (shadowed) ?", choix: ["Une règle invisible dans l'interface d'administration, que seul le constructeur du pare-feu peut consulter", "Une règle jamais évaluée car une règle plus large au-dessus correspond déjà", "Une règle temporaire qui s'efface automatiquement à sa date d'expiration", "Une règle qui s'applique seulement la nuit, en dehors des heures de travail des salariés"], bonne: 1, explication: "Une règle placée sous une règle plus large qui couvre le même trafic n'est jamais atteinte. Le compteur d'utilisation à zéro aide à la repérer lors de la revue des règles." },
      { q: "Pendant un dépannage, un collègue ajoute « tout autoriser de VLAN 20 vers VLAN 10 ». Que faut-il exiger ?", choix: ["Rien, car une règle de dépannage ne présente aucun risque si elle est créée par un administrateur", "Qu'il désactive la journalisation de cette règle pour ne pas saturer les journaux du pare-feu", "Une date d'expiration dans la description et sa suppression après le dépannage", "Qu'il la place en dernière position, juste après la règle finale de refus par défaut"], bonne: 2, explication: "Les règles temporaires oubliées sont un défaut d'audit classique. Elles portent une date d'expiration et une référence, et la revue périodique supprime les règles inutiles. Placée après le refus final, une règle ne serait jamais évaluée." },
      { q: "Quelle règle de base gouverne les flux de la DMZ vers le réseau interne ?", choix: ["Ils sont tous autorisés, puisque la DMZ appartient à l'entreprise", "Ils sont autorisés uniquement en HTTPS, protocole chiffré qui garantit l'absence de risque", "Ils ne sont autorisés que la nuit, pendant la fenêtre de sauvegarde", "La DMZ ne peut pas initier de connexion vers l'interne, sauf exception ciblée"], bonne: 3, explication: "Un serveur de DMZ est exposé : s'il est compromis, il ne doit pas servir de tremplin. On préfère que l'interne pousse les données vers la DMZ ; une exception éventuelle vise un seul serveur, un seul port, documentée." },
      { q: "Le port 443 de 203.0.113.10 est redirigé vers SRV-WEB01, mais le portail reste injoignable depuis Internet. Que vérifiez-vous d'abord sur le pare-feu ?", choix: ["La présence d'une règle de filtrage qui autorise le flux traduit vers 172.16.50.10, TCP 443", "Le profil Public du pare-feu Windows installé sur les postes du VLAN 20", "La règle qui autorise le VLAN 99 à administrer SRV-WEB01 en SSH", "La table ARP du commutateur d'étage du VLAN 20"], bonne: 0, explication: "Publier un service combine une règle NAT de destination et une règle de filtrage. Sans la seconde, le paquet traduit est refusé par la politique de refus par défaut." },
      { q: "Quel est le rôle d'un reverse proxy placé en DMZ ?", choix: ["Filtrer la navigation web des salariés selon les catégories de sites interdits par la charte", "Recevoir les requêtes des clients et les transmettre au serveur applicatif", "Chiffrer les sauvegardes envoyées vers le serveur de sauvegarde hors site", "Remplacer le pare-feu périmétrique et supprimer le besoin d'une DMZ"], bonne: 1, explication: "Le reverse proxy reçoit les connexions, termine TLS, centralise les certificats et transmet au serveur réel, que le client ne voit jamais. Le filtrage de la navigation des salariés relève d'un proxy classique." },
      { q: "Un poste du VLAN 20 est compromis. Quel dispositif freine sa propagation vers les autres postes du même VLAN ?", choix: ["La règle finale de refus de FW-SIE-01, qui contrôle tout le trafic entre les postes", "Le WAF placé devant le portail clients, qui inspecte les requêtes", "Le pare-feu local de chaque poste, qui bloque par exemple SMB et RDP entrants", "La DMZ, qui isole automatiquement chaque poste du réseau interne"], bonne: 2, explication: "Le trafic entre deux postes du même VLAN ne traverse pas le pare-feu réseau. Le pare-feu local, qui bloque par exemple SMB et RDP entrants, freine le mouvement latéral." },
      { q: "Dans le pare-feu Windows, une règle autorise TCP 445 entrant et une autre le bloque. Quel est le résultat ?", choix: ["La règle affichée en premier dans la console s'applique, comme sur un pare-feu réseau", "La règle la plus récente l'emporte, quelle que soit son action", "Les deux règles s'annulent et le pare-feu se désactive pour le port 445", "Le flux est bloqué, car le blocage l'emporte sur l'autorisation"], bonne: 3, explication: "Dans le pare-feu Windows, une règle de blocage l'emporte sur une règle d'autorisation, quel que soit l'ordre d'affichage : il n'y a pas de logique de première correspondance." },
      { q: "Dans la politique nftables d'un serveur, à quoi sert la ligne ct state established,related accept ?", choix: ["À accepter les paquets qui appartiennent à une connexion déjà établie ou liée", "À établir automatiquement les connexions SSH depuis le VLAN d'administration", "À journaliser tous les paquets refusés par la politique avant leur suppression", "À relier entre elles les chaînes d'entrée et de sortie du serveur"], bonne: 0, explication: "Le suivi d'état accepte les paquets qui appartiennent à une connexion existante ou liée ; les autres règles ne visent que l'ouverture de nouvelles connexions, et la politique drop refuse le reste." }
    ]
  },
  tp: {
    titre: "Construire un pare-feu à états OPNsense et filtrer un serveur Linux",
    duree: "3 h",
    objectif: "Installer OPNsense en machine virtuelle entre un réseau utilisateurs et un réseau serveurs, traduire un extrait de la matrice des flux en règles journalisées, observer la table des connexions, puis compléter par le pare-feu local nftables de SRV-LNX01 et le pare-feu Windows d'un poste.",
    materiel: [
      "OPNsense (image ISO gratuite, version stable en cours) dans une VM de 2 Go de RAM et 20 Go de disque, avec trois cartes : WAN en NAT de l'hyperviseur, LAN sur le réseau interne LAB-U, OPT1 sur le réseau interne LAB-S",
      "La VM SRV-LNX01 (Debian 13, nginx) sur LAB-S, adresse 10.10.10.30/24, passerelle 10.10.10.254",
      "Une VM Windows 11 d'évaluation (PC-SIE-012) sur LAB-U, adresse fixe de laboratoire 10.10.20.117/24, passerelle et DNS 10.10.20.254",
      "Un tableur pour la matrice des flux"
    ],
    etapes: [
      { titre: "Installer OPNsense et adresser les interfaces", html: `
<p>Installez OPNsense depuis l'ISO, puis, dans le menu de la console, affectez les interfaces : WAN sur la carte NAT (adresse DHCP fournie par l'hyperviseur), LAN sur LAB-U en <strong>10.10.20.254/24</strong>, OPT1 sur LAB-S en <strong>10.10.10.254/24</strong>. Depuis PC-SIE-012, ouvrez l'interface web d'administration à l'adresse https://10.10.20.254 et acceptez l'avertissement de certificat (certificat autosigné du laboratoire). Renommez OPT1 en SERVEURS et activez-la.</p>
<p>Ce laboratoire est isolé : seule la carte WAN sort, par la NAT de l'hyperviseur. Aucun test ne vise une machine extérieure.</p>` },
      { titre: "Rédiger la matrice des flux du laboratoire", html: `
<p>Avant toute règle, écrivez dans le tableur la matrice : (1) LAN vers SRV-LNX01 TCP 443 et 80, autoriser ; (2) LAN vers le pare-feu, DNS, autoriser ; (3) LAN vers tout autre réseau privé, refuser et journaliser ; (4) LAN vers Internet TCP 80 et 443, autoriser et journaliser ; (5) SERVEURS vers Internet TCP 80 et 443 (mises à jour de SRV-LNX01), autoriser ; (6) refus final journalisé. Justifiez chaque ligne.</p>` },
      { titre: "Remplacer la règle par défaut de l'interface LAN", html: `
<p>OPNsense crée sur l'interface LAN une règle qui autorise tout le trafic du LAN. Dans le menu des règles de pare-feu de l'interface LAN, créez les règles de votre matrice <strong>dans l'ordre</strong> (les règles s'appliquent à l'interface par laquelle le trafic entre), en cochant la journalisation et en remplissant la description. Le refus vers les réseaux privés se construit avec un alias regroupant 10.0.0.0/8, 172.16.0.0/12 et 192.168.0.0/16, placé <strong>après</strong> l'autorisation précise vers SRV-LNX01 mais <strong>avant</strong> l'autorisation vers Internet. Désactivez ensuite la règle « tout autoriser » d'origine, sans toucher à la règle anti-verrouillage qui protège l'accès à l'interface web. Appliquez les changements.</p>` },
      { titre: "Tester et lire les journaux", html: `
<p>Depuis PC-SIE-012 :</p>
<pre><code class="lang-powershell">Test-NetConnection 10.10.10.30 -Port 443
Test-NetConnection 10.10.10.30 -Port 22
Resolve-DnsName www.example.com
Test-NetConnection www.example.com -Port 443</code></pre>
<p>Les tests vers le port 443 doivent réussir, le test SSH doit échouer. Dans la vue en direct des journaux du pare-feu, retrouvez le refus vers 10.10.10.30:22 et la règle qui l'a décidé. Notez la différence de comportement si vous changez l'action de la règle de refus entre « bloquer » (ignorer) et « rejeter » : délai avant l'échec de <code>Test-NetConnection</code>.</p>` },
      { titre: "Observer la table des connexions", html: `
<p>Ouvrez une page web sur PC-SIE-012, puis consultez dans les diagnostics du pare-feu la table des états. Retrouvez la connexion de 10.10.20.117 vers le port 443 et son état. Expliquez par écrit pourquoi aucune règle ne figure sur l'interface WAN pour la réponse du serveur web.</p>` },
      { titre: "Filtrer SRV-LNX01 avec nftables", html: `
<p>Gardez la console de la VM SRV-LNX01 ouverte. Écrivez <code>/etc/nftables.conf</code> sur le modèle du cours : politique <code>drop</code> en entrée, suivi d'état, boucle locale, ICMPv6, ping, SSH depuis 10.10.99.0/24 seulement, ports 80 et 443, journalisation des refus. Si ufw a été activé lors du TP de m13-c02, désactivez-le d'abord (<code>sudo ufw disable</code>) : deux outils ne doivent pas gérer les mêmes règles.</p>
<pre><code class="lang-bash">sudo nft -c -f /etc/nftables.conf
sudo systemctl enable --now nftables
sudo nft list ruleset</code></pre>
<p>Pour vérifier le pare-feu local indépendamment d'OPNsense, autorisez temporairement sur OPNsense le port 22 de LAB-U vers SRV-LNX01 (règle datée dans sa description), testez <code>Test-NetConnection 10.10.10.30 -Port 22</code> depuis PC-SIE-012, puis lisez <code>sudo journalctl -k | grep nft-refus</code> : le refus vient cette fois de SRV-LNX01. Supprimez ensuite la règle temporaire.</p>` },
      { titre: "Configurer le pare-feu local du poste", html: `
<p>Sur PC-SIE-012, dans PowerShell en administrateur :</p>
<pre><code class="lang-powershell">New-NetFirewallRule -DisplayName "Blocage SMB entrant poste" -Direction Inbound -Protocol TCP -LocalPort 445 -Action Block
Set-NetFirewallProfile -Profile Domain,Private,Public -LogBlocked True -LogFileName "%SystemRoot%&#92;System32&#92;LogFiles&#92;Firewall&#92;pfirewall.log"
Get-NetFirewallRule -Direction Inbound -Enabled True -Action Allow | Select-Object DisplayName, Profile | Sort-Object DisplayName
Get-NetFirewallProfile | Select-Object Name, Enabled, LogBlocked</code></pre>
<p>Activez ensuite le partage de fichiers et d'imprimantes (qui crée des règles d'autorisation pour SMB) et vérifiez que le port 445 reste fermé vu d'une autre machine : la règle de blocage l'emporte.</p>` },
      { titre: "Rédiger le compte rendu", html: `
<p>Rassemblez : la matrice des flux, une capture de la liste des règles de l'interface LAN, les résultats des tests (attendu et obtenu), l'extrait de journal de chaque refus, la sortie de <code>nft list ruleset</code>, et une réponse argumentée à la question : « où ce filtrage aurait-il échoué si la règle de refus des réseaux privés avait été placée après l'autorisation vers Internet ? »</p>` }
    ],
    verification: [
      "PC-SIE-012 atteint SRV-LNX01 en HTTPS et Internet en HTTPS, mais pas SRV-LNX01 en SSH",
      "Chaque refus apparaît dans les journaux d'OPNsense avec la règle qui l'a décidé",
      "La connexion HTTPS du poste est visible dans la table des états, sans aucune règle sur l'interface WAN",
      "nft list ruleset affiche la politique drop en entrée et le journal du noyau contient les refus préfixés nft-refus",
      "La règle temporaire de test a été supprimée d'OPNsense",
      "Sur le poste, le port 445 reste fermé malgré l'activation du partage de fichiers, et LogBlocked vaut True sur les trois profils"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez à OPNsense une quatrième carte sur un réseau interne LAB-DMZ (172.16.50.0/24), placez-y une VM Debian avec nginx jouant SRV-WEB01, et publiez-la par une redirection de port depuis l'adresse WAN, avec la règle de filtrage associée. Vérifiez depuis la VM de DMZ qu'aucune connexion vers LAB-S n'aboutit. Installez enfin le module IPS (Suricata) d'OPNsense en mode alerte et observez les alertes produites par la navigation de PC-SIE-012.</p>`
  }
});
