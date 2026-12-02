COURSE.registerChapter({
  id: "m15-c04",
  objectifs: [
    "Distinguer selon ITIL 4 un incident, une demande de service, un problème et un changement, et nommer la pratique qui traite chacun",
    "Décrire l'organisation d'un centre de support en niveaux (N0 à N3) et choisir entre escalade fonctionnelle et escalade hiérarchique",
    "Calculer la priorité d'un ticket à partir de son impact et de son urgence, et la rapprocher des engagements d'un SLA",
    "Rédiger un ticket, une note de suivi et une clôture exploitables, puis un article de base de connaissances",
    "Conduire un échange téléphonique ou écrit professionnel, y compris avec un utilisateur mécontent",
    "Réaliser une prise en main à distance dans le respect du consentement de l'utilisateur et des règles de sécurité"
  ],
  prerequis: [
    "Chapitre m15-c01 : méthodologie de dépannage (contournement, escalade, gestion du temps)",
    "Chapitre m13-c01 : principes de sécurité et panorama des menaces (ingénierie sociale)",
    "Chapitre m14-c04 : alertes et tableaux de bord"
  ],
  cours: `
<h2>Introduction : la technique ne suffit pas</h2>
<p>Un technicien brillant qui ne consigne rien, ne rappelle jamais et répond sèchement au téléphone sera perçu comme un mauvais technicien. À l'inverse, un technicien de niveau moyen qui reformule le problème, annonce un délai, le respecte et documente proprement chaque intervention gagne rapidement la confiance des utilisateurs et de sa hiérarchie. Le support informatique est un <strong>service</strong> : il se juge autant sur la façon dont il traite les demandes que sur les solutions techniques qu'il apporte.</p>
<p>Les chapitres m15-c01 à m15-c03 vous ont donné la méthode et les outils du diagnostic. Ce chapitre présente le cadre dans lequel ce diagnostic s'exerce en entreprise : le référentiel ITIL, l'organisation du support en niveaux, la priorisation, les outils de gestion de tickets, la rédaction, la base de connaissances et la communication avec l'utilisateur. Chez Transports Durand, le service Informatique compte deux personnes, dont l'administrateur adm.dupont ; il gère les demandes des 50 salariés du siège de Lyon et de l'agence de Grenoble avec l'outil libre GLPI. Une petite équipe a encore plus besoin d'organisation qu'une grande : elle n'a aucune marge pour perdre du temps.</p>

<h2>1. ITIL 4 : un vocabulaire commun</h2>
<p><strong>ITIL</strong> (<em>Information Technology Infrastructure Library</em>) est un recueil de bonnes pratiques de gestion des services informatiques, né au Royaume-Uni à la fin des années 1980 et aujourd'hui détenu par la société PeopleCert. Sa version 4, publiée à partir de 2019, est la référence des certifications ITIL Foundation encore très demandées dans les offres d'emploi de support. ITIL n'est ni une norme obligatoire ni un logiciel : c'est un cadre que chaque organisation adapte à sa taille. Une PME n'applique pas ITIL à la lettre, mais elle en adopte presque toujours le vocabulaire, que vous retrouverez dans tous les outils de ticketing.</p>
<p>ITIL 4 décrit l'informatique comme un système qui crée de la <strong>valeur</strong> pour ses utilisateurs, et rassemble les savoir-faire en 34 <strong>pratiques</strong> (les versions précédentes parlaient de « processus »). Quatre d'entre elles structurent le quotidien d'un technicien de support, auxquelles s'ajoute celle du centre de services (<em>service desk</em>), le point de contact unique des utilisateurs.</p>

<h3>Les quatre objets à ne pas confondre</h3>
<table>
  <thead><tr><th>Objet</th><th>Définition</th><th>Pratique ITIL 4</th><th>Exemple chez Transports Durand</th></tr></thead>
  <tbody>
    <tr><td><strong>Incident</strong></td><td>Interruption non planifiée d'un service, ou baisse de sa qualité</td><td>Gestion des incidents</td><td>L'imprimante de l'Exploitation n'imprime plus ; j.martin ne peut pas ouvrir le logiciel de paie</td></tr>
    <tr><td><strong>Demande de service</strong></td><td>Demande d'un utilisateur pour quelque chose de prévu, qui n'est pas une panne</td><td>Gestion des demandes de service</td><td>Créer le compte d'un nouvel arrivant ; installer un second écran ; donner l'accès au partage Commercial à l.petit</td></tr>
    <tr><td><strong>Problème</strong></td><td>Cause, réelle ou potentielle, d'un ou plusieurs incidents</td><td>Gestion des problèmes</td><td>Pourquoi le Wi-Fi de l'entrepôt décroche-t-il tous les jours vers 14 h ?</td></tr>
    <tr><td><strong>Changement</strong></td><td>Ajout, modification ou suppression de tout élément pouvant affecter les services</td><td>Habilitation des changements (<em>change enablement</em>)</td><td>Mettre à jour le micrologiciel de FW-SIE-01 ; déployer une nouvelle GPO</td></tr>
  </tbody>
</table>
<p>Distinguer incident et demande n'est pas une coquetterie : les deux ne suivent pas le même circuit. Un incident se traite le plus vite possible pour rétablir le service ; une demande suit un circuit standard, souvent avec une validation (un responsable approuve l'accès à un partage), et un délai annoncé à l'avance. Mélanger les deux fausse les statistiques et fait passer une installation de logiciel avant une panne bloquante.</p>
<h3>Incident et problème : rétablir, puis comprendre</h3>
<p>La gestion des incidents vise à <strong>rétablir le service</strong> au plus vite, au besoin par un contournement (m15-c01). La gestion des problèmes vise à <strong>supprimer la cause</strong> pour que les incidents ne se reproduisent plus. Quand trois utilisateurs appellent pour la même coupure Wi-Fi, on ouvre trois incidents (ou un incident principal auquel on rattache les autres), et un seul problème. Tant que la cause est connue mais pas encore corrigée, le problème devient une <strong>erreur connue</strong> (<em>known error</em>) : elle est documentée avec son contournement, afin que le niveau 1 l'applique immédiatement au prochain appel au lieu de rechercher la cause à nouveau.</p>
<h3>Les changements</h3>
<p>Une grande partie des incidents suit une modification (m15-c01 : « qu'est-ce qui a changé ? »). La gestion des changements existe pour limiter ce risque. ITIL distingue trois types :</p>
<ul>
  <li><strong>Changement standard</strong> : préautorisé, à faible risque, réalisé selon une procédure éprouvée (créer un compte, installer un logiciel du catalogue). Aucune validation au cas par cas.</li>
  <li><strong>Changement normal</strong> : évalué et approuvé avant réalisation. La demande (RFC, <em>Request for Change</em>) précise l'objectif, le risque, l'impact, la date, le plan de mise en œuvre, le <strong>plan de retour arrière</strong> et les tests de vérification. Dans une grande organisation, un comité (CAB, <em>Change Advisory Board</em>) l'examine ; chez Transports Durand, c'est le responsable informatique qui valide, après avis de la direction si l'activité est concernée.</li>
  <li><strong>Changement urgent</strong> : nécessaire pour corriger un incident majeur ou une faille exploitée ; il suit un circuit d'approbation accéléré mais reste documenté, après coup si nécessaire.</li>
</ul>
<p>Tout changement est consigné dans le <strong>registre des changements</strong> (dans GLPI, l'objet « Changement ») et planifié, si possible, dans une <strong>fenêtre de maintenance</strong> annoncée aux utilisateurs : chez Transports Durand, le mardi de 19 h à 21 h, en dehors des départs de tournées. C'est ce registre qui permet au technicien de garde de répondre en une minute à la question « qu'est-ce qui a changé hier soir ? ».</p>
<div class="callout info"><strong>À savoir</strong><p>ITIL 4 a renommé la pratique « gestion des changements » d'abord en « contrôle des changements » (<em>change control</em>, 2019), puis en « habilitation des changements » (<em>change enablement</em>, mise à jour de 2023), pour souligner qu'elle doit permettre les changements utiles et non les freiner. Dans les outils et dans les équipes, l'expression « gestion des changements » reste la plus employée.</p></div>

<h2>2. L'organisation du support en niveaux</h2>
<p>Les demandes sont traitées par des niveaux successifs de compétence croissante. Le principe : résoudre chaque demande au niveau le plus bas possible, et n'escalader que ce qui le nécessite.</p>
<figure class="schema">
  <svg viewBox="0 0 680 330" role="img" aria-label="Niveaux de support : N0 libre-service, N1 centre de services, N2 support technique spécialisé, N3 experts, fournisseurs externes ; escalade fonctionnelle vers le haut">
    <rect class="s-box" x="20" y="250" width="460" height="56" rx="8"/>
    <text class="s-text" x="250" y="274" text-anchor="middle">N0 : libre-service</text>
    <text class="s-small" x="250" y="292" text-anchor="middle">base de connaissances, portail, réinitialisation autonome du mot de passe</text>
    <rect class="s-accent" x="50" y="185" width="400" height="56" rx="8"/>
    <text class="s-text" x="250" y="209" text-anchor="middle">N1 : centre de services (point de contact unique)</text>
    <text class="s-small" x="250" y="227" text-anchor="middle">accueil, qualification, priorisation, résolutions simples, suivi</text>
    <rect class="s-warm" x="80" y="120" width="340" height="56" rx="8"/>
    <text class="s-text" x="250" y="144" text-anchor="middle">N2 : support technique</text>
    <text class="s-small" x="250" y="162" text-anchor="middle">systèmes, réseau, applications ; diagnostic approfondi</text>
    <rect class="s-ok" x="110" y="55" width="280" height="56" rx="8"/>
    <text class="s-text" x="250" y="79" text-anchor="middle">N3 : experts, architectes</text>
    <text class="s-small" x="250" y="97" text-anchor="middle">conception, problèmes complexes</text>
    <rect class="s-box" x="150" y="5" width="200" height="40" rx="8"/>
    <text class="s-text" x="250" y="30" text-anchor="middle">Éditeurs, constructeurs, opérateur</text>
    <path class="s-line-accent" d="M520 290 V20"/>
    <path class="s-line-accent" d="M512 32 L520 18 L528 32"/>
    <text class="s-small" x="540" y="140">escalade</text>
    <text class="s-small" x="540" y="156">fonctionnelle :</text>
    <text class="s-small" x="540" y="172">vers plus</text>
    <text class="s-small" x="540" y="188">de compétence</text>
    <text class="s-small" x="540" y="230">le volume</text>
    <text class="s-small" x="540" y="246">diminue à</text>
    <text class="s-small" x="540" y="262">chaque niveau</text>
  </svg>
  <figcaption>Les niveaux de support : chaque niveau résout ce qu'il peut et transmet le reste au niveau supérieur. L'utilisateur garde un interlocuteur unique, le centre de services, qui suit le ticket jusqu'à sa clôture.</figcaption>
</figure>
<ul>
  <li><strong>N0, le libre-service</strong> : l'utilisateur trouve seul la réponse (article de la base de connaissances, portail de demandes, réinitialisation de son mot de passe). Chaque demande résolue en N0 libère du temps pour le reste.</li>
  <li><strong>N1, le centre de services</strong> : il reçoit toutes les demandes, les enregistre, les qualifie (type, catégorie, priorité), résout ce qui relève de procédures connues (déverrouiller un compte, remapper une imprimante, appliquer un contournement documenté) et suit les autres. Un bon N1 résout une part importante des tickets dès le premier contact (on parle de taux de résolution au premier contact).</li>
  <li><strong>N2, le support technique</strong> : techniciens spécialisés (systèmes, réseau, applications métier) qui prennent les incidents nécessitant un diagnostic approfondi ou des droits d'administration.</li>
  <li><strong>N3, l'expertise</strong> : administrateurs seniors, architectes, développeurs, qui traitent les problèmes complexes et les causes racines. Au-delà, on escalade vers les <strong>fournisseurs</strong> : éditeur d'un logiciel, constructeur sous garantie, opérateur de la liaison.</li>
</ul>
<p>Dans une PME comme Transports Durand, la même personne occupe souvent plusieurs niveaux : le technicien répond au téléphone (N1), administre les serveurs (N2) et appelle l'opérateur (fournisseur). Le découpage reste utile : il rappelle de se demander, à chaque ticket, si l'on dispose de la compétence, des droits et du temps nécessaires.</p>
<h3>Escalade fonctionnelle et escalade hiérarchique</h3>
<p>L'<strong>escalade fonctionnelle</strong> transmet le ticket à un niveau plus compétent (N1 vers N2). L'<strong>escalade hiérarchique</strong> informe ou sollicite un responsable lorsque la situation dépasse le cadre technique : délai de résolution menacé, impact majeur sur l'activité, décision à prendre (acheter une pièce, arrêter un serveur en journée), conflit avec un utilisateur. Les deux peuvent se cumuler. Dans les deux cas, le centre de services <strong>reste propriétaire</strong> du ticket vis-à-vis de l'utilisateur : c'est lui qui le tient informé. Le contenu d'un bon dossier d'escalade est détaillé en m15-c01.</p>

<h2>3. Prioriser : impact, urgence et SLA</h2>
<h3>Priorité = impact × urgence</h3>
<p>On ne traite pas les tickets dans l'ordre d'arrivée, ni selon le grade ou l'insistance de l'appelant, mais selon leur <strong>priorité</strong>, déduite de deux critères :</p>
<ul>
  <li>l'<strong>impact</strong> : l'étendue des conséquences (une personne, un service, toute l'entreprise ; une activité secondaire ou une activité vitale) ;</li>
  <li>l'<strong>urgence</strong> : la vitesse à laquelle les conséquences deviennent graves (une échéance dans une heure, un contournement possible ou non).</li>
</ul>
<pre class="schema">
                           IMPACT
                 Élevé          Moyen          Faible
               (entreprise,   (un service,   (une personne,
                site)          un groupe)     gêne mineure)
            ┌──────────────┬──────────────┬──────────────┐
  URGENCE   │      P1      │      P2      │      P3      │
  Élevée    │   critique   │    haute     │   moyenne    │
            ├──────────────┼──────────────┼──────────────┤
  Moyenne   │      P2      │      P3      │      P4      │
            │    haute     │   moyenne    │    basse     │
            ├──────────────┼──────────────┼──────────────┤
  Faible    │      P3      │      P4      │      P5      │
            │   moyenne    │    basse     │  planifiée   │
            └──────────────┴──────────────┴──────────────┘
</pre>
<p>Appliquons la matrice à trois tickets reçus le même matin chez Transports Durand :</p>
<ul>
  <li>l'application de suivi des tournées sur SRV-LNX01 est inaccessible à 6 h 30, au départ des camions : impact élevé (toute l'Exploitation, les deux sites), urgence élevée (les tournées partent) : <strong>P1</strong> ;</li>
  <li>j.martin ne peut plus imprimer, mais l'imprimante voisine fonctionne : impact faible, urgence moyenne (le contournement dépanne, mais l'incident reste à résoudre) : <strong>P4</strong>, pris en charge dans la journée ;</li>
  <li>le directeur demande l'installation d'un logiciel de retouche photo : ce n'est pas un incident mais une demande de service, traitée selon son propre circuit, quel que soit le grade du demandeur.</li>
</ul>
<p>Un incident <strong>P1</strong> est souvent qualifié d'<strong>incident majeur</strong> : il déclenche une procédure particulière (mobilisation immédiate, information de la direction, communication régulière aux utilisateurs, revue après résolution).</p>
<h3>Les accords de niveau de service</h3>
<p>Un <strong>SLA</strong> (<em>Service Level Agreement</em>, accord de niveau de service) est un engagement écrit entre le fournisseur d'un service et ses clients : ici entre le service Informatique et les autres services, ou entre une entreprise et son prestataire d'infogérance. Il fixe pour chaque priorité un <strong>délai de prise en charge</strong> (le ticket est attribué et l'utilisateur contacté) et un <strong>délai de résolution</strong> (le service est rétabli), mesurés pendant les heures ouvrées définies par l'accord. Deux notions voisines : l'<strong>OLA</strong> (<em>Operational Level Agreement</em>), engagement interne entre deux équipes d'un même fournisseur, et le <strong>contrat de sous-traitance</strong> (UC, <em>Underpinning Contract</em>) avec un fournisseur externe, par exemple la garantie de temps de rétablissement de l'opérateur.</p>
<table>
  <thead><tr><th>Priorité</th><th>Prise en charge</th><th>Résolution</th><th>Exemple</th></tr></thead>
  <tbody>
    <tr><td>P1 critique</td><td>15 minutes</td><td>4 heures</td><td>Liaison Internet du siège coupée, application de suivi des tournées arrêtée</td></tr>
    <tr><td>P2 haute</td><td>30 minutes</td><td>8 heures ouvrées</td><td>Le service Comptabilité n'accède plus au partage de SRV-FIC01</td></tr>
    <tr><td>P3 moyenne</td><td>2 heures</td><td>2 jours ouvrés</td><td>Un poste très lent, l'utilisateur peut travailler</td></tr>
    <tr><td>P4 basse</td><td>1 jour ouvré</td><td>5 jours ouvrés</td><td>Un raccourci manquant, une gêne mineure</td></tr>
    <tr><td>P5 planifiée</td><td>2 jours ouvrés</td><td>Selon planification</td><td>Une amélioration, une demande de confort</td></tr>
  </tbody>
</table>
<p>Ces délais sont ceux du SLA interne de Transports Durand, présentés à titre d'exemple : chaque organisation fixe les siens selon ses moyens. L'outil de ticketing suspend généralement le décompte lorsque le ticket est <strong>en attente</strong> d'une action de l'utilisateur ou d'un fournisseur : à condition de l'utiliser honnêtement, car un ticket mis en attente pour « arrêter le chronomètre » sans raison réelle fausse les indicateurs et la confiance.</p>
<div class="callout warn"><strong>Piège</strong><p>Le grade de l'appelant n'est pas un critère de priorité. Si le directeur ne peut pas imprimer une diapositive, c'est un P4 ; s'il doit présenter les comptes à la banque dans vingt minutes, l'urgence monte, et c'est l'urgence qui change la priorité, pas sa fonction. Beaucoup d'entreprises prévoient malgré tout un traitement prioritaire pour la direction (support dit « VIP ») : il doit alors être écrit dans le SLA, et non improvisé.</p></div>

<h2>4. Les outils de gestion de tickets</h2>
<p>Un outil de gestion de tickets (<em>ticketing</em>, ou outil d'ITSM, <em>IT Service Management</em>) enregistre chaque demande, la fait suivre, mesure les délais et conserve l'historique. Sans lui, les demandes arrivent par téléphone, par courriel, dans le couloir et à la machine à café, et certaines se perdent.</p>
<ul>
  <li><strong>GLPI</strong> : logiciel libre d'origine française, édité par la société Teclib', très répandu dans les PME, les collectivités et l'enseignement. Il combine gestion de parc (inventaire des postes, remonté automatiquement par un agent), assistance (tickets, problèmes, changements), base de connaissances, contrats et fournisseurs. C'est l'outil de Transports Durand.</li>
  <li><strong>ServiceNow</strong> : la plateforme de référence des grandes entreprises, très complète et coûteuse.</li>
  <li><strong>Jira Service Management</strong> (Atlassian) : répandu dans les entreprises qui utilisent déjà Jira pour leurs développements.</li>
  <li>D'autres outils libres plus légers (Zammad, osTicket) conviennent aux petites équipes centrées sur la messagerie.</li>
</ul>
<h3>Le cycle de vie d'un ticket</h3>
<p>Dans GLPI, un ticket passe par les statuts suivants ; les autres outils utilisent des étapes équivalentes.</p>
<pre class="schema">
  Nouveau ──► En cours (attribué) ──► En cours (planifié) ──► Résolu ──► Clos
                    │        ▲                                 │
                    ▼        │                                 │ l'utilisateur
               En attente ───┘                                 │ refuse la
       (réponse de l'utilisateur, pièce,                       │ solution
        intervention d'un fournisseur)                         ▼
                                                     retour à « En cours »
</pre>
<p>La distinction entre <strong>Résolu</strong> et <strong>Clos</strong> est importante : le technicien passe le ticket en « Résolu » en décrivant la solution ; l'utilisateur dispose alors d'un délai pour valider ou refuser la solution. Sans réponse, le ticket est clos automatiquement au terme de ce délai, configurable dans GLPI. Le ticket ne doit donc jamais être résolu sans que l'utilisateur ait été prévenu.</p>
<div class="callout tip"><strong>Astuce de pro</strong><p>Faites entrer toutes les demandes dans l'outil, y compris celles reçues de vive voix : « Je vous crée le ticket pour le suivi » prend une minute et protège tout le monde. Un collecteur de messagerie (dans GLPI, une adresse comme support@durand-transports.example relevée automatiquement) transforme chaque courriel en ticket. Ce qui n'est pas dans l'outil n'existe pas pour les statistiques, ni pour le collègue qui vous remplace pendant vos congés.</p></div>

<h2>5. Rédiger un ticket, un suivi et une clôture</h2>
<p>Un ticket est lu par d'autres que vous : le collègue qui reprend le dossier, le niveau 2 à qui vous l'escaladez, le responsable qui analyse les statistiques, vous-même dans six mois devant le même symptôme. Il doit se comprendre sans vous.</p>
<h3>Le titre et la description</h3>
<p>Un bon titre indique <strong>le symptôme, l'objet et le périmètre</strong> : « Partage Comptabilité inaccessible depuis PC-SIE-012 (erreur 0x80070035) » et non « Problème réseau » ou « Urgent !!! ». La description reprend les faits recueillis selon m15-c01 : message exact, heure d'apparition, utilisateurs touchés, impact, ce qui a déjà été essayé.</p>
<h3>Les suivis</h3>
<p>Chaque action fait l'objet d'un suivi daté : ce qui a été fait, le résultat obtenu, la suite prévue. Distinguez les suivis <strong>publics</strong>, visibles par l'utilisateur et rédigés dans un langage qu'il comprend, et les suivis <strong>privés</strong>, réservés aux techniciens (détails techniques, extraits de journaux). Ne mettez jamais un mot de passe dans un ticket, même privé.</p>
<pre><code class="lang-text">Ticket 2026-1142 — Partage Comptabilité inaccessible depuis PC-SIE-012 (0x80070035)
Demandeur : j.martin (Comptabilité, Lyon) — Priorité : P3 (impact faible, urgence élevée)

[Suivi privé, 20/11/2026 09:12, adm.dupont]
Symptôme reproduit en prise en main à distance (accord de l'utilisateur à 09:05).
ping 10.10.10.20 : réponse 1 ms. Resolve-DnsName SRV-FIC01 : délai dépassé.
ipconfig /all : DNS 192.0.2.53 seul, adresse fixe 10.10.20.117 saisie à la main.
Hypothèse : configuration IP manuelle erronée (DNS public). Autres postes : OK.

[Suivi public, 20/11/2026 09:20, adm.dupont]
Bonjour Monsieur Martin, la configuration réseau du poste avait été modifiée
manuellement. Je l'ai remise en automatique. Pouvez-vous rouvrir le dossier
Comptabilité et me confirmer que tout fonctionne ?

[Solution, 20/11/2026 09:31, adm.dupont]
Cause : configuration IPv4 manuelle avec un serveur DNS externe (saisie lors
d'un test par un prestataire le 18/11). Action : retour en DHCP, ipconfig /renew,
ipconfig /flushdns. Vérification : accès au partage confirmé par l'utilisateur à 09:29.
Prévention : article KB-0087 « Erreur 0x80070035 : vérifier les DNS du poste ».</code></pre>
<p>Cet exemple illustre aussi un point du §10 de notre référentiel : PC-SIE-012 obtient normalement son adresse par DHCP ; une adresse saisie à la main, même identique à celle du bail habituel, est en elle-même une anomalie.</p>
<h3>La clôture</h3>
<p>La solution d'un ticket répond à quatre questions : <strong>quelle était la cause</strong>, <strong>qu'a-t-on fait</strong>, <strong>comment a-t-on vérifié</strong>, <strong>que fait-on pour que cela ne se reproduise pas</strong>. « Réglé » ou « Redémarré, ça marche » ne sont pas des solutions : elles ne permettent ni de reconnaître un incident récurrent, ni d'ouvrir un problème, ni d'alimenter la base de connaissances.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Pendant trois mois, le service Informatique de Transports Durand clôt une quinzaine de tickets « Outlook se fige » avec la mention « redémarrage du poste, OK ». Personne ne fait le lien. Lors d'une revue des tickets, adm.dupont relève que tous concernent des postes de l'agence de Grenoble et surviennent le lundi matin. L'analyse, désormais menée comme un problème, montre que la synchronisation des boîtes aux lettres, après un week-end, sature la liaison inter-sites au moment où la sauvegarde hebdomadaire de l'agence se termine. Le décalage de cette sauvegarde fait disparaître les incidents. Des clôtures rédigées avec la cause supposée, l'heure et le site auraient permis de repérer la récurrence dès la troisième occurrence.</p></div>

<h2>6. La base de connaissances</h2>
<p>La base de connaissances transforme l'expérience individuelle en savoir collectif. Elle sert deux publics : les techniciens (articles internes, détaillés) et les utilisateurs (articles publics, en langage simple, qui alimentent le libre-service N0). Un article utile suit une structure constante :</p>
<ul>
  <li>un <strong>titre</strong> formulé comme le symptôme que chercherait le lecteur : « Le lecteur réseau P: n'apparaît plus après l'ouverture de session » ;</li>
  <li>l'<strong>environnement</strong> concerné : systèmes, applications, sites, versions ;</li>
  <li>la <strong>cause</strong>, en une ou deux phrases ;</li>
  <li>la <strong>résolution</strong> pas à pas, avec les commandes exactes, et le contournement s'il existe ;</li>
  <li>les <strong>vérifications</strong> qui confirment le succès ;</li>
  <li>la date de dernière vérification, l'auteur et les tickets liés.</li>
</ul>
<p>Rédigez un article dès qu'une résolution a demandé une recherche non triviale, ou dès la deuxième occurrence d'un même incident. Révisez la base régulièrement : un article faux ou obsolète est pire qu'une absence d'article, car on lui fait confiance. Pour les utilisateurs, une procédure illustrée de captures d'écran (« Ajouter une imprimante », « Se connecter au Wi-Fi DURAND-INTERNE ») évite de nombreux appels.</p>

<h2>7. Communiquer avec l'utilisateur</h2>
<h3>Au téléphone</h3>
<p>L'appel au support commence souvent dans la frustration : l'utilisateur est bloqué, parfois en retard, et il ne sait pas décrire ce qu'il voit. Une structure d'appel constante rassure et fait gagner du temps.</p>
<ol>
  <li><strong>Accueillir</strong> : se présenter (« Support informatique, Antoine, bonjour »), identifier l'appelant et son poste (le nom du poste est affiché sur une étiquette ou par la commande <code>hostname</code>).</li>
  <li><strong>Écouter</strong> sans interrompre, puis poser les questions ouvertes et fermées de m15-c01.</li>
  <li><strong>Reformuler</strong> : « Si je résume, depuis ce matin, vous ne voyez plus le dossier Comptabilité, et vos collègues le voient : c'est bien cela ? » La reformulation prouve l'écoute et corrige les malentendus.</li>
  <li><strong>Annoncer</strong> ce que vous allez faire et en combien de temps, avec le numéro du ticket.</li>
  <li><strong>Conclure</strong> : vérifier que la solution convient, ou fixer le prochain point de contact (« Je vous rappelle avant 11 h »), et le tenir.</li>
</ol>
<p>Adaptez le vocabulaire : « votre ordinateur n'arrive plus à trouver l'adresse du serveur » plutôt que « votre résolution DNS échoue ». Ne faites jamais sentir à l'utilisateur qu'il est incompétent : il est expert de son propre métier, pas du vôtre. Quand vous le guidez, décrivez ce qu'il voit (« en bas à droite de l'écran, près de l'horloge, une petite icône en forme d'écran ») et attendez sa confirmation à chaque étape.</p>
<h3>Par écrit</h3>
<p>Un courriel ou un suivi public de ticket se lit sans le ton de la voix : soyez encore plus clair et plus courtois qu'à l'oral. Une structure simple fonctionne : une formule d'appel, une phrase qui rappelle l'objet, ce qui a été fait ou ce qui est attendu de l'utilisateur, la suite et le délai, une formule de politesse. Évitez les majuscules (perçues comme des cris), le jargon, les reproches (« comme indiqué dans la procédure que personne ne lit ») et les promesses que vous ne contrôlez pas (« ce sera réparé ce soir » quand la pièce dépend du constructeur).</p>
<h3>Communiquer pendant un incident majeur</h3>
<p>Lorsqu'un incident touche beaucoup d'utilisateurs, une communication collective évite que le support soit submergé d'appels identiques. Le message dit ce qui ne fonctionne pas, qui est touché, le contournement éventuel et l'heure du prochain point, même si l'on n'a rien de nouveau à annoncer :</p>
<pre><code class="lang-text">Objet : [Incident en cours] Application de suivi des tournées indisponible

Bonjour,

Depuis 6 h 20, l'application de suivi des tournées est inaccessible depuis
les deux sites. Les équipes informatiques sont mobilisées.

En attendant : les feuilles de route papier de secours sont disponibles
auprès des chefs d'équipe d'exploitation.

Prochain point d'information : 7 h 15 au plus tard.
Inutile d'appeler le support pour signaler cet incident : il est pris en charge.

Le service Informatique</code></pre>

<h2>8. L'utilisateur mécontent</h2>
<p>Un utilisateur en colère est presque toujours un utilisateur bloqué, inquiet ou lassé de relancer. Sa colère vise la situation, rarement vous personnellement. La méthode suivante désamorce la plupart des tensions :</p>
<ul>
  <li><strong>Laisser parler</strong> sans interrompre ni se justifier : tant qu'il n'a pas exprimé sa frustration, il n'écoutera rien.</li>
  <li><strong>Reconnaître</strong> la gêne : « Je comprends que ce soit très pénalisant à la veille de la clôture. » Reconnaître une émotion n'est pas reconnaître une faute.</li>
  <li><strong>Reformuler</strong> les faits et revenir au concret : que faut-il pour qu'il puisse travailler maintenant ?</li>
  <li><strong>Proposer</strong> une action précise avec un délai réaliste, au besoin un contournement immédiat (poste de prêt, autre imprimante).</li>
  <li><strong>Tenir</strong> l'engagement, et rappeler même si vous n'avez pas encore de solution.</li>
</ul>
<p>Certaines limites ne se négocient pas : vous n'acceptez ni insultes ni menaces. Recadrez calmement (« Je souhaite vous aider ; je vous propose de reprendre lorsque nous pourrons échanger sereinement ») et faites une escalade hiérarchique si nécessaire. Vous ne contournez pas non plus une règle de sécurité sous la pression (« Donnez-moi les droits d'administrateur, je suis pressé ») : vous expliquez la règle et vous proposez l'alternative prévue.</p>
<div class="callout cas"><strong>Cas réel</strong><p>Sandrine Bernard (s.bernard), responsable d'exploitation à l'agence de Grenoble, appelle pour la troisième fois en deux jours : son scanner ne transmet plus les bons de livraison, et elle s'emporte contre « un service qui ne rappelle jamais ». En consultant le ticket, le technicien constate que les deux appels précédents ont été notés « en attente » sans suivi public ni rappel. Il la laisse s'exprimer, reconnaît que le suivi n'a pas été à la hauteur, reformule le besoin (transmettre les bons avant 17 h), propose un contournement immédiat (numérisation vers sa messagerie depuis le copieur de l'agence) et s'engage à la rappeler à 15 h avec un diagnostic. Il découvre que le dossier de destination sur SRV-FIC01 a été déplacé lors d'une réorganisation des partages. Il rappelle à 14 h 40, correctement résolu. La colère venait moins de la panne que du silence : un suivi public et un rappel dès le premier ticket l'auraient évitée.</p></div>

<h2>9. La prise en main à distance</h2>
<p>La prise en main à distance permet de voir l'écran de l'utilisateur et d'agir sur son poste sans se déplacer : un gain de temps considérable, surtout avec un site distant comme l'agence de Grenoble. Plusieurs familles d'outils existent :</p>
<ul>
  <li><strong>Assistance rapide</strong> (<em>Quick Assist</em>), intégrée à Windows 10 et 11 : l'utilisateur saisit un code de sécurité communiqué par le technicien, puis accepte explicitement le partage de son écran et, s'il le souhaite, le contrôle ; le technicien doit se connecter avec un compte Microsoft.</li>
  <li>Les <strong>solutions commerciales ou libres</strong> d'assistance à distance, souvent intégrées à l'outil de ticketing ou à l'agent d'inventaire, qui demandent à l'utilisateur d'accepter chaque session.</li>
  <li>Le <strong>Bureau à distance</strong> (RDP, m02-c03) et SSH (m03-c06) servent à administrer des serveurs ou des postes sans utilisateur connecté ; ils ne partagent pas la session en cours d'un utilisateur et ne remplacent pas un outil d'assistance.</li>
</ul>
<h3>Les règles du consentement</h3>
<ol>
  <li><strong>Demander l'accord</strong> de l'utilisateur avant chaque session, et le noter dans le ticket (« accord de l'utilisateur à 09:05 »). Le fait qu'un outil permette une connexion silencieuse ne vous y autorise pas.</li>
  <li><strong>Laisser le temps</strong> de fermer ce qui est confidentiel : messagerie personnelle, fiche de paie, dossier médical.</li>
  <li><strong>Annoncer</strong> ce que vous faites pendant la session, et ne consulter aucun fichier sans rapport avec le ticket.</li>
  <li><strong>Rendre la main</strong> explicitement, fermer la session et vérifier qu'elle est bien terminée de son côté.</li>
</ol>
<p>Ces règles découlent de la charte informatique de l'entreprise et du RGPD (m13-c06) : un poste de travail contient des données personnelles de l'utilisateur et de tiers.</p>
<div class="callout warn"><strong>Piège</strong><p>L'arnaque au faux support technique est une forme d'ingénierie sociale (m13-c01) : un escroc se présente au téléphone comme le support informatique ou comme Microsoft, et demande à l'utilisateur d'installer un outil de prise en main, ou de lui donner son mot de passe ou un code reçu par SMS. Rappelez régulièrement aux utilisateurs que le support de Transports Durand ne demande <strong>jamais</strong> un mot de passe ni un code d'authentification, et n'impose jamais une prise en main non sollicitée. Symétriquement, avant de réinitialiser un mot de passe à la demande d'un appelant, vérifiez son identité selon la procédure : rappel sur le numéro interne connu, ou validation par son responsable.</p></div>

<h2>Conclusion</h2>
<p>ITIL fournit le vocabulaire commun du support : incident, demande, problème, changement, erreur connue, SLA. L'organisation en niveaux fait remonter chaque ticket au niveau compétent, la matrice impact × urgence fixe l'ordre de traitement, et l'outil de ticketing garde la trace de tout. Mais la qualité d'un support se joue aussi dans l'écriture (des tickets qu'un autre peut reprendre, des clôtures qui expliquent la cause, une base de connaissances vivante) et dans la relation (reformuler, annoncer un délai et le tenir, rester courtois face à la colère, respecter le consentement et la vie privée). Le dernier chapitre du module (m15-c05) réunit tout ce que vous avez appris dans des études de cas complètes chez Transports Durand.</p>
`,
  resume: [
    "ITIL 4 est un cadre de bonnes pratiques de gestion des services informatiques, organisé en pratiques ; les PME en adoptent surtout le vocabulaire.",
    "Un incident est une interruption ou dégradation non planifiée ; une demande de service porte sur quelque chose de prévu ; un problème est la cause d'incidents ; un changement modifie un élément du service.",
    "La gestion des incidents rétablit le service, au besoin par un contournement ; la gestion des problèmes supprime la cause ; une erreur connue documente une cause et son contournement.",
    "Les changements sont standard (préautorisés), normaux (RFC évaluée avec plan de retour arrière) ou urgents, et consignés dans un registre.",
    "Le support s'organise en niveaux : N0 libre-service, N1 centre de services, N2 support technique, N3 expertise, puis fournisseurs.",
    "L'escalade fonctionnelle vise plus de compétence, l'escalade hiérarchique sollicite un responsable ; le centre de services reste propriétaire du ticket.",
    "La priorité se déduit de l'impact et de l'urgence, jamais du grade de l'appelant ; un P1 est souvent traité comme un incident majeur.",
    "Un SLA fixe pour chaque priorité des délais de prise en charge et de résolution ; l'OLA est interne, le contrat de sous-traitance lie un fournisseur externe.",
    "Un ticket se comprend sans son auteur : titre précis, suivis datés publics et privés, clôture avec cause, action, vérification et prévention.",
    "La base de connaissances, structurée et révisée, alimente le libre-service et accélère le N1.",
    "Au téléphone : accueillir, écouter, reformuler, annoncer un délai, conclure et rappeler ; face à un utilisateur mécontent : laisser parler, reconnaître, proposer, tenir.",
    "La prise en main à distance exige le consentement explicite de l'utilisateur ; le support ne demande jamais de mot de passe."
  ],
  glossaire: [
    { terme: "ITIL", definition: "Information Technology Infrastructure Library : référentiel de bonnes pratiques de gestion des services informatiques, dont la version 4 est organisée en pratiques." },
    { terme: "Incident", definition: "Interruption non planifiée d'un service informatique ou baisse de sa qualité." },
    { terme: "Demande de service", definition: "Demande d'un utilisateur portant sur un élément prévu du catalogue (accès, matériel, information), qui n'est pas une panne." },
    { terme: "Problème", definition: "Cause, réelle ou potentielle, d'un ou plusieurs incidents." },
    { terme: "Erreur connue", definition: "Problème dont la cause est identifiée et documentée avec un contournement, en attente de résolution définitive (known error)." },
    { terme: "Changement", definition: "Ajout, modification ou suppression d'un élément pouvant avoir un effet sur les services informatiques." },
    { terme: "RFC", definition: "Request for Change : demande formelle de changement décrivant objectif, risque, planning, tests et plan de retour arrière." },
    { terme: "CAB", definition: "Change Advisory Board : comité qui évalue et conseille sur l'approbation des changements normaux." },
    { terme: "Centre de services", definition: "Point de contact unique entre les utilisateurs et le service informatique (service desk), assurant le niveau 1." },
    { terme: "Escalade fonctionnelle", definition: "Transfert d'un ticket vers un niveau de support plus compétent ou mieux habilité." },
    { terme: "Escalade hiérarchique", definition: "Information ou sollicitation d'un responsable lorsqu'un ticket dépasse le cadre technique (délai, impact, décision)." },
    { terme: "Impact", definition: "Étendue des conséquences d'un incident sur l'activité (nombre d'utilisateurs, criticité du service)." },
    { terme: "Urgence", definition: "Rapidité avec laquelle les conséquences d'un incident deviennent graves pour l'activité." },
    { terme: "SLA", definition: "Service Level Agreement : accord écrit fixant les niveaux de service attendus, dont les délais de prise en charge et de résolution." },
    { terme: "OLA", definition: "Operational Level Agreement : engagement interne entre deux équipes d'un même fournisseur de services." },
    { terme: "Incident majeur", definition: "Incident à fort impact sur l'activité, traité selon une procédure particulière de mobilisation et de communication." },
    { terme: "GLPI", definition: "Logiciel libre de gestion de parc et d'assistance (tickets, problèmes, changements, base de connaissances), édité par Teclib'." },
    { terme: "Base de connaissances", definition: "Ensemble d'articles décrivant symptômes, causes et résolutions, destinés aux techniciens ou aux utilisateurs." }
  ],
  videos: [
    { type: "recherche", titre: "ITIL 4 Foundation en français incident problème changement", detail: "Présentations des pratiques ITIL 4 et de la différence entre incident, demande, problème et changement." },
    { type: "recherche", titre: "GLPI tutoriel gestion des tickets", detail: "Prise en main de GLPI : création de tickets, statuts, catégories, SLA et base de connaissances." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur l'installation et la configuration de GLPI et de son agent d'inventaire." },
    { type: "recherche", titre: "communication support informatique utilisateur mécontent helpdesk", detail: "Conseils et mises en situation sur l'accueil téléphonique, la reformulation et la gestion des tensions." },
    { type: "recherche", titre: "matrice impact urgence priorité ITIL", detail: "Explication du calcul de la priorité d'un ticket et de son lien avec les SLA." }
  ]
});
