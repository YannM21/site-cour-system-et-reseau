COURSE.registerChapter({
  id: "m13-c01",
  objectifs: [
    "Expliquer les critères de sécurité (disponibilité, intégrité, confidentialité, traçabilité, authenticité) et les appliquer à un actif de l'entreprise",
    "Évaluer un risque en combinant menace, vulnérabilité et impact, et proposer une mesure qui le réduit",
    "Appliquer les principes de défense en profondeur, de moindre privilège et de réduction de la surface d'attaque",
    "Reconnaître les principales menaces actuelles (hameçonnage, rançongiciel, compromission de comptes, chaîne d'approvisionnement, déni de service) et leurs signes",
    "Décrire le déroulé type d'une attaque à l'aide de la kill chain et des tactiques MITRE ATT&CK",
    "Lire un avis de sécurité : identifiant CVE, score CVSS, produits concernés, correctif",
    "Identifier le rôle de l'ANSSI, du CERT-FR et de cybermalveillance.gouv.fr et organiser une sensibilisation des utilisateurs"
  ],
  prerequis: [
    "Module m05 : modèle TCP/IP, ports et protocoles",
    "Module m10 : notions d'Active Directory, comptes et groupes",
    "Module m12 : sauvegarde, RPO et RTO"
  ],
  cours: `
<h2>Introduction : la sécurité, une composante du métier de technicien</h2>
<p>Pendant longtemps, la sécurité informatique a été perçue comme l'affaire d'un expert isolé, appelé quand « quelque chose de grave » se produisait. Cette vision est dépassée. Dans une PME comme Transports Durand, il n'y a pas d'équipe de sécurité : c'est le technicien systèmes et réseaux qui applique les correctifs, crée les comptes, configure le pare-feu, vérifie les sauvegardes et reçoit l'appel de la comptable qui « a cliqué sur un lien bizarre ». Chacun de ces gestes a une conséquence directe sur la sécurité de l'entreprise.</p>
<p>Ce chapitre ouvre le module m13. Il pose le vocabulaire et les principes qui serviront dans tous les chapitres suivants : les critères de sécurité, la notion de risque, les grands principes de protection, puis un panorama des menaces que vous rencontrerez réellement et la manière dont une attaque se déroule. Il présente enfin les acteurs publics français sur lesquels vous pouvez vous appuyer. Les chapitres suivants passent à la pratique : durcissement des systèmes (m13-c02), filtrage réseau (m13-c03), chiffrement et VPN (m13-c04), identités et authentification (m13-c05), réponse à incident et réglementation (m13-c06).</p>
<div class="callout info"><strong>Une approche défensive</strong><p>Ce module forme des administrateurs. Les attaques y sont décrites au niveau nécessaire pour comprendre comment s'en protéger et comment les détecter, jamais sous forme de mode opératoire. Rappelez-vous aussi que tester la sécurité d'un système sans autorisation écrite de son propriétaire est un délit en France (articles 323-1 et suivants du Code pénal), y compris « pour rendre service ».</p></div>

<h2>1. Les critères de sécurité</h2>
<h3>La triade DIC (ou CIA)</h3>
<p>On évalue la sécurité d'une information ou d'un système selon trois critères fondamentaux, que l'on désigne en français par l'acronyme <strong>DIC</strong> et en anglais par <strong>CIA</strong> (<em>Confidentiality, Integrity, Availability</em>) :</p>
<ul>
  <li><strong>La disponibilité</strong> : l'information et le service sont accessibles aux personnes autorisées, au moment où elles en ont besoin. Un serveur de fichiers en panne, un site saturé par une attaque ou des données chiffrées par un rançongiciel portent atteinte à la disponibilité.</li>
  <li><strong>L'intégrité</strong> : l'information n'a pas été modifiée ou détruite de façon non autorisée, volontairement ou accidentellement. Un RIB modifié dans un courriel de fournisseur, un fichier corrompu, un journal effacé par un attaquant sont des atteintes à l'intégrité.</li>
  <li><strong>La confidentialité</strong> : l'information n'est accessible qu'aux personnes autorisées. Un partage réseau ouvert à « Tout le monde », un portable volé non chiffré ou une base clients exfiltrée sont des atteintes à la confidentialité.</li>
</ul>
<h3>Deux critères complémentaires : traçabilité et authenticité</h3>
<p>On ajoute souvent deux critères qui conditionnent la confiance que l'on peut accorder au système :</p>
<ul>
  <li><strong>La traçabilité</strong> (ou preuve, <em>accountability</em>) : on peut retrouver qui a fait quoi, quand et depuis où. Elle repose sur des comptes nominatifs et sur une journalisation conservée et protégée. Sans traçabilité, impossible d'analyser un incident ou de prouver un abus. On y rattache la <strong>non-répudiation</strong> : l'auteur d'une action ne peut pas nier l'avoir faite (par exemple grâce à une signature électronique, voir m13-c04).</li>
  <li><strong>L'authenticité</strong> : l'identité de l'interlocuteur ou l'origine d'une information est bien celle annoncée. Un courriel qui semble venir du directeur mais provient d'une adresse imitée, un faux site bancaire ou un serveur usurpé portent atteinte à l'authenticité.</li>
</ul>
<p>Les besoins varient selon l'actif. Le tableau suivant illustre ce que l'on appelle une <strong>analyse des besoins de sécurité</strong> sur trois actifs de Transports Durand :</p>
<table>
  <thead><tr><th>Actif</th><th>Disponibilité</th><th>Intégrité</th><th>Confidentialité</th><th>Commentaire</th></tr></thead>
  <tbody>
    <tr><td>Logiciel de planification des tournées</td><td>Très forte</td><td>Forte</td><td>Moyenne</td><td>Sans lui, les camions ne partent pas : chaque heure d'arrêt coûte cher.</td></tr>
    <tr><td>Fichiers de paie (Comptabilité, sur SRV-FIC01)</td><td>Moyenne</td><td>Très forte</td><td>Très forte</td><td>Données personnelles et salaires : une fuite ou une erreur est grave.</td></tr>
    <tr><td>Site vitrine public</td><td>Moyenne</td><td>Forte</td><td>Faible</td><td>Un site défiguré nuit à l'image, mais son contenu est public.</td></tr>
  </tbody>
</table>
<p>Cette analyse guide les priorités : on ne protège pas tout de la même façon, on protège d'abord ce qui compte le plus pour l'activité.</p>

<h2>2. Le risque : menace, vulnérabilité, impact</h2>
<h3>Le vocabulaire</h3>
<ul>
  <li><strong>Un actif</strong> (ou bien support) : ce qui a de la valeur pour l'entreprise et doit être protégé : données, serveurs, postes, applications, mais aussi personnes et réputation.</li>
  <li><strong>Une menace</strong> : une cause potentielle d'incident. Elle peut être humaine et volontaire (un groupe criminel, un employé malveillant), humaine et accidentelle (une erreur de manipulation) ou non humaine (incendie, inondation, panne électrique).</li>
  <li><strong>Une vulnérabilité</strong> : une faiblesse qu'une menace peut exploiter : un logiciel non mis à jour, un mot de passe faible, un service exposé inutilement, un utilisateur non sensibilisé, une salle serveur non climatisée.</li>
  <li><strong>L'impact</strong> : les conséquences si la menace se réalise : arrêt d'activité, perte financière, sanction réglementaire, atteinte à l'image.</li>
</ul>
<p>On résume souvent la relation par une formule de principe :</p>
<pre class="schema">
   RISQUE  =  MENACE  ×  VULNÉRABILITÉ  ×  IMPACT

   - pas de menace crédible        → risque faible
   - pas de vulnérabilité          → la menace ne peut pas agir
   - pas d'impact (actif sans valeur) → peu importe
</pre>
<p>Ce n'est pas une multiplication au sens mathématique strict, mais une manière de raisonner : le risque n'existe que si les trois facteurs sont réunis, et <strong>réduire l'un d'eux réduit le risque</strong>. En pratique, on évalue souvent le risque par deux axes : sa <strong>vraisemblance</strong> (probabilité que la menace exploite la vulnérabilité) et sa <strong>gravité</strong> (impact). L'ANSSI propose une méthode d'analyse de risques complète, EBIOS Risk Manager, utilisée dans les organisations de taille moyenne et grande ; vous y participerez peut-être un jour comme expert technique.</p>
<h3>Traiter un risque</h3>
<p>Face à un risque identifié, quatre options existent :</p>
<ul>
  <li><strong>Réduire</strong> : mettre en place des mesures (correctif, double authentification, sauvegarde hors ligne). C'est le cas le plus fréquent et votre travail quotidien.</li>
  <li><strong>Transférer</strong> : faire porter une partie des conséquences par un tiers, typiquement une assurance cyber ou un prestataire contractuellement responsable.</li>
  <li><strong>Éviter</strong> : supprimer l'activité ou l'élément à l'origine du risque (retirer un service exposé qui ne sert plus).</li>
  <li><strong>Accepter</strong> : décider, en connaissance de cause, de ne rien faire, parce que le coût de la mesure dépasse le risque. Cette décision appartient à la direction, pas au technicien, et doit être écrite.</li>
</ul>
<div class="callout tip"><strong>Astuce de pro</strong><p>Quand vous proposez une mesure de sécurité à votre direction, exprimez-la en termes de risque et d'impact métier, pas en termes techniques. « Activer la double authentification sur la messagerie » convainc moins que « réduire fortement le risque qu'un mot de passe volé permette de détourner un virement fournisseur, ce qui est arrivé à deux entreprises du secteur cette année ».</p></div>

<h2>3. Les grands principes de protection</h2>
<h3>La défense en profondeur</h3>
<p>Aucune mesure n'est parfaite : un antivirus manque un logiciel malveillant récent, un utilisateur finit par cliquer, un correctif arrive trop tard. La <strong>défense en profondeur</strong> consiste à empiler plusieurs couches de protection indépendantes, de sorte que la défaillance de l'une soit compensée par les suivantes. Le concept, d'origine militaire, est promu par l'ANSSI.</p>
<figure class="schema">
  <svg viewBox="0 0 640 360" role="img" aria-label="Couches concentriques de la défense en profondeur autour des données">
    <rect class="s-box" x="20" y="20" width="600" height="320" rx="14"/>
    <text class="s-small" x="320" y="42" text-anchor="middle">Politique, organisation, sensibilisation des utilisateurs</text>
    <rect class="s-warm" x="55" y="55" width="530" height="270" rx="12"/>
    <text class="s-small" x="320" y="77" text-anchor="middle">Périmètre : pare-feu, filtrage de la messagerie, VPN (m13-c03, m13-c04)</text>
    <rect class="s-box" x="90" y="90" width="460" height="220" rx="10"/>
    <text class="s-small" x="320" y="112" text-anchor="middle">Réseau interne : VLAN, filtrage inter-VLAN, sécurité des ports</text>
    <rect class="s-ok" x="125" y="125" width="390" height="170" rx="10"/>
    <text class="s-small" x="320" y="147" text-anchor="middle">Systèmes : durcissement, correctifs, EDR (m13-c02)</text>
    <rect class="s-box" x="160" y="160" width="320" height="120" rx="10"/>
    <text class="s-small" x="320" y="182" text-anchor="middle">Applications et identités : MFA, moindre privilège (m13-c05)</text>
    <rect class="s-accent" x="215" y="198" width="210" height="66" rx="10"/>
    <text class="s-title" x="320" y="228" text-anchor="middle">Données</text>
    <text class="s-small" x="320" y="248" text-anchor="middle">chiffrement, sauvegardes hors ligne</text>
  </svg>
  <figcaption>La défense en profondeur : chaque couche ralentit ou arrête l'attaquant, et la détection (journaux, supervision) doit être présente à tous les niveaux.</figcaption>
</figure>
<p>Deux idées complètent ce principe. D'abord, chaque couche doit aussi <strong>détecter</strong> : un pare-feu qui bloque sans journaliser ne vous apprend rien. Ensuite, il faut prévoir l'échec : si toutes les couches cèdent, une sauvegarde hors ligne et testée (module m12) permet de repartir.</p>
<h3>Le moindre privilège</h3>
<p>Le principe du <strong>moindre privilège</strong> veut que chaque utilisateur, programme ou compte de service ne dispose que des droits strictement nécessaires à sa mission, et pas plus longtemps que nécessaire. Ses applications concrètes sont nombreuses :</p>
<ul>
  <li>les utilisateurs ne sont pas administrateurs de leur poste ;</li>
  <li>l'administrateur utilise un compte distinct pour les tâches d'administration (à Transports Durand, <code>adm.dupont</code> plutôt que le compte de messagerie de M. Dupont, voir m13-c05) ;</li>
  <li>un compte de service n'est pas membre du groupe « Admins du domaine » ;</li>
  <li>le service Commercial n'a pas accès aux dossiers de la Comptabilité ;</li>
  <li>un stagiaire n'a plus d'accès le lendemain de son départ.</li>
</ul>
<p>Ce principe limite les dégâts d'un compte compromis : un rançongiciel lancé par un simple utilisateur chiffre ce que cet utilisateur peut écrire ; lancé avec les droits d'administrateur du domaine, il peut chiffrer toute l'entreprise.</p>
<h3>Réduire la surface d'attaque</h3>
<p>La <strong>surface d'attaque</strong> est l'ensemble des points par lesquels un attaquant peut tenter d'entrer ou d'agir : services réseau exposés, ports ouverts, applications installées, comptes actifs, interfaces d'administration accessibles, utilisateurs joignables par courriel. Chaque élément inutile est une porte supplémentaire à surveiller et à mettre à jour. Réduire la surface d'attaque, c'est désinstaller ce qui ne sert pas, fermer les ports inutiles, désactiver les comptes dormants, ne pas exposer d'interface d'administration sur Internet. C'est souvent la mesure la moins coûteuse et la plus efficace.</p>
<h3>Autres principes à connaître</h3>
<ul>
  <li><strong>La sécurité par défaut</strong> : un système doit être sûr dans sa configuration de départ ; tout ce qui n'est pas explicitement autorisé est interdit (on le retrouvera pour les pare-feu en m13-c03).</li>
  <li><strong>La séparation des tâches</strong> : une opération sensible (un virement important, la création d'un compte administrateur) nécessite l'intervention de deux personnes.</li>
  <li><strong>Pas de sécurité par l'obscurité</strong> : cacher un service sur un port non standard ne le protège pas ; cela peut réduire le bruit dans les journaux, mais ne remplace aucune mesure réelle.</li>
  <li><strong>Le Zero Trust</strong> (confiance zéro) : ne jamais accorder de confiance implicite à une machine parce qu'elle est « à l'intérieur » du réseau ; vérifier l'identité et l'état de chaque accès. Elle s'appuie sur l'authentification forte (m13-c05) et sur une segmentation filtrée des réseaux (m13-c03).</li>
</ul>

<h2>4. Panorama des menaces actuelles</h2>
<p>Les rapports annuels de l'ANSSI et de cybermalveillance.gouv.fr dressent un constat stable depuis plusieurs années : l'immense majorité des attaques subies par les PME et les collectivités est <strong>opportuniste et lucrative</strong>. Les attaquants ne visent pas spécialement votre entreprise ; ils exploitent en masse les failles les plus simples. Voici les menaces que vous devez connaître.</p>
<h3>L'hameçonnage</h3>
<p>L'hameçonnage (<em>phishing</em>) consiste à envoyer un message frauduleux qui imite un interlocuteur de confiance (banque, fournisseur, service informatique, transporteur, administration) pour pousser la victime à cliquer sur un lien, ouvrir une pièce jointe piégée ou saisir ses identifiants sur une fausse page. C'est la première porte d'entrée des attaques. Ses variantes : le <strong>harponnage</strong> (<em>spear phishing</em>), ciblé et personnalisé à partir d'informations publiques ; le <strong>smishing</strong> par SMS ; le <strong>vishing</strong> par téléphone ; l'hameçonnage par code QR (<em>quishing</em>), qui contourne les filtres de liens des messageries. Les messages sont désormais rédigés sans fautes, souvent avec l'aide d'outils d'intelligence artificielle : la qualité de la langue n'est plus un indice fiable.</p>
<p>Une forme particulièrement coûteuse est la <strong>fraude au président</strong> ou au faux fournisseur (<em>Business Email Compromise</em>) : un faux dirigeant demande un virement urgent et confidentiel, ou un faux fournisseur annonce un changement de RIB. Aucune technique sophistiquée n'est nécessaire ; la parade est avant tout organisationnelle : toute modification de coordonnées bancaires est vérifiée par un rappel téléphonique à un numéro connu, jamais à celui indiqué dans le message.</p>
<h3>Les rançongiciels et la double extorsion</h3>
<p>Un <strong>rançongiciel</strong> (<em>ransomware</em>) chiffre les données de la victime et exige une rançon, généralement en cryptomonnaie, contre la clé de déchiffrement. Les groupes criminels pratiquent désormais la <strong>double extorsion</strong> : avant de chiffrer, ils copient (exfiltrent) les données, puis menacent de les publier si la rançon n'est pas payée. Certains y ajoutent une pression sur les clients ou partenaires de la victime, voire un déni de service. Le modèle économique est industriel : des développeurs louent leur rançongiciel à des « affiliés » qui mènent les intrusions (on parle de <em>Ransomware as a Service</em>), et des « courtiers d'accès initiaux » revendent des accès déjà obtenus à des réseaux d'entreprise.</p>
<p>Les attaquants cherchent systématiquement à <strong>détruire ou chiffrer les sauvegardes</strong> avant de déclencher le chiffrement, pour priver la victime de toute alternative au paiement. C'est pourquoi une copie hors ligne ou immuable (règle 3-2-1, voir m12-c01) est vitale. Les premiers réflexes face à un rançongiciel sont détaillés en m13-c06.</p>
<h3>La compromission de comptes</h3>
<p>Un attaquant qui dispose d'un identifiant et d'un mot de passe valides n'a plus besoin d'exploiter une faille : il se connecte. Les mots de passe sont obtenus par hameçonnage, par des logiciels voleurs d'informations (<em>infostealers</em>) installés sur les postes, ou récupérés dans les fuites de données d'autres sites (réutilisation du même mot de passe). Une messagerie en ligne, un VPN ou un accès bureau à distance protégés par un simple mot de passe sont des cibles de choix. La double authentification (MFA) réduit fortement ce risque (voir m13-c05).</p>
<h3>Les vulnérabilités non corrigées</h3>
<p>Lorsqu'un éditeur publie un correctif de sécurité, il révèle de fait l'existence d'une faille. Des outils automatisés balaient ensuite Internet en quelques heures à la recherche des équipements non corrigés : passerelles VPN, pare-feu, serveurs de messagerie, applications web exposées. Les équipements de bordure (VPN, pare-feu) sont devenus une cible prioritaire, car ils sont exposés par nature et rarement équipés d'outils de détection. Une <strong>faille « zero-day »</strong> est une vulnérabilité exploitée avant qu'un correctif n'existe ; elles sont plus rares, mais les failles connues et non corrigées depuis des mois restent la cause la plus fréquente des intrusions. La gestion des correctifs est traitée en m13-c02.</p>
<h3>La chaîne d'approvisionnement</h3>
<p>Plutôt que d'attaquer directement une cible bien protégée, l'attaquant compromet un de ses <strong>fournisseurs</strong> : un éditeur dont il piège une mise à jour, un prestataire d'infogérance qui dispose d'accès à distance chez tous ses clients, une bibliothèque logicielle libre utilisée partout. Une seule compromission touche alors des centaines de victimes. Pour une PME, la mesure principale consiste à maîtriser les accès des prestataires (comptes nominatifs, MFA, accès ouverts seulement pendant les interventions, journalisés).</p>
<div class="callout cas"><strong>Cas réel</strong><p>Au début de 2024, un développeur qui analysait une lenteur anormale des connexions SSH sur une distribution Linux de test a découvert une porte dérobée volontairement insérée dans la bibliothèque de compression libre xz (XZ Utils). L'auteur avait gagné la confiance du projet pendant près de deux ans avant d'introduire le code malveillant dans des versions qui commençaient à être intégrées aux distributions en cours de développement. La découverte, faite avant la diffusion dans les versions stables des grandes distributions, a évité une compromission massive de serveurs. Ce cas illustre deux leçons : la chaîne d'approvisionnement logicielle inclut les composants libres, et une anomalie de performance inexpliquée mérite toujours d'être creusée.</p></div>
<h3>L'ingénierie sociale</h3>
<p>L'ingénierie sociale exploite les ressorts humains : l'urgence, l'autorité, la serviabilité, la curiosité, la peur. Un faux technicien appelle un utilisateur pour lui faire installer un outil de prise en main à distance ; un faux collaborateur appelle le support pour faire réinitialiser « son » mot de passe ou réenrôler « son » téléphone pour la double authentification ; une clé USB est abandonnée sur le parking. Le support informatique est une cible directe : toute demande de réinitialisation doit suivre une procédure de vérification d'identité, quelle que soit la pression exercée par l'interlocuteur.</p>
<h3>La menace interne</h3>
<p>Elle vient de personnes qui disposent d'accès légitimes : un salarié mécontent qui supprime des données avant son départ, un collaborateur qui emporte le fichier clients chez un concurrent, mais aussi et surtout l'erreur involontaire (un courriel envoyé au mauvais destinataire, un partage ouvert par mégarde). Les parades sont le moindre privilège, la revue régulière des droits, la désactivation immédiate des comptes au départ (voir m13-c05) et la journalisation.</p>
<h3>Le déni de service</h3>
<p>Un <strong>déni de service</strong> (DoS) vise la disponibilité : il sature un service ou la liaison réseau pour le rendre inaccessible. Lorsqu'il provient de milliers de machines à la fois (souvent des objets connectés compromis réunis en réseau de zombies, ou <em>botnet</em>), on parle de <strong>déni de service distribué</strong> (DDoS). Une PME ne peut pas absorber seule une attaque volumétrique : la protection se négocie avec le fournisseur d'accès ou un hébergeur qui propose un service d'atténuation. Les sites institutionnels et ceux de collectivités sont régulièrement visés par des groupes à motivation politique.</p>
<table>
  <thead><tr><th>Menace</th><th>Critère principalement visé</th><th>Mesures clés</th></tr></thead>
  <tbody>
    <tr><td>Hameçonnage, fraude au président</td><td>Confidentialité, authenticité</td><td>Sensibilisation, filtrage de la messagerie, MFA, procédure de vérification des virements</td></tr>
    <tr><td>Rançongiciel</td><td>Disponibilité, confidentialité</td><td>Correctifs, MFA, moindre privilège, EDR, sauvegardes hors ligne testées</td></tr>
    <tr><td>Compromission de comptes</td><td>Toutes</td><td>MFA, mots de passe uniques, surveillance des connexions</td></tr>
    <tr><td>Vulnérabilité non corrigée</td><td>Toutes</td><td>Gestion des correctifs, inventaire, réduction de l'exposition</td></tr>
    <tr><td>Chaîne d'approvisionnement</td><td>Toutes</td><td>Maîtrise des accès des prestataires, segmentation</td></tr>
    <tr><td>Menace interne</td><td>Confidentialité, intégrité</td><td>Moindre privilège, revue des droits, journalisation</td></tr>
    <tr><td>Déni de service</td><td>Disponibilité</td><td>Protection chez l'opérateur ou l'hébergeur, redondance</td></tr>
  </tbody>
</table>

<h2>5. Le déroulé type d'une attaque</h2>
<h3>La kill chain</h3>
<p>Une intrusion n'est pas un événement instantané : c'est un enchaînement d'étapes, qui prend des heures, des jours ou des semaines. Le modèle de la <strong>kill chain</strong> (chaîne d'attaque), proposé en 2011 par l'industriel américain Lockheed Martin, décrit sept phases : la reconnaissance, la préparation de l'arme (<em>weaponization</em>), la livraison, l'exploitation, l'installation, la prise de contrôle à distance (<em>command and control</em>) et les actions sur l'objectif. Son intérêt pour un défenseur est simple : <strong>chaque étape est une occasion de détecter et de casser la chaîne</strong>. Plus on interrompt tôt, moins les dégâts sont importants.</p>
<figure class="schema">
  <svg viewBox="0 0 660 300" role="img" aria-label="Déroulé type d'une attaque par rançongiciel en six étapes, avec la mesure défensive associée à chaque étape">
    <rect class="s-box" x="10" y="30" width="100" height="70" rx="8"/>
    <text class="s-text" x="60" y="60" text-anchor="middle">Accès</text>
    <text class="s-text" x="60" y="78" text-anchor="middle">initial</text>
    <rect class="s-box" x="120" y="30" width="100" height="70" rx="8"/>
    <text class="s-text" x="170" y="60" text-anchor="middle">Exécution,</text>
    <text class="s-text" x="170" y="78" text-anchor="middle">persistance</text>
    <rect class="s-box" x="230" y="30" width="100" height="70" rx="8"/>
    <text class="s-text" x="280" y="60" text-anchor="middle">Vol</text>
    <text class="s-text" x="280" y="78" text-anchor="middle">d'identifiants</text>
    <rect class="s-box" x="340" y="30" width="100" height="70" rx="8"/>
    <text class="s-text" x="390" y="60" text-anchor="middle">Mouvement</text>
    <text class="s-text" x="390" y="78" text-anchor="middle">latéral</text>
    <rect class="s-warm" x="450" y="30" width="100" height="70" rx="8"/>
    <text class="s-text" x="500" y="60" text-anchor="middle">Exfiltration</text>
    <text class="s-text" x="500" y="78" text-anchor="middle">des données</text>
    <rect class="s-accent" x="560" y="30" width="90" height="70" rx="8"/>
    <text class="s-text" x="605" y="60" text-anchor="middle">Impact :</text>
    <text class="s-text" x="605" y="78" text-anchor="middle">chiffrement</text>
    <path class="s-line-accent" d="M110 65 H120 M220 65 H230 M330 65 H340 M440 65 H450 M550 65 H560"/>
    <path class="s-line" d="M60 100 V150 M170 100 V150 M280 100 V150 M390 100 V150 M500 100 V150 M605 100 V150"/>
    <rect class="s-ok" x="10" y="150" width="100" height="110" rx="8"/>
    <text class="s-small" x="60" y="175" text-anchor="middle">Filtrage mail</text>
    <text class="s-small" x="60" y="193" text-anchor="middle">MFA</text>
    <text class="s-small" x="60" y="211" text-anchor="middle">Correctifs</text>
    <text class="s-small" x="60" y="229" text-anchor="middle">Sensibilisation</text>
    <rect class="s-ok" x="120" y="150" width="100" height="110" rx="8"/>
    <text class="s-small" x="170" y="175" text-anchor="middle">EDR</text>
    <text class="s-small" x="170" y="193" text-anchor="middle">Contrôle</text>
    <text class="s-small" x="170" y="211" text-anchor="middle">d'applications</text>
    <rect class="s-ok" x="230" y="150" width="100" height="110" rx="8"/>
    <text class="s-small" x="280" y="175" text-anchor="middle">Pas d'admin</text>
    <text class="s-small" x="280" y="193" text-anchor="middle">local</text>
    <text class="s-small" x="280" y="211" text-anchor="middle">LAPS</text>
    <text class="s-small" x="280" y="229" text-anchor="middle">Credential Guard</text>
    <rect class="s-ok" x="340" y="150" width="100" height="110" rx="8"/>
    <text class="s-small" x="390" y="175" text-anchor="middle">Segmentation</text>
    <text class="s-small" x="390" y="193" text-anchor="middle">Filtrage</text>
    <text class="s-small" x="390" y="211" text-anchor="middle">inter-VLAN</text>
    <text class="s-small" x="390" y="229" text-anchor="middle">Modèle en tiers</text>
    <rect class="s-ok" x="450" y="150" width="100" height="110" rx="8"/>
    <text class="s-small" x="500" y="175" text-anchor="middle">Filtrage</text>
    <text class="s-small" x="500" y="193" text-anchor="middle">sortant</text>
    <text class="s-small" x="500" y="211" text-anchor="middle">Supervision</text>
    <text class="s-small" x="500" y="229" text-anchor="middle">des volumes</text>
    <rect class="s-ok" x="560" y="150" width="90" height="110" rx="8"/>
    <text class="s-small" x="605" y="175" text-anchor="middle">Sauvegarde</text>
    <text class="s-small" x="605" y="193" text-anchor="middle">hors ligne</text>
    <text class="s-small" x="605" y="211" text-anchor="middle">PRA testé</text>
    <text class="s-small" x="330" y="290" text-anchor="middle">En vert : la mesure défensive qui peut interrompre la chaîne à chaque étape</text>
  </svg>
  <figcaption>Le déroulé type d'une attaque par rançongiciel. Les étapes intermédiaires durent souvent plusieurs jours : c'est la fenêtre pendant laquelle la détection peut tout changer.</figcaption>
</figure>
<h3>MITRE ATT&amp;CK</h3>
<p>Le référentiel <strong>MITRE ATT&amp;CK</strong> (<em>Adversarial Tactics, Techniques and Common Knowledge</em>), maintenu par l'organisme à but non lucratif américain MITRE, est devenu la langue commune des défenseurs. Il recense, à partir d'attaques réellement observées, les <strong>tactiques</strong> (l'objectif de l'attaquant à une étape : accès initial, exécution, persistance, élévation de privilèges, évasion des défenses, accès aux identifiants, découverte, mouvement latéral, collecte, commande et contrôle, exfiltration, impact) et, pour chacune, les <strong>techniques</strong> employées, identifiées par un code. Par exemple, T1566 désigne l'hameçonnage et T1486 le chiffrement de données à des fins d'impact.</p>
<p>Vous n'avez pas à connaître ce référentiel par cœur. Retenez qu'il sert à décrire un incident de manière normalisée, à vérifier quelles techniques vos outils détectent, et que les rapports du CERT-FR ou des éditeurs de sécurité y font référence. Quand un rapport indique « T1078, comptes valides », vous saurez qu'il s'agit d'un attaquant qui s'est connecté avec de vrais identifiants.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise industrielle d'une centaine de salariés subit un chiffrement généralisé un samedi à 3 heures du matin. L'enquête menée ensuite reconstitue la chronologie : trois semaines plus tôt, un attaquant s'était connecté au VPN avec le mot de passe d'un commercial, récupéré par un logiciel voleur d'informations sur son ordinateur personnel ; le VPN n'exigeait pas de double authentification. L'attaquant avait ensuite trouvé un mot de passe d'administrateur dans un script stocké sur un partage, parcouru le réseau, copié 80 Go de données vers un service de stockage en ligne, puis supprimé les sauvegardes accessibles depuis le réseau. Plusieurs signaux avaient été journalisés sans que personne ne les regarde : connexion VPN depuis un pays inhabituel, volume sortant anormal un dimanche. La MFA sur le VPN aurait arrêté la chaîne dès la première étape ; une sauvegarde hors ligne aurait permis de redémarrer en quelques jours au lieu de plusieurs semaines.</p></div>

<h2>6. Vulnérabilités : CVE et score CVSS</h2>
<h3>L'identifiant CVE</h3>
<p>Chaque vulnérabilité publiquement connue reçoit un identifiant unique au format <strong>CVE-AAAA-NNNNN</strong> (<em>Common Vulnerabilities and Exposures</em>), par exemple CVE-2024-3094 pour la porte dérobée de XZ Utils évoquée plus haut. Le programme CVE est piloté par MITRE avec un financement du gouvernement américain ; les identifiants sont attribués par de nombreuses autorités habilitées (CNA), dont les grands éditeurs eux-mêmes. L'année dans l'identifiant est celle de l'attribution, pas nécessairement celle de la publication. Ce numéro permet de parler sans ambiguïté de la même faille dans un avis de l'éditeur, un bulletin du CERT-FR, un rapport de scanner de vulnérabilités ou un ticket interne.</p>
<p>D'autres bases complètent le programme CVE : la base américaine NVD, qui enrichit les fiches (score, produits concernés), et depuis 2025 la base européenne de vulnérabilités (EUVD) gérée par l'ENISA, l'agence européenne pour la cybersécurité. Les difficultés de financement et de traitement qu'a connues l'écosystème CVE en 2024 et 2025 ont d'ailleurs encouragé cette diversification des sources.</p>
<h3>Le score CVSS</h3>
<p>Le <strong>CVSS</strong> (<em>Common Vulnerability Scoring System</em>), maintenu par l'organisation internationale FIRST, attribue à une vulnérabilité un score de gravité de 0 à 10, calculé à partir de critères comme le vecteur d'accès (réseau, réseau adjacent, local, physique), la complexité de l'attaque, les privilèges requis, l'interaction nécessaire de l'utilisateur et l'impact sur la confidentialité, l'intégrité et la disponibilité.</p>
<table>
  <thead><tr><th>Score CVSS</th><th>Gravité</th></tr></thead>
  <tbody>
    <tr><td>0,0</td><td>Aucune</td></tr>
    <tr><td>0,1 à 3,9</td><td>Faible</td></tr>
    <tr><td>4,0 à 6,9</td><td>Moyenne</td></tr>
    <tr><td>7,0 à 8,9</td><td>Élevée</td></tr>
    <tr><td>9,0 à 10,0</td><td>Critique</td></tr>
  </tbody>
</table>
<p>La version 3.1 reste la plus répandue dans les avis ; la version 4.0, publiée fin 2023, se diffuse progressivement. Le score s'accompagne d'une chaîne appelée « vecteur », par exemple :</p>
<pre class="terminal">CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H   → 9.8 (critique)</pre>
<p>Lisez-la ainsi : exploitable par le réseau (AV:N), sans complexité particulière (AC:L), sans privilège (PR:N), sans action de l'utilisateur (UI:N), avec un impact élevé sur les trois critères. C'est le profil le plus dangereux : une faille exploitable à distance par n'importe qui sur un service exposé.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Le score CVSS mesure une gravité technique théorique, pas le risque dans votre contexte. Une faille notée 9,8 sur un service qui n'est installé nulle part chez vous ne vous concerne pas ; une faille notée 7,5 sur votre passerelle VPN exposée à Internet, activement exploitée, est une urgence absolue. Pour prioriser, croisez le score avec votre exposition et avec l'exploitation réelle : le CERT-FR signale les vulnérabilités activement exploitées dans ses alertes, l'agence américaine CISA en tient un catalogue public (KEV, <em>Known Exploited Vulnerabilities</em>), et l'indicateur EPSS estime la probabilité d'exploitation prochaine.</p></div>

<h2>7. Les acteurs publics français</h2>
<ul>
  <li><strong>L'ANSSI</strong> (Agence nationale de la sécurité des systèmes d'information), créée en 2009 et rattachée au Secrétariat général de la défense et de la sécurité nationale, est l'autorité nationale en matière de cybersécurité. Elle publie des guides de bonnes pratiques gratuits, de grande qualité, qui font référence (guide d'hygiène informatique, recommandations de configuration de Windows, de Linux, de l'Active Directory, des pare-feu), certifie des produits et qualifie des prestataires (par exemple les PRIS, prestataires de réponse aux incidents de sécurité). Elle accompagne directement les opérateurs les plus critiques.</li>
  <li><strong>Le CERT-FR</strong>, centre gouvernemental de veille, d'alerte et de réponse aux attaques informatiques, est intégré à l'ANSSI. Il publie des <strong>avis</strong> (vulnérabilités et correctifs disponibles), des <strong>alertes</strong> (vulnérabilités activement exploitées, à traiter en urgence) et des rapports sur les menaces. S'abonner à ses flux est un geste de veille de base pour tout technicien.</li>
  <li><strong>Cybermalveillance.gouv.fr</strong> est le dispositif national d'assistance aux victimes, de prévention et de sensibilisation, porté par un groupement d'intérêt public (GIP ACYMA). Il s'adresse aux particuliers, aux entreprises et aux collectivités : diagnostic en ligne, mise en relation avec des prestataires de proximité labellisés (label ExpertCyber), fiches pratiques et kits de sensibilisation gratuits, très utiles pour former les utilisateurs d'une PME.</li>
  <li><strong>La CNIL</strong> (Commission nationale de l'informatique et des libertés) veille à la protection des données personnelles et reçoit les notifications de violations de données (voir m13-c06).</li>
  <li><strong>Les services d'enquête</strong> (police et gendarmerie, dont des unités spécialisées) reçoivent les plaintes ; un dépôt de plainte est recommandé après toute attaque.</li>
</ul>
<p>Dans chaque région, des centres de réponse aux incidents (CSIRT régionaux), créés avec le soutien de l'ANSSI, offrent un premier niveau d'assistance gratuit aux PME, collectivités et associations de leur territoire.</p>

<h2>8. La sensibilisation des utilisateurs</h2>
<p>L'utilisateur est souvent présenté comme « le maillon faible ». C'est une vision réductrice et contre-productive : un utilisateur formé et en confiance est aussi le premier capteur de l'entreprise, celui qui signale le courriel suspect avant que dix collègues ne cliquent. L'objectif de la sensibilisation n'est pas de rendre les utilisateurs infaillibles, mais de leur donner les bons réflexes et l'envie de signaler.</p>
<h3>Les messages essentiels</h3>
<ul>
  <li>Se méfier de l'urgence, de l'autorité et de la confidentialité inhabituelles : ce sont les trois leviers de la fraude.</li>
  <li>Vérifier l'expéditeur réel et la destination d'un lien avant de cliquer ; en cas de doute, passer par un autre canal (téléphone à un numéro connu).</li>
  <li>Ne jamais communiquer son mot de passe, ni un code de double authentification, à quiconque, y compris au service informatique, qui ne le demande jamais.</li>
  <li>Utiliser un mot de passe différent pour chaque service, idéalement avec un gestionnaire de mots de passe (voir m13-c05).</li>
  <li>Verrouiller sa session en quittant son poste (<kbd>Windows</kbd> + <kbd>L</kbd>).</li>
  <li>Ne pas brancher de clé USB d'origine inconnue.</li>
  <li><strong>Signaler immédiatement</strong> tout incident ou erreur, sans crainte d'être blâmé : un clic signalé en cinq minutes se traite facilement, un clic caché pendant une semaine peut coûter l'entreprise.</li>
</ul>
<h3>Organiser la sensibilisation</h3>
<p>Une séance annuelle obligatoire ne suffit pas. Les pratiques efficaces combinent une session d'accueil pour chaque nouvel arrivant (avec la signature de la charte informatique, voir m13-c06), des rappels courts et réguliers, des exemples réels tirés de messages reçus par l'entreprise, et éventuellement des campagnes d'hameçonnage simulé. Ces dernières doivent être annoncées dans leur principe, validées par la direction, et servir à former, jamais à sanctionner ou à humilier. Mesurez surtout le <strong>taux de signalement</strong>, pas seulement le taux de clic : c'est lui qui indique la maturité de l'entreprise.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une entreprise de logistique, l'assistante de direction reçoit un vendredi à 17 h un courriel semblant provenir du dirigeant, en déplacement, qui demande un virement urgent et confidentiel pour « finaliser une acquisition », avec un numéro à rappeler. Formée trois mois plus tôt, elle reconnaît le schéma de la fraude au président et rappelle le dirigeant sur son numéro habituel : il n'a rien demandé. Elle transfère le message au support informatique, qui découvre que le même courriel a été adressé à la comptable, absente ce jour-là. Le domaine de l'expéditeur imitait celui de l'entreprise à une lettre près. Le support bloque le domaine sur la passerelle de messagerie et diffuse une alerte à tous les salariés. Coût de l'incident : une heure de travail, contre plusieurs dizaines de milliers d'euros sans le réflexe de vérification.</p></div>
<div class="callout tip"><strong>Astuce de pro</strong><p>Rendez le signalement facile : un bouton « Signaler un hameçonnage » dans le client de messagerie, ou une adresse unique de type <code>securite@durand-transports.example</code>. Remerciez systématiquement les personnes qui signalent, même quand le message était légitime. C'est ainsi que se construit une culture de sécurité.</p></div>

<h2>Conclusion</h2>
<p>La sécurité se raisonne en termes de risque : identifier ce qui compte pour l'activité (disponibilité, intégrité, confidentialité, traçabilité, authenticité), comprendre les menaces réalistes et les vulnérabilités qui leur ouvrent la porte, puis empiler des mesures complémentaires selon les principes de défense en profondeur, de moindre privilège et de réduction de la surface d'attaque. Les attaques qui touchent les PME sont rarement sophistiquées : un mot de passe volé sans double authentification, un correctif oublié, un utilisateur pressé. C'est une bonne nouvelle, car les mesures qui les arrêtent sont à votre portée. Le chapitre suivant (m13-c02) commence par la première d'entre elles : durcir les postes et les serveurs.</p>
`,
  resume: [
    "Les critères de sécurité sont la disponibilité, l'intégrité et la confidentialité (DIC, ou CIA en anglais), complétés par la traçabilité et l'authenticité.",
    "Le risque combine une menace, une vulnérabilité et un impact ; réduire l'un des trois réduit le risque ; un risque se réduit, se transfère, s'évite ou s'accepte (décision de la direction).",
    "La défense en profondeur empile des couches indépendantes de protection et de détection ; aucune mesure n'est parfaite à elle seule.",
    "Le moindre privilège limite les dégâts d'un compte compromis ; réduire la surface d'attaque supprime des portes d'entrée.",
    "Les menaces dominantes pour une PME sont l'hameçonnage, le rançongiciel avec double extorsion, la compromission de comptes et les vulnérabilités non corrigées.",
    "La chaîne d'approvisionnement (éditeurs, prestataires, composants libres), l'ingénierie sociale, la menace interne et le déni de service complètent le panorama.",
    "Une attaque se déroule en étapes (kill chain, tactiques MITRE ATT&CK) ; chaque étape est une occasion de la détecter et de l'interrompre.",
    "Une vulnérabilité publique porte un identifiant CVE ; son score CVSS (0 à 10) mesure une gravité technique qu'il faut croiser avec l'exposition et l'exploitation réelle.",
    "L'ANSSI publie les guides de référence, le CERT-FR diffuse avis et alertes, cybermalveillance.gouv.fr assiste les victimes et fournit des kits de sensibilisation.",
    "La sensibilisation vise à donner des réflexes et à encourager le signalement, sans culpabiliser : le taux de signalement est l'indicateur clé."
  ],
  glossaire: [
    { terme: "DIC / CIA", definition: "Disponibilité, intégrité, confidentialité (Availability, Integrity, Confidentiality) : les trois critères fondamentaux de la sécurité de l'information." },
    { terme: "Traçabilité", definition: "Capacité à retrouver qui a fait quoi, quand et depuis où, grâce à des comptes nominatifs et à une journalisation protégée." },
    { terme: "Authenticité", definition: "Garantie que l'identité d'un interlocuteur ou l'origine d'une information est bien celle annoncée." },
    { terme: "Menace", definition: "Cause potentielle d'un incident, humaine (volontaire ou accidentelle) ou non humaine." },
    { terme: "Vulnérabilité", definition: "Faiblesse d'un système, d'une organisation ou d'un comportement qu'une menace peut exploiter." },
    { terme: "Risque", definition: "Possibilité qu'une menace exploite une vulnérabilité et cause un impact ; s'évalue en vraisemblance et en gravité." },
    { terme: "Défense en profondeur", definition: "Empilement de mesures de protection et de détection indépendantes, pour qu'une défaillance soit compensée par les autres couches." },
    { terme: "Moindre privilège", definition: "Principe selon lequel chaque compte ne dispose que des droits strictement nécessaires à sa mission." },
    { terme: "Surface d'attaque", definition: "Ensemble des points par lesquels un attaquant peut tenter d'agir : services exposés, ports, applications, comptes, utilisateurs." },
    { terme: "Hameçonnage", definition: "Phishing : message frauduleux imitant un tiers de confiance pour obtenir un clic, une pièce jointe ouverte ou des identifiants." },
    { terme: "Rançongiciel", definition: "Ransomware : logiciel malveillant qui chiffre les données et exige une rançon ; souvent associé au vol préalable des données (double extorsion)." },
    { terme: "Kill chain", definition: "Modèle décrivant les étapes successives d'une attaque, de la reconnaissance aux actions sur l'objectif." },
    { terme: "MITRE ATT&CK", definition: "Référentiel public des tactiques et techniques d'attaque observées, identifiées par un code (par exemple T1566 pour l'hameçonnage)." },
    { terme: "CVE", definition: "Common Vulnerabilities and Exposures : identifiant unique d'une vulnérabilité publique, au format CVE-AAAA-NNNNN." },
    { terme: "CVSS", definition: "Common Vulnerability Scoring System : score de gravité technique d'une vulnérabilité, de 0 à 10." },
    { terme: "Zero-day", definition: "Vulnérabilité exploitée avant qu'un correctif ne soit disponible." },
    { terme: "ANSSI", definition: "Agence nationale de la sécurité des systèmes d'information, autorité française de cybersécurité ; le CERT-FR en fait partie." },
    { terme: "Cybermalveillance.gouv.fr", definition: "Dispositif national d'assistance aux victimes d'actes de cybermalveillance, de prévention et de sensibilisation." }
  ],
  videos: [
    { type: "chaine", titre: "Hamza Kondah", detail: "Vidéos francophones sur la cybersécurité défensive et offensive ; privilégier celles sur les fondamentaux et la défense." },
    { type: "recherche", titre: "triade DIC confidentialité intégrité disponibilité cybersécurité", detail: "Explication des critères de sécurité avec exemples concrets." },
    { type: "recherche", titre: "cybermalveillance.gouv.fr sensibilisation hameçonnage vidéo", detail: "Les vidéos et kits de sensibilisation du dispositif national, réutilisables auprès des utilisateurs." },
    { type: "recherche", titre: "MITRE ATT&CK explication français", detail: "Présentation du référentiel des tactiques et techniques et de son usage par les défenseurs." },
    { type: "recherche", titre: "comprendre score CVSS CVE vulnérabilité", detail: "Lecture d'un vecteur CVSS et différence entre gravité et risque." }
  ]
});
