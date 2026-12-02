COURSE.registerChapter({
  id: "m13-c04",
  objectifs: [
    "Distinguer chiffrement symétrique, chiffrement asymétrique, hachage et signature, et associer chacun à son usage",
    "Lire un certificat X.509 et vérifier une chaîne de confiance avec openssl, certutil et PowerShell",
    "Expliquer le déroulement d'une négociation TLS 1.3 et diagnostiquer les erreurs de certificat courantes",
    "Choisir entre une autorité de certification publique (Let's Encrypt et ACME) et une autorité interne (AD CS) selon l'usage",
    "Décrire le fonctionnement d'un VPN IPsec site à site et ses paramètres de négociation",
    "Comparer les solutions de VPN d'accès distant (IPsec IKEv2, OpenVPN, WireGuard) et concevoir un accès télétravail sécurisé"
  ],
  prerequis: [
    "Chapitre m05-c05 : TCP, UDP et ports",
    "Chapitre m09-c01 : DNS, principes et résolution",
    "Chapitre m13-c01 : critères de sécurité (confidentialité, intégrité, authenticité)",
    "Chapitre m13-c03 : pare-feu, DMZ et matrice des flux de Transports Durand"
  ],
  cours: `
<h2>Introduction : protéger les données qui circulent</h2>
<p>Le pare-feu (voir m13-c03) décide <strong>qui</strong> peut parler à qui. Il ne protège pas le <strong>contenu</strong> des échanges : une fois un flux autorisé, tout équipement placé sur le chemin (point d'accès Wi-Fi d'un hôtel, routeur d'opérateur, poste compromis qui écoute le réseau) peut lire ou modifier ce qui passe en clair. La cryptographie apporte cette protection. Elle est partout dans le quotidien du technicien : le cadenas du navigateur, la connexion SSH à un serveur, le disque chiffré par BitLocker, le VPN du télétravailleur, la signature d'une mise à jour Windows, l'authentification Wi-Fi par certificat.</p>
<p>Vous n'avez pas besoin d'être mathématicien, mais vous devez savoir ce que chaque mécanisme garantit et ce qu'il ne garantit pas. Les incidents viennent rarement d'un algorithme cassé : ils viennent d'un certificat expiré, d'une clé privée laissée dans un partage ou d'une passerelle VPN non mise à jour. Ce chapitre présente les briques (symétrique, asymétrique, hachage, signature), puis leur assemblage dans les certificats, TLS et les VPN, avec <code>openssl</code>, <code>certutil</code> et PowerShell.</p>

<h2>1. Le vocabulaire de la cryptographie</h2>
<p>Le <strong>chiffrement</strong> transforme un message lisible, le <strong>texte en clair</strong>, en un <strong>texte chiffré</strong> incompréhensible sans la <strong>clé</strong>. L'opération inverse est le <strong>déchiffrement</strong>. En français, on dit « chiffrer » et « déchiffrer » ; « crypter » est un anglicisme à éviter, et « décrypter » désigne le fait de retrouver le clair <em>sans</em> posséder la clé, c'est-à-dire casser le chiffrement.</p>
<p>Selon le principe de Kerckhoffs (1883), la sécurité doit reposer sur le secret de la clé, jamais sur celui de l'algorithme : AES, RSA ou SHA-256 sont publics et étudiés depuis des années. Un produit qui vante un « algorithme maison secret » est à fuir.</p>
<p>La cryptographie répond aux critères vus en m13-c01 : le chiffrement assure la confidentialité, le hachage l'intégrité, la signature et le certificat l'authenticité et la non-répudiation.</p>

<h2>2. Le chiffrement symétrique</h2>
<h3>Une seule clé partagée</h3>
<p>En chiffrement <strong>symétrique</strong>, la même clé secrète sert à chiffrer et à déchiffrer. Très rapides, ces algorithmes chiffrent réellement les données, d'un disque de 2 To à un flux vidéo : <strong>AES</strong> (clés de 128 ou 256 bits, référence recommandée par l'ANSSI) et <strong>ChaCha20</strong> (performant sans accélération matérielle, utilisé par TLS et WireGuard). DES, 3DES et RC4 sont à proscrire : leur présence sur un équipement ancien est un constat d'audit.</p>
<p>Les modes modernes, dits <strong>AEAD</strong> (<em>Authenticated Encryption with Associated Data</em>), comme AES-GCM et ChaCha20-Poly1305, chiffrent et détectent toute modification du texte chiffré. Le chiffrement de disque utilise le mode XTS (XTS-AES 128 bits par défaut pour BitLocker, AES-XTS pour LUKS) ; son déploiement est traité en m13-c02.</p>
<h3>Le problème de la distribution des clés</h3>
<p>Le symétrique a une faiblesse structurelle : comment transmettre la clé sans qu'elle soit interceptée ? Pour que les 50 salariés de Transports Durand échangent deux à deux en secret, il faudrait 50 × 49 / 2 = 1 225 clés, et avec un site web contacté pour la première fois, aucun secret commun n'existe. Le chiffrement asymétrique résout ce problème.</p>

<h2>3. Le chiffrement asymétrique</h2>
<h3>Une paire de clés</h3>
<p>En chiffrement <strong>asymétrique</strong>, chacun possède une <strong>paire de clés</strong> : une <strong>clé publique</strong> diffusée à tous et une <strong>clé privée</strong> qui ne quitte jamais son propriétaire. Ce que chiffre la clé publique, seule la clé privée correspondante le déchiffre, et l'on ne peut pas déduire l'une de l'autre en pratique. Pour envoyer un secret à Sandrine Bernard, on le chiffre avec sa clé publique. Dans l'autre sens, une opération faite avec la clé privée et vérifiable avec la clé publique est une <strong>signature</strong> (section 5), mécanisme qu'utilise l'authentification SSH par clés (voir m03-c06).</p>
<figure class="schema">
  <svg viewBox="0 0 660 300" role="img" aria-label="Comparaison du chiffrement symétrique, avec une seule clé partagée, et du chiffrement asymétrique, avec la clé publique du destinataire pour chiffrer et sa clé privée pour déchiffrer">
    <text class="s-title" x="330" y="22" text-anchor="middle">Symétrique : une clé partagée</text>
    <rect class="s-box" x="20" y="40" width="120" height="44" rx="8"/>
    <text class="s-text" x="80" y="67" text-anchor="middle">Texte en clair</text>
    <rect class="s-accent" x="200" y="40" width="110" height="44" rx="8"/>
    <text class="s-text" x="255" y="60" text-anchor="middle">Chiffrer</text>
    <text class="s-small" x="255" y="76" text-anchor="middle">clé K</text>
    <rect class="s-warm" x="370" y="40" width="110" height="44" rx="8"/>
    <text class="s-text" x="425" y="67" text-anchor="middle">Chiffré</text>
    <rect class="s-accent" x="530" y="40" width="110" height="44" rx="8"/>
    <text class="s-text" x="585" y="60" text-anchor="middle">Déchiffrer</text>
    <text class="s-small" x="585" y="76" text-anchor="middle">même clé K</text>
    <path class="s-line" d="M140 62 H200 M310 62 H370 M480 62 H530"/>
    <polygon class="s-arrow" points="192,57 200,62 192,67"/>
    <polygon class="s-arrow" points="362,57 370,62 362,67"/>
    <polygon class="s-arrow" points="522,57 530,62 522,67"/>
    <text class="s-small" x="330" y="110" text-anchor="middle">Rapide, mais il faut transmettre K à l'avance par un canal sûr</text>
    <path class="s-line" d="M20 130 H640"/>
    <text class="s-title" x="330" y="160" text-anchor="middle">Asymétrique : la paire de clés du destinataire</text>
    <rect class="s-box" x="20" y="180" width="120" height="44" rx="8"/>
    <text class="s-text" x="80" y="207" text-anchor="middle">Texte en clair</text>
    <rect class="s-accent" x="200" y="180" width="110" height="44" rx="8"/>
    <text class="s-text" x="255" y="200" text-anchor="middle">Chiffrer</text>
    <text class="s-small" x="255" y="216" text-anchor="middle">clé PUBLIQUE</text>
    <rect class="s-warm" x="370" y="180" width="110" height="44" rx="8"/>
    <text class="s-text" x="425" y="207" text-anchor="middle">Chiffré</text>
    <rect class="s-ok" x="530" y="180" width="110" height="44" rx="8"/>
    <text class="s-text" x="585" y="200" text-anchor="middle">Déchiffrer</text>
    <text class="s-small" x="585" y="216" text-anchor="middle">clé PRIVÉE</text>
    <path class="s-line" d="M140 202 H200 M310 202 H370 M480 202 H530"/>
    <polygon class="s-arrow" points="192,197 200,202 192,207"/>
    <polygon class="s-arrow" points="362,197 370,202 362,207"/>
    <polygon class="s-arrow" points="522,197 530,202 522,207"/>
    <text class="s-small" x="330" y="255" text-anchor="middle">La clé publique se diffuse librement ; seul le détenteur de la clé privée lit le message</text>
    <text class="s-small" x="330" y="275" text-anchor="middle">Lent : on l'utilise pour échanger une clé symétrique, pas pour chiffrer les données</text>
  </svg>
  <figcaption>Le symétrique chiffre les données, l'asymétrique résout l'échange des clés et permet la signature : les protocoles réels combinent les deux.</figcaption>
</figure>
<h3>Les algorithmes et les tailles de clés</h3>
<ul>
  <li><strong>RSA</strong> (1977) repose sur la difficulté de factoriser de grands nombres. Une clé de 2 048 bits est le minimum acceptable aujourd'hui ; l'ANSSI recommande 3 072 bits pour une protection au-delà de 2030.</li>
  <li><strong>La cryptographie sur courbes elliptiques</strong> (ECC) offre une sécurité équivalente avec des clés bien plus courtes : une clé de 256 bits (courbe P-256 ou Curve25519) équivaut à peu près à une clé RSA de 3 072 bits. Elle est plus rapide et s'impose partout : certificats ECDSA, signatures Ed25519 de SSH, échange de clés X25519 de TLS et de WireGuard.</li>
</ul>
<h3>L'échange de clés Diffie-Hellman</h3>
<p>Plutôt que de chiffrer une clé symétrique avec la clé publique du correspondant, les protocoles modernes utilisent l'<strong>échange Diffie-Hellman</strong>, aujourd'hui dans sa variante sur courbes elliptiques (ECDHE, le « E » final signifiant <em>éphémère</em>). Chaque partie génère une paire de clés temporaire, envoie sa partie publique à l'autre, et toutes deux calculent de leur côté le <strong>même secret partagé</strong>, sans que ce secret ait jamais circulé sur le réseau. Un observateur qui a tout capturé ne peut pas le reconstituer.</p>
<p>Comme ces clés sont jetées à la fin de la session, le vol ultérieur de la clé privée du serveur ne permet pas de déchiffrer les sessions passées enregistrées par un attaquant : c'est la <strong>confidentialité persistante</strong> (<em>forward secrecy</em>). TLS 1.3 l'impose ; TLS 1.2 ne la garantit que si l'on n'autorise que les suites ECDHE.</p>
<p>L'asymétrique étant des centaines de fois plus lent, tous les protocoles réels (TLS, SSH, IPsec, WireGuard) sont <strong>hybrides</strong> : l'asymétrique authentifie et établit une clé de session, le symétrique chiffre les données.</p>
<div class="callout info"><strong>À savoir : la cryptographie post-quantique</strong><p>Un futur ordinateur quantique casserait RSA et les courbes elliptiques. Les navigateurs récents négocient déjà un échange <strong>hybride</strong> X25519 + ML-KEM (standard du NIST de 2024), approche recommandée par l'ANSSI : maintenez à jour navigateurs, bibliothèques TLS et équipements VPN.</p></div>

<h2>4. Le hachage</h2>
<h3>Une empreinte de taille fixe</h3>
<p>Une <strong>fonction de hachage</strong> calcule, à partir d'un contenu de taille quelconque, une <strong>empreinte</strong> (<em>hash</em>, condensat) de taille fixe : 256 bits, soit 64 caractères hexadécimaux, pour SHA-256. Ce n'est pas un chiffrement : il n'y a pas de clé, et l'on ne peut pas revenir de l'empreinte au contenu. Une bonne fonction de hachage a trois propriétés :</p>
<ul>
  <li>le même contenu donne toujours la même empreinte ;</li>
  <li>la moindre modification du contenu change complètement l'empreinte ;</li>
  <li>il est impossible en pratique de trouver deux contenus différents de même empreinte (résistance aux <strong>collisions</strong>).</li>
</ul>
<p>Les algorithmes actuels sont <strong>SHA-256</strong>, SHA-384 et SHA-512 (famille SHA-2) et SHA-3. <strong>MD5</strong> et <strong>SHA-1</strong> sont cassés pour les collisions (une collision SHA-1 a été produite publiquement en 2017) : on ne les utilise plus pour la sécurité, même si vous croiserez encore des empreintes MD5 publiées pour détecter une simple corruption de téléchargement.</p>
<p>Dans l'exemple suivant, exécuté réellement, deux bons de livraison qui ne diffèrent que d'un chiffre donnent des empreintes sans aucun rapport :</p>
<pre class="terminal">$ sha256sum bon.txt bon2.txt
9d12b870da6e79f20b21f1db39398e02364283211d95af699b9ca7248ce92c71  bon.txt
576ffb21bbac670d5061a00e604614315a78bd7b1185e7b12453b45ecbc70d69  bon2.txt</pre>
<h3>Vérifier l'intégrité d'un téléchargement</h3>
<p>Avant d'installer un serveur à partir d'une image ISO, on vérifie que le fichier téléchargé est exactement celui que l'éditeur a publié. Debian publie un fichier <code>SHA256SUMS</code> à côté des images, lui-même signé :</p>
<pre><code class="lang-bash">sha256sum -c SHA256SUMS --ignore-missing      # Linux : compare les fichiers présents à la liste
openssl dgst -sha256 debian-netinst.iso       # alternative avec openssl</code></pre>
<pre><code class="lang-powershell"># Windows : SHA256 est l'algorithme par défaut de Get-FileHash
Get-FileHash -Path debian-netinst.iso
certutil -hashfile debian-netinst.iso SHA256</code></pre>
<pre class="terminal">C:&#92;Temp&gt; certutil -hashfile bon.txt SHA256
Hachage SHA256 de bon.txt :
9d12b870da6e79f20b21f1db39398e02364283211d95af699b9ca7248ce92c71
CertUtil: -hashfile La commande s'est terminée correctement.</pre>
<div class="callout warn"><strong>Piège fréquent</strong><p>Une empreinte affichée <strong>sur le même site</strong> que le fichier ne protège que contre une corruption accidentelle : qui a remplacé le fichier a pu remplacer l'empreinte. Seule la <strong>signature</strong> du fichier d'empreintes (<code>SHA256SUMS.sign</code>) prouve l'origine ; <code>apt</code> fait cette vérification automatiquement à chaque mise à jour.</p></div>
<h3>Autres usages du hachage</h3>
<ul>
  <li><strong>Le stockage des mots de passe</strong> : on stocke une empreinte calculée avec un <strong>sel</strong> aléatoire et une fonction volontairement lente (bcrypt, Argon2, yescrypt sous Debian), jamais le mot de passe (voir m13-c05).</li>
  <li><strong>Le HMAC</strong> combine hachage et clé secrète pour prouver l'intégrité et l'origine d'un message (IPsec, TLS).</li>
  <li><strong>L'identification de fichiers malveillants</strong> par leur empreinte SHA-256, publiée comme indicateur de compromission (voir m13-c06).</li>
</ul>

<h2>5. La signature numérique</h2>
<p>Pour signer, on transforme l'empreinte du document avec sa <strong>clé privée</strong> ; le destinataire recalcule l'empreinte et vérifie la signature avec la <strong>clé publique</strong> du signataire. Une vérification réussie prouve l'intégrité et l'authenticité.</p>
<pre class="schema">
  SIGNATAIRE                                        VÉRIFICATEUR
  document ──► SHA-256 ──► empreinte E              document reçu ──► SHA-256 ──► empreinte E'
                              │                                                       │
                   clé PRIVÉE du signataire          clé PUBLIQUE du signataire       │
                              ▼                                   ▼                   │
                         signature S ───── envoyée avec ────►  vérifier S ──► E ◄─ comparer ─┘
                                           le document          égalité : document intact et
                                                                 signé par le détenteur de la clé
</pre>
<p>La signature est omniprésente, souvent sans que l'on y pense :</p>
<ul>
  <li><strong>la signature de code</strong> : Windows vérifie la signature des pilotes, des mises à jour et des scripts PowerShell selon la stratégie d'exécution ; <code>apt</code> vérifie la signature des dépôts ;</li>
  <li><strong>DKIM</strong> (voir m09-c02) : le serveur de messagerie émetteur signe chaque courriel avec sa clé privée, et le destinataire récupère la clé publique dans un enregistrement TXT du DNS du domaine pour vérifier que le message vient bien de ce domaine et n'a pas été modifié ;</li>
  <li><strong>DNSSEC</strong> (voir m09-c01) : les enregistrements sont signés (RRSIG), la clé publique de la zone est publiée (DNSKEY) et son empreinte déposée dans la zone parente, d'où une chaîne de confiance jusqu'à la racine. DNSSEC authentifie les réponses mais ne chiffre rien ;</li>
  <li><strong>les certificats</strong>, qui sont eux-mêmes des documents signés, comme le montre la section suivante.</li>
</ul>

<h2>6. Les certificats X.509 et la PKI</h2>
<h3>Pourquoi un certificat ?</h3>
<p>Quand votre navigateur reçoit une clé publique censée appartenir à <code>www.durand-transports.example</code>, comment sait-il qu'elle n'appartient pas à un attaquant interposé ? Le <strong>certificat</strong>, au format <strong>X.509</strong>, associe une clé publique à une identité (nom de domaine, personne, machine) et est <strong>signé par une autorité de certification</strong> (AC, <em>Certificate Authority</em>) de confiance. Autorités, règles et outils forment une <strong>infrastructure de gestion de clés</strong> (IGC, <em>PKI</em>).</p>
<h3>Le contenu d'un certificat</h3>
<table>
  <thead><tr><th>Champ</th><th>Contenu</th></tr></thead>
  <tbody>
    <tr><td>Sujet (<em>Subject</em>)</td><td>Identité du titulaire, par exemple <code>CN=www.durand-transports.example</code></td></tr>
    <tr><td>Noms alternatifs (<em>Subject Alternative Name</em>, SAN)</td><td>Liste des noms DNS (ou adresses) couverts. <strong>C'est ce champ que les navigateurs vérifient</strong> ; le CN seul n'est plus pris en compte</td></tr>
    <tr><td>Émetteur (<em>Issuer</em>)</td><td>Autorité qui a signé le certificat</td></tr>
    <tr><td>Validité</td><td>Dates de début (<em>Not Before</em>) et de fin (<em>Not After</em>)</td></tr>
    <tr><td>Clé publique</td><td>Algorithme (RSA, ECDSA) et valeur de la clé publique du titulaire</td></tr>
    <tr><td>Usages (<em>Key Usage</em>, <em>Extended Key Usage</em>)</td><td>Ce que la clé peut faire : authentification de serveur, de client, signature de code</td></tr>
    <tr><td>Contraintes de base (<em>Basic Constraints</em>)</td><td>Indique s'il s'agit d'une autorité (CA:TRUE) capable de signer d'autres certificats</td></tr>
    <tr><td>Signature</td><td>Signature de tout ce qui précède par la clé privée de l'émetteur</td></tr>
  </tbody>
</table>
<p>Un certificat est public ; ce qui est secret, c'est la <strong>clé privée</strong> stockée sur le serveur. Formats courants : <strong>PEM</strong> (texte <code>-----BEGIN CERTIFICATE-----</code>, fichiers <code>.pem</code>, <code>.crt</code>, <code>.key</code>), <strong>DER</strong> (binaire, souvent <code>.cer</code>) et <strong>PKCS#12</strong> (<code>.pfx</code>), qui regroupe certificat et clé privée sous mot de passe pour les imports et exports Windows.</p>
<h3>La chaîne de confiance</h3>
<p>Une <strong>autorité racine</strong>, au certificat auto-signé et à la clé conservée hors ligne, signe des <strong>autorités intermédiaires</strong>, qui signent au quotidien les certificats <strong>finaux</strong> des serveurs. Le système ou le navigateur contient un <strong>magasin de racines de confiance</strong> sélectionnées par Microsoft, Mozilla, Apple ou Google.</p>
<figure class="schema">
  <svg viewBox="0 0 660 320" role="img" aria-label="Chaîne de confiance : l'autorité racine, présente dans le magasin du poste, signe l'autorité intermédiaire, qui signe le certificat du serveur ; le client remonte la chaîne">
    <rect class="s-ok" x="30" y="20" width="250" height="64" rx="10"/>
    <text class="s-title" x="155" y="45" text-anchor="middle">Autorité racine</text>
    <text class="s-small" x="155" y="65" text-anchor="middle">auto-signée, conservée hors ligne</text>
    <path class="s-line" d="M155 84 V120"/>
    <polygon class="s-arrow" points="150,112 155,122 160,112"/>
    <text class="s-small" x="165" y="106">signe</text>
    <rect class="s-accent" x="30" y="122" width="250" height="64" rx="10"/>
    <text class="s-title" x="155" y="147" text-anchor="middle">Autorité intermédiaire</text>
    <text class="s-small" x="155" y="167" text-anchor="middle">émet les certificats au quotidien</text>
    <path class="s-line" d="M155 186 V222"/>
    <polygon class="s-arrow" points="150,214 155,224 160,214"/>
    <text class="s-small" x="165" y="208">signe</text>
    <rect class="s-box" x="30" y="224" width="250" height="64" rx="10"/>
    <text class="s-title" x="155" y="249" text-anchor="middle">Certificat du serveur</text>
    <text class="s-small" x="155" y="269" text-anchor="middle">SAN : www.durand-transports.example</text>
    <rect class="s-warm" x="390" y="20" width="250" height="64" rx="10"/>
    <text class="s-text" x="515" y="45" text-anchor="middle">Magasin de confiance du poste</text>
    <text class="s-small" x="515" y="65" text-anchor="middle">contient déjà la racine</text>
    <path class="s-line" d="M390 52 H280"/>
    <rect class="s-box" x="390" y="150" width="250" height="110" rx="10"/>
    <text class="s-text" x="515" y="174" text-anchor="middle">Le serveur envoie :</text>
    <text class="s-small" x="515" y="196" text-anchor="middle">son certificat + l'intermédiaire</text>
    <text class="s-text" x="515" y="222" text-anchor="middle">Le client vérifie :</text>
    <text class="s-small" x="515" y="242" text-anchor="middle">signatures, dates, nom, révocation</text>
    <path class="s-line" d="M280 256 H390"/>
    <text class="s-small" x="330" y="310" text-anchor="middle">Chaque maillon est vérifié avec la clé publique du maillon supérieur</text>
  </svg>
  <figcaption>Le client fait confiance au certificat du serveur parce qu'il peut remonter, signature après signature, jusqu'à une racine déjà présente dans son magasin.</figcaption>
</figure>
<p>Le client vérifie les signatures jusqu'à une racine de son magasin, les dates de validité, la présence du nom dans le SAN, l'usage et la révocation. Le serveur envoie son certificat <strong>et</strong> les intermédiaires, jamais la racine, que le client possède déjà.</p>
<p>Sous Windows, les magasins se consultent avec <code>certlm.msc</code> (certificats de l'ordinateur, partagés par tous les comptes et les services) et <code>certmgr.msc</code> (certificats de l'utilisateur connecté). Sous Debian, les racines sont fournies par le paquet <code>ca-certificates</code> dans <code>/etc/ssl/certs</code> ; une racine interne s'ajoute en déposant son fichier dans <code>/usr/local/share/ca-certificates/</code> (extension <code>.crt</code> obligatoire) puis en lançant <code>sudo update-ca-certificates</code>.</p>
<h3>La révocation</h3>
<p>Une clé privée compromise impose de <strong>révoquer</strong> le certificat, par une <strong>liste de révocation</strong> (CRL) signée et publiée par l'autorité, ou par le protocole <strong>OCSP</strong>, qui l'interroge certificat par certificat. Sur le web, la révocation fonctionne imparfaitement (Let's Encrypt a d'ailleurs arrêté son service OCSP en 2025 au profit des CRL) : c'est l'une des raisons de la réduction de la durée de vie des certificats publics. Dans une PKI interne, la publication des CRL doit être supervisée : une CRL expirée fait échouer toutes les vérifications qui l'exigent, comme l'authentification Wi-Fi par certificat.</p>
<h3>Niveaux de validation et transparence</h3>
<p>Le cadenas signifie « connexion chiffrée avec le titulaire de ce nom », pas « site honnête » : les sites d'hameçonnage ont souvent un certificat valide, car un certificat DV (<em>Domain Validation</em>) n'atteste que le contrôle du domaine. Tous les certificats publics sont inscrits dans des journaux publics (<em>Certificate Transparency</em>), ce qui permet de repérer une émission frauduleuse pour son domaine ; l'enregistrement <strong>CAA</strong> (voir m09-c02) restreint en amont les autorités autorisées.</p>
<div class="callout warn"><strong>Piège fréquent : l'horloge</strong><p>Toute vérification de certificat compare les dates de validité à l'horloge locale. Un poste dont la pile de carte mère est usée et qui démarre en 2009, ou une VM restaurée avec une heure fausse, refuse tous les certificats (« pas encore valide ») ou en accepte d'expirés. Avant de chercher plus loin sur une erreur de certificat, vérifiez l'heure et la synchronisation NTP (voir m09-c06).</p></div>

<h2>7. TLS : le protocole des connexions chiffrées</h2>
<h3>Rôle et versions</h3>
<p><strong>TLS</strong> (<em>Transport Layer Security</em>) chiffre et authentifie une connexion. HTTPS est HTTP au-dessus de TLS ; on le trouve aussi sous la messagerie, l'annuaire (LDAPS, port 636), le syslog sécurisé (voir m14-c02), certains VPN et le Wi-Fi EAP-TLS (voir m05-c06). SSL est le nom de ses ancêtres.</p>
<table>
  <thead><tr><th>Version</th><th>Statut fin 2026</th></tr></thead>
  <tbody>
    <tr><td>SSL 2.0 et 3.0</td><td>Cassés, à désactiver partout</td></tr>
    <tr><td>TLS 1.0 et 1.1</td><td>Officiellement dépréciés depuis 2021 (RFC 8996), désactivés par défaut dans les navigateurs et dans les versions récentes de Windows</td></tr>
    <tr><td>TLS 1.2 (2008)</td><td>Acceptable, à condition de limiter les suites cryptographiques à celles qui utilisent ECDHE et AES-GCM ou ChaCha20-Poly1305</td></tr>
    <tr><td>TLS 1.3 (2018, RFC 8446)</td><td>Recommandé : négociation plus rapide, uniquement des algorithmes modernes, confidentialité persistante obligatoire</td></tr>
  </tbody>
</table>
<h3>La négociation TLS 1.3</h3>
<p>Avant d'échanger des données, client et serveur conduisent une <strong>négociation</strong> (<em>handshake</em>). En TLS 1.3, elle ne demande qu'un aller-retour :</p>
<pre class="schema">
  CLIENT (navigateur)                                        SERVEUR www.durand-transports.example
     │  ClientHello : versions acceptées, suites (AES-GCM, ChaCha20),   │
     │  nom demandé (SNI), part publique Diffie-Hellman éphémère      │
     │ ───────────────────────────────────────────────────────────────► │
     │                                                                   │
     │  ServerHello : suite choisie, part publique Diffie-Hellman       │
     │ ◄─────────────────────────────────────────────────────────────── │
     │   == les deux calculent le même secret : la suite est chiffrée == │
     │  Certificate : certificat du serveur + intermédiaire             │
     │  CertificateVerify : signature prouvant qu'il détient la clé     │
     │  Finished                                                        │
     │ ◄─────────────────────────────────────────────────────────────── │
     │  le client vérifie chaîne, dates, nom, signature                 │
     │  Finished                                                        │
     │ ───────────────────────────────────────────────────────────────► │
     │ ◄═══════════ données applicatives (HTTP) chiffrées ════════════► │
</pre>
<p>Le <strong>SNI</strong> (<em>Server Name Indication</em>) permet d'héberger plusieurs sites à certificats différents sur une même adresse ; il circule en clair, comme les adresses et les ports (voir m05-c03). Le message <strong>CertificateVerify</strong> prouve la détention de la clé privée : présenter le certificat d'un autre, qui est public, ne suffit pas pour usurper un site. TLS 1.2 demandait deux allers-retours et pouvait se passer de confidentialité persistante.</p>
<h3>Configurer un serveur web</h3>
<p>Sur un serveur nginx sous Debian, la configuration TLS d'un site tient en quelques lignes :</p>
<pre><code class="lang-bash"># Extrait de /etc/nginx/sites-available/www (SRV-WEB01)
server {
    listen 443 ssl;
    server_name www.durand-transports.example;

    ssl_certificate     /etc/letsencrypt/live/www.durand-transports.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/www.durand-transports.example/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;

    # Le navigateur n'acceptera plus que HTTPS pour ce site pendant un an
    add_header Strict-Transport-Security "max-age=31536000" always;
}
server {
    listen 80;
    server_name www.durand-transports.example;
    return 301 https://$host$request_uri;      # redirige HTTP vers HTTPS
}</code></pre>
<p><code>fullchain.pem</code> contient le certificat <strong>suivi de l'intermédiaire</strong> : n'utiliser que le certificat est une erreur classique, invisible depuis un navigateur de bureau mais fatale pour un téléphone, un script ou un équipement. L'en-tête HSTS interdit au navigateur de revenir en HTTP ; ne l'activez qu'une fois HTTPS parfaitement fonctionnel.</p>
<h3>Tester une connexion TLS</h3>
<p>La commande <code>openssl s_client</code> établit une connexion TLS et affiche ce qui a été négocié. Sortie de l'option <code>-brief</code>, exemple représentatif établi d'après une exécution réelle sur un autre site :</p>
<pre><code class="lang-bash">openssl s_client -connect www.durand-transports.example:443 -servername www.durand-transports.example -brief &lt; /dev/null</code></pre>
<pre class="terminal">CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN=www.durand-transports.example
Hash used: SHA256
Signature type: ECDSA
Verification: OK
Server Temp Key: X25519, 253 bits
DONE</pre>
<p>On y lit la version, la suite de chiffrement, le titulaire, le résultat de la vérification de la chaîne et la clé éphémère X25519. L'option <code>-showcerts</code> affiche tous les certificats envoyés, pour repérer un intermédiaire manquant.</p>
<h3>Les erreurs de certificat les plus fréquentes</h3>
<table>
  <thead><tr><th>Message (navigateur ou outil)</th><th>Cause probable</th><th>Action</th></tr></thead>
  <tbody>
    <tr><td>Certificat expiré (<code>NET::ERR_CERT_DATE_INVALID</code>)</td><td>Renouvellement oublié, ou horloge du poste fausse</td><td>Vérifier l'heure du poste, puis la date <em>Not After</em> ; renouveler et automatiser</td></tr>
    <tr><td>Nom ne correspondant pas (<code>ERR_CERT_COMMON_NAME_INVALID</code>)</td><td>Le nom tapé n'est pas dans le SAN (accès par adresse IP, nom court, ancien nom)</td><td>Utiliser le nom prévu ou émettre un certificat qui le contient</td></tr>
    <tr><td>Autorité inconnue (<code>ERR_CERT_AUTHORITY_INVALID</code>, <code>unable to get local issuer certificate</code>)</td><td>Certificat auto-signé, racine interne non déployée sur ce poste, intermédiaire non envoyé</td><td>Déployer la racine interne (GPO), corriger la chaîne envoyée par le serveur</td></tr>
    <tr><td>Révoqué</td><td>Clé compromise ou certificat remplacé</td><td>Installer le nouveau certificat</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Ne jamais apprendre aux utilisateurs à cliquer sur « Continuer »</strong><p>L'avertissement de certificat est précisément ce qui signale une interception. Un utilisateur habitué à le contourner sur l'intranet le contournera aussi le jour où un attaquant s'interpose sur le Wi-Fi d'un hôtel. Les applications internes doivent avoir des certificats valides, émis par l'autorité interne déployée sur tous les postes. De même, dans un script, les options <code>curl -k</code> ou <code>-SkipCertificateCheck</code> de PowerShell 7 désactivent toute protection : on les réserve au diagnostic ponctuel, jamais à la production.</p></div>

<h2>8. Obtenir et gérer les certificats</h2>
<h3>Certificats publics : Let's Encrypt et ACME</h3>
<p>Pour un service accessible depuis Internet, comme le portail clients <code>www.durand-transports.example</code> hébergé par <code>SRV-WEB01</code> en DMZ (voir m13-c03), il faut un certificat émis par une autorité publique reconnue par tous les navigateurs. <strong>Let's Encrypt</strong>, autorité gratuite à but non lucratif lancée en 2015, délivre des certificats DV par un protocole entièrement automatisé, <strong>ACME</strong> (<em>Automatic Certificate Management Environment</em>, RFC 8555), désormais proposé aussi par de nombreuses autorités commerciales.</p>
<p>Le client ACME, installé sur le serveur, prouve le contrôle du domaine en relevant un <strong>défi</strong> (<em>challenge</em>) :</p>
<ul>
  <li><strong>HTTP-01</strong> : l'autorité demande un fichier précis sous <code>http://&lt;nom&gt;/.well-known/acme-challenge/</code>, sur le port 80. C'est le plus simple, mais il exige que le port TCP 80 du serveur soit joignable depuis Internet. Dans la matrice des flux de m13-c03, seul le port 443 est publié vers SRV-WEB01 : il faut ajouter une règle (port 80, qui servira aussi à la redirection vers HTTPS) ou choisir un autre défi.</li>
  <li><strong>DNS-01</strong> : le client crée un enregistrement TXT <code>_acme-challenge.&lt;nom&gt;</code> dans la zone publique, par l'interface de programmation de l'hébergeur DNS. Aucun port à ouvrir, utilisable pour des serveurs internes, seul défi permettant un certificat générique (<code>*.durand-transports.example</code>) ; en contrepartie, le serveur détient un droit d'écriture sur la zone, à restreindre au strict nécessaire.</li>
</ul>
<pre><code class="lang-bash"># Sur SRV-WEB01 (Debian 13) : client certbot et son greffon nginx
sudo apt install certbot python3-certbot-nginx

# Obtenir le certificat (défi HTTP-01) et adapter la configuration nginx
sudo certbot --nginx -d www.durand-transports.example

# Le renouvellement est automatique (minuteur systemd) ; le tester à blanc
systemctl list-timers certbot.timer
sudo certbot renew --dry-run</code></pre>
<p>Sous Windows Server avec IIS, le client libre win-acme remplit le même rôle ; de nombreux équipements (pare-feu, hyperviseurs comme Proxmox VE, reverse proxies) intègrent directement un client ACME.</p>
<h3>Des certificats publics de plus en plus courts</h3>
<p>La durée de vie maximale des certificats publics est fixée par le CA/Browser Forum, qui réunit autorités et éditeurs de navigateurs. Elle était de 398 jours jusqu'en mars 2026. Le calendrier adopté en 2025 la réduit par étapes : 200 jours depuis le 15 mars 2026, puis 100 jours à partir de mars 2027 et 47 jours à partir de mars 2029. Let's Encrypt, qui émet des certificats de 90 jours depuis son origine, a annoncé une réduction à 45 jours d'ici 2028, et propose déjà en option des certificats de six jours. Ces dates peuvent encore évoluer : vérifiez le calendrier en vigueur au moment de vos choix.</p>
<p>La conséquence est claire : <strong>le renouvellement manuel n'est plus tenable</strong>. Un certificat de 47 jours renouvelé à la main, c'est huit interventions par an et par certificat, et autant d'occasions d'oublier. Tout certificat public doit être renouvelé automatiquement par ACME, et sa date d'expiration supervisée (voir m14-c01) pour détecter un renouvellement qui aurait échoué silencieusement.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Une société de transport régionale utilisait le même certificat annuel sur son portail, sa messagerie et sa passerelle VPN. Le rappel d'expiration arrivait dans la boîte, désactivée, du technicien parti. Un lundi matin, plus de VPN pour les chauffeurs, un avertissement sur le portail, des smartphones qui refusaient la messagerie : une demi-journée pour racheter, valider et installer le certificat sur trois équipements de marques différentes. Mesures prises ensuite : ACME partout où c'était possible, inventaire des certificats avec leur emplacement et leur responsable, alerte de supervision trente jours avant chaque expiration, adresse de contact générique chez l'autorité.</p></div>
<h3>L'autorité de certification interne : AD CS en survol</h3>
<p>Les ressources internes (application de suivi des tournées sur <code>SRV-LNX01</code>, interfaces d'administration, serveur RADIUS pour le Wi-Fi, LDAPS des contrôleurs de domaine, inspection TLS du pare-feu évoquée en m13-c03) ont des noms qui ne figurent pas dans le DNS public et ne peuvent pas recevoir de certificat d'une autorité publique. On utilise alors une <strong>autorité interne</strong>. Dans un environnement Windows, c'est le rôle <strong>AD CS</strong> (<em>Active Directory Certificate Services</em>, voir m10-c02) :</p>
<ul>
  <li>une autorité <strong>d'entreprise</strong> publie sa racine dans l'annuaire : tous les membres du domaine lui font confiance automatiquement ;</li>
  <li>elle émet à partir de <strong>modèles</strong> (serveur web, ordinateur, utilisateur) et l'<strong>inscription automatique</strong>, activée par GPO (voir m10-c05), délivre et renouvelle sans intervention les certificats, par exemple pour le Wi-Fi EAP-TLS ou le VPN ;</li>
  <li>bonne pratique : une racine <strong>autonome hors ligne</strong> (VM éteinte, sortie seulement pour signer l'intermédiaire et publier sa CRL) et une autorité intermédiaire d'entreprise en ligne.</li>
</ul>
<div class="callout warn"><strong>Une autorité interne est une cible de premier ordre</strong><p>Quiconque contrôle l'autorité d'entreprise peut émettre un certificat au nom de n'importe quel utilisateur, administrateurs du domaine compris, et s'authentifier avec. Un serveur AD CS se protège donc comme un contrôleur de domaine, au niveau le plus sensible du modèle d'administration (voir m13-c05). Les modèles mal configurés, par exemple ceux qui laissent le demandeur choisir le nom du titulaire, sont une voie d'élévation de privilèges activement exploitée. N'installez pas AD CS « pour voir » en production.</p></div>
<h3>Manipuler les certificats avec openssl</h3>
<p>Pour comprendre le mécanisme, rien ne vaut une petite autorité de laboratoire montée avec <code>openssl</code> (disponible sous Debian et fourni avec Git pour Windows). Les commandes suivantes créent une racine, une demande de certificat (CSR, <em>Certificate Signing Request</em>) pour l'application des tournées, puis signent cette demande. C'est exactement ce que fait une vraie autorité, la protection de la clé racine en moins.</p>
<pre><code class="lang-bash"># 1. Autorité racine de laboratoire : clé privée et certificat auto-signé valable 5 ans
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -noenc -keyout ac-labo.key -out ac-labo.crt -days 1825 -subj "/O=Transports Durand/CN=Durand AC Labo"

# 2. Le serveur génère SA clé privée et une demande de certificat (CSR)
openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -noenc -keyout tournees.key -out tournees.csr -subj "/O=Transports Durand/CN=tournees.ad.durand-transports.example" -addext "subjectAltName=DNS:tournees.ad.durand-transports.example"

# 3. L'autorité signe la demande : certificat valable un an
openssl x509 -req -in tournees.csr -CA ac-labo.crt -CAkey ac-labo.key -CAcreateserial -days 365 -copy_extensions copy -out tournees.crt

# 4. Lire et vérifier le résultat
openssl x509 -in tournees.crt -noout -subject -issuer -dates -ext subjectAltName
openssl verify -CAfile ac-labo.crt tournees.crt
openssl verify tournees.crt</code></pre>
<p>Résultat réel des trois dernières commandes (l'option <code>-noenc</code> laisse la clé privée sans phrase de passe, acceptable en laboratoire seulement ; les dates dépendent du jour d'exécution) :</p>
<pre class="terminal">subject=O=Transports Durand, CN=tournees.ad.durand-transports.example
issuer=O=Transports Durand, CN=Durand AC Labo
notBefore=Nov 22 16:59:46 2026 GMT
notAfter=Nov 22 16:59:46 2027 GMT
X509v3 Subject Alternative Name:
    DNS:tournees.ad.durand-transports.example
tournees.crt: OK
O=Transports Durand, CN=tournees.ad.durand-transports.example
error 20 at 0 depth lookup: unable to get local issuer certificate
error tournees.crt: verification failed</pre>
<p>La première vérification réussit car la racine est fournie avec <code>-CAfile</code> ; la seconde échoue (erreur 20) car la racine de laboratoire n'est pas dans le magasin du système, exactement comme sur un poste où la racine interne n'a pas été déployée. La clé privée <code>tournees.key</code>, elle, n'a jamais quitté le serveur : seule la demande circule.</p>
<h3>Manipuler les certificats sous Windows</h3>
<pre><code class="lang-powershell"># Certificats de l'ordinateur qui expirent dans les 30 jours
Get-ChildItem -Path Cert:&#92;LocalMachine&#92;My | Where-Object { $_.NotAfter -lt (Get-Date).AddDays(30) } | Select-Object Subject, NotAfter, Thumbprint

# Racines de confiance de l'ordinateur
Get-ChildItem -Path Cert:&#92;LocalMachine&#92;Root | Select-Object Subject, NotAfter | Sort-Object Subject</code></pre>
<pre><code class="lang-cmd">rem Afficher le magasin personnel de l'ordinateur (équivalent de certlm.msc)
certutil -store My
rem Décoder un fichier de certificat
certutil -dump tournees.crt
rem Vérifier la chaîne et la révocation en téléchargeant CRL et intermédiaires
certutil -verify -urlfetch tournees.crt</code></pre>
<p><code>certutil -verify -urlfetch</code> construit la chaîne comme le système, tente de joindre chaque CRL et répondeur OCSP, et désigne le maillon en échec.</p>

<h2>9. Les VPN</h2>
<h3>Le principe</h3>
<p>Un <strong>réseau privé virtuel</strong> (VPN, <em>Virtual Private Network</em>) crée un <strong>tunnel</strong> chiffré et authentifié à travers un réseau non sûr, généralement Internet : les paquets du réseau privé sont chiffrés puis encapsulés dans d'autres paquets (voir m05-c02). Pour les machines aux deux extrémités, tout se passe comme si elles étaient reliées au même réseau privé. On distingue deux usages :</p>
<ul>
  <li><strong>le VPN site à site</strong>, qui relie deux réseaux par leurs passerelles, de façon permanente et transparente pour les utilisateurs ;</li>
  <li><strong>le VPN d'accès distant</strong> (<em>remote access</em>), qui relie un poste isolé (télétravailleur, technicien en déplacement) au réseau de l'entreprise, à l'aide d'un logiciel client.</li>
</ul>
<h3>IPsec et le VPN site à site</h3>
<p><strong>IPsec</strong> est la famille de protocoles normalisés qui sécurise IP lui-même. Il se compose de deux parties :</p>
<ul>
  <li><strong>IKE</strong> (<em>Internet Key Exchange</em>), dans sa version 2 (IKEv2), seule recommandée aujourd'hui : les deux passerelles s'authentifient mutuellement (par clé prépartagée ou, mieux, par certificats), négocient les algorithmes et établissent les clés. IKE utilise le port UDP 500.</li>
  <li><strong>ESP</strong> (<em>Encapsulating Security Payload</em>, protocole IP numéro 50) chiffre et authentifie les paquets de données. Lorsqu'un équipement de traduction d'adresses (NAT) se trouve sur le chemin, ESP est encapsulé dans UDP 4500 (NAT-T, <em>NAT Traversal</em>). L'ancien protocole AH, qui authentifie sans chiffrer et ne traverse pas le NAT, n'est plus utilisé en pratique.</li>
</ul>
<p>En <strong>mode tunnel</strong>, utilisé entre passerelles, le paquet d'origine est entièrement chiffré dans un nouveau paquet aux adresses des passerelles.</p>
<p>Chez Transports Durand, le siège et l'agence sont reliés par une liaison opérateur privée (<code>10.255.0.0/30</code>, voir m08-c02). La liaison de secours passe par un accès 4G/5G, donc par Internet : elle doit transporter un tunnel IPsec. Pour l'exemple, on suppose que l'accès 4G de l'agence obtient l'adresse publique fixe <code>198.51.100.20</code> :</p>
<pre class="schema">
   Siège 10.10.0.0/16                                                  Agence 10.20.0.0/16
   PC-SIE-012 10.10.20.117                                             PC-GRE-003 10.20.20.103
        │                                                                        │
   FW-SIE-01 ═══════════════ tunnel IPsec (IKEv2 + ESP) ═══════════════ RT-GRE-01
   203.0.113.10                       Internet                          198.51.100.20

   Paquet d'origine : [ IP 10.10.20.117 → 10.20.20.103 | TCP 445 | données ]
   Sur Internet     : [ IP 203.0.113.10 → 198.51.100.20 | ESP | ######### chiffré ######### ]
</pre>
<p>Les deux extrémités doivent être configurées en miroir. Un tunnel qui « ne monte pas » vient presque toujours d'un paramètre différent d'un côté et de l'autre :</p>
<table>
  <thead><tr><th>Paramètre</th><th>Exemple de valeur recommandée</th><th>Remarque</th></tr></thead>
  <tbody>
    <tr><td>Version d'IKE</td><td>IKEv2</td><td>IKEv1 est obsolète</td></tr>
    <tr><td>Authentification</td><td>Certificats, ou clé prépartagée longue et aléatoire</td><td>Une clé prépartagée faible se casse hors ligne</td></tr>
    <tr><td>Chiffrement</td><td>AES-256-GCM (ou AES-256-CBC avec SHA-256)</td><td>Proscrire DES, 3DES et MD5</td></tr>
    <tr><td>Groupe Diffie-Hellman</td><td>Courbes elliptiques (groupes 19 ou 20)</td><td>Les groupes 1, 2 et 5 sont trop faibles</td></tr>
    <tr><td>Réseaux protégés (<em>traffic selectors</em>)</td><td>10.10.0.0/16 ↔ 10.20.0.0/16</td><td>Doivent être exactement symétriques</td></tr>
    <tr><td>Durées de vie des clés</td><td>Identiques des deux côtés</td><td>En IKEv2 elles ne sont pas négociées ; une différence peut, selon les équipements, provoquer des renégociations désordonnées</td></tr>
    <tr><td>Flux à ouvrir entre passerelles</td><td>UDP 500, UDP 4500, ESP</td><td>Sur le pare-feu et chez l'opérateur</td></tr>
  </tbody>
</table>
<p>Les journaux de la passerelle indiquent à quelle étape la négociation échoue : échec d'authentification (clé ou certificat), aucune proposition commune (algorithmes), réseaux protégés refusés. Le dépannage des VPN côté utilisateur est traité en m15-c02.</p>
<h3>Le VPN d'accès distant</h3>
<p>Trois familles de solutions dominent :</p>
<table>
  <thead><tr><th>Solution</th><th>Fonctionnement</th><th>Points forts</th><th>Points d'attention</th></tr></thead>
  <tbody>
    <tr><td>IPsec IKEv2</td><td>Standard, UDP 500 et 4500</td><td>Client intégré à Windows, macOS, iOS et Android ; authentification par certificat machine possible</td><td>Ports UDP parfois bloqués par les réseaux d'hôtels</td></tr>
    <tr><td>VPN TLS (OpenVPN et solutions des constructeurs de pare-feu)</td><td>Tunnel dans une connexion TLS, UDP 1194 par défaut pour OpenVPN, ou TCP 443</td><td>Passe presque partout ; PKI de certificats clients ; MFA par RADIUS</td><td>Logiciel client à déployer ; passerelles des constructeurs souvent visées par des failles critiques</td></tr>
    <tr><td>WireGuard</td><td>Protocole récent et minimaliste, UDP, intégré au noyau Linux depuis 2020</td><td>Très performant, configuration courte, cryptographie moderne et figée</td><td>Authentification par clé seulement, sans notion d'utilisateur ni MFA intégrée ; clés statiques à gérer</td></tr>
  </tbody>
</table>
<p>Les anciens protocoles PPTP (cassé) et L2TP/IPsec sont à abandonner ; Microsoft les a d'ailleurs annoncés comme dépréciés dans Windows Server.</p>
<h3>WireGuard en pratique</h3>
<p>Chaque pair WireGuard possède une paire de clés X25519. Le paramètre <code>AllowedIPs</code> a un double rôle (<em>cryptokey routing</em>) : en sortie, les destinations envoyées dans le tunnel vers ce pair ; en entrée, les seules adresses source acceptées de ce pair. WireGuard ne répond à aucun paquet non authentifié, ce qui le rend invisible à un balayage de ports. Configuration de laboratoire sur une VM Debian 13 jouant le rôle de passerelle, avec le réseau de clients VPN <code>10.10.60.0/24</code> (exemple représentatif, à adapter : <code>wg</code> n'a pas été exécuté pour ce cours) :</p>
<pre><code class="lang-bash"># Passerelle : installation et génération de la paire de clés (droits restreints)
sudo apt install wireguard
umask 077
wg genkey | tee serveur.key | wg pubkey &gt; serveur.pub</code></pre>
<pre><code class="lang-text"># /etc/wireguard/wg0.conf sur la passerelle
[Interface]
Address    = 10.10.60.1/24
ListenPort = 51820
PrivateKey = &lt;contenu de serveur.key&gt;

[Peer]
# Portable de l.petit
PublicKey  = &lt;clé publique du portable&gt;
AllowedIPs = 10.10.60.12/32</code></pre>
<pre><code class="lang-text"># Fichier du client (portable de l.petit), importé dans l'application WireGuard
[Interface]
PrivateKey = &lt;clé privée générée sur le portable&gt;
Address    = 10.10.60.12/32
DNS        = 10.10.10.10, 10.10.10.11

[Peer]
PublicKey  = &lt;contenu de serveur.pub&gt;
Endpoint   = 203.0.113.11:51820
AllowedIPs = 10.10.0.0/16, 10.20.0.0/16
PersistentKeepalive = 25</code></pre>
<pre><code class="lang-bash">sudo systemctl enable --now wg-quick@wg0    # monter le tunnel et l'activer au démarrage
sudo wg show                                # pairs, dernière négociation, octets échangés</code></pre>
<p>Côté passerelle, <code>AllowedIPs = 10.10.60.12/32</code> fait rejeter tout paquet de ce pair portant une autre adresse source : il ne peut pas usurper un autre client. Côté client, seuls les réseaux de l'entreprise passent dans le tunnel : c'est un tunnel <strong>partagé</strong>. La passerelle doit en outre avoir le routage activé (<code>net.ipv4.ip_forward=1</code>) et un pare-feu qui autorise les flux voulus.</p>
<h3>Concevoir l'accès télétravail de Transports Durand</h3>
<p>Le pare-feu <code>FW-SIE-01</code> porte la passerelle VPN des télétravailleurs sur l'adresse publique <code>203.0.113.11</code>, nom <code>vpn.durand-transports.example</code> (voir m06-c05). Les décisions de conception sont les suivantes :</p>
<ul>
  <li><strong>Authentification forte obligatoire</strong> : mot de passe de l'annuaire plus un second facteur (voir m13-c05), idéalement complétés d'un certificat machine de l'autorité interne pour n'admettre que les postes de l'entreprise. Un VPN protégé par un simple mot de passe est l'une des premières portes d'entrée des rançongiciels.</li>
  <li><strong>Une zone dédiée</strong> : les clients reçoivent une adresse dans <code>10.10.60.0/24</code>, zone à part dans la matrice des flux, autorisée vers les mêmes services que le VLAN 20 et pas davantage. Les administrateurs ont un profil VPN distinct, seul autorisé vers les ports d'administration.</li>
  <li><strong>Tunnel complet ou partagé</strong> : en tunnel <strong>complet</strong>, toute la navigation passe par le siège et son filtrage d'URL ; en tunnel <strong>partagé</strong> (<em>split tunnel</em>), seul le trafic vers l'entreprise emprunte le tunnel. Ce choix est imposé par la configuration poussée au client (routes, ou <code>AllowedIPs</code>), que l'utilisateur ne peut pas modifier s'il n'est pas administrateur de son poste.</li>
  <li><strong>Journalisation</strong> des connexions (compte, adresse d'origine, heure, durée) pour repérer une connexion depuis un pays inhabituel ou à 3 h du matin.</li>
  <li><strong>Mises à jour sans délai</strong> : les passerelles VPN font l'objet d'alertes régulières du CERT-FR pour des failles exploitées massivement.</li>
</ul>
<div class="callout cas"><strong>Cas réel</strong><p>En 2019, un grand constructeur de pare-feu corrige une faille de sa passerelle VPN TLS qui permettait de lire à distance, sans authentification, les identifiants des utilisateurs connectés. En 2021, les identifiants dérobés sur des dizaines de milliers de passerelles sont publiés sur un forum. Parmi les victimes, des entreprises qui avaient installé le correctif, mais sans changer les mots de passe volés auparavant ni activer de second facteur. Après une faille ayant exposé des secrets, corriger ne suffit pas : il faut renouveler les secrets, et la MFA les aurait rendus inutilisables.</p></div>

<h2>Conclusion</h2>
<p>Le symétrique protège les données, l'asymétrique établit les clés et signe, le hachage garantit l'intégrité ; les certificats relient une clé publique à une identité, TLS protège les connexions et les VPN des réseaux entiers. Sur le terrain, les défaillances viennent d'un certificat expiré, d'une racine non déployée, d'une vérification désactivée ou d'une passerelle VPN protégée par un simple mot de passe. Ce dernier point mène au chapitre suivant (m13-c05) : identités, mots de passe et MFA.</p>
`,
  resume: [
    "Le chiffrement symétrique (AES, ChaCha20) utilise une clé partagée et chiffre les données ; les modes AEAD comme AES-GCM garantissent aussi l'intégrité.",
    "Le chiffrement asymétrique (RSA 2048 bits au minimum, courbes elliptiques) repose sur une paire clé publique / clé privée ; il sert à établir des clés et à signer.",
    "L'échange Diffie-Hellman éphémère (ECDHE) établit un secret commun sans le transmettre et apporte la confidentialité persistante ; les protocoles réels sont hybrides.",
    "Une fonction de hachage (SHA-256) produit une empreinte fixe ; MD5 et SHA-1 sont cassés ; une empreinte ne prouve l'origine que si elle est signée.",
    "Une signature numérique (empreinte transformée par la clé privée, vérifiée avec la clé publique) prouve intégrité et authenticité : code, DKIM, DNSSEC, certificats.",
    "Un certificat X.509 lie une clé publique à une identité ; le navigateur vérifie le SAN, les dates, la chaîne jusqu'à une racine de confiance et la révocation.",
    "Le serveur doit envoyer son certificat et l'intermédiaire (fullchain) ; l'horloge du poste doit être juste.",
    "TLS 1.3 est recommandé, TLS 1.2 acceptable avec des suites ECDHE ; SSL, TLS 1.0 et 1.1 sont à désactiver.",
    "Let's Encrypt et ACME automatisent les certificats publics ; la durée maximale est passée à 200 jours en 2026 et doit descendre à 47 jours en 2029 : renouvellement automatique et supervision obligatoires.",
    "AD CS fournit une autorité interne, de confiance automatique pour les membres du domaine ; elle se protège comme un contrôleur de domaine.",
    "IPsec (IKEv2 sur UDP 500 et 4500, ESP) relie des sites ; les paramètres doivent être identiques des deux côtés.",
    "Le VPN d'accès distant (IKEv2, OpenVPN, WireGuard) exige MFA, zone dédiée filtrée, journalisation et mises à jour rapides de la passerelle."
  ],
  glossaire: [
    { terme: "Chiffrement symétrique", definition: "Chiffrement qui utilise la même clé secrète pour chiffrer et déchiffrer (AES, ChaCha20)." },
    { terme: "Chiffrement asymétrique", definition: "Chiffrement à paire de clés : ce que la clé publique chiffre, seule la clé privée correspondante le déchiffre (RSA, courbes elliptiques)." },
    { terme: "AEAD", definition: "Authenticated Encryption with Associated Data : mode de chiffrement qui garantit à la fois confidentialité et intégrité (AES-GCM, ChaCha20-Poly1305)." },
    { terme: "Diffie-Hellman (ECDHE)", definition: "Échange de clés permettant à deux parties de calculer un secret commun sans le transmettre ; la variante éphémère apporte la confidentialité persistante." },
    { terme: "Confidentialité persistante", definition: "Forward secrecy : propriété selon laquelle le vol ultérieur de la clé privée du serveur ne permet pas de déchiffrer les sessions passées." },
    { terme: "Fonction de hachage", definition: "Fonction qui calcule une empreinte de taille fixe d'un contenu, sans clé et sans retour possible (SHA-256)." },
    { terme: "Signature numérique", definition: "Empreinte d'un document transformée par la clé privée du signataire, vérifiable par tous avec sa clé publique." },
    { terme: "Certificat X.509", definition: "Document signé par une autorité de certification qui associe une clé publique à une identité, pour une durée donnée." },
    { terme: "SAN", definition: "Subject Alternative Name : extension d'un certificat qui liste les noms couverts ; c'est elle que vérifient les navigateurs." },
    { terme: "Autorité de certification (AC)", definition: "Certificate Authority : entité qui vérifie les demandes et signe les certificats ; racine, intermédiaire ou interne." },
    { terme: "PKI (IGC)", definition: "Infrastructure de gestion de clés : autorités, règles et outils qui émettent, renouvellent et révoquent les certificats." },
    { terme: "CSR", definition: "Certificate Signing Request : demande de certificat contenant la clé publique et l'identité, générée par le serveur qui garde sa clé privée." },
    { terme: "CRL / OCSP", definition: "Deux mécanismes de révocation : liste signée des certificats révoqués, ou interrogation en ligne de l'autorité." },
    { terme: "TLS", definition: "Transport Layer Security : protocole qui chiffre et authentifie une connexion ; HTTPS est HTTP au-dessus de TLS." },
    { terme: "SNI", definition: "Server Name Indication : nom du site demandé, envoyé par le client au début de la négociation TLS." },
    { terme: "ACME", definition: "Protocole d'obtention et de renouvellement automatiques de certificats, utilisé par Let's Encrypt (RFC 8555)." },
    { terme: "AD CS", definition: "Active Directory Certificate Services : rôle Windows Server qui fournit une autorité de certification interne intégrée à l'annuaire." },
    { terme: "IPsec", definition: "Famille de protocoles qui sécurisent IP : IKE pour la négociation et l'authentification, ESP pour le chiffrement des paquets." },
    { terme: "VPN", definition: "Réseau privé virtuel : tunnel chiffré et authentifié à travers un réseau non sûr, entre deux sites ou entre un poste et un site." },
    { terme: "WireGuard", definition: "Protocole VPN moderne et minimaliste, fondé sur des paires de clés et le routage par clé (AllowedIPs)." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels francophones sur les certificats, AD CS, Let's Encrypt, OpenVPN, WireGuard et les VPN IPsec sur pfSense ou OPNsense." },
    { type: "recherche", titre: "chiffrement symétrique asymétrique explication", detail: "Vulgarisation de la différence entre clé partagée et paire de clés, et du chiffrement hybride." },
    { type: "recherche", titre: "comment fonctionne HTTPS TLS certificat explication", detail: "Négociation TLS, rôle du certificat et chaîne de confiance." },
    { type: "recherche", titre: "Let's Encrypt certbot nginx tutoriel", detail: "Obtention et renouvellement automatique d'un certificat sur un serveur Linux." },
    { type: "recherche", titre: "WireGuard installation Debian tutoriel", detail: "Mise en place d'un tunnel WireGuard entre une passerelle et un client." },
    { type: "recherche", titre: "VPN IPsec site à site IKEv2 configuration", detail: "Paramètres de phase IKE et ESP et dépannage d'un tunnel entre deux pare-feu." }
  ]
});
