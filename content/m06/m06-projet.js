COURSE.registerProjet({
  module: "m06",
  titre: "Plan d'adressage complet d'une PME multi-sites",
  duree: "5 h",
  contexte: `
<p>Transports Durand, PME de transport et de logistique de 50 salariés, prépare trois projets pour l'année prochaine. Le responsable informatique vous confie la mise à jour de son plan d'adressage :</p>
<blockquote><p>« Nous ouvrons un entrepôt à Valence, nous installons des caméras au siège, nous voulons sortir les serveurs exposés de la DMZ actuelle pour mieux les cloisonner, et l'opérateur nous propose IPv6. Je veux un plan d'adressage unique, IPv4 et IPv6, vérifié au bit près, que n'importe quel technicien puisse appliquer sans me poser de questions. Le prestataire m'a envoyé un brouillon : vérifiez-le avant que quiconque ne s'en serve. »</p></blockquote>

<h3>L'existant (référentiel du laboratoire et chapitres m06-c04 et m06-c05)</h3>
<table>
  <thead><tr><th>Élément</th><th>Adressage</th></tr></thead>
  <tbody>
    <tr><td>Siège de Lyon</td><td><code>10.10.0.0/16</code> : VLAN 10 SERVEURS <code>10.10.10.0/24</code>, 20 UTILISATEURS <code>10.10.20.0/24</code>, 30 VOIP <code>10.10.30.0/24</code>, 40 WIFI-INVITES <code>10.10.40.0/24</code>, 99 ADMIN <code>10.10.99.0/24</code> ; passerelle en <code>.254</code></td></tr>
    <tr><td>Agence de Grenoble</td><td><code>10.20.0.0/16</code> : VLAN 20 <code>10.20.20.0/24</code>, passerelle <code>10.20.20.254</code></td></tr>
    <tr><td>Infrastructure</td><td><code>10.255.0.0/16</code> : liaison inter-sites <code>10.255.0.0/30</code> (RT-SIE-01 <code>.1</code>, RT-GRE-01 <code>.2</code>), transit <code>10.255.0.4/30</code> (RT-SIE-01 <code>.5</code>, FW-SIE-01 <code>.6</code>)</td></tr>
    <tr><td>DMZ</td><td><code>172.16.50.0/24</code>, SRV-WEB01 en <code>172.16.50.10</code>, passerelle FW-SIE-01 <code>172.16.50.254</code></td></tr>
    <tr><td>Adresses publiques</td><td>Bloc <code>203.0.113.8/29</code> : <code>.9</code> routeur de l'opérateur, <code>.10</code> PAT et redirection du port 443 vers SRV-WEB01, <code>.11</code> VPN des télétravailleurs, <code>.12</code> à <code>.14</code> libres</td></tr>
    <tr><td>NAT sur FW-SIE-01</td><td>Liste d'accès 1 : <code>10.10.0.0 0.0.255.255</code>, <code>10.20.0.0 0.0.255.255</code>, <code>172.16.50.0 0.0.0.255</code> ; <code>ip nat inside source list 1 interface GigabitEthernet0/1 overload</code></td></tr>
    <tr><td>IPv6 (plan préparé en m06-c06)</td><td>Un /48 par site : siège <code>2001:db8:10::/48</code>, agence <code>2001:db8:20::/48</code> ; identifiant de sous-réseau = numéro de VLAN ; routeur en <code>::254</code> et <code>fe80::254</code> ; liaisons dans <code>2001:db8:10:ff00::</code></td></tr>
  </tbody>
</table>

<h3>Les nouveaux besoins</h3>
<div class="callout info"><strong>Hypothèses de projet</strong><p>Le site de Valence, ses équipements (RT-VAL-01, SW-VAL-01, postes PC-VAL-001 à PC-VAL-012), les caméras du siège, les zones de service et leurs serveurs (SRV-EDI01, SRV-MX01, FW-SIE-02) n'existent pas dans le référentiel du laboratoire : ce sont des hypothèses propres à ce projet. Le bloc <code>10.30.0.0/16</code> et la liaison <code>10.255.0.8/30</code> reprennent l'exemple du chapitre m06-c04. Attention : dans le laboratoire, le chapitre m08-c02 attribue déjà <code>10.255.0.8/30</code> à la liaison de secours entre le siège et Grenoble ; si Valence ouvrait réellement, l'une des deux liaisons devrait être renumérotée (par exemple <code>10.255.0.16/30</code>).</p></div>
<ol>
  <li><strong>Entrepôt de Valence</strong> (20 personnes). Il reçoit le bloc <code>10.30.0.0/16</code> et applique les conventions du siège. Besoins : VLAN 20 UTILISATEURS (12 postes fixes, 6 portables, 2 imprimantes), VLAN 30 VOIP (8 téléphones), VLAN 50 VIDEO (16 caméras), VLAN 60 TERMINAUX (30 terminaux de quai Wi-Fi sous Android, qui lisent les codes-barres des colis), VLAN 99 ADMIN. Routeur RT-VAL-01, passerelle de chaque VLAN en <code>.254</code>. Valence n'a pas d'accès Internet propre : tout son trafic Internet passe par le siège, comme celui de Grenoble.</li>
  <li><strong>Liaisons</strong> : une liaison siège–Valence (RT-SIE-01 et RT-VAL-01) et une liaison de secours Grenoble–Valence (RT-GRE-01 et RT-VAL-01), dans le bloc d'infrastructure.</li>
  <li><strong>Caméras du siège</strong> : un VLAN 50 VIDEO pour 24 caméras et un enregistreur vidéo, tous en adresses statiques.</li>
  <li><strong>Zones de service</strong>, derrière FW-SIE-01, regroupées dans le seul bloc <code>172.16.60.0/24</code> pour qu'une seule route et un seul objet de pare-feu les désignent :
    <ul>
      <li>VPN-NOMADES : la plage d'adresses attribuée aux postes connectés en VPN, jusqu'à 80 connexions simultanées (salariés en déplacement et sous-traitants) ;</li>
      <li>DMZ-PARTENAIRES : le serveur d'échange de données avec les clients chargeurs SRV-EDI01 (SFTP et HTTPS) et ses futurs compagnons, 18 adresses prévues, passerelle comprise ;</li>
      <li>DMZ-MESSAGERIE : les relais de messagerie, dont SRV-MX01 : 3 relais prévus plus la passerelle, soit 4 adresses ;</li>
      <li>SYNC-FW : une liaison de synchronisation entre FW-SIE-01 et un futur second pare-feu FW-SIE-02.</li>
    </ul></li>
  <li><strong>Publications</strong> : SRV-EDI01 doit être joignable depuis Internet en SFTP (TCP 22) et en HTTPS (TCP 443) sur une adresse publique qui lui est propre, <code>203.0.113.12</code>. SRV-MX01 doit envoyer et recevoir le courrier avec l'adresse <code>203.0.113.13</code>, qui porte l'enregistrement DNS inverse du domaine <code>durand-transports.example</code>.</li>
  <li><strong>IPv6</strong> : l'opérateur du siège attribue un /48 par site et les achemine tous vers FW-SIE-01, puisque l'agence et l'entrepôt sortent par le siège ; Valence reçoit <code>2001:db8:30::/48</code> (préfixes de documentation). Toutes les zones internes, la DMZ et les zones de service doivent recevoir un préfixe IPv6.</li>
</ol>`,
  cahierDesCharges: [
    "Dimensionner chaque nouveau réseau à partir du besoin, avec la formule 2^h - 2 et une marge : aucun sous-réseau rempli à plus de 70 à 80 % dès sa création, hors liaisons point à point.",
    "Respecter les conventions du plan existant : un /16 par site, un /24 par VLAN avec le numéro de VLAN en troisième octet, passerelle en .254, liaisons en /30 dans 10.255.0.0/16, aucun chevauchement avec l'existant.",
    "Attribuer les zones de service par VLSM dans 172.16.60.0/24, du plus grand besoin au plus petit, en laissant l'espace libre groupé en fin de bloc, et prouver l'absence de chevauchement en binaire.",
    "Donner pour chaque réseau IPv4 : adresse, préfixe, masque décimal, masque générique, plage d'hôtes, diffusion, passerelle, adresses statiques et plage DHCP éventuelle.",
    "Vérifier les résumés de routes : un résumé exact pour Valence, un pour les liaisons, un pour les zones de service, et signaler tout résumé trop large.",
    "Auditer le brouillon du prestataire ligne par ligne : chaque erreur est expliquée et corrigée.",
    "Mettre à jour la traduction d'adresses de FW-SIE-01 : sortie en PAT de Valence et des zones de service, publication de SRV-EDI01 sur 203.0.113.12 (ports 22 et 443 seulement), traduction statique de SRV-MX01 sur 203.0.113.13, sans toucher aux traductions existantes.",
    "Établir le plan IPv6 : un /64 par réseau, identifiant de sous-réseau lisible, adresses statiques des serveurs et des routeurs, mode d'autoconfiguration de chaque réseau, conséquences de l'absence de NAT sur le filtrage.",
    "N'utiliser que des adresses privées RFC 1918, le bloc public 203.0.113.8/29 et des préfixes IPv6 de documentation 2001:db8::/32 ; écrire toutes les adresses IPv6 sous leur forme canonique.",
    "Fournir une procédure de vérification utilisable sur le terrain (commandes Windows, Linux et Cisco IOS)."
  ],
  livrables: [
    "Le tableau des besoins et du dimensionnement de chaque nouveau réseau",
    "Le plan d'adressage IPv4 maître (siège, agence, Valence, infrastructure, DMZ, zones de service) avec toutes les colonnes du cahier des charges",
    "La note VLSM des zones de service, avec la vérification binaire et les blocs restés libres",
    "Le rapport d'audit du brouillon du prestataire",
    "Le tableau des adresses publiques, la configuration NAT de FW-SIE-01 et la table de traduction attendue",
    "Le plan IPv6 complet et la note de sécurité IPv6",
    "Un schéma d'ensemble des sites et des zones, et une fiche de vérification d'une page"
  ],
  etapes: [
    { titre: "Recenser les besoins et dimensionner", html: `
<p>Dressez un tableau avec une ligne par nouveau réseau : nom, nombre d'hôtes aujourd'hui, nombre prévu, préfixe minimal (plus petit <em>h</em> tel que 2<sup><em>h</em></sup> − 2 couvre le besoin), préfixe retenu et taux de remplissage. Pour chaque réseau, comptez toutes les interfaces : postes, portables, imprimantes, terminaux, caméras, enregistreur, et la passerelle elle-même.</p>
<p>Répondez ensuite :</p>
<ol>
  <li>Quels réseaux reçoivent un /24 par convention, alors qu'un préfixe plus long suffirait ? Pourquoi est-ce acceptable dans <code>10.0.0.0/8</code> (voir m06-c04) ?</li>
  <li>Pour les zones de service, la convention « un /24 par zone » s'applique-t-elle ? Pourquoi le responsable veut-il les loger dans un seul /24 ?</li>
  <li>Pour la DMZ-PARTENAIRES, un /28 suffirait-il ? Appliquez la règle de remplissage.</li>
</ol>
<p><strong>Point de contrôle</strong> : chaque préfixe retenu est justifié par un calcul de la forme 2<sup><em>h</em></sup> − 2 ≥ besoin, et aucun réseau, hors liaisons point à point, n'est rempli à plus de 80 %.</p>` },
    { titre: "Adresser le siège, Valence et les liaisons", html: `
<ol>
  <li>Donnez le réseau du VLAN 50 VIDEO du siège, la passerelle, et une convention d'adresses statiques pour l'enregistreur et les 24 caméras.</li>
  <li>Découpez <code>10.30.0.0/16</code> en /24 selon la convention du numéro de VLAN. Pour chacun des cinq VLAN de Valence, donnez adresse, masque, plage d'hôtes, diffusion, passerelle, adresses statiques et plage DHCP. Quels VLAN n'ont pas de plage DHCP ?</li>
  <li>Attribuez les deux liaisons : prenez les deux prochains /30 libres de <code>10.255.0.0/16</code>. Donnez pour chacune l'adresse réseau, les deux adresses utiles, la diffusion, et quel routeur porte quelle adresse.</li>
  <li>Prouvez en binaire, sur le dernier octet, que les quatre liaisons ne se chevauchent pas, puis calculez le résumé exact des quatre liaisons.</li>
  <li>Quelle route unique le siège utilise-t-il pour joindre tout Valence ? Pourquoi FW-SIE-01 n'a-t-il besoin d'aucune nouvelle route pour joindre Valence (relisez sa configuration en m06-c05) ?</li>
</ol>
<p><strong>Point de contrôle</strong> : aucune passerelle ni aucune réservation n'est dans une plage DHCP, et chaque /30 commence sur un multiple de 4.</p>` },
    { titre: "Attribuer les zones de service par VLSM", html: `
<ol>
  <li>Classez les quatre besoins du plus grand au plus petit et attribuez-les dans <code>172.16.60.0/24</code>, chacun aligné sur un multiple de sa taille. Pour chacun : adresse, préfixe, masque, masque générique, plage d'hôtes, diffusion, adresses de la passerelle et des serveurs.</li>
  <li>Vérifiez en binaire (dernier octet) que le début de chaque zone n'appartient à aucune zone précédente, et que chaque adresse réseau a bien tous ses bits d'hôte à 0.</li>
  <li>Listez les blocs restés libres sous la forme de sous-réseaux alignés les plus grands possibles.</li>
  <li>Le résumé de ces quatre zones est-il exact ? Un collègue propose d'annoncer la DMZ et les zones de service sous un seul résumé, en partant de <code>172.16.50.0/24</code> et <code>172.16.60.0/24</code>. Calculez-le par la méthode des bits communs et dites ce que vous en pensez.</li>
  <li>Que se serait-il passé si vous aviez attribué les zones du plus petit au plus grand ?</li>
</ol>
<p><strong>Point de contrôle</strong> : la somme des tailles des blocs attribués et des blocs libres fait exactement 256.</p>` },
    { titre: "Auditer le brouillon du prestataire", html: `
<p>Le prestataire a transmis l'extrait suivant. Pour chaque ligne, dites si elle est juste ; si elle est fausse, expliquez l'erreur et donnez la correction.</p>
<table>
  <thead><tr><th>N°</th><th>Objet</th><th>Proposition du prestataire</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>VLAN 50 VIDEO du siège</td><td><code>10.10.50.0/24</code>, passerelle <code>10.10.50.255</code></td></tr>
    <tr><td>2</td><td>Liaison siège–Valence</td><td><code>10.255.0.6/30</code> : RT-SIE-01 <code>10.255.0.6</code>, RT-VAL-01 <code>10.255.0.7</code></td></tr>
    <tr><td>3</td><td>Liaison Grenoble–Valence</td><td><code>10.255.0.12/30</code> : RT-GRE-01 <code>10.255.0.13</code>, RT-VAL-01 <code>10.255.0.14</code></td></tr>
    <tr><td>4</td><td>VPN-NOMADES</td><td><code>172.16.60.64/25</code></td></tr>
    <tr><td>5</td><td>DMZ-PARTENAIRES (18 adresses)</td><td><code>172.16.60.128/28</code></td></tr>
    <tr><td>6</td><td>DMZ-MESSAGERIE</td><td><code>172.16.60.160</code>, masque <code>255.255.255.250</code></td></tr>
    <tr><td>7</td><td>DHCP du VLAN 20 de Valence</td><td>de <code>10.30.20.100</code> à <code>10.30.20.254</code></td></tr>
    <tr><td>8</td><td>VLAN 99 ADMIN de Valence</td><td><code>10.30.99.0/24</code>, passerelle <code>10.30.99.254</code>, aucune plage DHCP</td></tr>
    <tr><td>9</td><td>Liste d'accès du PAT</td><td><code>access-list 1 permit 10.30.0.0 0.0.0.255</code></td></tr>
    <tr><td>10</td><td>Publication de la messagerie</td><td>redirection du port 25 de <code>203.0.113.10</code> vers <code>172.16.60.161</code></td></tr>
    <tr><td>11</td><td>IPv6 du VLAN 20 de Valence</td><td><code>2001:db8:30:20::/80</code></td></tr>
    <tr><td>12</td><td>IPv6 de SRV-EDI01</td><td><code>2001:db8:10::d061::130</code></td></tr>
    <tr><td>13</td><td>IPv6 du VLAN 99 de Valence</td><td><code>2001:db8:30:99::/64</code></td></tr>
  </tbody>
</table>
<p><strong>Point de contrôle</strong> : chaque erreur est rattachée à une règle précise d'un chapitre du module (m06-c01 à m06-c06).</p>` },
    { titre: "Mettre à jour la traduction d'adresses", html: `
<ol>
  <li>Complétez le tableau des adresses du bloc <code>203.0.113.8/29</code> après le projet.</li>
  <li>Réécrivez la liste d'accès 1 de FW-SIE-01 : quelles sources doivent sortir en PAT ? Donnez chaque ligne avec son masque générique. Faut-il y mettre SRV-MX01 ? Pourquoi ne pas écrire simplement <code>permit 10.0.0.0 0.255.255.255</code> ?</li>
  <li>Écrivez les lignes Cisco IOS de publication de SRV-EDI01 et de SRV-MX01. Justifiez le choix entre redirection de port et NAT statique 1:1 pour chacun.</li>
  <li>Donnez, avec le vocabulaire inside local, inside global, outside local et outside global, les traductions attendues pour : un poste de Valence <code>10.30.20.104</code> (port source 50744) qui consulte <code>198.51.100.80</code> en HTTPS ; un partenaire <code>198.51.100.23</code> (port 61002) qui se connecte en SFTP à SRV-EDI01 ; SRV-MX01 (port source 41522) qui envoie un courrier au serveur <code>192.0.2.25</code>.</li>
  <li>Quelles règles de filtrage le NAT statique de SRV-MX01 rend-il indispensables ?</li>
</ol>
<p>Les interfaces de FW-SIE-01 vers les nouvelles zones sont déclarées <code>ip nat inside</code>, comme celle de la DMZ ; leur configuration détaillée relève des modules m07 et m08 et n'est pas demandée ici.</p>
<p><strong>Point de contrôle</strong> : les traductions existantes (PAT sur <code>.10</code>, redirection du port 443 vers SRV-WEB01, VPN sur <code>.11</code>) sont inchangées.</p>` },
    { titre: "Établir le plan IPv6", html: `
<ol>
  <li>Donnez le préfixe /64 de chaque VLAN du siège (VLAN 50 compris), de l'agence et de Valence, en suivant la convention du cours.</li>
  <li>La DMZ et les zones de service ne sont pas des VLAN du référentiel. Proposez une convention lisible pour leurs /64, et expliquez pourquoi le VLSM disparaît en IPv6.</li>
  <li>Le cours réserve <code>2001:db8:10:ff00::</code> aux liaisons d'infrastructure. Combien de /64 faut-il pour les quatre liaisons ? Proposez une convention qui rappelle leur adressage IPv4, et les adresses des routeurs.</li>
  <li>Donnez les adresses IPv6 statiques de SRV-WEB01, SRV-EDI01, SRV-MX01, et les deux adresses de la passerelle du VLAN 20 de Valence.</li>
  <li>Pour chaque type de réseau (postes, téléphonie, caméras, terminaux de quai, Wi-Fi invités, serveurs), choisissez le mode d'autoconfiguration et les indicateurs M et O. Justifiez le choix pour les terminaux de quai.</li>
  <li>Sans NAT, comment SRV-EDI01 est-il joint en IPv6 depuis Internet ? Rédigez la note de sécurité IPv6 : règles de filtrage de FW-SIE-01, messages ICMPv6, annonces de routeur.</li>
</ol>
<p><strong>Point de contrôle</strong> : toutes vos adresses IPv6 comptent huit groupes une fois développées, sont écrites sous forme canonique, et tous vos réseaux locaux sont des /64.</p>` },
    { titre: "Assembler le dossier et la fiche de vérification", html: `
<p>Assemblez le dossier : tableau des besoins, plan IPv4 maître trié par site puis par VLAN, note VLSM, rapport d'audit, partie NAT, plan IPv6, schéma d'ensemble (sites, liaisons, pare-feu, DMZ, zones de service, adresses publiques). Rédigez enfin une <strong>fiche de vérification</strong> d'une page : pour un poste de Valence, un serveur et le pare-feu, les commandes qui prouvent que l'adressage est appliqué comme prévu.</p>
<p>Contrôlez vos calculs avec les outils du chapitre m06-c03 (<code>ipcalc</code>, <code>sipcalc</code> ou la fonction PowerShell), en commençant toujours par le calcul à la main.</p>
<p><strong>Point de contrôle final</strong> : un technicien qui n'a pas suivi le projet configure un nouveau poste de Valence, publie un service sur <code>203.0.113.14</code> ou ajoute un VLAN au siège à l'aide de votre seul dossier, sans créer de chevauchement.</p>` }
  ],
  corrige: `
<h3>1. Besoins et dimensionnement</h3>
<table>
  <thead><tr><th>Réseau</th><th>Hôtes aujourd'hui</th><th>Préfixe minimal</th><th>Préfixe retenu</th><th>Remplissage</th></tr></thead>
  <tbody>
    <tr><td>VLAN 50 VIDEO siège</td><td>24 caméras + 1 enregistreur + passerelle = 26</td><td>/27 (30 hôtes)</td><td>/24 (convention)</td><td>10 %</td></tr>
    <tr><td>VLAN 20 Valence</td><td>12 + 6 + 2 + passerelle = 21</td><td>/27</td><td>/24 (convention)</td><td>8 %</td></tr>
    <tr><td>VLAN 30 Valence</td><td>8 + passerelle = 9</td><td>/28 (14 hôtes)</td><td>/24 (convention)</td><td>4 %</td></tr>
    <tr><td>VLAN 50 Valence</td><td>16 + passerelle = 17</td><td>/27</td><td>/24 (convention)</td><td>7 %</td></tr>
    <tr><td>VLAN 60 Valence</td><td>30 + passerelle = 31</td><td>/26 (62 hôtes)</td><td>/24 (convention)</td><td>12 %</td></tr>
    <tr><td>VLAN 99 Valence</td><td>quelques équipements</td><td>/28</td><td>/24 (convention)</td><td>faible</td></tr>
    <tr><td>Liaisons</td><td>2</td><td>/30</td><td>/30</td><td>100 % (normal pour un lien point à point)</td></tr>
    <tr><td>VPN-NOMADES</td><td>80</td><td>/25 (126 hôtes), car /26 n'offre que 62</td><td>/25</td><td>63 %</td></tr>
    <tr><td>DMZ-PARTENAIRES</td><td>18, passerelle comprise</td><td>/27 (30 hôtes), car /28 n'offre que 14</td><td>/27</td><td>60 %</td></tr>
    <tr><td>DMZ-MESSAGERIE</td><td>3 relais + passerelle = 4</td><td>/29 (6 hôtes)</td><td>/29</td><td>67 %</td></tr>
    <tr><td>SYNC-FW</td><td>2</td><td>/30</td><td>/30</td><td>100 %</td></tr>
  </tbody>
</table>
<ol>
  <li>Tous les VLAN reçoivent un /24 alors qu'un /26, un /27 ou même un /28 suffirait. Dans <code>10.0.0.0/8</code>, les adresses sont abondantes : la lisibilité (troisième octet = VLAN, masque <code>255.255.255.0</code> partout, passerelle en <code>.254</code>) vaut plus que l'économie, et elle réduit les erreurs de saisie (m06-c04).</li>
  <li>Non : les zones de service ne sont pas des VLAN de site, et le responsable veut une seule route et un seul objet de pare-feu. C'est une contrainte d'espace, la situation exacte où le VLSM s'impose : on taille chaque zone au plus juste, avec sa marge, dans le /24 imposé.</li>
  <li>Un /28 offre 2<sup>4</sup> − 2 = 14 adresses d'hôtes, moins que les 18 prévues : il est trop petit avant même la marge. Le /27 (30 hôtes) est rempli à 60 % : il convient.</li>
</ol>

<h3>2. Siège, Valence et liaisons</h3>
<p><strong>VLAN 50 VIDEO du siège</strong> : <code>10.10.50.0/24</code>, masque <code>255.255.255.0</code>, hôtes <code>10.10.50.1</code> à <code>10.10.50.254</code>, diffusion <code>10.10.50.255</code>, passerelle <code>10.10.50.254</code>. Convention proposée : enregistreur <code>10.10.50.10</code>, caméras <code>10.10.50.21</code> à <code>10.10.50.44</code>, aucune plage DHCP. Le numéro de VLAN 50 était libre au siège.</p>
<table>
  <thead><tr><th>VLAN Valence</th><th>Réseau</th><th>Hôtes</th><th>Diffusion</th><th>Passerelle</th><th>Statiques et réservations</th><th>Plage DHCP</th></tr></thead>
  <tbody>
    <tr><td>20 UTILISATEURS</td><td><code>10.30.20.0/24</code></td><td>.1 à .254</td><td>.255</td><td>.254</td><td>.1 à .99 : imprimantes, réservations</td><td>.100 à .200</td></tr>
    <tr><td>30 VOIP</td><td><code>10.30.30.0/24</code></td><td>.1 à .254</td><td>.255</td><td>.254</td><td>.1 à .99 : équipements fixes</td><td>.100 à .200</td></tr>
    <tr><td>50 VIDEO</td><td><code>10.30.50.0/24</code></td><td>.1 à .254</td><td>.255</td><td>.254</td><td>caméras .21 à .36</td><td>aucune</td></tr>
    <tr><td>60 TERMINAUX</td><td><code>10.30.60.0/24</code></td><td>.1 à .254</td><td>.255</td><td>.254</td><td>.1 à .9 : bornes Wi-Fi</td><td>.100 à .200</td></tr>
    <tr><td>99 ADMIN</td><td><code>10.30.99.0/24</code></td><td>.1 à .254</td><td>.255</td><td>.254</td><td>.1 à .9 : équipements réseau</td><td>aucune</td></tr>
  </tbody>
</table>
<p>Tous les réseaux ont le masque <code>255.255.255.0</code> et le masque générique <code>0.0.0.255</code>. Les VLAN 50 et 99 n'ont pas de plage DHCP : caméras et équipements d'administration sont en statique, inscrits au registre. Les plages DHCP de Valence sont servies par SRV-DC01 à travers un relais configuré sur RT-VAL-01 (m09-c05).</p>
<table>
  <thead><tr><th>Liaison</th><th>Réseau</th><th>Adresses utiles</th><th>Diffusion</th><th>Attribution</th></tr></thead>
  <tbody>
    <tr><td>Siège–Grenoble (existante)</td><td><code>10.255.0.0/30</code></td><td>.1 et .2</td><td>.3</td><td>RT-SIE-01 .1, RT-GRE-01 .2</td></tr>
    <tr><td>Transit vers le pare-feu (existante)</td><td><code>10.255.0.4/30</code></td><td>.5 et .6</td><td>.7</td><td>RT-SIE-01 .5, FW-SIE-01 .6</td></tr>
    <tr><td>Siège–Valence</td><td><code>10.255.0.8/30</code></td><td>.9 et .10</td><td>.11</td><td>RT-SIE-01 .9, RT-VAL-01 .10</td></tr>
    <tr><td>Grenoble–Valence (secours)</td><td><code>10.255.0.12/30</code></td><td>.13 et .14</td><td>.15</td><td>RT-GRE-01 .13, RT-VAL-01 .14</td></tr>
  </tbody>
</table>
<pre class="schema">
 Dernier octet, masque /30 = 30 bits de réseau : les 6 premiers bits du dernier octet
 identifient la liaison, les 2 derniers désignent l'hôte.

 10.255.0.0/30    000000|00   à  000000|11   (.0 à .3)
 10.255.0.4/30    000001|00   à  000001|11   (.4 à .7)
 10.255.0.8/30    000010|00   à  000010|11   (.8 à .11)
 10.255.0.12/30   000011|00   à  000011|11   (.12 à .15)

 Les six bits de réseau diffèrent d'une liaison à l'autre : aucun chevauchement.
 Bits communs aux quatre : 0000|xxxx, soit 24 + 4 = 28 bits
 Résumé exact : 10.255.0.0/28 (de 10.255.0.0 à 10.255.0.15)
</pre>
<p>Le siège joint tout Valence par une seule route, <code>10.30.0.0/16</code>, vers RT-VAL-01 (<code>10.255.0.10</code>) : c'est l'intérêt d'un /16 par site. FW-SIE-01 possède déjà la route <code>ip route 10.0.0.0 255.0.0.0 10.255.0.5</code>, qui couvre <code>10.30.0.0/16</code> : il envoie le trafic de retour vers RT-SIE-01, qui connaît Valence. La configuration des routeurs eux-mêmes est l'objet du module m08.</p>

<h3>3. Zones de service par VLSM</h3>
<table>
  <thead><tr><th>Zone</th><th>Réseau</th><th>Masque</th><th>Masque générique</th><th>Hôtes</th><th>Diffusion</th><th>Adresses notables</th></tr></thead>
  <tbody>
    <tr><td>VPN-NOMADES</td><td><code>172.16.60.0/25</code></td><td>255.255.255.128</td><td>0.0.0.127</td><td>.1 à .126</td><td>.127</td><td>plage des clients VPN, attribuée par FW-SIE-01</td></tr>
    <tr><td>DMZ-PARTENAIRES</td><td><code>172.16.60.128/27</code></td><td>255.255.255.224</td><td>0.0.0.31</td><td>.129 à .158</td><td>.159</td><td>SRV-EDI01 .130, passerelle FW-SIE-01 .158</td></tr>
    <tr><td>DMZ-MESSAGERIE</td><td><code>172.16.60.160/29</code></td><td>255.255.255.248</td><td>0.0.0.7</td><td>.161 à .166</td><td>.167</td><td>SRV-MX01 .161, passerelle FW-SIE-01 .166</td></tr>
    <tr><td>SYNC-FW</td><td><code>172.16.60.168/30</code></td><td>255.255.255.252</td><td>0.0.0.3</td><td>.169 et .170</td><td>.171</td><td>FW-SIE-01 .169, FW-SIE-02 .170</td></tr>
  </tbody>
</table>
<p>Dans un /24 qui ne suit plus la convention <code>.254</code>, on garde une règle simple et documentée : la passerelle est la <strong>dernière adresse utile</strong> de chaque zone.</p>
<pre class="schema">
 Dernier octet                     bits réseau | bits hôte
 VPN-NOMADES       .0   /25        0|0000000       .0 à .127
 DMZ-PARTENAIRES   .128 /27        100|00000       .128 à .159
 DMZ-MESSAGERIE    .160 /29        10100|000       .160 à .167
 SYNC-FW           .168 /30        101010|00       .168 à .171

 .128 = 1000 0000 : premier bit 1, hors de VPN-NOMADES (premier bit 0)
 .160 = 1010 0000 : commence par 101, hors de DMZ-PARTENAIRES (100)
 .168 = 1010 1000 : commence par 10101, hors de DMZ-MESSAGERIE (10100)
 Chaque adresse réseau a tous ses bits d'hôte à 0 : les quatre zones sont alignées.
</pre>
<p><strong>Blocs libres</strong> : <code>172.16.60.172/30</code> (.172 à .175), <code>172.16.60.176/28</code> (.176 à .191), <code>172.16.60.192/26</code> (.192 à .255). Total : 128 + 32 + 8 + 4 attribués, plus 4 + 16 + 64 libres = 256. L'espace libre est groupé en fin de bloc, en sous-réseaux alignés prêts à l'emploi : un /26 entier reste disponible pour une future zone.</p>
<p><strong>Résumés.</strong> Les quatre zones forment exactement <code>172.16.60.0/24</code> : résumé exact, c'est le but de la contrainte. En revanche, <code>172.16.50.0/24</code> et <code>172.16.60.0/24</code> n'ont en commun que les bits <code>0011</code> du troisième octet (50 = <code>0011 0010</code>, 60 = <code>0011 1100</code>) : 16 + 4 = 20 bits, soit <code>172.16.48.0/20</code>, de <code>172.16.48.0</code> à <code>172.16.63.255</code>. Ce résumé couvre seize /24 pour deux réseaux réels : il est <strong>trop large</strong> et attirerait vers le pare-feu du trafic destiné à des réseaux inexistants. On annonce donc deux routes.</p>
<p><strong>Ordre inverse.</strong> En commençant par le /30 en <code>.0</code>, puis le /29 en <code>.8</code>, puis le /27 en <code>.32</code>, le /25 ne pourrait commencer qu'en <code>.128</code> (multiple de 128) : il resterait des trous inutilisables entre les petits blocs, et l'espace libre serait éparpillé. Trier du plus grand au plus petit garantit l'alignement de chaque bloc sans trou.</p>

<h3>4. Audit du brouillon</h3>
<table>
  <thead><tr><th>N°</th><th>Verdict</th><th>Explication et correction</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Faux</td><td><code>10.10.50.255</code> est l'adresse de diffusion du /24 (tous les bits d'hôte à 1), inutilisable pour un hôte (m06-c02). Passerelle : <code>10.10.50.254</code>.</td></tr>
    <tr><td>2</td><td>Faux</td><td>6 n'est pas un multiple de 4 : <code>10.255.0.6/30</code> n'est pas une adresse de réseau, elle appartient à <code>10.255.0.4/30</code>, la liaison de transit ; <code>.6</code> est déjà FW-SIE-01 et <code>.7</code> est la diffusion de ce /30. Chevauchement assuré (m06-c03). Correction : <code>10.255.0.8/30</code>, RT-SIE-01 <code>.9</code>, RT-VAL-01 <code>.10</code>.</td></tr>
    <tr><td>3</td><td>Juste</td><td>12 est un multiple de 4 ; <code>.13</code> et <code>.14</code> sont les deux adresses utiles.</td></tr>
    <tr><td>4</td><td>Faux</td><td>Un /25 commence sur un multiple de 128 : 64 n'en est pas un. <code>172.16.60.64</code> est un hôte du réseau <code>172.16.60.0/25</code> ; la zone déborderait sur la DMZ-PARTENAIRES (m06-c04). Correction : <code>172.16.60.0/25</code>.</td></tr>
    <tr><td>5</td><td>Faux</td><td>Un /28 offre 14 adresses d'hôtes pour 18 prévues. Correction : <code>172.16.60.128/27</code>.</td></tr>
    <tr><td>6</td><td>Faux</td><td>250 = <code>1111 1010</code> : un 0 précède un 1, ce n'est pas un masque valide ; un octet de masque ne vaut que 0, 128, 192, 224, 240, 248, 252, 254 ou 255 (m06-c02). Correction : <code>255.255.255.248</code> (/29).</td></tr>
    <tr><td>7</td><td>Faux</td><td>La plage englobe la passerelle <code>.254</code> : le serveur DHCP pourrait la distribuer à un poste, d'où un conflit d'adresses qui coupe tout le VLAN. Correction : <code>.100</code> à <code>.200</code>, comme au siège.</td></tr>
    <tr><td>8</td><td>Juste</td><td>Conforme aux conventions : /24, passerelle <code>.254</code>, tout en statique.</td></tr>
    <tr><td>9</td><td>Faux</td><td>Le masque générique <code>0.0.0.255</code> ne désigne que <code>10.30.0.0/24</code>, un réseau qui n'existe pas : aucun poste de Valence ne sortirait. Correction : <code>access-list 1 permit 10.30.0.0 0.0.255.255</code> (m06-c05).</td></tr>
    <tr><td>10</td><td>Non conforme</td><td>Une redirection du port 25 permettrait de recevoir le courrier, mais SRV-MX01 enverrait le sien en PAT avec l'adresse <code>203.0.113.10</code>, qui ne porte pas l'enregistrement inverse attendu : ses courriers risquent d'être refusés. Le cahier des charges impose un NAT statique 1:1 vers <code>203.0.113.13</code>.</td></tr>
    <tr><td>11</td><td>Faux</td><td>Un réseau local IPv6 est un /64 : avec un /80, SLAAC ne peut plus construire d'identifiant d'interface de 64 bits (m06-c06). Correction : <code>2001:db8:30:20::/64</code>.</td></tr>
    <tr><td>12</td><td>Faux</td><td>Deux <code>::</code> dans la même adresse : invalide, car on ne sait plus combien de groupes nuls chacun remplace. Correction : <code>2001:db8:10:d061::130</code>.</td></tr>
    <tr><td>13</td><td>Juste</td><td><code>99</code> est une suite de chiffres hexadécimaux valide et le préfixe est un /64.</td></tr>
  </tbody>
</table>

<h3>5. Traduction d'adresses</h3>
<table>
  <thead><tr><th>Adresse publique</th><th>Rôle après le projet</th></tr></thead>
  <tbody>
    <tr><td><code>203.0.113.8</code></td><td>Adresse réseau du bloc</td></tr>
    <tr><td><code>203.0.113.9</code></td><td>Routeur de l'opérateur</td></tr>
    <tr><td><code>203.0.113.10</code></td><td>FW-SIE-01 : PAT de tous les réseaux internes et des nomades, redirection du port 443 vers SRV-WEB01 (inchangés)</td></tr>
    <tr><td><code>203.0.113.11</code></td><td>Terminaison des VPN (inchangée)</td></tr>
    <tr><td><code>203.0.113.12</code></td><td>SRV-EDI01 : redirection des ports 22 et 443</td></tr>
    <tr><td><code>203.0.113.13</code></td><td>SRV-MX01 : NAT statique 1:1</td></tr>
    <tr><td><code>203.0.113.14</code></td><td>Dernière adresse libre</td></tr>
    <tr><td><code>203.0.113.15</code></td><td>Diffusion du bloc</td></tr>
  </tbody>
</table>
<pre><code class="lang-cisco">configure terminal
no access-list 1
access-list 1 remark Reseaux autorises a sortir en PAT
access-list 1 permit 10.10.0.0 0.0.255.255
access-list 1 permit 10.20.0.0 0.0.255.255
access-list 1 permit 10.30.0.0 0.0.255.255
access-list 1 permit 172.16.50.0 0.0.0.255
access-list 1 permit 172.16.60.0 0.0.0.127
access-list 1 permit 172.16.60.128 0.0.0.31
!
ip nat inside source static tcp 172.16.60.130 22 203.0.113.12 22
ip nat inside source static tcp 172.16.60.130 443 203.0.113.12 443
ip nat inside source static 172.16.60.161 203.0.113.13
end
show ip nat translations
show ip nat statistics</code></pre>
<ul>
  <li><strong>Sources du PAT</strong> : les trois sites, la DMZ existante, les nomades (le VPN fait passer tout leur trafic par le siège) et la DMZ-PARTENAIRES (SRV-EDI01 doit pouvoir sortir pour ses mises à jour : la redirection ne concerne que les connexions entrantes vers ses ports 22 et 443). SRV-MX01 n'y figure pas : sa traduction statique 1:1 s'applique aussi à ses connexions sortantes, qui partent avec <code>203.0.113.13</code>. La liaison SYNC-FW ne sort jamais.</li>
  <li><strong>Pourquoi pas <code>10.0.0.0 0.255.255.255</code></strong> : la ligne fonctionnerait, mais elle autoriserait tout réseau futur de <code>10.0.0.0/8</code>, y compris le bloc d'infrastructure <code>10.255.0.0/16</code>. Une ligne par site documente le plan et oblige à décider explicitement pour chaque nouveau site.</li>
  <li><strong>Mise en œuvre</strong> : entre <code>no access-list 1</code> et la dernière ligne, le PAT ne traduit plus rien ; on applique ce bloc en une fois, pendant une plage de maintenance, puis on vérifie avec <code>show ip nat statistics</code> que le compteur <code>Hits</code> augmente.</li>
  <li><strong>SRV-EDI01 en redirection de port</strong> : seuls deux services doivent être publiés ; les autres ports de <code>203.0.113.12</code> restent fermés par construction.</li>
  <li><strong>SRV-MX01 en NAT statique 1:1</strong> : le serveur doit à la fois recevoir et émettre avec <code>203.0.113.13</code>, l'adresse qui porte l'enregistrement DNS inverse (même raisonnement que l'exercice 2 de m06-c05).</li>
</ul>
<table>
  <thead><tr><th>Connexion</th><th>Inside local</th><th>Inside global</th><th>Outside local</th><th>Outside global</th></tr></thead>
  <tbody>
    <tr><td>Poste de Valence vers le web</td><td>10.30.20.104:50744</td><td>203.0.113.10:50744</td><td>198.51.100.80:443</td><td>198.51.100.80:443</td></tr>
    <tr><td>Partenaire vers SRV-EDI01 (SFTP)</td><td>172.16.60.130:22</td><td>203.0.113.12:22</td><td>198.51.100.23:61002</td><td>198.51.100.23:61002</td></tr>
    <tr><td>SRV-MX01 vers un serveur de messagerie</td><td>172.16.60.161:41522</td><td>203.0.113.13:41522</td><td>192.0.2.25:25</td><td>192.0.2.25:25</td></tr>
  </tbody>
</table>
<p>Le port public du poste de Valence est conservé s'il est libre ; sinon, l'équipement en choisit un autre (m06-c05). Le paquet du poste de Valence arrive à FW-SIE-01 par la liaison et le transit, sur une interface <code>ip nat inside</code> : il est traduit exactement comme celui d'un poste du siège.</p>
<p><strong>Filtrage indispensable</strong> : une traduction statique 1:1 rend joignables <strong>tous</strong> les ports de SRV-MX01 depuis Internet. FW-SIE-01 ne doit autoriser vers <code>203.0.113.13</code> que TCP 25, et vers <code>203.0.113.12</code> que TCP 22 et 443 ; les flux de ces zones vers le réseau interne doivent être interdits par défaut (m13-c03). Le NAT n'est pas un pare-feu.</p>

<h3>6. Plan IPv6</h3>
<pre class="schema">
 2001:db8:10::/48              Siège de Lyon
   2001:db8:10:10::/64         VLAN 10 SERVEURS      (SRV-DC01 ::10, SRV-LNX01 ::30)
   2001:db8:10:20::/64         VLAN 20 UTILISATEURS
   2001:db8:10:30::/64         VLAN 30 VOIP
   2001:db8:10:40::/64         VLAN 40 WIFI-INVITES
   2001:db8:10:50::/64         VLAN 50 VIDEO         (nouveau)
   2001:db8:10:99::/64         VLAN 99 ADMIN
   2001:db8:10:d050::/64       DMZ                   (SRV-WEB01 ::10)
   2001:db8:10:d060::/64       VPN-NOMADES
   2001:db8:10:d061::/64       DMZ-PARTENAIRES       (SRV-EDI01 ::130)
   2001:db8:10:d062::/64       DMZ-MESSAGERIE        (SRV-MX01 ::161)
   2001:db8:10:d063::/64       SYNC-FW
   2001:db8:10:ff00::/64       Liaison siège-Grenoble      ::1 RT-SIE-01, ::2 RT-GRE-01
   2001:db8:10:ff04::/64       Transit RT-SIE-01/FW-SIE-01 ::5 RT-SIE-01, ::6 FW-SIE-01
   2001:db8:10:ff08::/64       Liaison siège-Valence       ::9 RT-SIE-01, ::10 RT-VAL-01
   2001:db8:10:ff12::/64       Liaison Grenoble-Valence    ::13 RT-GRE-01, ::14 RT-VAL-01

 2001:db8:20::/48              Agence de Grenoble
   2001:db8:20:20::/64         VLAN 20 utilisateurs

 2001:db8:30::/48              Entrepôt de Valence
   2001:db8:30:20::/64         VLAN 20 UTILISATEURS
   2001:db8:30:30::/64         VLAN 30 VOIP
   2001:db8:30:50::/64         VLAN 50 VIDEO
   2001:db8:30:60::/64         VLAN 60 TERMINAUX
   2001:db8:30:99::/64         VLAN 99 ADMIN

 Routeur de chaque VLAN : ::254 (global) et fe80::254 (lien local)
</pre>
<ul>
  <li><strong>DMZ et zones de service</strong> : la convention <code>d0</code> suivi du troisième octet IPv4 (<code>d050</code> pour <code>172.16.50.0/24</code>, <code>d060</code> à <code>d063</code> pour les zones de <code>172.16.60.0/24</code>) les regroupe et les distingue des VLAN. Elle évite surtout un piège : la DMZ ne peut pas prendre <code>2001:db8:10:50::/64</code>, déjà attribué au VLAN 50 VIDEO. En IPv6, chaque zone reçoit un /64 entier, quelle que soit sa taille : le VLSM disparaît, car le /48 offre 65 536 réseaux et un réseau local ne se découpe jamais sous le /64.</li>
  <li><strong>Liaisons</strong> : chaque liaison est un lien distinct, il faut donc quatre /64. On précise la réservation <code>ff00</code> du cours : un /64 par liaison, <code>ff</code> suivi du numéro du /30 IPv4 écrit avec les mêmes chiffres (<code>ff00</code>, <code>ff04</code>, <code>ff08</code>, <code>ff12</code>), et les routeurs reprennent leur dernier octet IPv4 (<code>::9</code> et <code>::10</code> pour <code>.9</code> et <code>.10</code>). Comme pour les VLAN, <code>ff12</code> ne vaut pas 12 en décimal : seule compte la lisibilité.</li>
  <li><strong>Adresses statiques</strong> : SRV-WEB01 <code>2001:db8:10:d050::10</code>, SRV-EDI01 <code>2001:db8:10:d061::130</code>, SRV-MX01 <code>2001:db8:10:d062::161</code> ; passerelle du VLAN 20 de Valence <code>2001:db8:30:20::254</code> et <code>fe80::254</code>, configurée manuellement sur RT-VAL-01.</li>
</ul>
<table>
  <thead><tr><th>Réseaux</th><th>Mode</th><th>M et O</th></tr></thead>
  <tbody>
    <tr><td>Postes (VLAN 20 des trois sites)</td><td>SLAAC, DNS par l'option RDNSS des annonces et par DHCPv6 sans état</td><td>M = 0, O = 1</td></tr>
    <tr><td>Téléphonie (VLAN 30)</td><td>SLAAC, DNS par RDNSS ; options téléphoniques par DHCPv6 sans état si les téléphones le demandent</td><td>M = 0, O = 1</td></tr>
    <tr><td>Terminaux de quai (VLAN 60) et Wi-Fi invités (VLAN 40)</td><td>SLAAC seul, DNS par RDNSS</td><td>M = 0, O = 0</td></tr>
    <tr><td>Caméras (VLAN 50), serveurs, DMZ, zones de service, ADMIN</td><td>Adresses statiques documentées (les caméras peuvent rester en IPv4 seul si elles ne gèrent pas IPv6)</td><td>Sans effet sur les hôtes en statique ; les annonces restent nécessaires pour la passerelle</td></tr>
  </tbody>
</table>
<p>Les terminaux de quai fonctionnent sous Android, qui, historiquement, ne sait pas obtenir d'adresse par DHCPv6 avec état : un mode M = 1 les priverait d'IPv6. Le pool VPN-NOMADES reçoit ses adresses du pare-feu, comme en IPv4.</p>
<p><strong>Note de sécurité IPv6.</strong> Sans NAT, SRV-EDI01 est joint directement par son adresse globale <code>2001:db8:10:d061::130</code>, publiée par un enregistrement AAAA ; il n'y a plus de redirection de port, et le contrôle d'accès repose entièrement sur FW-SIE-01. Il en va de même pour tous les postes, qui ont des adresses globales. Règles minimales :</p>
<ul>
  <li>en entrée depuis Internet, tout est refusé, sauf TCP 443 vers <code>2001:db8:10:d050::10</code>, TCP 22 et 443 vers <code>2001:db8:10:d061::130</code>, TCP 25 vers <code>2001:db8:10:d062::161</code>, et les réponses aux connexions sortantes ; la politique est écrite pour IPv4 et IPv6, avec les mêmes autorisations ;</li>
  <li>les messages ICMPv6 indispensables restent autorisés (RFC 4890) : sans eux, NDP et la découverte de la MTU du chemin échouent ;</li>
  <li>RA Guard est activé sur tous les ports des utilisateurs, des caméras et des terminaux, dans les trois sites : seuls les routeurs ont le droit d'émettre des annonces.</li>
</ul>

<h3>7. Fiche de vérification (extrait attendu)</h3>
<pre><code class="lang-powershell"># Sur un poste de Valence (Windows 11)
ipconfig /all          # 10.30.20.x/24 dans .100 à .200, passerelle 10.30.20.254, DNS 10.10.10.10
                       # adresse 2001:db8:30:20:… et passerelle fe80::254%n
Get-NetIPAddress -AddressFamily IPv6 | Format-Table IPAddress, PrefixOrigin, SuffixOrigin
ping 10.10.10.30       # SRV-LNX01 joint à travers la liaison siège-Valence
ping -6 2001:db8:10:10::30</code></pre>
<pre><code class="lang-bash"># Sur un serveur Linux et pour contrôler les calculs
ip a
ip -6 r                                  # route par défaut via fe80::254
ipcalc 172.16.60.128/27                  # plage .129 à .158, diffusion .159
sipcalc 2001:db8:10:d061::130/64         # forme développée et forme compressée</code></pre>
<pre><code class="lang-cisco">! Sur FW-SIE-01
show ip nat statistics      ! interfaces inside et outside, compteur Hits qui augmente
show ip nat translations    ! entrées statiques de .12 et .13, traductions des postes de Valence</code></pre>

<h3>Erreurs fréquentes</h3>
<ul>
  <li>Placer une passerelle, une réservation ou une caméra dans la plage DHCP, ou prendre l'adresse de diffusion pour une passerelle.</li>
  <li>Choisir un /30 ou un /25 qui ne commence pas sur un multiple de sa taille : le réseau « déborde » sur son voisin.</li>
  <li>Attribuer le VLSM dans le désordre, ce qui crée des trous et des chevauchements.</li>
  <li>Écrire un masque générique d'un /24 (<code>0.0.0.255</code>) pour désigner un /16 dans la liste d'accès du PAT.</li>
  <li>Publier un serveur de messagerie par simple redirection de port : il émettrait avec la mauvaise adresse publique.</li>
  <li>Croire qu'un NAT statique 1:1 n'ouvre que les services utiles : il ouvre tout, seul le filtrage protège.</li>
  <li>Découper un /64 en IPv6, ou réutiliser pour la DMZ un identifiant de sous-réseau déjà pris par un VLAN.</li>
  <li>Oublier qu'en IPv6, sans NAT, chaque poste est joignable : la politique de filtrage doit couvrir les deux protocoles.</li>
</ul>`,
  grille: [
    { critere: "Besoins et dimensionnement : formule 2^h - 2 appliquée, marge de remplissage respectée, choix du /24 conventionnel ou du VLSM justifié", points: 2 },
    { critere: "Siège, Valence et liaisons : réseaux, masques, plages, passerelles, DHCP et statiques justes ; preuve binaire et résumé des liaisons", points: 3 },
    { critere: "VLSM des zones de service : ordre d'attribution, alignement, vérification binaire, blocs libres, résumé exact et résumé trop large identifié", points: 4 },
    { critere: "Audit du brouillon : dix erreurs trouvées et corrigées, trois lignes justes reconnues, chaque verdict rattaché à une règle du module", points: 3 },
    { critere: "Traduction d'adresses : bloc public, liste d'accès avec masques génériques, lignes IOS de publication, table de traduction et filtrage nécessaire", points: 3 },
    { critere: "IPv6 : préfixes /64 lisibles sans collision, adresses canoniques, modes d'autoconfiguration et indicateurs M et O, note de sécurité", points: 3 },
    { critere: "Dossier : plan maître exploitable, schéma d'ensemble, fiche de vérification et qualité rédactionnelle", points: 2 }
  ]
});
