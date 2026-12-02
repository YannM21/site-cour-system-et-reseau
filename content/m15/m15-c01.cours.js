COURSE.registerChapter({
  id: "m15-c01",
  objectifs: [
    "Appliquer une démarche de dépannage structurée en huit étapes, du recueil des symptômes à la documentation",
    "Délimiter le périmètre d'un incident en posant à l'utilisateur des questions ouvertes puis fermées pertinentes",
    "Rechercher systématiquement ce qui a changé avant l'apparition d'une panne, sous Windows et sous Linux",
    "Choisir l'approche de diagnostic adaptée (ascendante, descendante, diviser pour régner, suivre le chemin, comparaison avec un élément sain)",
    "Reconnaître les biais cognitifs qui égarent un dépanneur et s'en protéger",
    "Intervenir sans aggraver la situation : sauvegarde préalable, modification unique, plan de retour arrière",
    "Décider à quel moment escalader un incident et constituer un dossier de transmission exploitable"
  ],
  prerequis: [
    "Modules m01 à m14 du parcours : ce module en fait la synthèse",
    "Chapitre m05-c02 : le modèle OSI",
    "Chapitre m02-c05 : dépannage Windows (démarrage, profils, performances)"
  ],
  cours: `
<h2>Introduction : le dépannage est une compétence, pas un don</h2>
<p>Lorsqu'un utilisateur appelle le support en disant « ça ne marche plus », il ne vous transmet presque aucune information exploitable. Entre cet appel et la résolution, deux techniciens de même niveau technique peuvent mettre dix minutes ou deux jours. La différence ne tient pas à la quantité de commandes connues, mais à la <strong>méthode</strong> : savoir quelles questions poser, dans quel ordre tester, quand s'arrêter pour réfléchir et quand passer la main.</p>
<p>Ce module est la synthèse du parcours. Vous connaissez désormais le matériel (m01), les systèmes Windows et Linux (m02, m03), le scripting (m04), les réseaux (m05 à m08), les services d'infrastructure (m09, m10), la virtualisation (m11), la sauvegarde (m12), la sécurité (m13) et la supervision (m14). Ce chapitre vous apprend à mobiliser ces connaissances de façon ordonnée face à une panne. Le chapitre m15-c02 applique la méthode au réseau couche par couche, m15-c03 présente la boîte à outils, m15-c04 l'organisation du support (ITIL, tickets, communication) et m15-c05 rassemble des études de cas complètes chez Transports Durand.</p>
<p>Un dépanneur efficace raisonne comme un médecin ou un enquêteur : il observe, interroge, formule des hypothèses, les vérifie par des examens ciblés et ne prescrit un traitement qu'une fois le diagnostic posé. Le technicien qui « essaie des choses » au hasard finit parfois par résoudre le problème, mais il ne sait pas pourquoi, ne peut pas l'expliquer, et laisse souvent derrière lui des modifications inutiles qui provoqueront la panne suivante.</p>

<h2>1. Pourquoi une méthode ?</h2>
<p>L'improvisation a trois coûts cachés. D'abord le <strong>temps</strong> : sans fil directeur, on teste plusieurs fois la même chose et on oublie des pistes évidentes. Ensuite les <strong>dégâts collatéraux</strong> : chaque modification faite « pour voir » et non annulée modifie l'état du système ; au bout de six essais, plus personne ne sait quelle était la configuration de départ. Enfin la <strong>perte de connaissance</strong> : un problème résolu par chance reviendra, et personne ne saura comment il a été réglé la première fois.</p>
<p>Une méthode structurée apporte l'inverse : un raisonnement reproductible, des actions traçables, une solution comprise et documentée. Elle permet aussi de transmettre un dossier propre à un collègue si vous devez escalader. Toutes les méthodes publiées (celle de Cisco, celle de CompTIA dans la certification A+, celles des centres de support) se ressemblent : elles décrivent la même démarche scientifique appliquée à l'informatique.</p>

<h2>2. La démarche en huit étapes</h2>
<figure class="schema">
  <svg viewBox="0 0 660 330" role="img" aria-label="Démarche de dépannage en huit étapes : recueillir, délimiter, reproduire, hypothèses, tester, corriger, vérifier, documenter, avec retour aux hypothèses si le test est négatif">
    <rect class="s-accent" x="20" y="30" width="140" height="56" rx="8"/>
    <text class="s-text" x="90" y="54" text-anchor="middle">1. Recueillir</text>
    <text class="s-small" x="90" y="72" text-anchor="middle">les symptômes</text>
    <rect class="s-accent" x="180" y="30" width="140" height="56" rx="8"/>
    <text class="s-text" x="250" y="54" text-anchor="middle">2. Délimiter</text>
    <text class="s-small" x="250" y="72" text-anchor="middle">le périmètre</text>
    <rect class="s-accent" x="340" y="30" width="140" height="56" rx="8"/>
    <text class="s-text" x="410" y="54" text-anchor="middle">3. Reproduire</text>
    <text class="s-small" x="410" y="72" text-anchor="middle">le problème</text>
    <rect class="s-warm" x="500" y="30" width="140" height="56" rx="8"/>
    <text class="s-text" x="570" y="54" text-anchor="middle">4. Formuler</text>
    <text class="s-small" x="570" y="72" text-anchor="middle">des hypothèses</text>
    <rect class="s-warm" x="500" y="160" width="140" height="56" rx="8"/>
    <text class="s-text" x="570" y="184" text-anchor="middle">5. Tester</text>
    <text class="s-small" x="570" y="202" text-anchor="middle">une variable à la fois</text>
    <rect class="s-ok" x="340" y="160" width="140" height="56" rx="8"/>
    <text class="s-text" x="410" y="184" text-anchor="middle">6. Corriger</text>
    <text class="s-small" x="410" y="202" text-anchor="middle">(sauvegarde avant)</text>
    <rect class="s-ok" x="180" y="160" width="140" height="56" rx="8"/>
    <text class="s-text" x="250" y="184" text-anchor="middle">7. Vérifier</text>
    <text class="s-small" x="250" y="202" text-anchor="middle">avec l'utilisateur</text>
    <rect class="s-ok" x="20" y="160" width="140" height="56" rx="8"/>
    <text class="s-text" x="90" y="184" text-anchor="middle">8. Documenter</text>
    <text class="s-small" x="90" y="202" text-anchor="middle">ticket et base</text>
    <path class="s-line-accent" d="M160 58 H180 M320 58 H340 M480 58 H500 M570 86 V160 M500 188 H480 M340 188 H320 M180 188 H160"/>
    <path class="s-line" d="M640 188 H652 V58 H640"/>
    <text class="s-small" x="600" y="128" text-anchor="end">hypothèse infirmée :</text>
    <text class="s-small" x="600" y="144" text-anchor="end">retour à l'étape 4</text>
    <rect class="s-box" x="20" y="260" width="620" height="50" rx="8"/>
    <text class="s-text" x="330" y="282" text-anchor="middle">Tout au long : notes horodatées, communication avec l'utilisateur,</text>
    <text class="s-text" x="330" y="300" text-anchor="middle">limite de temps et décision d'escalade</text>
  </svg>
  <figcaption>La démarche de dépannage : une boucle hypothèse, test, conclusion, encadrée par un recueil soigneux en amont et une vérification suivie de la documentation en aval.</figcaption>
</figure>

<h3>Étape 1 : recueillir les symptômes</h3>
<p>Un symptôme est un fait observable : un message d'erreur exact, un code, un comportement, une heure. « Internet ne marche pas » n'est pas un symptôme, c'est une interprétation de l'utilisateur. Les faits utiles sont : le message affiché (idéalement une capture d'écran), l'application concernée, l'heure de la première apparition, la fréquence (permanent, intermittent, à certaines heures), le poste et le compte utilisés. Consultez aussi ce que les machines savent déjà : journaux d'événements, alertes de la supervision (m14-c04), historique du ticket et des tickets précédents du même utilisateur ou du même poste.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Demandez toujours le message d'erreur <strong>exact</strong>. « Une erreur de réseau » et « Le chemin réseau est introuvable (0x80070035) » ne mènent pas du tout au même endroit. Un code d'erreur se recherche dans la base de connaissances interne, puis dans la documentation de l'éditeur ; une paraphrase ne se recherche pas.</p></div>

<h3>Étape 2 : délimiter le périmètre</h3>
<p>Délimiter, c'est répondre à quatre questions : <strong>qui</strong> est touché, <strong>quoi</strong> ne fonctionne pas, <strong>où</strong> et <strong>depuis quand</strong>. La réponse oriente immédiatement le diagnostic : un seul utilisateur touché désigne son poste ou son compte ; tout un service désigne un élément partagé (un commutateur, un VLAN, une imprimante, un groupe de sécurité) ; toute l'entreprise désigne un élément central (le pare-feu, le DNS, la liaison Internet, un serveur).</p>
<table>
  <thead><tr><th>Constat</th><th>Ce que cela suggère</th><th>Exemple chez Transports Durand</th></tr></thead>
  <tbody>
    <tr><td>Un seul utilisateur, un seul poste</td><td>Le poste, le profil ou le compte</td><td>PC-SIE-012 ne voit plus le lecteur réseau, ses voisins oui</td></tr>
    <tr><td>Un utilisateur sur tous les postes</td><td>Le compte (droits, groupe, mot de passe, profil itinérant)</td><td>j.martin refusé partout sur le partage Comptabilité</td></tr>
    <tr><td>Tous les utilisateurs d'un service ou d'un étage</td><td>Un équipement ou une configuration commune</td><td>Tout le deuxième étage, raccordé à SW-SIE-02, est coupé</td></tr>
    <tr><td>Un site entier</td><td>La liaison, le routeur, le pare-feu du site</td><td>L'agence de Grenoble n'accède plus à aucun serveur du siège</td></tr>
    <tr><td>Tout le monde, une seule application</td><td>Le serveur ou le service de cette application</td><td>Personne n'imprime, mais tout le reste fonctionne</td></tr>
  </tbody>
</table>
<p>Pour délimiter, ne vous contentez pas de la parole d'un utilisateur : vérifiez vous-même. Testez depuis un autre poste, avec un autre compte, vers une autre destination. Chaque test qui fonctionne exclut une partie du système, et c'est précisément ce que l'on cherche.</p>

<h3>Étape 3 : reproduire le problème</h3>
<p>Un problème que l'on sait reproduire est à moitié résolu : on peut observer exactement ce qui se passe, puis vérifier que la correction fonctionne. Demandez à l'utilisateur de refaire la manipulation devant vous ou en prise en main à distance (avec son accord, voir m15-c04). Notez précisément la séquence qui déclenche la panne.</p>
<p>Les problèmes <strong>intermittents</strong> sont les plus difficiles. Il faut alors capturer l'état du système au moment où ils surviennent : activer une journalisation plus détaillée, laisser tourner un ping continu (<code>ping -t</code> sous Windows, <code>ping -D</code> sous Linux, qui horodate chaque réponse) ou une capture Wireshark, demander à l'utilisateur de noter l'heure exacte de chaque occurrence, croiser ces heures avec les journaux et la supervision. Une corrélation temporelle (« la coupure survient chaque jour vers 12 h 30 ») est souvent la clé : sauvegarde planifiée qui sature un lien, renouvellement de bail, tâche planifiée, micro-ondes à côté d'un point d'accès Wi-Fi en 2,4 GHz.</p>

<h3>Étape 4 : formuler des hypothèses</h3>
<p>À partir des faits, listez les causes possibles, puis classez-les selon deux critères : leur <strong>probabilité</strong> (ce qui arrive souvent passe en premier) et la <strong>facilité de les tester</strong> (une vérification de dix secondes passe avant une capture réseau d'une heure). Écrivez-les, même brièvement, dans vos notes : une hypothèse écrite se teste et s'élimine ; une hypothèse gardée en tête revient sans cesse.</p>
<p>Une bonne hypothèse est <strong>réfutable</strong> : elle prédit un résultat observable. « Le DNS ne répond pas » prédit que <code>nslookup srv-fic01</code> échouera alors que <code>ping 10.10.10.20</code> réussira. Si le test donne le résultat inverse, l'hypothèse est éliminée, et c'est un progrès.</p>

<h3>Étape 5 : tester une seule variable à la fois</h3>
<p>C'est la règle d'or. Si vous changez le câble, le port du commutateur et le pilote de la carte réseau en même temps et que tout refonctionne, vous ne savez pas lequel des trois était en cause ; vous avez peut-être même introduit un nouveau défaut qui se manifestera plus tard. Modifiez un seul élément, observez, concluez, puis annulez la modification si elle n'a rien changé avant de passer à la suivante.</p>
<p>Distinguez les tests <strong>non intrusifs</strong> (lire une configuration, consulter un journal, lancer un <code>ping</code>) des tests <strong>intrusifs</strong> (redémarrer un service, modifier une règle, changer un paramètre). Épuisez d'abord les premiers : ils ne coûtent rien et ne risquent rien.</p>

<h3>Étape 6 : corriger</h3>
<p>Une fois la cause identifiée, appliquez la correction la plus simple et la plus sûre, après avoir sauvegardé l'état existant (section 8). Distinguez deux notions qui reviennent en ITIL (m15-c04) : le <strong>contournement</strong> (<em>workaround</em>), qui rétablit le service sans traiter la cause (attribuer une imprimante voisine), et la <strong>résolution</strong>, qui supprime la cause (remplacer l'unité de fusion défaillante). Un contournement est souvent la bonne réponse immédiate, à condition de le dire et de garder le ticket ouvert, ou d'ouvrir un problème, pour la résolution définitive.</p>

<h3>Étape 7 : vérifier</h3>
<p>Le problème n'est résolu que lorsque <strong>l'utilisateur</strong> le confirme, dans ses conditions réelles de travail. « Le ping passe » ne signifie pas que l'application métier fonctionne. Faites refaire la manipulation qui échouait. Vérifiez aussi que la correction n'a rien cassé ailleurs : si vous avez modifié une règle de pare-feu pour un poste, les autres flux fonctionnent-ils toujours ? Si la cause touchait d'autres utilisateurs, prévenez-les ou vérifiez pour eux.</p>

<h3>Étape 8 : documenter</h3>
<p>Renseignez le ticket : symptôme, cause racine, actions effectuées, résultat (m15-c04 détaille la rédaction). Si le problème risque de se reproduire, rédigez ou complétez un article de la base de connaissances. Si la cause est structurelle (un disque qui se remplit chaque mois, un certificat qui expire sans alerte), proposez une mesure de prévention : une sonde de supervision, une tâche planifiée, un changement de procédure. Le dépannage le plus efficace est celui qu'on n'aura plus à faire.</p>

<h2>3. Les questions à poser à l'utilisateur</h2>
<p>L'utilisateur est votre premier témoin. Il ne connaît pas le vocabulaire technique, mais il sait ce qu'il faisait, ce qu'il a vu et ce qui est inhabituel. Commencez par des <strong>questions ouvertes</strong>, qui le laissent raconter, puis resserrez avec des <strong>questions fermées</strong>, qui vérifient un point précis.</p>
<table>
  <thead><tr><th>Objectif</th><th>Questions types</th></tr></thead>
  <tbody>
    <tr><td>Comprendre le symptôme</td><td>« Que se passe-t-il exactement à l'écran ? » « Quel est le message affiché, mot pour mot ? » « Pouvez-vous me faire une capture d'écran ? »</td></tr>
    <tr><td>Situer dans le temps</td><td>« Depuis quand ? » « Cela fonctionnait-il hier ? » « Est-ce permanent ou de temps en temps ? À quelle heure environ ? »</td></tr>
    <tr><td>Délimiter</td><td>« Vos collègues ont-ils le même problème ? » « Et depuis un autre poste ? » « Les autres applications fonctionnent-elles ? »</td></tr>
    <tr><td>Rechercher un changement</td><td>« Avez-vous installé ou mis à jour quelque chose ? » « Votre poste a-t-il redémarré pour des mises à jour ? » « Avez-vous changé de bureau, de câble, de mot de passe ? »</td></tr>
    <tr><td>Mesurer l'impact</td><td>« Pouvez-vous continuer à travailler autrement ? » « Avez-vous une échéance aujourd'hui ? »</td></tr>
    <tr><td>Reproduire</td><td>« Pouvez-vous refaire la manipulation pendant que je regarde ? »</td></tr>
  </tbody>
</table>
<p>Deux précautions. D'abord, ne mettez jamais l'utilisateur en accusation : « Qu'avez-vous fait ? » le pousse à se défendre ; « Qu'est-ce qui a pu changer sur votre poste récemment ? » l'invite à coopérer. Ensuite, vérifiez ses affirmations sans le lui faire sentir. « J'ai déjà redémarré » signifie parfois « j'ai éteint l'écran » ; sous Windows 11, l'arrêt avec le démarrage rapide activé n'est d'ailleurs pas un vrai redémarrage, alors que « Redémarrer » en est un. La durée de fonctionnement affichée dans le Gestionnaire des tâches, onglet Performance, tranche la question.</p>

<h2>4. La question décisive : qu'est-ce qui a changé ?</h2>
<p>Un système qui fonctionnait hier et ne fonctionne plus aujourd'hui a forcément subi un changement. La grande majorité des incidents en entreprise suit une modification : mise à jour, déploiement d'une stratégie de groupe, changement de configuration réseau, renouvellement (ou expiration) d'un certificat, changement de mot de passe, déménagement d'un poste, ajout d'un équipement. Chercher ce changement est souvent le chemin le plus court vers la cause.</p>
<h3>Où chercher le changement</h3>
<ul>
  <li><strong>Le registre des changements</strong> et les tickets récents : une intervention a-t-elle eu lieu cette nuit, cette semaine, sur ce site ? (la gestion des changements est présentée en m15-c04)</li>
  <li><strong>Les mises à jour</strong> installées sur le poste ou le serveur.</li>
  <li><strong>Les journaux</strong> : Observateur d'événements sous Windows, <code>journalctl</code> sous Linux, journaux des équipements réseau.</li>
  <li><strong>Les sauvegardes de configuration</strong> : comparer la configuration actuelle d'un commutateur ou d'un routeur avec celle de la veille révèle instantanément une modification.</li>
  <li><strong>Les échéances</strong> : certificats, licences, mots de passe de comptes de service, abonnements, noms de domaine.</li>
</ul>
<pre><code class="lang-powershell"># Windows : les trois dernières mises à jour installées
Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 3

# Windows : heure du dernier démarrage du système
(Get-CimInstance Win32_OperatingSystem).LastBootUpTime</code></pre>
<pre class="terminal">PS C:&#92;&gt; Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 3

Source        Description      HotFixID      InstalledBy          InstalledOn
------        -----------      --------      -----------          -----------
PC-SIE-012    Security Update  KB5072301     NT AUTHORITY&#92;SYSTEM  12/11/2026 00:00:00
PC-SIE-012    Update           KB5071884     NT AUTHORITY&#92;SYSTEM  12/11/2026 00:00:00
PC-SIE-012    Security Update  KB5066790     NT AUTHORITY&#92;SYSTEM  15/10/2026 00:00:00</pre>
<pre><code class="lang-bash"># Linux (Debian) : paquets installés ou mis à jour récemment
grep -E " (install|upgrade) " /var/log/dpkg.log | tail -n 5

# Linux : redémarrages récents et journal depuis hier
journalctl --list-boots | tail -n 3
journalctl --since yesterday -p warning</code></pre>
<p>Les numéros de mise à jour (KB) affichés ici sont des exemples. Retenez le raisonnement : si la panne est apparue le 13 novembre au matin et que des mises à jour ont été installées le 12, elles deviennent une hypothèse prioritaire, sans être pour autant coupables d'office (une coïncidence temporelle n'est pas une preuve). La gestion des mises à jour Windows est étudiée en m02-c04, celle des paquets Debian en m03-c04.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un lundi matin chez Transports Durand, le service Exploitation ne parvient plus à se connecter à l'application de suivi des tournées, hébergée sur SRV-LNX01, alors que tous les autres services fonctionnent. Le technicien de garde commence par vérifier le serveur, le réseau et le pare-feu : tout répond. En consultant le registre des changements, il découvre qu'adm.dupont a appliqué vendredi soir une nouvelle stratégie de groupe désactivant les anciennes versions de TLS sur les postes. L'application, ancienne, n'acceptait que TLS 1.0. Le contournement immédiat consiste à exclure temporairement le groupe Exploitation de la stratégie ; la résolution, à mettre à jour l'application. Une heure de recherche aurait été évitée en posant la question « qu'est-ce qui a changé ? » dès la première minute.</p></div>

<h2>5. Les approches de diagnostic</h2>
<p>Une fois le périmètre délimité, il faut choisir par où commencer. Cinq approches classiques existent ; le technicien expérimenté passe de l'une à l'autre selon les indices.</p>
<pre class="schema">
  Ascendante (bottom-up)      Descendante (top-down)      Diviser pour régner
  ----------------------      ----------------------      -------------------
  7 Application   ▲           7 Application   │           7 Application
  6 Présentation  │           6 Présentation  │           6 Présentation
  5 Session       │           5 Session       │           5 Session
  4 Transport     │           4 Transport     │           4 Transport  ◄─ on commence
  3 Réseau        │           3 Réseau        │           3 Réseau     ◄─ au milieu
  2 Liaison       │           2 Liaison       │           2 Liaison         puis on monte
  1 Physique   départ         1 Physique      ▼           1 Physique        ou on descend
  On part du câble.           On part de l'application.   Un ping décide du sens.
</pre>
<h3>L'approche ascendante (bottom-up)</h3>
<p>On part de la couche physique du modèle OSI (m05-c02) et on remonte : câble et voyants, puis liaison (VLAN, adresse MAC), puis adressage IP, puis transport, puis application. Elle est exhaustive et rassurante, idéale quand on soupçonne un problème matériel ou de raccordement (un poste qui vient d'être déménagé). Son défaut est sa lenteur lorsque la panne se situe en haut de la pile.</p>
<h3>L'approche descendante (top-down)</h3>
<p>On part de l'application et on descend. Elle convient quand les couches basses fonctionnent manifestement (l'utilisateur navigue sur Internet mais une seule application échoue) : inutile de vérifier le câble d'un poste qui charge des pages web.</p>
<h3>Diviser pour régner (divide and conquer)</h3>
<p>On commence au milieu, généralement à la couche 3 avec un <code>ping</code>. S'il réussit, les couches 1 à 3 fonctionnent : on cherche au-dessus. S'il échoue, on cherche en dessous. C'est l'approche la plus rapide en moyenne, et la plus utilisée en pratique ; le chapitre m15-c02 la développe pour le réseau.</p>
<h3>Suivre le chemin (follow the path)</h3>
<p>On suit le trajet réel des données, équipement par équipement : poste, prise murale, commutateur d'accès, routeur, pare-feu, serveur. À chaque étape, on vérifie que le flux arrive et repart. C'est l'approche naturelle pour un problème entre deux sites ou à travers un pare-feu : la commande <code>tracert</code> et les journaux du pare-feu indiquent où le chemin s'interrompt.</p>
<h3>La comparaison avec un élément sain</h3>
<p>On compare l'élément en panne avec un élément identique qui fonctionne : deux postes du même service, deux ports du même commutateur, deux comptes du même groupe. Toute différence de configuration est suspecte. Cette approche est redoutablement efficace et ne demande pas de comprendre d'emblée tout le système. Sa variante matérielle est la <strong>substitution</strong> : on remplace l'élément suspect (câble, écran, alimentation, poste entier) par un élément réputé bon.</p>
<table>
  <thead><tr><th>Situation</th><th>Approche conseillée</th></tr></thead>
  <tbody>
    <tr><td>Poste déménagé ou nouveau câblage</td><td>Ascendante</td></tr>
    <tr><td>Une seule application en échec, le reste fonctionne</td><td>Descendante</td></tr>
    <tr><td>Panne réseau sans indice particulier</td><td>Diviser pour régner (commencer par un <code>ping</code>)</td></tr>
    <tr><td>Problème entre deux sites ou à travers un pare-feu</td><td>Suivre le chemin</td></tr>
    <tr><td>Un poste en panne parmi d'autres identiques qui fonctionnent</td><td>Comparaison avec un élément sain</td></tr>
  </tbody>
</table>
<div class="callout tip"><strong>Astuce de pro</strong><p>Pour comparer deux configurations Windows, exportez-les dans des fichiers puis utilisez <code>Compare-Object (Get-Content poste-sain.txt) (Get-Content poste-panne.txt)</code>. Par exemple, <code>gpresult /r</code> sur les deux postes révèle immédiatement qu'un poste ne reçoit pas une stratégie de groupe (m10-c05). Sous Linux, <code>diff</code> joue le même rôle pour deux fichiers de configuration.</p></div>

<h2>6. Le rasoir d'Ockham : commencer par le simple et le fréquent</h2>
<p>Le rasoir d'Ockham est un principe de raisonnement attribué au philosophe Guillaume d'Ockham : entre plusieurs explications, préférez celle qui fait le moins d'hypothèses. Appliqué au dépannage : <strong>cherchez d'abord les causes simples et fréquentes</strong>. Les médecins ont un adage équivalent : « quand vous entendez des bruits de sabots, pensez à des chevaux, pas à des zèbres ».</p>
<p>Avant de soupçonner un bogue du noyau ou une attaque sophistiquée, vérifiez les causes banales qui représentent l'essentiel des appels au support : câble débranché ou mal enfiché, appareil éteint, Wi-Fi désactivé, mode avion, verrouillage du compte, mot de passe expiré, disque plein, papier ou toner manquant, mauvais réseau Wi-Fi (le réseau invités au lieu du réseau interne), cache du navigateur, heure du poste décalée. Ces vérifications prennent quelques secondes.</p>
<p>Le rasoir d'Ockham guide l'ordre des tests ; il ne dispense pas de conclure sur des faits. Une cause rare reste possible : si toutes les hypothèses simples sont éliminées par des tests, il faut accepter d'aller chercher plus loin.</p>

<h2>7. Les biais cognitifs du dépanneur</h2>
<p>Le cerveau humain prend des raccourcis qui sont utiles au quotidien mais trompeurs face à une panne. Les connaître permet de s'en méfier.</p>
<table>
  <thead><tr><th>Biais</th><th>Manifestation en dépannage</th><th>Parade</th></tr></thead>
  <tbody>
    <tr><td>Biais de confirmation</td><td>On ne retient que les indices qui confirment l'hypothèse favorite et on ignore ceux qui la contredisent</td><td>Chercher activement le test qui pourrait réfuter l'hypothèse</td></tr>
    <tr><td>Ancrage</td><td>Le premier diagnostic, souvent celui de l'utilisateur ou du collègue (« c'est le réseau »), oriente toute la recherche</td><td>Repartir des faits observés, pas des interprétations</td></tr>
    <tr><td>Disponibilité</td><td>On pense à la panne rencontrée la semaine dernière parce qu'elle est fraîche en mémoire</td><td>Lister plusieurs hypothèses avant d'en tester une</td></tr>
    <tr><td>Coût irrécupérable (sunk cost)</td><td>Après deux heures sur une piste, on refuse de l'abandonner</td><td>Fixer une limite de temps par piste ; demander un regard extérieur</td></tr>
    <tr><td>Excès de confiance</td><td>« J'ai vérifié, ce n'est pas le câble » alors qu'on a seulement regardé le voyant</td><td>Distinguer ce qui a été testé de ce qui a été supposé</td></tr>
    <tr><td>Corrélation prise pour une cause</td><td>« Le problème est apparu après la mise à jour, donc c'est la mise à jour »</td><td>Prouver le lien : désinstaller sur un poste test, comparer avec un poste non mis à jour</td></tr>
  </tbody>
</table>
<p>Le meilleur remède contre tous ces biais est simple : <strong>écrire</strong>. Notez ce que vous avez testé, comment, et le résultat obtenu. Une hypothèse « vérifiée » sans test écrit n'est pas vérifiée. Expliquer le problème à voix haute à un collègue, même s'il ne dit rien, fait aussi apparaître les trous du raisonnement : les développeurs appellent cela la méthode du canard en plastique.</p>
<div class="callout cas"><strong>Cas réel</strong><p>À l'agence de Grenoble, PC-GRE-004 perd le réseau plusieurs fois par jour. Le technicien, qui a traité la veille un problème de pilote de carte réseau, est convaincu qu'il s'agit du même défaut : il réinstalle le pilote, puis une version plus ancienne, puis désactive l'économie d'énergie de la carte. Trois heures plus tard, rien n'a changé. Un collègue applique la comparaison avec un élément sain : il branche le poste sur la prise de PC-GRE-005, qui ne présente aucun souci. Le problème disparaît. Le câble de brassage de la prise d'origine, écrasé par un pied de bureau, présentait un faux contact. Le biais de disponibilité avait orienté le premier technicien vers la panne de la veille ; l'approche ascendante ou la substitution auraient trouvé la cause en dix minutes.</p></div>

<h2>8. Éviter d'aggraver la situation</h2>
<p>Le premier principe du dépanneur est celui du médecin : <em>d'abord, ne pas nuire</em>. Une intervention maladroite peut transformer un incident gênant en catastrophe : perte de données, panne étendue à tout un site, preuves d'une intrusion effacées.</p>
<h3>Sauvegarder avant de modifier</h3>
<ul>
  <li>Avant de modifier un fichier de configuration Linux : <code>sudo cp /etc/ssh/sshd_config /etc/ssh/sshd_config.2026-11-14.bak</code>.</li>
  <li>Avant de modifier un commutateur ou un routeur Cisco : copier la configuration en cours vers un serveur TFTP ou au moins l'afficher et l'enregistrer dans le ticket (<code>show running-config</code>).</li>
  <li>Avant de modifier le registre Windows : exporter la clé concernée (m02-c04).</li>
  <li>Avant une opération risquée sur une machine virtuelle : prendre un instantané (snapshot), en sachant qu'il ne remplace pas une sauvegarde et qu'il doit être supprimé ensuite (m11-c04).</li>
  <li>Avant toute intervention sur des données : vérifier qu'une sauvegarde récente et restaurable existe (m12-c04).</li>
</ul>
<h3>Prévoir le retour arrière</h3>
<p>Avant d'appliquer une correction, posez-vous la question : « Si cela empire, comment reviens-je à l'état précédent, et combien de temps cela prend-il ? » Sur un équipement distant, une erreur de configuration peut vous couper l'accès : sur Cisco IOS, la commande <code>reload in 10</code> programme un redémarrage dans dix minutes, qui restaurera la configuration de démarrage si vous perdez la main ; une fois la modification validée, <code>reload cancel</code> annule ce redémarrage. Ne sauvegardez la configuration (<code>copy running-config startup-config</code>) qu'après vérification.</p>
<pre><code class="lang-cisco">SW-SIE-01# reload in 10
SW-SIE-01# configure terminal
SW-SIE-01(config)# interface GigabitEthernet0/1
SW-SIE-01(config-if)# switchport trunk allowed vlan add 30
SW-SIE-01(config-if)# end
SW-SIE-01# show interfaces trunk
SW-SIE-01# reload cancel
SW-SIE-01# copy running-config startup-config</code></pre>
<h3>Préserver les preuves</h3>
<p>Si l'incident présente le moindre signe de compromission (comptes inconnus, chiffrement de fichiers, trafic inhabituel), ne réinstallez pas, n'effacez pas les journaux et n'éteignez pas la machine sans consigne : isolez-la du réseau (débrancher le câble ou désactiver le port) et escaladez immédiatement selon la procédure de réponse à incident (m13-c06). Un redémarrage efface la mémoire vive, qui contient des preuves précieuses.</p>
<h3>Le redémarrage : utile, mais pas un diagnostic</h3>
<p>Redémarrer règle beaucoup de problèmes passagers et reste un réflexe légitime en support de premier niveau. Mais il efface l'état du système : processus bloqués, consommation mémoire, connexions ouvertes. Avant de redémarrer un serveur, relevez ce qui peut l'être (processus les plus gourmands, journaux, captures d'écran) ; sinon, le problème reviendra et vous n'aurez rien appris. Et sur un serveur en production, un redémarrage s'annonce et se planifie.</p>
<div class="callout warn"><strong>Piège</strong><p>Les droits d'administrateur ne doivent pas servir à « essayer ». Utilisez votre compte d'administration (chez Transports Durand, adm.dupont pour l'administrateur, distinct du compte utilisateur) uniquement pour l'action nécessaire, au moment où elle est nécessaire, et jamais pour contourner une règle de sécurité sans validation (désactiver l'antivirus ou le pare-feu « pour voir »). Une désactivation oubliée devient une faille.</p></div>

<h2>9. Savoir escalader</h2>
<p>Escalader, c'est transmettre l'incident à un niveau de support plus compétent ou mieux habilité (N2, N3, éditeur, opérateur ; les niveaux sont détaillés en m15-c04). Ce n'est ni un échec ni un abandon : c'est une décision professionnelle. Le technicien qui garde pour lui un incident qu'il ne sait pas résoudre fait perdre du temps à l'utilisateur et à l'entreprise.</p>
<h3>Quand escalader</h3>
<ul>
  <li>La limite de temps fixée pour le niveau de support est atteinte sans piste sérieuse.</li>
  <li>La correction exige des droits ou un accès que vous n'avez pas (configuration du pare-feu, contrôleur de domaine, contrat avec l'opérateur).</li>
  <li>L'impact est important et croissant (plusieurs services touchés, activité arrêtée) : il faut alerter tôt, même si vous continuez à chercher.</li>
  <li>Une suspicion d'incident de sécurité apparaît : l'escalade est immédiate.</li>
  <li>Le problème relève d'un fournisseur : matériel sous garantie, logiciel d'un éditeur, liaison d'un opérateur.</li>
</ul>
<h3>Comment escalader</h3>
<p>Un bon dossier d'escalade permet au niveau suivant de reprendre exactement là où vous vous êtes arrêté, sans reposer les mêmes questions à l'utilisateur. Il contient : les symptômes exacts, le périmètre (qui, quoi, où, depuis quand), l'impact, les tests effectués <strong>avec leurs résultats</strong>, les hypothèses éliminées, les modifications faites (et annulées ou non), les éléments joints (captures, extraits de journaux). Écrivez « ping 10.10.10.20 depuis PC-SIE-012 : réponse en 1 ms ; nslookup srv-fic01 : délai d'attente dépassé » et non « j'ai testé le réseau, ça a l'air bon ».</p>

<h2>10. Gérer son temps</h2>
<p>Le temps est une ressource du dépannage au même titre que les outils. Trois principes aident à l'utiliser correctement.</p>
<ul>
  <li><strong>Fixer une limite de temps (timebox)</strong> : avant de commencer, décidez combien de temps vous accordez à une piste (par exemple 20 minutes au premier niveau). À l'échéance, faites le point : continuer avec une nouvelle piste, mettre en place un contournement ou escalader.</li>
  <li><strong>Rétablir le service d'abord</strong> : quand l'utilisateur est bloqué, un contournement rapide (un poste de prêt, une imprimante voisine, un accès par le webmail) passe avant la recherche de la cause racine, qui peut se poursuivre ensuite sans pression.</li>
  <li><strong>Prioriser les tickets</strong> selon l'impact et l'urgence, et non selon l'ordre d'arrivée ou l'insistance de l'utilisateur (la matrice de priorité est présentée en m15-c04).</li>
</ul>
<pre class="schema">
  Début de l'incident
        │
        ▼
  Utilisateur bloqué ? ──oui──► Contournement immédiat (poste de prêt, autre imprimante)
        │ non                          │
        ▼                              ▼
  Diagnostic, piste 1 (timebox 20 min) ◄┘
        │
  Cause trouvée ? ──oui──► Corriger, vérifier, documenter
        │ non
        ▼
  Nouvelle piste sérieuse ? ──oui──► Nouvelle timebox
        │ non
        ▼
  Escalader avec un dossier complet, informer l'utilisateur
</pre>
<p>Tenez l'utilisateur informé, même quand vous n'avez rien de nouveau : « Je n'ai pas encore trouvé, je vous rappelle avant 11 h » est infiniment préférable au silence. Un utilisateur informé est patient ; un utilisateur sans nouvelles rappelle, relance son responsable et perd confiance dans le support.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Un mardi à 8 h 40, la comptable de Transports Durand signale que son poste PC-SIE-026 ne démarre plus : écran bleu en boucle. Elle doit transmettre les fichiers de paie à l'expert-comptable avant midi. Le technicien applique la gestion du temps : il lui installe en dix minutes un poste de prêt, ouvre sa session (son profil et ses documents sont sur SRV-FIC01 grâce à la redirection de dossiers) et vérifie avec elle l'accès au logiciel de paie. L'activité est rétablie à 9 h. Il diagnostique ensuite tranquillement le poste en panne : le journal système, consulté depuis l'environnement de récupération, montre des erreurs de disque ; l'outil du constructeur confirme un SSD défaillant. Sans contournement, la recherche de la cause aurait occupé la matinée et la paie aurait été en retard.</p></div>

<h2>Conclusion</h2>
<p>Le dépannage méthodique repose sur une démarche simple mais exigeante : recueillir des faits, délimiter le périmètre, reproduire, formuler des hypothèses réfutables, tester une seule variable à la fois, corriger prudemment, vérifier avec l'utilisateur et documenter. La question « qu'est-ce qui a changé ? », la comparaison avec un élément sain et le rasoir d'Ockham accélèrent considérablement la recherche ; la connaissance de vos propres biais vous évite de tourner en rond. Enfin, un bon technicien sait se protéger (sauvegarde, retour arrière, preuves), gérer son temps et escalader au bon moment. Le chapitre suivant (m15-c02) applique cette méthode au cas le plus fréquent : la panne réseau, couche par couche.</p>
`,
  resume: [
    "Le dépannage suit huit étapes : recueillir les symptômes, délimiter, reproduire, formuler des hypothèses, tester, corriger, vérifier, documenter.",
    "Un symptôme est un fait observable (message exact, heure, fréquence), pas l'interprétation de l'utilisateur.",
    "Délimiter le périmètre (qui, quoi, où, depuis quand) désigne immédiatement le type d'élément en cause : poste, compte, équipement partagé ou élément central.",
    "La question « qu'est-ce qui a changé ? » est souvent le chemin le plus court vers la cause : mises à jour, GPO, configuration, certificats, mots de passe.",
    "Une hypothèse utile est réfutable : elle prédit un résultat de test observable.",
    "On ne modifie qu'une variable à la fois et on annule une modification sans effet avant de passer à la suivante.",
    "Approches : ascendante, descendante, diviser pour régner (souvent à partir d'un ping), suivre le chemin, comparaison avec un élément sain et substitution.",
    "Le rasoir d'Ockham invite à tester d'abord les causes simples et fréquentes, sans exclure ensuite les causes rares.",
    "Les biais de confirmation, d'ancrage, de disponibilité et de coût irrécupérable égarent le dépanneur ; écrire ce qui a été réellement testé est la meilleure parade.",
    "Avant toute modification : sauvegarde, plan de retour arrière, et en cas de suspicion d'intrusion, préservation des preuves et escalade immédiate.",
    "Escalader est une décision professionnelle ; le dossier transmis contient les tests effectués et leurs résultats.",
    "Une limite de temps par piste et le principe « rétablir le service d'abord » structurent la gestion du temps."
  ],
  glossaire: [
    { terme: "Symptôme", definition: "Fait observable et vérifiable lié à une panne : message d'erreur exact, comportement, heure, fréquence." },
    { terme: "Périmètre", definition: "Étendue d'un incident : utilisateurs, postes, sites et services touchés, et date d'apparition." },
    { terme: "Hypothèse réfutable", definition: "Cause supposée qui prédit un résultat de test observable, et peut donc être confirmée ou éliminée." },
    { terme: "Cause racine", definition: "Cause première d'un incident, dont la suppression empêche sa réapparition (root cause)." },
    { terme: "Contournement", definition: "Solution temporaire qui rétablit le service sans supprimer la cause du problème (workaround)." },
    { terme: "Approche ascendante", definition: "Diagnostic qui part de la couche physique du modèle OSI et remonte vers l'application (bottom-up)." },
    { terme: "Approche descendante", definition: "Diagnostic qui part de l'application et descend vers la couche physique (top-down)." },
    { terme: "Diviser pour régner", definition: "Diagnostic qui commence par un test au milieu de la pile (souvent un ping) pour savoir s'il faut chercher au-dessus ou en dessous." },
    { terme: "Suivre le chemin", definition: "Diagnostic qui vérifie le passage du flux sur chaque équipement entre la source et la destination (follow the path)." },
    { terme: "Substitution", definition: "Remplacement d'un élément suspect par un élément réputé fonctionnel pour confirmer ou infirmer sa responsabilité." },
    { terme: "Rasoir d'Ockham", definition: "Principe qui privilégie l'explication la plus simple ; en dépannage, tester d'abord les causes simples et fréquentes." },
    { terme: "Biais de confirmation", definition: "Tendance à ne retenir que les indices qui confirment l'hypothèse que l'on privilégie." },
    { terme: "Ancrage", definition: "Biais qui fait accorder trop de poids à la première information reçue, par exemple le diagnostic de l'utilisateur." },
    { terme: "Escalade", definition: "Transmission d'un incident à un niveau de support plus compétent ou mieux habilité, avec un dossier complet." },
    { terme: "Timebox", definition: "Limite de temps fixée à l'avance pour une piste de diagnostic, au terme de laquelle on fait le point." },
    { terme: "Retour arrière", definition: "Procédure prévue avant une modification pour revenir à l'état antérieur si elle échoue (rollback)." }
  ],
  videos: [
    { type: "recherche", titre: "méthodologie de dépannage informatique étapes", detail: "Présentations de la démarche structurée de résolution de problèmes appliquée au support informatique." },
    { type: "recherche", titre: "troubleshooting méthode OSI bottom-up top-down divide and conquer", detail: "Comparaison des approches de diagnostic réseau, souvent présentées dans les préparations au CCNA." },
    { type: "chaine", titre: "Formip", detail: "Formations réseau en français ; rechercher les vidéos de dépannage et de méthodologie CCNA." },
    { type: "recherche", titre: "biais cognitifs prise de décision explication", detail: "Comprendre le biais de confirmation, l'ancrage et le coût irrécupérable, transposables au diagnostic." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels Windows et Linux en français, utiles pour retrouver les commandes de diagnostic évoquées dans le chapitre." }
  ]
});
