COURSE.registerExos({
  id: "m06-c05",
  exercices: [
    {
      titre: "Nommer les quatre adresses du vocabulaire Cisco",
      niveau: 1,
      enonce: `
<p>Pour chacune des deux connexions suivantes, qui traversent FW-SIE-01 (adresse publique <code>203.0.113.10</code>), donnez l'adresse et le port <em>inside local</em>, <em>inside global</em>, <em>outside local</em> et <em>outside global</em>.</p>
<ol>
  <li>Le poste PC-SIE-012 (<code>10.10.20.123</code>, port source 52814) consulte le serveur web <code>198.51.100.80</code> en HTTPS. Le pare-feu conserve le port source.</li>
  <li>Un client sur Internet (<code>198.51.100.23</code>, port source 61002) consulte le portail de suivi des livraisons, publié par la redirection du port 443 vers SRV-WEB01 (<code>172.16.50.10</code>).</li>
</ol>
<p>Dans chaque cas, quelle adresse le serveur de destination voit-il comme source de la connexion ?</p>`,
      correction: `
<table>
  <thead><tr><th>Connexion</th><th>Inside local</th><th>Inside global</th><th>Outside local</th><th>Outside global</th></tr></thead>
  <tbody>
    <tr><td>1. PC-SIE-012 vers le web</td><td>10.10.20.123:52814</td><td>203.0.113.10:52814</td><td>198.51.100.80:443</td><td>198.51.100.80:443</td></tr>
    <tr><td>2. Client vers le portail</td><td>172.16.50.10:443</td><td>203.0.113.10:443</td><td>198.51.100.23:61002</td><td>198.51.100.23:61002</td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Inside</strong> désigne toujours l'hôte interne (le poste, ou SRV-WEB01), <strong>outside</strong> l'hôte externe, quel que soit le sens de la connexion. <strong>Local</strong> est la vue depuis l'intérieur, <strong>global</strong> la vue depuis Internet.</li>
  <li>Seule l'adresse interne est traduite : outside local et outside global sont identiques dans les deux cas.</li>
  <li>Le serveur web externe voit la connexion venir de <code>203.0.113.10:52814</code> ; il ne connaît jamais <code>10.10.20.123</code>. SRV-WEB01, lui, voit le client avec sa vraie adresse <code>198.51.100.23</code> : la redirection ne traduit que la destination.</li>
</ul>
<p><strong>Erreurs fréquentes</strong> : croire qu'« inside » désigne l'émetteur de la connexion (dans le cas 2, c'est le client externe qui initie, mais SRV-WEB01 reste l'hôte inside) ; inverser local et global.</p>`
    },
    {
      titre: "Choisir le bon mode de traduction",
      niveau: 1,
      enonce: `
<p>Pour chaque besoin, indiquez le mode adapté (NAT statique, NAT dynamique, PAT, redirection de port) ou, le cas échéant, la raison de refuser la demande.</p>
<ol>
  <li>Les 50 salariés de Transports Durand doivent naviguer sur Internet ; l'entreprise n'a qu'une adresse publique pour cet usage.</li>
  <li>Un serveur de messagerie de la DMZ doit sortir et être joint avec sa propre adresse publique, qui doit correspondre à son enregistrement DNS inverse ; l'adresse libre <code>203.0.113.12</code> lui est attribuée.</li>
  <li>Le portail HTTPS de SRV-WEB01 doit être accessible depuis Internet sur l'adresse partagée <code>203.0.113.10</code>.</li>
  <li>Deux entreprises partenaires, dont les plans d'adressage se chevauchent, doivent échanger quelques flux par une interconnexion ; un petit groupe d'adresses neutres est disponible.</li>
  <li>Un administrateur demande une redirection du port TCP 3389 de <code>203.0.113.10</code> vers son poste, « pour travailler de chez lui en bureau à distance ».</li>
</ol>`,
      correction: `
<ol>
  <li><strong>PAT (surcharge).</strong> Toutes les connexions sortantes partagent <code>203.0.113.10</code> et sont distinguées par le port source traduit. Une adresse offre de l'ordre de 64 000 ports par protocole, très au-delà du besoin de 50 salariés.</li>
  <li><strong>NAT statique</strong> 1:1 : <code>ip nat inside source static 172.16.50.20 203.0.113.12</code> dans l'exemple du cours. La correspondance existe en permanence dans les deux sens. C'est coûteux (une adresse publique par serveur), mais justifié par le DNS inverse.</li>
  <li><strong>Redirection de port</strong> (DNAT, PAT statique) : seul le port 443 de l'adresse partagée est redirigé vers <code>172.16.50.10:443</code> ; les autres ports restent disponibles pour le PAT des postes. Le pare-feu doit en plus autoriser ce flux, et seulement lui.</li>
  <li><strong>NAT dynamique</strong> avec un pool : c'est l'un des rares usages actuels de ce mode, cité par le cours.</li>
  <li><strong>Demande à refuser.</strong> On ne publie jamais un service de bureau à distance (RDP 3389) par une simple redirection : des robots balaient en permanence les adresses publiques. La solution est le VPN avec authentification forte (voir m13-c04), déjà prévu sur <code>203.0.113.11</code>.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : proposer un NAT statique pour publier le portail (il consommerait toute l'adresse partagée) ; croire que le NAT dynamique permet à 50 postes de sortir avec trois adresses (seuls trois sortent simultanément).</p>`
    },
    {
      titre: "Lire une table de traduction et retrouver un poste",
      niveau: 2,
      enonce: `
<p>Sur FW-SIE-01 (configuration du cours), un mardi à 14 h 12, la commande <code>show ip nat translations</code> affiche :</p>
<pre class="terminal">Pro  Inside global         Inside local          Outside local         Outside global
tcp  203.0.113.10:443      172.16.50.10:443      ---                   ---
tcp  203.0.113.10:443      172.16.50.10:443      198.51.100.23:61002   198.51.100.23:61002
tcp  203.0.113.10:50211    10.10.20.131:50211    198.51.100.80:443     198.51.100.80:443
tcp  203.0.113.10:1025     10.10.20.142:50211    198.51.100.80:443     198.51.100.80:443
tcp  203.0.113.10:49733    10.20.20.15:49733     192.0.2.80:443        192.0.2.80:443
udp  203.0.113.10:58300    10.10.10.11:58300     192.0.2.53:53         192.0.2.53:53</pre>
<ol>
  <li>Quelles entrées sont permanentes, lesquelles sont dynamiques ?</li>
  <li>Une réponse arrive de <code>198.51.100.80:443</code> vers <code>203.0.113.10:1025</code>. À quelle adresse et quel port est-elle transmise ?</li>
  <li>Pourquoi l'entrée de <code>10.10.20.142</code> utilise-t-elle le port public 1025 et non 50211 ?</li>
  <li>D'où vient la connexion de <code>10.20.20.15</code> et pourquoi sort-elle par le siège ?</li>
  <li>Un paquet arrive d'Internet sur <code>203.0.113.10:3389</code>. Que devient-il ?</li>
  <li>Le lendemain, un éditeur signale un téléchargement illégal depuis « 203.0.113.10, port 1025, mardi à 14 h 12 min 37 s ». Décrivez la démarche pour retrouver le poste et l'utilisateur, et les conditions pour qu'elle aboutisse.</li>
</ol>`,
      correction: `
<ol>
  <li>La première ligne, sans correspondant externe (<code>---</code>), est l'entrée <strong>permanente</strong> de la redirection du port 443. Toutes les autres sont dynamiques : la deuxième est une connexion en cours d'un client vers le portail, créée à partir de l'entrée statique ; les quatre suivantes sont des traductions PAT de connexions sortantes.</li>
  <li>L'équipement cherche l'entrée dont l'inside global est <code>203.0.113.10:1025</code> et l'outside <code>198.51.100.80:443</code> : c'est la quatrième ligne. La destination est réécrite en <strong><code>10.10.20.142:50211</code></strong>.</li>
  <li>Deux postes du VLAN 20 ont choisi par hasard le même port éphémère 50211 vers le même serveur. Le premier (<code>10.10.20.131</code>) a conservé son port ; pour le second, le couple <code>203.0.113.10:50211</code> était déjà pris, et l'équipement a choisi un autre port libre, 1025. Sans ce changement, les réponses seraient ambiguës.</li>
  <li><code>10.20.20.15</code> est un poste de l'agence de Grenoble (<code>10.20.0.0/16</code>). L'agence n'a pas d'accès Internet propre dans ce plan : son trafic passe par la liaison inter-sites, RT-SIE-01 puis FW-SIE-01, dont la liste d'accès 1 autorise <code>10.20.0.0 0.0.255.255</code> à être traduit.</li>
  <li>Aucune entrée ne correspond au port 3389 : le paquet ne peut être associé à aucun hôte interne et il est <strong>rejeté</strong>. Seul le port 443 fait l'objet d'une entrée permanente.</li>
  <li>Démarche : dans les <strong>journaux de traduction</strong> (la table en mémoire aura expiré depuis longtemps), rechercher l'adresse publique <code>203.0.113.10</code>, le <strong>port public 1025</strong> et l'horodatage 14 h 12 min 37 s ; on obtient l'adresse privée <code>10.10.20.142</code>. Les <strong>journaux du serveur DHCP</strong> donnent ensuite le poste qui détenait cette adresse à cette heure (bail de 8 jours dans le VLAN 20), puis les <strong>journaux d'ouverture de session</strong> l'utilisateur connecté. Conditions : journaliser les traductions et pas seulement les connexions, conserver les journaux assez longtemps, et synchroniser toutes les horloges par NTP ; sans le port, cinquante postes resteraient candidats.</li>
</ol>`
    },
    {
      titre: "Dépanner une configuration de NAT défaillante",
      niveau: 2,
      enonce: `
<p>Un technicien a reconfiguré le routeur qui joue le rôle de FW-SIE-01 dans le laboratoire. Depuis, aucun poste ne sort sur Internet et le portail est inaccessible de l'extérieur. Voici sa configuration (extrait) et la sortie de <code>show ip nat statistics</code> :</p>
<pre><code class="lang-cisco">interface GigabitEthernet0/0
 description Transit vers RT-SIE-01
 ip address 10.255.0.6 255.255.255.252
 no shutdown
!
interface GigabitEthernet0/1
 description Acces Internet (operateur)
 ip address 203.0.113.10 255.255.255.248
 ip nat outside
!
interface GigabitEthernet0/2
 description DMZ
 ip address 172.16.50.254 255.255.255.0
 ip nat inside
 no shutdown
!
access-list 1 permit 10.10.0.0 0.0.0.255
access-list 1 permit 172.16.50.0 0.0.0.255
!
ip nat inside source list 1 interface GigabitEthernet0/1
ip nat inside source static tcp 172.16.50.10 80 203.0.113.10 443
!
ip route 10.0.0.0 255.0.0.0 10.255.0.5</code></pre>
<pre class="terminal">FW-SIE-01#show ip nat statistics
Total active translations: 1 (1 static, 0 dynamic; 1 extended)
Outside interfaces:
  GigabitEthernet0/1
Inside interfaces:
  GigabitEthernet0/2
Hits: 0  Misses: 0</pre>
<p>Relevez toutes les erreurs, en expliquant pour chacune son effet, puis écrivez les commandes de correction.</p>`,
      correction: `
<ol>
  <li><strong><code>Gi0/1</code> sans <code>no shutdown</code></strong> : une interface de routeur est désactivée par défaut ; le lien vers l'opérateur est donc administrativement coupé. À vérifier en premier avec <code>show ip interface brief</code> (état <code>administratively down</code>).</li>
  <li><strong>Pas de route par défaut</strong> : la ligne <code>ip route 0.0.0.0 0.0.0.0 203.0.113.9</code> a disparu ; le routeur ne sait pas où envoyer le trafic destiné à Internet.</li>
  <li><strong><code>Gi0/0</code> sans <code>ip nat inside</code></strong> : la statistique « Inside interfaces » ne cite que <code>Gi0/2</code>. Le trafic des postes, qui arrive par <code>Gi0/0</code>, n'est jamais traduit, sans aucun message d'erreur. C'est l'erreur la plus fréquente selon le cours.</li>
  <li><strong>Masque générique faux dans la liste 1</strong> : <code>10.10.0.0 0.0.0.255</code> ne désigne que <code>10.10.0.0/24</code>, un réseau qui n'existe pas au siège ; il faut <code>0.0.255.255</code> pour tout le /16. De plus, l'agence (<code>10.20.0.0/16</code>) a été oubliée.</li>
  <li><strong>Pas de mot-clé <code>overload</code></strong> : sans lui, c'est un NAT dynamique vers une seule adresse ; une seule machine pourrait sortir à la fois.</li>
  <li><strong>Redirection vers le mauvais port</strong> : le portail de SRV-WEB01 écoute en HTTPS sur 443 ; rediriger le port public 443 vers le port privé 80 envoie les clients vers un service qui n'existe pas ou qui ne parle pas TLS.</li>
</ol>
<pre><code class="lang-cisco">configure terminal
interface GigabitEthernet0/0
 ip nat inside
interface GigabitEthernet0/1
 no shutdown
exit
no access-list 1
access-list 1 permit 10.10.0.0 0.0.255.255
access-list 1 permit 10.20.0.0 0.0.255.255
access-list 1 permit 172.16.50.0 0.0.0.255
no ip nat inside source list 1 interface GigabitEthernet0/1
ip nat inside source list 1 interface GigabitEthernet0/1 overload
no ip nat inside source static tcp 172.16.50.10 80 203.0.113.10 443
ip nat inside source static tcp 172.16.50.10 443 203.0.113.10 443
ip route 0.0.0.0 0.0.0.0 203.0.113.9
end
clear ip nat translation *
show ip nat statistics</code></pre>
<p>Après correction, <code>show ip nat statistics</code> doit citer <code>Gi0/0</code> et <code>Gi0/2</code> en inside, <code>Gi0/1</code> en outside, et le compteur <code>Hits</code> doit augmenter dès qu'un poste navigue. <code>no access-list 1</code> supprime la liste entière avant de la réécrire, ce qui évite d'y laisser la ligne fausse.</p>
<p><strong>Méthode</strong> : vérifier dans l'ordre l'état des interfaces, les routes, les rôles inside et outside, la liste des sources (masque générique compris), la règle de surcharge, puis les entrées statiques.</p>`
    },
    {
      titre: "Les limites du NAT : six situations de terrain",
      niveau: 3,
      enonce: `
<p>Pour chaque situation, expliquez le mécanisme en cause et la solution recommandée par le cours.</p>
<ol>
  <li>Après le remplacement du routeur d'accès d'une agence, les correspondants n'entendent plus les agents lors des appels sortants, alors que les agents les entendent.</li>
  <li>Un télétravailleur derrière la box de son domicile doit monter un tunnel IPsec vers le siège. Son collègue affirme que « IPsec ne passe pas le NAT ».</li>
  <li>Une agence a installé un pare-feu derrière la box de l'opérateur, qui fait elle-même du NAT. La redirection de port créée sur le pare-feu ne fonctionne pas depuis Internet.</li>
  <li>Une nouvelle agence raccordée à la fibre ne peut publier aucun service ; la box affiche une adresse WAN <code>100.80.17.4</code>.</li>
  <li>Au siège, un commercial tape <code>https://203.0.113.10</code> pour montrer le portail à un client : la page ne s'affiche pas, alors qu'elle fonctionne depuis Internet.</li>
  <li>Un dirigeant affirme : « Nous avons du NAT, donc nous n'avons pas besoin de règles de pare-feu. » Que lui répondez-vous ? Que deviendrait cet argument en IPv6 ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>SIP et ALG.</strong> La signalisation SIP transporte des adresses et des ports dans ses données ; le nouveau routeur active un ALG SIP qui les réécrit maladroitement, alors que l'opérateur gère déjà la traversée du NAT. Solution : désactiver l'ALG SIP, comme le recommande l'opérateur. Symptôme à retenir : son dans un seul sens = NAT ou filtrage du flux RTP.</li>
  <li><strong>IPsec et NAT-T.</strong> Le mode AH, qui authentifie l'en-tête IP, est en effet incompatible avec la traduction. Mais le mode ESP, utilisé par les VPN courants, passe le NAT grâce à NAT-T, qui encapsule les paquets dans UDP, port 4500. Il faut donc que ce port soit autorisé.</li>
  <li><strong>Double NAT.</strong> Le paquet venu d'Internet arrive d'abord sur la box, qui n'a aucune entrée pour lui. Il faudrait créer la redirection sur les deux équipements. Solution propre : passer la box en mode pont (ou placer le pare-feu en DMZ de la box) pour qu'une seule traduction subsiste.</li>
  <li><strong>CGNAT.</strong> <code>100.80.17.4</code> appartient à <code>100.64.0.0/10</code> (deuxième octet entre 64 et 127) : l'opérateur traduit lui-même vers une adresse publique partagée entre de nombreux clients, chacun ne disposant que d'une tranche de ports. Aucune redirection ni VPN entrant n'est possible. Solution : une offre avec adresse IPv4 fixe, ou IPv6.</li>
  <li><strong>NAT en épingle (hairpin).</strong> Le paquet du commercial devrait entrer et ressortir par la même interface après traduction, ce que de nombreux équipements ne font pas sans réglage. Solution propre : le DNS interne résout le nom du portail directement vers <code>172.16.50.10</code> pour les clients internes (voir m09-c02).</li>
  <li><strong>Le NAT n'est pas un pare-feu.</strong> Il bloque, par effet de bord, les connexions entrantes non sollicitées, mais il ne filtre ni les flux sortants (un poste compromis se connecte librement à l'extérieur), ni le contenu, ni les services publiés par redirection. En IPv6, chaque machine a une adresse globale et le NAT n'est normalement pas utilisé : sans règles de filtrage, tout poste serait joignable depuis Internet. La politique de filtrage (m13-c03) reste indispensable dans les deux cas.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quand PC-SIE-012 (10.10.20.123) navigue sur Internet à travers FW-SIE-01, quelle est son adresse inside global ?", choix: ["10.10.20.123", "203.0.113.10", "198.51.100.80", "10.255.0.6"], bonne: 1, explication: "Inside global est l'adresse de l'hôte interne vue depuis Internet, après traduction : l'adresse publique du pare-feu. 10.10.20.123 est l'inside local, 198.51.100.80 l'adresse du serveur externe (outside), 10.255.0.6 l'adresse de transit du pare-feu côté interne." },
      { q: "Quel mode de traduction permet aux 50 salariés de partager une seule adresse publique ?", choix: ["NAT statique", "NAT dynamique", "PAT (surcharge)"], bonne: 2, explication: "Le PAT traduit aussi le port source : chaque connexion reçoit un couple adresse publique et port unique. Le NAT statique associe une adresse privée à une adresse publique ; le NAT dynamique ne laisse sortir simultanément qu'autant d'hôtes qu'il y a d'adresses dans le pool." },
      { q: "Quel mot-clé, ajouté à ip nat inside source list, active le PAT sur un routeur Cisco ?", choix: ["static", "pool", "masquerade", "overload"], bonne: 3, explication: "overload active la surcharge. static crée une traduction permanente, pool désigne un groupe d'adresses pour le NAT dynamique, et masquerade est le mot-clé équivalent dans nftables sous Linux, pas dans Cisco IOS." },
      { q: "Un paquet arrive d'Internet sur 203.0.113.10, port 8080, sans aucune entrée correspondante dans la table. Que fait FW-SIE-01 ?", choix: ["Il le rejette", "Il le transmet à tous les postes", "Il le transmet à SRV-WEB01", "Il le transmet au premier poste de la table"], bonne: 0, explication: "Sans entrée, le paquet ne peut être associé à aucun hôte interne : il est rejeté. Seul le port 443 est redirigé vers SRV-WEB01 ; c'est pourquoi une connexion ne peut être initiée que de l'intérieur, sauf entrée statique." },
      { q: "En NAT dynamique avec un pool de trois adresses publiques, que se passe-t-il pour le quatrième poste qui veut sortir ?", choix: ["Il partage l'adresse du premier poste", "Sa connexion échoue jusqu'à ce qu'une traduction expire", "Il sort avec son adresse privée", "Il reçoit une adresse APIPA"], bonne: 1, explication: "Le NAT dynamique reste une traduction 1:1 : trois adresses, trois postes simultanés. Le partage d'une adresse suppose le PAT (overload) ; une adresse privée ne sort jamais sur Internet et l'APIPA concerne l'échec du DHCP." },
      { q: "Sur le routeur, on a oublié ip nat inside sur l'interface tournée vers les postes. Quel est le symptôme ?", choix: ["Le routeur refuse la commande overload", "Un message d'erreur s'affiche à chaque paquet", "Aucune traduction n'a lieu, sans aucun message", "Seuls les postes de l'agence sont traduits"], bonne: 2, explication: "La traduction ne s'applique qu'aux paquets qui passent d'une interface inside à une interface outside. Sans ip nat inside, rien n'est traduit et IOS n'affiche aucune erreur : il faut vérifier les listes Inside et Outside interfaces de show ip nat statistics." },
      { q: "Après un changement de routeur, les correspondants n'entendent plus les agents, qui les entendent. Quelle piste privilégier ?", choix: ["Un défaut matériel des téléphones IP", "Un ALG SIP qui réécrit mal la signalisation", "Une erreur dans les enregistrements DNS", "Un manque de ports disponibles pour le PAT"], bonne: 1, explication: "Un son dans un seul sens signale presque toujours un problème de NAT ou de filtrage du flux RTP. Un ALG SIP actif par défaut, alors que l'opérateur gère la traversée du NAT, réécrit maladroitement les adresses : on le désactive. Un DNS faux empêcherait l'enregistrement, et le PAT dispose de dizaines de milliers de ports." },
      { q: "Comment un tunnel IPsec en mode ESP traverse-t-il un NAT ?", choix: ["Il ne le peut pas", "Grâce à un ALG FTP", "En passant en mode AH", "Grâce à NAT-T, qui l'encapsule dans UDP port 4500"], bonne: 3, explication: "NAT Traversal encapsule les paquets ESP dans UDP, port 4500, ce qui permet au NAT de les traiter comme un flux UDP ordinaire. Le mode AH authentifie l'en-tête IP et devient incompatible avec toute traduction ; l'ALG FTP ne concerne que FTP." },
      { q: "Pour retrouver le poste à l'origine d'une connexion signalée depuis 203.0.113.10, que faut-il absolument ?", choix: ["L'adresse publique seule", "Le port source public et l'heure exacte, rapprochés des journaux de traduction", "L'adresse MAC du pare-feu", "Le nom du site visité"], bonne: 1, explication: "Tous les postes partagent 203.0.113.10 : seul le port public, à un instant précis, désigne une traduction donc une adresse privée. Il faut donc journaliser les traductions et synchroniser les horloges par NTP. L'adresse MAC du pare-feu et le nom du site ne distinguent pas les postes." },
      { q: "La box d'une nouvelle agence affiche l'adresse WAN 100.80.17.4. Peut-on y publier un service par redirection de port ?", choix: ["Oui, en créant la redirection sur la box", "Oui, à condition de passer la box en mode pont", "Non : l'opérateur pratique le CGNAT et partage l'adresse publique", "Oui, mais seulement pour le port 443"], bonne: 2, explication: "100.80.17.4 appartient à 100.64.0.0/10, l'espace partagé du CGNAT : l'adresse publique est partagée par plusieurs clients et l'opérateur ne crée pas de redirection pour un seul. Il faut une offre avec adresse IPv4 fixe, ou IPv6. Le mode pont ne change rien à la traduction faite chez l'opérateur." },
      { q: "Pourquoi dit-on que le NAT n'est pas un mécanisme de sécurité ?", choix: ["Parce qu'il ne filtre ni les flux sortants, ni le contenu, ni les services publiés", "Parce qu'il chiffre mal les échanges avec Internet", "Parce qu'il révèle les adresses privées aux sites visités", "Parce qu'il bloque toutes les connexions sortantes des postes"], bonne: 0, explication: "Le NAT bloque par effet de bord les connexions entrantes non sollicitées, mais un poste compromis sort librement, le contenu n'est pas inspecté et un service redirigé est exposé à tous. Le NAT ne chiffre rien, masque les adresses privées et laisse passer les flux sortants : la protection vient du filtrage." },
      { q: "Au siège, un utilisateur n'arrive pas à ouvrir le portail en tapant 203.0.113.10, alors qu'il fonctionne depuis Internet. Quelle est la solution propre ?", choix: ["Ajouter une redirection du port 3389", "Désactiver le PAT pour les postes du siège", "Ajouter une route vers 203.0.113.10/32 sur chaque poste", "Faire résoudre le nom du portail vers 172.16.50.10 par le DNS interne"], bonne: 3, explication: "Le paquet devrait ressortir par l'interface par laquelle il est entré (NAT en épingle), ce que beaucoup d'équipements ne font pas sans réglage. Le DNS interne évite le problème en donnant directement l'adresse privée du serveur aux clients internes. Les autres propositions ne traitent pas la cause, et la redirection RDP serait même dangereuse." },
      { q: "Sous Linux, quel mot-clé de nftables réalise le PAT vers l'adresse de l'interface de sortie ?", choix: ["overload", "masquerade", "snat-pool", "forward"], bonne: 1, explication: "masquerade traduit les sources vers l'adresse de l'interface de sortie, dans une chaîne de type nat accrochée à postrouting. overload est le mot-clé Cisco ; il faut aussi activer le routage du noyau avec net.ipv4.ip_forward = 1." },
      { q: "Dans show ip nat translations, que signifie une ligne dont les colonnes outside affichent --- ?", choix: ["Une traduction expirée", "Une erreur de configuration", "L'entrée permanente d'une traduction statique, sans correspondant externe", "Une traduction PAT en attente"], bonne: 2, explication: "Une entrée statique, comme la redirection du port 443 vers SRV-WEB01, existe en permanence, même sans connexion en cours : elle n'a donc pas d'hôte externe associé. Chaque connexion réelle d'un client crée une ligne supplémentaire avec ses adresses outside." }
    ]
  },
  tp: {
    titre: "Mettre en place le PAT et la redirection de port de FW-SIE-01 dans Packet Tracer",
    duree: "2 h",
    objectif: "Construire dans Cisco Packet Tracer la sortie Internet du siège de Transports Durand, configurer le PAT et la redirection du port 443 vers SRV-WEB01, puis prouver la traduction par la table de traduction et provoquer la panne la plus fréquente.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Trois routeurs 2911 (RT-SIE-01, FW-SIE-01, RT-OPERATEUR), deux commutateurs 2960",
      "Deux PC internes (PC-SIE-012 et un second poste), deux serveurs (SRV-WEB01 dans la DMZ, WEB-EXT sur Internet) et un PC externe (CLIENT-EXT)"
    ],
    etapes: [
      { titre: "Construire la topologie", html: `
<p>Reproduisez la topologie du cours, simplifiée (le VLAN 20 est porté directement par une interface de RT-SIE-01, sans sous-interfaces) :</p>
<pre class="schema">
 PC-SIE-012 10.10.20.123 ─┐
 PC-2       10.10.20.117 ─┴─ SW ── Gi0/0 RT-SIE-01 Gi0/2 ──── Gi0/0 FW-SIE-01 Gi0/2 ── SW ── SRV-WEB01
                              10.10.20.254   10.255.0.5   10.255.0.6       172.16.50.254    172.16.50.10
                                                                     Gi0/1 203.0.113.10/29
                                                                           |
                                                          Gi0/0 RT-OPERATEUR 203.0.113.9/29
                                                          Gi0/1 198.51.100.1/24 ── WEB-EXT 198.51.100.80
                                                                                └─ CLIENT-EXT 198.51.100.23
</pre>
<p>Configurez les PC et serveurs en statique avec leur passerelle (<code>10.10.20.254</code>, <code>172.16.50.254</code>, <code>198.51.100.1</code>). Sur SRV-WEB01 et WEB-EXT, activez le service HTTPS (onglet Services). Les adresses <code>198.51.100.0/24</code> sont des adresses de documentation qui jouent le rôle d'Internet.</p>` },
      { titre: "Configurer RT-SIE-01 et le routeur de l'opérateur", html: `
<pre><code class="lang-cisco">hostname RT-SIE-01
interface GigabitEthernet0/0
 ip address 10.10.20.254 255.255.255.0
 no shutdown
interface GigabitEthernet0/2
 ip address 10.255.0.5 255.255.255.252
 no shutdown
exit
ip route 0.0.0.0 0.0.0.0 10.255.0.6</code></pre>
<pre><code class="lang-cisco">hostname RT-OPERATEUR
interface GigabitEthernet0/0
 ip address 203.0.113.9 255.255.255.248
 no shutdown
interface GigabitEthernet0/1
 ip address 198.51.100.1 255.255.255.0
 no shutdown</code></pre>
<p><strong>Important</strong> : ne donnez à RT-OPERATEUR <strong>aucune route</strong> vers <code>10.0.0.0/8</code> ni vers <code>172.16.0.0/12</code>. Comme un vrai opérateur, il ignore vos adresses privées : sans traduction, aucune réponse ne pourra revenir. C'est ce qui rendra la preuve du NAT incontestable.</p>` },
      { titre: "Configurer FW-SIE-01", html: `
<p>Saisissez la configuration du cours (section 7) :</p>
<pre><code class="lang-cisco">hostname FW-SIE-01
interface GigabitEthernet0/0
 description Transit vers RT-SIE-01
 ip address 10.255.0.6 255.255.255.252
 ip nat inside
 no shutdown
interface GigabitEthernet0/1
 description Acces Internet (operateur)
 ip address 203.0.113.10 255.255.255.248
 ip nat outside
 no shutdown
interface GigabitEthernet0/2
 description DMZ
 ip address 172.16.50.254 255.255.255.0
 ip nat inside
 no shutdown
exit
access-list 1 permit 10.10.0.0 0.0.255.255
access-list 1 permit 10.20.0.0 0.0.255.255
access-list 1 permit 172.16.50.0 0.0.0.255
ip nat inside source list 1 interface GigabitEthernet0/1 overload
ip nat inside source static tcp 172.16.50.10 443 203.0.113.10 443
ip route 0.0.0.0 0.0.0.0 203.0.113.9
ip route 10.0.0.0 255.0.0.0 10.255.0.5</code></pre>
<p>Vérifiez avec <code>show ip interface brief</code> que les trois interfaces sont <code>up</code>, puis avec <code>show ip nat statistics</code> que <code>Gi0/0</code> et <code>Gi0/2</code> sont listées en inside et <code>Gi0/1</code> en outside.</p>` },
      { titre: "Prouver le PAT", html: `
<p>Sur PC-SIE-012, ouvrez le navigateur (onglet Desktop) vers <code>https://198.51.100.80</code>, puis faites de même sur le second poste. Immédiatement après, sur FW-SIE-01 :</p>
<pre><code class="lang-cisco">show ip nat translations</code></pre>
<p>Exemple représentatif :</p>
<pre class="terminal">Pro  Inside global         Inside local          Outside local         Outside global
tcp  203.0.113.10:443      172.16.50.10:443      ---                   ---
tcp  203.0.113.10:1025     10.10.20.123:1025     198.51.100.80:443     198.51.100.80:443
tcp  203.0.113.10:1024     10.10.20.117:1025     198.51.100.80:443     198.51.100.80:443</pre>
<p>Les ports dépendent de Packet Tracer. Relevez pour chaque ligne l'inside local et l'inside global. Les deux postes sortent avec la même adresse <code>203.0.113.10</code>, distingués par le port public. Puisque RT-OPERATEUR ne connaît pas <code>10.10.20.0/24</code>, la page affichée prouve à elle seule que la traduction a eu lieu. Un <code>ping 198.51.100.80</code> depuis un poste crée de même des entrées <code>icmp</code>.</p>` },
      { titre: "Prouver la redirection de port", html: `
<p>Sur CLIENT-EXT, ouvrez le navigateur vers <code>https://203.0.113.10</code> : la page de SRV-WEB01 s'affiche. Relancez <code>show ip nat translations</code> et repérez la nouvelle ligne dont l'outside est <code>198.51.100.23</code>. Testez ensuite depuis CLIENT-EXT un <code>ping 10.10.20.123</code> et un <code>ping 172.16.50.10</code> : tous deux échouent, car les adresses privées ne sont pas routées sur « Internet ». Seul le port 443 de l'adresse publique est publié.</p>` },
      { titre: "Provoquer la panne la plus fréquente", html: `
<pre><code class="lang-cisco">configure terminal
interface GigabitEthernet0/0
 no ip nat inside
end
clear ip nat translation *
show ip nat statistics</code></pre>
<p>Depuis PC-SIE-012, rouvrez <code>https://198.51.100.80</code> : la page ne s'affiche plus. Le paquet part bien vers Internet, mais avec sa source privée <code>10.10.20.123</code>, à laquelle RT-OPERATEUR ne sait pas répondre. <code>show ip nat statistics</code> ne cite plus que <code>Gi0/2</code> en inside et <code>show ip nat translations</code> ne montre plus que l'entrée statique : aucune erreur n'a été affichée. Rétablissez <code>ip nat inside</code> sur <code>Gi0/0</code> et vérifiez le retour à la normale.</p>` },
      { titre: "Tester la limite du NAT dynamique", html: `
<p>Remplacez provisoirement le PAT par un NAT dynamique sur un pool d'une seule adresse libre du bloc :</p>
<pre><code class="lang-cisco">configure terminal
do clear ip nat translation *
no ip nat inside source list 1 interface GigabitEthernet0/1 overload
ip nat pool PUBLIQUES 203.0.113.12 203.0.113.12 netmask 255.255.255.248
ip nat inside source list 1 pool PUBLIQUES
end
clear ip nat translation *</code></pre>
<p>Ouvrez la page externe depuis PC-SIE-012, puis depuis le second poste. Observez dans <code>show ip nat translations</code> que seul le premier obtient une traduction vers <code>203.0.113.12</code> ; le second échoue tant que la traduction du premier n'a pas expiré (ou jusqu'à un <code>clear ip nat translation *</code>). Restaurez enfin la configuration en PAT (videz les traductions avec clear ip nat translation *, supprimez la règle de pool et remettez la ligne <code>overload</code>).</p>` }
    ],
    verification: [
      "RT-OPERATEUR n'a aucune route vers 10.0.0.0/8 ni 172.16.0.0/12 (show ip route)",
      "show ip nat statistics cite Gi0/0 et Gi0/2 en inside et Gi0/1 en outside",
      "show ip nat translations montre les deux postes internes traduits vers 203.0.113.10 avec des ports publics différents",
      "CLIENT-EXT affiche le portail de SRV-WEB01 par https://203.0.113.10 et une ligne de traduction avec l'outside 198.51.100.23 apparaît",
      "Sans ip nat inside sur Gi0/0, la navigation des postes échoue et aucune traduction dynamique n'est créée ; tout revient après correction",
      "Avec un pool d'une seule adresse sans overload, un seul poste sort à la fois ; la configuration finale est revenue en PAT"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez un second site dans la topologie : RT-GRE-01, relié à RT-SIE-01 par la liaison <code>10.255.0.0/30</code>, avec un PC dans <code>10.20.20.0/24</code>, puis vérifiez dans la table de traduction de FW-SIE-01 que le poste de l'agence sort lui aussi par <code>203.0.113.10</code> grâce à la deuxième ligne de la liste d'accès 1 (le routage statique nécessaire est détaillé au chapitre m08-c02). Ensuite, créez une traduction statique 1:1 de <code>203.0.113.12</code> vers un second serveur de la DMZ (<code>172.16.50.20</code>) et comparez son comportement avec celui de la redirection de port : quels ports de <code>203.0.113.12</code> deviennent joignables depuis CLIENT-EXT ? Concluez sur la nécessité d'un vrai filtrage (chapitre m13-c03).</p>`
  }
});
