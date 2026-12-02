COURSE.registerExos({
  id: "m08-c05",
  exercices: [
    {
      titre: "Écrire et lire des masques génériques",
      niveau: 1,
      enonce: `
<ol>
  <li>Écrivez, sous la forme attendue dans une ACL (adresse et masque générique, <code>host</code> ou <code>any</code>) :
    <ul>
      <li>a. le serveur de supervision SRV-SUP01 (10.10.10.40) ;</li>
      <li>b. le VLAN 30 VOIP (10.10.30.0/24) ;</li>
      <li>c. la liaison de secours 10.255.0.8/30 ;</li>
      <li>d. le bloc 10.10.20.64/26 ;</li>
      <li>e. tout le siège (10.10.0.0/16) ;</li>
      <li>f. toutes les adresses.</li>
    </ul>
  </li>
  <li>Quelles adresses désigne <code>10.10.20.32 0.0.0.31</code> ?</li>
  <li>Un collègue a écrit <code>deny ip 10.10.20.150 0.0.0.63 any</code> en pensant bloquer les adresses .150 à .213. Qu'a-t-il réellement écrit ?</li>
  <li>On veut désigner les postes de 10.10.20.10 à 10.10.20.40 inclus. Découpez cette plage en blocs alignés et écrivez les entrées correspondantes.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li>a. <code>host 10.10.10.40</code> (équivaut à <code>10.10.10.40 0.0.0.0</code>) ;</li>
      <li>b. <code>10.10.30.0 0.0.0.255</code> ;</li>
      <li>c. <code>10.255.0.8 0.0.0.3</code> ;</li>
      <li>d. <code>10.10.20.64 0.0.0.63</code> (255.255.255.255 moins 255.255.255.192) ;</li>
      <li>e. <code>10.10.0.0 0.0.255.255</code> ;</li>
      <li>f. <code>any</code> (équivaut à <code>0.0.0.0 255.255.255.255</code>).</li>
    </ul>
  </li>
  <li>0.0.0.31 laisse libres les 5 derniers bits : 32 adresses à partir de .32, soit <strong>10.10.20.32 à 10.10.20.63</strong> (le bloc 10.10.20.32/27).</li>
  <li>Un masque générique issu d'un masque de sous-réseau désigne toujours un bloc <strong>aligné</strong>. Les 6 derniers bits de .150 sont ignorés : l'entrée désigne en réalité le bloc dont .150 fait partie, <strong>10.10.20.128 à 10.10.20.191</strong>, et l'IOS peut l'afficher sous la forme <code>10.10.20.128 0.0.0.63</code>. Les adresses .192 à .213 ne sont pas bloquées, et .128 à .149 le sont alors que ce n'était pas voulu. Il faut toujours écrire le début du bloc.</li>
  <li>Cinq blocs alignés :
    <table>
      <thead><tr><th>Bloc</th><th>Adresses</th><th>Écriture</th></tr></thead>
      <tbody>
        <tr><td>10.10.20.10/31</td><td>.10 et .11</td><td><code>10.10.20.10 0.0.0.1</code></td></tr>
        <tr><td>10.10.20.12/30</td><td>.12 à .15</td><td><code>10.10.20.12 0.0.0.3</code></td></tr>
        <tr><td>10.10.20.16/28</td><td>.16 à .31</td><td><code>10.10.20.16 0.0.0.15</code></td></tr>
        <tr><td>10.10.20.32/29</td><td>.32 à .39</td><td><code>10.10.20.32 0.0.0.7</code></td></tr>
        <tr><td>10.10.20.40/32</td><td>.40</td><td><code>host 10.10.20.40</code></td></tr>
      </tbody>
    </table>
  Méthode : partir du début de la plage et prendre à chaque fois le plus grand bloc qui commence à cette adresse (aligné sur sa taille) sans dépasser la fin. Un plan d'adressage pensé pour le filtrage éviterait ce découpage.</li>
</ol>`
    },
    {
      titre: "Faire passer des paquets dans l'ACL des invités",
      niveau: 1,
      enonce: `
<p>L'ACL <code>WIFI-INVITES-IN</code> du cours est appliquée en entrée de G0/0.40 sur RT-SIE-01 :</p>
<pre class="terminal">Extended IP access list WIFI-INVITES-IN
    10 permit udp any any eq bootps
    20 permit icmp 10.10.40.0 0.0.0.255 host 10.10.40.254 echo
    30 deny ip any 10.0.0.0 0.255.255.255
    40 deny ip any 172.16.0.0 0.15.255.255
    50 deny ip any 192.168.0.0 0.0.255.255
    60 permit udp 10.10.40.0 0.0.0.255 any eq domain
    70 permit tcp 10.10.40.0 0.0.0.255 any eq domain
    80 permit tcp 10.10.40.0 0.0.0.255 any eq www
    90 permit tcp 10.10.40.0 0.0.0.255 any eq 443
    100 deny ip any any</pre>
<p>Pour chaque paquet émis dans le VLAN 40, indiquez l'entrée qui décide et le résultat :</p>
<ol>
  <li>Une découverte DHCP : 0.0.0.0, port UDP 68, vers 255.255.255.255, port UDP 67.</li>
  <li>Un ping de 10.10.40.50 vers sa passerelle 10.10.40.254.</li>
  <li>Une requête DNS de 10.10.40.50 vers SRV-DC01 (10.10.10.10), UDP 53.</li>
  <li>Une requête DNS de 10.10.40.50 vers un résolveur public 198.51.100.53, UDP 53.</li>
  <li>Une connexion HTTPS de 10.10.40.50 vers 192.0.2.80, TCP 443.</li>
  <li>Une connexion HTTP/3 de 10.10.40.50 vers 192.0.2.80, UDP 443.</li>
  <li>Une connexion SSH de 10.10.40.50 vers sa passerelle 10.10.40.254, TCP 22.</li>
  <li>Une connexion de 10.10.40.50 vers 192.168.1.1, TCP 80.</li>
  <li>La réponse du serveur 192.0.2.80 (port source 443) vers 10.10.40.50.</li>
</ol>
<p>Enfin, à quoi sert l'entrée 100, puisqu'un refus implicite existe déjà ?</p>`,
      correction: `
<table>
  <thead><tr><th>Paquet</th><th>Entrée</th><th>Résultat</th><th>Commentaire</th></tr></thead>
  <tbody>
    <tr><td>1. DHCP</td><td>10</td><td>Autorisé</td><td>Source et destination <code>any</code> : nécessaire, le client n'a pas encore d'adresse</td></tr>
    <tr><td>2. Ping de la passerelle</td><td>20</td><td>Autorisé</td><td>Placé avant les refus : 10.10.40.254 appartient à 10.0.0.0/8</td></tr>
    <tr><td>3. DNS vers SRV-DC01</td><td>30</td><td>Refusé</td><td>L'entrée 60 n'est jamais lue : la première correspondance décide</td></tr>
    <tr><td>4. DNS public</td><td>60</td><td>Autorisé</td><td>198.51.100.53 n'est dans aucun bloc privé</td></tr>
    <tr><td>5. HTTPS</td><td>90</td><td>Autorisé</td><td></td></tr>
    <tr><td>6. HTTP/3 (QUIC)</td><td>100</td><td>Refusé</td><td>Le navigateur revient automatiquement à HTTPS sur TCP 443 ; ajouter UDP 443 évite ce délai</td></tr>
    <tr><td>7. SSH vers la passerelle</td><td>30</td><td>Refusé</td><td>Une ACL en entrée filtre aussi le trafic destiné au routeur lui-même</td></tr>
    <tr><td>8. 192.168.1.1</td><td>50</td><td>Refusé</td><td>Bloc privé de la RFC 1918</td></tr>
    <tr><td>9. Réponse du Web</td><td>aucune</td><td>Non examinée</td><td>Elle arrive par G0/2 et sort par G0/0.40, où aucune ACL n'est appliquée en sortie</td></tr>
  </tbody>
</table>
<p><strong>Entrée 100</strong> : elle ne change rien au comportement, puisque le refus implicite <code>deny ip any any</code> termine déjà toute ACL. Elle permet en revanche de <strong>compter</strong> les paquets refusés dans <code>show access-lists</code>, ce que le refus implicite, invisible, ne permet pas.</p>`
    },
    {
      titre: "Choisir le type, le routeur, l'interface et le sens",
      niveau: 2,
      enonce: `
<p>Pour chaque besoin de Transports Durand, indiquez le type d'ACL (standard ou étendue), le routeur, l'interface ou les lignes, et le sens, puis justifiez.</p>
<ol>
  <li>Aucun poste de l'agence ni aucun invité ne doit atteindre le VLAN 99 ADMIN ; tout le reste du trafic de l'agence doit continuer de passer.</li>
  <li>Les invités ne doivent atteindre aucune adresse privée, mais naviguer sur le Web.</li>
  <li>L'administration SSH de RT-SIE-01 ne doit être possible que depuis le VLAN 99, quelle que soit l'interface par laquelle arrive la session.</li>
  <li>Les postes de l'agence ne doivent atteindre au siège que les contrôleurs de domaine, le partage de SRV-FIC01 et l'application de SRV-LNX01, mais conserver un accès complet à Internet.</li>
</ol>
<p>Un collègue propose, pour le besoin 4, de placer l'ACL en entrée de G0/1 sur RT-SIE-01, « pour tout centraliser au siège ». Donnez deux objections.</p>`,
      correction: `
<ol>
  <li><strong>Standard</strong> (le critère ne porte que sur la source), sur <strong>RT-SIE-01</strong>, <strong>G0/0.99 en sortie</strong> : c'est l'ACL 50 du cours. Une ACL standard ne voit pas la destination : placée en entrée de RT-GRE-01, « refuser 10.20.0.0/16 » couperait l'agence de tout, serveurs et Internet compris. Au plus près de la destination, seuls les paquets qui entrent dans le VLAN 99 sont examinés. Elle se termine par <code>permit any</code>, sans quoi le refus implicite bloquerait aussi le siège.</li>
  <li><strong>Étendue</strong>, sur <strong>RT-SIE-01</strong>, <strong>G0/0.40 en entrée</strong> : <code>WIFI-INVITES-IN</code>. Elle désigne précisément destinations et ports, donc se place au plus près de la source : le trafic indésirable est détruit dès son entrée.</li>
  <li><strong>Standard</strong> appliquée aux <strong>lignes vty</strong> par <code>access-class ADMIN-VTY in</code> : seule l'adresse source du client compte, quelle que soit l'interface d'arrivée. Sur toutes les lignes virtuelles existantes (vérifier s'il existe un <code>line vty 5 15</code>).</li>
  <li><strong>Étendue</strong>, sur <strong>RT-GRE-01</strong>, <strong>G0/0 en entrée</strong> : <code>AGENCE-IN</code>, au plus près de la source.</li>
</ol>
<p><strong>Objections à la proposition du collègue</strong> :</p>
<ul>
  <li>G0/1 est le lien OSPF entre les sites : une ACL en entrée y filtre aussi les Hello de RT-GRE-01 (protocole 89). Si elle ne les autorise pas explicitement, le voisin est déclaré perdu au bout de 40 secondes au plus. Ce risque n'existe pas sur G0/0 de RT-GRE-01, interface passive.</li>
  <li>Le trafic refusé aurait déjà traversé la liaison inter-sites, qu'il consomme inutilement ; une ACL étendue se place près de la source.</li>
  <li>Elle filtrerait aussi tout ce qui arrive par ce lien, y compris le trafic émis par RT-GRE-01 lui-même, ce qui complique l'écriture et le diagnostic.</li>
</ul>`
    },
    {
      titre: "Dépanner l'ACL des invités écrite par un stagiaire",
      niveau: 2,
      enonce: `
<p>Avant la mise en place de l'ACL du cours, un stagiaire avait écrit sur RT-SIE-01 :</p>
<pre><code class="lang-cisco">ip access-list extended INVITES
 permit tcp any any eq 443
 permit tcp any any eq www
 permit udp 10.10.40.0 0.0.0.255 any eq domain
 deny   ip any 10.0.0.0 0.0.0.255
 deny   ip any 172.16.0.0 0.15.255.255
 deny   ip any 192.168.0.0 0.0.255.255
!
interface GigabitEthernet0/0.40
 ip access-group INVITES out</code></pre>
<p>Résultat : les appareils des invités obtiennent bien une adresse, mais n'affichent aucune page web.</p>
<ol>
  <li>Expliquez ces deux symptômes.</li>
  <li>Le stagiaire corrige le sens (<code>in</code> au lieu de <code>out</code>). Les invités configurés en adresse fixe naviguent, mais il reste trois défauts, dont deux graves pour la sécurité. Lesquels ?</li>
  <li>Proposez une procédure de remplacement sûre, sans période où le VLAN 40 serait ouvert ou totalement coupé.</li>
</ol>`,
      correction: `
<ol>
  <li>Appliquée <strong>en sortie</strong> de G0/0.40, l'ACL examine les paquets qui <strong>entrent dans le VLAN 40</strong>, c'est-à-dire ceux destinés aux invités.
    <ul>
      <li>Les réponses DHCP, elles, passent : elles sont réémises vers les clients par le relais, donc par le routeur lui-même, et une ACL en sortie ne filtre pas le trafic émis par le routeur (section 1 du cours).</li>
      <li>Les réponses web ont le port <strong>source</strong> 443 ou 80 et un port destination aléatoire. Les entrées <code>eq 443</code> et <code>eq www</code>, écrites après la destination, testent le port de <strong>destination</strong> : elles ne correspondent pas, et le refus implicite bloque toutes les réponses.</li>
    </ul>
  </li>
  <li>
    <ul>
      <li><strong>Ordre des entrées</strong> (grave) : <code>permit tcp any any eq 443</code> et <code>eq www</code> sont placées <strong>avant</strong> les refus vers les réseaux privés. La première correspondance décide : un invité atteint SRV-LNX01 en HTTPS, ou tout serveur interne sur les ports 80 et 443. Les refus doivent précéder les autorisations vers <code>any</code>.</li>
      <li><strong>Masque générique faux</strong> (grave) : <code>10.0.0.0 0.0.0.255</code> ne désigne que 10.0.0.0/24, qui n'existe pas chez Transports Durand ; tout le reste de 10.0.0.0/8 (siège, agence, liaisons) n'est pas refusé. Il faut <code>0.255.255.255</code>.</li>
      <li><strong>DHCP non autorisé</strong> : en entrée, la découverte DHCP (de 0.0.0.0 vers 255.255.255.255, UDP 67) tombe dans le refus implicite ; les invités n'obtiennent plus d'adresse. Il faut <code>permit udp any any eq bootps</code> en tête. On peut ajouter les écarts mineurs : pas de DNS sur TCP, pas de ping de la passerelle, pas de refus final explicite pour compter.</li>
    </ul>
  </li>
  <li>Construire la nouvelle ACL <strong>avant</strong> de l'appliquer, sous un autre nom, puis basculer en deux commandes consécutives :
<pre><code class="lang-cisco">ip access-list extended WIFI-INVITES-IN
 permit udp any any eq bootps
 permit icmp 10.10.40.0 0.0.0.255 host 10.10.40.254 echo
 deny   ip any 10.0.0.0 0.255.255.255
 deny   ip any 172.16.0.0 0.15.255.255
 deny   ip any 192.168.0.0 0.0.255.255
 permit udp 10.10.40.0 0.0.0.255 any eq domain
 permit tcp 10.10.40.0 0.0.0.255 any eq domain
 permit tcp 10.10.40.0 0.0.0.255 any eq www
 permit tcp 10.10.40.0 0.0.0.255 any eq 443
 deny   ip any any
exit
interface GigabitEthernet0/0.40
 no ip access-group INVITES out
 ip access-group WIFI-INVITES-IN in
end
show ip interface GigabitEthernet0/0.40
show access-lists WIFI-INVITES-IN</code></pre>
  Vérifier que <code>show ip interface</code> indique <code>Inbound access list is WIFI-INVITES-IN</code> et <code>Outgoing access list is not set</code>, tester depuis un appareil invité (adresse DHCP, Web, refus vers 10.10.10.30) et regarder les compteurs augmenter. Supprimer ensuite l'ancienne liste (<code>no ip access-list extended INVITES</code>), qui n'est plus référencée.</li>
</ol>`
    },
    {
      titre: "Trois incidents après la mise en service des ACL",
      niveau: 3,
      enonce: `
<p>Les ACL du cours sont en service depuis une semaine. Trois incidents sont remontés.</p>
<p><strong>Incident 1</strong> : la supervision SRV-SUP01 (10.10.10.40, VLAN 10) signale tous les postes de l'agence « injoignables », alors que les utilisateurs de Grenoble travaillent normalement. Sur RT-GRE-01 (exemple représentatif) :</p>
<pre class="terminal">RT-GRE-01#show access-lists AGENCE-IN
Extended IP access list AGENCE-IN
    10 permit udp any any eq bootps
    20 permit ip 10.20.20.0 0.0.0.255 host 10.10.10.10 (1250 matches)
    30 permit ip 10.20.20.0 0.0.0.255 host 10.10.10.11 (310 matches)
    40 permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.20 eq 445 (8812 matches)
    50 permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.30 eq 443 (2045 matches)
    60 permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.30 eq www (12 matches)
    70 permit icmp 10.20.20.0 0.0.0.255 10.10.0.0 0.0.255.255 echo (40 matches)
    80 deny ip 10.20.20.0 0.0.0.255 10.10.0.0 0.0.255.255 (5760 matches)
    90 permit ip 10.20.20.0 0.0.0.255 any (25310 matches)</pre>
<p><strong>Incident 2</strong> : un technicien voulait seulement retirer la ligne concernant les invités de l'ACL 50 (devenue redondante). Il a saisi <code>no access-list 50 deny 10.10.40.0 0.0.0.255</code>. Depuis, les postes de l'agence joignent l'hyperviseur SRV-HV01 (10.10.99.10).</p>
<p><strong>Incident 3</strong> : pour « empêcher l'agence d'administrer le routeur du siège », un collègue a appliqué en entrée de G0/1 sur RT-SIE-01 une ACL qui autorise depuis l'agence TCP vers les serveurs, UDP et ICMP. Les tests sont concluants, puis, moins d'une minute plus tard, les postes de Grenoble basculent sur la liaison série de secours, très lente.</p>
<ol>
  <li>Pour chaque incident, expliquez le mécanisme en cause.</li>
  <li>Écrivez les commandes de correction, en utilisant les numéros de séquence quand c'est possible.</li>
  <li>Un technicien du VLAN 99 ne parvient pas non plus à pinguer les postes de l'agence. Combien de barrières bloquent la réponse, et lesquelles ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Incident 1 : ACL sans état.</strong> La requête de SRV-SUP01 arrive aux postes sans être filtrée (elle entre par G0/1 et sort par G0/0, sans ACL en sortie). Mais la <strong>réponse</strong> du poste (ICMP <em>echo-reply</em>, de 10.20.20.x vers 10.10.10.40) entre par G0/0 et traverse <code>AGENCE-IN</code> : l'entrée 70 n'autorise que les requêtes (<code>echo</code>), et l'entrée 80 refuse tout le reste vers 10.10.0.0/16. Le compteur élevé de l'entrée 80 trahit ces réponses refusées. Le routeur ne sait pas que ces paquets répondent à une requête autorisée.</li>
      <li><strong>Incident 2 : <code>no access-list</code> sur une ACL numérotée</strong> supprime <strong>toute</strong> la liste 50, pas une ligne. L'interface G0/0.99 référence toujours <code>ip access-group 50 out</code> ; une liste inexistante laisse <strong>tout passer</strong>, sans avertissement. Seule <code>AGENCE-IN</code> laisse encore passer les pings vers le VLAN 99 : la seconde barrière a disparu.</li>
      <li><strong>Incident 3 : OSPF bloqué.</strong> Les Hello de RT-GRE-01, protocole IP 89, ne sont ni TCP, ni UDP, ni ICMP : refus implicite. Au bout du délai Dead (40 secondes au plus), l'adjacence sur G0/1 tombe ; celle de la liaison série, sans ACL, subsiste, et OSPF fait passer tout le trafic par le secours. Sans liaison de secours, l'agence aurait été totalement coupée.</li>
    </ul>
  </li>
  <li>
<pre><code class="lang-cisco">! Incident 1 : RT-GRE-01, insérer avant le refus (entrée 80)
ip access-list extended AGENCE-IN
 75 permit icmp 10.20.20.0 0.0.0.255 host 10.10.10.40
end

! Incident 2 : RT-SIE-01, recréer la liste complète
configure terminal
access-list 50 remark Protection du VLAN 99 ADMIN
access-list 50 deny   10.20.0.0 0.0.255.255
access-list 50 deny   10.10.40.0 0.0.0.255
access-list 50 permit any
end
show access-lists 50
show ip interface GigabitEthernet0/0.99

! Incident 3 : RT-SIE-01, autoriser OSPF en tête de l'ACL du lien
! (nom de la liste à relever par show ip interface GigabitEthernet0/1)
ip access-list extended &lt;nom-de-l-ACL&gt;
 5 permit ospf any any
end
show ip ospf neighbor</code></pre>
  <ul>
    <li>L'entrée 75 autorise tout ICMP des postes vers SRV-SUP01 seul, donc ses réponses d'écho ; le mot-clé <code>echo-reply</code> permettrait de se limiter aux réponses. Les autres serveurs restent protégés par l'entrée 80.</li>
    <li>Pour retirer une seule ligne d'une ACL numérotée, il fallait passer par ses numéros de séquence (<code>ip access-list standard 50</code>, puis <code>no 20</code>), syntaxe acceptée par les IOS récents. Le cours rappelle que l'entrée des invités reste utile comme seconde barrière : on la conserve.</li>
    <li>Après l'ajout de l'entrée 5, l'adjacence repasse <code>FULL</code> sur G0/1 et le trafic revient sur la liaison principale. Le principe : toute ACL en entrée sur un lien entre routeurs commence par l'autorisation des protocoles de contrôle utilisés sur ce lien. Le besoin initial (protéger l'administration du routeur) relevait d'ailleurs plutôt d'<code>access-class</code> sur les lignes vty.</li>
  </ul>
  </li>
  <li><strong>Deux barrières</strong>, toutes deux liées au caractère sans état des ACL. La réponse du poste de l'agence (de 10.20.20.x vers 10.10.99.x) est d'abord refusée par <code>AGENCE-IN</code> en entrée de G0/0 de RT-GRE-01 (entrée 80) ; si elle passait, elle serait refusée par l'ACL 50 en sortie de G0/0.99 de RT-SIE-01, qui refuse toute source en 10.20.0.0/16 quel que soit le sens de la connexion. Autoriser ce flux d'administration exigerait de modifier les deux listes, de manière ciblée.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Un paquet correspond aux entrées 20 et 40 d'une ACL. Laquelle s'applique ?", choix: ["L'entrée 20, lue en premier", "L'entrée 40, la plus précise", "Celle qui refuse, par sécurité", "Les deux, l'une après l'autre"], bonne: 0, explication: "Les entrées sont lues dans l'ordre de leurs numéros et la première correspondance décide : l'examen s'arrête. D'où la règle d'écrire les entrées des plus précises aux plus générales." },
      { q: "On applique en entrée d'une interface une ACL qui ne contient que deux entrées deny. Quel est l'effet ?", choix: ["Seuls les deux flux désignés sont bloqués", "L'ACL est ignorée car elle n'a pas de permit", "Tout le trafic entrant est bloqué", "Seul le trafic destiné au routeur est bloqué"], bonne: 2, explication: "Le refus implicite final bloque tout ce qui n'a correspondu à aucune entrée. Sans permit, plus rien ne passe : c'est pourquoi l'ACL 50 se termine par permit any." },
      { q: "Quel masque générique désigne le VLAN 30, 10.10.30.0/24 ?", choix: ["255.255.255.0", "0.0.0.255", "0.0.255.255", "0.0.0.63"], bonne: 1, explication: "Le masque générique s'obtient en retranchant le masque de sous-réseau de 255.255.255.255 : 0.0.0.255. 255.255.255.0 est le masque de sous-réseau, que l'ACL interpréterait tout autrement." },
      { q: "À quoi équivaut host 10.10.10.30 dans une ACL ?", choix: ["10.10.10.30 255.255.255.255", "10.10.10.0 0.0.0.255", "10.10.10.30 255.255.255.0", "10.10.10.30 0.0.0.0"], bonne: 3, explication: "host désigne une seule adresse : tous les bits doivent correspondre, d'où le masque générique 0.0.0.0. any équivaut à 0.0.0.0 255.255.255.255." },
      { q: "Quelles plages de numéros désignent une ACL standard numérotée ?", choix: ["100 à 199 et 2000 à 2699", "1 à 99 et 1300 à 1999", "1 à 199", "200 à 299"], bonne: 1, explication: "Les ACL standard portent les numéros 1 à 99 et 1300 à 1999 ; les ACL étendues 100 à 199 et 2000 à 2699." },
      { q: "Où place-t-on une ACL standard, et pourquoi ?", choix: ["Près de la destination, car elle ne voit que la source", "Près de la source, pour détruire le trafic au plus tôt", "Sur le lien OSPF, pour tout centraliser", "Sur toutes les interfaces du routeur"], bonne: 0, explication: "Ne voyant pas la destination, une ACL standard placée près de la source bloquerait la source vers toutes les destinations. Près de la destination, seuls les paquets qui entrent dans le réseau protégé sont examinés. C'est l'ACL étendue qui se place près de la source." },
      { q: "Quelle commande applique l'ACL ADMIN-VTY aux sessions d'administration à distance d'un routeur ?", choix: ["ip access-group ADMIN-VTY in, sur chaque interface", "access-list ADMIN-VTY vty", "access-class ADMIN-VTY in, sous line vty", "ip access-group ADMIN-VTY out, sous line vty"], bonne: 2, explication: "access-class applique une ACL standard aux lignes vty : seule l'adresse source du client compte, quelle que soit l'interface d'arrivée. ip access-group s'applique aux interfaces." },
      { q: "Une ACL est appliquée en sortie d'une interface. Quel trafic ne filtre-t-elle pas ?", choix: ["Le trafic routé qui sort par cette interface", "Le trafic ICMP qui traverse le routeur", "Le trafic TCP qui traverse le routeur", "Le trafic émis par le routeur lui-même"], bonne: 3, explication: "Une ACL en sortie ne filtre pas le trafic généré par le routeur. À l'inverse, une ACL en entrée filtre aussi le trafic destiné au routeur : Hello des voisins, sessions SSH, pings de la passerelle." },
      { q: "Après l'application d'une ACL d'entrée sur le VLAN des invités, plus aucun appareil n'obtient d'adresse. Quelle entrée manque probablement en tête de liste ?", choix: ["permit udp any any eq bootps", "permit tcp any any eq 443", "permit icmp any any echo", "deny ip any 10.0.0.0 0.255.255.255"], bonne: 0, explication: "La découverte DHCP part de 0.0.0.0 vers 255.255.255.255, port UDP 67 (bootps) : il faut l'autoriser avec source et destination any, avant les refus vers les réseaux privés." },
      { q: "Quarante secondes environ après l'application d'une ACL en entrée sur un lien entre routeurs, le voisin OSPF disparaît. Que faut-il ajouter en tête de l'ACL ?", choix: ["permit tcp any any eq 89", "permit udp any any eq 89", "permit icmp any any", "permit ospf any any"], bonne: 3, explication: "OSPF est transporté directement dans IP (protocole 89), ni dans TCP ni dans UDP. Les Hello tombent dans le refus implicite et le voisin expire au bout du délai Dead : il faut autoriser le protocole ospf." },
      { q: "Un technicien saisit no access-list 50 deny 10.10.40.0 0.0.0.255 pour retirer une ligne. Que se passe-t-il ?", choix: ["Seule cette ligne est supprimée", "Toute la liste 50 disparaît et tout passe", "La commande est refusée", "La liste 50 bloque désormais tout le trafic"], bonne: 1, explication: "Sur une ACL numérotée en mode global, no access-list supprime toute la liste. Une ACL inexistante mais référencée par ip access-group laisse passer tout le trafic, sans avertissement. On modifie par numéros de séquence." },
      { q: "À quels segments TCP correspond le mot-clé established d'une ACL étendue ?", choix: ["Aux segments SYN d'ouverture de connexion", "À tous les segments d'un serveur web", "Aux segments portant ACK ou RST", "Aux segments chiffrés"], bonne: 2, explication: "established correspond aux segments qui portent ACK ou RST, donc appartenant à une connexion déjà ouverte. C'est une approximation grossière du filtrage à états, qu'un pare-feu réalise correctement." },
      { q: "Depuis la mise en place d'AGENCE-IN sur RT-GRE-01, la supervision du siège ne parvient plus à pinguer les postes de l'agence. Pourquoi ?", choix: ["Les postes de l'agence refusent les pings", "Les requêtes de la supervision sont refusées en sortie de G0/0", "OSPF ne connaît plus le réseau de l'agence", "L'ACL, sans état, refuse les réponses des postes"], bonne: 3, explication: "AGENCE-IN examine les paquets qui entrent par G0/0, donc les réponses des postes. Seuls les echo (requêtes) vers 10.10.0.0/16 sont autorisés ; les echo-reply tombent dans le deny suivant. Une ACL ne sait pas qu'un paquet répond à une requête autorisée." },
      { q: "Quelle commande indique quelle ACL est appliquée sur G0/0.40, et dans quel sens ?", choix: ["show access-lists", "show ip interface GigabitEthernet0/0.40", "show running-config | include access-list", "show ip route"], bonne: 1, explication: "show ip interface affiche les lignes Inbound access list et Outgoing access list. show access-lists montre le contenu et les compteurs des ACL, mais pas où elles sont appliquées." }
    ]
  },
  tp: {
    titre: "Filtrer les flux du siège et de l'agence par des ACL dans Packet Tracer",
    duree: "2 h 30",
    objectif: "Mettre en place sur la maquette siège-agence de Transports Durand l'ACL standard du VLAN 99, l'ACL étendue des invités, l'ACL de l'agence et la protection SSH des routeurs, vérifier chaque flux dans les deux sens en tenant compte du caractère sans état des ACL, puis reproduire et corriger deux pannes classiques.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Trois routeurs 2911 (RT-SIE-01, RT-GRE-01, FW-SIE-01 simulé) et deux commutateurs 2960 (SW-SIE-01, commutateur de l'agence)",
      "Serveurs : SRV-FIC01 (10.10.10.20) et SRV-LNX01 (10.10.10.30) avec le service HTTP actif, WEB-EXT (198.51.100.80) avec les services HTTP et DNS",
      "PC : SRV-SUP01 (un PC qui joue la supervision, 10.10.10.40), PC-SIE-012, PC-INVITE (VLAN 40), PC-ADM (VLAN 99), PC-GRE-003"
    ],
    etapes: [
      { titre: "Construire la maquette de départ", html: `
<pre class="schema">
 VLAN 10 : SRV-FIC01 .20, SRV-LNX01 .30, SRV-SUP01 .40       VLAN 20 : PC-SIE-012 10.10.20.112
 VLAN 40 : PC-INVITE 10.10.40.50 (DNS 198.51.100.80)          VLAN 99 : PC-ADM 10.10.99.20
                 |  (ports d'accès de SW-SIE-01, trunk Gi0/2)
           G0/0 (sous-interfaces .10 .20 .40 .99 en .254) RT-SIE-01 G0/1 10.255.0.1 ──── 10.255.0.2 G0/1 RT-GRE-01 G0/0 10.20.20.254 ── SW ── PC-GRE-003 10.20.20.13
                                                          G0/2 10.255.0.5
                                                            |
                                                          G0/0 10.255.0.6 FW-SIE-01 G0/1 198.51.100.1 ── WEB-EXT 198.51.100.80
</pre>
<p>Reprenez la configuration du routeur sur un bâton du TP m08-c03 (sans le VLAN 30, inutile ici) et l'OSPF du TP m08-c04, sans la liaison série. Récapitulatif du routage : OSPF zone 0 sur RT-SIE-01 (RID 1.1.1.1 ; <code>network 10.10.0.0 0.0.255.255 area 0</code>, <code>network 10.255.0.0 0.0.0.3 area 0</code> ; sous-interfaces passives ; <code>default-information originate</code>) et RT-GRE-01 (RID 2.2.2.2 ; réseaux 10.20.20.0/24 et 10.255.0.0/30 ; G0/0 passive) ; sur RT-SIE-01, <code>ip route 0.0.0.0 0.0.0.0 10.255.0.6</code> et <code>ip route 10.0.0.0 255.0.0.0 Null0</code> ; sur FW-SIE-01 (routeur sans traduction d'adresses), <code>ip route 10.0.0.0 255.0.0.0 10.255.0.5</code>. Sur WEB-EXT, activez HTTP et créez dans le service DNS l'enregistrement <code>web.example</code> vers 198.51.100.80.</p>
<p>Avant toute ACL, vérifiez que tout communique : depuis PC-GRE-003, PC-INVITE et PC-ADM, pinguez SRV-LNX01, PC-ADM ou PC-GRE-003 et 198.51.100.80, et ouvrez <code>http://web.example</code> dans le navigateur de PC-INVITE.</p>` },
      { titre: "Protéger le VLAN 99 par l'ACL standard 50", html: `
<pre><code class="lang-cisco">! RT-SIE-01
access-list 50 deny   10.20.0.0 0.0.255.255
access-list 50 deny   10.10.40.0 0.0.0.255
access-list 50 permit any
interface GigabitEthernet0/0.99
 ip access-group 50 out</code></pre>
<p>Testez et notez le résultat attendu de chaque cas :</p>
<table>
  <thead><tr><th>Test</th><th>Attendu</th><th>Pourquoi</th></tr></thead>
  <tbody>
    <tr><td>PC-SIE-012 : <code>ping 10.10.99.20</code></td><td>Réussi</td><td>Source du siège, entrée 30</td></tr>
    <tr><td>PC-GRE-003 : <code>ping 10.10.99.20</code></td><td>Échec</td><td>Requête refusée par l'entrée 10</td></tr>
    <tr><td>PC-INVITE : <code>ping 10.10.99.20</code></td><td>Échec</td><td>Requête refusée par l'entrée 20</td></tr>
    <tr><td>PC-ADM : <code>ping 10.20.20.13</code></td><td>Échec</td><td>La requête part, mais la <strong>réponse</strong>, de source 10.20.20.13, est refusée en entrant dans le VLAN 99 : l'ACL est sans état</td></tr>
  </tbody>
</table>
<p>Relevez les compteurs avec <code>show access-lists</code> et l'application avec <code>show ip interface GigabitEthernet0/0.99</code> (lignes <code>Outgoing access list</code> et <code>Inbound access list</code>).</p>` },
      { titre: "Isoler les invités avec WIFI-INVITES-IN", html: `
<pre><code class="lang-cisco">! RT-SIE-01
ip access-list extended WIFI-INVITES-IN
 permit udp any any eq bootps
 permit icmp 10.10.40.0 0.0.0.255 host 10.10.40.254 echo
 deny   ip any 10.0.0.0 0.255.255.255
 deny   ip any 172.16.0.0 0.15.255.255
 deny   ip any 192.168.0.0 0.0.255.255
 permit udp 10.10.40.0 0.0.0.255 any eq domain
 permit tcp 10.10.40.0 0.0.0.255 any eq domain
 permit tcp 10.10.40.0 0.0.0.255 any eq www
 permit tcp 10.10.40.0 0.0.0.255 any eq 443
 deny   ip any any
exit
interface GigabitEthernet0/0.40
 ip access-group WIFI-INVITES-IN in</code></pre>
<p>Depuis PC-INVITE : <code>ping 10.10.40.254</code> réussit ; <code>ping 10.10.10.30</code> échoue (entrée 30) ; le navigateur affiche <code>http://web.example</code> (résolution DNS par l'entrée 60, page par l'entrée 80) ; <code>ping 198.51.100.80</code> échoue (entrée 100 : seul le ping de la passerelle est permis). Depuis PC-SIE-012, <code>ping 10.10.40.50</code> échoue aussi : la réponse de l'invité vers 10.10.20.112 est refusée par l'entrée 30. Après chaque test, relancez <code>show access-lists WIFI-INVITES-IN</code> et repérez l'entrée dont le compteur a augmenté ; remettez les compteurs à zéro avec <code>clear access-list counters</code> si nécessaire.</p>` },
      { titre: "Filtrer les flux de l'agence avec AGENCE-IN", html: `
<pre><code class="lang-cisco">! RT-GRE-01
ip access-list extended AGENCE-IN
 permit udp any any eq bootps
 permit ip 10.20.20.0 0.0.0.255 host 10.10.10.10
 permit ip 10.20.20.0 0.0.0.255 host 10.10.10.11
 permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.20 eq 445
 permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.30 eq 443
 permit tcp 10.20.20.0 0.0.0.255 host 10.10.10.30 eq www
 permit icmp 10.20.20.0 0.0.0.255 10.10.0.0 0.0.255.255 echo
 deny   ip 10.20.20.0 0.0.0.255 10.10.0.0 0.0.255.255
 permit ip 10.20.20.0 0.0.0.255 any
exit
interface GigabitEthernet0/0
 ip access-group AGENCE-IN in</code></pre>
<table>
  <thead><tr><th>Test depuis PC-GRE-003</th><th>Attendu</th><th>Entrée qui décide</th></tr></thead>
  <tbody>
    <tr><td>Navigateur <code>http://10.10.10.30</code></td><td>Page affichée</td><td>60 (www)</td></tr>
    <tr><td>Navigateur <code>http://10.10.10.20</code></td><td>Échec</td><td>80 : seul le port 445 est permis vers SRV-FIC01</td></tr>
    <tr><td><code>ping 10.10.10.30</code></td><td>Réussi</td><td>70 (echo)</td></tr>
    <tr><td><code>ping 10.10.99.20</code></td><td>Échec</td><td>Autorisé par 70, mais refusé par l'entrée 10 de l'ACL 50 au siège</td></tr>
    <tr><td>Navigateur <code>http://198.51.100.80</code></td><td>Page affichée</td><td>90 (Internet)</td></tr>
  </tbody>
</table>
<p>Vérifiez que l'adjacence OSPF reste <code>FULL</code> : l'ACL est appliquée sur G0/0, interface passive, et non sur le lien entre routeurs.</p>` },
      { titre: "Corriger la supervision de l'agence", html: `
<p>Depuis SRV-SUP01 (10.10.10.40), lancez <code>ping 10.20.20.13</code> : il échoue, alors que la requête n'est filtrée nulle part. Expliquez-le avec les compteurs de <code>show access-lists AGENCE-IN</code> sur RT-GRE-01 (l'entrée 80 augmente à chaque réponse refusée). Corrigez en insérant une entrée avant le refus :</p>
<pre><code class="lang-cisco">ip access-list extended AGENCE-IN
 75 permit icmp 10.20.20.0 0.0.0.255 host 10.10.10.40</code></pre>
<p>Relancez le ping : il réussit. Si votre version de Packet Tracer n'accepte pas le numéro de séquence, retirez l'ACL de l'interface (<code>no ip access-group AGENCE-IN in</code>), supprimez-la (<code>no ip access-list extended AGENCE-IN</code>), recréez-la avec la nouvelle entrée juste avant le <code>deny</code>, puis réappliquez-la. Notez la méthode employée.</p>` },
      { titre: "Réserver l'administration SSH au VLAN 99", html: `
<p>Sur RT-SIE-01 (la configuration de SSH est détaillée en m07-c02 ; choisissez un mot de passe robuste de votre choix) :</p>
<pre><code class="lang-cisco">ip domain-name durand-transports.example
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
username adm.dupont privilege 15 secret &lt;mot-de-passe-robuste&gt;
ip access-list standard ADMIN-VTY
 permit 10.10.99.0 0.0.0.255
exit
line vty 0 4
 login local
 transport input ssh
 access-class ADMIN-VTY in</code></pre>
<p>Si <code>line vty 5 15</code> existe (<code>show running-config</code>), appliquez-lui la même configuration. Depuis PC-ADM, <code>ssh -l adm.dupont 10.10.99.254</code> ouvre une session ; depuis PC-SIE-012, <code>ssh -l adm.dupont 10.10.20.254</code> est refusé. Faites de même sur RT-GRE-01, puis, depuis PC-ADM, ouvrez une session SSH vers 10.255.0.2 (réussie) puis vers 10.20.20.254 (échec). Expliquez cette différence : la réponse du routeur part avec l'adresse visée comme source, et l'ACL 50 refuse en entrée du VLAN 99 toute source en 10.20.0.0/16.</p>` },
      { titre: "Panne 1 : une ACL qui bloque OSPF", html: `
<p>Sur RT-SIE-01, reproduisez le cas réel du cours :</p>
<pre><code class="lang-cisco">ip access-list extended TEST-LIAISON
 permit tcp any any
 permit udp any any
 permit icmp any any
exit
interface GigabitEthernet0/1
 ip access-group TEST-LIAISON in</code></pre>
<p>Lancez plusieurs fois <code>show ip ospf neighbor</code> : le voisin disparaît au bout de 40 secondes au plus, puis l'agence perd tout accès (ici, aucune liaison de secours). Corrigez en insérant <code>5 permit ospf any any</code> dans TEST-LIAISON (ou par la méthode de repli de l'étape 5), vérifiez le retour à <code>FULL</code>, puis retirez cette ACL de test (<code>no ip access-group TEST-LIAISON in</code>).</p>` },
      { titre: "Panne 2 : la liste numérotée effacée", html: `
<p>Sur RT-SIE-01, saisissez <code>no access-list 50 deny 10.10.40.0 0.0.0.255</code>, puis <code>show access-lists</code> : la liste 50 a entièrement disparu, alors que <code>show ip interface GigabitEthernet0/0.99</code> indique toujours <code>Outgoing access list is 50</code>. Depuis PC-GRE-003, <code>ping 10.10.99.20</code> réussit désormais : le filtrage a disparu sans avertissement. Recréez les trois lignes de l'ACL 50, vérifiez que le ping échoue de nouveau, puis enregistrez la configuration des trois routeurs.</p>` }
    ],
    verification: [
      "PC-GRE-003 et PC-INVITE n'atteignent pas le VLAN 99 ; PC-SIE-012 l'atteint ; l'échec du ping de PC-ADM vers l'agence est expliqué par le caractère sans état de l'ACL 50",
      "PC-INVITE obtient le Web par nom (web.example) et pingue sa passerelle, mais n'atteint aucune adresse privée ni le ping vers Internet ; les compteurs confirment l'entrée qui décide",
      "PC-GRE-003 atteint SRV-LNX01 en HTTP et Internet, pas SRV-FIC01 en HTTP ; l'adjacence OSPF reste FULL",
      "SRV-SUP01 pingue PC-GRE-003 après l'insertion de l'entrée 75",
      "SSH vers RT-SIE-01 possible seulement depuis le VLAN 99 ; la différence entre 10.255.0.2 et 10.20.20.254 pour RT-GRE-01 est expliquée",
      "La panne OSPF due à TEST-LIAISON et l'effacement de la liste 50 sont reproduits, expliqués et corrigés"
    ],
    pourAllerPlusLoin: `
<p>Les navigateurs récents tentent d'abord HTTP/3 sur UDP 443 : ajoutez dans <code>WIFI-INVITES-IN</code> une entrée qui l'autorise juste avant le refus final, en utilisant un numéro de séquence, puis renumérotez la liste de 10 en 10 avec <code>ip access-list resequence WIFI-INVITES-IN 10 10</code> si votre version l'accepte. Réfléchissez ensuite à la limite des ACL sans état : écrivez une entrée qui permettrait aux postes du VLAN 99 d'administrer les postes de l'agence par le bureau à distance (TCP 3389) tout en refusant les connexions initiées depuis l'agence, à l'aide du mot-clé <code>established</code>. Pourquoi le cours qualifie-t-il cette solution d'approximation grossière, et quel équipement le fait correctement (m13-c03) ?</p>`
  }
});
