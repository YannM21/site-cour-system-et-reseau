COURSE.registerExos({
  id: "m09-c03",
  exercices: [
    {
      titre: "Une même tâche, deux serveurs",
      niveau: 1,
      enonce: `
<p>Complétez le tableau en indiquant, pour chaque tâche, la commande ou le fichier à utiliser sous Windows Server 2025 et avec BIND 9 sur Debian 13.</p>
<table>
  <thead><tr><th>Tâche</th><th>Windows Server 2025</th><th>BIND 9 (Debian 13)</th></tr></thead>
  <tbody>
    <tr><td>1. Installer le service DNS sur un serveur qui n'est pas contrôleur de domaine</td><td></td><td></td></tr>
    <tr><td>2. Nom du service à surveiller</td><td></td><td></td></tr>
    <tr><td>3. Déclarer une nouvelle zone primaire</td><td></td><td></td></tr>
    <tr><td>4. Régler les redirecteurs</td><td></td><td></td></tr>
    <tr><td>5. Vider le cache du serveur</td><td></td><td></td></tr>
    <tr><td>6. Limiter les transferts de zone</td><td></td><td></td></tr>
    <tr><td>7. Vérifier la configuration avant de la prendre en compte</td><td></td><td></td></tr>
    <tr><td>8. Lire les journaux du service</td><td></td><td></td></tr>
  </tbody>
</table>
<p>Pour la tâche 3, précisez ce qu'il faut faire en plus avec BIND et que Windows fait tout seul quand on modifie ensuite la zone.</p>`,
      correction: `
<table>
  <thead><tr><th>Tâche</th><th>Windows Server 2025</th><th>BIND 9 (Debian 13)</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>Install-WindowsFeature -Name DNS -IncludeManagementTools</code></td><td><code>apt install bind9 bind9-dnsutils</code></td></tr>
    <tr><td>2</td><td>Service <code>DNS</code> (Serveur DNS)</td><td>Unité systemd <code>named</code> (l'ancien nom <code>bind9</code> traîne dans les vieux tutoriels)</td></tr>
    <tr><td>3</td><td><code>Add-DnsServerPrimaryZone</code> ou la console <code>dnsmgmt.msc</code></td><td>Bloc <code>zone</code> dans <code>/etc/bind/named.conf.local</code> et fichier de zone</td></tr>
    <tr><td>4</td><td><code>Set-DnsServerForwarder</code></td><td>Directive <code>forwarders</code> dans <code>named.conf.options</code></td></tr>
    <tr><td>5</td><td><code>Clear-DnsServerCache</code> (ou « Effacer le cache »)</td><td><code>rndc flush</code></td></tr>
    <tr><td>6</td><td><code>Set-DnsServerPrimaryZone -SecureSecondaries</code> ou onglet « Transferts de zone »</td><td>Directive <code>allow-transfer</code></td></tr>
    <tr><td>7</td><td><code>Test-DnsServer</code> et journal « DNS Server » (il n'existe pas d'équivalent exact de <code>named-checkconf</code>)</td><td><code>named-checkconf</code> puis <code>named-checkzone</code></td></tr>
    <tr><td>8</td><td>Observateur d'événements, journal « DNS Server » (<code>Get-WinEvent -LogName "DNS Server"</code>)</td><td><code>journalctl -u named</code></td></tr>
  </tbody>
</table>
<p>Tâche 3 : avec BIND, chaque modification ultérieure du fichier de zone impose d'<strong>incrémenter le numéro de série</strong>, de valider avec <code>named-checkzone</code>, puis de recharger avec <code>rndc reload</code>. Windows incrémente la série automatiquement à chaque modification et prend en compte l'enregistrement immédiatement.</p>`
    },
    {
      titre: "Préparer SRV-DC01 en PowerShell",
      niveau: 2,
      enonce: `
<p>SRV-DC01 vient d'être promu contrôleur de domaine : la zone <code>ad.durand-transports.example</code> existe, intégrée à Active Directory. Rédigez un script PowerShell commenté qui :</p>
<ol>
  <li>crée les zones inverses du VLAN SERVEURS, du VLAN UTILISATEURS du siège et du VLAN utilisateurs de l'agence de Grenoble, intégrées à AD, répliquées vers les serveurs DNS du domaine et en mises à jour dynamiques sécurisées uniquement ;</li>
  <li>crée l'enregistrement A de SRV-SUP01 (10.10.10.40) et de SRV-SAV01 (10.10.10.50), avec leur PTR ;</li>
  <li>crée l'alias <code>supervision</code> vers SRV-SUP01 ;</li>
  <li>règle les redirecteurs vers les résolveurs du fournisseur d'accès (192.0.2.53 et 198.51.100.53), sans repli sur les indications de racine, car le pare-feu n'autorise le DNS sortant que vers ces deux adresses ;</li>
  <li>crée un redirecteur conditionnel répliqué dans toute la forêt pour <code>partenaire-logistique.example</code>, dont le serveur DNS est 192.0.2.10 ;</li>
  <li>affiche pour contrôle la liste des zones et vérifie la résolution inverse de SRV-SUP01.</li>
</ol>
<p>Questions complémentaires : pourquoi l'ordre des étapes 1 et 2 est-il imposé ? Que faut-il encore faire sur SRV-DC02 ?</p>`,
      correction: `
<pre><code class="lang-powershell">$zone = "ad.durand-transports.example"

# 1. Zones inverses : intégrées à AD, étendue Domaine, mises à jour sécurisées uniquement
Add-DnsServerPrimaryZone -NetworkId "10.10.10.0/24" -ReplicationScope "Domain" -DynamicUpdate "Secure"
Add-DnsServerPrimaryZone -NetworkId "10.10.20.0/24" -ReplicationScope "Domain" -DynamicUpdate "Secure"
Add-DnsServerPrimaryZone -NetworkId "10.20.20.0/24" -ReplicationScope "Domain" -DynamicUpdate "Secure"

# 2. Serveurs Linux : enregistrements statiques, PTR créés dans 10.10.10.in-addr.arpa
Add-DnsServerResourceRecordA -ZoneName $zone -Name "srv-sup01" -IPv4Address "10.10.10.40" -CreatePtr
Add-DnsServerResourceRecordA -ZoneName $zone -Name "srv-sav01" -IPv4Address "10.10.10.50" -CreatePtr

# 3. Alias de service
Add-DnsServerResourceRecordCName -ZoneName $zone -Name "supervision" -HostNameAlias "srv-sup01.ad.durand-transports.example"

# 4. Redirecteurs, sans repli sur la racine (le pare-feu l'interdit de toute façon)
Set-DnsServerForwarder -IPAddress "192.0.2.53", "198.51.100.53" -UseRootHint $false

# 5. Redirecteur conditionnel stocké dans AD, répliqué dans la forêt
Add-DnsServerConditionalForwarderZone -Name "partenaire-logistique.example" -MasterServers "192.0.2.10" -ReplicationScope "Forest"

# 6. Contrôles
Get-DnsServerZone | Select-Object ZoneName, ZoneType, IsDsIntegrated, IsReverseLookupZone, DynamicUpdate
Get-DnsServerForwarder
Resolve-DnsName 10.10.10.40 -Server 10.10.10.10 -DnsOnly</code></pre>
<ul>
  <li><code>-NetworkId</code> calcule le nom des zones : <code>10.10.10.in-addr.arpa</code>, <code>20.10.10.in-addr.arpa</code> et <code>20.20.10.in-addr.arpa</code>.</li>
  <li><strong>Ordre imposé</strong> : <code>-CreatePtr</code> ne crée le PTR que si la zone inverse existe déjà. Lancé avant l'étape 1, l'enregistrement A serait créé mais pas son PTR.</li>
  <li>Les enregistrements saisis ainsi sont <strong>statiques</strong> (sans horodatage) : le nettoyage ne les supprimera jamais, ce qui convient à des serveurs.</li>
  <li><code>-UseRootHint $false</code> : avec un pare-feu qui ne laisse sortir le DNS que vers les redirecteurs, le repli sur la racine ne ferait que retarder l'échec.</li>
  <li><strong>Sur SRV-DC02</strong> : les zones, enregistrements et le redirecteur conditionnel stocké dans AD arrivent par la réplication. En revanche, les <strong>redirecteurs</strong> sont un réglage par serveur, non répliqué : il faut relancer <code>Set-DnsServerForwarder</code> sur SRV-DC02, puis vérifier avec <code>Get-DnsServerForwarder</code> et une interrogation directe <code>Resolve-DnsName srv-sup01.ad.durand-transports.example -Server 10.10.10.11 -DnsOnly</code>.</li>
</ul>`
    },
    {
      titre: "Régler le vieillissement et le nettoyage",
      niveau: 2,
      enonce: `
<p>Un technicien a activé le vieillissement sur la zone <code>ad.durand-transports.example</code> avec un intervalle de non-actualisation d'un jour et un intervalle d'actualisation d'un jour, puis il a activé le nettoyage sur SRV-DC01 et sur SRV-DC02, avec un passage par jour. Le bail DHCP des postes du siège est de 8 jours.</p>
<ol>
  <li>Le portable de Lucas Petit (<code>l.petit</code>, Commercial) a rafraîchi son enregistrement dynamique un vendredi à 9 h, puis il a été éteint jusqu'au mardi suivant. À partir de quand son enregistrement devient-il nettoyable ? Quelles conséquences, alors que son bail DHCP est toujours valide ?</li>
  <li>Énoncez la règle de dimensionnement non respectée et proposez des valeurs correctes. Refaites le calcul de la question 1 avec ces valeurs.</li>
  <li>Pourquoi est-il préférable de n'activer le nettoyage que sur un seul serveur ?</li>
  <li>L'enregistrement A de SRV-LNX01, créé à la main, risque-t-il d'être supprimé ? Comment le vérifier dans la console ?</li>
  <li>Écrivez les commandes PowerShell qui appliquent votre correction (zone directe et zone inverse du VLAN UTILISATEURS, nettoyage sur SRV-DC01 seulement) et celles qui la contrôlent.</li>
</ol>`,
      correction: `
<ol>
  <li>Horodatage le vendredi à 9 h ; fin de la non-actualisation le samedi à 9 h ; fin de l'intervalle d'actualisation le <strong>dimanche à 9 h</strong>. Sans rafraîchissement d'ici là (le portable est éteint), l'enregistrement est périmé et le passage de nettoyage suivant le supprime. Conséquences : jusqu'au redémarrage du poste, plus aucune résolution de son nom ; la prise en main à distance et le déploiement de logiciels échouent, alors que l'utilisateur ne remarque rien. Le poste se réenregistrera au démarrage du mardi.</li>
  <li>Règle : <strong>la somme des deux intervalles doit dépasser la durée du bail DHCP</strong>. Ici, 1 + 1 = 2 jours, bien moins que 8. Les valeurs par défaut de <strong>7 + 7 jours</strong> conviennent (14 jours &gt; 8 jours). Nouveau calcul : horodatage le vendredi à 9 h, fin de la non-actualisation le vendredi suivant à 9 h, enregistrement nettoyable seulement à partir du vendredi deux semaines plus tard, à 9 h. Le portable, rallumé le mardi, a largement le temps de rafraîchir son enregistrement.</li>
  <li>Le vieillissement est un réglage de zone, répliqué ; le nettoyage est une tâche de serveur. Un seul serveur suffit à nettoyer la zone, puisque les suppressions sont répliquées. Si un enregistrement disparaît, on sait alors quel serveur l'a supprimé et quand, ce qui facilite l'analyse.</li>
  <li>Non : un enregistrement saisi à la main n'a <strong>pas d'horodatage</strong>, il est statique et le nettoyage ne le supprime jamais. Pour le vérifier : menu « Affichage &gt; Avancé » de la console, puis colonne d'horodatage de l'enregistrement, qui doit être vide (« statique »).</li>
  <li>
<pre><code class="lang-powershell">Set-DnsServerZoneAging -Name "ad.durand-transports.example" -Aging $true -NoRefreshInterval "7.00:00:00" -RefreshInterval "7.00:00:00"
Set-DnsServerZoneAging -Name "20.10.10.in-addr.arpa" -Aging $true -NoRefreshInterval "7.00:00:00" -RefreshInterval "7.00:00:00"

# Sur SRV-DC02 : désactiver le nettoyage
Set-DnsServerScavenging -ScavengingState $false
# Sur SRV-DC01 : un passage tous les 7 jours
Set-DnsServerScavenging -ScavengingState $true -ScavengingInterval "7.00:00:00"

# Contrôles
Get-DnsServerZoneAging -Name "ad.durand-transports.example"
Get-DnsServerZoneAging -Name "20.10.10.in-addr.arpa"
Get-DnsServerScavenging</code></pre>
  <code>Get-DnsServerScavenging</code> est à lancer sur chacun des deux serveurs pour vérifier l'état du nettoyage de chacun.</li>
</ol>`
    },
    {
      titre: "Auditer la configuration d'un serveur BIND",
      niveau: 2,
      enonce: `
<p>Un stagiaire a configuré BIND sur la VM de laboratoire SRV-LNX01 (10.10.10.30). Pour ajouter la seconde zone, il a modifié directement <code>/etc/bind/named.conf</code>. Symptômes : les postes qui utilisent 10.10.10.30 comme serveur DNS n'obtiennent aucune réponse ; la zone inverse n'est jamais chargée ; un scanner de vulnérabilités signale un « résolveur ouvert » et un « transfert de zone autorisé ».</p>
<pre><code class="lang-text">// /etc/bind/named.conf.options
options {
    directory "/var/cache/bind";
    listen-on { 127.0.0.1; };
    listen-on-v6 { none; };
    recursion yes;
    allow-recursion { any; };
    forwarders { 192.0.2.53; 198.51.100.53; };
    forward first;
    dnssec-validation auto;
};

// ajouté à la fin de /etc/bind/named.conf
zone "durand-transports.example" {
    type master;
    file "/etc/bind/db.durand-transports.example";
    allow-transfer { any; };
};
zone "10.10.10.in-addr.arpa" {
    type secondary;
    file "/etc/bind/db.10.10.10";
    primaries { 10.10.10.10; };
};</code></pre>
<ol>
  <li>Relevez chaque erreur, l'effet qu'elle produit et le symptôme qu'elle explique. Quel élément est seulement déprécié, et non bloquant ?</li>
  <li>Réécrivez <code>named.conf.options</code> et <code>named.conf.local</code>. Le seul secondaire légitime de la zone publique est 198.51.100.3.</li>
  <li>Donnez la séquence de commandes qui valide puis applique la nouvelle configuration, et celle qui vérifie le résultat.</li>
</ol>`,
      correction: `
<p><strong>1. Erreurs</strong></p>
<ul>
  <li><code>listen-on { 127.0.0.1; }</code> : <code>named</code> n'écoute que sur la boucle locale, <strong>pas sur 10.10.10.30</strong>. Les postes n'obtiennent aucune réponse. Il faut ajouter l'adresse du serveur.</li>
  <li><code>allow-recursion { any; }</code> : récursion offerte à n'importe quelle adresse, d'où le <strong>résolveur ouvert</strong>, exploitable pour des attaques par amplification. Il faut la limiter aux réseaux internes par une ACL, et faire de même pour <code>allow-query-cache</code>.</li>
  <li><code>allow-transfer { any; }</code> : n'importe qui peut obtenir la zone entière par AXFR. Il faut une interdiction globale (<code>allow-transfer { none; };</code> dans les options) et une ouverture vers le seul secondaire dans la zone.</li>
  <li>Fichier de la zone secondaire dans <code>/etc/bind</code> : <code>named</code> doit écrire la copie reçue par transfert, or le profil AppArmor ne l'autorise qu'à lire <code>/etc/bind</code>. Le transfert échoue et la <strong>zone inverse n'est jamais chargée</strong>. Le fichier doit aller dans <code>/var/cache/bind</code>.</li>
  <li>Modification de <code>named.conf</code> : sous Debian, on ne touche jamais ce fichier, qui ne fait qu'inclure les autres ; les zones se déclarent dans <code>named.conf.local</code>.</li>
  <li><code>type master</code> est <strong>déprécié mais encore accepté</strong> : on le remplace par <code>type primary</code> par propreté, sans que cela explique un symptôme.</li>
</ul>
<p><strong>2. Fichiers corrigés</strong> (et suppression des blocs ajoutés dans <code>named.conf</code>)</p>
<pre><code class="lang-text">// /etc/bind/named.conf.options
acl "interne" {
    10.10.0.0/16;
    10.20.0.0/16;
    localhost;
};

options {
    directory "/var/cache/bind";
    listen-on { 127.0.0.1; 10.10.10.30; };
    listen-on-v6 { none; };
    recursion yes;
    allow-recursion { interne; };
    allow-query-cache { interne; };
    forwarders { 192.0.2.53; 198.51.100.53; };
    forward first;
    dnssec-validation auto;
    allow-transfer { none; };
};</code></pre>
<pre><code class="lang-text">// /etc/bind/named.conf.local
zone "durand-transports.example" {
    type primary;
    file "/etc/bind/db.durand-transports.example";
    allow-transfer { 198.51.100.3; };
    also-notify { 198.51.100.3; };
};

zone "10.10.10.in-addr.arpa" {
    type secondary;
    file "/var/cache/bind/db.10.10.10";
    primaries { 10.10.10.10; };
};</code></pre>
<p><strong>3. Valider, appliquer, vérifier</strong></p>
<pre><code class="lang-bash">sudo named-checkconf
sudo named-checkzone durand-transports.example /etc/bind/db.durand-transports.example
sudo systemctl restart named
sudo journalctl -u named --since "10 min ago"
sudo ss -tulpn | grep ':53 '
dig @10.10.10.30 durand-transports.example SOA +short
dig @10.10.10.30 -x 10.10.10.20 +short
ls -l /var/cache/bind/db.10.10.10</code></pre>
<p><code>named-checkconf</code> ne doit rien afficher. Ici, on redémarre le service plutôt que de lancer <code>rndc reload</code>, car les interfaces d'écoute ont changé. <code>ss</code> doit montrer <code>named</code> sur le port 53 en UDP et en TCP, sur 127.0.0.1 et 10.10.10.30 ; la requête inverse prouve que la zone secondaire a été transférée, à condition que SRV-DC01 autorise le transfert vers 10.10.10.30 (<code>Set-DnsServerPrimaryZone -SecureSecondaries "TransferToSecureServers" -SecondaryServers "10.10.10.30"</code>).</p>`
    },
    {
      titre: "Six incidents sur les serveurs DNS",
      niveau: 3,
      enonce: `
<p>Pour chaque incident, donnez la cause la plus probable, la vérification qui la confirme et la correction.</p>
<ol>
  <li>Depuis le changement de fournisseur d'accès, la navigation est lente « une fois sur deux » pour les postes du siège. SRV-DC01 a été reconfiguré ; personne n'a touché à SRV-DC02.</li>
  <li>Un technicien crée l'enregistrement A d'une nouvelle imprimante avec <code>-CreatePtr</code> dans la zone directe. Le nom se résout, mais <code>nslookup 10.10.20.150</code> ne trouve aucun nom.</li>
  <li>Après une modification de <code>named.conf.options</code>, la commande <code>systemctl status named</code> montre le service en échec.</li>
  <li>Sur la VM BIND, un administrateur ajoute un enregistrement dans la zone publique et lance <code>rndc reload</code>. Le serveur primaire répond la nouvelle valeur, le secondaire 198.51.100.3 ne la connaît toujours pas le lendemain.</li>
  <li>Le lendemain du remplacement de SRV-LNX01, <code>Resolve-DnsName tournees -Server 10.10.10.10 -DnsOnly</code> renvoie la nouvelle adresse et la même commande avec <code>-Server 10.10.10.11</code> l'ancienne.</li>
  <li>Transports Durand est reliée par VPN à un partenaire logistique. Les postes doivent résoudre les noms de son domaine interne <code>partenaire-logistique.example</code>, que les résolveurs d'Internet ne connaissent pas.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Redirecteurs non répliqués.</strong> Les redirecteurs sont un réglage par serveur : SRV-DC02 interroge encore les résolveurs de l'ancien fournisseur, injoignables ou lents. Les postes qui l'interrogent en premier subissent des délais. Vérification : <code>Get-DnsServerForwarder</code> sur chacun des deux serveurs. Correction : <code>Set-DnsServerForwarder</code> sur SRV-DC02, puis vidage de son cache.</li>
  <li><strong>Zone inverse absente.</strong> 10.10.20.150 appartient à <code>20.10.10.in-addr.arpa</code> ; si cette zone n'existe pas, <code>-CreatePtr</code> ne peut rien créer. Vérification : <code>Get-DnsServerZone</code> ne la liste pas. Correction : créer la zone (<code>Add-DnsServerPrimaryZone -NetworkId "10.10.20.0/24" -ReplicationScope "Domain" -DynamicUpdate "Secure"</code>), puis recréer l'enregistrement avec <code>-CreatePtr</code> ou ajouter le PTR à part.</li>
  <li><strong>Erreur de syntaxe dans les options</strong> : BIND refuse alors de démarrer. Vérification : <code>sudo named-checkconf</code> affiche le fichier et la ligne en cause ; <code>sudo journalctl -u named</code> montre le même message. Correction : corriger, valider à nouveau, redémarrer. Prévention : toujours lancer <code>named-checkconf</code> <strong>avant</strong> de recharger ou de redémarrer.</li>
  <li><strong>Numéro de série non incrémenté.</strong> Le primaire sert le fichier modifié, mais le secondaire compare les numéros de série et ne transfère rien tant qu'ils sont égaux. Vérification : <code>dig @198.51.100.2 durand-transports.example SOA +short</code> et la même commande vers 198.51.100.3 affichent le même numéro, malgré le contenu différent. Correction : incrémenter la série, <code>named-checkzone</code>, <code>rndc reload durand-transports.example</code> ; le NOTIFY prévient le secondaire. En dernier recours, <code>rndc retransfer durand-transports.example</code> sur le secondaire force un transfert complet.</li>
  <li><strong>Réplication Active Directory en échec.</strong> L'enregistrement a été modifié sur SRV-DC01 et la zone intégrée à AD ne s'est pas répliquée vers SRV-DC02. Vérification : journal « Directory Service » de SRV-DC02, erreurs de réplication (diagnostic détaillé en m10-c07). Correction : réparer la réplication ; en attendant, corriger l'enregistrement sur SRV-DC02 si l'urgence l'exige. Leçon : toute modification se termine par l'interrogation directe de <strong>chaque</strong> serveur.</li>
  <li><strong>Redirecteur conditionnel.</strong> Une règle « pour <code>partenaire-logistique.example</code>, interroger le serveur DNS du partenaire » : <code>Add-DnsServerConditionalForwarderZone -Name "partenaire-logistique.example" -MasterServers "192.0.2.10" -ReplicationScope "Forest"</code>. Stockée dans AD, elle est répliquée vers SRV-DC02. Vérification : <code>Resolve-DnsName</code> d'un nom du partenaire depuis un poste. Le VPN et le pare-feu doivent laisser passer le DNS, en UDP et en TCP, entre les contrôleurs de domaine et 192.0.2.10.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Pourquoi un serveur DNS doit-il avoir une adresse IP fixe ?", choix: ["Parce que le rôle DNS refuse de s'installer sur une carte en DHCP", "Pour accélérer la réplication Active Directory", "Les clients perdraient son adresse à chaque changement de bail", "Pour pouvoir activer le nettoyage"], bonne: 2, explication: "Les clients connaissent leur serveur DNS par son adresse : si elle change, ils ne le trouvent plus. Le cours ne parle d'aucun refus d'installation, et l'adresse fixe n'a pas de lien avec la réplication ou le nettoyage." },
      { q: "Dans quel ordre configurer les serveurs DNS de la carte réseau de SRV-DC02 ?", choix: ["SRV-DC01 en premier, puis lui-même en second", "Uniquement un résolveur public", "Lui-même seul, par 127.0.0.1", "Le résolveur du fournisseur d'accès, puis SRV-DC01"], bonne: 0, explication: "Microsoft recommande qu'un contrôleur de domaine pointe d'abord vers un autre contrôleur de domaine, puis vers lui-même, pour qu'un serveur isolé au démarrage trouve malgré tout sa zone. Jamais de résolveur public dans la configuration de la carte." },
      { q: "Comment une zone intégrée à Active Directory est-elle répliquée entre SRV-DC01 et SRV-DC02 ?", choix: ["Par un transfert de zone AXFR complet toutes les 15 minutes", "Par la copie manuelle du fichier de zone", "Par un NOTIFY suivi d'un IXFR", "Par la réplication de l'annuaire"], bonne: 3, explication: "Les enregistrements d'une zone intégrée à AD sont des objets de l'annuaire, répliqués par la réplication AD, de façon sécurisée et incrémentale. Les transferts de zone ne servent qu'aux secondaires non Windows." },
      { q: "Quelle étendue de réplication est le choix par défaut pour la zone du domaine ?", choix: ["Legacy : tous les contrôleurs de domaine, même sans rôle DNS", "Domain : les contrôleurs de domaine DNS du domaine", "Custom : une partition d'annuaire personnalisée", "Forest : tous les serveurs DNS de la forêt"], bonne: 1, explication: "Domain réplique la zone vers les contrôleurs de domaine DNS du domaine. Dans une forêt à un seul domaine, Domain et Forest donnent le même résultat ; Legacy n'existe que pour la compatibilité avec Windows 2000." },
      { q: "Un technicien lance Add-DnsServerResourceRecordA -CreatePtr pour 10.10.20.150, mais aucun PTR n'est créé. Quelle est la cause ?", choix: ["Le paramètre -CreatePtr ne fonctionne que dans la console graphique Gestionnaire DNS", "Le nom de l'enregistrement contient un tiret", "Les mises à jour dynamiques sont en mode Secure", "La zone inverse 20.10.10.in-addr.arpa n'existe pas encore"], bonne: 3, explication: "-CreatePtr ne crée le PTR que dans une zone inverse existante : on crée donc les zones inverses d'abord, les enregistrements ensuite. Le mode Secure concerne les mises à jour envoyées par les clients, pas la création par l'administrateur." },
      { q: "Les redirecteurs ont été modifiés sur SRV-DC01. Que faut-il faire pour SRV-DC02 ?", choix: ["Rien, ils sont répliqués par Active Directory", "Les modifier aussi sur SRV-DC02 : réglage par serveur", "Redémarrer SRV-DC01 pour forcer la réplication", "Créer un redirecteur conditionnel pour chaque domaine d'Internet"], bonne: 1, explication: "Les redirecteurs ne sont pas répliqués par l'annuaire : chaque serveur DNS doit être modifié. Un contrôleur de domaine resté sur l'ancienne configuration provoque des lenteurs une requête sur deux." },
      { q: "Quel risque fait courir un serveur DNS exposé sur Internet configuré avec allow-recursion { any; } ?", choix: ["Il devient un résolveur ouvert, utilisable pour des attaques", "Il refuse de charger ses zones primaires", "Il cesse de répondre aux requêtes récursives envoyées par les postes internes du siège", "Il transfère ses zones à tous les serveurs d'Internet"], bonne: 0, explication: "N'importe qui peut lui faire résoudre des noms ; de petites requêtes à adresse source usurpée déclenchent de grosses réponses vers une victime. Le transfert de zone dépend d'allow-transfer, pas d'allow-recursion." },
      { q: "Quelle est la règle de dimensionnement du vieillissement par rapport au DHCP ?", choix: ["L'intervalle de nettoyage doit être égal au bail", "La somme des deux intervalles doit rester inférieure à la moitié de la durée du bail", "Non-actualisation + actualisation doivent dépasser le bail", "Le bail doit dépasser 14 jours"], bonne: 2, explication: "Sinon, un poste éteint quelques jours perd son enregistrement alors que son bail est toujours valide. Avec un bail de 8 jours, les valeurs par défaut de 7 + 7 jours conviennent." },
      { q: "Un enregistrement A créé à la main pour SRV-LNX01 peut-il être supprimé par le nettoyage ?", choix: ["Oui, au bout de 14 jours", "Non, il est statique et sans horodatage", "Oui, si SRV-LNX01 ne le rafraîchit pas", "Non, mais seulement si la zone n'est pas intégrée à AD"], bonne: 1, explication: "Un enregistrement saisi à la main n'a pas d'horodatage : le nettoyage ne le supprime jamais. Seuls les enregistrements dynamiques, horodatés, peuvent être nettoyés. On le vérifie par Affichage, Avancé dans la console." },
      { q: "Sous Debian 13, dans quel fichier déclare-t-on ses zones BIND ?", choix: ["/etc/bind/named.conf", "/etc/bind/named.conf.options", "/var/cache/bind/zones.conf", "/etc/bind/named.conf.local"], bonne: 3, explication: "named.conf ne fait qu'inclure les autres fichiers et ne se modifie pas. named.conf.options contient les options globales (récursion, redirecteurs, écoute), et named.conf.local les zones." },
      { q: "Pourquoi le fichier d'une zone secondaire BIND se place-t-il dans /var/cache/bind et non dans /etc/bind ?", choix: ["Parce que named doit y écrire, et AppArmor ne l'autorise qu'à lire /etc/bind", "Parce que /etc/bind est vidé à chaque redémarrage", "Parce que les fichiers de /etc/bind ne peuvent contenir que des zones inverses", "Parce que rndc ne lit que /var/cache/bind"], bonne: 0, explication: "named réécrit lui-même les zones secondaires et dynamiques ; le profil AppArmor livré par Debian ne lui permet que de lire /etc/bind. Les zones primaires rédigées à la main, elles, restent dans /etc/bind." },
      { q: "Un administrateur a modifié named.conf.options. Que fait-il avant de recharger BIND ?", choix: ["rndc flush", "systemctl stop named", "named-checkconf", "dig +trace"], bonne: 2, explication: "named-checkconf valide la configuration ; une erreur dans les options empêche le service de démarrer. rndc flush vide le cache, arrêter le service interromprait les réponses, et dig +trace teste une résolution." },
      { q: "Dans named.conf.options, que fait forward first ?", choix: ["Il interdit au serveur de repartir de la racine", "Redirecteurs d'abord, racine en recours", "Il transmet uniquement les requêtes des clients de l'ACL", "Il interroge la racine avant les redirecteurs"], bonne: 1, explication: "forward first correspond à -UseRootHint $true sous Windows : les redirecteurs d'abord, la racine en recours. forward only s'interdit ce recours. Les ACL se règlent avec allow-recursion." }
    ]
  },
  tp: {
    titre: "Monter un DNS Windows Server 2025 et un BIND secondaire",
    duree: "2 h 30",
    objectif: "Installer le rôle DNS sur une VM Windows Server 2025, y créer une zone directe et une zone inverse, autoriser le transfert de la zone inverse vers un BIND sur Debian 13, configurer BIND en primaire de la zone publique et en secondaire de la zone inverse, puis vérifier chaque serveur et la redirection conditionnelle entre les deux.",
    materiel: [
      "VM Windows Server 2025 en version d'évaluation, nommée SRV-DC01 (2 Go de RAM, 40 Go de disque), adresse fixe 10.10.10.10/24, serveur DNS 127.0.0.1",
      "VM Debian 13 nommée SRV-LNX01 (1 Go de RAM, 10 Go de disque), adresse fixe 10.10.10.30/24, serveur DNS 10.10.10.10",
      "Réseau interne VirtualBox LAB (ou commutateur privé Hyper-V) ; une carte NAT temporaire sur SRV-LNX01 pour installer les paquets",
      "Le fichier db.durand-transports.example rédigé au TP de m09-c02 (ou la zone publique du cours m09-c02)"
    ],
    etapes: [
      { titre: "Préparer les deux machines", html: `
<p>Sur SRV-LNX01, avec la carte NAT active, installez les paquets, puis désactivez la carte NAT pour ne garder que le réseau LAB :</p>
<pre><code class="lang-bash">sudo apt update
sudo apt install -y bind9 bind9-dnsutils
systemctl status named</code></pre>
<p>Sur SRV-DC01, <strong>prenez un instantané</strong> de la VM avant toute chose : au chapitre m10-c03, vous repartirez de cet instantané pour promouvoir le serveur en contrôleur de domaine, ce qui créera alors une zone intégrée à Active Directory. Dans ce TP, le serveur n'est pas encore contrôleur de domaine : ses zones seront stockées dans des fichiers. Vérifiez que les deux VM se joignent par <code>ping</code>.</p>` },
      { titre: "Installer le rôle DNS et créer les zones sur SRV-DC01", html: `
<pre><code class="lang-powershell">Install-WindowsFeature -Name DNS -IncludeManagementTools
Get-Service -Name DNS

# Hors Active Directory, une zone primaire est stockée dans un fichier (paramètre -ZoneFile)
Add-DnsServerPrimaryZone -Name "ad.durand-transports.example" -ZoneFile "ad.durand-transports.example.dns"
Add-DnsServerPrimaryZone -NetworkId "10.10.10.0/24" -ZoneFile "10.10.10.in-addr.arpa.dns"
Get-DnsServerZone | Select-Object ZoneName, ZoneType, IsDsIntegrated, IsReverseLookupZone, DynamicUpdate</code></pre>
<p>Notez que <code>IsDsIntegrated</code> vaut <code>False</code> et que les mises à jour dynamiques sont désactivées (<code>None</code>) : le mode <code>Secure</code> n'existe que pour les zones intégrées à AD. Ouvrez aussi la console <code>dnsmgmt.msc</code> et retrouvez les deux zones.</p>` },
      { titre: "Créer les enregistrements", html: `
<pre><code class="lang-powershell">$zone = "ad.durand-transports.example"
Add-DnsServerResourceRecordA -ZoneName $zone -Name "srv-dc01" -IPv4Address "10.10.10.10" -CreatePtr
Add-DnsServerResourceRecordA -ZoneName $zone -Name "srv-fic01" -IPv4Address "10.10.10.20" -CreatePtr
Add-DnsServerResourceRecordA -ZoneName $zone -Name "srv-lnx01" -IPv4Address "10.10.10.30" -CreatePtr
Add-DnsServerResourceRecordCName -ZoneName $zone -Name "tournees" -HostNameAlias "srv-lnx01.ad.durand-transports.example"
Get-DnsServerResourceRecord -ZoneName $zone
Get-DnsServerResourceRecord -ZoneName "10.10.10.in-addr.arpa" -RRType "PTR"
Resolve-DnsName tournees.ad.durand-transports.example -Server 10.10.10.10 -DnsOnly</code></pre>
<p>La réponse doit montrer le CNAME puis l'adresse 10.10.10.30. Relevez le numéro de série de la zone inverse :</p>
<pre><code class="lang-powershell">(Get-DnsServerResourceRecord -ZoneName "10.10.10.in-addr.arpa" -RRType "SOA").RecordData.SerialNumber</code></pre>` },
      { titre: "Autoriser le transfert de la zone inverse vers BIND", html: `
<pre><code class="lang-powershell">Set-DnsServerPrimaryZone -Name "10.10.10.in-addr.arpa" -SecureSecondaries "TransferToSecureServers" -SecondaryServers "10.10.10.30" -Notify "NotifyServers" -NotifyServers "10.10.10.30"
Set-DnsServerPrimaryZone -Name "ad.durand-transports.example" -SecureSecondaries "NoTransfer"
Get-DnsServerZone -Name "10.10.10.in-addr.arpa" | Select-Object ZoneName, SecureSecondaries, SecondaryServers, Notify</code></pre>
<p>La zone inverse ne pourra être transférée qu'à SRV-LNX01 ; la zone directe ne pourra l'être à personne. Si le pare-feu de Windows est actif, le rôle DNS ouvre ses règles à l'installation : vérifiez-le dans « Pare-feu Windows Defender avec fonctions avancées de sécurité » (règles « Serveur DNS »).</p>` },
      { titre: "Configurer BIND", html: `
<p>Sur SRV-LNX01, copiez le fichier de zone publique du TP de m09-c02 dans <code>/etc/bind/db.durand-transports.example</code>. Rédigez <code>/etc/bind/named.conf.options</code> comme dans le cours (ACL <code>interne</code>, <code>listen-on { 127.0.0.1; 10.10.10.30; };</code>, récursion réservée à l'ACL, redirecteurs, <code>allow-transfer { none; };</code>), puis <code>/etc/bind/named.conf.local</code> :</p>
<pre><code class="lang-text">zone "durand-transports.example" {
    type primary;
    file "/etc/bind/db.durand-transports.example";
    allow-transfer { 198.51.100.3; };
    also-notify { 198.51.100.3; };
};

zone "10.10.10.in-addr.arpa" {
    type secondary;
    file "/var/cache/bind/db.10.10.10";
    primaries { 10.10.10.10; };
};</code></pre>
<p>Validez puis appliquez :</p>
<pre><code class="lang-bash">sudo named-checkconf
sudo named-checkzone durand-transports.example /etc/bind/db.durand-transports.example
sudo systemctl restart named
sudo journalctl -u named --since "5 min ago" | grep -i -E 'transfer|loaded|error'
ls -l /var/cache/bind/</code></pre>
<p>Le journal doit mentionner le chargement de la zone primaire et le transfert de la zone <code>10.10.10.in-addr.arpa</code> depuis 10.10.10.10 ; le fichier <code>db.10.10.10</code> doit apparaître dans <code>/var/cache/bind</code>. Les redirecteurs, fictifs, ne répondent pas dans le réseau LAB : la résolution des noms d'Internet échouera, c'est attendu.</p>` },
      { titre: "Vérifier chaque serveur directement", html: `
<pre><code class="lang-bash">sudo ss -tulpn | grep ':53 '
dig @10.10.10.30 durand-transports.example SOA +short
dig @10.10.10.30 mail.durand-transports.example +short
dig @10.10.10.30 -x 10.10.10.20 +short
dig @10.10.10.10 10.10.10.in-addr.arpa SOA +short
dig @10.10.10.30 10.10.10.in-addr.arpa SOA +short
dig @10.10.10.10 ad.durand-transports.example AXFR
dig @10.10.10.10 10.10.10.in-addr.arpa AXFR</code></pre>
<p>Attendu : <code>named</code> écoute en UDP et en TCP ; les deux serveurs affichent le même numéro de série pour la zone inverse ; le transfert de la zone directe est refusé (<code>; Transfer failed.</code>) alors que celui de la zone inverse réussit depuis SRV-LNX01, seul serveur autorisé.</p>` },
      { titre: "Modifier la zone et suivre la mise à jour du secondaire", html: `
<p>Sur SRV-DC01, ajoutez deux serveurs :</p>
<pre><code class="lang-powershell">Add-DnsServerResourceRecordA -ZoneName "ad.durand-transports.example" -Name "srv-sup01" -IPv4Address "10.10.10.40" -CreatePtr
Add-DnsServerResourceRecordA -ZoneName "ad.durand-transports.example" -Name "srv-sav01" -IPv4Address "10.10.10.50" -CreatePtr
(Get-DnsServerResourceRecord -ZoneName "10.10.10.in-addr.arpa" -RRType "SOA").RecordData.SerialNumber</code></pre>
<p>Constatez que Windows a incrémenté le numéro de série tout seul. Sur SRV-LNX01, quelques secondes plus tard :</p>
<pre><code class="lang-bash">dig @10.10.10.30 10.10.10.in-addr.arpa SOA +short
dig @10.10.10.30 -x 10.10.10.40 +short
sudo journalctl -u named --since "5 min ago" | grep -i notify</code></pre>
<p>Le NOTIFY envoyé par SRV-DC01 a déclenché le transfert. Si ce n'est pas le cas, forcez-le avec <code>sudo rndc retransfer 10.10.10.in-addr.arpa</code> et cherchez la cause dans le journal.</p>` },
      { titre: "Relier les deux serveurs par un redirecteur conditionnel", html: `
<p>SRV-DC01 doit savoir que la zone <code>durand-transports.example</code> est servie par 10.10.10.30 dans le laboratoire :</p>
<pre><code class="lang-powershell">Add-DnsServerConditionalForwarderZone -Name "durand-transports.example" -MasterServers "10.10.10.30"
Resolve-DnsName www.durand-transports.example -Server 10.10.10.10 -DnsOnly
Show-DnsServerCache | Where-Object HostName -like "*durand-transports*"
Clear-DnsServerCache -Force</code></pre>
<p>La réponse arrive par SRV-DC01, qui a relayé la question vers BIND, puis l'a mise en cache. Le serveur n'étant pas contrôleur de domaine, le redirecteur conditionnel est stocké localement, sans <code>-ReplicationScope</code>. Sur SRV-LNX01, videz de même le cache avec <code>sudo rndc flush</code> et consultez l'état avec <code>sudo rndc status</code>.</p>` },
      { titre: "Provoquer et corriger une erreur de configuration", html: `
<p>Dans <code>/etc/bind/named.conf.options</code>, supprimez le point-virgule qui termine la ligne <code>forward first;</code>, puis :</p>
<pre><code class="lang-bash">sudo named-checkconf
sudo rndc reload
sudo rndc status</code></pre>
<p><code>named-checkconf</code> indique le fichier et la ligne de l'erreur ; relevez le message. Le rechargement échoue, mais le service continue de fonctionner avec l'ancienne configuration, déjà chargée. Remettez le point-virgule, validez à nouveau (aucune sortie) et rechargez. Retenez la séquence : <strong>valider, puis recharger, puis interroger chaque serveur</strong>.</p>` }
    ],
    verification: [
      "Get-DnsServerZone liste la zone directe et la zone inverse, et tournees.ad.durand-transports.example se résout en 10.10.10.30 depuis SRV-DC01",
      "named écoute sur le port 53 en UDP et en TCP sur 127.0.0.1 et 10.10.10.30",
      "Le fichier /var/cache/bind/db.10.10.10 existe et les deux serveurs affichent le même numéro de série pour la zone inverse",
      "Après l'ajout de srv-sup01, la résolution inverse de 10.10.10.40 fonctionne sur SRV-LNX01 sans intervention manuelle (ou après rndc retransfer, cause expliquée)",
      "Le transfert AXFR de la zone directe est refusé, celui de la zone inverse est accepté pour SRV-LNX01 seulement",
      "www.durand-transports.example se résout depuis SRV-DC01 grâce au redirecteur conditionnel vers BIND",
      "L'erreur de syntaxe volontaire est détectée par named-checkconf et la configuration finale est valide"
    ],
    pourAllerPlusLoin: `
<p>Activez le vieillissement sur la zone directe de SRV-DC01 avec les valeurs du cours, puis affichez la zone dans la console avec « Affichage &gt; Avancé » : constatez que vos enregistrements manuels sont statiques. Ensuite, testez la restriction de récursion de BIND : retirez temporairement <code>10.10.0.0/16</code> de l'ACL <code>interne</code>, rechargez, et interrogez depuis SRV-DC01 <code>Resolve-DnsName www.example.com -Server 10.10.10.30 -DnsOnly</code> : la réponse doit être un refus (REFUSED), alors qu'une question sur la zone primaire <code>durand-transports.example</code> reçoit toujours une réponse. Rétablissez l'ACL. Enfin, conservez l'instantané de SRV-DC01 pour le module m10.</p>`
  }
});
