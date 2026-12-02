COURSE.registerExos({
  id: "m05-c06",
  exercices: [
    {
      titre: "Brochages RJ45 : droit, croisé ou défectueux ?",
      niveau: 1,
      enonce: `
<p>Les couleurs sont notées ainsi : BO blanc-orange, O orange, BV blanc-vert, V vert, B bleu, BB blanc-bleu, BM blanc-marron, M marron.</p>
<ol>
  <li>Écrivez l'ordre des fils de la broche 1 à la broche 8 selon T568B, puis selon T568A.</li>
  <li>Pour chacun des cordons suivants, dont on donne l'ordre des fils aux deux extrémités, dites s'il est droit, croisé ou défectueux, et ce qu'en dirait un simple testeur de continuité.</li>
</ol>
<table>
  <thead><tr><th>Cordon</th><th>Extrémité 1 (broches 1 à 8)</th><th>Extrémité 2 (broches 1 à 8)</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>BO O BV B BB V BM M</td><td>BO O BV B BB V BM M</td></tr>
    <tr><td>B</td><td>BO O BV B BB V BM M</td><td>BV V BO B BB O BM M</td></tr>
    <tr><td>C</td><td>BO O BV V B BB BM M</td><td>BO O BV V B BB BM M</td></tr>
    <tr><td>D</td><td>BV O BO B BB V BM M</td><td>BV O BO B BB V BM M</td></tr>
  </tbody>
</table>
<p>Question complémentaire : le cordon B est-il encore utile aujourd'hui pour relier deux commutateurs ? Pourquoi ?</p>`,
      correction: `
<ol>
  <li>T568B : <strong>BO, O, BV, B, BB, V, BM, M</strong>. T568A : <strong>BV, V, BO, B, BB, O, BM, M</strong>. Les deux normes ne diffèrent que par l'inversion des paires orange et verte.</li>
  <li>
    <ul>
      <li><strong>A : cordon droit</strong> en T568B des deux côtés. Testeur : correct.</li>
      <li><strong>B : cordon croisé</strong>, T568B d'un côté, T568A de l'autre. Testeur : il signale le croisement des paires 1-2 et 3-6, ce qui est le comportement attendu d'un cordon croisé.</li>
      <li><strong>C : défectueux, paires séparées.</strong> Les couleurs ont été rangées « dans l'ordre », identiquement aux deux bouts : chaque fil relie bien la même broche, et un testeur de continuité le déclare correct. Mais les broches 3 et 6 portent BV et BB (deux paires différentes), les broches 4 et 5 portent V et B. Les fils d'une même paire torsadée ne transportent plus le même signal : diaphonie, lien instable ou limité à 100 Mbit/s.</li>
      <li><strong>D : défectueux, paire séparée</strong>, l'erreur du piège du cours : BO et BV inversés aux deux extrémités. Les broches 1 et 2 portent BV et O, qui n'appartiennent pas à la même paire. Le testeur de continuité ne voit rien ; seul un testeur détectant les paires séparées (<em>split pairs</em>) ou un certificateur révèle le défaut.</li>
    </ul>
  </li>
</ol>
<p><strong>Question complémentaire</strong> : non, en pratique. L'Auto-MDI-X, présent sur pratiquement tous les équipements actuels, détecte et corrige automatiquement le croisement : un cordon droit suffit partout. On garde une seule convention dans tout le bâtiment pour éviter les erreurs.</p>
<p><strong>Erreurs fréquentes</strong> : croire qu'un cordon validé par un testeur de continuité est forcément bon ; mélanger T568A et T568B dans une même installation « parce que les deux fonctionnent » ; numéroter les broches en tenant le connecteur languette vers le haut.</p>`
    },
    {
      titre: "Choisir câbles et vérifier la règle des 100 mètres",
      niveau: 2,
      enonce: `
<p>Transports Durand prépare plusieurs chantiers de câblage. Pour chacun, dites si la solution proposée est conforme et justifiez ; proposez une correction si nécessaire.</p>
<ol>
  <li>Bureau d'exploitation : lien permanent de 85 m, cordon de poste de 3 m, cordon de brassage de 2 m.</li>
  <li>Bureau du fond du bâtiment : lien permanent de 92 m, cordons de 2 m de chaque côté (96 m au total, « moins de 100 m, donc conforme » selon l'installateur).</li>
  <li>Salle de réunion : lien permanent de 80 m, cordon de 15 m jusqu'à la table et cordon de brassage de 3 m.</li>
  <li>Le futur point d'accès Wi-Fi 7 du hall doit être raccordé à 10 Gbit/s ; il est situé à 70 m de la baie, et l'installateur propose de la catégorie 6.</li>
  <li>Deux serveurs de la même baie, à 4 m du commutateur, doivent être raccordés à 25 Gbit/s ; un collègue propose de la catégorie 8 « pour l'avenir » sur tout le bâtiment.</li>
  <li>L'atelier de maintenance des camions comporte de gros moteurs et des variateurs de fréquence ; quel câble et quel blindage choisissez-vous ? Quelle précaution impose ce blindage ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Conforme</strong> : lien permanent 85 m ≤ 90 m, cordons 3 + 2 = 5 m ≤ 10 m, canal 90 m ≤ 100 m.</li>
  <li><strong>Non conforme</strong> : la limite ne porte pas seulement sur le total. Le lien permanent de 92 m dépasse les 90 m autorisés. Correction : déplacer le point de raccordement (petit commutateur intermédiaire dans une armoire plus proche, raccordé à la baie par une fibre), comme dans le cas réel du bureau de quai.</li>
  <li><strong>Non conforme</strong> : 80 + 15 + 3 = 98 m tient dans 100 m, mais les cordons totalisent 18 m, au-delà des 10 m prévus par la norme. Correction : poser une prise au plus près de la table (nouveau lien permanent) pour revenir à des cordons courts.</li>
  <li><strong>Non conforme pour 10 Gbit/s</strong> : la catégorie 6 ne permet le 10 Gbit/s que sur 55 m environ. À 70 m, il faut de la <strong>catégorie 6A</strong> (10 Gbit/s sur 100 m), qui supporte aussi mieux l'échauffement dû au PoE de forte puissance. La catégorie 6A est de toute façon la référence pour toute installation neuve, et toute la chaîne (prises, panneau) doit être de la même catégorie.</li>
  <li>Pour 4 m dans une même baie, la catégorie 8 convient (25 Gbit/s jusqu'à 30 m), mais <strong>pas pour tout le bâtiment</strong> : au-delà de 30 m, elle n'apporte rien et coûte cher. Câblage horizontal en 6A, catégorie 8 (ou câbles DAC) seulement pour les liaisons courtes de la baie.</li>
  <li>Milieu perturbé : câble <strong>S/FTP</strong> (tresse globale et écran par paire) en catégorie 6A, ou directement de la <strong>fibre optique</strong>, insensible aux perturbations. Précaution : un blindage n'est efficace que s'il est continu et relié à la terre d'un bout à l'autre (prises et panneaux blindés, baie raccordée à la terre) ; mal raccordé, il peut se comporter en antenne.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : vérifier seulement le total de 100 m ; croire que la catégorie d'un câble suffit (une prise de catégorie inférieure dégrade toute la chaîne) ; choisir la catégorie 8 pour du câblage horizontal ; poser du blindé sans mise à la terre.</p>`
    },
    {
      titre: "Calculer le budget PoE de SW-SIE-03",
      niveau: 2,
      enonce: `
<p>Le commutateur <code>SW-SIE-03</code> dispose d'un budget PoE de <strong>370 W</strong>. Il alimente aujourd'hui 20 téléphones IP consommant chacun 6,2 W et 2 points d'accès Wi-Fi 6 consommant chacun 25,4 W (valeurs relevées avec <code>show power inline</code>). Trois projets sont à l'étude :</p>
<ul>
  <li><strong>Projet A</strong> : ajouter 8 caméras motorisées avec chauffage, en 802.3at, pouvant demander jusqu'à 30 W chacune côté commutateur ;</li>
  <li><strong>Projet B</strong> : ajouter plutôt 8 caméras fixes en 802.3af, comptées à 15,4 W chacune côté commutateur ;</li>
  <li><strong>Projet C</strong> : en plus du projet B, remplacer les 2 points d'accès par des modèles Wi-Fi 7 qui demandent 40 W chacun pour fonctionner avec toutes leurs radios.</li>
</ul>
<ol>
  <li>Calculez la consommation actuelle et la marge restante.</li>
  <li>Le projet A est-il réalisable sur ce commutateur ? Chiffrez. Que se passerait-il si on le réalisait quand même ?</li>
  <li>Même question pour le projet B.</li>
  <li>Quelle norme PoE exige le projet C, et quelle puissance faut-il compter par point d'accès côté commutateur ? Le projet C est-il raisonnable ?</li>
  <li>Proposez une recommandation pour le projet A.</li>
</ol>`,
      correction: `
<ol>
  <li>Téléphones : 20 × 6,2 = 124 W ; points d'accès : 2 × 25,4 = 50,8 W ; total <strong>174,8 W</strong>. Marge : 370 − 174,8 = <strong>195,2 W</strong>.</li>
  <li>Caméras : 8 × 30 = 240 W ; total 174,8 + 240 = <strong>414,8 W</strong>, soit 44,8 W au-delà du budget. Ce n'est pas réalisable. En le faisant quand même, on reproduirait le cas réel du cours : quand les caméras activent leur chauffage, le commutateur atteint sa limite et coupe les ports de plus faible priorité ; des téléphones redémarrent sans raison apparente. Même avec six caméras seulement (354,8 W), il ne resterait que 15,2 W, sans marge pour les pics.</li>
  <li>Caméras : 8 × 15,4 = 123,2 W ; total 174,8 + 123,2 = <strong>298 W</strong> ; marge 72 W. <strong>Réalisable</strong>, avec une marge confortable.</li>
  <li>40 W au niveau de l'équipement dépasse les 25,5 W garantis par le 802.3at : il faut du <strong>802.3bt type 3</strong> (51 W garantis à l'équipement), soit <strong>60 W</strong> à compter par port côté commutateur. Total : 124 + 2 × 60 + 123,2 = <strong>367,2 W</strong> pour 370 W : il ne resterait que 2,8 W. Ce n'est pas raisonnable ; de plus, le commutateur doit lui-même prendre en charge le 802.3bt sur ces ports, ce qu'il faut vérifier dans sa fiche technique.</li>
  <li>Recommandation : alimenter les caméras motorisées par un <strong>commutateur PoE dédié</strong> (ou une extension de budget), dimensionné avec au moins 20 à 30 % de marge, et inscrire dans la procédure d'ajout d'un équipement une vérification systématique du budget avec <code>show power inline</code>. Exiger des fiches techniques la mention 802.3af, at ou bt, et refuser tout « PoE passif ».</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : compter la puissance garantie à l'équipement (25,5 W) au lieu de la puissance fournie par le commutateur (30 W) ; croire que le budget global est la somme des maximums de chaque port ; oublier les pics de consommation (chauffage, démarrage) ; brancher un équipement en PoE passif sur un port non prévu pour.</p>`
    },
    {
      titre: "Choisir fibres et modules, analyser une liaison en panne",
      niveau: 2,
      enonce: `
<p>Partie A. Pour chacune des liaisons suivantes, choisissez le type de fibre (ou de câble), le module et le connecteur, en justifiant.</p>
<ol>
  <li>Entre la baie principale du siège et le local technique du deuxième étage : 120 m, 10 Gbit/s.</li>
  <li>Entre le siège et l'entrepôt, situé dans une autre rue de la zone d'activité : 1,8 km, 10 Gbit/s.</li>
  <li>Entre le commutateur de cœur et un serveur de la même baie : 2 m, 10 Gbit/s.</li>
</ol>
<p>Partie B. Après le déménagement d'une baie, plusieurs liaisons fibre ne fonctionnent plus. Diagnostiquez chaque cas :</p>
<ol>
  <li>Un côté est équipé d'un module 10GBASE-SR, l'autre d'un module 10GBASE-LR ; la fibre est une OM4.</li>
  <li>Les modules sont identiques, mais la liaison reste éteinte ; au stylo laser, on constate que la lumière injectée sur la fibre Tx d'un côté ressort sur la fibre Tx de l'autre.</li>
  <li>La liaison monte, mais des erreurs apparaissent ; le DOM indique une puissance reçue anormalement faible d'un côté. Le technicien a regardé dans le module « pour vérifier que la lumière passait ».</li>
  <li>Un cordon à connecteur vert a été branché sur une traversée de couleur bleue.</li>
</ol>`,
      correction: `
<p><strong>Partie A</strong></p>
<ol>
  <li><strong>Fibre multimode OM4</strong> (ou OM3) et modules <strong>SFP+ 10GBASE-SR</strong>, connecteurs <strong>LC</strong> duplex : 120 m est très en deçà des 300 m (OM3) ou 400 m (OM4) permis à 10 Gbit/s. Une installation neuve peut aussi choisir le monomode partout pour ne pas limiter les évolutions.</li>
  <li><strong>Fibre monomode OS2</strong> et modules <strong>SFP+ 10GBASE-LR</strong> (10 km), connecteurs LC : 1,8 km est hors de portée du multimode. La fibre apporte en plus l'isolation électrique entre bâtiments (pas de différence de potentiel de terre, protection contre la foudre).</li>
  <li>Un câble <strong>DAC</strong> (<em>Direct Attach Copper</em>) SFP+ : pour quelques mètres dans une même baie, il est moins cher que deux modules optiques et une fibre.</li>
</ol>
<p><strong>Partie B</strong></p>
<ol>
  <li><strong>Modules incompatibles</strong> : les deux extrémités doivent utiliser la même norme (SR avec SR, LR avec LR) et la même longueur d'onde (850 nm pour SR en multimode, 1 310 nm pour LR en monomode). On ne mélange jamais module monomode et fibre multimode. Remplacer le module LR par un SR.</li>
  <li><strong>Inversion Tx/Rx</strong> : la fibre d'émission d'un côté doit arriver sur la réception de l'autre. Croiser les deux fibres du cordon (ou inverser les connecteurs à une extrémité).</li>
  <li><strong>Connecteur sale</strong>, première cause de panne optique : nettoyer les connecteurs avec un outil dédié avant chaque branchement et remettre les capuchons. Et rappeler une règle de sécurité : la lumière des modules est infrarouge, donc invisible, et peut léser la rétine ; on ne regarde <strong>jamais</strong> dans une fibre ou un module, même si « rien ne s'allume ».</li>
  <li><strong>Polissage incompatible</strong> : le vert désigne un connecteur APC (face inclinée de 8°), le bleu un UPC (face droite). Les raccorder provoque de fortes pertes et peut abîmer les faces. Utiliser un cordon et une traversée de même polissage.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : choisir le module d'après le seul débit, sans vérifier fibre et distance ; oublier que le commutateur peut refuser des modules non « codés » pour lui ; brancher un connecteur sans l'avoir nettoyé.</p>`
    },
    {
      titre: "Concevoir le Wi-Fi de l'entrepôt de Grenoble",
      niveau: 3,
      enonce: `
<p>Malgré le cas réel du cours, un terminal de l'entrepôt de Grenoble décroche encore. Au fond de l'allée 7, le technicien relève :</p>
<pre class="terminal">    Nom                    : Wi-Fi
    Description            : Intel(R) Wi-Fi 6 AX201 160MHz
    [...]
    État                   : connecté
    SSID                   : DURAND
    BSSID                  : 0c:75:bd:61:20:a1
    Type de radio          : 802.11n
    Authentification       : WPA2 - Personnel
    Chiffrement            : CCMP
    [...]
    Bande                  : 2,4 GHz
    Canal                  : 6
    Réception (Mbits/s)    : 72
    Transmission (Mbits/s) : 72
    Signal                 : 38%</pre>
<p>Le BSSID <code>0c:75:bd:61:20:a1</code> est celui du point d'accès de l'entrée, à l'autre bout de l'entrepôt ; le point d'accès du fond d'allée, à quelques mètres, émet sur le canal 11.</p>
<ol>
  <li>Interprétez ce relevé : quel défaut d'itinérance constatez-vous, et quels éléments du relevé le montrent ?</li>
  <li>L'agence installe six points d'accès, disposés sur deux rangées de trois (A1 A2 A3 au-dessus de B1 B2 B3, chacun voisin de ceux qui le touchent horizontalement et verticalement). Proposez un plan de canaux en 2,4 GHz et en 5 GHz, avec la largeur de canal, et justifiez.</li>
  <li>Définissez les SSID de l'agence : nom, VLAN, mode de sécurité et méthode d'authentification, pour les salariés et pour les invités. Que faites-vous du WPS, du masquage du SSID et d'une éventuelle bande 6 GHz ?</li>
  <li>Quels mécanismes et quelle architecture de gestion recommandez-vous pour que les terminaux changent de point d'accès au bon moment ?</li>
</ol>`,
      correction: `
<ol>
  <li>C'est un <strong>client collant</strong> (<em>sticky client</em>) : le terminal reste associé au point d'accès de l'entrée (BSSID relevé) avec un signal médiocre (38 %) et un débit faible (72 Mbit/s en 802.11n sur 2,4 GHz), alors qu'un point d'accès tout proche ferait beaucoup mieux. L'itinérance est décidée par le <strong>client</strong>, en fonction du signal qu'il perçoit : tant qu'il juge le signal acceptable, il ne change pas. La sécurité <code>WPA2 - Personnel</code> montre aussi que l'agence utilise une clé partagée, ce qui sera à corriger (question 3).</li>
  <li>Plan proposé :
    <table>
      <thead><tr><th>Point d'accès</th><th>2,4 GHz (20 MHz)</th><th>5 GHz (20 ou 40 MHz)</th></tr></thead>
      <tbody>
        <tr><td>A1</td><td>1</td><td>36</td></tr>
        <tr><td>A2</td><td>6</td><td>44</td></tr>
        <tr><td>A3</td><td>11</td><td>52 (DFS)</td></tr>
        <tr><td>B1</td><td>6</td><td>60 (DFS)</td></tr>
        <tr><td>B2</td><td>11</td><td>100 (DFS)</td></tr>
        <tr><td>B3</td><td>1</td><td>108 (DFS)</td></tr>
      </tbody>
    </table>
    <p>En 2,4 GHz, seuls les canaux <strong>1, 6 et 11</strong> ne se chevauchent pas ; deux voisins directs n'ont jamais le même canal (A1-A2, A2-A3, A1-B1, A2-B2, A3-B3, B1-B2, B2-B3 sont tous différents), et la largeur reste à 20 MHz. Un canal intermédiaire comme 3 provoquerait des interférences de canaux adjacents, pires que le partage d'un même canal. En 5 GHz, on dispose de 19 canaux de 20 MHz en Europe : chaque point d'accès reçoit un canal distinct, en 20 ou 40 MHz dans une zone dense. Les canaux 52 à 140 sont soumis au DFS : en cas de détection d'un radar, le point d'accès change de canal, avec une brève coupure. On baisse la puissance plutôt que de l'augmenter, et l'on valide le tout par une étude de couverture sur place (rayonnages métalliques).</p>
  </li>
  <li>SSID :
    <ul>
      <li><strong>DURAND</strong>, débouchant dans le VLAN 20 de l'agence : <strong>WPA3-Entreprise</strong> (ou WPA2-Entreprise pour les terminaux anciens) avec <strong>802.1X</strong> et un serveur RADIUS (NPS sous Windows Server), de préférence en <strong>EAP-TLS</strong> par certificat. Chaque terminal ou utilisateur a ses propres identifiants et ses propres clés ; le départ d'un salarié se traite en désactivant son compte, sans changer de clé partout.</li>
      <li><strong>Invités</strong>, dans un VLAN isolé du réseau interne (sur le modèle du VLAN 40 WIFI-INVITES du siège), avec portail captif et, si possible, OWE (<em>Wi-Fi Enhanced Open</em>) pour chiffrer sans mot de passe.</li>
      <li><strong>WPS</strong> désactivé (variante à code PIN vulnérable). <strong>Pas de SSID masqué</strong> : cela n'apporte aucune sécurité, le nom réapparaît dans les trames des clients. Au plus trois ou quatre SSID par radio, car chaque SSID consomme du temps d'antenne. En <strong>6 GHz</strong>, WPA3 est obligatoire : l'ancien WPA2 n'y est pas admis.</li>
    </ul>
  </li>
  <li>Recouvrement des cellules voisines d'environ 15 à 20 %, même SSID et même sécurité partout ; activation de <strong>802.11k</strong> (liste des voisins), <strong>802.11v</strong> (suggestion de changement par le réseau) et <strong>802.11r</strong> (renégociation rapide des clés, indispensable avec 802.1X pour les applications sensibles aux coupures). Architecture : un <strong>contrôleur</strong> (matériel, virtuel ou en nuage) qui centralise la configuration des SSID, gère automatiquement canaux et puissances (RRM), assiste l'itinérance et détecte les points d'accès pirates.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : augmenter la puissance pour « porter plus loin », ce qui aggrave les interférences et les clients collants ; utiliser les canaux 1 à 13 « au hasard » ; croire que le point d'accès décide de l'itinérance ; masquer le SSID en guise de sécurité ; garder une clé partagée pour des dizaines de terminaux.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle catégorie de câble choisir pour une installation neuve qui doit permettre le 10 Gbit/s sur 100 m ?", choix: ["Catégorie 5e", "Catégorie 6", "Catégorie 6A", "Catégorie 8"], bonne: 2, explication: "La catégorie 6A permet le 10 Gbit/s sur 100 m : c'est la référence des installations neuves. La 5e plafonne à 2,5 Gbit/s, la 6 ne tient le 10 Gbit/s que sur 55 m environ, et la 8 est limitée à 30 m." },
      { q: "Que signifie la désignation F/UTP d'un câble ?", choix: ["Un ruban d'aluminium global, sans écran par paire", "Une tresse globale et un écran sur chaque paire", "Aucun écran, ni global ni par paire", "Un écran sur chaque paire, sans écran global"], bonne: 0, explication: "Dans la notation X/YTP, la lettre avant la barre décrit l'écran global (F, ruban), celle après la barre l'écran de chaque paire (U, aucun). Une tresse globale avec écrans par paire s'écrit S/FTP, l'absence totale d'écran U/UTP, un écran par paire seul U/FTP." },
      { q: "En quoi les brochages T568A et T568B diffèrent-ils ?", choix: ["T568B est réservé au Gigabit", "T568A utilise six fils seulement", "Ils diffèrent par la paire bleue", "Les paires orange et verte sont inversées"], bonne: 3, explication: "Les deux normes sont équivalentes électriquement et ne diffèrent que par l'inversion des paires orange et verte. Toutes deux utilisent les huit fils et conviennent à tous les débits ; la paire bleue est aux mêmes broches (4 et 5) dans les deux." },
      { q: "Comment se répartissent les 100 mètres d'un canal cuivre selon le câblage structuré ?", choix: ["100 m de lien permanent, cordons non comptés", "90 m de lien permanent et 10 m de cordons au total", "50 m de chaque côté du commutateur", "80 m de lien permanent et 20 m de cordons"], bonne: 1, explication: "Les normes ISO/IEC 11801 et TIA-568 limitent le lien permanent (câble rigide entre prise et panneau) à 90 m et les cordons à 10 m au total. Les cordons comptent bien dans les 100 m, et les autres répartitions ne correspondent à aucune norme." },
      { q: "Un câble neuf passe le testeur de continuité, mais le lien est instable et plafonne à 100 Mbit/s. Quelle cause soupçonnez-vous ?", choix: ["Un câble trop court pour le Gigabit", "Une adresse MAC en double", "Des paires séparées au sertissage", "Un commutateur réglé en 10 Gbit/s"], bonne: 2, explication: "Une erreur reproduite aux deux extrémités relie chaque fil à la même broche : la continuité est parfaite, mais deux fils d'une même paire ne transportent plus le même signal. Seul un testeur de paires séparées ou un certificateur le voit. La longueur minimale, l'adresse MAC et le réglage du commutateur ne produisent pas ce symptôme." },
      { q: "Quelle puissance la norme 802.3at (PoE+) fait-elle fournir par le commutateur et garantir à l'équipement ?", choix: ["15,4 W fournis, 12,95 W garantis", "30 W fournis, 25,5 W garantis", "60 W fournis, 51 W garantis", "90 W fournis, 71,3 W garantis"], bonne: 1, explication: "802.3at fournit 30 W et en garantit 25,5 W, la différence couvrant les pertes du câble. 15,4 et 12,95 W correspondent au 802.3af ; 60 et 51 W au 802.3bt type 3 ; 90 et 71,3 W au 802.3bt type 4." },
      { q: "Depuis l'ajout de caméras motorisées sur un commutateur PoE, des téléphones IP redémarrent le matin. Que vérifiez-vous en premier ?", choix: ["La catégorie des câbles qui desservent les téléphones IP", "Le canal Wi-Fi des points d'accès", "Le brochage T568A des prises", "Le budget PoE restant, avec show power inline"], bonne: 3, explication: "Les caméras activent leur chauffage le matin : si la consommation totale atteint le budget du commutateur, celui-ci coupe les ports de plus faible priorité, souvent des téléphones. La catégorie, le brochage ou le Wi-Fi n'expliqueraient pas un lien avec l'ajout des caméras et l'heure du chauffage." },
      { q: "Il faut relier deux bâtiments distants de 2 km à 10 Gbit/s. Quelle solution retenez-vous ?", choix: ["Fibre monomode OS2 avec modules 10GBASE-LR", "Fibre multimode OM4 avec modules 10GBASE-SR", "Câble cuivre de catégorie 8", "Câble cuivre S/FTP de catégorie 6A"], bonne: 0, explication: "À 10 Gbit/s, le multimode plafonne à 300 m (OM3) ou 400 m (OM4) ; le cuivre à 100 m (6A) ou 30 m (8). Seule la fibre monomode avec des modules LR (10 km) couvre 2 km, et elle isole électriquement les deux bâtiments." },
      { q: "Quel connecteur optique équipe généralement les modules SFP et SFP+ ?", choix: ["Le SC, carré à pousser-tirer", "Le ST, rond à baïonnette", "Le LC, petit connecteur à loquet, par paire", "Le RJ45"], bonne: 2, explication: "Le LC duplex est le standard actuel en baie et le connecteur des modules SFP. Le SC se rencontre dans les anciennes installations et chez les opérateurs (prise FTTH), le ST dans les installations anciennes ; le RJ45 n'existe que sur les modules SFP cuivre 1000BASE-T." },
      { q: "Une nouvelle liaison fibre ne monte pas : un côté porte un module 10GBASE-SR, l'autre un module 10GBASE-LR. Que faites-vous ?", choix: ["Inverser les fibres Tx et Rx", "Installer deux modules de la même norme", "Remplacer la fibre par une fibre plus longue", "Forcer la vitesse à 1 Gbit/s"], bonne: 1, explication: "SR (850 nm, multimode) et LR (1 310 nm, monomode) sont incompatibles : les deux extrémités doivent utiliser la même norme. Inverser Tx et Rx ne change pas la longueur d'onde, une fibre plus longue n'a pas de sens, et forcer la vitesse ne rend pas compatibles deux modules 10 Gbit/s différents." },
      { q: "Quels canaux de la bande des 2,4 GHz ne se chevauchent pas en Europe ?", choix: ["1, 5, 9 et 13", "1 à 13, tous indépendants", "3, 8 et 13", "1, 6 et 11"], bonne: 3, explication: "Les canaux sont espacés de 5 MHz alors qu'un canal Wi-Fi occupe 20 MHz : seuls 1, 6 et 11 ne se chevauchent pas. Les combinaisons 1-5-9-13 ou 3-8-13 se recouvrent partiellement et provoquent des interférences de canaux adjacents." },
      { q: "Quelle sécurité est obligatoire dans la bande des 6 GHz ?", choix: ["WPA3", "WPA2-PSK", "WEP", "Aucune, la bande est réservée aux réseaux ouverts"], bonne: 0, explication: "WPA3 est imposé en 6 GHz ; l'ancien WPA2 n'y est pas admis. WEP est cassé et interdit partout, et la bande n'est nullement réservée aux réseaux ouverts." },
      { q: "Un responsable propose de masquer le SSID « DURAND » pour renforcer la sécurité. Que lui répondez-vous ?", choix: ["C'est une excellente mesure, à combiner avec WEP", "C'est indispensable en 6 GHz", "Cela n'apporte aucune sécurité réelle", "Cela double le débit du point d'accès"], bonne: 2, explication: "Le nom du réseau circule en clair dans les trames échangées par les clients et se lit avec n'importe quel outil d'analyse. La sécurité repose sur WPA3 ou WPA2 robuste, de préférence en mode Entreprise ; WEP est cassé, rien n'impose un SSID masqué, et le débit n'en dépend pas." },
      { q: "Qu'apporte le mode Entreprise (802.1X) par rapport au mode Personnel ?", choix: ["Un débit plus élevé, car le mode Entreprise autorise des canaux de 320 MHz", "Chaque utilisateur ou appareil s'authentifie auprès d'un serveur RADIUS", "La suppression du chiffrement, devenu inutile", "Le masquage automatique du SSID"], bonne: 1, explication: "En mode Entreprise, chaque utilisateur ou appareil a ses identifiants ou son certificat, vérifiés par un serveur RADIUS ; chaque connexion reçoit ses propres clés, et le départ d'un salarié se traite en désactivant son compte. Le mode n'influe pas sur le débit, ne supprime pas le chiffrement et ne masque rien." },
      { q: "Un terminal reste accroché à un point d'accès lointain alors qu'un autre, tout proche, offre un bien meilleur signal. Qu'est-ce qui l'explique ?", choix: ["Le point d'accès lointain refuse de le libérer", "Le contrôleur interdit l'itinérance par défaut", "Les deux points d'accès n'ont pas la même adresse IP", "Le client décide seul de changer de point d'accès"], bonne: 3, explication: "L'itinérance est décidée par le client : c'est le défaut du client collant. Les amendements 802.11k et 802.11v l'aident à choisir, 802.11r accélère la bascule. Un point d'accès ne « retient » pas un client, un contrôleur facilite l'itinérance au lieu de l'interdire, et l'adresse IP des points d'accès n'entre pas en jeu." }
    ]
  },
  tp: {
    titre: "Câblage, PoE, fibre et Wi-Fi : maquette Packet Tracer et relevé réel",
    duree: "2 h",
    objectif: "Choisir et poser les bons câbles dans une maquette Cisco Packet Tracer, observer l'alimentation PoE d'un téléphone IP, raccorder deux commutateurs en fibre, sécuriser un point d'accès Wi-Fi, puis relever l'environnement Wi-Fi réel et proposer un plan de canaux.",
    materiel: [
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Un poste Windows 10 ou 11 équipé d'une carte Wi-Fi (pour les étapes 6 et 7)",
      "Facultatif : une VM ou un portable Linux avec NetworkManager (nmcli)",
      "Un tableur pour le plan de canaux et le compte rendu"
    ],
    etapes: [
      { titre: "Raccorder des postes avec le bon câble", html: `
<p>Dans Packet Tracer, placez un commutateur 2960 et deux PC. Reliez chaque PC au commutateur avec un câble <em>Copper Straight-Through</em> (droit). Donnez aux PC les adresses <code>10.10.20.31</code> et <code>10.10.20.32</code>, masque <code>255.255.255.0</code>, puis faites un ping de l'un vers l'autre (<em>Desktop</em> &gt; <em>Command Prompt</em>). Les voyants des liaisons doivent passer au vert, et le ping réussir.</p>
<p>Survolez un câble avec la souris : Packet Tracer indique les ports reliés. Dans votre compte rendu, rappelez la norme de brochage d'un câble droit et la règle de cohérence d'une installation.</p>` },
      { titre: "Relier deux commutateurs : câble droit ou croisé ?", html: `
<p>Ajoutez un second 2960 et reliez les deux commutateurs, d'abord avec un câble droit, puis avec un câble croisé (<em>Copper Cross-Over</em>). Observez l'état des voyants dans chaque cas, après quelques secondes d'attente.</p>
<p>Le comportement exact dépend de la version de Packet Tracer et de la prise en charge de l'Auto-MDI-X par le modèle simulé : notez ce que vous observez. Dans un réseau réel, les équipements actuels détectent et corrigent le croisement, et un câble droit suffit. Conservez le câble qui donne des voyants verts et vérifiez par un ping entre un PC de chaque commutateur.</p>` },
      { titre: "Alimenter un téléphone IP en PoE", html: `
<p>Ajoutez un téléphone IP (catégorie <em>End Devices</em>, modèle 7960) relié à un port du 2960 : il reste éteint, faute d'alimentation. Ajoutez ensuite un commutateur PoE (modèle 3560-24PS, « PS » pour <em>Power Supply</em>) et déplacez le câble du téléphone sur l'un de ses ports : le téléphone s'allume, alimenté par le câble réseau. Remettez enfin un téléphone sur le 2960 et, dans son onglet <em>Physical</em>, branchez-lui l'adaptateur secteur (<em>power adapter</em>).</p>
<p>Notez ce que montre la maquette : sans PoE, un téléphone exige une prise électrique ; avec PoE, un seul câble suffit, et l'onduleur de la baie le protège. Les noms de modèles et de menus peuvent varier selon la version de Packet Tracer.</p>` },
      { titre: "Raccorder deux commutateurs en fibre", html: `
<p>Placez deux commutateurs génériques (<em>Switch-PT</em>). Dans l'onglet <em>Physical</em> de chacun, éteignez l'équipement, remplacez un module vide ou cuivre par un module fibre Gigabit (par exemple <code>PT-SWITCH-NM-1FGE</code>), puis rallumez-le. Reliez les deux modules avec un câble <em>Fiber</em>.</p>
<p>Essayez de relier un port fibre avec un câble cuivre : Packet Tracer refuse la connexion. Raccordez enfin un PC à chaque commutateur et vérifiez par un ping que la liaison fibre transporte le trafic. Dans le compte rendu, précisez quel type de fibre (multimode ou monomode), quel module réel (1000BASE-SX ou LX) et quel connecteur vous choisiriez pour une liaison de 150 m dans un bâtiment, puis pour 3 km entre deux sites.</p>` },
      { titre: "Sécuriser un point d'accès Wi-Fi", html: `
<p>Ajoutez un point d'accès (<em>Network Devices</em> &gt; <em>Wireless Devices</em> &gt; <em>AccessPoint-PT</em>) relié au 2960. Dans <em>Config</em> &gt; <em>Port 1</em>, réglez le SSID <code>DURAND</code>, l'authentification <em>WPA2-PSK</em> et une phrase de passe robuste de votre choix ; notez le canal proposé.</p>
<p>Ajoutez un portable (<em>Laptop-PT</em>) : dans <em>Physical</em>, éteignez-le, retirez sa carte réseau filaire et insérez une carte sans fil (par exemple <code>WPC300N</code>), puis rallumez-le. Dans <em>Desktop</em> &gt; <em>PC Wireless</em> (ou dans <em>Config</em> &gt; <em>Wireless0</em>), connectez-le au SSID <code>DURAND</code> avec la phrase de passe, donnez-lui l'adresse <code>10.10.20.40/24</code> et faites un ping vers un PC filaire. Recommencez avec une phrase de passe erronée : le portable ne doit pas s'associer.</p>` },
      { titre: "Relever l'environnement Wi-Fi réel", html: `
<p>Sur votre poste Windows équipé du Wi-Fi :</p>
<pre><code class="lang-powershell">netsh wlan show interfaces
netsh wlan show networks mode=bssid</code></pre>
<p>Relevez pour votre connexion : SSID, BSSID, type de radio, bande, canal, débits et signal, ainsi que le mode d'authentification et le chiffrement. Puis, pour chaque réseau visible, notez chaque BSSID avec sa bande, son canal, son signal et son authentification. Sous Linux, <code>nmcli device wifi list</code> donne une vue équivalente. Ne vous connectez à aucun réseau dont vous n'êtes pas autorisé à vous servir : il s'agit seulement d'observer ce qui est diffusé.</p>` },
      { titre: "Analyser le relevé et proposer un plan", html: `
<p>Dans un tableur, classez les BSSID relevés par bande et par canal. Pour la bande des 2,4 GHz, repérez les réseaux réglés sur des canaux autres que 1, 6 et 11 et indiquez lesquels ils chevauchent. Repérez aussi les réseaux encore en WPA (TKIP) ou ouverts.</p>
<p>Si vous administrez votre propre point d'accès (ou votre box), proposez-lui un canal en 2,4 GHz parmi 1, 6 et 11 et un canal en 5 GHz, en justifiant votre choix par le relevé, ainsi que le mode de sécurité le plus élevé compatible avec vos appareils (WPA3, ou mode transition WPA2/WPA3). Notez l'effet observé après le changement, avec un nouveau relevé à plusieurs endroits du logement ou du bureau.</p>` },
      { titre: "Rédiger le compte rendu", html: `
<p>Rassemblez : les captures d'écran de la maquette Packet Tracer (câbles, téléphone alimenté, liaison fibre, portable associé) ; les choix de fibre et de modules argumentés ; le tableau du relevé Wi-Fi réel avec l'analyse des chevauchements ; le plan de canaux et le mode de sécurité proposés, avec leur justification.</p>` }
    ],
    verification: [
      "Les deux PC reliés par câbles droits au même commutateur se répondent au ping",
      "Le téléphone IP s'allume sur le commutateur PoE ou avec son adaptateur, et reste éteint sur un commutateur sans PoE sans adaptateur",
      "La liaison fibre entre les deux Switch-PT transporte un ping de bout en bout",
      "Le portable s'associe au SSID DURAND avec la bonne phrase de passe et refuse de s'associer avec une phrase erronée",
      "Le relevé Wi-Fi réel liste chaque BSSID avec bande, canal, signal et sécurité, et les chevauchements en 2,4 GHz sont identifiés",
      "Le plan de canaux proposé n'utilise que 1, 6 et 11 en 2,4 GHz et précise le mode de sécurité retenu"
    ],
    pourAllerPlusLoin: `
<p>Dans Packet Tracer, remplacez la sécurité WPA2-PSK par une authentification de type Entreprise : ajoutez un serveur (<em>Server-PT</em>), activez son service AAA, déclarez le point d'accès ou le routeur sans fil comme client RADIUS avec un secret partagé, créez un compte utilisateur, puis configurez le point d'accès en WPA2 (Entreprise) et le portable avec cet identifiant. Selon la version de Packet Tracer, cette fonction est disponible sur le point d'accès générique ou sur le routeur sans fil WRT300N. Vous retrouverez ainsi les trois acteurs de 802.1X : demandeur, authentificateur et serveur RADIUS.</p>`
  }
});
