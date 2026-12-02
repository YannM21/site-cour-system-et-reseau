COURSE.registerChapter({
  id: "m15-c05",
  objectifs: [
    "Dérouler la démarche complète de dépannage sur des incidents réels : symptôme, hypothèses, tests ordonnés, cause, correction, prévention",
    "Mobiliser les connaissances des modules antérieurs (Windows, Linux, commutation, routage, DHCP, Active Directory, sauvegarde, sécurité) face à un même symptôme vague",
    "Ordonner les tests du moins coûteux au plus coûteux et du non intrusif à l'intrusif",
    "Distinguer dans chaque cas le contournement, la correction de la cause et la mesure de prévention",
    "Reconnaître les situations qui imposent une escalade immédiate, notamment en cas de suspicion de compromission",
    "Rédiger la clôture d'un incident complexe de manière exploitable par l'équipe"
  ],
  prerequis: [
    "Chapitres m15-c01 à m15-c04 : méthode, dépannage réseau, outils, ITIL et ticketing",
    "Modules m02, m03, m07, m08, m09, m10, m12 et m13 : chaque cas y renvoie pour le détail technique"
  ],
  cours: `
<h2>Introduction : apprendre en démontant des pannes</h2>
<p>Les pilotes de ligne s'entraînent en simulateur sur des pannes qu'ils espèrent ne jamais vivre ; les médecins apprennent en étudiant des cas cliniques. Le technicien de support progresse de la même manière : en démontant des incidents réels, en comprenant pourquoi telle piste était la bonne et pourquoi telle autre faisait perdre du temps. Ce chapitre clôt le parcours par huit études de cas chez Transports Durand. Chacune touche un domaine différent (poste Windows, serveur Linux, commutation, routage, DHCP, Active Directory, sauvegarde, sécurité) et mobilise ce que vous avez appris dans les modules précédents.</p>
<p>Lisez chaque cas en deux temps. Après le symptôme rapporté, arrêtez-vous et formulez vos propres hypothèses, dans l'ordre où vous les testeriez. Puis comparez avec le déroulé proposé. Les sorties de commandes sont des exemples représentatifs, construits à partir des formats réels des outils et adaptés au référentiel du laboratoire.</p>
<p>Tous les cas suivent la même trame, issue de la démarche en huit étapes de m15-c01 :</p>
<figure class="schema">
  <svg viewBox="0 0 680 200" role="img" aria-label="Trame d'une étude de cas : symptôme rapporté, hypothèses classées, tests dans l'ordre, cause racine, correction et contournement, prévention">
    <rect class="s-accent" x="10" y="20" width="100" height="70" rx="8"/>
    <text class="s-text" x="60" y="50" text-anchor="middle">Symptôme</text>
    <text class="s-small" x="60" y="70" text-anchor="middle">rapporté</text>
    <rect class="s-accent" x="124" y="20" width="100" height="70" rx="8"/>
    <text class="s-text" x="174" y="50" text-anchor="middle">Hypothèses</text>
    <text class="s-small" x="174" y="70" text-anchor="middle">classées</text>
    <rect class="s-warm" x="238" y="20" width="100" height="70" rx="8"/>
    <text class="s-text" x="288" y="50" text-anchor="middle">Tests</text>
    <text class="s-small" x="288" y="70" text-anchor="middle">dans l'ordre</text>
    <rect class="s-warm" x="352" y="20" width="100" height="70" rx="8"/>
    <text class="s-text" x="402" y="50" text-anchor="middle">Cause</text>
    <text class="s-small" x="402" y="70" text-anchor="middle">racine</text>
    <rect class="s-ok" x="466" y="20" width="100" height="70" rx="8"/>
    <text class="s-text" x="516" y="50" text-anchor="middle">Correction</text>
    <text class="s-small" x="516" y="70" text-anchor="middle">et contournement</text>
    <rect class="s-ok" x="580" y="20" width="90" height="70" rx="8"/>
    <text class="s-text" x="625" y="50" text-anchor="middle">Prévention</text>
    <text class="s-small" x="625" y="70" text-anchor="middle">durable</text>
    <path class="s-line-accent" d="M110 55 H124 M224 55 H238 M338 55 H352 M452 55 H466 M566 55 H580"/>
    <path class="s-line" d="M288 90 V130 H174 V90"/>
    <text class="s-small" x="231" y="148" text-anchor="middle">hypothèse infirmée : on revient à la liste</text>
    <rect class="s-box" x="10" y="160" width="660" height="32" rx="8"/>
    <text class="s-text" x="340" y="181" text-anchor="middle">Chaque étape est consignée dans le ticket, avec les sorties des commandes (m15-c04)</text>
  </svg>
  <figcaption>La trame commune des huit cas. La prévention est l'étape la plus souvent oubliée ; c'est pourtant elle qui évite le ticket suivant.</figcaption>
</figure>

<h2>Cas 1 : profil temporaire sur le poste partagé (Windows)</h2>
<div class="callout cas"><strong>Symptôme rapporté</strong><p>Lundi 8 h 50, l.petit appelle depuis PC-SIE-012, le poste partagé du siège : l'ouverture de session a duré plusieurs minutes, son bureau est vide, ses raccourcis ont disparu, et un message indique « Vous êtes connecté avec un profil temporaire ». j.martin, passé sur le même poste à 8 h 15, a obtenu le même message.</p></div>
<p><strong>Hypothèses classées.</strong> Deux utilisateurs touchés sur le même poste : la cause est vraisemblablement le poste, pas les comptes. Par ordre de probabilité et de facilité de test : disque système plein, profil corrompu dans le registre (m02-c05), service de profils bloqué par un logiciel tiers, problème de disque matériel.</p>
<p><strong>Tests dans l'ordre.</strong></p>
<ol>
  <li>Espace disque, en dix secondes : <code>Get-PSDrive C</code> montre 0,2 Go libres sur 237 Go. L'hypothèse la plus simple se confirme ; reste à savoir pourquoi le disque est plein.</li>
  <li>Journal Application : des avertissements de la source « User Profile Service » à chaque ouverture de session indiquent que le profil n'a pas pu être chargé, ce qui est cohérent avec un disque saturé.</li>
  <li>Recherche des gros dossiers, en lecture seule :</li>
</ol>
<pre><code class="lang-powershell">Get-ChildItem C:&#92;ProgramData -Directory | ForEach-Object {
    [pscustomobject]@{
        Dossier = $_.FullName
        Go      = [math]::Round((Get-ChildItem $_.FullName -Recurse -File -ErrorAction SilentlyContinue |
                    Measure-Object Length -Sum).Sum / 1GB, 1)
    }
} | Sort-Object Go -Descending | Select-Object -First 3</code></pre>
<pre class="terminal">Dossier                                  Go
-------                                  --
C:&#92;ProgramData&#92;ScanDocPro               61,4
C:&#92;ProgramData&#92;Microsoft                  4,8
C:&#92;ProgramData&#92;Package Cache              1,2</pre>
<p><strong>Cause.</strong> Le logiciel de numérisation installé jeudi (le registre des changements le confirme) a été laissé en mode de journalisation détaillée par le prestataire : son fichier journal a grossi de 61 Go en quatre jours. Le disque plein empêche Windows de charger les profils, qui basculent en profil temporaire.</p>
<p><strong>Correction.</strong> Désactivation du mode détaillé dans la configuration du logiciel, archivage puis suppression du journal, redémarrage. Les profils se chargent de nouveau normalement ; aucune intervention dans le registre n'est nécessaire, car les profils n'étaient pas corrompus. Vérification avec l.petit et j.martin : bureau et documents retrouvés.</p>
<p><strong>Prévention.</strong> Une alerte d'espace disque sur les postes partagés (seuil à 10 %) via l'agent de supervision (m14-c04), une ligne « remettre la journalisation au niveau normal » dans la procédure de recette des installations par un prestataire, et un article de base de connaissances « Profil temporaire : vérifier d'abord l'espace disque ».</p>
<div class="callout tip"><strong>Leçon</strong><p>Le message « profil temporaire » oriente spontanément vers le registre et la clé ProfileList. Le rasoir d'Ockham (m15-c01) commande de vérifier d'abord l'espace disque : dix secondes, aucun risque. Supprimer ou renommer des profils sur un disque plein n'aurait rien réglé, et aurait pu faire perdre des données.</p></div>

<h2>Cas 2 : erreur 502 sur l'application de suivi des tournées (Linux)</h2>
<div class="callout cas"><strong>Symptôme rapporté</strong><p>Mercredi 6 h 25, le chef d'équipe d'exploitation signale que l'application de suivi des tournées affiche « 502 Bad Gateway » sur tous les postes, aux deux sites. Les camions partent à 6 h 45. Le même incident s'est produit deux semaines plus tôt et s'était « réglé tout seul » après un redémarrage du serveur.</p></div>
<p><strong>Hypothèses classées.</strong> Une erreur 502 est une réponse HTTP : le serveur web nginx de SRV-LNX01 fonctionne et répond, mais l'application qu'il relaie derrière lui (le serveur applicatif, ou <em>backend</em>) ne répond pas. Inutile donc de tester le réseau ou le DNS. Hypothèses : application arrêtée ou plantée, application saturée, mauvaise adresse de relais dans la configuration de nginx.</p>
<p><strong>Tests dans l'ordre.</strong> L'incident est P1 (m15-c04) : on rétablit d'abord, mais on relève l'état avant de redémarrer quoi que ce soit (m15-c01).</p>
<pre><code class="lang-bash">curl -I http://127.0.0.1:8080/              # l'application répond-elle en local ?
sudo tail -n 3 /var/log/nginx/error.log
systemctl status suivi-tournees --no-pager
journalctl -k --since "today" | grep -i "out of memory"</code></pre>
<pre class="terminal">curl: (7) Failed to connect to 127.0.0.1 port 8080 after 0 ms: Couldn't connect to server
2026/11/18 06:21:44 [error] 812#812: *1532 connect() failed (111: Connection refused) while connecting to upstream, client: 10.10.20.117, server: suivi.durand-transports.example, request: "GET / HTTP/1.1", upstream: "http://127.0.0.1:8080/"
× suivi-tournees.service - Application de suivi des tournées
     Active: failed (Result: oom-kill) since Wed 2026-11-18 06:12:03 CET; 13min ago
Nov 18 06:12:03 SRV-LNX01 kernel: Out of memory: Killed process 1504 (node) total-vm:3721456kB, anon-rss:3012644kB</pre>
<p><strong>Cause.</strong> Le noyau a manqué de mémoire et a arrêté le processus le plus gourmand (le mécanisme OOM killer, <em>Out Of Memory</em>) : l'application Node.js, qui consomme 3 Go. Son service étant arrêté, nginx reçoit un refus de connexion sur le port 8080 et renvoie une erreur 502. Le graphe mémoire de Zabbix (m14-c03) montre une croissance régulière depuis le dernier démarrage : une fuite de mémoire de l'application, aggravée chaque nuit par le traitement d'import des tournées.</p>
<p><strong>Correction.</strong> Contournement immédiat : <code>sudo systemctl restart suivi-tournees</code> à 6 h 31, vérification par <code>curl -I</code> puis par le chef d'équipe. Pour limiter la durée d'une prochaine interruption, le service est configuré pour redémarrer automatiquement en cas d'échec, par un fichier de surcharge créé avec <code>sudo systemctl edit suivi-tournees</code> (m03-c04) :</p>
<pre><code class="lang-text">[Service]
Restart=on-failure
RestartSec=5s</code></pre>
<p>Ce n'est pas la résolution : un <strong>problème</strong> est ouvert et transmis à l'éditeur avec les graphes mémoire et les extraits de journal, et l'erreur connue est documentée pour le niveau 1.</p>
<p><strong>Prévention.</strong> Un déclencheur Zabbix sur la mémoire disponible de SRV-LNX01 (alerte sous 15 %), et le suivi de la correction de l'éditeur. Le « réglé tout seul » d'il y a deux semaines était le même incident, masqué par un redémarrage non documenté.</p>

<h2>Cas 3 : téléphones sans service au premier étage (commutation)</h2>
<div class="callout cas"><strong>Symptôme rapporté</strong><p>Mardi matin, après le remplacement, la veille au soir, du commutateur SW-SIE-03 du premier étage par un nouveau modèle, raccordé pour l'instant par son seul lien montant vers SW-SIE-01 (l'agrégat vers SW-SIE-02 sera rebranché après la recette), les postes de ce plateau fonctionnent, mais les douze téléphones IP affichent « Recherche réseau » et ne sonnent plus. Les téléphones des autres étages fonctionnent.</p></div>
<p><strong>Hypothèses classées.</strong> Périmètre net : tous les téléphones d'un seul commutateur, depuis un changement. Les postes du même commutateur (VLAN 20) fonctionnent, donc le lien physique et le trunk existent. Hypothèses : VLAN 30 VOIP absent du trunk ou du commutateur, ports d'accès sans <code>switchport voice vlan 30</code>, alimentation PoE insuffisante.</p>
<pre class="schema">
   RT-SIE-01 (passerelles .254, relais DHCP)
        │
   SW-SIE-01 ── Gi0/2 ═══ trunk 802.1Q ═══ Gi0/1 ── SW-SIE-03 (1er étage)
                autorisés : 10,20,40,99 ?           │ Fa0/1 à Fa0/16
                                                    │ access vlan 20, voice vlan 30
                                         Téléphone IP ── PC du bureau (port relais)
</pre>
<p><strong>Tests dans l'ordre.</strong> Les téléphones sont allumés, l'écran affiché : le PoE fonctionne. Sur SW-SIE-03, <code>show vlan brief</code> montre le VLAN 30 VOIP et <code>show running-config interface Fa0/1</code> contient bien <code>switchport voice vlan 30</code>. On suit alors le chemin (m15-c01) jusqu'au commutateur amont :</p>
<pre class="terminal">SW-SIE-01# show interfaces trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi0/2       on               802.1q         trunking      999

Port        Vlans allowed on trunk
Gi0/2       10,20,40,99

Port        Vlans allowed and active in management domain
Gi0/2       10,20,40,99</pre>
<p><strong>Cause.</strong> Le port Gi0/2 de SW-SIE-01, reconfiguré la veille pour le nouveau commutateur, n'autorise que les VLAN 10, 20, 40 et 99 : la liste a été ressaisie de mémoire, sans le VLAN 30, au lieu d'appliquer la liste de référence 10,20,30,40,99 (m07-c03). Les trames du VLAN 30 s'arrêtent à SW-SIE-01 ; les téléphones n'obtiennent pas d'adresse et ne joignent pas leur serveur d'appels.</p>
<p><strong>Correction.</strong> Avec la sécurité du redémarrage programmé présentée en m15-c01 :</p>
<pre><code class="lang-cisco">SW-SIE-01# reload in 10
SW-SIE-01# configure terminal
SW-SIE-01(config)# interface GigabitEthernet0/2
SW-SIE-01(config-if)# switchport trunk allowed vlan add 30
SW-SIE-01(config-if)# end
SW-SIE-01# show interfaces trunk
SW-SIE-01# reload cancel
SW-SIE-01# copy running-config startup-config</code></pre>
<p>En deux minutes, les téléphones obtiennent une adresse en 10.10.30.0/24 et s'enregistrent. Vérification : un appel entrant et un appel sortant depuis deux postes du plateau.</p>
<div class="callout warn"><strong>Piège</strong><p>Le mot-clé <code>add</code> est essentiel. La commande <code>switchport trunk allowed vlan 30</code>, sans <code>add</code>, <strong>remplace</strong> la liste : seul le VLAN 30 passerait, et tous les postes et l'administration du premier étage seraient coupés à leur tour (m07-c03).</p></div>
<p><strong>Prévention.</strong> Un modèle de configuration de trunk validé, une liste de vérification de recette pour tout nouveau commutateur (un poste, un téléphone, une borne Wi-Fi testés avant de quitter les lieux), et la sauvegarde de la configuration après chaque changement.</p>

<h2>Cas 4 : l'agence de Grenoble coupée du siège (routage et ACL)</h2>
<div class="callout cas"><strong>Symptôme rapporté</strong><p>Mercredi 8 h, s.bernard signale qu'aucun poste de l'agence de Grenoble n'accède plus aux partages de SRV-FIC01 ni à l'application de suivi des tournées. Internet fonctionne à l'agence. Au siège, tout fonctionne.</p></div>
<p><strong>Hypothèses classées.</strong> Un site entier touché pour les seuls flux vers le siège : la liaison inter-sites, les routeurs RT-GRE-01 ou RT-SIE-01, ou un filtrage. Avant tout test, la question « qu'est-ce qui a changé ? » : le registre des changements (m15-c04) mentionne, pendant la fenêtre de maintenance de mardi soir, l'ajout sur RT-SIE-01 d'une ACL destinée à protéger le VLAN 99 ADMIN.</p>
<p><strong>Tests dans l'ordre.</strong> Depuis PC-GRE-003 : la passerelle 10.20.20.254 répond ; <code>tracert -d 10.10.10.20</code> affiche le premier saut puis uniquement des astérisques. Le problème se situe donc après RT-GRE-01. Sur RT-GRE-01, <code>show ip route</code> contient bien la route vers 10.10.0.0/16 par 10.255.0.1, et l'interface inter-sites est active. Reste RT-SIE-01 :</p>
<pre class="terminal">RT-SIE-01# show ip interface GigabitEthernet0/1 | include access list
  Outgoing access list is not set
  Inbound  access list is VERS-ADMIN
RT-SIE-01# show access-lists VERS-ADMIN
Extended IP access list VERS-ADMIN
    10 permit ip 10.10.10.0 0.0.0.255 10.10.99.0 0.0.0.255
    20 deny ip any 10.10.99.0 0.0.0.255</pre>
<p><strong>Cause.</strong> L'ACL a été appliquée en entrée sur l'interface de la liaison inter-sites (Gi0/1, 10.255.0.1) au lieu de l'être en sortie sur la sous-interface du VLAN 99. Or toute ACL se termine par un refus implicite (m08-c05) : tout le trafic venant de Grenoble, qui ne correspond à aucune des deux lignes, est rejeté. Le refus implicite n'a pas de compteur, ce qui explique l'absence de correspondances affichées. Le siège ne voyait rien, car son trafic vers Internet ne traverse pas cette interface.</p>
<p><strong>Correction.</strong> Retrait de l'ACL de Gi0/1 (<code>no ip access-group VERS-ADMIN in</code>), rétablissement immédiat vérifié par s.bernard, puis application à l'emplacement prévu (<code>ip access-group VERS-ADMIN out</code> sur la sous-interface du VLAN 99) et test des deux effets attendus : un poste du VLAN 20 ne joint plus SRV-HV01, un serveur du VLAN 10 le joint toujours.</p>
<p><strong>Prévention.</strong> Toute RFC (m15-c04) qui touche au filtrage comporte désormais un plan de test incluant les deux sites, et la vérification est faite avant la fin de la fenêtre de maintenance, pas le lendemain par les utilisateurs.</p>

<h2>Cas 5 : des adresses en 192.168.1.x à l'agence (DHCP)</h2>
<div class="callout cas"><strong>Symptôme rapporté</strong><p>Lundi 9 h, trois utilisateurs de l'agence de Grenoble n'ont « plus rien » : ni lecteurs réseau, ni application, ni ouverture de session normale. Les sept autres postes de l'agence fonctionnent. Aucun changement n'est inscrit au registre.</p></div>
<p><strong>Hypothèses classées.</strong> Une partie seulement d'un site : postes, câblage, ou configuration réseau reçue. Premier test, non intrusif : <code>ipconfig /all</code> sur PC-GRE-006.</p>
<pre class="terminal">   Adresse IPv4. . . . . . . . . . . . . .: 192.168.1.23(préféré)
   Masque de sous-réseau. . . . . . . . . : 255.255.255.0
   Passerelle par défaut. . . . . . . . . : 192.168.1.1
   Serveur DHCP . . . . . . . . . . . . . : 192.168.1.1
   Serveurs DNS. . . . . . . . . . . . . : 192.168.1.1</pre>
<p><strong>Tests dans l'ordre.</strong> L'adresse n'appartient pas au plan d'adressage (10.20.20.0/24) et le serveur DHCP n'est pas celui de l'entreprise : un <strong>serveur DHCP non autorisé</strong> (<em>rogue DHCP</em>) distribue des adresses dans le VLAN 20 de l'agence. Les postes qui ont renouvelé leur bail ce matin ont reçu sa réponse avant celle du serveur légitime, relayée depuis le siège et donc plus lente. Pour le localiser : <code>arp -a</code> sur PC-GRE-006 donne l'adresse MAC de 192.168.1.1, que l'on recherche dans la table MAC du commutateur de l'agence avec <code>show mac address-table address</code> (m07-c01). Elle apparaît sur le port de la salle de réunion.</p>
<p><strong>Cause.</strong> Un visiteur a branché sur la prise murale de la salle de réunion un petit routeur Wi-Fi de voyage pour « avoir du Wi-Fi », dont le serveur DHCP était actif.</p>
<p><strong>Correction.</strong> Débranchement de l'appareil et restitution à son propriétaire avec un rappel de la charte, puis <code>ipconfig /release</code> et <code>ipconfig /renew</code> sur les trois postes ; vérification de leur adresse en 10.20.20.x et de l'ouverture de session.</p>
<p><strong>Prévention.</strong> Activer la surveillance DHCP (<em>DHCP snooping</em>) sur le commutateur de l'agence : seul le port montant vers RT-GRE-01 est déclaré de confiance, et toute offre DHCP reçue sur un autre port est rejetée.</p>
<pre><code class="lang-cisco">SW-GRE-01(config)# ip dhcp snooping
SW-GRE-01(config)# ip dhcp snooping vlan 20
SW-GRE-01(config)# interface GigabitEthernet0/24
SW-GRE-01(config-if)# ip dhcp snooping trust</code></pre>
<p>Testez ce changement en fenêtre de maintenance : selon la plateforme et la présence d'un relais DHCP, l'option 82 insérée par défaut par le commutateur peut faire rejeter les requêtes ; la commande <code>no ip dhcp snooping information option</code> la désactive. Les prises des salles de réunion peuvent aussi être placées dans le VLAN 40 WIFI-INVITES ou désactivées.</p>

<h2>Cas 6 : le mauvais lecteur réseau (Active Directory et GPO)</h2>
<div class="callout cas"><strong>Symptôme rapporté</strong><p>Jeudi, l.petit (service Commercial) ne trouve plus son lecteur S: « Commercial ». Il voit à la place un lecteur P: « Comptabilité » qui lui répond « Accès refusé ». Ses collègues commerciaux ne sont pas touchés, quel que soit le poste.</p></div>
<p><strong>Hypothèses classées.</strong> Un seul utilisateur, sur tous les postes : c'est le compte (m15-c01). Les lecteurs sont distribués par des préférences de stratégie de groupe liées aux unités d'organisation des services (m10-c05). Hypothèses : compte retiré d'un groupe, compte déplacé dans une autre unité d'organisation, GPO modifiée.</p>
<p><strong>Tests dans l'ordre.</strong> Sur le poste de l.petit, <code>gpresult /r /scope user</code> :</p>
<pre class="terminal">PARAMÈTRES UTILISATEUR
-----------------------
    CN=Lucas Petit,OU=Comptabilite,OU=Utilisateurs,DC=ad,DC=durand-transports,DC=example

    Objets Stratégie de groupe appliqués
    -------------------------------------
        GPO-Lecteurs-Comptabilite
        Default Domain Policy</pre>
<p>Le nom distinctif du compte révèle la cause en une ligne : le compte se trouve dans l'unité d'organisation Comptabilité. Il reçoit donc la GPO de ce service (le lecteur P:), mais pas les droits NTFS correspondants, accordés par groupe (m10-c04) : d'où le refus d'accès. Le journal de sécurité des contrôleurs de domaine, si l'audit des modifications de l'annuaire est activé, indique qui a déplacé l'objet et quand.</p>
<p><strong>Cause.</strong> La veille, en réorganisant des comptes dans la console Utilisateurs et ordinateurs Active Directory, un glisser-déposer involontaire a déplacé le compte de l.petit dans l'unité d'organisation voisine.</p>
<p><strong>Correction.</strong> Remise du compte dans l'unité d'organisation Commercial, puis fermeture et réouverture de session de l.petit (un <code>gpupdate /force</code> seul ne suffit pas pour retirer un lecteur déjà mappé selon la configuration de la préférence). Vérification : lecteur S: présent, P: absent.</p>
<p><strong>Prévention.</strong> Effectuer les déplacements de comptes avec PowerShell (<code>Move-ADObject</code>) ou par l'action « Déplacer » plutôt que par glisser-déposer, activer l'audit des modifications d'objets de l'annuaire, et protéger les unités d'organisation contre la suppression accidentelle.</p>

<h2>Cas 7 : une sauvegarde silencieusement en échec depuis trois semaines</h2>
<div class="callout cas"><strong>Symptôme rapporté</strong><p>Le responsable d'exploitation demande la restauration d'un fichier d'export de l'application de suivi des tournées, supprimé par erreur sur SRV-LNX01. Dans le dépôt de SRV-SAV01, la copie la plus récente date de trois semaines. Personne n'avait été alerté.</p></div>
<p><strong>Hypothèses classées.</strong> La tâche de sauvegarde (un script rsync lancé chaque nuit par cron sur SRV-SAV01, m12-c03) ne s'exécute plus, échoue, ou écrit ailleurs. Une date précise d'arrêt existe : on cherche ce qui a changé ce jour-là.</p>
<p><strong>Tests dans l'ordre.</strong></p>
<pre><code class="lang-bash">ls -l --time-style=long-iso /srv/sauvegardes/srv-lnx01/ | tail -n 3
sudo tail -n 4 /var/log/sauvegarde-lnx01.log
journalctl -u cron --since "3 weeks ago" | grep sauvegarde | tail -n 2</code></pre>
<pre class="terminal">Host key verification failed.
rsync: connection unexpectedly closed (0 bytes received so far) [Receiver]
rsync error: unexplained error (code 255) at io.c(232) [Receiver=3.4.1]</pre>
<p>La tâche s'exécute bien chaque nuit, mais échoue. Le registre des changements indique qu'à cette date SRV-LNX01 a été réinstallé sous Debian 13 au lieu d'être mis à niveau.</p>
<p><strong>Cause.</strong> La réinstallation a généré de nouvelles clés d'hôte SSH. Le client SSH de SRV-SAV01 constate que la clé présentée ne correspond plus à celle enregistrée dans son fichier <code>known_hosts</code> et refuse la connexion : c'est exactement la protection prévue contre l'usurpation d'un serveur (m03-c06). Le script ne signalait pas son échec : son code de retour n'était ni contrôlé ni supervisé.</p>
<p><strong>Correction.</strong> On ne supprime pas l'ancienne clé à l'aveugle : on vérifie d'abord que la nouvelle est légitime. Sur la console de SRV-LNX01 (accès local, ou console de l'hyperviseur SRV-HV01) :</p>
<pre><code class="lang-bash">ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code></pre>
<p>Puis, sur SRV-SAV01, sous le compte qui exécute la sauvegarde : <code>ssh-keygen -R srv-lnx01</code> retire l'ancienne clé, et une connexion manuelle (<code>ssh sauvegarde@srv-lnx01</code>) affiche l'empreinte de la nouvelle, que l'on accepte seulement si elle est identique à celle relevée sur la console. On lance ensuite le script à la main, on vérifie la nouvelle copie, et l'on restaure le fichier demandé depuis la copie d'il y a trois semaines, en informant l'exploitation de la perte des modifications intermédiaires.</p>
<p><strong>Prévention.</strong> Trois mesures. Le script commence par <code>set -euo pipefail</code> et se termine sur un code de retour explicite ; Zabbix surveille l'âge de la dernière copie réussie (alerte au-delà de 26 heures, m14-c03) ; un test de restauration est inscrit chaque mois au planning (m12-c04). Lors de la prochaine réinstallation, restaurer les anciennes clés d'hôte depuis la sauvegarde évitera l'incident.</p>
<div class="callout tip"><strong>Leçon</strong><p>Une sauvegarde qui n'est ni supervisée ni testée n'est qu'un espoir. Ce cas est le plus coûteux du chapitre, alors qu'aucun équipement n'est tombé en panne : le défaut était dans l'organisation, pas dans la technique.</p></div>

<h2>Cas 8 : une alerte de menace sur le poste partagé (sécurité)</h2>
<div class="callout cas"><strong>Symptôme rapporté</strong><p>Vendredi 14 h, l.petit appelle depuis PC-SIE-012 : une notification « Sécurité Windows : menaces trouvées » est apparue après qu'il a branché une clé USB reçue lors d'un salon professionnel, et le poste est devenu très lent.</p></div>
<p><strong>Ce qui change dans ce cas.</strong> Dès qu'une compromission est possible, la démarche se modifie (m15-c01, m13-c06) : on ne cherche plus à rétablir au plus vite, on <strong>contient et on préserve</strong>. Pas de redémarrage, pas de nettoyage improvisé, pas de suppression de fichiers.</p>
<p><strong>Actions dans l'ordre.</strong></p>
<ol>
  <li>Demander à l'utilisateur de ne plus rien toucher et de ne pas retirer la clé ni éteindre le poste.</li>
  <li><strong>Isoler</strong> le poste du réseau, sans l'éteindre : débrancher le câble réseau (ou désactiver le port Fa0/12 de SW-SIE-02) et couper le Wi-Fi. La mémoire vive et les journaux restent intacts.</li>
  <li><strong>Escalader immédiatement</strong> selon la procédure de réponse à incident, avec l'heure exacte et les gestes déjà faits.</li>
  <li>Relever, en lecture seule et avec l'accord du responsable sécurité, l'historique des détections de Microsoft Defender :</li>
</ol>
<pre><code class="lang-powershell">Get-MpThreatDetection | Select-Object InitialDetectionTime, ThreatID, ActionSuccess, ProcessName, Resources
Get-MpThreat | Select-Object ThreatID, ThreatName, SeverityID</code></pre>
<p><strong>Analyse (menée avec le niveau 3).</strong> Defender a détecté et mis en quarantaine un exécutable lancé depuis la clé ; une seconde détection, deux minutes plus tard, concerne un fichier déposé dans le profil de l'utilisateur. Autoruns (m15-c03) révèle une tâche planifiée inconnue créée à la même minute : la menace a tenté de s'installer durablement. Les journaux du pare-feu FW-SIE-01 montrent des tentatives de connexion sortantes du poste vers une adresse externe, bloquées par le filtrage.</p>
<p><strong>Cause.</strong> Une clé USB piégée, technique classique d'ingénierie sociale (m13-c01), exécutée par un utilisateur de bonne foi.</p>
<p><strong>Correction.</strong> Sur décision du responsable sécurité : collecte des éléments utiles à l'analyse, réinstallation complète de PC-SIE-012 plutôt qu'un nettoyage (on ne fait jamais confiance à un système compromis), recherche de la même menace sur les autres postes avec la console de l'antivirus, réinitialisation par précaution du mot de passe de l.petit et des autres utilisateurs ayant ouvert une session sur ce poste partagé depuis l'incident. La clé est conservée pour analyse.</p>
<p><strong>Prévention.</strong> Une stratégie de groupe restreignant l'usage des supports amovibles (m13-c02), une sensibilisation rappelant de remettre au service Informatique toute clé d'origine inconnue, et le maintien du filtrage sortant qui a limité les conséquences.</p>
<div class="callout warn"><strong>Piège</strong><p>Le réflexe « je lance une analyse complète, je supprime ce qu'elle trouve et je rends le poste » est le pire possible : il détruit les preuves, laisse en place ce que l'antivirus n'a pas détecté et ne dit rien des autres postes. Sur un poste partagé, plusieurs comptes sont exposés : la réponse doit couvrir tous les utilisateurs du poste.</p></div>

<h2>Synthèse : ce que les huit cas ont en commun</h2>
<table>
  <thead><tr><th>Cas</th><th>Domaine</th><th>Test décisif</th><th>Chapitres mobilisés</th></tr></thead>
  <tbody>
    <tr><td>1 Profil temporaire</td><td>Poste Windows</td><td>Espace libre du disque C:</td><td>m02-c05, m14-c04</td></tr>
    <tr><td>2 Erreur 502</td><td>Serveur Linux</td><td>Statut du service et journal du noyau</td><td>m03-c04, m14-c03</td></tr>
    <tr><td>3 Téléphones muets</td><td>Commutation</td><td><code>show interfaces trunk</code></td><td>m07-c03</td></tr>
    <tr><td>4 Agence coupée</td><td>Routage et ACL</td><td><code>show ip interface</code></td><td>m08-c05</td></tr>
    <tr><td>5 Adresses inconnues</td><td>DHCP</td><td><code>ipconfig /all</code> (serveur DHCP)</td><td>m09-c04, m09-c05, m07-c01</td></tr>
    <tr><td>6 Mauvais lecteur</td><td>AD et GPO</td><td><code>gpresult /r</code> (nom distinctif)</td><td>m10-c04, m10-c05</td></tr>
    <tr><td>7 Sauvegarde en échec</td><td>Sauvegarde</td><td>Journal du script</td><td>m03-c06, m12-c03, m12-c04</td></tr>
    <tr><td>8 Clé USB piégée</td><td>Sécurité</td><td>Historique Defender, Autoruns</td><td>m13-c01, m13-c06</td></tr>
  </tbody>
</table>
<p>Relisez les cas sous l'angle de la méthode plutôt que de la technique. Dans cinq cas sur huit, le registre des changements ou la question « qu'est-ce qui a changé ? » donnait la piste dès la première minute. Dans tous, la délimitation du périmètre (un poste, un compte, un commutateur, un site) désignait le type d'élément en cause avant le moindre test. Le test décisif était presque toujours une commande de lecture, rapide et sans risque. Enfin, la prévention a toujours une dimension organisationnelle : supervision, procédure de recette, plan de test, sensibilisation.</p>

<h2>Conclusion : la fin du parcours, le début du métier</h2>
<p>Vous avez parcouru le matériel, les systèmes, les réseaux, les services, la virtualisation, la sauvegarde, la sécurité et la supervision ; ce module vous a appris à mobiliser ces connaissances avec méthode, à choisir vos outils, à travailler dans un cadre de service et à communiquer. Le métier s'apprend désormais en situation : traitez chaque incident comme une étude de cas, rédigez des clôtures dont vous pourriez faire un chapitre, alimentez la base de connaissances, et demandez-vous toujours ce qui empêchera le prochain ticket. Le projet de synthèse du module vous propose une file de tickets réalistes pour vous y exercer.</p>
`,
  resume: [
    "Chaque cas suit la même trame : symptôme rapporté, hypothèses classées, tests ordonnés, cause racine, correction ou contournement, prévention.",
    "Profil temporaire sur un poste : vérifier d'abord l'espace disque avant de toucher au registre.",
    "Une erreur 502 prouve que le serveur web répond et que l'application en arrière-plan ne répond pas ; le journal du noyau peut révéler un arrêt par manque de mémoire.",
    "Sur un trunk Cisco, switchport trunk allowed vlan add ajoute un VLAN ; sans add, la liste est remplacée.",
    "Une ACL se termine par un refus implicite sans compteur ; son emplacement et son sens comptent autant que son contenu.",
    "Une adresse et un serveur DHCP hors du plan d'adressage signalent un serveur DHCP non autorisé ; DHCP snooping en protège.",
    "gpresult /r affiche le nom distinctif du compte : un compte dans la mauvaise unité d'organisation reçoit les mauvaises GPO.",
    "Une sauvegarde non supervisée et non testée peut échouer en silence ; un changement de clé d'hôte SSH se vérifie avant d'être accepté.",
    "En cas de suspicion de compromission : isoler sans éteindre, escalader, préserver les preuves, réinstaller plutôt que nettoyer.",
    "Le registre des changements, la délimitation du périmètre et les commandes de lecture résolvent la majorité des cas ; la prévention est souvent organisationnelle."
  ],
  glossaire: [
    { terme: "Étude de cas", definition: "Analyse complète d'un incident réel, du symptôme rapporté à la prévention, utilisée pour transmettre un savoir-faire." },
    { terme: "Profil temporaire", definition: "Profil vierge chargé par Windows lorsque le profil de l'utilisateur ne peut pas être chargé ; les modifications sont perdues à la fermeture de session." },
    { terme: "Erreur 502", definition: "Code HTTP Bad Gateway : le serveur intermédiaire (proxy inverse) n'a pas obtenu de réponse valide du serveur applicatif." },
    { terme: "OOM killer", definition: "Mécanisme du noyau Linux qui arrête un processus lorsque la mémoire disponible est épuisée (Out Of Memory)." },
    { terme: "Fuite de mémoire", definition: "Défaut d'un programme qui consomme toujours plus de mémoire sans la libérer, jusqu'à saturer le système." },
    { terme: "Voice VLAN", definition: "VLAN dédié à la téléphonie IP, configuré sur un port d'accès en plus du VLAN des données." },
    { terme: "Refus implicite", definition: "Règle invisible qui termine toute ACL Cisco et rejette le trafic qui ne correspond à aucune ligne." },
    { terme: "Serveur DHCP non autorisé", definition: "Équipement qui distribue des adresses sur un réseau sans y être autorisé (rogue DHCP), souvent un routeur domestique branché par erreur." },
    { terme: "DHCP snooping", definition: "Fonction d'un commutateur qui n'accepte les réponses DHCP que sur les ports déclarés de confiance." },
    { terme: "Nom distinctif", definition: "Chemin complet d'un objet dans l'annuaire Active Directory (distinguished name), qui indique son unité d'organisation." },
    { terme: "Clé d'hôte SSH", definition: "Clé qui identifie un serveur SSH ; son changement inattendu bloque la connexion pour prévenir l'usurpation." },
    { terme: "Confinement", definition: "Ensemble des mesures qui limitent l'extension d'un incident de sécurité, comme l'isolement réseau d'un poste." }
  ],
  videos: [
    { type: "recherche", titre: "étude de cas dépannage informatique helpdesk", detail: "Mises en situation de diagnostic complet, du symptôme à la résolution." },
    { type: "recherche", titre: "rogue DHCP DHCP snooping Cisco explication", detail: "Comprendre le danger d'un serveur DHCP non autorisé et sa prévention sur commutateur Cisco." },
    { type: "chaine", titre: "Formip", detail: "Préparation CCNA en français : rechercher les vidéos sur les trunks, le voice VLAN et les ACL étendues." },
    { type: "chaine", titre: "IT-Connect", detail: "Tutoriels en français sur les GPO, gpresult, les profils Windows et la supervision des sauvegardes." },
    { type: "recherche", titre: "réponse à incident poste compromis isoler ne pas éteindre", detail: "Les premiers gestes face à un poste potentiellement compromis et la préservation des preuves." }
  ]
});
