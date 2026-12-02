COURSE.registerExos({
  id: "m13-c04",
  exercices: [
    {
      titre: "Quel mécanisme pour quel besoin ?",
      niveau: 1,
      enonce: `
<p>Pour chaque situation, indiquez le mécanisme cryptographique en jeu (chiffrement symétrique, chiffrement asymétrique, échange Diffie-Hellman, hachage, signature, HMAC) et le critère de sécurité qu'il garantit.</p>
<ol>
  <li>BitLocker chiffre le disque du portable de Lucas Petit en XTS-AES.</li>
  <li>Vous comparez l'empreinte SHA-256 d'une image ISO à la liste publiée par l'éditeur.</li>
  <li>Le serveur de messagerie de <code>durand-transports.example</code> ajoute un en-tête DKIM à chaque courriel.</li>
  <li>Lors d'une connexion TLS 1.3, le navigateur et le serveur calculent un secret commun sans jamais le transmettre.</li>
  <li>Le serveur web prouve, par le message CertificateVerify, qu'il détient la clé privée de son certificat.</li>
  <li>Les données d'une page web circulent ensuite dans la connexion en AES-GCM.</li>
  <li>Debian stocke dans <code>/etc/shadow</code> une valeur calculée avec yescrypt et un sel, et non le mot de passe.</li>
</ol>
<p>Pour finir : combien de clés symétriques faudrait-il pour que les 10 salariés de l'agence de Grenoble puissent tous échanger deux à deux en secret ? Quel mécanisme évite ce problème ?</p>`,
      correction: `
<ol>
  <li><strong>Chiffrement symétrique</strong> (AES en mode XTS) : <strong>confidentialité</strong> des données au repos.</li>
  <li><strong>Hachage</strong> : <strong>intégrité</strong> du fichier. L'origine n'est prouvée que si la liste d'empreintes est elle-même signée (fichier <code>SHA256SUMS.sign</code>).</li>
  <li><strong>Signature</strong> : le serveur signe avec sa clé privée, le destinataire vérifie avec la clé publique publiée dans le DNS. <strong>Authenticité</strong> de l'origine et <strong>intégrité</strong> du message.</li>
  <li><strong>Échange Diffie-Hellman éphémère</strong> (ECDHE, par exemple X25519) : il établit la clé de session ; comme les clés sont jetées en fin de session, il apporte la <strong>confidentialité persistante</strong>.</li>
  <li><strong>Signature</strong> avec la clé privée du serveur (asymétrique) : <strong>authenticité</strong> du serveur ; un attaquant peut copier le certificat, qui est public, mais pas produire cette signature.</li>
  <li><strong>Chiffrement symétrique</strong> en mode AEAD : <strong>confidentialité</strong> et <strong>intégrité</strong> des données échangées.</li>
  <li><strong>Hachage</strong> lent et salé : en cas de vol du fichier, on ne retrouve pas directement les mots de passe (m13-c05).</li>
</ol>
<p>Pour 10 personnes : 10 × 9 / 2 = <strong>45 clés</strong> (et 1 225 pour les 50 salariés). Le chiffrement <strong>asymétrique</strong> et l'échange Diffie-Hellman résolvent la distribution des clés : chaque protocole réel est hybride, l'asymétrique établissant une clé de session symétrique.</p>`
    },
    {
      titre: "Vérifier une empreinte",
      niveau: 1,
      enonce: `
<p>Un fichier de commande est transmis à l'agence. Avant et après le transfert, on calcule (sortie réelle) :</p>
<pre class="terminal">$ sha256sum commande.txt
56055e4cbecdaf27445d8e4ce9834ed91245d9178285ea2c5f8441bbf8201ab4  commande.txt</pre>
<pre class="terminal">$ sha256sum commande.txt
f07ee274aae1d11b8a69a4683b07bbfa8896275afa422a4af3b10973b70242a7  commande.txt</pre>
<ol>
  <li>Que concluez-vous ? Le fichier reçu a-t-il pu subir une modification minime, par exemple un seul chiffre ?</li>
  <li>Écrivez la commande Windows qui calcule la même empreinte sur le poste de l'agence, avec PowerShell puis avec certutil.</li>
  <li>Un technicien télécharge une image ISO et compare son empreinte à celle affichée sur la même page de téléchargement : elles sont identiques. Qu'a-t-il prouvé, et que n'a-t-il pas prouvé ? Que faut-il faire de plus ?</li>
  <li>Un prestataire vous transmet l'empreinte MD5 d'un fichier. Est-ce acceptable ?</li>
</ol>`,
      correction: `
<ol>
  <li>Les empreintes sont différentes : le fichier reçu <strong>n'est pas identique</strong> à celui envoyé. Oui, la moindre modification change complètement l'empreinte : ici, les deux fichiers ne diffèrent que d'un chiffre (« 12 palettes » devenu « 13 palettes »), et les empreintes n'ont aucun rapport. Le hachage ne dit pas <em>ce qui</em> a changé, seulement <em>qu'il</em> y a eu un changement.</li>
  <li>
<pre><code class="lang-powershell">Get-FileHash -Path .&#92;commande.txt
certutil -hashfile commande.txt SHA256</code></pre>
  SHA256 est l'algorithme par défaut de <code>Get-FileHash</code> ; les deux commandes affichent la même valeur hexadécimale (certutil en minuscules, Get-FileHash en majuscules).</li>
  <li>Il a prouvé que le fichier n'a pas été <strong>corrompu accidentellement</strong> pendant le téléchargement. Il n'a pas prouvé son <strong>origine</strong> : quelqu'un qui a remplacé le fichier sur le site a pu remplacer l'empreinte affichée à côté. Il faut vérifier la <strong>signature</strong> du fichier d'empreintes (pour Debian, <code>SHA256SUMS.sign</code> avec la clé de l'éditeur), puis <code>sha256sum -c SHA256SUMS --ignore-missing</code>.</li>
  <li>Pour détecter une simple corruption, MD5 suffit encore. Pour une garantie de sécurité, non : MD5 (comme SHA-1) est cassé pour les collisions ; on demande une empreinte SHA-256, de préférence signée.</li>
</ol>`
    },
    {
      titre: "Diagnostiquer les erreurs de certificat de l'application des tournées",
      niveau: 2,
      enonce: `
<p>L'application des tournées (SRV-LNX01, 10.10.10.30) a reçu un certificat émis par l'autorité de laboratoire. Son contenu (sortie réelle, OpenSSL 3.2) :</p>
<pre class="terminal">$ openssl x509 -in tournees.crt -noout -subject -issuer -dates -ext subjectAltName
subject=O=Transports Durand, CN=tournees.ad.durand-transports.example
issuer=O=Transports Durand, CN=Durand AC Labo
notBefore=Nov 23 11:22:08 2026 GMT
notAfter=Nov 23 11:22:08 2027 GMT
X509v3 Subject Alternative Name:
    DNS:tournees.ad.durand-transports.example</pre>
<p>Quatre utilisateurs appellent le support. Pour chacun, donnez la cause et la correction. Les vérifications openssl correspondantes (sorties réelles) sont fournies pour vous aider.</p>
<ol>
  <li>Sandrine Bernard, à l'agence, ouvre <code>https://10.10.10.30</code> : « le nom ne correspond pas ».
<pre class="terminal">$ openssl verify -CAfile ac-labo.crt -verify_ip 10.10.10.30 tournees.crt
O=Transports Durand, CN=tournees.ad.durand-transports.example
error 64 at 0 depth lookup: IP address mismatch
error tournees.crt: verification failed</pre></li>
  <li>Julien Martin, sur un poste fraîchement installé hors domaine, obtient « autorité inconnue ».
<pre class="terminal">$ openssl verify tournees.crt
O=Transports Durand, CN=tournees.ad.durand-transports.example
error 20 at 0 depth lookup: unable to get local issuer certificate
error tournees.crt: verification failed</pre></li>
  <li>Le 1<sup>er</sup> janvier 2028, plus personne n'accède à l'application.
<pre class="terminal">$ openssl verify -CAfile ac-labo.crt -attime 1830297600 tournees.crt
O=Transports Durand, CN=tournees.ad.durand-transports.example
error 10 at 0 depth lookup: certificate has expired
error tournees.crt: verification failed</pre>
  (1830297600 est la date du 1<sup>er</sup> janvier 2028 à 0 h UTC, en secondes depuis 1970.)</li>
  <li>Le poste PC-SIE-012 affiche « certificat expiré » le 15 décembre 2026, alors que tous les autres postes fonctionnent.</li>
</ol>
<p>Enfin, un collègue propose d'apprendre aux utilisateurs à cliquer sur « Continuer vers le site » en attendant. Que lui répondez-vous ?</p>`,
      correction: `
<ol>
  <li>Le navigateur vérifie le champ <strong>SAN</strong>, qui ne contient que <code>DNS:tournees.ad.durand-transports.example</code> : l'adresse IP n'y figure pas (erreur 64). Correction : utiliser le nom prévu, et le publier aux utilisateurs (raccourci, favori). On n'ajoute pas l'adresse IP au certificat pour « arranger » un usage à corriger.</li>
  <li>La chaîne ne remonte à aucune racine du magasin du poste (erreur 20) : la racine interne n'est pas déployée sur ce poste, faute d'appartenir au domaine. Correction : joindre le poste au domaine (la racine d'une autorité d'entreprise AD CS est publiée par l'annuaire, ou déployée par GPO), ou importer la racine dans le magasin « Autorités de certification racines de confiance » de l'ordinateur (<code>certlm.msc</code>). Sous Debian : copier le fichier dans <code>/usr/local/share/ca-certificates/</code> avec l'extension <code>.crt</code>, puis <code>sudo update-ca-certificates</code>.</li>
  <li>Le certificat a expiré le 23 novembre 2027 (date <em>Not After</em>, erreur 10). Correction : émettre un nouveau certificat, puis <strong>automatiser</strong> son renouvellement (inscription automatique AD CS, ou ACME si l'autorité interne le propose) et superviser la date d'expiration avec une alerte trente jours avant.</li>
  <li>Le certificat est valide jusqu'en novembre 2027 : si un seul poste le juge expiré, c'est son <strong>horloge</strong> qui est fausse (date très en avance). On vérifie l'heure et la synchronisation NTP du poste avant toute autre piste.</li>
</ol>
<p>Réponse au collègue : <strong>non</strong>. L'avertissement de certificat est précisément ce qui signale une interception ; un utilisateur habitué à le contourner le fera aussi le jour où un attaquant s'interposera, par exemple sur le Wi-Fi d'un hôtel. On corrige la cause.</p>`
    },
    {
      titre: "Certificats publics : défis ACME et durées de vie",
      niveau: 2,
      enonce: `
<p>Transports Durand publie trois services : le portail <code>www.durand-transports.example</code> sur SRV-WEB01 (DMZ, seul le port 443 est publié), la passerelle VPN <code>vpn.durand-transports.example</code> sur FW-SIE-01, et bientôt plusieurs sous-domaines pour des clients.</p>
<ol>
  <li>Pour le portail, le défi HTTP-01 de Let's Encrypt échoue. Pourquoi ? Proposez deux solutions.</li>
  <li>Quel défi faut-il pour un certificat <code>*.durand-transports.example</code> ? Quelle précaution impose-t-il ?</li>
  <li>Donnez les commandes certbot qui installent le client, obtiennent le certificat du portail et testent le renouvellement.</li>
  <li>L'entreprise gère six certificats publics. Calculez le nombre minimal de renouvellements par an pour des durées de vie de 398, 200, 100 et 47 jours. Qu'en concluez-vous ?</li>
  <li>Le certificat du portail a été renouvelé, mais les smartphones refusent la connexion alors que les navigateurs de bureau l'acceptent. Quelle erreur de configuration nginx soupçonnez-vous et comment la confirmez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>Le défi HTTP-01 se joue sur le <strong>port 80</strong> : l'autorité demande un fichier sous <code>/.well-known/acme-challenge/</code>. Or la matrice des flux ne publie que le port 443 vers SRV-WEB01. Solutions : ajouter la redirection et la règle de filtrage du port 80 vers SRV-WEB01 (qui servira aussi à rediriger HTTP vers HTTPS), ou utiliser le défi DNS-01.</li>
  <li>Le défi <strong>DNS-01</strong> est le seul qui permet un certificat générique : le client crée un enregistrement TXT <code>_acme-challenge</code> par l'interface de programmation de l'hébergeur DNS. Précaution : le serveur détient alors un droit d'écriture sur la zone publique ; on le restreint au strict nécessaire et on protège ce secret.</li>
  <li>
<pre><code class="lang-bash">sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d www.durand-transports.example
systemctl list-timers certbot.timer
sudo certbot renew --dry-run</code></pre></li>
  <li>Calcul (365 jours divisés par la durée de vie, arrondi au supérieur) :
<table>
  <thead><tr><th>Durée de vie</th><th>Renouvellements par certificat et par an</th><th>Pour six certificats</th></tr></thead>
  <tbody>
    <tr><td>398 jours</td><td>1</td><td>6</td></tr>
    <tr><td>200 jours (depuis mars 2026)</td><td>2</td><td>12</td></tr>
    <tr><td>100 jours (mars 2027)</td><td>4</td><td>24</td></tr>
    <tr><td>47 jours (mars 2029)</td><td>8</td><td>48</td></tr>
  </tbody>
</table>
  En pratique on renouvelle avant l'échéance, donc un peu plus souvent encore. Quarante-huit interventions manuelles par an, autant d'occasions d'oublier : le <strong>renouvellement automatique par ACME</strong> et la <strong>supervision</strong> des dates d'expiration deviennent obligatoires. Ce calendrier peut encore évoluer : on vérifie celui en vigueur.</li>
  <li>Nginx pointe sans doute vers le certificat seul (<code>cert.pem</code>) au lieu de <code>fullchain.pem</code> : l'<strong>intermédiaire n'est pas envoyé</strong>. Les navigateurs de bureau le retrouvent parfois par eux-mêmes, pas les téléphones, les scripts ni les équipements. Confirmation : <code>openssl s_client -connect www.durand-transports.example:443 -servername www.durand-transports.example -showcerts &lt; /dev/null</code> ne montre qu'un certificat. Correction : <code>ssl_certificate</code> vers <code>fullchain.pem</code>, puis rechargement de nginx.</li>
</ol>`
    },
    {
      titre: "Le tunnel IPsec de secours ne monte pas",
      niveau: 3,
      enonce: `
<p>La liaison de secours de l'agence passe par un accès 4G (adresse publique 198.51.100.20) et doit transporter un tunnel IPsec vers FW-SIE-01 (203.0.113.10). Le tunnel ne fonctionne pas. Voici les paramètres relevés de part et d'autre :</p>
<table>
  <thead><tr><th>Paramètre</th><th>FW-SIE-01</th><th>RT-GRE-01</th></tr></thead>
  <tbody>
    <tr><td>Version d'IKE</td><td>IKEv2</td><td>IKEv2</td></tr>
    <tr><td>Authentification</td><td>Clé prépartagée « Durand2026 »</td><td>Clé prépartagée « Durand2026 »</td></tr>
    <tr><td>Chiffrement</td><td>AES-256-GCM</td><td>AES-256-GCM</td></tr>
    <tr><td>Groupe Diffie-Hellman</td><td>19</td><td>14</td></tr>
    <tr><td>Réseaux protégés</td><td>10.10.0.0/16 ↔ 10.20.0.0/16</td><td>10.20.20.0/24 ↔ 10.10.0.0/16</td></tr>
    <tr><td>Durée de vie de la clé (phase IKE)</td><td>28 800 s</td><td>86 400 s</td></tr>
    <tr><td>Flux autorisés vers la passerelle</td><td>UDP 500, ESP</td><td>UDP 500, UDP 4500, ESP</td></tr>
  </tbody>
</table>
<ol>
  <li>Relevez chaque anomalie, en distinguant celles qui empêchent la négociation, celles qui provoqueront des incidents plus tard, et celle qui est une faiblesse de sécurité.</li>
  <li>Pourquoi le flux UDP 4500 est-il indispensable ici, alors que le tunnel n'utilise « que » ESP pour les données ?</li>
  <li>Pour chaque anomalie bloquante, quel type de message attendez-vous dans les journaux de la passerelle ?</li>
  <li>Représentez un paquet de PC-GRE-003 (10.20.20.103) vers SRV-FIC01 en SMB, avant et après encapsulation.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Groupe Diffie-Hellman différent</strong> (19, courbe elliptique, d'un côté ; 14 de l'autre) : aucune proposition commune, la négociation échoue. On aligne les deux sur 19 ou 20, comme le recommande le tableau du cours.</li>
      <li><strong>Réseaux protégés non symétriques</strong> : le siège propose 10.20.0.0/16, l'agence 10.20.20.0/24. Ils doivent être exactement en miroir : 10.10.0.0/16 ↔ 10.20.0.0/16 des deux côtés.</li>
      <li><strong>UDP 4500 non autorisé sur FW-SIE-01</strong> : avec la NAT de l'opérateur 4G, ESP est encapsulé dans UDP 4500 (NAT-T) ; sans ce flux, les données ne passent pas, voire la négociation n'aboutit pas.</li>
      <li><strong>Durées de vie différentes</strong> : le tunnel peut monter une fois les autres points corrigés, mais, selon les équipements, les renégociations peuvent se dérouler de façon désordonnée (en IKEv2, les durées ne sont pas négociées). On les rend identiques.</li>
      <li><strong>Clé prépartagée faible</strong> : « Durand2026 » est courte et devinable ; une clé prépartagée faible se casse hors ligne. On la remplace par une clé longue et aléatoire, transmise par un canal sûr, ou mieux par des certificats émis par l'autorité interne.</li>
    </ul>
  </li>
  <li>L'accès 4G est presque toujours derrière une traduction d'adresses chez l'opérateur. ESP (protocole IP 50) n'a pas de ports et ne traverse pas la NAT : les passerelles détectent la NAT pendant la négociation IKE et encapsulent alors ESP dans <strong>UDP 4500</strong> (NAT-T). Il faut donc autoriser UDP 500, UDP 4500 et ESP entre les deux adresses publiques.</li>
  <li>Groupe DH : « aucune proposition acceptable » (<em>no proposal chosen</em>) ; réseaux protégés : refus des sélecteurs de trafic (<em>traffic selectors unacceptable</em>) ; UDP 4500 bloqué : la négociation s'interrompt sur expiration de délai, sans réponse de l'autre côté. Les intitulés exacts varient selon les constructeurs ; l'important est de repérer l'étape qui échoue.</li>
  <li>
<pre class="schema">
Avant : [ IP 10.20.20.103 → 10.10.10.20 | TCP 445 | données SMB ]
Après : [ IP 198.51.100.20 → 203.0.113.10 | UDP 4500 | ESP | ##### paquet d'origine chiffré ##### ]
</pre>
  En mode tunnel, le paquet d'origine entier, adresses internes comprises, est chiffré dans un nouveau paquet aux adresses publiques des passerelles (sans NAT sur le chemin, l'en-tête UDP 4500 n'existerait pas).</li>
</ol>`
    },
    {
      titre: "Concevoir et sécuriser l'accès des télétravailleurs",
      niveau: 3,
      enonce: `
<p>La passerelle VPN des télétravailleurs est portée par FW-SIE-01 sur 203.0.113.11 (<code>vpn.durand-transports.example</code>). Les clients reçoivent une adresse dans 10.10.60.0/24. Un collègue a préparé une maquette WireGuard ; le portable de Lucas Petit a l'adresse 10.10.60.12.</p>
<ol>
  <li>Comparez IPsec IKEv2, un VPN TLS et WireGuard pour vingt commerciaux qui se connectent depuis des hôtels et des clients. Quelle limite de WireGuard pose problème au regard des exigences de sécurité de l'entreprise ?</li>
  <li>Dans la configuration du pair « portable de l.petit » sur la passerelle, le collègue a écrit <code>AllowedIPs = 10.10.60.0/24</code>. Pourquoi est-ce une erreur ? Que doit-on écrire ?</li>
  <li>Côté client, comparez <code>AllowedIPs = 10.10.0.0/16, 10.20.0.0/16</code> et <code>AllowedIPs = 0.0.0.0/0</code>. Quel critère décide entre les deux ? Lucas Petit peut-il changer ce réglage ?</li>
  <li>Écrivez les lignes de la matrice des flux pour la zone VPN des utilisateurs et pour un profil VPN des administrateurs.</li>
  <li>Le CERT-FR publie une alerte : une faille de la passerelle VPN permettait de lire à distance les identifiants des utilisateurs connectés, et elle est exploitée depuis plusieurs semaines. Le correctif est disponible. Listez vos actions.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>IPsec IKEv2</strong> : client intégré aux systèmes, certificat machine possible ; mais UDP 500 et 4500 sont parfois bloqués dans les hôtels.</li>
      <li><strong>VPN TLS</strong> : passe presque partout (TCP 443), certificats clients et MFA par RADIUS ; logiciel client à déployer, et les passerelles des constructeurs sont régulièrement visées par des failles critiques.</li>
      <li><strong>WireGuard</strong> : très performant et simple, mais authentification par clé seulement, <strong>sans notion d'utilisateur ni MFA intégrée</strong>, et des clés statiques à gérer. Or l'entreprise exige une authentification forte (mot de passe de l'annuaire et second facteur) : WireGuard seul ne la satisfait pas.</li>
    </ul>
  Pour des commerciaux nomades, un VPN TLS ou IKEv2 avec MFA, complété d'un certificat machine, répond le mieux aux exigences ; le choix final dépend aussi du produit du pare-feu.</li>
  <li><code>AllowedIPs</code> filtre aussi les adresses source <strong>acceptées</strong> de ce pair : avec /24, le portable pourrait émettre avec l'adresse de n'importe quel autre client VPN et usurper son identité dans les journaux et les règles de filtrage. On écrit <code>AllowedIPs = 10.10.60.12/32</code>.</li>
  <li>Le premier est un <strong>tunnel partagé</strong> : seul le trafic vers les réseaux de l'entreprise passe dans le tunnel ; la navigation sort directement. Le second est un <strong>tunnel complet</strong> : toute la navigation passe par le siège et bénéficie de son filtrage d'URL, au prix de la bande passante du siège. Le critère est la politique de sécurité de l'entreprise (contrôle de la navigation des postes nomades) face à la capacité de la liaison. Lucas Petit, utilisateur standard sans droits d'administration sur son portable, ne peut pas modifier la configuration poussée au client.</li>
  <li>
<table>
  <thead><tr><th>Source</th><th>Destination</th><th>Service</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td>10.10.60.0/24 (VPN utilisateurs)</td><td>SRV-DC01, SRV-DC02</td><td>Ports AD</td><td>Autoriser</td></tr>
    <tr><td>10.10.60.0/24</td><td>SRV-FIC01</td><td>TCP 445</td><td>Autoriser</td></tr>
    <tr><td>10.10.60.0/24</td><td>SRV-LNX01</td><td>TCP 443</td><td>Autoriser</td></tr>
    <tr><td>10.10.60.0/24</td><td>Toute autre destination interne, ports d'administration compris</td><td>Tous</td><td>Refuser, journaliser</td></tr>
    <tr><td>Profil VPN administrateurs (plage distincte)</td><td>Zones internes et DMZ</td><td>TCP 22, 3389, 443, 5985-5986</td><td>Autoriser, journaliser</td></tr>
  </tbody>
</table>
  La zone VPN utilisateurs reçoit les mêmes droits que le VLAN 20, et pas davantage.</li>
  <li>Actions : appliquer le correctif <strong>sans délai</strong> (procédure d'urgence) ; <strong>renouveler tous les secrets exposés</strong> (mots de passe des utilisateurs qui se sont connectés pendant la période, comptes et clés de la passerelle elle-même) : corriger ne suffit pas, comme le montre le cas réel du cours ; vérifier que la <strong>MFA</strong> est active, puisqu'elle rend les mots de passe volés inutilisables ; examiner les journaux de connexion VPN (comptes, adresses d'origine, horaires inhabituels) depuis le début de l'exploitation, et ouvrir un incident si une connexion suspecte apparaît (m13-c06).</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Quel est le terme correct pour la transformation d'un texte en clair avec une clé ?", choix: ["Crypter le message avec la clé", "Décrypter le message", "Hacher le message avec un sel", "Chiffrer le message"], bonne: 3, explication: "On dit chiffrer et déchiffrer ; crypter est un anglicisme à éviter, décrypter désigne le fait de retrouver le clair sans posséder la clé, et le hachage n'utilise pas de clé et n'est pas réversible." },
      { q: "Pourquoi les protocoles comme TLS ou WireGuard sont-ils hybrides ?", choix: ["L'asymétrique établit la clé, le symétrique, plus rapide, chiffre les données", "Parce que la loi impose d'utiliser deux algorithmes différents dans chaque protocole", "Parce que le chiffrement symétrique ne peut pas protéger les données qui circulent sur Internet", "Pour pouvoir revenir à SSL si TLS échoue pendant la négociation"], bonne: 0, explication: "L'asymétrique résout l'échange des clés et l'authentification mais il est des centaines de fois plus lent ; une clé de session symétrique chiffre ensuite les données." },
      { q: "Qu'apporte la confidentialité persistante (forward secrecy) ?", choix: ["Le certificat du serveur ne peut jamais expirer tant que la connexion reste ouverte", "Les données restent chiffrées sur le disque du serveur après leur réception", "Le vol futur de la clé privée ne permet pas de déchiffrer les sessions passées", "Le mot de passe de l'utilisateur n'est jamais transmis au serveur"], bonne: 2, explication: "Avec ECDHE, les clés de session dérivent de clés éphémères jetées en fin de session : une session enregistrée ne peut pas être déchiffrée plus tard avec la clé privée du serveur. TLS 1.3 l'impose." },
      { q: "Une empreinte SHA-256 affichée sur la page de téléchargement correspond au fichier téléchargé. Que prouve cette vérification ?", choix: ["Que le fichier a bien été publié par l'éditeur légitime", "Que le fichier n'a pas été corrompu pendant le téléchargement", "Que le fichier ne contient aucun logiciel malveillant", "Que la connexion de téléchargement était chiffrée de bout en bout"], bonne: 1, explication: "Qui a remplacé le fichier sur le site a pu remplacer l'empreinte affichée à côté. Seule la signature du fichier d'empreintes prouve l'origine." },
      { q: "Quel champ d'un certificat les navigateurs vérifient-ils pour contrôler le nom du site ?", choix: ["Le champ Émetteur (Issuer)", "Le CN du sujet uniquement", "Le champ des contraintes de base (Basic Constraints)", "Les noms alternatifs (Subject Alternative Name)"], bonne: 3, explication: "Les navigateurs ne prennent plus en compte le CN seul : le nom saisi doit figurer dans le SAN. L'émetteur désigne l'autorité, les contraintes de base indiquent s'il s'agit d'une autorité." },
      { q: "openssl verify renvoie « error 20 : unable to get local issuer certificate ». Quelle est la cause la plus probable ?", choix: ["La chaîne ne remonte à aucune racine du magasin de confiance", "Le certificat a expiré la veille", "Le nom du serveur ne figure pas dans le certificat", "La clé privée du serveur est trop courte"], bonne: 0, explication: "L'erreur 20 indique que l'émetteur n'a pas été trouvé : racine interne non déployée, ou intermédiaire non fourni. L'expiration donne l'erreur 10, un nom absent du SAN l'erreur 62." },
      { q: "Le certificat de l'intranet est valide jusqu'en 2027, mais un seul poste affiche « certificat expiré ». Que vérifiez-vous d'abord ?", choix: ["La liste de révocation publiée par l'autorité interne", "L'heure et la synchronisation NTP du poste", "La version de TLS négociée par le navigateur du poste", "Le contenu du champ SAN du certificat"], bonne: 1, explication: "La validité se compare à l'horloge locale. Si un seul poste est touché, son heure est fausse ; un problème de certificat ou de révocation toucherait tous les postes." },
      { q: "Dans nginx, pourquoi faut-il désigner fullchain.pem plutôt que le seul certificat ?", choix: ["Parce que fullchain.pem contient aussi la clé privée du serveur", "Parce que le seul certificat n'est pas accepté par TLS 1.3", "Pour envoyer l'intermédiaire avec le certificat", "Pour activer HSTS automatiquement"], bonne: 2, explication: "fullchain.pem contient le certificat suivi de l'intermédiaire. Sans lui, téléphones, scripts et équipements ne peuvent pas construire la chaîne. La clé privée est dans un fichier séparé (privkey.pem)." },
      { q: "Pour un certificat générique *.durand-transports.example, quel défi ACME faut-il utiliser ?", choix: ["HTTP-01, en ouvrant le port 80 du serveur", "DNS-01", "Aucun : Let's Encrypt n'émet pas de certificats génériques", "TLS-ALPN sur le port 443 de chaque sous-domaine"], bonne: 1, explication: "Le défi DNS-01, par un enregistrement TXT _acme-challenge, est le seul qui permet un certificat générique ; il donne au serveur un droit d'écriture sur la zone, à restreindre au strict nécessaire." },
      { q: "Pourquoi le renouvellement manuel des certificats publics devient-il intenable ?", choix: ["Parce que leur durée de vie maximale diminue fortement", "Parce que Let's Encrypt va devenir payant pour les entreprises en 2027", "Parce que les navigateurs refusent désormais tous les certificats émis à la main", "Parce que TLS 1.2 sera interdit en 2026 par le CA/Browser Forum"], bonne: 0, explication: "Le calendrier adopté en 2025 réduit la durée maximale à 200 jours (2026), 100 jours (2027) puis 47 jours (2029), soit environ huit renouvellements par an et par certificat : ACME et la supervision deviennent indispensables." },
      { q: "Un tunnel IPsec site à site ne monte pas : un côté propose le groupe Diffie-Hellman 19, l'autre le groupe 14. Que se passe-t-il ?", choix: ["Le tunnel monte avec le groupe le plus fort des deux, choisi automatiquement", "Le tunnel monte, mais sans chiffrement des données", "Le tunnel monte puis se coupe toutes les heures", "La négociation échoue faute de proposition commune"], bonne: 3, explication: "Les paramètres doivent être identiques des deux côtés : sans proposition commune, IKE échoue. Des durées de vie différentes, elles, n'empêchent pas la négociation ; on les aligne pour éviter des renégociations désordonnées avec certains équipements." },
      { q: "Pourquoi faut-il ouvrir UDP 4500 pour un tunnel IPsec passant par un accès 4G ?", choix: ["Parce que IKEv2 utilise uniquement ce port pour s'authentifier", "Parce que le protocole AH l'exige", "Parce qu'ESP est encapsulé dans UDP 4500 pour traverser la NAT", "Pour permettre la supervision du tunnel"], bonne: 2, explication: "ESP n'a pas de ports et ne traverse pas la traduction d'adresses ; quand une NAT est détectée, il est encapsulé dans UDP 4500 (NAT-T). IKE utilise UDP 500 ; AH n'est plus utilisé." },
      { q: "Quelle limite de WireGuard compte le plus pour un VPN d'accès distant d'entreprise ?", choix: ["Il ne fonctionne qu'en TCP 443", "Il utilise des algorithmes de chiffrement obsolètes comme 3DES", "Il n'existe aucun client pour Windows", "Il n'a ni notion d'utilisateur ni MFA intégrée"], bonne: 3, explication: "WireGuard authentifie des clés statiques, sans utilisateur ni second facteur. Il est par ailleurs très moderne (X25519, ChaCha20), fonctionne en UDP et dispose de clients sur tous les systèmes." }
    ]
  },
  tp: {
    titre: "Autorité de laboratoire, HTTPS sur SRV-LNX01 et tunnel WireGuard",
    duree: "3 h",
    objectif: "Monter une autorité de certification de laboratoire avec openssl, publier l'application des tournées en HTTPS avec une chaîne vérifiable, déployer la racine sur un poste Windows et un poste Linux, diagnostiquer les erreurs de certificat, puis établir un tunnel WireGuard entre deux VM.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13, nginx), réseau interne LAB, adresse 10.10.10.30",
      "Une VM Windows 11 d'évaluation (PC-SIE-012) sur LAB, dont le fichier hosts associe tournees.ad.durand-transports.example à 10.10.10.30",
      "Deux VM Debian 13 supplémentaires pour WireGuard : VPN-LABO (passerelle) et CLIENT-VPN, sur le réseau NAT de l'hyperviseur",
      "openssl (présent sur Debian ; fourni avec Git pour Windows sur la machine hôte)"
    ],
    etapes: [
      { titre: "Créer l'autorité de laboratoire", html: `
<p>Sur SRV-LNX01, dans un dossier de travail <code>~/pki</code> (dans la pratique, la racine serait sur une machine hors ligne) :</p>
<pre><code class="lang-bash">mkdir -p ~/pki &amp;&amp; cd ~/pki
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -noenc -keyout ac-labo.key -out ac-labo.crt -days 1825 -subj "/O=Transports Durand/CN=Durand AC Labo"
chmod 600 ac-labo.key
openssl x509 -in ac-labo.crt -noout -subject -issuer -ext basicConstraints</code></pre>
<p>Vérifiez que sujet et émetteur sont identiques (certificat auto-signé) et que l'extension indique <code>CA:TRUE</code>.</p>` },
      { titre: "Émettre le certificat de l'application", html: `
<pre><code class="lang-bash">openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -noenc -keyout tournees.key -out tournees.csr -subj "/O=Transports Durand/CN=tournees.ad.durand-transports.example" -addext "subjectAltName=DNS:tournees.ad.durand-transports.example"
openssl x509 -req -in tournees.csr -CA ac-labo.crt -CAkey ac-labo.key -CAcreateserial -days 365 -copy_extensions copy -out tournees.crt
openssl x509 -in tournees.crt -noout -subject -issuer -dates -ext subjectAltName
openssl verify -CAfile ac-labo.crt tournees.crt
openssl verify tournees.crt</code></pre>
<p>Expliquez pourquoi la première vérification réussit et la seconde échoue avec l'erreur 20. Relevez la date <em>Not After</em>.</p>` },
      { titre: "Configurer nginx en HTTPS", html: `
<pre><code class="lang-bash">sudo install -m 644 ~/pki/tournees.crt /etc/ssl/certs/tournees.crt
sudo install -m 600 ~/pki/tournees.key /etc/ssl/private/tournees.key</code></pre>
<p>Dans le fichier du site de nginx, ajoutez un bloc <code>server</code> qui écoute en <code>443 ssl</code> pour <code>tournees.ad.durand-transports.example</code>, avec <code>ssl_certificate</code>, <code>ssl_certificate_key</code> et <code>ssl_protocols TLSv1.2 TLSv1.3;</code>, et un bloc sur le port 80 qui redirige vers HTTPS, sur le modèle du cours. Puis :</p>
<pre><code class="lang-bash">sudo nginx -t
sudo systemctl reload nginx
openssl s_client -connect 10.10.10.30:443 -servername tournees.ad.durand-transports.example -CAfile ~/pki/ac-labo.crt -brief &lt; /dev/null</code></pre>
<p>Relevez la version de TLS, la suite négociée et la ligne de vérification. Si nftables est actif (TP de m13-c03), vérifiez que le port 443 est autorisé.</p>` },
      { titre: "Observer les erreurs sur le poste Windows", html: `
<p>Copiez <code>tournees.crt</code> et <code>ac-labo.crt</code> sur PC-SIE-012. Ouvrez dans le navigateur <code>https://tournees.ad.durand-transports.example</code>, puis <code>https://10.10.10.30</code>, et notez les deux messages d'erreur, sans jamais cliquer sur « Continuer ». Dans une invite de commandes :</p>
<pre><code class="lang-cmd">certutil -dump tournees.crt
certutil -verify tournees.crt</code></pre>
<p>Repérez dans la sortie de <code>certutil -verify</code> le maillon en échec.</p>` },
      { titre: "Déployer la racine et vérifier", html: `
<p>Sur PC-SIE-012, ouvrez <code>certlm.msc</code> et importez <code>ac-labo.crt</code> dans « Autorités de certification racines de confiance » de l'ordinateur (en production, on le ferait par GPO). Vérifiez en PowerShell :</p>
<pre><code class="lang-powershell">Get-ChildItem -Path Cert:&#92;LocalMachine&#92;Root | Where-Object Subject -like "*Durand AC Labo*" | Select-Object Subject, NotAfter, Thumbprint</code></pre>
<p>Rouvrez <code>https://tournees.ad.durand-transports.example</code> : le cadenas doit apparaître sans avertissement. L'accès par <code>https://10.10.10.30</code> doit toujours échouer : expliquez pourquoi. Sur SRV-LNX01, faites de même côté Linux :</p>
<pre><code class="lang-bash">sudo cp ~/pki/ac-labo.crt /usr/local/share/ca-certificates/durand-ac-labo.crt
sudo update-ca-certificates
openssl verify ~/pki/tournees.crt</code></pre>` },
      { titre: "Simuler une expiration et une horloge fausse", html: `
<pre><code class="lang-bash">openssl verify -attime 1830297600 ~/pki/tournees.crt</code></pre>
<p>L'option <code>-attime</code> vérifie le certificat comme si l'on était le 1<sup>er</sup> janvier 2028 : relevez l'erreur obtenue. Sur PC-SIE-012, désactivez temporairement la synchronisation de l'heure et avancez la date de deux ans, rechargez la page de l'application, notez le message, puis rétablissez l'heure et la synchronisation. Concluez sur le premier réflexe à avoir face à une erreur de date isolée.</p>` },
      { titre: "Monter un tunnel WireGuard", html: `
<p>Sur VPN-LABO et sur CLIENT-VPN :</p>
<pre><code class="lang-bash">sudo apt install wireguard
umask 077
wg genkey | tee prive.key | wg pubkey &gt; public.pub</code></pre>
<p>Rédigez <code>/etc/wireguard/wg0.conf</code> sur le modèle du cours : VPN-LABO en <code>10.10.60.1/24</code>, port d'écoute 51820, un pair CLIENT-VPN avec <code>AllowedIPs = 10.10.60.12/32</code> ; CLIENT-VPN en <code>10.10.60.12/32</code>, un pair VPN-LABO avec l'adresse de VPN-LABO sur le réseau NAT comme <code>Endpoint</code> et <code>AllowedIPs = 10.10.60.0/24</code>. Échangez uniquement les clés <strong>publiques</strong>. Puis, des deux côtés :</p>
<pre><code class="lang-bash">sudo systemctl enable --now wg-quick@wg0
sudo wg show
ping -c 3 10.10.60.1</code></pre>` },
      { titre: "Vérifier le filtrage par AllowedIPs", html: `
<p>Sur CLIENT-VPN, ajoutez une seconde adresse à l'interface (<code>sudo ip address add 10.10.60.13/32 dev wg0</code>) et tentez <code>ping -c 3 -I 10.10.60.13 10.10.60.1</code>. Le ping n'obtient aucune réponse : VPN-LABO rejette les paquets de source 10.10.60.13, car ce pair n'est autorisé qu'en 10.10.60.12. Relancez ensuite <code>ping -c 3 10.10.60.1</code> sans l'option <code>-I</code> pour vérifier que le tunnel fonctionne toujours. Retirez l'adresse ajoutée. Expliquez en quoi ce comportement empêche un client d'en usurper un autre.</p>` }
    ],
    verification: [
      "ac-labo.crt est auto-signé avec CA:TRUE ; tournees.crt porte le SAN DNS:tournees.ad.durand-transports.example",
      "openssl s_client affiche TLSv1.3 (ou 1.2) et une vérification OK avec la racine de laboratoire",
      "Avant import de la racine, le navigateur signale une autorité inconnue ; après import, le cadenas apparaît sans avertissement par le nom, et l'accès par adresse IP échoue toujours",
      "openssl verify réussit sur SRV-LNX01 après update-ca-certificates, et -attime 1830297600 renvoie l'erreur certificate has expired",
      "wg show liste le pair avec une négociation récente et le ping de 10.10.60.1 répond",
      "Le ping émis depuis 10.10.60.13 n'obtient aucune réponse et l'explication par AllowedIPs est rédigée"
    ],
    pourAllerPlusLoin: `
<p>Créez une autorité intermédiaire signée par la racine de laboratoire, faites-lui signer le certificat de l'application et configurez nginx avec un fichier contenant le certificat suivi de l'intermédiaire, comme un <code>fullchain.pem</code>. Vérifiez avec <code>openssl s_client -showcerts</code> que deux certificats sont envoyés, puis retirez l'intermédiaire du fichier et observez l'erreur obtenue par <code>openssl s_client</code> et par <code>curl</code>. Rédigez enfin un court inventaire des certificats du laboratoire (emplacement, émetteur, date d'expiration, responsable), sur le modèle du cas réel du cours.</p>`
  }
});
