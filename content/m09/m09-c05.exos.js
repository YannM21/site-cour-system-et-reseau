COURSE.registerExos({
  id: "m09-c05",
  exercices: [
    {
      titre: "Plage, exclusion, réservation ou adresse fixe ?",
      niveau: 1,
      enonce: `
<p>L'étendue SIE-UTILISATEURS distribue les adresses 10.10.20.100 à 10.10.20.200. Pour chaque appareil du VLAN 20, choisissez la bonne solution (adresse dynamique de la plage, exclusion, réservation, adresse fixe hors plage) et justifiez.</p>
<ol>
  <li>Le copieur de la Comptabilité, configuré par l'installateur en adresse fixe 10.10.20.150, qu'on ne peut pas reconfigurer avant la visite de maintenance du mois prochain.</li>
  <li>L'imprimante IMP-SIE-EXPL01 de l'Exploitation, vers laquelle impriment quinze postes.</li>
  <li>Le portable de Lucas Petit, qui utilise sur le Wi-Fi une adresse MAC aléatoire par réseau.</li>
  <li>Le poste fixe PC-SIE-012.</li>
  <li>Une borne Wi-Fi du personnel, administrée par son adresse IP.</li>
</ol>
<p>Combien d'adresses le serveur peut-il distribuer dynamiquement après l'exclusion et deux réservations prises dans la plage ? Quelle précaution prendre le jour où l'imprimante de l'Exploitation est remplacée ?</p>`,
      correction: `
<ol>
  <li><strong>Exclusion</strong> de 10.10.20.150 : l'adresse est déjà utilisée en fixe par un équipement qu'on ne peut pas modifier tout de suite ; sans exclusion, le serveur la distribuerait et provoquerait un conflit (un poste refuserait l'adresse par DHCPDECLINE). À terme, on le passera en réservation.</li>
  <li><strong>Réservation</strong> (10.10.20.101 associée à son adresse MAC) : l'imprimante garde toujours la même adresse, documentée sur le serveur, et reçoit automatiquement les bonnes options.</li>
  <li><strong>Adresse dynamique de la plage</strong> : une réservation n'a pas de sens pour un appareil dont l'adresse MAC change selon le réseau.</li>
  <li><strong>Adresse dynamique de la plage</strong> : un poste n'a pas besoin d'une adresse stable ; il enregistre lui-même son nom dans le DNS.</li>
  <li><strong>Réservation</strong> : même raisonnement que pour l'imprimante. Une adresse fixe saisie sur la borne fonctionnerait aussi, mais l'adresse serait documentée ailleurs et un changement de serveur DNS obligerait à reconfigurer chaque borne.</li>
</ol>
<p>Calcul : la plage compte 200 − 100 + 1 = <strong>101 adresses</strong>. L'exclusion en retire une : 100. Les deux réservations restent dans la plage mais sont attribuées à des appareils précis : <strong>98 adresses</strong> restent disponibles pour les autres clients.</p>
<p>Remplacement de l'imprimante : la réservation suit l'<strong>adresse MAC</strong>. Il faut mettre la réservation à jour avec l'adresse MAC du nouvel appareil <strong>avant</strong> de le brancher ; sinon il prend une adresse quelconque de la plage et les quinze postes n'impriment plus.</p>`
    },
    {
      titre: "Créer les étendues manquantes en PowerShell",
      niveau: 2,
      enonce: `
<p>Sur SRV-DC01, l'étendue SIE-UTILISATEURS et les options de niveau serveur (DNS 10.10.10.10 et 10.10.10.11, suffixe <code>ad.durand-transports.example</code>) existent déjà. Écrivez les commandes qui :</p>
<ol>
  <li>créent les étendues SIE-VOIP et GRE-UTILISATEURS selon le plan du cours, avec leur passerelle ;</li>
  <li>transforment en réservation le bail actuel de la borne Wi-Fi du personnel, qui a obtenu l'adresse 10.10.20.142, sans recopier son adresse MAC à la main ;</li>
  <li>affichent l'occupation de toutes les étendues, puis le bail du poste PC-GRE-004 ;</li>
  <li>sauvegardent la configuration et les baux dans <code>D:&#92;Sauvegardes&#92;dhcp-srv-dc01.xml</code>.</li>
</ol>
<p>Expliquez ensuite pourquoi les étendues SIE-VOIP et GRE-UTILISATEURS n'ont pas besoin qu'on leur définisse l'option 6, alors que SIE-WIFI-INVITES en a une propre. Que faut-il faire encore pour que ces nouvelles étendues servent effectivement ?</p>`,
      correction: `
<pre><code class="lang-powershell"># 1. Étendues VOIP du siège et utilisateurs de l'agence, bail de 8 jours
Add-DhcpServerv4Scope -Name "SIE-VOIP" -StartRange 10.10.30.100 -EndRange 10.10.30.200 -SubnetMask 255.255.255.0 -LeaseDuration 8.00:00:00 -State Active
Set-DhcpServerv4OptionValue -ScopeId 10.10.30.0 -Router 10.10.30.254

Add-DhcpServerv4Scope -Name "GRE-UTILISATEURS" -StartRange 10.20.20.100 -EndRange 10.20.20.200 -SubnetMask 255.255.255.0 -LeaseDuration 8.00:00:00 -State Active
Set-DhcpServerv4OptionValue -ScopeId 10.20.20.0 -Router 10.20.20.254

# 2. Bail existant transformé en réservation, par le pipeline
Get-DhcpServerv4Lease -IPAddress 10.10.20.142 | Add-DhcpServerv4Reservation
Get-DhcpServerv4Reservation -ScopeId 10.10.20.0

# 3. Occupation des étendues, puis bail d'un poste de l'agence
Get-DhcpServerv4ScopeStatistics | Select-Object ScopeId, Free, InUse, PercentageInUse
Get-DhcpServerv4Lease -ScopeId 10.20.20.0 | Where-Object HostName -like "pc-gre-004*"

# 4. Sauvegarde de la configuration et des baux
Export-DhcpServer -File "D:&#92;Sauvegardes&#92;dhcp-srv-dc01.xml" -Leases</code></pre>
<ul>
  <li>L'identifiant d'une étendue (<code>-ScopeId</code>) est l'adresse du réseau : 10.10.30.0 et 10.20.20.0.</li>
  <li><strong>Option 6</strong> : les serveurs DNS sont définis au <strong>niveau serveur</strong> et s'appliquent à toutes les étendues. Le Wi-Fi invités définit sa propre option 6 au niveau de l'étendue (résolveur externe), qui l'emporte sur celle du serveur, car le niveau le plus précis gagne. La passerelle, propre à chaque réseau, se règle toujours au niveau de l'étendue.</li>
  <li>La transformation par le pipeline évite toute faute de frappe dans l'adresse MAC ; la console offre l'équivalent par clic droit sur le bail, « Ajouter à la réservation ».</li>
  <li><strong>Pour que les étendues servent</strong> : il faut un <strong>relais</strong> sur la passerelle de chaque réseau (<code>ip helper-address</code> sur la sous-interface G0/0.30 de RT-SIE-01 et sur G0/0 de RT-GRE-01), sinon aucune demande n'arrive ; et, si le basculement est en place, ajouter les nouvelles étendues à la relation de basculement ou répliquer la configuration vers SRV-DC02.</li>
</ul>`
    },
    {
      titre: "Comprendre le basculement DHCP",
      niveau: 2,
      enonce: `
<p>La relation de basculement « SIE-DC01-DC02 » lie SRV-DC01 et SRV-DC02 en équilibrage de charge 50/50 pour les quatre étendues.</p>
<ol>
  <li>Comment les deux serveurs se partagent-ils les clients, et pourquoi un même poste est-il toujours servi par le même serveur en fonctionnement normal ?</li>
  <li>SRV-DC01 est arrêté le samedi pour maintenance. Décrivez l'état de SRV-DC02 et ce qu'il fait pour : a) un poste qui renouvelle son bail ; b) un poste neuf dont le serveur attitré est SRV-DC01. Quand et comment SRV-DC02 prend-il en charge toute la plage ?</li>
  <li>Que représente le MCLT et quelle est sa valeur par défaut ?</li>
  <li>Le lundi, une réservation est ajoutée sur SRV-DC01 pour un nouveau copieur. Le copieur obtient tantôt son adresse réservée, tantôt une autre. Pourquoi, et quelle commande corrige la situation ?</li>
  <li>Le basculement est en place, mais pendant la maintenance les téléphones du VLAN VOIP n'obtiennent plus d'adresse, alors que les postes du VLAN 20 en obtiennent. Que vérifiez-vous sur RT-SIE-01 ?</li>
  <li>Si l'on voulait un serveur de secours situé sur un autre site, quel mode choisiriez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>Chaque serveur effectue le même calcul (hachage) sur l'<strong>adresse MAC</strong> du client : le résultat désigne le serveur attitré, l'autre ne répond que si le premier se tait. Comme l'adresse MAC ne change pas, un poste est toujours servi par le même serveur. Les deux serveurs se répliquent en permanence la base des baux (TCP 647, authentifié par le secret partagé).</li>
  <li>SRV-DC02 passe en état <strong>« communication interrompue »</strong>. a) Il <strong>renouvelle tous les baux existants</strong>, y compris ceux accordés par SRV-DC01, puisqu'il connaît la base des baux. b) Il ne distribue de nouvelles adresses que dans <strong>sa propre part</strong> de la plage. Il ne prend toute la plage qu'en passant en état <strong>« partenaire hors service »</strong>, sur décision de l'administrateur ou après le délai de basculement automatique s'il a été réglé, et une fois le MCLT écoulé.</li>
  <li>Le <strong>MCLT</strong> (<em>Maximum Client Lead Time</em>) est la durée maximale dont un serveur peut prolonger un bail au-delà de ce que son partenaire connaît. Valeur par défaut : <strong>une heure</strong>. Il évite qu'un serveur ne promette à un client une durée que le partenaire ignore.</li>
  <li>La réplication automatique ne concerne que les <strong>baux</strong>. La réservation n'existe que sur SRV-DC01 : quand c'est SRV-DC02 qui répond, il ignore la réservation. Correction : <code>Invoke-DhcpServerv4FailoverReplication -Name "SIE-DC01-DC02" -Force</code>, ou « Répliquer l'étendue » dans la console, après chaque modification de configuration.</li>
  <li>Le <strong>relais</strong> de la sous-interface G0/0.30 : il doit désigner <strong>les deux partenaires</strong>. Avec <code>show ip interface GigabitEthernet0/0.30</code> ou <code>show running-config interface GigabitEthernet0/0.30</code>, on constate qu'une seule ligne <code>ip helper-address 10.10.10.10</code> existe : les demandes des téléphones n'atteignent jamais SRV-DC02. On ajoute <code>ip helper-address 10.10.10.11</code>.</li>
  <li>Le mode <strong>serveur de secours</strong> (<em>hot standby</em>) : un serveur actif, le partenaire distant ne répondant qu'en cas de panne, avec une réserve d'adresses (5 % par défaut).</li>
</ol>`
    },
    {
      titre: "Configurer et vérifier le relais de l'agence",
      niveau: 2,
      enonce: `
<p>Le poste PC-GRE-004, à l'agence de Grenoble, démarre sans bail. L'agence est reliée au siège par la liaison 10.255.0.0/30 ; RT-GRE-01 porte la passerelle 10.20.20.254 sur son interface G0/0.</p>
<ol>
  <li>Décrivez le trajet du DHCPDISCOVER jusqu'à SRV-DC01 et le retour de l'offre : adresses IP source et destination à chaque tronçon, rôle du champ <code>giaddr</code>, choix de l'étendue par le serveur.</li>
  <li>Écrivez la configuration Cisco IOS complète du relais sur RT-GRE-01, sauvegarde comprise.</li>
  <li>Après configuration, un technicien obtient :
<pre class="terminal">RT-GRE-01# show ip interface GigabitEthernet0/0
GigabitEthernet0/0 is up, line protocol is up
  Internet address is 10.20.20.254/24
  Broadcast address is 255.255.255.255
  Helper addresses are 10.10.10.10</pre>
  Que manque-t-il et quelle en serait la conséquence ?</li>
  <li>Les postes de l'agence n'obtiennent toujours rien ; le journal du serveur ne montre aucune demande venue de 10.20.20.254. Une ACL a été ajoutée sur la liaison inter-sites. Quel flux doit-elle laisser passer ?</li>
  <li>La liaison inter-sites tombe un lundi à 9 h. Que deviennent les postes de l'agence, allumés chaque jour avec un bail de 8 jours ?</li>
  <li>Que se passerait-il si l'étendue GRE-UTILISATEURS n'avait pas été créée sur le serveur ?</li>
</ol>
<p>La sortie de la question 3 est un exemple représentatif, au format de celle du cours.</p>`,
      correction: `
<ol>
  <li>
    <ul>
      <li>PC-GRE-004 diffuse le Discover : <strong>0.0.0.0 vers 255.255.255.255</strong>, port 68 vers 67. La diffusion s'arrête au routeur.</li>
      <li>RT-GRE-01, relais sur G0/0, inscrit <strong><code>giaddr</code> = 10.20.20.254</strong> (l'adresse de l'interface qui a reçu la demande) et envoie le message en <strong>unicast</strong> depuis le port 67 vers 10.10.10.10 (et vers 10.10.10.11), à travers la liaison inter-sites et RT-SIE-01.</li>
      <li>SRV-DC01 choisit l'étendue <strong>d'après le giaddr</strong> : 10.20.20.254 appartient à 10.20.20.0/24, donc GRE-UTILISATEURS. Sans relais, il aurait choisi l'étendue du réseau de sa propre interface.</li>
      <li>L'offre revient en unicast <strong>au relais</strong> (adresse du giaddr), qui la réémet vers le client dans le réseau de l'agence. Vue du poste, l'offre semble venir de 10.20.20.254.</li>
    </ul>
  </li>
  <li>
<pre><code class="lang-cisco">RT-GRE-01# configure terminal
RT-GRE-01(config)# interface GigabitEthernet0/0
RT-GRE-01(config-if)# ip helper-address 10.10.10.10
RT-GRE-01(config-if)# ip helper-address 10.10.10.11
RT-GRE-01(config-if)# end
RT-GRE-01# copy running-config startup-config</code></pre></li>
  <li>Le second serveur, <strong>10.10.10.11</strong>, manque. En fonctionnement normal, cela passe inaperçu ; mais si SRV-DC01 tombe, les demandes de l'agence n'atteignent jamais SRV-DC02, malgré le basculement. Un relais doit désigner les deux partenaires.</li>
  <li>Le flux unicast entre le relais et les serveurs : <strong>UDP port 67 dans les deux sens</strong>, entre 10.20.20.254 et 10.10.10.10 et 10.10.10.11. Une ACL qui ne l'autorise pas bloque toute distribution d'adresses à l'agence, sans aucun message côté postes.</li>
  <li>Les postes ne peuvent plus renouveler leur bail, mais <strong>conservent leur adresse jusqu'à l'expiration</strong> : entre quatre et huit jours pour un poste allumé chaque jour, qui a renouvelé son bail à T1, parfois moins pour un poste resté éteint plusieurs jours. En revanche, un poste arrivant sans bail n'obtient rien. Le bail long donne la marge pour réparer.</li>
  <li>Le serveur recevrait la demande avec un giaddr pour lequel il n'a aucune étendue : il ne répondrait pas, et les postes finiraient en APIPA. Une étendue doit exister pour chaque réseau relayé.</li>
</ol>`
    },
    {
      titre: "Corriger une configuration Kea",
      niveau: 3,
      enonce: `
<p>Un stagiaire prépare un serveur Kea de laboratoire sur une VM Debian 13 dont l'interface s'appelle <code>ens18</code>. Il a copié un exemple trouvé sur un forum et l'a adapté. Le service refuse de démarrer.</p>
<pre><code class="lang-text">{
  "Dhcp4": {
    "interfaces-config": { "interfaces": [ "eth0" ] },
    "lease-database": { "type": "memfile", "persist": true, "name": "/var/lib/kea/kea-leases4.csv" },
    "valid-lifetime": 8,
    "option-data": [
      { "name": "domain-name-servers", "data": "10.10.10.10, 9.9.9.9" },
      { "name": "domain-name", "data": "ad.durand-transports.example" }
    ],
    "subnet4": [
      {
        "subnet": "10.10.20.0/24",
        "pools": [ { "pool": "10.10.20.100 - 10.10.21.200" } ],
        "reservations": [
          { "hw-address": "00:1b:a9:3c:52:e7", "ip-address": "10.10.20.101", "hostname": "imp-sie-expl01" }
        ]
      }
    ]
  }
}</code></pre>
<ol>
  <li>Relevez toutes les erreurs : celles qui empêchent le démarrage et celles qui produiraient une configuration fausse.</li>
  <li>Écrivez le fichier corrigé, sans commentaires, avec la passerelle 10.10.20.254 et une journalisation vers la sortie standard.</li>
  <li>Donnez les commandes qui valident la syntaxe sans démarrer le service, redémarrent le service, suivent son journal et affichent les derniers baux.</li>
  <li>Un collègue propose d'utiliser plutôt <code>isc-dhcp-server</code>, « plus simple ». Que lui répondez-vous ?</li>
</ol>`,
      correction: `
<p><strong>1. Erreurs</strong></p>
<ul>
  <li><strong>Pas d'identifiant d'étendue</strong> (<code>"id"</code>) : obligatoire depuis Kea 2.6 ; les exemples plus anciens qui l'omettent font échouer le démarrage. C'est une première cause du refus de démarrer.</li>
  <li><strong>Interface <code>eth0</code></strong> : la VM utilise <code>ens18</code> ; le serveur n'écouterait pas sur la bonne interface.</li>
  <li><strong>Plage hors du réseau</strong> : <code>10.10.20.100 - 10.10.21.200</code> déborde de 10.10.20.0/24. Kea refuse de démarrer avec une plage qui n'appartient pas au réseau de l'étendue : c'est la seconde erreur bloquante. Il faut <code>10.10.20.100 - 10.10.20.200</code>.</li>
  <li><strong>Durée de bail de 8 secondes</strong> : <code>valid-lifetime</code> s'exprime en secondes ; 8 jours font 691 200 secondes.</li>
  <li><strong>Résolveur public dans l'option 6</strong> : les clients sont des postes du domaine, qui ne doivent utiliser que les contrôleurs de domaine (m09-c01). Il faut 10.10.10.10 et 10.10.10.11.</li>
  <li><strong>Pas de passerelle</strong> : l'option <code>routers</code> manque dans l'étendue ; les clients ne pourraient pas sortir de leur réseau.</li>
</ul>
<p>La réservation de l'imprimante, elle, est correcte.</p>
<p><strong>2. Fichier corrigé</strong></p>
<pre><code class="lang-text">{
  "Dhcp4": {
    "interfaces-config": { "interfaces": [ "ens18" ] },
    "lease-database": { "type": "memfile", "persist": true, "name": "/var/lib/kea/kea-leases4.csv" },
    "valid-lifetime": 691200,
    "option-data": [
      { "name": "domain-name-servers", "data": "10.10.10.10, 10.10.10.11" },
      { "name": "domain-name", "data": "ad.durand-transports.example" }
    ],
    "subnet4": [
      {
        "id": 20,
        "subnet": "10.10.20.0/24",
        "pools": [ { "pool": "10.10.20.100 - 10.10.20.200" } ],
        "option-data": [ { "name": "routers", "data": "10.10.20.254" } ],
        "reservations": [
          { "hw-address": "00:1b:a9:3c:52:e7", "ip-address": "10.10.20.101", "hostname": "imp-sie-expl01" }
        ]
      }
    ],
    "loggers": [ { "name": "kea-dhcp4", "output-options": [ { "output": "stdout" } ], "severity": "INFO" } ]
  }
}</code></pre>
<p><strong>3. Commandes</strong></p>
<pre><code class="lang-bash">sudo kea-dhcp4 -t /etc/kea/kea-dhcp4.conf
sudo systemctl restart kea-dhcp4-server
journalctl -u kea-dhcp4-server -f
sudo tail -n 20 /var/lib/kea/kea-leases4.csv</code></pre>
<p><strong>4. Réponse au collègue</strong> : ISC DHCP n'est plus maintenu par l'ISC depuis fin 2022. Debian 13 fournit encore <code>isc-dhcp-server</code>, mais le paquet a disparu de la version de test qui préparera Debian 14 : une nouvelle installation se fait avec Kea. Savoir lire un <code>dhcpd.conf</code> reste utile pour les serveurs existants.</p>`
    },
    {
      titre: "Quatre pannes de distribution d'adresses",
      niveau: 3,
      enonce: `
<p>Appliquez la méthode de diagnostic côté serveur du cours à chacune des situations suivantes : dites par quoi vous commencez, ce que vous vérifiez et ce que vous corrigez.</p>
<ol>
  <li>Après la réinstallation de SRV-DC02, son service DHCP est démarré mais ne distribue aucune adresse ; l'Observateur d'événements contient un avertissement du service DHCP.</li>
  <li>Le mardi, à 10 h, plus aucun nouvel appareil du Wi-Fi invités n'obtient d'adresse ; les autres VLAN fonctionnent.</li>
  <li>Un vendredi, le routeur de l'agence est remplacé. Le lundi, tout fonctionne. Le mercredi, les postes de l'agence passent un à un en 169.254.x.x. Le service informatique soupçonne une mise à jour Windows déployée le mardi.</li>
  <li>Après un changement de règles sur le pare-feu interne qui sépare le VLAN SERVEURS du routeur, plus aucun VLAN client n'obtient d'adresse, alors que le service DHCP fonctionne et que les étendues ont des adresses libres.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Un seul serveur, tous les VLAN qu'il sert</strong> : on regarde le serveur. Cause : après réinstallation, SRV-DC02 n'est plus <strong>autorisé dans Active Directory</strong> ; un serveur DHCP Windows membre du domaine non autorisé ne distribue rien et le signale dans le journal (« Journaux des applications et des services &gt; Microsoft &gt; Windows &gt; DHCP-Server »). Vérification : <code>Get-DhcpServerInDC</code> ne le liste pas. Correction : <code>Add-DhcpServerInDC -DnsName "srv-dc02.ad.durand-transports.example" -IPAddress 10.10.10.11</code>, puis contrôle de la relation de basculement avec <code>Get-DhcpServerv4Failover</code>.</li>
  <li><strong>Un seul VLAN</strong> : on regarde son étendue. <code>Get-DhcpServerv4ScopeStatistics</code> montre l'étendue 10.10.40.0 utilisée à 100 % ; le journal du serveur signale l'épuisement. Causes possibles : affluence de visiteurs, bail trop long (vérifier qu'il est bien de 2 heures), appareils du personnel rattachés par erreur au réseau invités, voire attaque par épuisement. Correction selon la cause ; à titre préventif, une alerte de supervision au-delà de 90 % d'occupation.</li>
  <li><strong>Un seul site, avec un décalage de plusieurs jours</strong> : c'est la signature de la durée du bail. Les postes ont gardé leur adresse jusqu'à ce qu'ils ne puissent plus la renouveler ; la cause date du vendredi, pas du mardi. Vérification : le journal du serveur ne montre aucune demande de l'agence ; <code>show running-config interface GigabitEthernet0/0</code> sur RT-GRE-01 ne contient aucune ligne <code>ip helper-address</code>. Correction : ajouter le relais vers 10.10.10.10 et 10.10.10.11, sauvegarder, et conserver désormais une configuration de référence des routeurs.</li>
  <li><strong>Tous les VLAN relayés, serveur sain</strong> : on regarde le chemin entre les relais et le serveur. Le relais émet en unicast vers le serveur, en <strong>UDP 67 dans les deux sens</strong> ; la nouvelle règle le bloque. Vérification : journaux du pare-feu (rejets vers 10.10.10.10 et 10.10.10.11 en UDP 67), absence de demandes dans le journal du serveur. Correction : autoriser ce flux entre les adresses des passerelles des VLAN clients et les deux serveurs DHCP.</li>
</ol>
<p><strong>Méthode</strong> : tous les VLAN ou un seul ? puis relais, étendue, journal, filtrage. La question « depuis quand ? », rapprochée de la durée du bail, évite de chercher la cause au mauvais endroit.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle est la différence entre une exclusion et une réservation ?", choix: ["Exclusion : jamais distribuée ; réservation : toujours au même client", "L'exclusion s'applique aux imprimantes, la réservation aux postes", "L'exclusion est permanente, alors que la réservation ne dure que le temps d'un bail de 8 jours", "Aucune, ce sont deux noms du même réglage"], bonne: 0, explication: "Une exclusion empêche le serveur de distribuer une adresse, souvent déjà utilisée en fixe. Une réservation associe une adresse à l'adresse MAC d'un client, qui passe par DHCP mais reçoit toujours la même adresse." },
      { q: "L'imprimante de l'Exploitation, réservée en 10.10.20.101, est remplacée. La nouvelle imprimante prend une adresse quelconque. Pourquoi ?", choix: ["La réservation expire au bout de 8 jours", "Le serveur DHCP doit être autorisé à nouveau", "La réservation suit l'adresse MAC", "L'imprimante a reçu un DHCPNAK"], bonne: 2, explication: "Une réservation est liée à l'adresse MAC du client. Il faut la mettre à jour avec la nouvelle adresse MAC avant de brancher l'appareil de remplacement." },
      { q: "Un serveur DHCP Windows membre du domaine vient d'être installé, mais ne distribue aucune adresse. Que manque-t-il probablement ?", choix: ["Une exclusion", "Son autorisation dans l'annuaire", "L'option 15 définie au niveau du serveur", "Une relation de basculement"], bonne: 1, explication: "Un serveur DHCP Windows membre du domaine non inscrit dans l'annuaire refuse de distribuer des adresses. On l'autorise avec Add-DhcpServerInDC. Les autres réglages n'empêchent pas la distribution." },
      { q: "Les serveurs DNS sont définis au niveau serveur, et l'étendue SIE-WIFI-INVITES définit sa propre option 6. Que reçoivent les invités ?", choix: ["Les deux listes de serveurs DNS, fusionnées", "Les serveurs DNS du niveau serveur", "Aucun serveur DNS, à cause du conflit", "Le résolveur défini dans l'étendue"], bonne: 3, explication: "Les options se règlent au niveau serveur, étendue ou réservation, et le niveau le plus précis l'emporte : l'option 6 de l'étendue remplace celle du serveur pour les invités." },
      { q: "Quelle commande transforme sans faute de frappe le bail de 10.10.20.142 en réservation ?", choix: ["Add-DhcpServerv4ExclusionRange -ScopeId 10.10.20.0 -StartRange 10.10.20.142 -EndRange 10.10.20.142", "Set-DhcpServerv4OptionValue -ScopeId 10.10.20.0 -Router 10.10.20.142", "Get-DhcpServerv4Lease -IPAddress 10.10.20.142 | Add-DhcpServerv4Reservation", "Get-DhcpServerv4ScopeStatistics | Add-DhcpServerv4Reservation"], bonne: 2, explication: "Le pipeline passe le bail, avec son adresse MAC, à Add-DhcpServerv4Reservation. La première commande exclurait l'adresse, la deuxième changerait la passerelle, la dernière transmet des statistiques et non un bail." },
      { q: "En équilibrage de charge 50/50, comment les deux serveurs savent-ils lequel répond à un client ?", choix: ["Par un calcul identique sur l'adresse MAC", "Le premier serveur qui reçoit la demande diffusée lui répond", "Ils alternent une demande sur deux", "Selon le VLAN du client"], bonne: 0, explication: "Chaque partenaire calcule un hachage de l'adresse MAC : chaque client a ainsi un serveur attitré, l'autre ne répondant que si le premier se tait. La réponse ne dépend ni de l'ordre d'arrivée ni du VLAN." },
      { q: "Une réservation est créée sur SRV-DC01, partenaire de basculement de SRV-DC02. Que faut-il faire ?", choix: ["Rien, car la configuration est répliquée en continu avec les baux", "Redémarrer le service DHCP de SRV-DC02", "Recréer la relation de basculement", "Répliquer la configuration vers le partenaire"], bonne: 3, explication: "La réplication automatique ne concerne que les baux. Options, réservations et exclusions doivent être répliquées à la demande, sinon le comportement dépend du serveur qui répond." },
      { q: "SRV-DC01 est arrêté ; SRV-DC02, son partenaire 50/50, est en état « communication interrompue ». Que fait-il ?", choix: ["Il distribue immédiatement toute la plage", "Il renouvelle les baux existants ; nouveaux baux dans sa seule part", "Il cesse toute distribution d'adresses jusqu'au retour de SRV-DC01 en ligne", "Il passe automatiquement en serveur de secours"], bonne: 1, explication: "En communication interrompue, le survivant renouvelle les baux de tous les clients mais ne pioche les nouvelles adresses que dans sa part. Il ne prend toute la plage qu'en état partenaire hors service, une fois le MCLT écoulé." },
      { q: "Quel champ du message DHCP permet au serveur de choisir l'étendue d'un client relayé ?", choix: ["chaddr", "yiaddr", "giaddr", "xid"], bonne: 2, explication: "Le relais inscrit dans giaddr l'adresse de l'interface qui a reçu la demande ; le serveur choisit l'étendue qui contient cette adresse. chaddr est l'adresse MAC du client, yiaddr l'adresse proposée, xid l'identifiant de transaction." },
      { q: "Sur RT-SIE-01, où placer les commandes ip helper-address pour les postes du VLAN 20 ?", choix: ["Sur la sous-interface G0/0.20", "Sur l'interface du VLAN SERVEURS, où se trouve SRV-DC01", "En mode de configuration globale", "Sur le commutateur d'étage, sur le port du poste"], bonne: 0, explication: "Le relais écoute les diffusions sur l'interface du VLAN client : on configure la passerelle de chaque VLAN client, avec les adresses des deux serveurs DHCP." },
      { q: "Un basculement DHCP est en place, mais le relais du VLAN VOIP ne désigne que 10.10.10.10. Que se passe-t-il quand SRV-DC01 tombe ?", choix: ["SRV-DC02 répond quand même, grâce à la réplication permanente des baux", "Le relais redirige automatiquement les demandes vers SRV-DC02", "Les téléphones passent en DHCPINFORM", "Les demandes VOIP n'atteignent plus aucun serveur"], bonne: 3, explication: "Le relais n'envoie les demandes qu'aux adresses configurées : SRV-DC02 ne les reçoit jamais. Un relais doit désigner les deux partenaires du basculement." },
      { q: "Quelle est la situation d'ISC DHCP (isc-dhcp-server) fin 2026 ?", choix: ["Il remplace Kea comme serveur DHCP par défaut de Debian 13", "Il n'est plus maintenu ; Debian 13 le fournit encore", "Il est intégré au noyau Linux", "Il n'existe que sous Windows Server"], bonne: 1, explication: "L'ISC a cessé de maintenir ISC DHCP fin 2022 et oriente vers Kea. Debian 13 fournit encore isc-dhcp-server, absent de la version de test qui préparera Debian 14 : toute nouvelle installation se fait avec Kea." },
      { q: "Le routeur de l'agence a été remplacé vendredi ; les postes passent en APIPA le mercredi suivant. Que vérifiez-vous d'abord ?", choix: ["La mise à jour Windows déployée le mardi sur tous les postes", "Le serveur DNS de l'agence", "Le relais sur le nouveau routeur", "La pile CMOS des postes"], bonne: 2, explication: "Le décalage de plusieurs jours correspond à la durée du bail : les postes ont gardé leur adresse jusqu'à ne plus pouvoir la renouveler. La cause date du remplacement du routeur, dont la configuration a perdu le relais." }
    ]
  },
  tp: {
    titre: "Serveur DHCP Windows, serveur Kea et relais dans Packet Tracer",
    duree: "3 h",
    objectif: "Configurer le serveur DHCP de Windows Server 2025 (étendue, options, exclusion, réservation, baux, journaux), le remplacer par un serveur Kea sur Debian 13, puis mettre en place et observer un relais DHCP entre VLAN dans Cisco Packet Tracer.",
    materiel: [
      "La VM SRV-DC01 (Windows Server 2025 évaluation, non promue) du TP de m09-c03, avec une seconde carte réseau",
      "La VM SRV-LNX01 (Debian 13) du TP de m09-c03, avec une seconde carte réseau et un accès temporaire au réseau NAT pour installer Kea",
      "Les VM clientes Windows 11 et Debian 13 du TP de m09-c04",
      "Un réseau interne VirtualBox nommé LAB-U, qui simule le VLAN UTILISATEURS",
      "Cisco Packet Tracer 8.2 ou plus récent"
    ],
    etapes: [
      { titre: "Préparer le réseau LAB-U", html: `
<p>Les machines virtuelles ne disposent pas de routeur entre réseaux internes : pour cette première partie, le serveur DHCP est donc placé directement dans le réseau des clients, sans relais (le relais est étudié en Packet Tracer à l'étape 8).</p>
<ul>
  <li>SRV-DC01 : seconde carte sur <code>LAB-U</code>, adresse fixe <strong>10.10.20.10/24</strong> (adresse de laboratoire, hors plage) ;</li>
  <li>SRV-LNX01 : seconde carte sur <code>LAB-U</code>, adresse fixe <strong>10.10.20.11/24</strong>, interface désactivée pour l'instant ;</li>
  <li>clients Windows 11 et Debian : une seule carte, sur <code>LAB-U</code>, en DHCP.</li>
</ul>
<p>Avant de couper l'accès NAT de SRV-LNX01, installez le serveur Kea : <code>sudo apt install kea-dhcp4-server</code>, puis arrêtez-le pour qu'il ne démarre pas avant l'étape 7 : <code>sudo systemctl stop kea-dhcp4-server</code>.</p>` },
      { titre: "Installer le rôle DHCP sur SRV-DC01", html: `
<pre><code class="lang-powershell">Install-WindowsFeature -Name DHCP -IncludeManagementTools
netsh dhcp add securitygroups
Restart-Service -Name DHCPServer
Set-ItemProperty -Path "HKLM:&#92;SOFTWARE&#92;Microsoft&#92;ServerManager&#92;Roles&#92;12" -Name ConfigurationState -Value 2</code></pre>
<p>SRV-DC01 n'étant pas encore membre d'un domaine, l'étape d'autorisation dans Active Directory (<code>Add-DhcpServerInDC</code>) ne s'applique pas ici : vous la réaliserez après la promotion du serveur, au module m10. Ouvrez la console <code>dhcpmgmt.msc</code> et repérez le serveur.</p>` },
      { titre: "Créer l'étendue SIE-UTILISATEURS", html: `
<pre><code class="lang-powershell">Set-DhcpServerv4OptionValue -DnsServer 10.10.10.10 -DnsDomain "ad.durand-transports.example" -Force
Add-DhcpServerv4Scope -Name "SIE-UTILISATEURS" -StartRange 10.10.20.100 -EndRange 10.10.20.200 -SubnetMask 255.255.255.0 -LeaseDuration 8.00:00:00 -State Active
Set-DhcpServerv4OptionValue -ScopeId 10.10.20.0 -Router 10.10.20.254
Add-DhcpServerv4ExclusionRange -ScopeId 10.10.20.0 -StartRange 10.10.20.150 -EndRange 10.10.20.150
Get-DhcpServerv4Scope
Get-DhcpServerv4OptionValue
Get-DhcpServerv4OptionValue -ScopeId 10.10.20.0</code></pre>
<p>Le paramètre <code>-Force</code> évite la vérification des serveurs DNS indiqués, qui ne sont pas tous joignables dans ce laboratoire. Repérez dans la console les options de niveau serveur et celles de niveau étendue.</p>` },
      { titre: "Servir les clients et lire les baux", html: `
<p>Sur le client Windows 11 : <code>ipconfig /release</code>, <code>ipconfig /renew</code>, puis <code>ipconfig /all</code>. Sur le client Debian (depuis sa console) : <code>sudo ifdown enp0s3; sudo ifup enp0s3</code> puis <code>ip -4 addr show enp0s3</code>. Vérifiez sur chacun l'adresse, le masque, la passerelle, le DNS, le suffixe et le serveur DHCP (10.10.20.10). Sur SRV-DC01 :</p>
<pre><code class="lang-powershell">Get-DhcpServerv4ScopeStatistics | Select-Object ScopeId, Free, InUse, PercentageInUse
Get-DhcpServerv4Lease -ScopeId 10.10.20.0 | Sort-Object IPAddress | Select-Object IPAddress, ClientId, HostName, LeaseExpiryTime</code></pre>
<p>Retrouvez les deux clients et leurs adresses MAC (préfixe <code>08-00-27</code> sous VirtualBox). Vérifiez que le nombre d'adresses libres tient compte de l'exclusion.</p>` },
      { titre: "Réserver une adresse au client Debian", html: `
<p>Remplacez ci-dessous l'adresse MAC par celle du client Debian relevée à l'étape précédente :</p>
<pre><code class="lang-powershell">Add-DhcpServerv4Reservation -ScopeId 10.10.20.0 -IPAddress 10.10.20.101 -ClientId "08-00-27-aa-bb-cc" -Name "DEB-CLIENT" -Description "Client Debian du laboratoire"
Get-DhcpServerv4Reservation -ScopeId 10.10.20.0</code></pre>
<p>Sur le client Debian, libérez et redemandez l'adresse (<code>sudo ifdown enp0s3; sudo ifup enp0s3</code>) : il doit recevoir 10.10.20.101. Transformez ensuite le bail du client Windows en réservation par le pipeline :</p>
<pre><code class="lang-powershell">Get-DhcpServerv4Lease -ScopeId 10.10.20.0 | Where-Object { $_.IPAddress.IPAddressToString -ne "10.10.20.101" } | Add-DhcpServerv4Reservation
Get-DhcpServerv4Reservation -ScopeId 10.10.20.0</code></pre>` },
      { titre: "Consulter le journal d'audit et sauvegarder", html: `
<p>Ouvrez sur SRV-DC01 le dossier <code>C:&#92;Windows&#92;System32&#92;dhcp</code> et le fichier <code>DhcpSrvLog</code> du jour (par exemple <code>DhcpSrvLog-Mon.log</code> un lundi). Retrouvez les lignes qui concernent vos deux clients (adresse, nom, adresse MAC) et notez leurs codes d'événement. Sauvegardez ensuite la configuration :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path "C:&#92;Sauvegardes" -Force
Export-DhcpServer -File "C:&#92;Sauvegardes&#92;dhcp-srv-dc01.xml" -Leases</code></pre>
<p>Ouvrez le fichier XML et retrouvez-y l'étendue, l'exclusion, la réservation et les baux.</p>` },
      { titre: "Remplacer le serveur Windows par Kea", html: `
<p>Arrêtez le service DHCP de Windows : deux serveurs actifs sur le même réseau sans basculement se feraient concurrence. Sur SRV-DC01 : <code>Stop-Service -Name DHCPServer</code>. Sur SRV-LNX01, activez la carte <code>LAB-U</code> (10.10.20.11, interface <code>enp0s8</code> par exemple : vérifiez avec <code>ip -br link</code>), puis rédigez <code>/etc/kea/kea-dhcp4.conf</code> sur le modèle du cours : interface de LAB-U, bail de 691 200 secondes, DNS 10.10.10.10, suffixe, étendue d'identifiant 20 pour 10.10.20.0/24, plage 10.10.20.100 - 10.10.20.200, passerelle 10.10.20.254, réservation de 10.10.20.101 pour l'adresse MAC du client Debian (au format <code>08:00:27:aa:bb:cc</code>), journalisation vers la sortie standard.</p>
<pre><code class="lang-bash">sudo kea-dhcp4 -t /etc/kea/kea-dhcp4.conf
sudo systemctl restart kea-dhcp4-server
journalctl -u kea-dhcp4-server -f</code></pre>
<p>Laissez le journal défiler et faites renouveler l'adresse des deux clients (sur Windows, <code>ipconfig /release</code> puis <code>/renew</code> pour forcer un nouvel échange complet). Vérifiez que le serveur DHCP indiqué par <code>ipconfig /all</code> est maintenant 10.10.20.11, que le client Debian a retrouvé 10.10.20.101, puis :</p>
<pre><code class="lang-bash">sudo tail -n 20 /var/lib/kea/kea-leases4.csv</code></pre>
<p>Supprimez volontairement la ligne <code>"id": 20,</code>, relancez <code>sudo kea-dhcp4 -t /etc/kea/kea-dhcp4.conf</code> et relevez le message obtenu, puis rétablissez la ligne.</p>` },
      { titre: "Construire le relais dans Packet Tracer", html: `
<p>Les machines virtuelles n'ayant pas de routeur, le relais se pratique dans Packet Tracer, avec un serveur Packet Tracer qui joue le rôle de SRV-DC01. Topologie : un routeur 2911 (RT-SIE-01), un commutateur 2960, un serveur (SRV-DC01, 10.10.10.10/24, passerelle 10.10.10.254) dans le VLAN 10, deux PC dans le VLAN 20 et un PC dans le VLAN 30, tous en DHCP.</p>
<pre><code class="lang-cisco">! Commutateur
vlan 10
 name SERVEURS
vlan 20
 name UTILISATEURS
vlan 30
 name VOIP
interface FastEthernet0/1
 switchport mode access
 switchport access vlan 10
interface range FastEthernet0/2 - 3
 switchport mode access
 switchport access vlan 20
interface FastEthernet0/4
 switchport mode access
 switchport access vlan 30
interface GigabitEthernet0/1
 switchport mode trunk</code></pre>
<pre><code class="lang-cisco">! RT-SIE-01
interface GigabitEthernet0/0
 no shutdown
interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 10.10.10.254 255.255.255.0
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 10.10.20.254 255.255.255.0
 ip helper-address 10.10.10.10
interface GigabitEthernet0/0.30
 encapsulation dot1Q 30
 ip address 10.10.30.254 255.255.255.0
 ip helper-address 10.10.10.10</code></pre>
<p>Sur le serveur, onglet <em>Services</em>, <em>DHCP</em> : activez le service et créez deux pools, l'un pour 10.10.20.0 (passerelle 10.10.20.254, DNS 10.10.10.10, première adresse 10.10.20.100, 101 utilisateurs au plus), l'autre pour 10.10.30.0 (passerelle 10.10.30.254, première adresse 10.10.30.100). Packet Tracer choisit le pool d'après le giaddr, comme un vrai serveur. Sur chaque PC, onglet <em>Desktop</em>, <em>IP Configuration</em>, choisissez DHCP : chaque PC reçoit une adresse de son VLAN.</p>` },
      { titre: "Observer le relais et provoquer la panne", html: `
<p>Passez en mode <em>Simulation</em>, filtrez sur DHCP, puis redemandez une adresse sur un PC du VLAN 20. Suivez les messages : diffusion du PC jusqu'au routeur, puis message unicast du routeur (10.10.20.254) vers 10.10.10.10, et retour. Dans le détail du message relayé, relevez le champ <code>GIADDR</code>. Sur le routeur :</p>
<pre><code class="lang-cisco">show ip interface GigabitEthernet0/0.20
show running-config interface GigabitEthernet0/0.30</code></pre>
<p>Supprimez ensuite le relais du VLAN 30 :</p>
<pre><code class="lang-cisco">configure terminal
interface GigabitEthernet0/0.30
 no ip helper-address 10.10.10.10
end</code></pre>
<p>Redemandez une adresse sur le PC du VLAN 30 : il échoue et prend une adresse APIPA, alors que les PC du VLAN 20 ne sont pas touchés. Rétablissez le relais et vérifiez le retour à la normale. Terminez par <code>copy running-config startup-config</code>.</p>` }
    ],
    verification: [
      "Les deux clients obtiennent du serveur Windows une adresse de la plage avec la passerelle, le DNS et le suffixe attendus",
      "Les statistiques et la liste des baux du serveur Windows sont relevées, exclusion prise en compte",
      "Le client Debian reçoit 10.10.20.101 grâce à sa réservation, et le bail du client Windows est transformé en réservation par le pipeline",
      "Le journal DhcpSrvLog du jour contient les lignes des deux clients et l'export XML est créé",
      "Kea démarre après validation par kea-dhcp4 -t, sert les deux clients (serveur DHCP 10.10.20.11) et ses baux apparaissent dans kea-leases4.csv ; l'erreur provoquée par l'absence d'id est relevée",
      "Dans Packet Tracer, chaque PC reçoit une adresse de son VLAN, le message relayé montre le giaddr de la sous-interface, et la suppression du relais du VLAN 30 provoque une adresse APIPA sur ce seul VLAN"
    ],
    pourAllerPlusLoin: `
<p>Dans Packet Tracer, ajoutez l'agence : un routeur RT-GRE-01 relié à RT-SIE-01 par la liaison 10.255.0.0/30 (siège .1, agence .2), un PC dans 10.20.20.0/24, les routes statiques nécessaires (m08-c02), un relais sur G0/0 de RT-GRE-01 et un troisième pool sur le serveur. Vérifiez que le PC de l'agence obtient une adresse, puis coupez la liaison inter-sites : son adresse reste valide jusqu'à l'expiration du bail, mais un nouveau PC n'obtient rien. Si vous disposez de deux VM Windows Server 2025 promues au module m10, reprenez la commande <code>Add-DhcpServerv4Failover</code> du cours pour créer une relation de basculement et observez la répartition des clients.</p>`
  }
});
