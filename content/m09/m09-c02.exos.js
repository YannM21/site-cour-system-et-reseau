COURSE.registerExos({
  id: "m09-c02",
  exercices: [
    {
      titre: "Choisir le bon type d'enregistrement",
      niveau: 1,
      enonce: `
<p>Pour chaque besoin exprimé chez Transports Durand, indiquez le type d'enregistrement à créer, la zone concernée (publique <code>durand-transports.example</code>, interne <code>ad.durand-transports.example</code> ou zone inverse) et écrivez la ligne de zone correspondante.</p>
<ol>
  <li>Les courriels destinés à <code>@durand-transports.example</code> doivent être livrés au serveur <code>mail</code> (198.51.100.25).</li>
  <li>Le site public doit être joignable en IPv6 à l'adresse <code>2001:db8:10::20</code>.</li>
  <li>Les utilisateurs doivent pouvoir taper <code>tournees</code> pour ouvrir l'application hébergée sur SRV-LNX01, et l'adresse ne doit être tenue à jour qu'à un seul endroit.</li>
  <li>Un outil de supervision affiche des adresses dans ses journaux ; on veut y voir <code>srv-sup01.ad.durand-transports.example</code> à la place de 10.10.10.40.</li>
  <li>Un fournisseur de services en ligne demande de prouver la propriété du domaine en publiant la valeur <code>verif-fournisseur=7f3a9c2e</code>.</li>
  <li>Seule l'autorité de certification <code>letsencrypt.org</code> doit pouvoir délivrer des certificats pour le domaine public.</li>
  <li>Le prestataire veut indiquer que seuls les serveurs désignés par les MX sont autorisés à envoyer du courrier au nom du domaine.</li>
</ol>`,
      correction: `
<table>
  <thead><tr><th>Besoin</th><th>Type</th><th>Zone</th><th>Ligne</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>MX</td><td>publique</td><td><code>@  IN MX 10 mail</code> (avec <code>mail IN A 198.51.100.25</code>, déjà présent)</td></tr>
    <tr><td>2</td><td>AAAA</td><td>publique</td><td><code>@  IN AAAA 2001:db8:10::20</code> : <code>www</code> étant un alias du sommet, il en hérite</td></tr>
    <tr><td>3</td><td>CNAME</td><td>interne</td><td><code>tournees  IN CNAME srv-lnx01</code></td></tr>
    <tr><td>4</td><td>PTR</td><td>inverse <code>10.10.10.in-addr.arpa</code></td><td><code>40  IN PTR srv-sup01.ad.durand-transports.example.</code></td></tr>
    <tr><td>5</td><td>TXT</td><td>publique</td><td><code>@  IN TXT "verif-fournisseur=7f3a9c2e"</code></td></tr>
    <tr><td>6</td><td>CAA</td><td>publique</td><td><code>@  IN CAA 0 issue "letsencrypt.org"</code></td></tr>
    <tr><td>7</td><td>TXT (SPF)</td><td>publique</td><td><code>@  IN TXT "v=spf1 mx -all"</code></td></tr>
  </tbody>
</table>
<ul>
  <li>Besoin 3 : le CNAME pointe vers <code>srv-lnx01</code>, qui porte l'unique enregistrement A du serveur. Le jour d'une migration, seul l'alias change.</li>
  <li>Besoin 4 : dans la zone inverse, le point final du nom est indispensable ; sans lui, le nom serait complété par <code>10.10.10.in-addr.arpa.</code></li>
  <li>Besoins 5 et 7 : SPF n'est pas un type à part, mais une convention d'écriture dans un enregistrement TXT au sommet du domaine. Un même nom peut porter plusieurs TXT.</li>
</ul>`
    },
    {
      titre: "Noms relatifs, noms absolus et point final",
      niveau: 1,
      enonce: `
<p>Les lignes suivantes appartiennent au fichier de la zone <code>durand-transports.example</code>, sans directive <code>$ORIGIN</code>. Pour chacune, donnez le nom complet du propriétaire et, le cas échéant, le nom complet contenu dans les données. Signalez les lignes erronées.</p>
<pre><code class="lang-text">ftp                            IN  CNAME  www
@                              IN  MX     20 mail2.durand-transports.example
extranet                       IN  CNAME  portail.prestataire.example.
ns2.durand-transports.example. IN  A      198.51.100.3
vpn.durand-transports.example  IN  A      203.0.113.11
mail                           IN  A      198.51.100.25
                               IN  AAAA   2001:db8:10::25</code></pre>
<p>Expliquez ensuite pourquoi le serveur a chargé cette zone sans la refuser.</p>`,
      correction: `
<ol>
  <li><code>ftp.durand-transports.example.</code> est un alias de <code>www.durand-transports.example.</code> : nom relatif voulu, <strong>correct</strong>.</li>
  <li>Le propriétaire est le sommet <code>durand-transports.example.</code>, mais la donnée <code>mail2.durand-transports.example</code> n'a pas de point final : elle devient <code>mail2.durand-transports.example.durand-transports.example.</code> <strong>Erreur</strong> : les courriels envoyés vers ce MX échoueront.</li>
  <li><code>extranet.durand-transports.example.</code> est un alias de <code>portail.prestataire.example.</code> : nom absolu avec son point, <strong>correct</strong>.</li>
  <li><code>ns2.durand-transports.example.</code> : nom absolu complet, <strong>correct</strong>.</li>
  <li>Le propriétaire devient <code>vpn.durand-transports.example.durand-transports.example.</code> <strong>Erreur</strong> : le nom <code>vpn.durand-transports.example</code> n'existe pas.</li>
  <li><code>mail.durand-transports.example.</code> : correct.</li>
  <li>La ligne commence par un espace : son propriétaire est celui de la ligne précédente, <code>mail.durand-transports.example.</code>, qui reçoit donc aussi une adresse IPv6. <strong>Correct</strong>.</li>
</ol>
<p>Le serveur ne refuse pas la zone parce que les noms obtenus sont <strong>syntaxiquement valides</strong> : rien n'interdit un nom à rallonge. Tout au plus BIND affiche-t-il un avertissement pour la ligne 2, dont le MX désigne un nom de la zone qui ne porte aucune adresse (« has no address records ») ; la ligne 5 ne produit aucun message. L'erreur ne se découvre qu'à l'usage, d'où la règle : soit le nom court, soit le FQDN avec son point, jamais un FQDN sans point ; et toute modification est suivie d'une interrogation de contrôle avec <code>dig</code> ou <code>Resolve-DnsName</code>.</p>`
    },
    {
      titre: "Le SOA et le numéro de série en exploitation",
      niveau: 2,
      enonce: `
<p>La zone publique a le SOA suivant (primaire <code>ns1</code>, secondaire <code>ns2</code>, transferts autorisés vers <code>ns2</code>) :</p>
<pre><code class="lang-text">@  IN  SOA  ns1.durand-transports.example. hostmaster.durand-transports.example. (
            2026112201 ; série
            7200       ; refresh
            900        ; retry
            1209600    ; expire
            3600 )     ; TTL négatif</code></pre>
<ol>
  <li>À quelle adresse électronique écrit-on pour signaler un problème sur cette zone ?</li>
  <li>Le 22 novembre 2026 après-midi, le technicien du prestataire ajoute un enregistrement <code>extranet</code> dans le fichier de zone de <code>ns1</code> et recharge la zone, sans toucher au SOA. Trois heures plus tard, <code>dig @ns2.durand-transports.example extranet.durand-transports.example</code> renvoie toujours NXDOMAIN. Pourquoi ? Quel numéro de série aurait-il dû écrire ? Et pour une modification le lendemain matin ?</li>
  <li>Un utilisateur avait interrogé <code>extranet.durand-transports.example</code> juste avant sa création. Combien de temps au plus son résolveur peut-il encore répondre que le nom n'existe pas ?</li>
  <li>Le vendredi à 18 h, <code>ns1</code> tombe en panne alors que <code>ns2</code> venait de vérifier la zone avec succès. À quelle fréquence <code>ns2</code> tente-t-il de le joindre ? Jusqu'à quand continue-t-il à répondre pour la zone si la panne dure ?</li>
  <li>Un collègue a saisi par erreur le numéro <code>2026122201</code> (décembre au lieu de novembre) et l'a déjà propagé à <code>ns2</code>. Il veut « remettre » <code>2026112202</code>. Que se passera-t-il ? Quelle est la solution la plus simple ?</li>
  <li>Dans la zone interne, <code>nslookup -type=SOA ad.durand-transports.example</code> affiche un numéro de série 412 et un refresh de 900 secondes. Pourquoi ces valeurs ne suivent-elles pas la même logique ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>hostmaster@durand-transports.example</code> : dans le champ RNAME, le premier point remplace le @.</li>
  <li>Le numéro de série n'a pas augmenté : en comparant son numéro (2026112201) à celui du primaire, identique, <code>ns2</code> conclut que rien n'a changé et ne transfère rien, malgré le NOTIFY et le refresh. Il fallait écrire <strong>2026112202</strong> (deuxième modification du jour). Le lendemain matin : <strong>2026112301</strong>. Correction : incrémenter le numéro, recharger, puis vérifier le SOA sur les deux serveurs.</li>
  <li>La réponse négative est mise en cache pendant la plus petite des deux valeurs entre le dernier champ du SOA et le TTL du SOA : ici les deux valent 3600 secondes (le SOA prend le <code>$TTL</code> par défaut de la zone). Le résolveur peut donc répondre NXDOMAIN pendant <strong>une heure au plus</strong>.</li>
  <li>Le refresh suivant tombe à 20 h ; <code>ns1</code> ne répond pas, et <code>ns2</code> réessaie ensuite toutes les <strong>15 minutes</strong> (retry de 900 secondes). Il continue à répondre avec autorité tant que le délai <strong>expire</strong> de 1 209 600 secondes, soit <strong>14 jours</strong>, n'est pas écoulé depuis son dernier contact réussi : jusqu'au vendredi deux semaines plus tard, vers 18 h. Ensuite, il cesse de répondre pour la zone.</li>
  <li><code>ns2</code> ignorera toutes les versions dont le numéro est inférieur au sien : avec <code>2026112202</code>, aucune modification ne serait plus transférée. On ne peut pas baisser un numéro de série. Solution la plus simple : <strong>continuer à partir de la valeur trop grande</strong> (<code>2026122202</code>, puis <code>2026122203</code>) jusqu'à ce que la date rattrape la convention ; les autres solutions sont l'arithmétique des numéros de série (RFC 1982) ou un transfert complet forcé sur chaque secondaire.</li>
  <li>La zone interne est intégrée à Active Directory : Windows <strong>incrémente le numéro automatiquement</strong>, d'une unité par modification, d'où un simple compteur. Les temporisations courtes sont les valeurs proposées par défaut par Windows ; elles comptent peu, car la réplication de la zone passe par l'annuaire et non par des transferts de zone.</li>
</ol>`
    },
    {
      titre: "Construire les zones inverses",
      niveau: 2,
      enonce: `
<ol>
  <li>Donnez le nom DNS complet interrogé lors de la résolution inverse de 10.10.10.30, de 10.10.20.117 et de 10.20.20.15 (un poste de l'agence de Grenoble), ainsi que la zone inverse /24 qui doit contenir chacun de ces noms.</li>
  <li>Écrivez les enregistrements PTR de la zone <code>10.10.10.in-addr.arpa</code> pour SRV-FIC01 (10.10.10.20), SRV-SUP01 (10.10.10.40) et SRV-SAV01 (10.10.10.50).</li>
  <li>Un administrateur a écrit <code>50 IN PTR srv-sav01.ad.durand-transports.example</code>. Que renvoie <code>nslookup 10.10.10.50</code> ?</li>
  <li>Le futur réseau Wi-Fi d'un entrepôt sera en 10.10.44.0/22. Quelles zones inverses créer ?</li>
  <li>Le prestataire de messagerie demande un PTR cohérent pour l'adresse publique 203.0.113.10. Dans quelle zone le créez-vous ?</li>
  <li>Créer l'enregistrement A d'un nouveau serveur crée-t-il automatiquement son PTR ?</li>
</ol>`,
      correction: `
<ol>
  <li>On inverse les octets et on ajoute <code>in-addr.arpa</code> :
    <ul>
      <li><code>30.10.10.10.in-addr.arpa.</code>, dans la zone <code>10.10.10.in-addr.arpa</code> ;</li>
      <li><code>117.20.10.10.in-addr.arpa.</code>, dans la zone <code>20.10.10.in-addr.arpa</code> ;</li>
      <li><code>15.20.20.10.in-addr.arpa.</code>, dans la zone <code>20.20.10.in-addr.arpa</code>.</li>
    </ul>
  L'inversion place le réseau du côté de la racine, comme le reste du DNS, ce qui permet de déléguer par réseau.</li>
  <li>
<pre><code class="lang-text">20   IN  PTR  srv-fic01.ad.durand-transports.example.
40   IN  PTR  srv-sup01.ad.durand-transports.example.
50   IN  PTR  srv-sav01.ad.durand-transports.example.</code></pre>
  Le nom du propriétaire (20, 40, 50) est relatif et reçoit l'origine <code>10.10.10.in-addr.arpa.</code> ; le nom dans les données est absolu, avec son point.</li>
  <li>Faute de point final, la donnée devient <code>srv-sav01.ad.durand-transports.example.10.10.10.in-addr.arpa</code> : c'est ce nom absurde que <code>nslookup</code> affiche. C'est l'erreur du point final dans sa version inverse.</li>
  <li>Un /22 couvre quatre /24 : 10.10.44.0 à 10.10.47.255. On crée les quatre zones <code>44.10.10.in-addr.arpa</code>, <code>45.10.10.in-addr.arpa</code>, <code>46.10.10.in-addr.arpa</code> et <code>47.10.10.in-addr.arpa</code> (ou une zone englobante <code>10.10.in-addr.arpa</code>).</li>
  <li>Dans aucune zone de Transports Durand : la zone inverse d'une adresse publique appartient au <strong>propriétaire du bloc</strong>, en général le fournisseur d'accès. La demande se fait dans son espace client.</li>
  <li>Non : zones directe et inverse sont indépendantes. Il faut créer le PTR soi-même, sauf si l'outil d'administration le propose (option de la console DNS de Windows, m09-c03) ou si les mises à jour dynamiques s'en chargent.</li>
</ol>`
    },
    {
      titre: "Auditer une zone avant une migration",
      niveau: 3,
      enonce: `
<p>Hier, le prestataire a modifié la zone publique. Aujourd'hui, la messagerie renvoie des erreurs, le site s'affiche de façon aléatoire et un audit externe signale qu'il a pu récupérer la zone entière avec <code>dig @ns1.durand-transports.example durand-transports.example AXFR</code>. Le site doit en outre changer d'hébergeur demain soir. Voici le fichier actuel (le numéro de série était déjà <code>2026112101</code> avant la modification d'hier) :</p>
<pre><code class="lang-text">$TTL 86400
@         IN  SOA   ns1.durand-transports.example. hostmaster.durand-transports.example. (
                    2026112101 7200 900 1209600 3600 )
          IN  NS    ns1.durand-transports.example.
          IN  NS    ns2
@         IN  CNAME www.durand-transports.example.
          IN  MX    10 courrier
          IN  TXT   "v=spf1 mx -all"
ns1       IN  A     198.51.100.2
ns2       IN  A     198.51.100.3
www       IN  A     198.51.100.20
courrier  IN  CNAME mail
mail      IN  A     198.51.100.25
extranet  IN  CNAME portail.prestataire.example
extranet  IN  TXT   "verif-fournisseur=7f3a9c2e"
dmarc     IN  TXT   "v=DMARC1; p=quarantine; rua=mailto:dmarc@durand-transports.example"</code></pre>
<ol>
  <li>Relevez toutes les erreurs du fichier et de la configuration, et expliquez l'effet de chacune. Une ligne qui paraît suspecte est pourtant correcte : laquelle ?</li>
  <li>Écrivez le fichier corrigé.</li>
  <li>Proposez le calendrier de la migration du site et les commandes de contrôle.</li>
</ol>`,
      correction: `
<p><strong>1. Erreurs relevées</strong></p>
<ol>
  <li><strong>CNAME au sommet</strong> (<code>@ IN CNAME</code>) : le sommet porte obligatoirement le SOA et les NS, il ne peut donc pas être un alias. Le serveur refuse la zone ou ignore des enregistrements, d'où un comportement imprévisible. Il faut l'inverse : une adresse A au sommet et <code>www</code> en alias.</li>
  <li><strong>MX vers un alias</strong> : <code>courrier</code> est un CNAME. Un MX doit désigner un nom qui porte directement un A ou un AAAA. On fait pointer le MX vers <code>mail</code>.</li>
  <li><strong>Point final manquant</strong> sur <code>portail.prestataire.example</code> : l'alias devient <code>portail.prestataire.example.durand-transports.example.</code>, qui n'existe pas.</li>
  <li><strong>CNAME et autre donnée sur le même nom</strong> : <code>extranet</code> porte un CNAME et un TXT, ce qui est interdit. La preuve de propriété doit être placée ailleurs, en général au sommet (ou sous le nom exact que demande le fournisseur, s'il ne porte pas d'alias).</li>
  <li><strong>Nom DMARC faux</strong> : la politique DMARC doit être publiée sous <code>_dmarc</code> ; sous <code>dmarc</code>, aucun serveur destinataire ne la trouve.</li>
  <li><strong>Numéro de série non incrémenté</strong> : toujours 2026112101 après la modification d'hier. <code>ns2</code> n'a rien transféré et sert l'ancienne version, alors que <code>ns1</code> sert la nouvelle : c'est l'explication du comportement aléatoire selon le serveur interrogé.</li>
  <li><strong>Transferts non restreints</strong> : l'audit a pu faire un AXFR. Il faut réserver les transferts au seul secondaire (<code>allow-transfer { 198.51.100.3; };</code> avec BIND).</li>
  <li><strong>TTL d'un jour à la veille d'une migration</strong> : rien n'est faux en soi, mais il faut l'abaisser maintenant, sinon des clients arriveront sur l'ancien hébergeur pendant 24 heures après la bascule.</li>
</ol>
<p>La ligne <code>IN NS ns2</code> paraît suspecte mais elle est <strong>correcte</strong> : c'est un nom relatif, complété en <code>ns2.durand-transports.example.</code>, qui porte bien un enregistrement A.</p>
<p><strong>2. Fichier corrigé</strong> (rédigé le 22 novembre 2026)</p>
<pre><code class="lang-text">$TTL 86400
@         IN  SOA   ns1.durand-transports.example. hostmaster.durand-transports.example. (
                    2026112201 7200 900 1209600 3600 )
          IN  NS    ns1.durand-transports.example.
          IN  NS    ns2
@     300 IN  A     198.51.100.20
          IN  MX    10 mail
          IN  TXT   "v=spf1 mx -all"
          IN  TXT   "verif-fournisseur=7f3a9c2e"
ns1       IN  A     198.51.100.2
ns2       IN  A     198.51.100.3
www       IN  CNAME durand-transports.example.
mail      IN  A     198.51.100.25
extranet  IN  CNAME portail.prestataire.example.
_dmarc    IN  TXT   "v=DMARC1; p=quarantine; rua=mailto:dmarc@durand-transports.example"</code></pre>
<p>L'enregistrement <code>courrier</code> est supprimé, puisque plus rien ne l'utilise. Le TTL du sommet est abaissé à 300 secondes dès aujourd'hui en vue de la migration. Dans la configuration de la zone sur <code>ns1</code>, on ajoute la restriction des transferts au seul <code>ns2</code>.</p>
<p><strong>3. Migration et contrôles</strong></p>
<ul>
  <li><strong>Aujourd'hui</strong> : publier la zone corrigée avec le TTL de 300 secondes. Les caches qui détenaient l'ancienne valeur (TTL d'un jour) l'auront oubliée d'ici demain soir, à condition de laisser passer au moins 24 heures : si la bascule est prévue demain à 20 h, cette publication doit être faite avant 20 h aujourd'hui. Sinon, on décale la migration.</li>
  <li><strong>Demain soir</strong> : modifier l'enregistrement A du sommet vers la nouvelle adresse et incrémenter le numéro de série. En cinq minutes au plus, tous les résolveurs suivent ; le retour arrière est aussi rapide.</li>
  <li><strong>Une fois la migration validée</strong> : remonter le TTL à sa valeur normale, en incrémentant encore le numéro de série.</li>
</ul>
<pre><code class="lang-bash">dig @ns1.durand-transports.example durand-transports.example SOA +short
dig @ns2.durand-transports.example durand-transports.example SOA +short
dig @ns2.durand-transports.example durand-transports.example MX +short
dig @ns2.durand-transports.example _dmarc.durand-transports.example TXT +short
dig @ns1.durand-transports.example durand-transports.example AXFR</code></pre>
<p>Les deux serveurs doivent afficher le même numéro de série, le MX doit désigner <code>mail.durand-transports.example.</code>, et le dernier essai, lancé depuis une machine qui n'est pas <code>ns2</code>, doit se solder par <code>; Transfer failed.</code></p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quelle est la différence entre un domaine et une zone ?", choix: ["Aucune, les deux termes sont synonymes", "Le domaine est une branche ; la zone, la partie gérée par un serveur", "La zone est la branche publique, le domaine la branche interne gérée par l'annuaire", "Le domaine contient les enregistrements A, la zone les enregistrements NS"], bonne: 1, explication: "Le domaine est une notion logique : un nœud et tout ce qui est en dessous. La zone est l'unité de gestion d'un serveur ; dès qu'un sous-domaine est délégué, le domaine contient plusieurs zones." },
      { q: "À quoi servent les enregistrements de colle (glue records) ?", choix: ["À fusionner deux zones en une seule", "À relier une zone de recherche directe à la zone de recherche inverse correspondante", "À accélérer les transferts de zone", "À donner l'adresse d'un serveur de noms situé dans la zone déléguée"], bonne: 3, explication: "Pour trouver ns1.durand-transports.example, il faudrait interroger ns1 lui-même. La zone parente fournit donc son adresse dans un enregistrement A ou AAAA dédié à la délégation." },
      { q: "Dans la zone durand-transports.example, la ligne « @ IN MX 10 mail.durand-transports.example » est publiée. Quel est le problème ?", choix: ["Le nom reçoit l'origine et devient invalide, faute de point final", "La préférence 10 est trop élevée", "Un MX ne peut pas être placé au sommet de la zone", "Il manque le TTL de la ligne"], bonne: 0, explication: "Sans point final, le nom est relatif et reçoit l'origine de la zone. Il faut écrire soit « mail », soit « mail.durand-transports.example. ». Le TTL peut être omis (valeur de $TTL) et le MX se place justement au sommet." },
      { q: "Un technicien modifie la zone de BIND sur le primaire, mais le secondaire garde l'ancienne version. Quelle est la cause la plus fréquente ?", choix: ["Le TTL négatif est trop court", "Le secondaire n'a pas vidé son cache", "Le numéro de série n'a pas été incrémenté", "L'enregistrement SOA n'a pas de point final"], bonne: 2, explication: "Le secondaire compare les numéros de série : s'il n'a pas augmenté, il considère que rien n'a changé. Avec BIND, c'est à l'administrateur de l'incrémenter quand il édite le fichier à la main ; Windows le fait automatiquement." },
      { q: "Que fixe le dernier champ de l'enregistrement SOA, historiquement appelé « minimum » ?", choix: ["Le TTL minimal de tous les enregistrements de la zone", "L'intervalle de vérification des secondaires", "Le délai avant qu'un secondaire cesse de répondre", "La durée de mise en cache des réponses négatives"], bonne: 3, explication: "Depuis la RFC 2308, ce champ fixe le TTL négatif, la durée de mise en cache d'un NXDOMAIN. Refresh fixe l'intervalle de vérification, expire le délai au-delà duquel un secondaire coupé du primaire cesse de répondre." },
      { q: "Pourquoi le sommet d'une zone (@) ne peut-il pas être un CNAME ?", choix: ["Il porte le SOA et les NS, or un CNAME exclut tout autre enregistrement", "Parce que les enregistrements CNAME sont réservés aux zones internes des contrôleurs de domaine", "Parce qu'un CNAME ne peut désigner qu'un nom d'une autre zone", "Parce que le sommet n'a pas de TTL"], bonne: 0, explication: "Un nom qui porte un CNAME ne peut porter aucun autre enregistrement. Le sommet porte toujours le SOA et les NS : c'est donc www qui est l'alias du sommet, et non l'inverse." },
      { q: "Un domaine publie trois MX : préférence 20 vers mx2, 10 vers mx1, 30 vers mx3. Quel serveur un expéditeur essaie-t-il en premier ?", choix: ["mx2, car c'est le premier enregistrement affiché dans la réponse", "Les trois à la fois", "mx3, car la préférence la plus élevée gagne", "mx1, car la préférence la plus basse est prioritaire"], bonne: 3, explication: "La préférence la plus basse est essayée en premier ; les autres servent de secours. L'ordre d'affichage n'a aucune importance, et seuls deux MX de même préférence se partagent la charge." },
      { q: "Sous quel nom publie-t-on la politique DMARC du domaine durand-transports.example ?", choix: ["Au sommet du domaine, dans le même TXT que SPF", "_dmarc.durand-transports.example", "dmarc.durand-transports.example", "selecteur._domainkey.durand-transports.example"], bonne: 1, explication: "DMARC se publie en TXT sous le nom _dmarc. SPF se publie au sommet, et le nom selecteur._domainkey porte la clé publique DKIM. Sans le trait de soulignement, la politique n'est trouvée par personne." },
      { q: "Quel enregistrement un poste Windows interroge-t-il pour trouver les contrôleurs de domaine ?", choix: ["Un SRV : _ldap._tcp.dc._msdcs.ad.durand-transports.example", "Un enregistrement MX du domaine, qui désigne le serveur de messagerie interne", "L'enregistrement SOA de la zone", "Un enregistrement CAA qui liste les autorités de certification du domaine"], bonne: 0, explication: "Les SRV indiquent l'hôte, le port, la priorité et le poids d'un service ; les contrôleurs de domaine les créent automatiquement. Sans eux, aucun poste ne trouve le domaine, d'où l'obligation de n'interroger que les contrôleurs de domaine." },
      { q: "Quel nom interroge-t-on pour la résolution inverse de 10.10.20.117 ?", choix: ["10.10.20.117.in-addr.arpa", "117.20.10.10.ip6.arpa", "117.20.10.10.in-addr.arpa", "20.10.10.in-addr.arpa (nom de la zone)"], bonne: 2, explication: "On inverse les octets et on ajoute in-addr.arpa. Le nom appartient à la zone 20.10.10.in-addr.arpa, qui est le nom de la zone et non celui de l'enregistrement. ip6.arpa est réservé à IPv6." },
      { q: "L'audit d'une zone interne réussit à obtenir la liste complète de ses noms par un AXFR. Que faut-il corriger ?", choix: ["Passer les transferts de zone en UDP pour qu'ils ne soient plus visibles", "Abaisser le TTL des enregistrements", "Supprimer l'enregistrement SOA", "Restreindre les transferts de zone aux seuls serveurs secondaires"], bonne: 3, explication: "Un transfert livre une carte du réseau. La restriction n'existe que si elle est configurée : allow-transfer avec BIND, onglet Transferts de zone ou -SecureSecondaries sous Windows. Les transferts passent en TCP 53." },
      { q: "Un site doit changer d'hébergeur vendredi soir ; son enregistrement a un TTL de 86 400 secondes. Que faites-vous ?", choix: ["Rien, la propagation prend toujours 48 heures", "J'abaisse le TTL à 300 s un jour avant, je bascule, puis je le remonte", "Je demande aux principaux fournisseurs d'accès de vider leurs caches DNS le soir même", "J'augmente le TTL pour que les caches se mettent à jour plus vite"], bonne: 1, explication: "Les caches gardent l'ancienne réponse pendant le TTL qu'ils ont reçu : il faut l'abaisser au moins un TTL complet avant la bascule. Personne ne peut vider les caches des fournisseurs d'accès, et un TTL plus long retarde au contraire la prise en compte." },
      { q: "Un cabinet a nommé son domaine Active Directory exactement comme son domaine public. Après la migration du site web, celui-ci est inaccessible uniquement depuis les locaux. Pourquoi ?", choix: ["Les postes utilisent un résolveur public", "Le pare-feu bloque le port TCP 53", "Les contrôleurs de domaine servent l'ancien enregistrement interne", "Le certificat du nouveau site est refusé à cause de l'enregistrement CAA du domaine"], bonne: 2, explication: "Dans un DNS à deux vues, les contrôleurs de domaine font autorité pour le domaine et n'interrogent jamais Internet pour ce nom : chaque modification publique doit être reportée dans la zone interne. Un sous-domaine dédié comme ad.durand-transports.example évite cette contrainte." }
    ]
  },
  tp: {
    titre: "Lire des zones publiques et rédiger les zones de Transports Durand",
    duree: "2 h",
    objectif: "Interroger les différents types d'enregistrements et observer une délégation sur de vrais domaines, puis rédiger et contrôler avec named-checkzone les zones directe et inverse de Transports Durand, en provoquant les erreurs classiques du point final et du CNAME.",
    materiel: [
      "Une VM Debian 13 (1 Go de RAM, 10 Go de disque) en réseau NAT de l'hyperviseur, avec accès à Internet",
      "Un poste Windows 11 (machine hôte ou VM d'évaluation) avec Windows PowerShell 5.1",
      "VirtualBox, Hyper-V ou Proxmox",
      "Un fichier de compte rendu"
    ],
    etapes: [
      { titre: "Préparer les outils", html: `
<p>Sur la VM Debian, en root :</p>
<pre><code class="lang-bash">apt update
apt install -y bind9-dnsutils bind9-utils
command -v dig named-checkzone</code></pre>
<p>Le paquet <code>bind9-utils</code> fournit <code>named-checkzone</code>, qui vérifie un fichier de zone sans installer de serveur DNS. Le serveur BIND lui-même est installé au chapitre m09-c03.</p>` },
      { titre: "Interroger les différents types d'enregistrements", html: `
<pre><code class="lang-bash">dig example.com SOA +short
dig example.com NS +short
dig gmail.com MX +short
dig google.com TXT +short
dig _dmarc.google.com TXT +short
dig google.com CAA +short
dig _imaps._tcp.gmail.com SRV +short</code></pre>
<p>Pour chaque réponse, identifiez les champs : dans le SOA, le serveur primaire, le responsable, le numéro de série et les quatre temporisations ; dans les MX, la préférence ; dans les TXT, l'enregistrement SPF (<code>v=spf1</code>) et la politique DMARC (<code>p=</code>) ; dans le SRV, la priorité, le poids, le port et l'hôte. Les valeurs relevées dépendent des domaines et évoluent : notez-les telles que vous les obtenez. Si un domaine ne publie plus l'un de ces enregistrements, notez-le.</p>` },
      { titre: "Observer une délégation et ses enregistrements de colle", html: `
<pre><code class="lang-bash">dig com. NS +short
dig @a.gtld-servers.net google.com NS</code></pre>
<p>La seconde commande interroge directement un serveur du TLD <code>com</code>. Relevez dans sa réponse : l'absence du drapeau <code>aa</code> (le serveur du TLD ne fait pas autorité pour <code>google.com</code>), la section <strong>AUTHORITY</strong> qui contient les NS de la délégation, et la section <strong>ADDITIONAL</strong> qui contient leurs adresses : ce sont les enregistrements de colle, nécessaires puisque ces serveurs portent des noms situés dans la zone déléguée.</p>` },
      { titre: "Pratiquer la résolution inverse", html: `
<pre><code class="lang-bash">dig -x 9.9.9.9 +short
dig 9.9.9.9.in-addr.arpa PTR +short
dig -x 2620:fe::fe +short</code></pre>
<p>Vérifiez que les deux premières commandes sont équivalentes. Pour la troisième, relancez-la sans <code>+short</code> et observez dans la section QUESTION le nom en <code>ip6.arpa</code>, écrit quartet par quartet à l'envers.</p>` },
      { titre: "Rédiger et contrôler la zone publique", html: `
<p>Créez un dossier de travail et le fichier de zone :</p>
<pre><code class="lang-bash">mkdir -p /root/zones
cd /root/zones
nano db.durand-transports.example</code></pre>
<p>Saisissez la zone publique du cours (section 2), avec le SOA, les deux NS, le sommet, le MX, les TXT SPF et DMARC, le CAA, puis <code>ns1</code>, <code>ns2</code>, <code>www</code>, <code>mail</code> et <code>vpn</code>. Contrôlez-la :</p>
<pre><code class="lang-bash">named-checkzone durand-transports.example db.durand-transports.example</code></pre>
<p>Exemple représentatif d'un résultat correct :</p>
<pre class="terminal">zone durand-transports.example/IN: loaded serial 2026112201
OK</pre>
<p>Corrigez toute erreur signalée jusqu'à obtenir <code>OK</code>.</p>` },
      { titre: "Provoquer l'erreur du point final", html: `
<p>Dans le fichier, retirez le point final du MX (<code>10 mail.durand-transports.example</code>), puis relancez le contrôle et affichez la zone telle que le serveur la comprend :</p>
<pre><code class="lang-bash">named-checkzone durand-transports.example db.durand-transports.example
named-checkzone -D -o - durand-transports.example db.durand-transports.example | grep MX</code></pre>
<p>Constatez que le contrôle aboutit toujours à <code>OK</code> : le nom est syntaxiquement valide. Tout au plus <code>named-checkzone</code> affiche-t-il un avertissement signalant que le MX désigne un nom sans adresse (« has no address records ») : relevez-le. La forme développée affichée par <code>-D</code> révèle pourtant <code>mail.durand-transports.example.durand-transports.example.</code> Remettez le point final.</p>` },
      { titre: "Provoquer l'erreur du CNAME", html: `
<p>Ajoutez à la fin du fichier ces deux lignes, puis relancez le contrôle :</p>
<pre><code class="lang-text">extranet  IN  CNAME portail.prestataire.example.
extranet  IN  TXT   "verif-fournisseur=7f3a9c2e"</code></pre>
<p>Cette fois, <code>named-checkzone</code> refuse la zone et signale que le nom porte un CNAME et d'autres données. Relevez le message exact dans votre compte rendu, retirez la ligne TXT et vérifiez le retour à <code>OK</code>. Pensez à incrémenter le numéro de série, comme vous le feriez sur un vrai primaire.</p>` },
      { titre: "Rédiger et contrôler la zone inverse des serveurs", html: `
<p>Créez <code>db.10.10.10</code> pour la zone <code>10.10.10.in-addr.arpa</code>, avec le SOA et les NS de SRV-DC01 et SRV-DC02 et un PTR pour chaque serveur du VLAN 10 : SRV-DC01 (.10), SRV-DC02 (.11), SRV-FIC01 (.20), SRV-LNX01 (.30), SRV-SUP01 (.40) et SRV-SAV01 (.50). Contrôlez :</p>
<pre><code class="lang-bash">named-checkzone 10.10.10.in-addr.arpa db.10.10.10
named-checkzone -D -o - 10.10.10.in-addr.arpa db.10.10.10 | grep PTR</code></pre>
<p>Dans la forme développée, chaque PTR doit désigner un FQDN se terminant par <code>ad.durand-transports.example.</code>, sans suffixe <code>in-addr.arpa</code> en trop.</p>` },
      { titre: "Comparer avec Resolve-DnsName sous Windows", html: `
<pre><code class="lang-powershell">Resolve-DnsName example.com -Type SOA -DnsOnly | Format-List *
Resolve-DnsName gmail.com -Type MX -DnsOnly | Sort-Object Preference
Resolve-DnsName google.com -Type TXT -DnsOnly
Resolve-DnsName 9.9.9.9 -DnsOnly</code></pre>
<p>Retrouvez dans les propriétés de l'objet SOA les champs du cours (<code>PrimaryServer</code>, <code>NameAdministrator</code>, <code>SerialNumber</code>, <code>TimeToZoneRefresh</code>, <code>TimeToZoneFailureRetry</code>, <code>TimeToExpiration</code>, <code>DefaultTTL</code>). Essayez enfin <code>Resolve-DnsName google.com -Type CAA</code> : sous Windows PowerShell 5.1, le type CAA ne fait pas partie des types acceptés par le paramètre <code>-Type</code> et la commande est refusée. Pour ce type, on utilise <code>dig</code>.</p>` }
    ],
    verification: [
      "Les champs du SOA, des MX, des TXT (SPF et DMARC) et du SRV interrogés sont identifiés dans le compte rendu",
      "La délégation de google.com par un serveur du TLD com est décrite : absence de aa, NS en AUTHORITY, colle en ADDITIONAL",
      "named-checkzone renvoie OK pour la zone publique et pour la zone inverse rédigées",
      "L'erreur du point final est mise en évidence par la forme développée (-D) alors que le contrôle reste OK",
      "Le refus de la zone pour un CNAME accompagné d'une autre donnée est observé et le message noté",
      "Les propriétés de l'objet SOA renvoyé par Resolve-DnsName sont associées aux champs du cours"
    ],
    pourAllerPlusLoin: `
<p>Rédigez la zone inverse <code>20.10.10.in-addr.arpa</code> du VLAN UTILISATEURS avec quelques PTR de postes, puis réfléchissez : pourquoi cette zone est-elle, en production, alimentée par les mises à jour dynamiques plutôt qu'à la main ? Ensuite, recherchez avec <code>dig</code> les enregistrements SPF et DMARC de trois organisations que vous connaissez, et classez leurs politiques DMARC (<code>none</code>, <code>quarantine</code>, <code>reject</code>). Enfin, gardez vos fichiers <code>/root/zones</code> : ils serviront de point de départ au TP du chapitre m09-c03.</p>`
  }
});
