COURSE.registerChapter({
  id: "m09-c02",
  objectifs: [
    "Distinguer un domaine d'une zone et expliquer le mécanisme de délégation (enregistrements NS et de colle)",
    "Lire et rédiger un fichier de zone : directives $TTL et $ORIGIN, symbole @, noms relatifs et point final",
    "Interpréter chacun des champs de l'enregistrement SOA, en particulier le numéro de série et le TTL négatif",
    "Choisir le bon type d'enregistrement (A, AAAA, CNAME, MX, NS, PTR, TXT, SRV, CAA) pour un besoin donné",
    "Construire une zone de résolution inverse et ses enregistrements PTR",
    "Expliquer les zones primaires et secondaires, les transferts de zone (AXFR, IXFR, NOTIFY) et la manière de les restreindre",
    "Planifier une modification DNS sans interruption en abaissant le TTL au préalable"
  ],
  prerequis: [
    "Chapitre m09-c01 : espace de noms, résolution récursive et itérative, cache et TTL",
    "Chapitre m06-c01 : adresses IPv4 privées et publiques",
    "Chapitre m05-c05 : notion de port, TCP et UDP"
  ],
  cours: `
<h2>Introduction : ouvrir la base de données</h2>
<p>Le chapitre m09-c01 a présenté le DNS du point de vue de celui qui pose la question : le poste client, son cache, son serveur récursif. Ce chapitre passe de l'autre côté du guichet, chez celui qui détient la réponse. Que contient exactement un serveur faisant autorité ? Comment sont rangées les informations sur <code>durand-transports.example</code> ? Pourquoi un courriel part-il vers <code>mail.durand-transports.example</code> et pas vers <code>www</code> ? Comment le second serveur DNS reste-t-il à jour ?</p>
<p>Ces questions relèvent du quotidien du technicien. Il ajoute un enregistrement pour un nouveau serveur, crée l'alias d'une application, vérifie les enregistrements de messagerie d'un domaine, prépare la migration d'un site web, ou comprend pourquoi un enregistrement modifié le matin est toujours ancien l'après-midi. Le vocabulaire et la syntaxe vus ici sont communs à tous les serveurs DNS : le chapitre m09-c03 les met en œuvre concrètement sous Windows Server 2025 et avec BIND 9 sur Debian 13, sans revenir sur la syntaxe.</p>

<h2>1. Domaine, zone et délégation</h2>
<h3>Deux notions à ne pas confondre</h3>
<p>Un <strong>domaine</strong> est une branche de l'arbre DNS : le domaine <code>durand-transports.example</code> comprend ce nœud et tous ceux qui sont en dessous (<code>www</code>, <code>mail</code>, <code>ad</code>, <code>srv-fic01.ad</code>). C'est une notion logique, liée à l'espace de noms.</p>
<p>Une <strong>zone</strong> est la partie de cet arbre dont un serveur a la charge administrative : c'est l'unité de stockage, de gestion et de réplication. Une zone commence à un nœud et s'étend vers le bas <strong>jusqu'aux points où une partie de l'arbre a été déléguée</strong> à une autre zone. Tant que rien n'est délégué, domaine et zone coïncident ; dès qu'un sous-domaine est délégué, le domaine contient deux zones.</p>
<figure class="schema">
  <svg viewBox="0 0 680 330" role="img" aria-label="Le domaine durand-transports.example contient deux zones : la zone publique et la zone déléguée ad.durand-transports.example">
    <rect class="s-box" x="20" y="20" width="640" height="290" rx="12"/>
    <text class="s-small" x="40" y="42">Domaine durand-transports.example (toute la branche)</text>
    <rect class="s-warm" x="50" y="60" width="300" height="230" rx="10"/>
    <text class="s-title" x="200" y="84" text-anchor="middle">Zone durand-transports.example</text>
    <text class="s-small" x="200" y="104" text-anchor="middle">serveurs ns1 et ns2 (prestataire)</text>
    <rect class="s-box" x="80" y="120" width="110" height="30" rx="6"/>
    <text class="s-text" x="135" y="140" text-anchor="middle">www</text>
    <rect class="s-box" x="210" y="120" width="110" height="30" rx="6"/>
    <text class="s-text" x="265" y="140" text-anchor="middle">mail</text>
    <rect class="s-box" x="80" y="165" width="110" height="30" rx="6"/>
    <text class="s-text" x="135" y="185" text-anchor="middle">vpn</text>
    <rect class="s-accent" x="210" y="165" width="110" height="30" rx="6"/>
    <text class="s-text" x="265" y="185" text-anchor="middle">ad : NS</text>
    <text class="s-small" x="200" y="230" text-anchor="middle">L'enregistrement NS de « ad »</text>
    <text class="s-small" x="200" y="248" text-anchor="middle">marque le point de délégation</text>
    <path class="s-line-accent" d="M320 180 L420 180"/>
    <rect class="s-ok" x="420" y="60" width="220" height="230" rx="10"/>
    <text class="s-title" x="530" y="84" text-anchor="middle">Zone ad.durand-</text>
    <text class="s-title" x="530" y="102" text-anchor="middle">transports.example</text>
    <text class="s-small" x="530" y="122" text-anchor="middle">SRV-DC01 et SRV-DC02</text>
    <rect class="s-box" x="450" y="140" width="160" height="30" rx="6"/>
    <text class="s-text" x="530" y="160" text-anchor="middle">srv-fic01</text>
    <rect class="s-box" x="450" y="185" width="160" height="30" rx="6"/>
    <text class="s-text" x="530" y="205" text-anchor="middle">srv-lnx01</text>
    <rect class="s-box" x="450" y="230" width="160" height="30" rx="6"/>
    <text class="s-text" x="530" y="250" text-anchor="middle">pc-sie-001 ...</text>
  </svg>
  <figcaption>Un domaine, deux zones : la zone parente ne contient, pour le sous-domaine délégué, que les enregistrements NS qui désignent les serveurs de la zone fille.</figcaption>
</figure>
<h3>La délégation</h3>
<p>Déléguer un sous-domaine, c'est confier sa gestion à d'autres serveurs. Concrètement, la zone parente contient, au nom du sous-domaine, un ou plusieurs <strong>enregistrements NS</strong> (<em>Name Server</em>) qui indiquent les serveurs faisant autorité pour la zone fille. C'est exactement le mécanisme décrit en m09-c01 lors de la résolution itérative : la racine délègue <code>example.</code> aux serveurs du TLD, qui délèguent <code>durand-transports.example</code> aux serveurs <code>ns1</code> et <code>ns2</code>, désignés lors de l'achat du domaine auprès du bureau d'enregistrement.</p>
<p>Un problème apparaît quand le serveur de la zone fille porte lui-même un nom situé dans cette zone : pour trouver <code>ns1.durand-transports.example</code>, il faudrait interroger... <code>ns1.durand-transports.example</code>. La zone parente fournit donc aussi l'adresse de ces serveurs : ce sont les <strong>enregistrements de colle</strong> (<em>glue records</em>), de simples enregistrements A ou AAAA placés dans la zone parente au seul usage de la délégation.</p>
<div class="callout info"><strong>À savoir</strong><p>Chez Transports Durand, la zone interne <code>ad.durand-transports.example</code>, hébergée par les contrôleurs de domaine, n'est <strong>pas</strong> déléguée depuis la zone publique : les serveurs du prestataire ignorent tout de l'annuaire, et seuls les postes internes, qui interrogent SRV-DC01 et SRV-DC02, la connaissent. La délégation du schéma ci-dessus illustre le mécanisme ; la séparation entre DNS public et DNS interne est étudiée en section 7.</p></div>
<h3>Zones directes et zones inverses</h3>
<p>Une <strong>zone de recherche directe</strong> (<em>forward lookup zone</em>) répond à la question « quelle est l'adresse de ce nom ? ». Une <strong>zone de recherche inverse</strong> (<em>reverse lookup zone</em>) répond à « quel est le nom de cette adresse ? ». Les deux sont indépendantes : créer un enregistrement A ne crée pas automatiquement le PTR correspondant, sauf si l'outil d'administration le propose (option de Windows étudiée en m09-c03). La section 5 détaille la résolution inverse.</p>

<h2>2. Le fichier de zone</h2>
<h3>Un format texte normalisé</h3>
<p>La RFC 1035 définit un format texte pour décrire une zone, appelé fichier de zone (<em>zone file</em>, ou format maître). BIND l'utilise directement ; Windows Server l'utilise pour les zones stockées dans des fichiers et sait l'exporter pour les zones intégrées à Active Directory. Même quand on administre le DNS par une interface graphique ou par l'interface web d'un hébergeur, ce format reste la langue commune : c'est celui qu'affichent les outils de diagnostic et la documentation.</p>
<p>Chaque ligne décrit un <strong>enregistrement de ressource</strong> (<em>Resource Record</em>, RR), sous la forme :</p>
<pre class="schema">
  nom            TTL      classe   type     données
  www            3600     IN       CNAME    durand-transports.example.
  mail           3600     IN       A        198.51.100.25
  @                       IN       MX       10 mail
</pre>
<ul>
  <li><strong>nom</strong> : le propriétaire de l'enregistrement. S'il est omis (ligne commençant par un espace), c'est le nom de la ligne précédente.</li>
  <li><strong>TTL</strong> : la durée de mise en cache, en secondes (m09-c01). S'il est omis, c'est la valeur de la directive <code>$TTL</code> qui s'applique.</li>
  <li><strong>classe</strong> : toujours <code>IN</code> (Internet) en pratique. Les autres classes sont historiques.</li>
  <li><strong>type</strong> : A, AAAA, CNAME, MX, NS, SOA, PTR, TXT, SRV, CAA (section 4).</li>
  <li><strong>données</strong> : le contenu, dont la forme dépend du type.</li>
</ul>
<h3>Les directives et les raccourcis</h3>
<ul>
  <li><code>$TTL 3600</code> : TTL par défaut des enregistrements qui n'en précisent pas.</li>
  <li><code>$ORIGIN durand-transports.example.</code> : le nom ajouté à tous les noms relatifs. Par défaut, c'est le nom de la zone déclaré dans la configuration du serveur ; on l'écrit rarement.</li>
  <li><code>@</code> : désigne l'origine elle-même, c'est-à-dire le sommet de la zone (<em>apex</em>), ici <code>durand-transports.example.</code></li>
  <li><code>;</code> : début de commentaire, jusqu'à la fin de la ligne.</li>
  <li>Les parenthèses permettent d'écrire un enregistrement sur plusieurs lignes ; on s'en sert pour le SOA.</li>
</ul>
<h3>Le point final : la règle d'or</h3>
<p>Dans un fichier de zone, un nom qui <strong>se termine par un point</strong> est absolu (FQDN). Un nom <strong>sans point final</strong> est relatif : le serveur lui ajoute l'origine. Ainsi, dans la zone <code>durand-transports.example</code> :</p>
<table>
  <thead><tr><th>Ce qui est écrit</th><th>Ce que comprend le serveur</th><th>Verdict</th></tr></thead>
  <tbody>
    <tr><td><code>mail</code></td><td><code>mail.durand-transports.example.</code></td><td>Correct (nom relatif voulu)</td></tr>
    <tr><td><code>mail.durand-transports.example.</code></td><td><code>mail.durand-transports.example.</code></td><td>Correct (nom absolu)</td></tr>
    <tr><td><code>mail.durand-transports.example</code></td><td><code>mail.durand-transports.example.durand-transports.example.</code></td><td>Erreur : nom absolu sans point final</td></tr>
  </tbody>
</table>
<p>Retenez donc : <strong>soit le nom court, soit le FQDN avec son point</strong>, jamais un FQDN sans point. L'erreur n'empêche pas le chargement de la zone, puisque le nom obtenu est syntaxiquement valide ; tout au plus BIND affiche-t-il un avertissement quand un MX ou un SRV désigne ainsi un nom de la zone dépourvu d'adresse (« has no address records »). Elle se découvre surtout à l'usage.</p>
<h3>Exemple complet : la zone publique de Transports Durand</h3>
<p>Voici la zone publique telle qu'elle pourrait être hébergée chez le prestataire. Chaque ligne est commentée dans les sections qui suivent.</p>
<pre><code class="lang-text">$TTL 3600
@        IN  SOA  ns1.durand-transports.example. hostmaster.durand-transports.example. (
                  2026112201 ; numéro de série (AAAAMMJJnn)
                  7200       ; refresh : 2 h
                  900        ; retry : 15 min
                  1209600    ; expire : 14 jours
                  3600 )     ; TTL négatif : 1 h
         IN  NS   ns1.durand-transports.example.
         IN  NS   ns2.durand-transports.example.
         IN  A    198.51.100.20
         IN  MX   10 mail.durand-transports.example.
         IN  TXT  "v=spf1 mx -all"
         IN  CAA  0 issue "letsencrypt.org"
ns1      IN  A    198.51.100.2
ns2      IN  A    198.51.100.3
www      IN  CNAME durand-transports.example.
mail     IN  A    198.51.100.25
vpn  300 IN  A    203.0.113.11
_dmarc   IN  TXT  "v=DMARC1; p=quarantine; rua=mailto:dmarc@durand-transports.example"</code></pre>
<p>Remarquez les lignes sans nom après le SOA : elles appartiennent toutes à <code>@</code>, le sommet de la zone. L'enregistrement <code>vpn</code> porte son propre TTL de 300 secondes, plus court que la valeur par défaut, parce que l'adresse publique du siège pourrait changer avec le fournisseur d'accès.</p>

<h2>3. L'enregistrement SOA</h2>
<p>Toute zone commence par un et un seul enregistrement <strong>SOA</strong> (<em>Start Of Authority</em>, début d'autorité). Il décrit la zone elle-même et règle le comportement des serveurs secondaires (section 6) et des caches négatifs.</p>
<table>
  <thead><tr><th>Champ</th><th>Valeur de l'exemple</th><th>Signification</th></tr></thead>
  <tbody>
    <tr><td>Serveur primaire (MNAME)</td><td><code>ns1.durand-transports.example.</code></td><td>Le serveur qui détient la copie de référence de la zone</td></tr>
    <tr><td>Responsable (RNAME)</td><td><code>hostmaster.durand-transports.example.</code></td><td>L'adresse électronique du responsable, le premier point remplaçant le @ : <code>hostmaster@durand-transports.example</code></td></tr>
    <tr><td>Numéro de série</td><td>2026112201</td><td>Version de la zone ; doit augmenter à chaque modification</td></tr>
    <tr><td>Refresh</td><td>7200</td><td>Intervalle auquel un secondaire vérifie si la zone a changé</td></tr>
    <tr><td>Retry</td><td>900</td><td>Délai avant une nouvelle tentative si le primaire n'a pas répondu</td></tr>
    <tr><td>Expire</td><td>1209600</td><td>Durée au-delà de laquelle un secondaire sans contact avec le primaire cesse de répondre pour la zone</td></tr>
    <tr><td>Minimum (TTL négatif)</td><td>3600</td><td>Durée de mise en cache des réponses négatives (NXDOMAIN)</td></tr>
  </tbody>
</table>
<h3>Le numéro de série</h3>
<p>Le numéro de série est le champ le plus important pour l'exploitation. Un serveur secondaire compare le numéro de série du primaire avec le sien : <strong>s'il n'a pas augmenté, le secondaire considère que rien n'a changé</strong> et ne transfère rien. La convention la plus répandue est la forme <code>AAAAMMJJnn</code> : la date du jour suivie d'un compteur de deux chiffres. <code>2026112201</code> est la première modification du 22 novembre 2026, <code>2026112202</code> la deuxième. Windows Server incrémente le numéro de série automatiquement, d'une unité à chaque modification ; avec BIND, c'est à l'administrateur de le faire quand il édite le fichier à la main.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>On ne peut pas « baisser » un numéro de série : le secondaire ignorerait toutes les versions dont le numéro est inférieur au sien. Si un numéro trop grand a été saisi par erreur (un chiffre de trop, par exemple), la correction suit une procédure particulière d'arithmétique des numéros de série (RFC 1982) ou impose de forcer un transfert complet sur chaque secondaire. Relisez toujours le numéro avant de recharger une zone.</p></div>
<h3>Le TTL négatif</h3>
<p>Le dernier champ du SOA s'appelait historiquement « minimum ». Depuis la RFC 2308, il fixe la durée pendant laquelle une réponse négative peut être gardée en cache (en toute rigueur, la plus petite des deux valeurs entre ce champ et le TTL du SOA lui-même). C'est l'explication du phénomène signalé en m09-c01 : un nom interrogé avant sa création reste « inexistant » pour les clients pendant cette durée. Une valeur d'une heure est courante ; certains administrateurs la réduisent à 300 secondes sur les zones qui évoluent souvent.</p>
<h3>Lire le SOA d'une zone</h3>
<p>On consulte le SOA avec <code>nslookup -type=SOA</code>, <code>Resolve-DnsName -Type SOA</code> ou <code>dig SOA</code>. Voici un exemple représentatif pour la zone interne, dont la mise en page reprend celle d'une exécution réelle de <code>nslookup</code> sous Windows 11 en français :</p>
<pre class="terminal">C:&#92;&gt; nslookup -type=SOA ad.durand-transports.example
Serveur :   srv-dc01.ad.durand-transports.example
Address:  10.10.10.10

ad.durand-transports.example
        primary name server = srv-dc01.ad.durand-transports.example
        responsible mail addr = hostmaster.ad.durand-transports.example
        serial  = 412
        refresh = 900 (15 mins)
        retry   = 600 (10 mins)
        expire  = 86400 (1 day)
        default TTL = 3600 (1 hour)</pre>
<p>Trois observations. L'absence de la mention « Réponse ne faisant pas autorité » indique que SRV-DC01 fait autorité pour la zone. Le numéro de série, 412, ne suit pas la convention par date : c'est un simple compteur, incrémenté automatiquement par Windows. Enfin, les valeurs de refresh (15 minutes), retry (10 minutes) et expire (1 jour) sont celles que Windows Server propose par défaut ; elles importent peu parce que, pour une zone intégrée à Active Directory, la réplication passe par l'annuaire et non par des transferts de zone (m09-c03). Notez aussi que <code>nslookup</code> affiche « default TTL » pour le champ minimum, une étiquette trompeuse héritée de l'ancien sens du champ.</p>

<h2>4. Les types d'enregistrements</h2>
<h3>Vue d'ensemble</h3>
<table>
  <thead><tr><th>Type</th><th>Rôle</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td>A</td><td>Nom vers adresse IPv4</td><td><code>srv-fic01  IN A 10.10.10.20</code></td></tr>
    <tr><td>AAAA</td><td>Nom vers adresse IPv6</td><td><code>www  IN AAAA 2001:db8:10::20</code></td></tr>
    <tr><td>CNAME</td><td>Alias vers un autre nom (nom canonique)</td><td><code>tournees  IN CNAME srv-lnx01</code></td></tr>
    <tr><td>MX</td><td>Serveur de messagerie du domaine, avec une préférence</td><td><code>@  IN MX 10 mail</code></td></tr>
    <tr><td>NS</td><td>Serveur faisant autorité pour la zone ou pour une délégation</td><td><code>@  IN NS ns1.durand-transports.example.</code></td></tr>
    <tr><td>SOA</td><td>Paramètres de la zone</td><td>Un seul par zone, au sommet</td></tr>
    <tr><td>PTR</td><td>Adresse vers nom (zone inverse)</td><td><code>20  IN PTR srv-fic01.ad.durand-transports.example.</code></td></tr>
    <tr><td>TXT</td><td>Texte libre : SPF, DKIM, DMARC, preuves de propriété</td><td><code>@  IN TXT "v=spf1 mx -all"</code></td></tr>
    <tr><td>SRV</td><td>Localisation d'un service : priorité, poids, port, hôte</td><td><code>_ldap._tcp  IN SRV 0 100 389 srv-dc01</code></td></tr>
    <tr><td>CAA</td><td>Autorités de certification autorisées à émettre des certificats pour le domaine</td><td><code>@  IN CAA 0 issue "letsencrypt.org"</code></td></tr>
  </tbody>
</table>
<h3>A et AAAA</h3>
<p>Ce sont les enregistrements de base. Un même nom peut porter plusieurs enregistrements A : le serveur les renvoie tous, souvent dans un ordre qui tourne d'une réponse à l'autre (<em>round robin</em>), ce qui répartit grossièrement la charge sans tenir compte de l'état des serveurs. Un nom peut aussi porter à la fois un A et un AAAA ; un client qui dispose d'IPv6 essaie en général l'AAAA en premier (les adresses IPv6 sont vues en m06-c06).</p>
<h3>CNAME : l'alias et ses règles</h3>
<p>Un enregistrement CNAME (<em>Canonical Name</em>) déclare qu'un nom est l'alias d'un autre. Quand un client demande <code>tournees.ad.durand-transports.example</code>, le serveur répond « c'est un alias de <code>srv-lnx01.ad.durand-transports.example</code> », puis donne l'adresse de ce dernier. L'intérêt est la maintenance : le jour où l'application de suivi des tournées migre vers un autre serveur, on modifie l'alias, et l'on n'a qu'une adresse à tenir à jour par serveur.</p>
<p>Trois règles strictes découlent de la norme :</p>
<ul>
  <li><strong>Un nom qui porte un CNAME ne peut porter aucun autre enregistrement</strong> (ni A, ni MX, ni TXT). Le serveur refuse la zone ou ignore les enregistrements en trop.</li>
  <li>Par conséquent, <strong>le sommet de la zone (<code>@</code>) ne peut pas être un CNAME</strong>, puisqu'il porte obligatoirement le SOA et les NS. C'est pourquoi, dans l'exemple, c'est <code>www</code> qui est l'alias du sommet, et non l'inverse. Certains hébergeurs proposent un pseudo-type (ALIAS, ANAME, « aplatissement de CNAME ») qui contourne cette limite côté serveur ; ce n'est pas un type normalisé.</li>
  <li>Les enregistrements MX et NS doivent désigner un nom qui porte directement un A ou un AAAA, <strong>jamais un alias</strong>.</li>
</ul>
<h3>MX : la messagerie</h3>
<p>Pour livrer un courriel à <code>j.martin@durand-transports.example</code>, le serveur de messagerie expéditeur ne cherche pas l'adresse de <code>durand-transports.example</code> : il demande les enregistrements MX (<em>Mail eXchanger</em>) du domaine. Chacun porte une <strong>préférence</strong> : le plus petit nombre est essayé en premier, les autres servent de secours. Une exécution réelle sur un grand fournisseur de messagerie montre ce principe :</p>
<pre class="terminal">PS C:&#92;&gt; Resolve-DnsName gmail.com -Type MX

Name      Type TTL  Section NameExchange                    Preference
----      ---- ---  ------- ------------                    ----------
gmail.com MX   3314 Answer  alt3.gmail-smtp-in.l.google.com 30
gmail.com MX   3314 Answer  gmail-smtp-in.l.google.com      5
gmail.com MX   3314 Answer  alt1.gmail-smtp-in.l.google.com 10
gmail.com MX   3314 Answer  alt2.gmail-smtp-in.l.google.com 20
gmail.com MX   3314 Answer  alt4.gmail-smtp-in.l.google.com 40</pre>
<p>L'ordre d'affichage n'a aucune importance : seule la préférence compte. Ici, <code>gmail-smtp-in.l.google.com</code> (préférence 5) est le serveur principal. Deux enregistrements de même préférence se partagent la charge.</p>
<h3>TXT : SPF, DKIM, DMARC et preuves de propriété</h3>
<p>L'enregistrement TXT contient du texte libre, que des conventions ont transformé en outil de sécurité de la messagerie :</p>
<ul>
  <li><strong>SPF</strong> (<em>Sender Policy Framework</em>), au sommet du domaine : la liste des serveurs autorisés à envoyer du courrier au nom du domaine. <code>"v=spf1 mx -all"</code> signifie « seuls les serveurs désignés par nos MX ; tout le reste doit être rejeté ».</li>
  <li><strong>DKIM</strong> (<em>DomainKeys Identified Mail</em>), sous un nom de la forme <code>selecteur._domainkey</code> : la clé publique qui permet de vérifier la signature apposée sur chaque courriel sortant.</li>
  <li><strong>DMARC</strong>, sous le nom <code>_dmarc</code> : la politique à appliquer quand SPF et DKIM échouent (<code>none</code>, <code>quarantine</code>, <code>reject</code>) et l'adresse qui reçoit les rapports.</li>
  <li>Les <strong>preuves de propriété</strong> : un fournisseur de services en ligne demande d'ajouter un TXT contenant une valeur aléatoire pour prouver que vous contrôlez le domaine.</li>
</ul>
<p>Depuis 2024, les grands fournisseurs de messagerie exigent SPF, DKIM et DMARC des expéditeurs en volume ; sans eux, les courriels d'une PME finissent de plus en plus souvent en courrier indésirable. Le fonctionnement cryptographique de DKIM relève du chapitre m13-c04.</p>
<h3>SRV : localiser un service</h3>
<p>Un enregistrement SRV indique quel serveur rend un service donné, sur quel port, avec une priorité et un poids. Son nom suit la forme <code>_service._protocole.domaine</code>. C'est grâce à lui qu'un poste Windows trouve les contrôleurs de domaine : il interroge par exemple <code>_ldap._tcp.dc._msdcs.ad.durand-transports.example</code> et obtient la liste des serveurs LDAP du domaine.</p>
<pre class="terminal">_ldap._tcp.dc._msdcs.ad.durand-transports.example. 600 IN SRV 0 100 389 srv-dc01.ad.durand-transports.example.
_ldap._tcp.dc._msdcs.ad.durand-transports.example. 600 IN SRV 0 100 389 srv-dc02.ad.durand-transports.example.</pre>
<p>Lecture des données : priorité 0 (la plus basse est préférée), poids 100 (répartition entre serveurs de même priorité), port 389 (LDAP), puis l'hôte. Ces enregistrements sont créés automatiquement par les contrôleurs de domaine ; leur rôle dans Active Directory est étudié en m10-c03. Retenez dès maintenant que <strong>sans eux, aucun poste ne trouve le domaine</strong>, ce qui explique la règle de m09-c01 : les postes membres n'interrogent que les contrôleurs de domaine.</p>
<h3>CAA : encadrer l'émission des certificats</h3>
<p>L'enregistrement CAA (<em>Certification Authority Authorization</em>) liste les autorités de certification autorisées à délivrer des certificats pour le domaine. Avant d'émettre un certificat, une autorité publique doit le consulter et refuser si elle n'y figure pas. C'est une protection simple contre l'émission frauduleuse d'un certificat pour <code>durand-transports.example</code> par une autorité que l'entreprise n'utilise pas (voir m13-c04 pour les certificats).</p>

<div class="callout cas"><strong>Cas réel</strong><p>Une entreprise de négoce change d'hébergeur de messagerie. Le prestataire saisit lui-même le nouvel enregistrement MX dans le fichier de zone : <code>@ IN MX 10 mx1.hebergeur-mail.example</code>. Le lendemain, les clients signalent des courriels retournés avec l'erreur « host not found ». La commande <code>dig MX negoce.example +short</code> affiche <code>10 mx1.hebergeur-mail.example.negoce.example.</code> : faute de point final, le nom a été complété par l'origine de la zone. L'ajout du point final et l'incrémentation du numéro de série rétablissent la messagerie, mais les serveurs expéditeurs ont gardé la mauvaise réponse en cache pendant le TTL d'une heure. Depuis, toute modification de zone est suivie d'une interrogation de contrôle avec <code>dig</code> ou <code>Resolve-DnsName</code>.</p></div>

<h2>5. La résolution inverse</h2>
<h3>Le domaine in-addr.arpa</h3>
<p>Retrouver le nom à partir d'une adresse sert aux journaux (afficher des noms plutôt que des adresses), à certains contrôles anti-spam (un serveur de messagerie dont l'adresse n'a pas de nom inverse cohérent est suspect), aux outils de diagnostic (<code>tracert</code>, <code>nslookup 10.10.10.20</code>) et à quelques applications. Le DNS ne sait chercher que des noms : on transforme donc l'adresse en nom, dans le domaine spécial <code>in-addr.arpa</code>, en écrivant les octets <strong>à l'envers</strong>.</p>
<pre class="schema">
  Adresse           10 . 10 . 10 . 20
                     |    |    |    |
  Octets inversés   20 . 10 . 10 . 10 . in-addr.arpa.
                    ^^   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                    hôte      zone inverse du réseau 10.10.10.0/24
                              « 10.10.10.in-addr.arpa »

  Pourquoi à l'envers ? Le DNS lit les noms de droite (général) à gauche (précis),
  alors qu'une adresse IP se lit de gauche (réseau) à droite (hôte).
  L'inversion remet le réseau du côté de la racine, ce qui permet de déléguer par réseau.
</pre>
<p>Pour le VLAN SERVEURS (<code>10.10.10.0/24</code>), on crée la zone <code>10.10.10.in-addr.arpa</code>, qui contient des enregistrements PTR dont le nom est le dernier octet :</p>
<pre><code class="lang-text">$TTL 3600
@    IN  SOA  srv-dc01.ad.durand-transports.example. hostmaster.ad.durand-transports.example. (
               2026112201 7200 900 1209600 3600 )
     IN  NS   srv-dc01.ad.durand-transports.example.
     IN  NS   srv-dc02.ad.durand-transports.example.
10   IN  PTR  srv-dc01.ad.durand-transports.example.
11   IN  PTR  srv-dc02.ad.durand-transports.example.
20   IN  PTR  srv-fic01.ad.durand-transports.example.
30   IN  PTR  srv-lnx01.ad.durand-transports.example.</code></pre>
<p>Ici, le point final est indispensable dans les données des PTR : sans lui, <code>srv-fic01.ad.durand-transports.example</code> serait complété en <code>srv-fic01.ad.durand-transports.example.10.10.10.in-addr.arpa.</code>, l'erreur du point final dans sa version inverse. Le VLAN UTILISATEURS reçoit de même sa zone <code>20.10.10.in-addr.arpa</code>, alimentée en général automatiquement par les mises à jour dynamiques des postes (section 8).</p>
<h3>Les découpages qui ne tombent pas sur un octet</h3>
<p>La correspondance est naturelle pour un réseau en /24, /16 ou /8. Pour un réseau en /22 comme <code>10.10.20.0/22</code>, on crée quatre zones /24 (ou une zone /16 englobante). Les découpages plus fins qu'un /24 existent (méthode de la RFC 2317) mais relèvent de cas particuliers, essentiellement chez les fournisseurs d'accès qui délèguent la gestion des noms inverses de quelques adresses publiques à leurs clients.</p>
<h3>Et en IPv6 ?</h3>
<p>Le principe est le même dans le domaine <code>ip6.arpa</code>, mais quartet par quartet (chaque chiffre hexadécimal), à l'envers : l'adresse <code>2001:db8::20</code> devient un nom de 32 étiquettes. On ne l'écrit jamais à la main : les outils le génèrent (<code>dig -x 2001:db8::20</code>).</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour les adresses publiques, c'est le <strong>propriétaire du bloc d'adresses</strong>, donc en général le fournisseur d'accès ou l'hébergeur, qui gère la zone inverse, et non le propriétaire du domaine. Si un serveur de messagerie sortant a besoin d'un PTR cohérent pour 203.0.113.10, la demande se fait dans l'espace client du fournisseur d'accès, pas dans la zone <code>durand-transports.example</code>.</p></div>

<h2>6. Zones primaires, secondaires et transferts</h2>
<h3>Pourquoi au moins deux serveurs</h3>
<p>Une zone ne doit jamais dépendre d'un seul serveur : s'il tombe, tous les noms de la zone disparaissent pour le monde entier dès l'expiration des caches. Les bureaux d'enregistrement exigent d'ailleurs au moins deux serveurs de noms pour un domaine, idéalement sur des réseaux différents. On distingue alors :</p>
<ul>
  <li>la <strong>zone primaire</strong> (<em>primary</em>, autrefois « maître ») : la copie de référence, la seule modifiable ;</li>
  <li>les <strong>zones secondaires</strong> (<em>secondary</em>, autrefois « esclaves ») : des copies en lecture seule, obtenues du primaire par <strong>transfert de zone</strong>. Elles répondent avec autorité, exactement comme le primaire.</li>
</ul>
<figure class="schema">
  <svg viewBox="0 0 680 300" role="img" aria-label="Transfert de zone entre un serveur primaire et un serveur secondaire : NOTIFY, interrogation du SOA, puis IXFR ou AXFR en TCP 53">
    <rect class="s-accent" x="30" y="40" width="200" height="200" rx="10"/>
    <text class="s-title" x="130" y="70" text-anchor="middle">Primaire</text>
    <text class="s-small" x="130" y="92" text-anchor="middle">ns1 (zone modifiable)</text>
    <rect class="s-box" x="55" y="120" width="150" height="40" rx="6"/>
    <text class="s-text" x="130" y="145" text-anchor="middle">série 2026112202</text>
    <text class="s-small" x="130" y="200" text-anchor="middle">allow-transfer : ns2 seul</text>
    <rect class="s-ok" x="450" y="40" width="200" height="200" rx="10"/>
    <text class="s-title" x="550" y="70" text-anchor="middle">Secondaire</text>
    <text class="s-small" x="550" y="92" text-anchor="middle">ns2 (copie en lecture seule)</text>
    <rect class="s-box" x="475" y="120" width="150" height="40" rx="6"/>
    <text class="s-text" x="550" y="145" text-anchor="middle">série 2026112201</text>
    <path class="s-line-accent" d="M230 80 H450"/>
    <text class="s-small" x="340" y="72" text-anchor="middle">1. NOTIFY : « la zone a changé »</text>
    <path class="s-line" d="M450 130 H230"/>
    <text class="s-small" x="340" y="122" text-anchor="middle">2. requête SOA : quel numéro de série ?</text>
    <path class="s-line" d="M450 190 H230"/>
    <text class="s-small" x="340" y="182" text-anchor="middle">3. 2026112202 &gt; 2026112201 : IXFR (ou AXFR)</text>
    <path class="s-line-accent" d="M230 225 H450"/>
    <text class="s-small" x="340" y="250" text-anchor="middle">4. transfert des modifications en TCP 53</text>
  </svg>
  <figcaption>Le secondaire ne transfère la zone que si le numéro de série du primaire est supérieur au sien. NOTIFY accélère la mise à jour ; le refresh du SOA sert de filet de sécurité.</figcaption>
</figure>
<h3>Le déroulement d'un transfert</h3>
<ol>
  <li>Quand la zone est modifiée, le primaire envoie un message <strong>NOTIFY</strong> (RFC 1996) à ses secondaires.</li>
  <li>Le secondaire, ainsi prévenu ou parce que son délai de <strong>refresh</strong> est écoulé, demande le SOA du primaire et compare les numéros de série.</li>
  <li>Si le numéro du primaire est supérieur, il demande un transfert : <strong>IXFR</strong> (<em>Incremental Zone Transfer</em>, seulement les différences) si les deux serveurs le permettent, sinon <strong>AXFR</strong> (<em>full zone transfer</em>, la zone complète).</li>
  <li>Le transfert passe en <strong>TCP sur le port 53</strong>, comme annoncé en m09-c01.</li>
  <li>Si le primaire ne répond pas, le secondaire réessaie après le délai <strong>retry</strong>. S'il reste injoignable au-delà du délai <strong>expire</strong>, le secondaire cesse de répondre pour la zone : mieux vaut aucune réponse qu'une réponse périmée sans limite.</li>
</ol>
<h3>Restreindre les transferts</h3>
<p>Un transfert de zone livre la liste complète des noms et adresses de la zone. Pour une zone interne, c'est une carte détaillée du réseau offerte à un attaquant ; pour une zone publique, c'est la liste de tous les services exposés, y compris ceux qu'on préférerait discrets. Les transferts doivent donc être <strong>réservés aux seuls secondaires</strong>, et cette restriction n'existe que si elle est configurée explicitement :</p>
<ul>
  <li>avec BIND, par la directive <code>allow-transfer { 198.51.100.3; };</code> dans la déclaration de la zone (ou dans les options globales) ;</li>
  <li>sous Windows Server, dans l'onglet « Transferts de zone » des propriétés de la zone, ou par l'option <code>-SecureSecondaries</code> de <code>Set-DnsServerPrimaryZone</code>.</li>
</ul>
<p>La mise en œuvre est détaillée en m09-c03. Pour vérifier qu'une zone ne se laisse pas transférer à n'importe qui, on tente soi-même le transfert depuis une machine non autorisée :</p>
<pre><code class="lang-bash">dig @ns1.durand-transports.example durand-transports.example AXFR</code></pre>
<p>La réponse attendue est un refus (<code>; Transfer failed.</code>). Si la zone entière s'affiche, la restriction manque.</p>
<h3>Les autres types de zones</h3>
<ul>
  <li><strong>Zone intégrée à Active Directory</strong> : propre à Windows Server, elle est stockée dans l'annuaire et répliquée par la réplication d'Active Directory, sans transfert de zone. Tous les contrôleurs de domaine qui la portent sont alors des primaires modifiables (on parle de modèle multimaître). Elle est présentée en m09-c03 et son lien avec l'annuaire en m10-c03.</li>
  <li><strong>Zone de stub</strong> : une copie partielle qui ne contient que le SOA, les NS et leurs adresses d'une autre zone. Elle permet à un serveur de savoir qui interroger pour cette zone, et se met à jour toute seule si ces serveurs changent.</li>
  <li><strong>Redirection conditionnelle</strong> : ce n'est pas une zone au sens strict, mais une règle « pour tel domaine, interroger tel serveur » ; elle est traitée en m09-c03 avec les redirecteurs.</li>
</ul>

<h2>7. DNS public et DNS interne</h2>
<p>Une entreprise gère presque toujours deux espaces DNS distincts :</p>
<ul>
  <li>le <strong>DNS public</strong>, hébergé chez un prestataire ou le bureau d'enregistrement, qui publie ce que le monde doit voir : site web, messagerie, VPN, enregistrements SPF et DMARC ;</li>
  <li>le <strong>DNS interne</strong>, hébergé par les contrôleurs de domaine, qui contient les serveurs, les postes, les enregistrements SRV d'Active Directory, et qui ne doit jamais être visible d'Internet.</li>
</ul>
<p>Transports Durand applique la pratique recommandée par Microsoft : le domaine Active Directory est un <strong>sous-domaine dédié</strong> du domaine public, <code>ad.durand-transports.example</code>. Les deux zones ne se recouvrent pas : les postes internes résolvent la zone interne grâce aux contrôleurs de domaine, et tout le reste, y compris <code>www.durand-transports.example</code>, par récursion vers Internet.</p>
<p>L'alternative consiste à utiliser exactement le même nom en interne et en externe, avec deux contenus différents : c'est le <strong>DNS à deux vues</strong> (<em>split-brain</em> ou <em>split-horizon</em>). Il impose de recopier dans la zone interne chaque enregistrement public dont les postes ont besoin, sous peine de les rendre inaccessibles depuis l'intérieur. Quant aux noms en <code>.local</code>, encore fréquents dans les domaines créés il y a vingt ans, ils entrent en conflit avec mDNS (m09-c01), qui réserve ce suffixe, et ne permettent pas d'obtenir de certificat public : on ne les choisit plus pour un nouveau domaine.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un cabinet d'architectes a nommé son domaine Active Directory exactement comme son domaine public, <code>cabinet-archi.example</code>. Le jour où le site web est confié à une agence et change d'hébergeur, l'agence met à jour le DNS public ; le site fonctionne partout, sauf dans les locaux du cabinet. Les contrôleurs de domaine, qui font autorité pour <code>cabinet-archi.example</code>, répondent avec l'ancien enregistrement <code>www</code>, saisi à la main dans la zone interne des années plus tôt, et n'interrogent jamais Internet pour ce nom. Le technicien met à jour l'enregistrement interne et inscrit dans la procédure de changement : « toute modification de la zone publique doit être reportée dans la zone interne ». C'est la contrainte permanente du DNS à deux vues, que le choix d'un sous-domaine dédié évite.</p></div>

<h2>8. Faire vivre une zone</h2>
<h3>Les mises à jour dynamiques</h3>
<p>Dans un réseau de plusieurs dizaines de postes dont les adresses viennent du DHCP, personne ne saisit les enregistrements A et PTR des postes à la main. Le protocole de <strong>mise à jour dynamique</strong> (<em>Dynamic DNS</em>, RFC 2136) permet à un client, ou au serveur DHCP à sa place, de créer et de modifier ses propres enregistrements. Sous Windows, une zone intégrée à Active Directory accepte les <strong>mises à jour sécurisées</strong> : seul un ordinateur authentifié du domaine peut enregistrer un nom, et seul son propriétaire peut le modifier ensuite. C'est le réglage à retenir ; autoriser les mises à jour non sécurisées permettrait à n'importe quelle machine du réseau de détourner un nom. La collaboration entre DHCP et DNS est détaillée en m09-c05, le nettoyage des enregistrements obsolètes (<em>scavenging</em>) en m09-c03.</p>
<h3>Préparer une migration : la méthode du TTL</h3>
<p>Le chapitre m09-c01 a montré que la « propagation » n'est que l'expiration des caches. On en déduit une méthode pour changer l'adresse d'un service sans interruption visible :</p>
<ol>
  <li><strong>J-2 (au moins un TTL complet avant)</strong> : abaisser le TTL de l'enregistrement concerné, par exemple de 86 400 à 300 secondes. Les caches qui détenaient l'ancienne valeur avec un TTL d'un jour l'auront tous oubliée avant le jour J.</li>
  <li><strong>Jour J</strong> : modifier l'enregistrement. En cinq minutes au plus, tous les résolveurs ont la nouvelle adresse. En cas de problème, le retour arrière est tout aussi rapide.</li>
  <li><strong>J+1</strong> : une fois la nouvelle adresse validée, remonter le TTL à sa valeur normale pour réduire la charge des serveurs.</li>
</ol>
<p>N'oubliez pas, avec BIND, d'incrémenter le numéro de série à chacune de ces étapes, sans quoi les secondaires ne voient aucune des modifications.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Transports Durand migre son site public vers un nouvel hébergeur un vendredi soir. Le prestataire modifie l'enregistrement A du sommet de la zone à 18 h, mais le TTL était resté à 86 400 secondes. Le lundi matin, une partie des clients arrive encore sur l'ancien serveur, déjà résilié, et le formulaire de demande de devis renvoie une erreur. Rien ne peut accélérer l'expiration des caches des fournisseurs d'accès. Le technicien rallume l'ancien serveur en lecture seule le temps nécessaire et rédige une procédure : TTL abaissé à 300 secondes le mercredi, bascule le vendredi, TTL remonté le lundi. La migration suivante, celle de la messagerie, se déroule sans un seul appel.</p></div>
<h3>Contrôler après chaque modification</h3>
<p>Toute modification de zone se termine par une vérification sur <strong>chacun</strong> des serveurs faisant autorité, en les interrogeant directement pour contourner les caches :</p>
<pre><code class="lang-bash">dig @ns1.durand-transports.example durand-transports.example SOA +short
dig @ns2.durand-transports.example durand-transports.example SOA +short
dig @ns2.durand-transports.example mail.durand-transports.example A +short</code></pre>
<pre><code class="lang-powershell">Resolve-DnsName ad.durand-transports.example -Type SOA -Server 10.10.10.11 -DnsOnly
Resolve-DnsName tournees.ad.durand-transports.example -Server 10.10.10.10 -DnsOnly</code></pre>
<p>Si les deux serveurs n'affichent pas le même numéro de série quelques minutes après la modification, le transfert n'a pas eu lieu : numéro de série non incrémenté, NOTIFY non reçu, transfert refusé par une restriction mal écrite ou port TCP 53 filtré entre les deux serveurs.</p>

<h2>Conclusion</h2>
<p>Une zone est la partie de l'arbre DNS dont un serveur a la charge, décrite par un fichier d'enregistrements qui commence par le SOA et les NS. Le point final distingue les noms absolus des noms relatifs, le numéro de série commande les transferts vers les secondaires, et chaque type d'enregistrement répond à un besoin précis : A et AAAA pour les adresses, CNAME pour les alias, MX pour la messagerie, PTR pour la résolution inverse, TXT pour SPF, DKIM et DMARC, SRV pour localiser les services. Le chapitre suivant (m09-c03) passe à la pratique : installer et configurer un serveur DNS sous Windows Server 2025 et avec BIND 9 sur Debian 13.</p>
`,
  resume: [
    "Un domaine est une branche de l'arbre DNS ; une zone est la partie dont un serveur a la charge, jusqu'aux points de délégation.",
    "Une délégation se fait par des enregistrements NS dans la zone parente, complétés par des enregistrements de colle quand le serveur porte un nom de la zone fille.",
    "Dans un fichier de zone, un nom sans point final est relatif et reçoit l'origine ; un FQDN doit toujours se terminer par un point.",
    "Le SOA contient le serveur primaire, l'adresse du responsable, le numéro de série, refresh, retry, expire et le TTL négatif.",
    "Le numéro de série doit augmenter à chaque modification (convention AAAAMMJJnn), sinon les secondaires ne transfèrent rien.",
    "Un nom qui porte un CNAME ne porte rien d'autre ; le sommet de zone ne peut donc pas être un CNAME ; MX et NS ne désignent jamais un alias.",
    "MX : la préférence la plus basse est essayée en premier ; TXT porte SPF, DKIM, DMARC et les preuves de propriété ; SRV localise les services, dont les contrôleurs de domaine.",
    "La résolution inverse utilise in-addr.arpa avec les octets inversés ; les PTR des adresses publiques sont gérés par le propriétaire du bloc d'adresses.",
    "Les transferts de zone (NOTIFY, puis IXFR ou AXFR en TCP 53) doivent être restreints aux seuls secondaires.",
    "Un sous-domaine dédié (ad.durand-transports.example) sépare proprement le DNS interne du DNS public et évite les contraintes du DNS à deux vues.",
    "Avant une migration, on abaisse le TTL au moins un TTL complet à l'avance, puis on vérifie chaque serveur faisant autorité en l'interrogeant directement."
  ],
  glossaire: [
    { terme: "Zone", definition: "Partie de l'espace de noms DNS dont un serveur a la charge administrative, de son sommet jusqu'aux sous-domaines délégués." },
    { terme: "Délégation", definition: "Transfert de la gestion d'un sous-domaine à d'autres serveurs, déclaré par des enregistrements NS dans la zone parente." },
    { terme: "Enregistrement de colle", definition: "Enregistrement A ou AAAA placé dans la zone parente pour donner l'adresse d'un serveur de noms dont le nom appartient à la zone déléguée (glue record)." },
    { terme: "Fichier de zone", definition: "Fichier texte au format de la RFC 1035 qui décrit les enregistrements d'une zone." },
    { terme: "Enregistrement de ressource", definition: "Ligne d'une zone DNS : nom, TTL, classe, type et données (Resource Record)." },
    { terme: "SOA", definition: "Start Of Authority : enregistrement unique en tête de zone qui contient le serveur primaire, le responsable, le numéro de série et les temporisations." },
    { terme: "Numéro de série", definition: "Version d'une zone, qui doit augmenter à chaque modification pour déclencher les transferts vers les secondaires." },
    { terme: "TTL négatif", definition: "Durée de mise en cache d'une réponse négative (NXDOMAIN), fixée par le dernier champ du SOA." },
    { terme: "CNAME", definition: "Enregistrement d'alias qui renvoie vers un nom canonique ; le nom qui le porte ne peut porter aucun autre enregistrement." },
    { terme: "MX", definition: "Enregistrement qui désigne les serveurs de messagerie d'un domaine, avec une préférence (la plus basse est prioritaire)." },
    { terme: "PTR", definition: "Enregistrement de résolution inverse qui associe un nom à une adresse, dans in-addr.arpa ou ip6.arpa." },
    { terme: "SRV", definition: "Enregistrement de localisation d'un service : priorité, poids, port et hôte ; utilisé notamment par Active Directory." },
    { terme: "SPF, DKIM, DMARC", definition: "Mécanismes publiés en enregistrements TXT pour authentifier l'expéditeur d'un courriel et fixer la politique en cas d'échec." },
    { terme: "Zone secondaire", definition: "Copie en lecture seule d'une zone, obtenue du primaire par transfert de zone et qui répond avec autorité." },
    { terme: "AXFR et IXFR", definition: "Transferts de zone complet (AXFR) et incrémental (IXFR), réalisés en TCP sur le port 53." },
    { terme: "NOTIFY", definition: "Message par lequel un serveur primaire signale à ses secondaires qu'une zone a été modifiée." },
    { terme: "DNS à deux vues", definition: "Organisation où un même nom de domaine a un contenu différent selon que la question vient de l'intérieur ou d'Internet (split-brain)." },
    { terme: "Mise à jour dynamique", definition: "Mécanisme par lequel un client ou un serveur DHCP crée ou modifie lui-même ses enregistrements DNS (RFC 2136)." }
  ],
  videos: [
    { type: "recherche", titre: "enregistrements DNS A CNAME MX TXT explication français", detail: "Présentation illustrée des principaux types d'enregistrements et de leur usage." },
    { type: "recherche", titre: "enregistrement SOA numéro de série transfert de zone DNS", detail: "Comprendre le rôle du SOA et la synchronisation entre serveur primaire et secondaire." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels français : rechercher leurs articles et vidéos sur les zones DNS Windows Server et sur SPF, DKIM et DMARC." },
    { type: "recherche", titre: "SPF DKIM DMARC expliqué simplement", detail: "Les trois enregistrements TXT qui protègent la messagerie d'un domaine." },
    { type: "recherche", titre: "zone de recherche inversée DNS PTR in-addr.arpa", detail: "Construction d'une zone inverse et lien avec les enregistrements A." }
  ]
});
