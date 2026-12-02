COURSE.registerChapter({
  id: "m06-c05",
  objectifs: [
    "Expliquer pourquoi la traduction d'adresses existe et décrire la réécriture d'un paquet à l'aller et au retour",
    "Distinguer NAT statique, NAT dynamique et PAT (surcharge), et choisir le mode adapté à un besoin",
    "Lire une table de traduction et utiliser le vocabulaire Cisco inside local, inside global, outside local, outside global",
    "Expliquer la redirection de port (DNAT) qui publie un serveur interne sur une adresse publique",
    "Configurer un PAT et une redirection de port en Cisco IOS et les vérifier avec les commandes show",
    "Identifier les limites du NAT : protocoles sensibles, traçabilité, double NAT et CGNAT"
  ],
  prerequis: [
    "Chapitre m06-c01 : adresses privées RFC 1918, adresses publiques, CGNAT",
    "Chapitre m06-c02 : masque générique (wildcard)",
    "Chapitre m05-c05 : ports TCP et UDP, sockets, ports éphémères"
  ],
  cours: `
<h2>Introduction : cinquante salariés, une seule adresse publique</h2>
<p>Au chapitre m06-c01, vous avez vu que les adresses privées (<code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>) ne sont jamais routées sur Internet. Pourtant, chaque poste de Transports Durand consulte des sites web, reçoit des mises à jour et joint des services en ligne. Le mécanisme qui rend cela possible est la <strong>traduction d'adresses réseau</strong> (<em>Network Address Translation</em>, NAT) : à la frontière entre le réseau interne et Internet, un équipement remplace l'adresse privée de chaque paquet sortant par une adresse publique, puis fait l'opération inverse sur les réponses.</p>
<p>Le NAT est partout : dans la box de chaque particulier, dans le pare-feu de chaque PME, chez les opérateurs mobiles. Le technicien le rencontre dès qu'il faut publier un serveur, dépanner une téléphonie qui « coupe le son dans un sens », faire fonctionner un VPN ou retrouver quel poste a visité un site à une heure donnée. Ce chapitre explique les différents modes de NAT, la lecture d'une table de traduction et une configuration Cisco IOS de base. La politique de filtrage du pare-feu qui accompagne le NAT est l'objet du chapitre m13-c03.</p>

<h2>1. Le principe de la traduction d'adresses</h2>
<h3>La réécriture à l'aller et au retour</h3>
<p>Prenons le poste PC-SIE-012 (<code>10.10.20.123</code>) qui ouvre une page web sur un serveur d'Internet, <code>198.51.100.80</code>, port 443. Le paquet traverse le routeur du siège puis le pare-feu <code>FW-SIE-01</code>, qui porte l'adresse publique <code>203.0.113.10</code> :</p>
<figure class="schema">
  <svg viewBox="0 0 640 270" role="img" aria-label="Traduction d'adresse : le pare-feu remplace l'adresse source privée 10.10.20.123 par 203.0.113.10 à l'aller, et fait l'inverse sur la réponse">
    <rect class="s-box" x="10" y="20" width="150" height="56" rx="8"/>
    <text class="s-text" x="85" y="44" text-anchor="middle">PC-SIE-012</text>
    <text class="s-small" x="85" y="62" text-anchor="middle">10.10.20.123</text>
    <rect class="s-accent" x="245" y="20" width="150" height="56" rx="8"/>
    <text class="s-text" x="320" y="44" text-anchor="middle">FW-SIE-01</text>
    <text class="s-small" x="320" y="62" text-anchor="middle">NAT, 203.0.113.10</text>
    <rect class="s-box" x="480" y="20" width="150" height="56" rx="8"/>
    <text class="s-text" x="555" y="44" text-anchor="middle">Serveur web</text>
    <text class="s-small" x="555" y="62" text-anchor="middle">198.51.100.80</text>
    <path class="s-line" d="M160 48 H245 M395 48 H480"/>
    <text class="s-small" x="200" y="100" text-anchor="middle">réseau privé</text>
    <text class="s-small" x="440" y="100" text-anchor="middle">Internet</text>
    <text class="s-title" x="20" y="132">Aller</text>
    <rect class="s-ok" x="20" y="142" width="200" height="40" rx="4"/>
    <text class="s-small" x="120" y="158" text-anchor="middle">src 10.10.20.123:52814</text>
    <text class="s-small" x="120" y="174" text-anchor="middle">dst 198.51.100.80:443</text>
    <path class="s-line-accent" d="M220 162 H410"/>
    <text class="s-small" x="315" y="156" text-anchor="middle">source réécrite</text>
    <rect class="s-warm" x="410" y="142" width="210" height="40" rx="4"/>
    <text class="s-small" x="515" y="158" text-anchor="middle">src 203.0.113.10:52814</text>
    <text class="s-small" x="515" y="174" text-anchor="middle">dst 198.51.100.80:443</text>
    <text class="s-title" x="20" y="214">Retour</text>
    <rect class="s-ok" x="20" y="224" width="200" height="40" rx="4"/>
    <text class="s-small" x="120" y="240" text-anchor="middle">src 198.51.100.80:443</text>
    <text class="s-small" x="120" y="256" text-anchor="middle">dst 10.10.20.123:52814</text>
    <path class="s-line-accent" d="M410 244 H220"/>
    <text class="s-small" x="315" y="238" text-anchor="middle">destination rétablie</text>
    <rect class="s-warm" x="410" y="224" width="210" height="40" rx="4"/>
    <text class="s-small" x="515" y="240" text-anchor="middle">src 198.51.100.80:443</text>
    <text class="s-small" x="515" y="256" text-anchor="middle">dst 203.0.113.10:52814</text>
  </svg>
  <figcaption>Le serveur web ne voit jamais l'adresse privée du poste : il répond à l'adresse publique du pare-feu, qui retrouve le poste grâce à sa table de traduction.</figcaption>
</figure>
<p>À l'aller, le pare-feu remplace l'adresse source et <strong>mémorise la correspondance</strong> dans sa <strong>table de traduction</strong>. Au retour, la réponse arrive sur <code>203.0.113.10</code> ; le pare-feu cherche dans sa table à quel poste elle correspond, rétablit l'adresse de destination d'origine et transmet le paquet vers l'intérieur. Les sommes de contrôle des en-têtes IP, TCP et UDP sont recalculées au passage. Pour le poste comme pour le serveur, la traduction est transparente.</p>
<p>Conséquence directe : une connexion ne peut être <strong>initiée que de l'intérieur</strong>. Un paquet qui arrive d'Internet sur <code>203.0.113.10</code> sans correspondre à aucune entrée de la table ne peut être associé à aucun poste ; il est rejeté. Pour qu'un serveur interne soit joignable depuis Internet, il faut une entrée permanente, créée à la main : c'est la redirection de port (section 5).</p>
<h3>Le vocabulaire Cisco</h3>
<p>La documentation Cisco, et les commandes <code>show</code> qui en découlent, distinguent quatre adresses. Le mot <em>inside</em> ou <em>outside</em> indique de quelle machine on parle (l'hôte interne ou l'hôte externe), le mot <em>local</em> ou <em>global</em> indique de quel côté on regarde l'adresse (vue du réseau interne ou vue d'Internet).</p>
<table>
  <thead><tr><th>Terme</th><th>Signification</th><th>Dans l'exemple</th></tr></thead>
  <tbody>
    <tr><td>Inside local</td><td>Adresse de l'hôte interne, telle qu'elle est configurée sur lui (privée)</td><td>10.10.20.123</td></tr>
    <tr><td>Inside global</td><td>Adresse de l'hôte interne, telle qu'Internet la voit (publique, après traduction)</td><td>203.0.113.10</td></tr>
    <tr><td>Outside local</td><td>Adresse de l'hôte externe, telle que le réseau interne la voit</td><td>198.51.100.80</td></tr>
    <tr><td>Outside global</td><td>Adresse réelle de l'hôte externe sur Internet</td><td>198.51.100.80</td></tr>
  </tbody>
</table>
<p>Dans l'immense majorité des cas, seule l'adresse source interne est traduite : outside local et outside global sont alors identiques. Sur un routeur Cisco, on déclare chaque interface comme <strong>inside</strong> (côté réseau interne) ou <strong>outside</strong> (côté Internet) ; la traduction s'applique aux paquets qui passent de l'une à l'autre.</p>

<h2>2. Le NAT statique</h2>
<p>Le <strong>NAT statique</strong> associe de façon permanente <strong>une</strong> adresse privée à <strong>une</strong> adresse publique (traduction 1:1). La correspondance existe en permanence, dans les deux sens : le serveur interne sort sur Internet avec son adresse publique dédiée, et toute connexion entrante vers cette adresse publique lui est transmise, quel que soit le port (sous réserve du filtrage).</p>
<p>Usage typique : un serveur qui doit disposer de sa propre adresse publique, par exemple un serveur de messagerie dont l'adresse doit correspondre à son enregistrement DNS inverse. Si Transports Durand décidait de consacrer l'adresse libre <code>203.0.113.12</code> à un serveur de la DMZ, la configuration Cisco serait :</p>
<pre><code class="lang-cisco">ip nat inside source static 172.16.50.20 203.0.113.12</code></pre>
<p>Le NAT statique consomme une adresse publique par serveur : c'est un luxe, compte tenu de leur rareté (voir m06-c01).</p>

<h2>3. Le NAT dynamique</h2>
<p>Le <strong>NAT dynamique</strong> attribue à chaque hôte interne qui sort sur Internet une adresse prise dans un <strong>groupe d'adresses publiques</strong> (<em>pool</em>), le temps de sa session. La correspondance reste 1:1, mais elle est temporaire. Exemple avec les trois adresses libres <code>203.0.113.12</code> à <code>203.0.113.14</code> :</p>
<pre><code class="lang-cisco">ip nat pool PUBLIQUES 203.0.113.12 203.0.113.14 netmask 255.255.255.248
ip nat inside source list 1 pool PUBLIQUES</code></pre>
<p>Sa limite est évidente : avec trois adresses publiques, seuls trois postes peuvent sortir simultanément ; le quatrième voit sa connexion échouer jusqu'à ce qu'une traduction expire. Le NAT dynamique pur est aujourd'hui rare en entreprise ; on le rencontre surtout dans des interconnexions entre partenaires dont les plans d'adressage se chevauchent.</p>

<h2>4. Le PAT : traduire avec les ports</h2>
<h3>Le principe de la surcharge</h3>
<p>Le <strong>PAT</strong> (<em>Port Address Translation</em>), appelé aussi <strong>surcharge</strong> (<em>overload</em>), NAPT ou « masquerade » sous Linux, permet à des centaines de machines de partager <strong>une seule</strong> adresse publique. L'astuce consiste à traduire aussi le <strong>port source</strong> (voir m05-c05) : chaque connexion sortante reçoit un couple « adresse publique : port » unique, et c'est ce couple qui permet de retrouver le poste interne au retour. C'est le mode utilisé par toutes les box et par la quasi-totalité des pare-feu d'entreprise, dont <code>FW-SIE-01</code>.</p>
<h3>La table de traduction</h3>
<p>Supposons que deux postes du siège ouvrent au même moment une connexion vers le même serveur web, en choisissant par hasard le même port éphémère 52814. Sans les ports, le pare-feu ne saurait pas à qui renvoyer les réponses. Avec le PAT :</p>
<pre class="schema">
 Proto  Interne (inside local)   Public (inside global)   Externe (outside)
 tcp    10.10.20.123:52814   --&gt;  203.0.113.10:52814   --&gt;  198.51.100.80:443
 tcp    10.10.20.117:52814   --&gt;  203.0.113.10:1024    --&gt;  198.51.100.80:443
 udp    10.10.10.10:58211    --&gt;  203.0.113.10:58211   --&gt;  192.0.2.53:53

 Réponse reçue pour 203.0.113.10:1024 depuis 198.51.100.80:443
   =&gt; entrée n°2 =&gt; destination réécrite en 10.10.20.117:52814
</pre>
<p>Le pare-feu conserve le port d'origine quand il est libre (première et troisième lignes) et en choisit un autre en cas de collision (deuxième ligne). C'est le cas des routeurs Cisco ; d'autres équipements choisissent systématiquement un port aléatoire, ce qui rend plus difficile la prédiction des ports par un attaquant. Dans tous les cas, une réponse est rattachée au bon poste grâce au port de destination qu'elle porte.</p>
<h3>Capacité et durée de vie des traductions</h3>
<p>Les ports sont codés sur 16 bits : une adresse publique offre, par protocole, de l'ordre de 64 000 ports utilisables pour les traductions. C'est largement assez pour les 50 salariés de Transports Durand, même si un navigateur ouvre des dizaines de connexions par page. La limite devient réelle chez un opérateur qui partage une adresse entre de nombreux clients (CGNAT, section 8).</p>
<p>Chaque entrée de la table a une <strong>durée de vie</strong> : elle est supprimée peu après la fin d'une connexion TCP, ou après une période d'inactivité. Les flux UDP, qui n'ont pas de fin de connexion, expirent après quelques minutes d'inactivité seulement. Une application qui reste silencieuse plus longtemps que ce délai perd sa traduction : c'est pourquoi les logiciels de téléphonie et les VPN envoient régulièrement des messages de maintien (<em>keepalive</em>).</p>

<h2>5. La redirection de port (DNAT)</h2>
<p>Le PAT ne crée des traductions que pour les connexions sortantes. Pour <strong>publier</strong> un service interne sur Internet avec l'adresse publique partagée, on crée une traduction permanente pour un seul port : c'est la <strong>redirection de port</strong> (<em>port forwarding</em>), appelée aussi <strong>NAT de destination</strong> (DNAT) ou PAT statique. Toute connexion qui arrive sur l'adresse publique et le port choisis est redirigée vers l'adresse privée et le port du serveur.</p>
<p>Chez Transports Durand, le portail clients de suivi des livraisons est hébergé par <code>SRV-WEB01</code>, dans la DMZ (<code>172.16.50.10</code>, voir m13-c03). Il est publié ainsi :</p>
<table>
  <thead><tr><th>Adresse publique et port</th><th>Redirigé vers</th><th>Service</th></tr></thead>
  <tbody>
    <tr><td>203.0.113.10, TCP 443</td><td>172.16.50.10, TCP 443</td><td>Portail HTTPS de suivi des livraisons</td></tr>
  </tbody>
</table>
<p>Les connexions sortantes des postes continuent d'utiliser la même adresse <code>203.0.113.10</code> en PAT : un même port public ne peut simplement pas servir aux deux usages. Une redirection de port n'est jamais suffisante seule : le pare-feu doit aussi autoriser ce flux, et seulement lui, dans sa politique de filtrage.</p>
<div class="callout warn"><strong>Danger</strong><p>Une redirection de port expose un service à tout Internet, où des robots balaient en permanence toutes les adresses publiques. On ne publie jamais un service d'administration ou de bureau à distance (RDP 3389, SSH 22, interfaces web d'équipements, partages SMB 445) par une simple redirection : on le place derrière un VPN avec authentification forte (voir m13-c03 et m13-c04). Vérifiez régulièrement, depuis l'extérieur, quels ports de vos adresses publiques répondent.</p></div>

<h2>6. L'exemple complet de Transports Durand</h2>
<h3>Les adresses publiques du siège</h3>
<p>L'opérateur a attribué au siège un petit bloc d'adresses publiques. Pour ce chapitre, on retient l'hypothèse d'un bloc <code>203.0.113.8/29</code> :</p>
<table>
  <thead><tr><th>Adresse</th><th>Rôle</th></tr></thead>
  <tbody>
    <tr><td>203.0.113.8</td><td>Adresse réseau du bloc</td></tr>
    <tr><td>203.0.113.9</td><td>Routeur de l'opérateur (passerelle par défaut du pare-feu)</td></tr>
    <tr><td>203.0.113.10</td><td>FW-SIE-01 : PAT de tous les réseaux internes, redirection du port 443 vers SRV-WEB01</td></tr>
    <tr><td>203.0.113.11</td><td>FW-SIE-01 : VPN des télétravailleurs (voir m13-c04)</td></tr>
    <tr><td>203.0.113.12 à 203.0.113.14</td><td>Libres</td></tr>
    <tr><td>203.0.113.15</td><td>Diffusion du bloc</td></tr>
  </tbody>
</table>
<h3>La topologie</h3>
<pre class="schema">
   Postes et serveurs internes                    DMZ
   10.10.0.0/16 (siège)                    172.16.50.0/24
   10.20.0.0/16 (agence, via la liaison)   SRV-WEB01 .10
              |                                    |
         [ RT-SIE-01 ]                             |
     Gi0/2 10.255.0.5                              |
              |  transit 10.255.0.4/30             |
     Gi0/0 10.255.0.6  (inside)     Gi0/2 172.16.50.254 (inside)
         +------------------ [ FW-SIE-01 ] ----------+
                    Gi0/1 203.0.113.10 /29 (outside)
                              |
                 routeur opérateur 203.0.113.9
                              |
                          Internet
</pre>
<p>Tout le trafic interne qui sort vers Internet est traduit en <code>203.0.113.10</code> par PAT. Le trafic entre le réseau interne et la DMZ, lui, n'est pas traduit : les deux zones sont privées et se joignent par routage, sous le contrôle des règles de filtrage. Les paquets qui arrivent d'Internet sur <code>203.0.113.10:443</code> sont redirigés vers <code>172.16.50.10:443</code> ; tous les autres sont rejetés.</p>

<h2>7. La configuration en Cisco IOS</h2>
<h3>Un routeur dans le rôle du pare-feu</h3>
<p>Dans la réalité, <code>FW-SIE-01</code> est un pare-feu, configuré par son interface web ou sa propre ligne de commande. Pour apprendre le NAT et le manipuler dans Cisco Packet Tracer, on lui substitue un routeur Cisco (un modèle 2911, par exemple) qui porte le même nom et les mêmes adresses. La configuration suivante, en syntaxe IOS 15, fonctionne sur un routeur réel comme dans Packet Tracer :</p>
<pre><code class="lang-cisco">hostname FW-SIE-01
!
interface GigabitEthernet0/0
 description Transit vers RT-SIE-01
 ip address 10.255.0.6 255.255.255.252
 ip nat inside
 no shutdown
!
interface GigabitEthernet0/1
 description Acces Internet (operateur)
 ip address 203.0.113.10 255.255.255.248
 ip nat outside
 no shutdown
!
interface GigabitEthernet0/2
 description DMZ
 ip address 172.16.50.254 255.255.255.0
 ip nat inside
 no shutdown
!
access-list 1 remark Reseaux autorises a sortir en PAT
access-list 1 permit 10.10.0.0 0.0.255.255
access-list 1 permit 10.20.0.0 0.0.255.255
access-list 1 permit 172.16.50.0 0.0.0.255
!
ip nat inside source list 1 interface GigabitEthernet0/1 overload
ip nat inside source static tcp 172.16.50.10 443 203.0.113.10 443
!
ip route 0.0.0.0 0.0.0.0 203.0.113.9
ip route 10.0.0.0 255.0.0.0 10.255.0.5</code></pre>
<p>Lisez cette configuration par blocs :</p>
<ul>
  <li><code>ip nat inside</code> et <code>ip nat outside</code> désignent le côté de chaque interface. Oublier l'une de ces deux commandes est l'erreur la plus fréquente : aucune traduction n'a lieu, sans aucun message d'erreur.</li>
  <li>La liste d'accès standard numéro 1 désigne les adresses sources <strong>autorisées à être traduites</strong>. Elle utilise le masque générique (voir m06-c02) : <code>10.10.0.0 0.0.255.255</code> désigne tout le /16 du siège. Les listes d'accès sont étudiées en détail en m08-c05.</li>
  <li><code>ip nat inside source list 1 interface GigabitEthernet0/1 overload</code> active le PAT : les sources qui correspondent à la liste 1 sont traduites vers l'adresse de l'interface Gi0/1, avec surcharge. Sans le mot-clé <code>overload</code>, une seule machine pourrait sortir à la fois.</li>
  <li><code>ip nat inside source static tcp 172.16.50.10 443 203.0.113.10 443</code> crée la redirection de port vers SRV-WEB01.</li>
  <li>Les deux routes envoient Internet vers l'opérateur et tous les réseaux internes vers RT-SIE-01 (le routage est l'objet du module m08).</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>Un routeur ne filtre pas : avec cette seule configuration, aucune règle n'empêcherait un hôte d'Internet de joindre d'autres services de la DMZ s'il connaissait leur adresse privée et si un opérateur la routait jusqu'à vous. Dans le TP, on se concentre sur la traduction ; dans la réalité, c'est la politique de filtrage du pare-feu (m13-c03) qui protège les zones.</p></div>
<h3>La vérification</h3>
<pre><code class="lang-cisco">show ip nat translations
show ip nat statistics
clear ip nat translation *
debug ip nat</code></pre>
<p>La première commande affiche la table de traduction. Exemple représentatif, après quelques connexions :</p>
<pre class="terminal">FW-SIE-01#show ip nat translations
Pro  Inside global         Inside local          Outside local         Outside global
tcp  203.0.113.10:443      172.16.50.10:443      ---                   ---
tcp  203.0.113.10:443      172.16.50.10:443      198.51.100.23:61002   198.51.100.23:61002
tcp  203.0.113.10:52814    10.10.20.123:52814    198.51.100.80:443     198.51.100.80:443
tcp  203.0.113.10:1024     10.10.20.117:52814    198.51.100.80:443     198.51.100.80:443
udp  203.0.113.10:58211    10.10.10.10:58211     192.0.2.53:53         192.0.2.53:53</pre>
<p>La première ligne est l'entrée permanente de la redirection, sans correspondant externe ; la deuxième, une connexion en cours d'un client d'Internet (<code>198.51.100.23</code>) vers le portail. Les trois suivantes sont des traductions PAT dynamiques : on y retrouve les deux postes qui utilisaient le même port source, et une requête DNS du contrôleur de domaine SRV-DC01 vers un résolveur externe. La commande <code>show ip nat statistics</code> résume l'état du NAT :</p>
<pre class="terminal">FW-SIE-01#show ip nat statistics
Total active translations: 5 (1 static, 4 dynamic; 5 extended)
Outside interfaces:
  GigabitEthernet0/1
Inside interfaces:
  GigabitEthernet0/0, GigabitEthernet0/2
Hits: 18452  Misses: 0
[...]
Dynamic mappings:
-- Inside Source
[Id: 1] access-list 1 interface GigabitEthernet0/1 refcount 4</pre>
<p>Vérifiez en premier les listes « Outside interfaces » et « Inside interfaces » : une interface absente explique à elle seule qu'aucune traduction ne se fasse. La commande <code>clear ip nat translation *</code> vide les traductions dynamiques (utile après une modification de la configuration) ; <code>debug ip nat</code> affiche chaque traduction en temps réel et ne doit être utilisé qu'en laboratoire ou avec précaution, car il peut saturer la console d'un équipement chargé.</p>
<h3>L'équivalent sous Linux</h3>
<p>Un serveur Linux qui sert de routeur réalise le PAT avec nftables, le pare-feu du noyau (étudié en m13-c03). Le mot-clé <code>masquerade</code> traduit les sources vers l'adresse de l'interface de sortie :</p>
<pre><code class="lang-bash">table ip nat {
    chain postrouting {
        type nat hook postrouting priority srcnat; policy accept;
        oifname "ens19" masquerade
    }
}</code></pre>
<p>Il faut en outre activer le routage IPv4 du noyau (paramètre <code>net.ipv4.ip_forward = 1</code>), désactivé par défaut sur Debian et Ubuntu.</p>

<h2>8. Les limites du NAT</h2>
<h3>Les protocoles qui transportent des adresses</h3>
<p>Le NAT réécrit les en-têtes IP et les ports, mais pas le contenu des messages. Les protocoles qui inscrivent une adresse IP <strong>dans leurs données</strong> sont donc perturbés :</p>
<ul>
  <li><strong>FTP en mode actif</strong> : le client annonce son adresse et un port dans la commande <code>PORT</code> ; le serveur tente de se connecter à une adresse privée injoignable. Le mode passif contourne le problème.</li>
  <li><strong>SIP</strong> (téléphonie sur IP) : les messages de signalisation contiennent les adresses et les ports où envoyer la voix. Derrière un NAT mal géré, l'appel s'établit mais le son ne passe que dans un sens, ou pas du tout.</li>
  <li><strong>IPsec</strong> : le mode AH, qui authentifie l'en-tête IP, est incompatible avec toute traduction. Le mode ESP passe le NAT grâce à NAT-T (<em>NAT Traversal</em>), qui encapsule les paquets dans UDP, port 4500.</li>
</ul>
<p>Pour corriger ces cas, les équipements proposent des <strong>ALG</strong> (<em>Application Layer Gateways</em>) qui inspectent et réécrivent le contenu des protocoles concernés. Ils sont utiles pour FTP, mais souvent néfastes pour SIP : les opérateurs de téléphonie recommandent fréquemment de désactiver l'ALG SIP et gèrent eux-mêmes la traversée du NAT.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Après le remplacement du routeur d'accès d'une agence commerciale, les téléphones IP s'enregistrent et sonnent normalement, mais lors des appels sortants le correspondant n'entend rien, alors que l'agent l'entend parfaitement. Les appels entrants coupent au bout de 30 secondes. Le nouveau routeur active par défaut un ALG SIP qui réécrit maladroitement les adresses dans la signalisation, alors que l'opérateur de téléphonie gère déjà la traversée du NAT. La désactivation de l'ALG SIP, recommandée dans la documentation de l'opérateur, rétablit le son dans les deux sens. Retenez le symptôme : <strong>audio dans un seul sens = NAT ou filtrage du flux RTP</strong>, presque jamais un problème de téléphone.</p></div>
<h3>La traçabilité</h3>
<p>Vu d'Internet, tous les postes de Transports Durand portent la même adresse, <code>203.0.113.10</code>. Si un site signale une activité malveillante provenant de cette adresse à une heure donnée, seuls les <strong>journaux de traduction</strong> du pare-feu permettent de retrouver le poste en cause : il faut y chercher l'adresse publique, le <strong>port source public</strong> et l'horodatage précis. Sans le port, impossible de distinguer les postes ; sans horloge synchronisée (NTP, voir m09-c06), impossible de corréler les journaux.</p>
<p>Les organismes qui fournissent un accès à Internet au public, par exemple par un Wi-Fi invités, peuvent être soumis à des obligations de conservation des données de connexion. Le cadre réglementaire est présenté en m13-c06 : faites valider la durée de conservation des journaux par votre responsable ou le délégué à la protection des données.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un transporteur reçoit un courrier d'un éditeur de logiciels : une adresse IP de l'entreprise a téléchargé illégalement l'une de ses applications, un mardi à 14 h 12 min 37 s. Le pare-feu journalisait les connexions, mais pas les traductions, et sans le port source public, cinquante postes étaient candidats. Après l'incident, l'équipe a activé la journalisation des traductions vers le serveur de journaux (voir m14-c02), synchronisé tous les équipements par NTP et documenté la procédure de recherche : adresse publique, port, heure, puis entrée de traduction, adresse privée, poste et utilisateur grâce aux journaux DHCP et d'ouverture de session.</p></div>
<h3>Le double NAT</h3>
<p>On parle de <strong>double NAT</strong> lorsqu'un paquet est traduit deux fois de suite, typiquement par un pare-feu d'entreprise placé derrière une box opérateur qui fait elle-même du NAT. La navigation fonctionne, mais tout se complique : une redirection de port doit être créée sur les deux équipements, certains VPN et la téléphonie fonctionnent mal, et le dépannage demande de lire deux tables. Quand c'est possible, on configure la box en <strong>mode pont</strong> (<em>bridge</em>) ou l'on place le pare-feu en DMZ de la box, pour qu'une seule traduction subsiste.</p>
<h3>Le CGNAT</h3>
<p>Faute d'adresses IPv4, de nombreux opérateurs, surtout mobiles et fibre grand public, pratiquent le <strong>NAT à grande échelle</strong> (CGNAT, <em>Carrier-Grade NAT</em>) : la box du client reçoit une adresse de la plage partagée <code>100.64.0.0/10</code> (voir m06-c01), et l'opérateur traduit à son tour vers une adresse publique partagée entre de nombreux clients, chacun ne disposant que d'une tranche de ports. Conséquences pour un site d'entreprise raccordé ainsi : aucune redirection de port possible, VPN entrant impossible, réputation de l'adresse partagée avec des inconnus. La solution est une offre avec une adresse IPv4 fixe, ou le passage à IPv6.</p>
<h3>Ce que le NAT n'est pas</h3>
<p>On entend souvent que « le NAT protège ». C'est vrai par effet de bord : sans redirection, les connexions entrantes non sollicitées ne trouvent pas de destination. Mais le NAT n'est pas un mécanisme de sécurité : il ne filtre ni les flux sortants, ni le contenu, ni les connexions entrantes publiées, et un poste compromis ouvre librement des connexions vers l'extérieur. La protection repose sur la politique de filtrage du pare-feu (m13-c03). IPv6, qui offre assez d'adresses pour tous, se passe d'ailleurs normalement de NAT (voir m06-c06) ; il exige donc un vrai filtrage.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Un utilisateur interne qui tape l'adresse publique du portail (<code>203.0.113.10</code>) depuis le siège peut échouer, alors que le portail fonctionne depuis Internet : le paquet devrait ressortir par la même interface après traduction, ce que de nombreux équipements ne font pas sans réglage particulier (le « NAT en épingle », <em>hairpin NAT</em> ou <em>NAT loopback</em>). La solution propre consiste à faire résoudre le nom du portail, pour les clients internes, directement vers l'adresse privée du serveur, grâce au DNS interne (voir m09-c02).</p></div>

<h2>Conclusion</h2>
<p>Le NAT réécrit les adresses à la frontière du réseau et garde la trace de chaque traduction dans une table. Le NAT statique associe une adresse privée à une adresse publique, le NAT dynamique puise dans un groupe d'adresses, et le PAT fait partager une seule adresse publique à tout un réseau en traduisant aussi les ports : c'est lui qui permet aux 50 salariés de Transports Durand de sortir par <code>203.0.113.10</code>. La redirection de port publie un service précis, comme le portail de SRV-WEB01. En Cisco IOS, quatre éléments suffisent : interfaces inside et outside, liste d'accès des sources, règle de surcharge, entrées statiques. Gardez à l'esprit ses limites : protocoles qui transportent des adresses, traçabilité qui exige des journaux, double NAT et CGNAT. Le chapitre m06-c06 présente IPv6, qui rend la traduction d'adresses inutile.</p>
`,
  resume: [
    "Le NAT remplace l'adresse source privée des paquets sortants par une adresse publique et fait l'inverse au retour, grâce à une table de traduction.",
    "Une traduction dynamique n'est créée que par une connexion sortante : sans entrée statique, une connexion venue d'Internet est rejetée.",
    "Vocabulaire Cisco : inside local (adresse privée de l'hôte interne), inside global (son adresse publique), outside local et outside global (adresse de l'hôte externe).",
    "NAT statique : 1 adresse privée pour 1 adresse publique, en permanence ; NAT dynamique : adresses publiques prises dans un pool.",
    "PAT (surcharge, overload, masquerade) : toutes les machines partagent une adresse publique, distinguées par le port source traduit.",
    "La redirection de port (DNAT) publie un service : 203.0.113.10:443 vers SRV-WEB01 172.16.50.10:443 chez Transports Durand.",
    "Cisco IOS : ip nat inside / ip nat outside sur les interfaces, une liste d'accès des sources, ip nat inside source list ... overload, show ip nat translations.",
    "FTP actif, SIP et IPsec AH souffrent du NAT ; IPsec ESP passe grâce à NAT-T (UDP 4500) ; un ALG SIP mal adapté provoque un son dans un seul sens.",
    "Retrouver un poste derrière le NAT exige les journaux de traduction avec le port source public et une heure synchronisée.",
    "Double NAT et CGNAT (100.64.0.0/10) empêchent ou compliquent les redirections de port et les VPN ; le NAT n'est pas un pare-feu."
  ],
  glossaire: [
    { terme: "NAT", definition: "Network Address Translation : réécriture des adresses IP des paquets à la traversée d'un équipement, typiquement entre adresses privées et publiques." },
    { terme: "PAT", definition: "Port Address Translation : NAT qui traduit aussi les ports, permettant à de nombreuses machines de partager une adresse publique (surcharge, NAPT)." },
    { terme: "Surcharge (overload)", definition: "Mot-clé Cisco qui active le PAT sur une règle de NAT." },
    { terme: "Masquerade", definition: "Nom du PAT dans le pare-feu du noyau Linux (nftables, iptables) : traduction vers l'adresse de l'interface de sortie." },
    { terme: "Table de traduction", definition: "Liste des correspondances en cours entre adresses et ports internes et externes, tenue par l'équipement qui fait le NAT." },
    { terme: "Inside local", definition: "Adresse d'un hôte interne telle qu'elle est configurée sur lui, généralement privée." },
    { terme: "Inside global", definition: "Adresse d'un hôte interne telle qu'elle apparaît sur Internet après traduction." },
    { terme: "NAT statique", definition: "Correspondance permanente entre une adresse privée et une adresse publique (1:1)." },
    { terme: "NAT dynamique", definition: "Attribution temporaire d'une adresse publique prise dans un groupe (pool) à un hôte interne." },
    { terme: "Redirection de port", definition: "Port forwarding, DNAT ou PAT statique : envoi des connexions reçues sur un port de l'adresse publique vers un serveur interne." },
    { terme: "ALG", definition: "Application Layer Gateway : fonction qui réécrit les adresses contenues dans les données d'un protocole (FTP, SIP) pour le faire traverser le NAT." },
    { terme: "NAT-T", definition: "NAT Traversal : encapsulation d'IPsec ESP dans UDP, port 4500, pour traverser un NAT." },
    { terme: "Double NAT", definition: "Traduction successive par deux équipements, par exemple une box et un pare-feu ; source de complications pour les VPN et les publications." },
    { terme: "CGNAT", definition: "Carrier-Grade NAT : NAT pratiqué par l'opérateur, qui fait partager une adresse publique à plusieurs clients ; plage 100.64.0.0/10." },
    { terme: "Hairpin NAT", definition: "Traduction qui permet à un client interne de joindre un serveur interne par l'adresse publique de l'entreprise ; on lui préfère un DNS interne." }
  ],
  videos: [
    { type: "recherche", titre: "NAT PAT explication français", detail: "Principe de la traduction d'adresses et rôle des ports dans la surcharge." },
    { type: "recherche", titre: "configuration NAT overload Packet Tracer", detail: "Démonstrations de ip nat inside, ip nat outside et overload sur un routeur Cisco." },
    { type: "chaine", titre: "Formip", detail: "Rechercher ses vidéos sur le NAT statique, dynamique et le PAT dans le cadre du CCNA." },
    { type: "recherche", titre: "inside local inside global NAT Cisco", detail: "Explications du vocabulaire Cisco et lecture de show ip nat translations." },
    { type: "recherche", titre: "redirection de port DNAT pare-feu", detail: "Publication d'un serveur interne et règle de filtrage associée." }
  ]
});
