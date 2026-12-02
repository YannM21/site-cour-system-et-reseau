COURSE.registerExos({
  id: "m06-c04",
  exercices: [
    {
      titre: "Dimensionner chaque réseau au plus juste",
      niveau: 1,
      enonce: `
<p>Pour chacun des besoins suivants (passerelle et marge déjà comprises), donnez le nombre de bits d'hôte, le préfixe, le masque, la taille du bloc (nombre d'adresses) et le nombre d'hôtes offerts.</p>
<table>
  <thead><tr><th>Réseau</th><th>Hôtes nécessaires</th></tr></thead>
  <tbody>
    <tr><td>Entrepôt</td><td>200</td></tr>
    <tr><td>Production</td><td>90</td></tr>
    <tr><td>Bureaux</td><td>45</td></tr>
    <tr><td>Wi-Fi interne</td><td>28</td></tr>
    <tr><td>Serveurs</td><td>13</td></tr>
    <tr><td>Imprimantes</td><td>5</td></tr>
    <tr><td>Liaison entre deux routeurs</td><td>2</td></tr>
  </tbody>
</table>
<p>Question complémentaire : la somme des blocs tient-elle dans un /24 ? Sinon, quel est le plus petit bloc qui convient ?</p>`,
      correction: `
<p><strong>Méthode</strong> : le plus petit h tel que 2^h − 2 ≥ besoin, puis préfixe = 32 − h.</p>
<table>
  <thead><tr><th>Réseau</th><th>Besoin</th><th>h</th><th>Préfixe</th><th>Masque</th><th>Bloc</th><th>Hôtes offerts</th></tr></thead>
  <tbody>
    <tr><td>Entrepôt</td><td>200</td><td>8 (2^7 − 2 = 126 &lt; 200)</td><td>/24</td><td>255.255.255.0</td><td>256</td><td>254</td></tr>
    <tr><td>Production</td><td>90</td><td>7</td><td>/25</td><td>255.255.255.128</td><td>128</td><td>126</td></tr>
    <tr><td>Bureaux</td><td>45</td><td>6</td><td>/26</td><td>255.255.255.192</td><td>64</td><td>62</td></tr>
    <tr><td>Wi-Fi interne</td><td>28</td><td>5</td><td>/27</td><td>255.255.255.224</td><td>32</td><td>30</td></tr>
    <tr><td>Serveurs</td><td>13</td><td>4</td><td>/28</td><td>255.255.255.240</td><td>16</td><td>14</td></tr>
    <tr><td>Imprimantes</td><td>5</td><td>3</td><td>/29</td><td>255.255.255.248</td><td>8</td><td>6</td></tr>
    <tr><td>Liaison</td><td>2</td><td>2</td><td>/30</td><td>255.255.255.252</td><td>4</td><td>2</td></tr>
  </tbody>
</table>
<p><strong>Question complémentaire</strong> : 256 + 128 + 64 + 32 + 16 + 8 + 4 = 508 adresses. Le seul réseau Entrepôt occupe déjà un /24 entier : l'ensemble ne tient pas dans un /24. Il faut un bloc de 512 adresses, soit un <strong>/23</strong> ; il restera 512 − 508 = 4 adresses, de quoi loger une seconde liaison /30.</p>
<p><strong>Erreurs fréquentes</strong> : oublier le « − 2 » (un /27 de 32 adresses ne loge pas 32 hôtes) ; choisir /26 pour 13 hôtes « pour avoir de la marge » alors que l'énoncé l'inclut déjà ; additionner les hôtes offerts au lieu des tailles de blocs.</p>`
    },
    {
      titre: "Un adressage VLSM complet pour une imprimerie",
      niveau: 2,
      enonce: `
<p>L'Imprimerie Morel (entreprise fictive) dispose du bloc <code>192.168.200.0/24</code>. Ses besoins, passerelle et marge comprises :</p>
<table>
  <thead><tr><th>Réseau</th><th>Hôtes</th></tr></thead>
  <tbody>
    <tr><td>Bureaux</td><td>28</td></tr>
    <tr><td>Liaison L1 vers le second bâtiment</td><td>2</td></tr>
    <tr><td>Atelier d'impression</td><td>60</td></tr>
    <tr><td>Imprimantes et traceurs</td><td>5</td></tr>
    <tr><td>Wi-Fi invités</td><td>20</td></tr>
    <tr><td>Liaison L2 vers le pare-feu</td><td>2</td></tr>
    <tr><td>Serveurs</td><td>12</td></tr>
  </tbody>
</table>
<ol>
  <li>Appliquez la méthode VLSM : tri, préfixes, attribution pas à pas.</li>
  <li>Présentez le tableau final : adresse, masque, plage d'hôtes, diffusion, passerelle (dernière adresse utilisable).</li>
  <li>Vérifiez l'alignement en binaire sur le dernier octet.</li>
  <li>Décrivez l'espace restant sous forme de blocs alignés réutilisables.</li>
</ol>`,
      correction: `
<p><strong>1. Tri et préfixes</strong> : Atelier 60 (/26, bloc 64), Bureaux 28 (/27, 32), Wi-Fi invités 20 (/27, 32), Serveurs 12 (/28, 16), Imprimantes 5 (/29, 8), L1 2 (/30, 4), L2 2 (/30, 4). Total : 160 adresses sur 256.</p>
<p><strong>Attribution</strong> : chaque réseau commence à la diffusion du précédent + 1.</p>
<ol>
  <li>Atelier /26 en <code>.0</code> : diffusion <code>.63</code>, suivante <code>.64</code>.</li>
  <li>Bureaux /27 en <code>.64</code> (multiple de 32) : diffusion <code>.95</code>.</li>
  <li>Wi-Fi /27 en <code>.96</code> : diffusion <code>.127</code>.</li>
  <li>Serveurs /28 en <code>.128</code> (multiple de 16) : diffusion <code>.143</code>.</li>
  <li>Imprimantes /29 en <code>.144</code> (multiple de 8) : diffusion <code>.151</code>.</li>
  <li>L1 /30 en <code>.152</code> : diffusion <code>.155</code>.</li>
  <li>L2 /30 en <code>.156</code> : diffusion <code>.159</code>. Suivante : <code>.160</code>.</li>
</ol>
<p><strong>2. Tableau final</strong> :</p>
<table>
  <thead><tr><th>Réseau</th><th>Adresse</th><th>Masque</th><th>Plage d'hôtes</th><th>Diffusion</th><th>Passerelle</th></tr></thead>
  <tbody>
    <tr><td>Atelier</td><td>192.168.200.0/26</td><td>255.255.255.192</td><td>.1 à .62</td><td>.63</td><td>.62</td></tr>
    <tr><td>Bureaux</td><td>192.168.200.64/27</td><td>255.255.255.224</td><td>.65 à .94</td><td>.95</td><td>.94</td></tr>
    <tr><td>Wi-Fi invités</td><td>192.168.200.96/27</td><td>255.255.255.224</td><td>.97 à .126</td><td>.127</td><td>.126</td></tr>
    <tr><td>Serveurs</td><td>192.168.200.128/28</td><td>255.255.255.240</td><td>.129 à .142</td><td>.143</td><td>.142</td></tr>
    <tr><td>Imprimantes</td><td>192.168.200.144/29</td><td>255.255.255.248</td><td>.145 à .150</td><td>.151</td><td>.150</td></tr>
    <tr><td>L1</td><td>192.168.200.152/30</td><td>255.255.255.252</td><td>.153 et .154</td><td>.155</td><td>sans objet</td></tr>
    <tr><td>L2</td><td>192.168.200.156/30</td><td>255.255.255.252</td><td>.157 et .158</td><td>.159</td><td>sans objet</td></tr>
  </tbody>
</table>
<p><strong>3. Alignement</strong> : à droite de la barre, tous les bits sont à 0.</p>
<pre class="schema">
 Atelier       /26    00|000000    .0
 Bureaux       /27    010|00000    .64
 Wi-Fi         /27    011|00000    .96
 Serveurs      /28    1000|0000    .128
 Imprimantes   /29    10010|000    .144
 L1            /30    100110|00    .152
 L2            /30    100111|00    .156
</pre>
<p><strong>4. Espace restant</strong> : de <code>.160</code> à <code>.255</code>, soit 96 adresses. 96 n'est pas une puissance de 2 : on le décrit par deux blocs alignés, <code>192.168.200.160/27</code> (.160 à .191) et <code>192.168.200.192/26</code> (.192 à .255). Un futur réseau de 50 hôtes prendrait le /26, un réseau de 25 hôtes le /27.</p>
<p><strong>Erreurs fréquentes</strong> : attribuer dans l'ordre de l'énoncé (les Bureaux en .0, puis L1 en .32, puis l'Atelier en .36, qui n'est pas un multiple de 64) ; décrire la réserve comme « 192.168.200.160/25 », bloc mal aligné qui recouvrirait les réseaux déjà attribués.</p>`
    },
    {
      titre: "Résumer des routes, et savoir quand on ne peut pas",
      niveau: 2,
      enonce: `
<p>Pour chaque groupe de réseaux, calculez le résumé le plus court par la méthode des bits communs, puis dites s'il est <strong>exact</strong> (il ne couvre que les réseaux du groupe) ; s'il ne l'est pas, proposez l'ensemble de routes exactes le plus réduit.</p>
<ol>
  <li><code>10.30.0.0/24</code> à <code>10.30.7.0/24</code> (huit réseaux consécutifs)</li>
  <li><code>172.20.8.0/24</code>, <code>172.20.9.0/24</code>, <code>172.20.10.0/24</code>, <code>172.20.11.0/24</code></li>
  <li><code>192.168.14.0/24</code>, <code>192.168.15.0/24</code>, <code>192.168.16.0/24</code>, <code>192.168.17.0/24</code></li>
  <li>Les trois liaisons de Transports Durand : <code>10.255.0.0/30</code>, <code>10.255.0.4/30</code> et <code>10.255.0.8/30</code> (cette dernière vers un futur site)</li>
</ol>`,
      correction: `
<p><strong>1.</strong> Troisième octet de 0 (<code>00000|000</code>) à 7 (<code>00000|111</code>) : 16 + 5 = <strong>21 bits communs</strong>. Résumé <code>10.30.0.0/21</code>, de <code>10.30.0.0</code> à <code>10.30.7.255</code> : exact, il couvre exactement les huit /24.</p>
<p><strong>2.</strong> 8 = <code>000010|00</code>, 11 = <code>000010|11</code> : 16 + 6 = <strong>22 bits communs</strong>. Résumé <code>172.20.8.0/22</code> (masque <code>255.255.252.0</code>), de <code>172.20.8.0</code> à <code>172.20.11.255</code> : exact, et bien aligné (8 est un multiple de 4).</p>
<p><strong>3.</strong></p>
<pre class="schema">
 192.168.14.0   11000000.10101000.000|01110.00000000
 192.168.15.0   11000000.10101000.000|01111.00000000
 192.168.16.0   11000000.10101000.000|10000.00000000
 192.168.17.0   11000000.10101000.000|10001.00000000
                &lt;-- 19 bits communs --&gt;
</pre>
<p>Le passage de 15 (<code>01111</code>) à 16 (<code>10000</code>) change cinq bits : il ne reste que 19 bits communs. Le résumé le plus court est <code>192.168.0.0/19</code>, qui couvre 32 réseaux /24 (de <code>192.168.0.0</code> à <code>192.168.31.255</code>) : <strong>il n'est pas exact</strong>. Les routes exactes les moins nombreuses sont <code>192.168.14.0/23</code> (14 et 15) et <code>192.168.16.0/23</code> (16 et 17). Remarquez que <code>192.168.14.0/22</code> serait faux : 14 n'est pas un multiple de 4, ce préfixe désignerait en réalité <code>192.168.12.0/22</code>.</p>
<p><strong>4.</strong> Dernier octet : 0 = <code>0000|0000</code>, 4 = <code>0000|0100</code>, 8 = <code>0000|1000</code> ; 24 + 4 = 28 bits communs. Résumé <code>10.255.0.0/28</code>, de <code>.0</code> à <code>.15</code>. Il couvre aussi <code>10.255.0.12/30</code>, aujourd'hui inutilisé : le résumé est acceptable tant que ce /30 reste réservé à l'infrastructure, ce que garantit le plan (tout <code>10.255.0.0/16</code> est dédié aux liaisons). En pratique, Transports Durand annonce d'ailleurs ses blocs entiers : <code>10.0.0.0/8</code> côté pare-feu.</p>
<p><strong>Erreurs fréquentes</strong> : compter les bits communs sur les numéros décimaux (« 14 et 17 ont en commun le 1 ») ; proposer un résumé dont l'adresse n'est pas alignée ; oublier de vérifier ce que le résumé couvre en trop.</p>`
    },
    {
      titre: "Faire vivre le plan d'adressage du siège",
      niveau: 2,
      enonce: `
<p>Vous êtes chargé du registre des adresses de Transports Durand. Appuyez-vous sur le plan du siège présenté dans le cours (conventions de chaque VLAN, plages DHCP, réservations hors plage). Pour chaque demande, dites si elle est conforme et, sinon, proposez une solution.</p>
<ol>
  <li>Un prestataire veut fixer le nouveau copieur du siège en <code>10.10.20.150</code>.</li>
  <li>Un technicien propose d'installer un nouveau serveur d'impression en <code>10.10.20.200</code>, en DHCP « pour aller plus vite ».</li>
  <li>Le responsable demande combien de postes peuvent encore obtenir une adresse dynamique dans le VLAN 20, et combien d'appareils simultanés le Wi-Fi invités peut accueillir.</li>
  <li>Une nouvelle borne Wi-Fi pour la salle de réunion doit être installée dans le VLAN 40.</li>
  <li>Un collègue a configuré le serveur DHCP du VLAN 40 avec un bail de 8 jours, « comme pour le VLAN 20 ».</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Non conforme.</strong> <code>.150</code> est dans la plage DHCP du VLAN 20 (<code>.100</code> à <code>.200</code>) : le serveur pourrait distribuer cette adresse à un portable et provoquer un conflit, exactement comme dans le cas réel du cabinet médical. Le copieur doit recevoir une <strong>réservation DHCP</strong> dans la zone <code>.1</code> à <code>.99</code> (par exemple la première adresse libre du registre), associée à son adresse MAC.</li>
  <li><strong>Non conforme, deux fois.</strong> Un serveur ne dépend pas du DHCP pour son adresse : il est configuré en statique. Et sa place est dans le VLAN 10 SERVEURS, zone <code>.10</code> à <code>.99</code>, rangé par dizaine selon son rôle, après consultation du registre. <code>10.10.20.200</code> est de surcroît la dernière adresse de la plage DHCP.</li>
  <li>VLAN 20 : la plage <code>.100</code> à <code>.200</code> contient 200 − 100 + 1 = <strong>101 adresses dynamiques</strong> pour 40 postes, portables et smartphones professionnels compris ; le remplissage se lit sur le serveur DHCP. VLAN 40 : la plage <code>.10</code> à <code>.250</code> contient 250 − 10 + 1 = <strong>241 adresses</strong>, soit au plus 241 appareils de visiteurs ayant un bail en cours en même temps.</li>
  <li>Les bornes du VLAN 40 se placent en statique dans la zone <code>.1</code> à <code>.9</code>. On vérifie le registre, on prend la première adresse libre, on l'inscrit au registre (nom, emplacement, adresse MAC) avant de configurer la borne.</li>
  <li><strong>Non conforme.</strong> Les visiteurs se succèdent : avec un bail de 8 jours, chaque appareil de passage conserverait son adresse une semaine après son départ et la plage de 241 adresses finirait épuisée. Le plan prévoit un bail court (quelques heures) pour ce VLAN.</li>
</ol>
<p><strong>Méthode à retenir</strong> : avant toute attribution, consulter le registre ; une adresse fixe n'est jamais prise dans une plage dynamique ; chaque type d'équipement a sa zone et son mode (statique, réservation, DHCP).</p>`
    },
    {
      titre: "Refondre le plan d'adressage d'une entreprise sans réserve",
      niveau: 3,
      enonce: `
<p>Une entreprise de distribution (fictive) a adressé ses trois agences en <code>192.168.1.0/24</code>, <code>192.168.2.0/24</code> et <code>192.168.3.0/24</code>, et son siège en <code>192.168.4.0/24</code>. Le siège doit accueillir la téléphonie IP, des caméras et un Wi-Fi invités ; deux agences supplémentaires sont prévues d'ici trois ans ; les télétravailleurs se connectent par VPN depuis leur domicile.</p>
<ol>
  <li>Listez les défauts du plan actuel.</li>
  <li>Proposez un nouveau plan hiérarchique dans <code>10.0.0.0/8</code> : un bloc /16 par site, dans une zone de blocs consécutifs bien alignée, et un /24 par fonction au siège avec une convention de passerelle.</li>
  <li>Donnez la route résumée qui désigne les quatre sites actuels, puis celle qui couvrira aussi les deux futures agences. Les résumés sont-ils exacts ?</li>
  <li>Quel bloc réservez-vous aux liaisons entre sites, et comment le découpez-vous ?</li>
</ol>`,
      correction: `
<p><strong>1. Défauts</strong> : aucun niveau hiérarchique (un seul /24 par site, impossible d'ajouter des VLAN au siège sans disperser les réseaux) ; aucun résumé possible (<code>192.168.1.0</code> à <code>192.168.4.0</code> ne forment pas un bloc aligné : 1 à 4 couvre 3 bits différents) ; aucune marge pour de nouveaux sites ; conflit avec les box domestiques en <code>192.168.1.0/24</code> pour les télétravailleurs en VPN.</p>
<p><strong>2. Proposition</strong> (une solution parmi d'autres, l'essentiel est la justification) : un bloc peu courant, <code>10.48.0.0/16</code> pour le siège, <code>10.49.0.0/16</code>, <code>10.50.0.0/16</code> et <code>10.51.0.0/16</code> pour les trois agences, <code>10.52.0.0/16</code> et <code>10.53.0.0/16</code> réservés aux futures agences. Au siège, un /24 par fonction avec le numéro de VLAN en troisième octet et la passerelle en <code>.254</code> :</p>
<table>
  <thead><tr><th>VLAN</th><th>Usage</th><th>Réseau</th><th>Passerelle</th></tr></thead>
  <tbody>
    <tr><td>10</td><td>Serveurs</td><td>10.48.10.0/24</td><td>10.48.10.254</td></tr>
    <tr><td>20</td><td>Utilisateurs</td><td>10.48.20.0/24</td><td>10.48.20.254</td></tr>
    <tr><td>30</td><td>Téléphonie IP</td><td>10.48.30.0/24</td><td>10.48.30.254</td></tr>
    <tr><td>40</td><td>Wi-Fi invités</td><td>10.48.40.0/24</td><td>10.48.40.254</td></tr>
    <tr><td>50</td><td>Caméras</td><td>10.48.50.0/24</td><td>10.48.50.254</td></tr>
    <tr><td>99</td><td>Administration</td><td>10.48.99.0/24</td><td>10.48.99.254</td></tr>
  </tbody>
</table>
<p>Chaque agence reprend les mêmes numéros de VLAN dans son propre /16 (agence 1 : <code>10.49.20.0/24</code>, passerelle <code>10.49.20.254</code>).</p>
<p><strong>3. Résumés</strong> : deuxième octet 48 = <code>001100|00</code>, 51 = <code>001100|11</code> : 8 + 6 = 14 bits communs. <code>10.48.0.0/14</code> couvre <code>10.48.0.0</code> à <code>10.51.255.255</code>, exactement les quatre sites : <strong>exact</strong>. Avec les agences futures (jusqu'à 53), le résumé le plus court devient <code>10.48.0.0/13</code> (48 = <code>00110|000</code>, 55 = <code>00110|111</code>), de <code>10.48.0.0</code> à <code>10.55.255.255</code> : il couvre huit /16 dont deux encore libres (54 et 55). C'est acceptable parce que tout ce bloc est réservé à l'entreprise : c'est précisément l'intérêt d'avoir choisi un point de départ aligné (48 est un multiple de 8).</p>
<p><strong>4. Liaisons</strong> : un bloc dédié hors des sites, par exemple <code>10.255.0.0/16</code>, dont on découpe le premier /24 en /30 (64 liaisons possibles) : <code>10.255.0.0/30</code> pour siège–agence 1, <code>10.255.0.4/30</code> pour siège–agence 2, <code>10.255.0.8/30</code> pour siège–agence 3, et ainsi de suite. On y lit immédiatement les liaisons dans une table de routage.</p>
<p><strong>Erreurs fréquentes</strong> : choisir <code>10.1.0.0/16</code> à <code>10.4.0.0/16</code> (1 à 4 ne forment pas un bloc aligné : il faudrait <code>10.0.0.0/13</code> pour les couvrir, avec quatre blocs en trop) ; garder <code>192.168.x.0/24</code> ; oublier la marge pour les nouveaux sites.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Pourquoi attribue-t-on les réseaux VLSM du plus grand au plus petit ?", choix: ["Pour que chaque réseau soit aligné et l'espace libre groupé", "Parce que les routeurs lisent toujours les réseaux dans l'ordre décroissant de taille", "Pour que le plus grand réseau reçoive la passerelle .1", "Parce que les petits réseaux n'ont pas besoin d'être alignés"], bonne: 0, explication: "Avec des tailles en puissances de 2 décroissantes, chaque réseau commence sur un multiple de sa propre taille : l'alignement est automatique et le reste du bloc forme un espace libre réutilisable. L'ordre n'a rien à voir avec la lecture par les routeurs ni avec la passerelle, et tous les réseaux, petits compris, doivent être alignés." },
      { q: "Un réseau doit accueillir 45 hôtes, passerelle et marge comprises. Quel préfixe lui donner ?", choix: ["/27", "/26", "/25", "/28"], bonne: 1, explication: "2^5 - 2 = 30 est insuffisant, 2^6 - 2 = 62 suffit : 6 bits d'hôte, soit /26. Le /27 ne loge que 30 hôtes, le /28 14, et le /25 (126 hôtes) gaspille la moitié du bloc." },
      { q: "Un technicien place les serveurs en 192.168.100.0/28, puis le Wi-Fi en 192.168.100.16/27. Où est l'erreur ?", choix: ["Un /27 ne peut jamais être placé après un /28 dans un même bloc", "Les serveurs devraient être en /27", "Le Wi-Fi devrait utiliser un /26", "Le /27 placé en .16 n'est pas aligné et recouvre les serveurs"], bonne: 3, explication: "Un /27 commence à un multiple de 32. Le /27 qui contient .16 est 192.168.100.0/27 (.0 à .31), qui inclut les serveurs (.0 à .15). L'ordre des tailles n'est pas interdit en soi, mais attribuer sans trier mène à ce type de recouvrement." },
      { q: "Quel est le résumé exact de 172.20.8.0/24, 172.20.9.0/24, 172.20.10.0/24 et 172.20.11.0/24 ?", choix: ["172.20.8.0/21", "172.20.0.0/20", "172.20.8.0/22", "172.20.8.0/23"], bonne: 2, explication: "8 = 00001000 et 11 = 00001011 partagent leurs 6 premiers bits : 16 + 6 = 22. 172.20.8.0/22 va de 172.20.8.0 à 172.20.11.255. Le /23 n'en couvre que deux, le /21 et le /20 en couvrent trop." },
      { q: "Quel est le plus court préfixe couvrant 192.168.14.0/24 à 192.168.17.0/24, et est-il exact ?", choix: ["192.168.14.0/22, exact, car il couvre quatre réseaux /24", "192.168.0.0/19, non exact : il couvre 32 réseaux /24", "192.168.16.0/22, exact, aligné sur un multiple de 4", "192.168.14.0/21, exact pour les quatre réseaux du groupe"], bonne: 1, explication: "Le passage de 15 (01111) à 16 (10000) ne laisse que 19 bits communs : 192.168.0.0/19 couvre 32 réseaux. 192.168.14.0/22 et 192.168.14.0/21 ne sont pas alignés, 192.168.16.0/22 ne contient pas 14 et 15. La solution exacte est 192.168.14.0/23 et 192.168.16.0/23." },
      { q: "Où placer les réservations DHCP d'un VLAN ?", choix: ["Dans la plage dynamique, pour les retrouver facilement", "Hors de la plage dynamique", "Sur l'adresse de la passerelle, réservée de toute façon", "Toujours dans le VLAN 99 ADMIN"], bonne: 1, explication: "Une réservation placée dans la plage dynamique peut être distribuée à une autre machine quand l'équipement est éteint, d'où un conflit d'adresses. Chez Transports Durand, les réservations du VLAN 20 sont dans la zone .1 à .99, la plage DHCP allant de .100 à .200." },
      { q: "Quelle route RT-SIE-01 utilise-t-il pour joindre tous les réseaux, présents et futurs, de l'agence de Grenoble ?", choix: ["10.20.20.0/24", "10.0.0.0/8", "10.20.0.0/16", "10.20.0.0/24"], bonne: 2, explication: "Chaque site possède son propre /16 : une seule route 10.20.0.0/16 vers RT-GRE-01 couvre tous les VLAN de l'agence, y compris ceux qui seront créés plus tard. 10.20.20.0/24 ne couvre que le VLAN utilisateurs ; 10.0.0.0/8 couvrirait aussi le siège lui-même." },
      { q: "Pourquoi la DMZ de Transports Durand est-elle en 172.16.50.0/24 et non dans 10.0.0.0/8 ?", choix: ["Parce que 10.0.0.0/8 est saturé", "Parce qu'une DMZ exige obligatoirement une adresse publique routée", "Parce que les serveurs web ne fonctionnent pas en 10.x", "Pour l'exclure des règles qui visent 10.0.0.0/8"], bonne: 3, explication: "En plaçant la DMZ dans un autre bloc privé, une route ou une règle de filtrage qui désigne tout l'interne par 10.0.0.0/8 ne l'englobe pas par mégarde. 10.0.0.0/8 est loin d'être saturé, la DMZ reste privée (publiée par NAT) et aucun service n'est lié à une plage." },
      { q: "Le VLAN 20 du siège va dépasser 254 hôtes. Quelle solution le cours recommande-t-il en général ?", choix: ["Créer un VLAN 21 en 10.10.21.0/24", "Passer le VLAN en /23 sur les postes, sans toucher au routeur", "Réduire le VLAN en /25 pour économiser des adresses", "Renuméroter le siège en 192.168.0.0/16"], bonne: 0, explication: "Un VLAN 21 respecte la règle troisième octet = VLAN et limite la taille du domaine de diffusion. L'agrandissement en 10.10.20.0/23 est possible, mais exige de changer le masque sur toutes les interfaces, routeur compris ; le faire sur les seuls postes provoquerait des pannes." },
      { q: "Pourquoi le VLAN 40 WIFI-INVITES utilise-t-il un bail DHCP de quelques heures seulement ?", choix: ["Parce que les bornes Wi-Fi ne savent pas gérer les baux longs", "Pour obliger les visiteurs à passer par le VPN", "Parce que le VLAN 40 n'a pas de passerelle", "Les visiteurs se succèdent et épuiseraient la plage"], bonne: 3, explication: "Chaque appareil de passage garde son adresse jusqu'à l'expiration du bail ; avec un bail de 8 jours, les 241 adresses de la plage .10 à .250 s'épuiseraient. Les bornes n'imposent rien, le VLAN a bien sa passerelle en .254 et le VPN ne concerne pas les visiteurs." },
      { q: "Quels équipements le plan d'adressage place-t-il en adresse statique ?", choix: ["Les postes des utilisateurs, pour pouvoir les retrouver dans le registre", "Les serveurs, contrôleurs de domaine et commutateurs", "Les smartphones des visiteurs", "Les téléphones IP du VLAN 30"], bonne: 1, explication: "Un contrôleur de domaine, un serveur DNS ou DHCP, un commutateur administrable ne doivent pas dépendre du DHCP pour obtenir leur adresse. Les postes, les téléphones IP et les appareils des visiteurs reçoivent leur adresse par DHCP." },
      { q: "Dans un /24, on attribue à partir de .0 un /25, puis un /26, puis un /27. Où commence l'espace libre ?", choix: [".192", ".240", ".224", ".255"], bonne: 2, explication: "Le /25 occupe .0 à .127, le /26 .128 à .191, le /27 .192 à .223 : l'adresse suivante disponible est .224, début d'un bloc libre /27 (.224 à .255)." },
      { q: "À quoi sert le registre des adresses (IPAM) ?", choix: ["À distribuer automatiquement les adresses aux postes et aux téléphones IP", "À traduire les adresses privées en adresses publiques", "À calculer les routes résumées entre sites", "À recenser l'occupation de chaque adresse, avant toute attribution"], bonne: 3, explication: "Le registre (une feuille de calcul tenue à jour, ou un outil comme phpIPAM ou NetBox) liste adresse par adresse l'équipement qui l'occupe ; le consulter avant d'attribuer est la seule protection contre les conflits. La distribution est le rôle du DHCP, la traduction celui du NAT." }
    ]
  },
  tp: {
    titre: "Concevoir, documenter et vérifier un plan VLSM",
    duree: "2 h",
    objectif: "Construire le plan VLSM de l'Imprimerie Morel, le documenter comme un plan d'entreprise, le contrôler avec ipcalc, puis le configurer sur un routeur dans Cisco Packet Tracer et observer le refus d'un réseau qui se chevauche.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "La VM Debian 13 SRV-LNX01 avec le paquet ipcalc (installé au TP m06-c03)",
      "Un tableur (LibreOffice Calc ou Excel) pour le plan d'adressage et le registre"
    ],
    etapes: [
      { titre: "Calculer le plan VLSM", html: `
<p>Reprenez les besoins de l'exercice 2 (Imprimerie Morel, bloc <code>192.168.200.0/24</code>). Sur papier, triez-les, calculez les préfixes et attribuez les réseaux du plus grand au plus petit. N'allez pas plus loin avant d'avoir obtenu sept réseaux alignés et un espace libre de <code>.160</code> à <code>.255</code>.</p>` },
      { titre: "Contrôler chaque réseau avec ipcalc", html: `
<pre><code class="lang-bash">for reseau in 192.168.200.0/26 192.168.200.64/27 192.168.200.96/27 192.168.200.128/28 192.168.200.144/29 192.168.200.152/30 192.168.200.156/30; do
    ipcalc -b "$reseau" | grep -E '^(Network|HostMin|HostMax|Broadcast)'
    echo "---"
done</code></pre>
<p>Pour chaque réseau, la ligne <code>Network</code> doit reproduire exactement l'adresse saisie : si <code>ipcalc</code> affiche une autre adresse réseau, c'est que votre adresse n'était pas alignée. Comparez ensuite <code>HostMin</code>, <code>HostMax</code> et <code>Broadcast</code> avec votre tableau.</p>` },
      { titre: "Rédiger le plan d'adressage", html: `
<p>Dans le tableur, créez l'onglet « Plan » avec les colonnes du cours : réseau, usage, adresse et préfixe, masque décimal, diffusion, passerelle (dernière adresse utilisable), zone statique, plage DHCP, remplissage prévu (besoin divisé par le nombre d'hôtes offerts). Fixez les conventions internes, par exemple pour les Bureaux (<code>.64/27</code>) : <code>.65</code> à <code>.69</code> pour les imprimantes et réservations, <code>.70</code> à <code>.93</code> en DHCP, <code>.94</code> passerelle. Ajoutez deux lignes « libre » pour <code>192.168.200.160/27</code> et <code>192.168.200.192/26</code>.</p>` },
      { titre: "Ouvrir le registre des adresses", html: `
<p>Créez un onglet « Registre » (adresse, nom de l'équipement, adresse MAC, mode : statique ou réservation, date, auteur). Inscrivez-y au moins les passerelles, les deux extrémités de chaque liaison et trois serveurs fictifs du réseau Serveurs (<code>.129</code>, <code>.130</code>, <code>.131</code>). Cette discipline est celle qu'applique Transports Durand pour ses VLAN.</p>` },
      { titre: "Configurer les trois plus grands réseaux dans Packet Tracer", html: `
<p>Placez un routeur 2911 nommé <code>RT-MOREL</code> et trois commutateurs 2960, un par réseau, avec un PC sur chacun. Configurez les interfaces du routeur avec la passerelle de chaque réseau :</p>
<pre><code class="lang-cisco">enable
configure terminal
hostname RT-MOREL
interface GigabitEthernet0/0
 description Atelier
 ip address 192.168.200.62 255.255.255.192
 no shutdown
interface GigabitEthernet0/1
 description Bureaux
 ip address 192.168.200.94 255.255.255.224
 no shutdown
interface GigabitEthernet0/2
 description Wi-Fi invites
 ip address 192.168.200.126 255.255.255.224
 no shutdown
end
show ip interface brief
show ip route connected</code></pre>
<p>Donnez à chaque PC une adresse statique de son réseau avec la bonne passerelle (par exemple <code>192.168.200.10</code>, masque <code>255.255.255.192</code>, passerelle <code>192.168.200.62</code> dans l'Atelier) et vérifiez par des pings d'un PC à l'autre que le routeur relie bien les trois réseaux.</p>` },
      { titre: "Provoquer un chevauchement", html: `
<p>Tentez d'ajouter sur <code>Gi0/2</code> une adresse qui empiète sur l'Atelier, comme le ferait un technicien distrait :</p>
<pre><code class="lang-cisco">configure terminal
interface GigabitEthernet0/2
 ip address 192.168.200.40 255.255.255.240</code></pre>
<p>Exemple représentatif de la réponse du routeur :</p>
<pre class="terminal">% 192.168.200.32 overlaps with GigabitEthernet0/0</pre>
<p>Le routeur refuse, car <code>192.168.200.32/28</code> est inclus dans <code>192.168.200.0/26</code>. Notez dans votre compte rendu qu'un tableur, lui, aurait accepté cette ligne sans rien dire. Tapez <code>end</code> et vérifiez avec <code>show ip interface brief</code> que <code>Gi0/2</code> a conservé <code>192.168.200.126</code>.</p>` },
      { titre: "Raisonner sur le résumé", html: `
<p>Un routeur distant atteindrait tous ces réseaux par RT-MOREL. Quelle route unique lui suffit ? Vérifiez votre réponse par les bits communs (<code>192.168.200.0/24</code>, le bloc entier, y compris l'espace libre réservé à l'imprimerie). Expliquez pourquoi un résumé en <code>192.168.200.0/25</code> serait faux.</p>` }
    ],
    verification: [
      "Les sept réseaux du plan sont alignés : ipcalc affiche pour chacun une ligne Network identique à l'adresse saisie",
      "L'espace libre est décrit par 192.168.200.160/27 et 192.168.200.192/26, sans chevauchement avec les réseaux attribués",
      "Le plan indique pour chaque réseau le masque, la diffusion, la passerelle en dernière adresse utilisable et le taux de remplissage",
      "Le registre contient au moins les passerelles, les extrémités des liaisons et trois serveurs",
      "Dans Packet Tracer, show ip interface brief montre les trois interfaces actives avec .62, .94 et .126, et les PC des trois réseaux se joignent",
      "La tentative d'adresse 192.168.200.40/28 sur Gi0/2 est refusée pour chevauchement et le compte rendu en explique la raison"
    ],
    pourAllerPlusLoin: `
<p>Ajoutez dans Packet Tracer un second routeur relié à RT-MOREL par la liaison L1 (<code>192.168.200.152/30</code>, adresses <code>.153</code> et <code>.154</code>), et configurez sur ce second routeur une route statique résumée vers <code>192.168.200.0/24</code> (la syntaxe est détaillée au chapitre m08-c02). Observez ensuite ce qui se passe si vous remplacez ce résumé par <code>192.168.200.0/25</code>. Enfin, reprenez l'exercice 5 et construisez dans le tableur le plan complet du siège de l'entreprise de distribution, avec les plages DHCP et les zones statiques de chaque VLAN, sur le modèle du plan de Transports Durand.</p>`
  }
});
