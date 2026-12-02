COURSE.registerChapter({
  id: "m13-c05",
  objectifs: [
    "Expliquer les principales attaques contre les comptes : force brute, pulvérisation, réutilisation d'identifiants, hameçonnage, pass-the-hash",
    "Rédiger une politique de mots de passe conforme aux recommandations actuelles de l'ANSSI, de la CNIL et du NIST SP 800-63B",
    "Mettre en œuvre une stratégie de mot de passe affinée dans l'Active Directory pour les comptes à privilèges",
    "Comparer les méthodes d'authentification multifacteur et justifier le choix de méthodes résistantes à l'hameçonnage (FIDO2, clés d'accès)",
    "Organiser les comptes à privilèges selon le modèle de niveaux (tiering) et le principe du moindre privilège",
    "Conduire une revue des comptes et appliquer une procédure d'arrivée, de mutation et de départ"
  ],
  prerequis: [
    "Chapitre m10-c04 : utilisateurs, groupes, UO et méthode AGDLP",
    "Chapitre m10-c05 : stratégies de groupe (GPO)",
    "Chapitre m13-c01 : moindre privilège et panorama des menaces",
    "Chapitre m13-c02 : comptes administrateurs locaux, Windows LAPS et Credential Guard",
    "Chapitre m13-c04 : hachage, signature et certificats"
  ],
  cours: `
<h2>Introduction : l'identité, nouveau périmètre de sécurité</h2>
<p>Un attaquant n'a souvent pas besoin d'exploiter une faille technique : il lui suffit de se connecter. Un mot de passe deviné, volé par hameçonnage ou réutilisé après une fuite chez un autre service lui ouvre la messagerie, le VPN ou le portail de gestion du cloud avec les droits légitimes de la victime. Les rapports annuels de l'ANSSI et de Cybermalveillance.gouv.fr placent la compromission de comptes parmi les premières causes d'incident, et c'est presque toujours par un compte que commence un rançongiciel (voir m13-c01). Avec la généralisation du télétravail et des services en ligne, l'identité est devenue le véritable périmètre de l'entreprise.</p>
<p>Le technicien est en première ligne : c'est lui qui crée les comptes, réinitialise les mots de passe, attribue les droits et, trop souvent, les oublie. Ce chapitre présente les attaques contre l'authentification, les règles actuelles en matière de mots de passe, l'authentification multifacteur, la gestion des comptes à privilèges et le cycle de vie des comptes. Les mécanismes de l'Active Directory (comptes, groupes, GPO) ont été vus dans le module m10 ; Windows LAPS et Credential Guard en m13-c02 : on s'appuie dessus sans les reprendre.</p>

<h2>1. Identifier, authentifier, autoriser</h2>
<p>Trois notions sont souvent confondues :</p>
<ul>
  <li><strong>L'identification</strong> : déclarer qui l'on est (saisir l'identifiant <code>j.martin</code>).</li>
  <li><strong>L'authentification</strong> : prouver cette identité, à l'aide d'un ou plusieurs <strong>facteurs</strong>.</li>
  <li><strong>L'autorisation</strong> : déterminer ce que l'identité authentifiée a le droit de faire (droits NTFS, appartenance à des groupes, rôles dans une application).</li>
</ul>
<p>S'y ajoute la <strong>traçabilité</strong> : les journaux enregistrent qui a fait quoi, ce qui n'a de valeur que si chaque compte correspond à une seule personne. Un compte partagé (« compta », « accueil », « admin ») rend toute enquête impossible : on sait ce qui a été fait, jamais par qui. La règle est donc <strong>un compte nominatif par personne</strong>, et des comptes techniques dédiés, documentés, pour les services et les applications.</p>
<p>Les facteurs d'authentification se répartissent en trois catégories :</p>
<table>
  <thead><tr><th>Catégorie</th><th>Principe</th><th>Exemples</th></tr></thead>
  <tbody>
    <tr><td>Ce que je sais (connaissance)</td><td>Un secret mémorisé</td><td>Mot de passe, phrase de passe, code PIN</td></tr>
    <tr><td>Ce que je possède (possession)</td><td>Un objet physique ou logiciel unique</td><td>Téléphone avec application d'authentification, clé de sécurité FIDO2, carte à puce, puce TPM du poste</td></tr>
    <tr><td>Ce que je suis (inhérence)</td><td>Une caractéristique biométrique</td><td>Empreinte digitale, reconnaissance faciale</td></tr>
  </tbody>
</table>
<p>L'<strong>authentification multifacteur</strong> (MFA) combine au moins deux facteurs de <strong>catégories différentes</strong>. Un mot de passe suivi d'une question secrète, ce sont deux éléments de la même catégorie : ce n'est pas de la MFA. Notez aussi que la biométrie, sur un poste ou un téléphone, sert généralement à <strong>déverrouiller localement</strong> une clé stockée dans une puce sécurisée : l'empreinte ne circule pas sur le réseau.</p>

<h2>2. Les attaques contre les comptes</h2>
<table>
  <thead><tr><th>Attaque</th><th>Principe</th><th>Parade principale</th></tr></thead>
  <tbody>
    <tr><td>Force brute en ligne</td><td>Essayer de nombreux mots de passe sur un compte via le service (VPN, messagerie, RDP)</td><td>Verrouillage ou temporisation après échecs, MFA</td></tr>
    <tr><td>Pulvérisation (<em>password spraying</em>)</td><td>Essayer quelques mots de passe très courants (« Printemps2026! ») sur <strong>tous</strong> les comptes, lentement, pour rester sous le seuil de verrouillage</td><td>Liste de mots de passe interdits, MFA, détection des échecs répartis</td></tr>
    <tr><td>Réutilisation d'identifiants (<em>credential stuffing</em>)</td><td>Rejouer des couples identifiant / mot de passe volés lors de fuites d'autres services</td><td>Un mot de passe unique par service (gestionnaire), MFA</td></tr>
    <tr><td>Hameçonnage (<em>phishing</em>)</td><td>Faire saisir l'identifiant, le mot de passe, voire le code MFA, sur une fausse page</td><td>Sensibilisation, MFA résistante à l'hameçonnage</td></tr>
    <tr><td>Cassage hors ligne</td><td>Après vol d'une base d'empreintes (fichier NTDS.dit d'un contrôleur de domaine, base d'une application), tester des milliards de candidats par seconde sur des cartes graphiques</td><td>Mots de passe longs et non prévisibles, protection des contrôleurs de domaine</td></tr>
    <tr><td>Pass-the-hash</td><td>Réutiliser directement l'empreinte NTLM d'un mot de passe, extraite de la mémoire d'une machine, pour s'authentifier ailleurs sans jamais connaître le mot de passe</td><td>Mots de passe locaux uniques (LAPS), Credential Guard, modèle de niveaux, réduction de NTLM</td></tr>
  </tbody>
</table>
<h3>Le pass-the-hash et ses cousins</h3>
<p>Le protocole <strong>NTLM</strong>, ancien protocole d'authentification de Windows toujours présent à côté de Kerberos, a une particularité redoutable : pour s'authentifier, il suffit de posséder l'<strong>empreinte</strong> du mot de passe, pas le mot de passe lui-même. Or Windows conserve en mémoire, dans le processus LSASS, les éléments d'authentification des comptes qui ont ouvert une session sur la machine (voir m13-c02). Un attaquant devenu administrateur d'un poste peut les extraire avec des outils publics, puis se connecter avec ces empreintes à toutes les machines où ces comptes sont acceptés. C'est le <strong>pass-the-hash</strong>. Son équivalent Kerberos, le <strong>pass-the-ticket</strong>, réutilise un ticket Kerberos volé.</p>
<p>Le scénario typique est le suivant : un technicien ouvre une session avec un compte <em>Admins du domaine</em> sur un poste utilisateur pour installer un logiciel ; ce poste est compromis ; l'attaquant y récupère l'empreinte du compte et devient administrateur de tout le domaine. Toutes les mesures de ce chapitre visent à rompre cet enchaînement : ne jamais exposer un compte puissant sur une machine moins protégée que lui.</p>
<p>Une autre attaque vise les <strong>comptes de service</strong> : le <strong>kerberoasting</strong>. Tout utilisateur du domaine peut demander un ticket de service pour un compte qui porte un nom de principal de service (SPN) ; ce ticket est chiffré avec une clé dérivée du mot de passe du compte de service, que l'attaquant casse ensuite hors ligne. Un compte de service doté d'un mot de passe court, jamais changé et membre des <em>Admins du domaine</em> est une cible idéale. La parade : des <strong>comptes de service administrés de groupe</strong> (gMSA), dont le mot de passe, long et aléatoire, est généré et renouvelé automatiquement par l'Active Directory, ou à défaut un mot de passe long et aléatoire, et jamais de droits d'administration du domaine.</p>

<h2>3. La politique de mots de passe</h2>
<h3>Ce qui a changé</h3>
<p>Pendant longtemps, les politiques imposaient 8 caractères avec majuscule, chiffre et caractère spécial, et un changement tous les 90 jours. Le résultat est connu : « Durand2026! », puis « Durand2026!! » au trimestre suivant, noté sur un papier sous le clavier. Ces règles produisent des mots de passe prévisibles, exactement ceux que testent les attaquants. Les recommandations actuelles ont profondément évolué.</p>
<p>Le <strong>NIST</strong> (organisme de normalisation américain), dans la révision 4 de sa publication <strong>SP 800-63B</strong>, publiée en 2025, impose notamment :</p>
<ul>
  <li>une longueur minimale de <strong>15 caractères</strong> pour un mot de passe utilisé seul, et de <strong>8 caractères</strong> lorsqu'il fait partie d'une authentification multifacteur ;</li>
  <li>l'acceptation de mots de passe d'au moins 64 caractères, espaces compris, pour permettre les phrases de passe ;</li>
  <li><strong>l'interdiction des règles de composition</strong> (obligation de mélanger types de caractères) ;</li>
  <li><strong>l'interdiction du changement périodique</strong> : on n'impose un changement qu'en cas d'indice de compromission ;</li>
  <li>la vérification de tout nouveau mot de passe contre une <strong>liste de mots de passe interdits</strong> : mots de passe issus de fuites, mots du dictionnaire, termes liés au contexte (nom du service, de l'entreprise, de l'utilisateur) ;</li>
  <li>l'autorisation des gestionnaires de mots de passe et du collage dans le champ de saisie, et l'interdiction des indices et des questions secrètes.</li>
</ul>
<p>En France, la <strong>CNIL</strong> (recommandation de 2022) raisonne en <strong>entropie</strong>, c'est-à-dire en nombre de combinaisons qu'un attaquant devrait essayer. Pour un mot de passe utilisé seul, elle fixe un minimum de 80 bits d'entropie et en donne des exemples : au moins 12 caractères comprenant majuscules, minuscules, chiffres et caractères spéciaux ; ou au moins 14 caractères avec majuscules, minuscules et chiffres ; ou une phrase de passe d'au moins 7 mots. Le niveau exigé baisse si le service applique une restriction d'accès (temporisation ou blocage après plusieurs échecs). Elle n'impose plus le renouvellement périodique pour les comptes ordinaires, mais le maintient pour les <strong>comptes à privilèges</strong>. L'ANSSI, dans ses <em>Recommandations relatives à l'authentification multifacteur et aux mots de passe</em>, privilégie elle aussi la longueur sur la complexité et recommande le recours à la MFA.</p>
<pre class="schema">
  Pourquoi la longueur l'emporte : nombre de combinaisons possibles (ordre de grandeur)

  8 caractères parmi 94 (tous types)     94^8  ≈ 6 × 10^15   ≈ 52 bits   cassé en quelques heures hors ligne
  12 caractères parmi 94                  94^12 ≈ 5 × 10^23   ≈ 79 bits
  14 caractères parmi 62 (sans spéciaux)  62^14 ≈ 1 × 10^25   ≈ 83 bits
  7 mots tirés au hasard parmi 7 776      7776^7 ≈ 2 × 10^27  ≈ 90 bits   et mémorisable

  Ces calculs supposent un choix AU HASARD. « Durand2026! » a 11 caractères,
  mais il figure dans toutes les listes d'essai : sa force réelle est quasi nulle.
</pre>
<h3>Une politique raisonnable pour Transports Durand</h3>
<ul>
  <li>Comptes utilisateurs, protégés par la MFA pour tout accès depuis l'extérieur : au moins 12 caractères, phrase de passe encouragée, pas de changement périodique, changement immédiat en cas de doute.</li>
  <li>Comptes d'administration : au moins 16 caractères, MFA systématique, mot de passe différent de celui du compte utilisateur de la même personne.</li>
  <li>Comptes de service : gMSA, ou mot de passe aléatoire d'au moins 30 caractères stocké dans le gestionnaire de l'équipe informatique.</li>
  <li>Verrouillage après une dizaine d'échecs, avec déverrouillage automatique après quelques minutes, pour freiner la force brute sans permettre à un attaquant de bloquer tous les comptes.</li>
  <li>Liste de mots de passe interdits incluant le nom de l'entreprise, des villes des sites et des mots du métier (« transport », « livraison »).</li>
</ul>
<h3>L'appliquer dans l'Active Directory</h3>
<p>La stratégie de mot de passe du domaine est définie dans la <em>Default Domain Policy</em> (voir m10-c05) et s'applique à tous les comptes. Pour imposer des règles plus strictes à une population, on utilise des <strong>stratégies de mot de passe affinées</strong> (<em>Fine-Grained Password Policies</em>, objets PSO). Une PSO s'applique à des utilisateurs ou à des <strong>groupes globaux</strong>, jamais à une UO ; lorsqu'un compte est concerné par plusieurs PSO, celle dont la <strong>priorité</strong> (<em>precedence</em>) a la plus petite valeur l'emporte. Elles se gèrent dans le Centre d'administration Active Directory ou en PowerShell :</p>
<pre><code class="lang-powershell"># PSO pour les comptes d'administration : 16 caractères minimum, historique de 24 mots de passe
New-ADFineGrainedPasswordPolicy -Name "PSO-Administrateurs" -Precedence 10 -MinPasswordLength 16 -PasswordHistoryCount 24 -ComplexityEnabled $true -MaxPasswordAge "365.00:00:00" -MinPasswordAge "1.00:00:00" -LockoutThreshold 10 -LockoutDuration "00:15:00" -LockoutObservationWindow "00:15:00" -ReversibleEncryptionEnabled $false

# L'appliquer aux groupes d'administration
Add-ADFineGrainedPasswordPolicySubject -Identity "PSO-Administrateurs" -Subjects "Admins du domaine", "GG_Helpdesk"

# Vérifier la stratégie effectivement appliquée à un compte
Get-ADUserResultantPasswordPolicy -Identity adm.dupont</code></pre>
<p>La durée de validité d'un an maintenue ici pour les comptes à privilèges suit la recommandation de la CNIL citée plus haut ; pour les comptes ordinaires, la stratégie du domaine peut désactiver l'expiration, à condition que la MFA et la liste de mots de passe interdits soient en place. L'Active Directory ne sait pas, seul, refuser les mots de passe d'une liste : il faut un composant complémentaire, comme la protection par mot de passe de Microsoft Entra, qui peut s'étendre aux contrôleurs de domaine locaux, ou un filtre de mots de passe tiers.</p>
<div class="callout warn"><strong>Piège fréquent</strong><p>Le changement de mot de passe d'un utilisateur par le support se fait au téléphone ? Alors n'importe qui peut obtenir celui de la comptable en se faisant passer pour elle. Toute réinitialisation suppose une <strong>vérification d'identité</strong> par un moyen non usurpable (rappel sur le numéro de l'annuaire, validation par le responsable, présentation en personne), un mot de passe provisoire à usage unique et l'option « l'utilisateur doit changer le mot de passe à la prochaine ouverture de session ». Les attaques contre les centres de support sont devenues une technique courante de groupes criminels.</p></div>

<h2>4. Le gestionnaire de mots de passe</h2>
<p>Un salarié utilise des dizaines de services : il ne peut pas retenir des dizaines de mots de passe longs et différents. Sans outil, il réutilise le même partout, et la fuite d'un site marchand compromet sa messagerie professionnelle. Le <strong>gestionnaire de mots de passe</strong> résout ce problème : il génère des mots de passe aléatoires, les stocke dans un <strong>coffre</strong> chiffré, les remplit automatiquement, et l'utilisateur n'a plus qu'une seule phrase de passe maîtresse à retenir, idéalement complétée par un second facteur.</p>
<p>Le remplissage automatique a un avantage de sécurité souvent ignoré : le gestionnaire associe chaque mot de passe à l'adresse exacte du site. Sur une page d'hameçonnage hébergée sur un autre domaine, il ne propose rien, ce qui constitue un signal d'alerte précieux.</p>
<p>En entreprise, on distingue deux besoins :</p>
<ul>
  <li><strong>Le gestionnaire personnel</strong> de chaque salarié pour ses comptes professionnels : solution d'entreprise déployée et administrée (des solutions libres comme Bitwarden, ou KeePassXC en local, existent à côté des offres commerciales), avec procédure de récupération en cas d'oubli de la phrase maîtresse.</li>
  <li><strong>Le coffre de l'équipe informatique</strong>, partagé avec des droits par dossier : comptes de secours, mots de passe des équipements réseau, comptes de service non gérés, clés de licences. Chaque accès y est journalisé, et un départ dans l'équipe entraîne le changement des secrets que la personne pouvait consulter.</li>
</ul>
<div class="callout info"><strong>À savoir</strong><p>L'ANSSI délivre des certifications de sécurité (CSPN) à certains produits, dont des gestionnaires de mots de passe : c'est un critère de choix utile pour une organisation soumise à des exigences de sécurité. Le tableur « mots-de-passe.xlsx » sur un partage, même protégé par un mot de passe, n'est pas un gestionnaire : c'est un constat d'audit.</p></div>

<h2>5. L'authentification multifacteur</h2>
<h3>Les méthodes et leur robustesse</h3>
<table>
  <thead><tr><th>Méthode</th><th>Fonctionnement</th><th>Résiste à l'hameçonnage ?</th></tr></thead>
  <tbody>
    <tr><td>Code par SMS ou appel vocal</td><td>Code envoyé sur le numéro de l'utilisateur</td><td>Non ; vulnérable en plus au détournement de ligne (<em>SIM swapping</em>). Le NIST le classe comme méthode « restreinte ». À éviter, sauf en dernier recours</td></tr>
    <tr><td>Code temporaire (TOTP)</td><td>Application (Microsoft Authenticator, Google Authenticator, FreeOTP) qui calcule un code à 6 chiffres renouvelé toutes les 30 secondes à partir d'un secret partagé (RFC 6238)</td><td>Non : le code peut être saisi sur une fausse page et relayé</td></tr>
    <tr><td>Notification « push »</td><td>Demande d'approbation sur le téléphone ; avec <strong>correspondance de nombres</strong>, l'utilisateur doit taper le nombre affiché à l'écran de connexion</td><td>Non, mais la correspondance de nombres bloque l'approbation par lassitude</td></tr>
    <tr><td>Clé de sécurité FIDO2</td><td>Clé USB ou NFC contenant une clé privée, débloquée par un PIN ou une empreinte</td><td><strong>Oui</strong></td></tr>
    <tr><td>Clé d'accès (<em>passkey</em>)</td><td>Même standard FIDO2/WebAuthn, clé stockée dans le téléphone, l'ordinateur ou le gestionnaire de mots de passe, débloquée par biométrie ou PIN</td><td><strong>Oui</strong></td></tr>
    <tr><td>Windows Hello Entreprise, carte à puce</td><td>Clé privée protégée par la puce TPM ou la carte, liée à un certificat ou à l'annuaire</td><td><strong>Oui</strong></td></tr>
  </tbody>
</table>
<h3>Pourquoi FIDO2 résiste à l'hameçonnage</h3>
<p>Les méthodes à code (SMS, TOTP) ont une faiblesse commune : c'est l'utilisateur qui recopie le code, et il peut le recopier sur une fausse page. Les kits d'hameçonnage modernes, dits <strong>de l'attaquant au milieu</strong> (<em>adversary-in-the-middle</em>, AiTM), relaient en temps réel identifiant, mot de passe et code vers le vrai site, puis volent le <strong>cookie de session</strong> obtenu. La MFA a bien eu lieu, mais au profit de l'attaquant.</p>
<p>FIDO2 et les clés d'accès reposent sur la signature (voir m13-c04). À l'inscription, l'authentificateur crée une paire de clés <strong>propre à ce site</strong>, enregistrée avec son nom de domaine. À la connexion, le site envoie un défi, l'authentificateur le signe avec la clé privée, et le navigateur inclut dans les données signées le <strong>domaine réellement visité</strong>. Sur une fausse page, ce domaine est différent : soit aucune clé n'existe pour lui, soit la signature ne correspond pas à ce qu'attend le vrai site. L'utilisateur ne peut pas se tromper à la place de la machine.</p>
<figure class="schema">
  <svg viewBox="0 0 660 300" role="img" aria-label="Attaque par relais : un code TOTP saisi sur une fausse page est relayé vers le vrai site, alors qu'une signature FIDO2 liée au domaine de la fausse page est rejetée par le vrai site">
    <text class="s-title" x="330" y="22" text-anchor="middle">Hameçonnage par relais (AiTM)</text>
    <rect class="s-box" x="20" y="45" width="150" height="56" rx="8"/>
    <text class="s-text" x="95" y="70" text-anchor="middle">Utilisateur</text>
    <text class="s-small" x="95" y="88" text-anchor="middle">clique sur le lien</text>
    <rect class="s-warm" x="255" y="45" width="150" height="56" rx="8"/>
    <text class="s-text" x="330" y="70" text-anchor="middle">Fausse page</text>
    <text class="s-small" x="330" y="88" text-anchor="middle">login-durand.example</text>
    <rect class="s-ok" x="490" y="45" width="150" height="56" rx="8"/>
    <text class="s-text" x="565" y="70" text-anchor="middle">Vrai site</text>
    <text class="s-small" x="565" y="88" text-anchor="middle">messagerie</text>
    <path class="s-line" d="M170 73 H255 M405 73 H490"/>
    <polygon class="s-arrow" points="247,68 255,73 247,78"/>
    <polygon class="s-arrow" points="482,68 490,73 482,78"/>
    <text class="s-small" x="330" y="125" text-anchor="middle">le proxy relaie tout ce que l'utilisateur saisit</text>
    <rect class="s-warm" x="20" y="150" width="300" height="120" rx="10"/>
    <text class="s-title" x="170" y="175" text-anchor="middle">Code TOTP ou SMS</text>
    <text class="s-small" x="170" y="200" text-anchor="middle">l'utilisateur recopie 482 913</text>
    <text class="s-small" x="170" y="220" text-anchor="middle">le proxy le rejoue sur le vrai site</text>
    <text class="s-text" x="170" y="252" text-anchor="middle">Session volée</text>
    <rect class="s-ok" x="340" y="150" width="300" height="120" rx="10"/>
    <text class="s-title" x="490" y="175" text-anchor="middle">FIDO2 / clé d'accès</text>
    <text class="s-small" x="490" y="200" text-anchor="middle">la signature inclut le domaine visité :</text>
    <text class="s-small" x="490" y="220" text-anchor="middle">login-durand.example, pas le vrai</text>
    <text class="s-text" x="490" y="252" text-anchor="middle">Rejetée par le vrai site</text>
  </svg>
  <figcaption>Un code recopié par l'utilisateur peut être relayé ; une signature FIDO2, liée cryptographiquement au domaine visité, ne le peut pas.</figcaption>
</figure>
<div class="callout cas"><strong>Cas réel</strong><p>En 2022, un attaquant obtient le mot de passe d'un prestataire d'une grande entreprise de VTC, protégé par une MFA à notification. Il déclenche des dizaines de demandes d'approbation pendant une heure, puis contacte la victime par messagerie en se présentant comme le support informatique : « acceptez la demande pour que cela s'arrête ». La victime accepte. L'attaquant accède au réseau interne, puis trouve dans un partage un script contenant les identifiants d'un outil de gestion des accès à privilèges. Cette technique de <strong>lassitude MFA</strong> (<em>MFA fatigue</em>) a conduit les éditeurs à imposer la correspondance de nombres sur les notifications, ce que Microsoft a fait pour son application Authenticator en 2023. La seconde leçon est tout aussi importante : un secret d'administration ne doit jamais être écrit dans un script.</p></div>
<h3>Où imposer la MFA en priorité</h3>
<ol>
  <li><strong>Tous les accès depuis Internet</strong> : VPN (le serveur VPN interroge un serveur RADIUS, par exemple le serveur NPS de Windows Server avec son extension Entra MFA, ou la solution MFA du constructeur), messagerie et suite collaborative en ligne, portails des prestataires.</li>
  <li><strong>Tous les comptes d'administration</strong>, y compris les consoles d'hyperviseurs, de pare-feu et de sauvegarde, et les comptes d'administration du cloud.</li>
  <li><strong>Les accès aux données sensibles</strong> : banque en ligne, paie, logiciel de comptabilité.</li>
  <li>Puis l'ensemble des ouvertures de session, par exemple avec Windows Hello Entreprise sur les postes.</li>
</ol>
<p>Lorsque l'annuaire local est synchronisé avec Microsoft Entra ID (voir m10-c02), l'authentification dans le cloud peut s'appuyer sur la <strong>synchronisation du hachage de mot de passe</strong> (PHS, une empreinte de l'empreinte est copiée dans le cloud), sur l'<strong>authentification directe</strong> (PTA, un agent installé localement fait valider le mot de passe par un contrôleur de domaine) ou sur la <strong>fédération</strong> (le cloud redirige vers un serveur d'authentification local, AD FS). Microsoft recommande la synchronisation du hachage, la plus simple et la plus résiliente, qui permet aussi de détecter les identifiants apparus dans des fuites. Quelle que soit la méthode, la MFA s'impose côté cloud par les <strong>paramètres de sécurité par défaut</strong>, gratuits, ou par des règles d'<strong>accès conditionnel</strong> (licence Entra ID P1), qui adaptent les exigences au contexte : pays, appareil géré ou non, niveau de risque.</p>
<div class="callout warn"><strong>Piège fréquent : les portes dérobées de la MFA</strong><p>Une MFA bien déployée peut être contournée par les à-côtés : anciens protocoles de messagerie qui n'acceptent qu'un mot de passe (authentification « de base », désormais désactivée par Microsoft pour Exchange Online), comptes exclus « temporairement » des règles d'accès conditionnel, réinitialisation de la MFA accordée par le support sans vérification d'identité, ou ajout d'une nouvelle méthode d'authentification depuis une session volée. Une revue régulière des exclusions et des méthodes enregistrées fait partie de l'exploitation normale.</p></div>
<p>Prévoyez enfin deux <strong>comptes d'urgence</strong> (<em>break glass</em>) pour l'administration du cloud : exclus des règles d'accès conditionnel qui pourraient bloquer tout le monde, protégés par des clés FIDO2 rangées au coffre, jamais utilisés au quotidien, et dont toute connexion déclenche une alerte.</p>

<h2>6. Les comptes à privilèges</h2>
<h3>Séparer les comptes</h3>
<p>Un administrateur dispose de deux comptes au moins : un compte <strong>utilisateur</strong> pour la messagerie, la navigation et la bureautique, et un compte d'<strong>administration</strong> distinct, sans messagerie ni accès Internet, utilisé uniquement pour les tâches d'administration. Chez Transports Durand, c'est le rôle du compte <code>adm.dupont</code>. Cette séparation garantit qu'un courriel piégé ouvert pendant la journée s'exécute avec des droits d'utilisateur, et non avec des droits d'administrateur du domaine.</p>
<h3>Le modèle de niveaux (tiering)</h3>
<p>Le pass-the-hash montre qu'un compte puissant ne doit jamais s'authentifier sur une machine moins protégée que lui. Le <strong>modèle de niveaux</strong> (<em>tiering</em>), recommandé par l'ANSSI pour l'administration de l'Active Directory, formalise cette règle en classant ressources et comptes en trois niveaux :</p>
<figure class="schema">
  <svg viewBox="0 0 660 320" role="img" aria-label="Modèle de niveaux : niveau 0 contrôle de l'identité, niveau 1 serveurs et applications, niveau 2 postes ; les comptes d'un niveau ne se connectent jamais aux machines d'un niveau inférieur">
    <rect class="s-accent" x="30" y="20" width="430" height="74" rx="10"/>
    <text class="s-title" x="245" y="45" text-anchor="middle">Niveau 0 : le contrôle de l'identité</text>
    <text class="s-small" x="245" y="66" text-anchor="middle">SRV-DC01, SRV-DC02, AD CS, synchro Entra,</text>
    <text class="s-small" x="245" y="82" text-anchor="middle">SRV-HV01 (héberge les DC), postes d'admin. dédiés</text>
    <rect class="s-box" x="30" y="122" width="430" height="74" rx="10"/>
    <text class="s-title" x="245" y="147" text-anchor="middle">Niveau 1 : serveurs et applications</text>
    <text class="s-small" x="245" y="168" text-anchor="middle">SRV-FIC01, SRV-LNX01, SRV-SUP01, SRV-SAV01,</text>
    <text class="s-small" x="245" y="184" text-anchor="middle">bases de données, applications métier</text>
    <rect class="s-ok" x="30" y="224" width="430" height="74" rx="10"/>
    <text class="s-title" x="245" y="249" text-anchor="middle">Niveau 2 : postes et utilisateurs</text>
    <text class="s-small" x="245" y="270" text-anchor="middle">PC-SIE-001 à PC-SIE-040, PC-GRE-001 à PC-GRE-010,</text>
    <text class="s-small" x="245" y="286" text-anchor="middle">imprimantes, comptes du support de proximité</text>
    <path class="s-line" d="M490 57 H520 V261 H490"/>
    <polygon class="s-arrow" points="498,256 490,261 498,266"/>
    <text class="s-small" x="530" y="140">Un compte de</text>
    <text class="s-small" x="530" y="158">niveau N ne se</text>
    <text class="s-small" x="530" y="176">connecte JAMAIS</text>
    <text class="s-small" x="530" y="194">à une machine</text>
    <text class="s-small" x="530" y="212">de niveau</text>
    <text class="s-small" x="530" y="230">inférieur</text>
  </svg>
  <figcaption>Le niveau 0 contrôle tout le reste : sa compromission entraîne celle du domaine entier. Ses comptes ne s'utilisent que sur des machines de niveau 0.</figcaption>
</figure>
<ul>
  <li>Les comptes de niveau 0 (membres des <em>Admins du domaine</em>) ne servent qu'à administrer les contrôleurs de domaine et l'autorité de certification, depuis un <strong>poste d'administration dédié</strong>, durci, sans messagerie ni navigation.</li>
  <li>Les comptes de niveau 1 administrent les serveurs, sans droits sur les contrôleurs de domaine.</li>
  <li>Les comptes de niveau 2 (support de proximité, groupe <code>GG_Helpdesk</code>) administrent les postes, sans droits sur les serveurs.</li>
</ul>
<p>Dans une PME, le même technicien intervient à tous les niveaux : il dispose alors d'un compte par niveau (par exemple <code>adm.dupont</code> pour les serveurs et un compte distinct pour le niveau 0), et c'est la <strong>discipline d'usage</strong> qui fait le modèle. Ces interdictions se rendent techniques et ne reposent plus seulement sur la bonne volonté : les droits d'ouverture de session « Interdire l'ouverture de session locale », « Interdire l'ouverture de session par les services Bureau à distance » et « Interdire l'accès à cet ordinateur à partir du réseau », configurés par GPO sur les postes et les serveurs, refusent la connexion des comptes de niveau supérieur.</p>
<p>En complément, le groupe <strong>Protected Users</strong> (« Utilisateurs protégés » sur un système en français) applique à ses membres des protections strictes : NTLM refusé (seul Kerberos est accepté, ce qui rend le pass-the-hash inopérant contre eux), pas de mise en cache des identifiants, pas de délégation, tickets Kerberos de 4 heures. On y place les comptes d'administration, après test, mais jamais les comptes de service ni les comptes d'ordinateur, que ces restrictions empêcheraient de fonctionner.</p>
<div class="callout info"><strong>Les comptes administrateurs locaux et Windows LAPS</strong><p>Le déploiement de Windows LAPS a été présenté en m13-c02. Du point de vue de la gestion des identités, trois points comptent : <strong>qui peut lire</strong> les mots de passe (droit délégué sur l'UO des postes à <code>GG_Helpdesk</code> seulement, celle des serveurs aux administrateurs de niveau 1), la <strong>traçabilité</strong> de chaque lecture (audit de l'accès à l'attribut) et le <strong>renouvellement après usage</strong> (paramètre de GPO « actions post-authentification » : le mot de passe est changé automatiquement, et la session fermée, quelques heures après son utilisation).</p></div>
<pre><code class="lang-powershell"># Déléguer la lecture des mots de passe LAPS des postes du siège au seul support
Set-LapsADReadPasswordPermission -Identity "OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example" -AllowedPrincipals "DURAND&#92;GG_Helpdesk"

# Contrôler qui dispose des droits étendus sur cette UO
Find-LapsADExtendedRights -Identity "OU=Postes,OU=Siege,DC=ad,DC=durand-transports,DC=example"</code></pre>
<h3>Le moindre privilège au quotidien</h3>
<p>Le moindre privilège (voir m13-c01) se décline concrètement :</p>
<ul>
  <li><strong>Déléguer plutôt que promouvoir</strong> : le support réinitialise des mots de passe et déverrouille des comptes par une délégation sur les UO (voir m10-c04), il n'a pas besoin d'être <em>Admins du domaine</em>. Dans Entra ID, on attribue de même des rôles limités (administrateur du support technique, administrateur des utilisateurs) plutôt que celui d'administrateur général (voir m11-c06).</li>
  <li><strong>Limiter dans le temps</strong> : les droits élevés sont accordés pour une intervention puis retirés ; les solutions d'accès à privilèges « juste à temps » (Privileged Identity Management dans Entra ID, bastions d'administration) automatisent cette pratique et journalisent l'usage.</li>
  <li><strong>Réduire les groupes puissants au minimum</strong> : en PME, deux ou trois comptes dans <em>Admins du domaine</em>, aucun compte de service, aucun compte utilisateur ordinaire.</li>
  <li><strong>Utilisateurs sans droits d'administration locale</strong> sur leurs postes (voir m13-c02).</li>
</ul>

<h2>7. La revue des comptes</h2>
<p>Avec le temps, l'annuaire accumule des comptes inutiles et des droits excessifs : stagiaires partis, comptes de test, prestataires dont la mission est terminée, utilisateurs ayant changé de service en conservant leurs anciens groupes. Chacun est une porte potentielle. Une <strong>revue des comptes</strong>, au moins semestrielle et trimestrielle pour les comptes à privilèges, consiste à extraire ces listes et à faire valider chaque compte et chaque appartenance par le responsable concerné.</p>
<pre><code class="lang-powershell"># Comptes utilisateurs activés sans ouverture de session depuis 90 jours
Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object Enabled | Select-Object Name, SamAccountName, LastLogonDate

# Membres (y compris par imbrication) des groupes les plus puissants
Get-ADGroupMember -Identity "Admins du domaine" -Recursive | Select-Object Name, SamAccountName
Get-ADGroupMember -Identity "Administrateurs de l'entreprise" -Recursive | Select-Object Name, SamAccountName

# Comptes activés dont le mot de passe n'expire jamais
Get-ADUser -Filter 'PasswordNeverExpires -eq $true -and Enabled -eq $true' | Select-Object Name, SamAccountName

# Comptes porteurs d'un SPN, candidats au kerberoasting
Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties ServicePrincipalName | Select-Object Name, ServicePrincipalName</code></pre>
<p>Les noms des groupes intégrés dépendent de la langue d'installation du premier contrôleur de domaine (<em>Domain Admins</em> et <em>Enterprise Admins</em> sur un système anglais). L'attribut <code>LastLogonDate</code> n'est répliqué qu'avec un décalage pouvant atteindre une quinzaine de jours : il suffit pour repérer un compte inactif depuis trois mois, pas pour dater une connexion précise. Pour la revue des comptes Linux et des équipements réseau, on liste de même les comptes locaux (<code>getent passwd</code>, membres du groupe <code>sudo</code>), les clés SSH autorisées (voir m03-c06) et les comptes configurés sur chaque équipement.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Dans une PME de négoce, l'audit préalable à une cyberassurance révèle 112 comptes activés pour 64 salariés. Parmi eux : 23 comptes d'anciens salariés, dont un directeur commercial parti chez un concurrent deux ans plus tôt et dont le compte VPN fonctionnait toujours ; un compte « test » membre des <em>Admins du domaine</em>, créé lors de la migration du serveur, avec un mot de passe trivial ; et le compte d'un prestataire de maintenance, utilisé par toute son équipe. Aucune connexion malveillante n'a été trouvée, mais l'assureur a conditionné sa garantie à un plan de remédiation : désactivation immédiate des comptes orphelins, procédure de départ formalisée avec les ressources humaines, comptes nominatifs pour chaque intervenant du prestataire et revue trimestrielle des comptes à privilèges.</p></div>

<h2>8. Le cycle de vie des comptes : arrivée, mutation, départ</h2>
<p>La revue rattrape les oublis ; une procédure de cycle de vie les évite. On parle en anglais de processus <em>joiner, mover, leaver</em>. Sa clé de voûte est un lien formel avec les <strong>ressources humaines</strong> : le service informatique doit être prévenu de chaque arrivée, changement de poste et départ, avec une date, par un canal défini (ticket créé par les RH), et non par hasard au détour d'un couloir.</p>
<pre class="schema">
  ARRIVÉE                         MUTATION                          DÉPART
  ticket RH J-10                  ticket RH à la date d'effet       ticket RH dès la décision
  │                               │                                 │
  ├ compte nominatif créé         ├ ajout des groupes du            ├ jour J, heure de fin : compte
  │ dans l'UO de son service      │ nouveau service                 │ désactivé, sessions révoquées,
  ├ groupes du service (AGDLP)    ├ RETRAIT des groupes de          │ méthodes MFA supprimées
  ├ mot de passe provisoire       │ l'ancien service                ├ déplacé dans OU=Desactives
  │ + enrôlement MFA en personne  ├ revue des accès applicatifs     ├ retrait des groupes, du VPN,
  ├ charte informatique signée    │ (comptabilité, paie)            │ des applications métier
  │ (voir m13-c06)                └ validation du nouveau           ├ boîte aux lettres : transfert
  └ matériel remis et inventorié    responsable                     │ au responsable, durée définie
                                                                    ├ matériel restitué et inventorié
                                                                    ├ secrets partagés connus changés
                                                                    └ suppression après délai fixé
</pre>
<p>Quelques règles méritent d'être soulignées :</p>
<ul>
  <li>Le compte est <strong>désactivé</strong>, pas supprimé, le jour du départ : la suppression efface l'identifiant de sécurité (SID) et rend illisibles certains journaux et droits. Il est supprimé après un délai fixé dans la procédure, une fois les données récupérées.</li>
  <li>Dans un environnement hybride, désactiver le compte local ne coupe pas immédiatement les sessions déjà ouvertes dans le cloud : il faut aussi <strong>révoquer les sessions</strong> en cours depuis le portail Entra ID.</li>
  <li>La <strong>mutation</strong> est l'étape la plus souvent négligée : on ajoute les nouveaux droits sans retirer les anciens, et après trois changements de poste un salarié cumule les accès de trois services.</li>
  <li>Un départ conflictuel (licenciement, fin de période d'essai à l'initiative de l'employeur) se coordonne avec les RH pour que la désactivation intervienne au moment de l'entretien, pas le lendemain.</li>
  <li>Les <strong>prestataires et intérimaires</strong> ont des comptes nominatifs avec une <strong>date d'expiration</strong> correspondant à la fin de leur mission.</li>
</ul>
<p>Pour un départ, avec l'exemple d'un salarié fictif, Marc Roux, du service Commercial :</p>
<pre><code class="lang-powershell"># Désactiver le compte et documenter l'opération
Disable-ADAccount -Identity m.roux
Set-ADUser -Identity m.roux -Description "Départ le 30/11/2026 - ticket RH 2026-1184"

# Retirer toutes les appartenances sauf le groupe principal
Get-ADPrincipalGroupMembership -Identity m.roux | Where-Object Name -ne "Utilisateurs du domaine" | ForEach-Object { Remove-ADGroupMember -Identity $_ -Members m.roux -Confirm:$false }

# Déplacer le compte dans l'UO des comptes désactivés
Get-ADUser -Identity m.roux | Move-ADObject -TargetPath "OU=Desactives,DC=ad,DC=durand-transports,DC=example"

# Compte d'un prestataire : expiration automatique en fin de mission
Set-ADAccountExpiration -Identity presta.lefevre -DateTime "2027-04-01"   # expire le 1er avril à 0 h, donc après le 31 mars ; format ISO</code></pre>
<div class="callout tip"><strong>Astuce de pro</strong><p>Transformez la procédure de départ en liste de contrôle jointe au ticket, cochée et horodatée étape par étape. Le jour où l'on vous demandera, lors d'un litige ou d'un audit, à quelle heure l'accès d'un ancien salarié a été coupé, le ticket répondra. Et l'oubli d'une étape (le compte de l'application de paie, la clé SSH sur un serveur, le code de l'alarme) se verra immédiatement.</p></div>

<h2>Conclusion</h2>
<p>La sécurité des identités repose sur quelques principes simples, difficiles seulement à tenir dans la durée : des mots de passe longs, uniques et non imposés à la rotation, gérés par un gestionnaire ; la MFA partout où l'on accède depuis l'extérieur et pour tous les comptes d'administration, en préférant les méthodes résistantes à l'hameçonnage ; des comptes d'administration séparés, cloisonnés par niveaux pour que la compromission d'un poste ne donne jamais le domaine ; le moindre privilège ; et un cycle de vie des comptes adossé aux ressources humaines, vérifié par des revues régulières. Malgré toutes ces mesures, un incident finira par survenir : le chapitre suivant (m13-c06) présente la manière d'y répondre et le cadre réglementaire qui l'entoure.</p>
`,
  resume: [
    "Identification, authentification et autorisation sont distinctes ; un compte nominatif par personne garantit la traçabilité.",
    "La MFA combine au moins deux facteurs de catégories différentes : connaissance, possession, inhérence.",
    "Les attaques courantes : force brute, pulvérisation, réutilisation d'identifiants, hameçonnage, cassage hors ligne, pass-the-hash et kerberoasting.",
    "NIST SP 800-63B rév. 4 : 15 caractères pour un mot de passe seul, 8 avec MFA, pas de règles de composition, pas de rotation périodique, liste de mots de passe interdits.",
    "CNIL : 80 bits d'entropie pour un mot de passe seul (par exemple 12 caractères de 4 types ou 14 de 3 types) ; renouvellement maintenu pour les comptes à privilèges.",
    "Les stratégies de mot de passe affinées (PSO) s'appliquent à des utilisateurs ou groupes globaux ; la plus petite priorité l'emporte.",
    "Le gestionnaire de mots de passe permet un mot de passe unique par service et ne remplit rien sur un faux domaine.",
    "SMS, TOTP et notifications ne résistent pas à l'hameçonnage par relais ; FIDO2, clés d'accès et Windows Hello Entreprise y résistent car la signature est liée au domaine.",
    "MFA en priorité sur les accès depuis Internet et les comptes d'administration ; attention aux exclusions et aux anciens protocoles.",
    "Modèle de niveaux : un compte de niveau N ne se connecte jamais à une machine de niveau inférieur ; restrictions d'ouverture de session par GPO et groupe Protected Users.",
    "Revue des comptes régulière : inactifs, groupes à privilèges, mots de passe sans expiration, comptes à SPN.",
    "Cycle arrivée, mutation, départ piloté par les RH : désactiver le jour du départ, retirer les anciens droits lors d'une mutation, comptes de prestataires avec date d'expiration."
  ],
  glossaire: [
    { terme: "Authentification", definition: "Preuve de l'identité déclarée, par un ou plusieurs facteurs." },
    { terme: "Autorisation", definition: "Détermination de ce qu'une identité authentifiée a le droit de faire." },
    { terme: "MFA", definition: "Authentification multifacteur : combinaison d'au moins deux facteurs de catégories différentes (connaissance, possession, inhérence)." },
    { terme: "Pulvérisation de mots de passe", definition: "Password spraying : essai de quelques mots de passe courants sur un grand nombre de comptes, pour éviter le verrouillage." },
    { terme: "Credential stuffing", definition: "Réutilisation automatisée d'identifiants volés lors de fuites d'autres services." },
    { terme: "Pass-the-hash", definition: "Authentification NTLM à l'aide de l'empreinte volée d'un mot de passe, sans connaître le mot de passe." },
    { terme: "Kerberoasting", definition: "Demande de tickets de service Kerberos pour des comptes à SPN, puis cassage hors ligne de leur mot de passe." },
    { terme: "Entropie", definition: "Mesure, en bits, du nombre de combinaisons qu'un attaquant devrait essayer pour trouver un mot de passe choisi au hasard." },
    { terme: "PSO", definition: "Password Settings Object : stratégie de mot de passe affinée de l'Active Directory, appliquée à des utilisateurs ou groupes globaux." },
    { terme: "Gestionnaire de mots de passe", definition: "Logiciel qui génère, stocke dans un coffre chiffré et remplit les mots de passe." },
    { terme: "TOTP", definition: "Time-based One-Time Password : code temporaire calculé à partir d'un secret partagé et de l'heure (RFC 6238)." },
    { terme: "FIDO2 / WebAuthn", definition: "Standard d'authentification par paire de clés propre à chaque site, résistant à l'hameçonnage." },
    { terme: "Clé d'accès", definition: "Passkey : identifiant FIDO2 stocké dans un téléphone, un ordinateur ou un gestionnaire, débloqué par biométrie ou PIN." },
    { terme: "AiTM", definition: "Adversary-in-the-middle : hameçonnage par relais en temps réel qui vole aussi le code MFA et le cookie de session." },
    { terme: "Modèle de niveaux", definition: "Tiering : classement des comptes et ressources en niveaux 0, 1 et 2, un compte ne se connectant jamais à un niveau inférieur." },
    { terme: "Protected Users", definition: "Groupe de sécurité de l'Active Directory qui interdit NTLM, la mise en cache et la délégation pour ses membres." },
    { terme: "gMSA", definition: "Group Managed Service Account : compte de service dont l'Active Directory génère et renouvelle le mot de passe." },
    { terme: "Compte d'urgence", definition: "Break glass account : compte d'administration de secours, très protégé, utilisé seulement si les accès normaux sont bloqués." }
  ],
  videos: [
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels sur les stratégies de mot de passe affinées, Windows LAPS, le groupe Protected Users et la MFA Microsoft Entra." },
    { type: "chaine", titre: "Cybermalveillance.gouv.fr", detail: "Courtes vidéos de sensibilisation sur les mots de passe, la double authentification et l'hameçonnage, utilisables pour former les utilisateurs." },
    { type: "recherche", titre: "modèle en tiers Active Directory tiering ANSSI", detail: "Présentation du cloisonnement des comptes d'administration en niveaux 0, 1 et 2." },
    { type: "recherche", titre: "passkey FIDO2 explication résistance phishing", detail: "Fonctionnement des clés d'accès et raison pour laquelle elles résistent à l'hameçonnage." },
    { type: "recherche", titre: "stratégie de mot de passe affinée PSO Active Directory tutoriel", detail: "Création et application d'une PSO dans le Centre d'administration Active Directory." }
  ]
});
