COURSE.registerExos({
  id: "m15-c05",
  exercices: [
    {
      titre: "Remettre une intervention dans la trame",
      niveau: 1,
      enonce: `
<p>Voici, dans le désordre, les notes d'un technicien sur un incident de l'agence de Grenoble. Remettez-les dans l'ordre de la trame des études de cas (symptôme rapporté, hypothèses classées, tests dans l'ordre, cause racine, correction ou contournement, prévention), puis dites quelle étape manque ou est insuffisante.</p>
<ol type="A">
  <li>Débranchement du routeur Wi-Fi de voyage, <code>ipconfig /release</code> puis <code>/renew</code> sur les postes touchés.</li>
  <li>« Trois postes de l'agence n'ont plus ni lecteurs réseau ni application ; les sept autres fonctionnent. »</li>
  <li><code>ipconfig /all</code> sur PC-GRE-006 : adresse 192.168.1.23, serveur DHCP 192.168.1.1.</li>
  <li>Un visiteur a branché dans la salle de réunion un routeur Wi-Fi dont le serveur DHCP était actif.</li>
  <li>Une partie d'un site seulement : les postes, leur câblage ou la configuration réseau qu'ils reçoivent.</li>
  <li><code>arp -a</code> puis <code>show mac address-table address</code> sur SW-GRE-01 : l'adresse MAC de 192.168.1.1 est vue sur le port de la salle de réunion.</li>
</ol>`,
      correction: `
<p><strong>Ordre</strong> : B (symptôme rapporté) ; E (hypothèses classées, tirées du périmètre) ; C puis F (tests dans l'ordre, du non intrusif vers la localisation) ; D (cause racine) ; A (correction).</p>
<ul>
  <li>Le test C est le bon premier test : non intrusif, dix secondes, et il désigne immédiatement un <strong>serveur DHCP non autorisé</strong> (adresse et serveur hors du plan d'adressage 10.20.20.0/24).</li>
  <li>F localise l'appareil sans se déplacer : adresse MAC de la fausse passerelle, puis table MAC du commutateur.</li>
</ul>
<p><strong>Étape manquante : la prévention.</strong> Sans elle, le prochain visiteur reproduira l'incident. Il faut activer la surveillance DHCP (DHCP snooping) sur SW-GRE-01, avec le seul port montant vers RT-GRE-01 déclaré de confiance, testée en fenêtre de maintenance (option 82), et placer les prises des salles de réunion dans le VLAN 40 WIFI-INVITES ou les désactiver. La <strong>vérification</strong> mérite aussi une ligne : adresses en 10.20.20.x et ouverture de session confirmées sur les trois postes. Enfin, la restitution de l'appareil s'accompagne d'un rappel de la charte.</p>`
    },
    {
      titre: "Une erreur 502 qui ne vient pas de la mémoire",
      niveau: 2,
      enonce: `
<p>Après une mise à jour de l'application de suivi des tournées par l'éditeur, mardi soir, les utilisateurs obtiennent mercredi matin « 502 Bad Gateway ». Contrairement au cas 2 du cours, le service tourne. Vous relevez sur SRV-LNX01 (exemples représentatifs) :</p>
<pre class="terminal">adm.dupont@srv-lnx01:~$ systemctl is-active suivi-tournees
active
adm.dupont@srv-lnx01:~$ sudo tail -n 1 /var/log/nginx/error.log
2026/11/25 06:18:02 [error] 812#812: *2210 connect() failed (111: Connection refused) while connecting to upstream, client: 10.10.20.117, server: suivi.durand-transports.example, request: "GET / HTTP/1.1", upstream: "http://127.0.0.1:8080/"
adm.dupont@srv-lnx01:~$ sudo ss -tlnp
State   Recv-Q  Send-Q   Local Address:Port   Peer Address:Port  Process
LISTEN  0       128            0.0.0.0:22          0.0.0.0:*      users:(("sshd",pid=712,fd=3))
LISTEN  0       511            0.0.0.0:443         0.0.0.0:*      users:(("nginx",pid=812,fd=7))
LISTEN  0       511          127.0.0.1:8081        0.0.0.0:*      users:(("node",pid=2044,fd=21))</pre>
<ol>
  <li>Que prouve l'erreur 502 sur le réseau, le DNS et nginx ? Quelles pistes pouvez-vous écarter d'emblée ?</li>
  <li>Quelle est la cause ? Appuyez-vous sur les trois sorties.</li>
  <li>Quelles sont les deux corrections possibles ? Laquelle choisissez-vous, avec quelles précautions ?</li>
  <li>Pourquoi le mécanisme <code>Restart=on-failure</code> mis en place après le cas 2 n'a-t-il servi à rien ici ?</li>
  <li>Quelle mesure de prévention proposez-vous pour les prochaines mises à jour de l'éditeur ?</li>
</ol>`,
      correction: `
<ol>
  <li>Une 502 est une <strong>réponse HTTP</strong> : le poste a joint SRV-LNX01, le nom a été résolu, la connexion TLS vers nginx a réussi, et nginx fonctionne. On écarte donc le réseau, le DNS, le pare-feu du poste et le certificat. Le problème est entre nginx et l'application qu'il relaie.</li>
  <li>nginx tente de joindre l'application sur <strong>127.0.0.1:8080</strong> et reçoit un refus (<code>111: Connection refused</code>) ; <code>ss</code> montre que l'application tourne bien mais écoute désormais sur <strong>127.0.0.1:8081</strong>. La mise à jour de l'éditeur a changé le port d'écoute par défaut : le service est actif, mais pas là où nginx l'attend. C'est un changement, inscrit au registre la veille.</li>
  <li>Soit remettre l'application sur le port 8080 dans sa propre configuration, soit modifier l'adresse de relais de nginx (8081). On choisit la correction la plus conforme à la configuration documentée, en général le retour au port 8080, en accord avec l'éditeur pour que la prochaine mise à jour ne recommence pas. Précautions : copie datée du fichier modifié, <code>sudo nginx -t</code> avant tout rechargement si l'on touche à nginx, une seule modification, puis vérification par <code>curl -I</code> en local et par un utilisateur.</li>
  <li><code>Restart=on-failure</code> relance un service qui <strong>échoue</strong> ; ici le service ne s'est jamais arrêté : il fonctionne, mais sur le mauvais port. systemd n'a aucune raison de le redémarrer. Un mécanisme de redémarrage ne remplace pas une vérification fonctionnelle.</li>
  <li>Une RFC pour chaque mise à jour de l'éditeur, avec un plan de test explicite : <code>ss -tlnp</code> (port attendu), <code>curl -I https://suivi.durand-transports.example</code> depuis un poste, avant la fin de la fenêtre de maintenance. Et une sonde de supervision HTTP sur l'application elle-même (code 200 attendu), qui aurait alerté dès mardi soir au lieu des utilisateurs du matin.</li>
</ol>`
    },
    {
      titre: "Trunk et ACL : retrouver l'erreur de configuration",
      niveau: 2,
      enonce: `
<p>Deux incidents suivent des interventions réseau.</p>
<p><strong>Incident A.</strong> Pour rétablir les téléphones du premier étage, un collègue a tapé sur SW-SIE-01 la commande ci-dessous (situation du cas 3 du cours : le nouveau SW-SIE-03 n'est encore raccordé que par son lien montant). Depuis, les téléphones fonctionnent, mais plus aucun poste du premier étage n'accède au réseau. Sortie relevée ensuite (exemple représentatif) :</p>
<pre class="terminal">SW-SIE-01(config)# interface GigabitEthernet0/2
SW-SIE-01(config-if)# switchport trunk allowed vlan 30
...
SW-SIE-01# show interfaces trunk
Port        Vlans allowed on trunk
Gi0/2       30</pre>
<p><strong>Incident B.</strong> Une nouvelle ACL étendue <code>VERS-ADMIN</code> doit empêcher les postes du VLAN 20 de joindre le VLAN 99 ADMIN, tout en laissant le VLAN 10 SERVEURS l'administrer. Elle a été appliquée ainsi sur RT-SIE-01, et depuis l'agence de Grenoble n'atteint plus le siège :</p>
<pre><code class="lang-cisco">ip access-list extended VERS-ADMIN
 permit ip 10.10.10.0 0.0.0.255 10.10.99.0 0.0.0.255
 deny   ip any 10.10.99.0 0.0.0.255
interface GigabitEthernet0/1
 ip access-group VERS-ADMIN in</code></pre>
<ol>
  <li>Expliquez l'incident A, puis écrivez la correction complète et sûre (on ne connaît pas avec certitude la liste d'origine : déduisez-la du référentiel et du cours).</li>
  <li>Expliquez l'incident B : pourquoi l'agence est-elle coupée alors qu'aucune ligne ne la mentionne, et pourquoi <code>show access-lists</code> n'affiche-t-il aucune correspondance pour ce trafic ?</li>
  <li>Écrivez la correction de B et les deux tests qui prouvent que l'ACL fait exactement ce qui est demandé.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Incident A</strong> : sans le mot-clé <code>add</code>, la commande <strong>remplace</strong> la liste des VLAN autorisés par le seul VLAN 30. Les téléphones fonctionnent, les postes (VLAN 20), le Wi-Fi invités (VLAN 40) et l'administration (VLAN 99) du premier étage sont coupés. La liste correcte d'un trunk vers un étage d'utilisateurs est celle de m07-c03 : 10, 20, 30, 40 et 99 (celle du cas 3 du cours, à laquelle s'ajoute le VLAN 30) :
<pre><code class="lang-cisco">SW-SIE-01# reload in 10
SW-SIE-01# configure terminal
SW-SIE-01(config)# interface GigabitEthernet0/2
SW-SIE-01(config-if)# switchport trunk allowed vlan 10,20,30,40,99
SW-SIE-01(config-if)# end
SW-SIE-01# show interfaces trunk
SW-SIE-01# reload cancel
SW-SIE-01# copy running-config startup-config</code></pre>
  Ici, on réécrit volontairement la liste complète ; en temps normal, pour ajouter un VLAN, on utilise <code>switchport trunk allowed vlan add 30</code>. Le <code>reload in 10</code> protège contre une erreur qui couperait l'accès à distance. Vérification : un poste, un téléphone et l'administration du commutateur SW-SIE-03 testés.</li>
  <li><strong>Incident B</strong> : l'ACL est appliquée <strong>en entrée de Gi0/1</strong>, l'interface de la liaison inter-sites, alors qu'elle devait l'être <strong>en sortie de la sous-interface du VLAN 99</strong>. Tout le trafic venant de l'agence entre par Gi0/1 ; il ne correspond à aucune des deux lignes (sa destination n'est pas 10.10.99.0/24) et tombe sur le <strong>refus implicite</strong> qui termine toute ACL. Ce refus implicite n'a pas de compteur : <code>show access-lists</code> n'affiche donc aucune correspondance, ce qui peut faire croire, à tort, que l'ACL n'agit pas.</li>
  <li>Correction :
<pre><code class="lang-cisco">RT-SIE-01(config)# interface GigabitEthernet0/1
RT-SIE-01(config-if)# no ip access-group VERS-ADMIN in
RT-SIE-01(config-if)# exit
RT-SIE-01(config)# interface GigabitEthernet0/0.99
RT-SIE-01(config-subif)# ip access-group VERS-ADMIN out</code></pre>
  Premier geste, vérifié par l'agence : le rétablissement immédiat après le retrait. Tests de l'ACL : depuis un poste du VLAN 20, SRV-HV01 (10.10.99.10) ne répond plus (compteur de la ligne <code>deny</code> qui augmente) ; depuis un serveur du VLAN 10, SRV-HV01 répond (compteur de la ligne <code>permit</code>). On teste aussi depuis l'agence que l'accès au siège fonctionne, comme le prévoit désormais tout plan de test de RFC touchant au filtrage.</li>
</ol>`
    },
    {
      titre: "Le mauvais lecteur et le serveur DHCP pirate, au siège cette fois",
      niveau: 2,
      enonce: `
<p>Deux tickets du même jeudi.</p>
<p><strong>Ticket 1.</strong> j.martin (Comptabilité) ne voit plus son lecteur P: et obtient à la place un lecteur S: « Commercial » qui lui refuse l'accès. Ses collègues ne sont pas touchés, quel que soit le poste. Extrait de <code>gpresult /r /scope user</code> (exemple représentatif) :</p>
<pre class="terminal">PARAMÈTRES UTILISATEUR
-----------------------
    CN=Julien Martin,OU=Commercial,OU=Utilisateurs,DC=ad,DC=durand-transports,DC=example

    Objets Stratégie de groupe appliqués
    -------------------------------------
        GPO-Lecteurs-Commercial
        Default Domain Policy</pre>
<p><strong>Ticket 2.</strong> Au deuxième étage du siège, deux postes raccordés à SW-SIE-02 ont reçu une adresse en 192.168.0.0/24, avec 192.168.0.1 comme serveur DHCP et passerelle.</p>
<ol>
  <li>Ticket 1 : quelle ligne donne la cause ? Expliquez le refus d'accès, la correction et sa vérification. Pourquoi un <code>gpupdate /force</code> seul peut-il ne pas suffire ?</li>
  <li>Ticket 1 : qui a fait la modification ? Où le chercher, et à quelle condition ? Quelle prévention proposez-vous ?</li>
  <li>Ticket 2 : décrivez la localisation de l'appareil en deux commandes, et la correction sur les postes.</li>
  <li>Ticket 2 : écrivez la configuration de DHCP snooping pour le VLAN 20 de SW-SIE-02, sachant que ses ports montants sont Gi0/1 (vers SW-SIE-01) et Port-channel1 (vers SW-SIE-03). Quelle précaution prenez-vous avant de l'appliquer ?</li>
</ol>`,
      correction: `
<ol>
  <li>La ligne du <strong>nom distinctif</strong> : <code>OU=Commercial</code>. Le compte de j.martin se trouve dans l'unité d'organisation Commercial ; il reçoit donc la GPO de ce service (lecteur S:) et plus celle de la Comptabilité. Les droits NTFS, eux, sont accordés par groupe : il n'est pas membre du groupe du service Commercial, d'où le refus. Correction : remettre le compte dans <code>OU=Comptabilite</code> (de préférence avec <code>Move-ADObject</code> ou l'action « Déplacer »), puis faire fermer et rouvrir la session. Un <code>gpupdate /force</code> seul ne retire pas forcément un lecteur déjà mappé : cela dépend de l'action configurée dans la préférence de la GPO. Vérification : <code>gpresult /r /scope user</code> montre <code>OU=Comptabilite</code> et la GPO-Lecteurs-Comptabilite ; P: présent, S: absent.</li>
  <li>Dans le journal Sécurité des contrôleurs de domaine, <strong>à condition</strong> que l'audit des modifications de l'annuaire soit activé : il indique qui a déplacé l'objet et quand. Prévention : déplacements par PowerShell ou par l'action « Déplacer » plutôt que par glisser-déposer, audit des modifications activé, unités d'organisation protégées contre la suppression accidentelle.</li>
  <li>Sur un poste touché, <code>arp -a</code> donne l'adresse MAC de 192.168.0.1 ; sur SW-SIE-02, <code>show mac address-table address</code> suivi de cette adresse indique le port où l'appareil est branché. On le débranche, puis <code>ipconfig /release</code> et <code>ipconfig /renew</code> sur les postes touchés, et l'on vérifie une adresse en 10.10.20.x et l'ouverture de session. On recherche aussi les autres postes de l'étage qui ont pu recevoir un bail du serveur pirate.</li>
  <li>
<pre><code class="lang-cisco">SW-SIE-02(config)# ip dhcp snooping
SW-SIE-02(config)# ip dhcp snooping vlan 20
SW-SIE-02(config)# interface GigabitEthernet0/1
SW-SIE-02(config-if)# ip dhcp snooping trust</code></pre>
  Seuls les ports montants, par lesquels arrivent les réponses du relais de RT-SIE-01, sont de confiance : Gi0/1 ci-dessus et, de la même façon, l'interface Port-channel1 (m07-c05) : toute offre DHCP reçue sur un port d'accès est rejetée. Précaution : l'appliquer en <strong>fenêtre de maintenance</strong> et tester qu'un poste obtient toujours une adresse, car l'option 82 insérée par défaut peut, selon la plateforme et le relais, faire rejeter les requêtes (<code>no ip dhcp snooping information option</code> la désactive).</li>
</ol>`
    },
    {
      titre: "Rendre une sauvegarde bruyante quand elle échoue",
      niveau: 3,
      enonce: `
<p>Le script de sauvegarde lancé chaque nuit par cron sur SRV-SAV01 était le suivant :</p>
<pre><code class="lang-bash">#!/bin/bash
mkdir -p /srv/sauvegardes/srv-lnx01/$(date +%F)
rsync -a sauvegarde@srv-lnx01:/srv/suivi/ /srv/sauvegardes/srv-lnx01/$(date +%F)/ &gt;&gt; /var/log/sauvegarde-lnx01.log 2&gt;&amp;1
echo "Sauvegarde terminée" &gt;&gt; /var/log/sauvegarde-lnx01.log</code></pre>
<p>Il a échoué pendant trois semaines après la réinstallation de SRV-LNX01 (« Host key verification failed », code 255), sans alerte.</p>
<ol>
  <li>Relevez les défauts du script qui ont rendu l'échec silencieux, et le message trompeur qu'il produit.</li>
  <li>Réécrivez-le pour qu'il : s'arrête à la première erreur ; n'attende jamais une saisie au clavier ; refuse une clé d'hôte inconnue ou modifiée ; journalise un résultat « OK » ou « ECHEC » avec le code ; sorte avec le code d'erreur de rsync ; enregistre l'heure de la dernière réussite.</li>
  <li>Écrivez le petit script qui renvoie l'âge en heures de la dernière réussite, utilisable par un élément Zabbix, et le seuil d'alerte du cours.</li>
  <li>Décrivez la procédure sûre pour accepter la nouvelle clé d'hôte de SRV-LNX01, et ce qui aurait évité l'incident lors de la réinstallation.</li>
</ol>`,
      correction: `
<p><strong>1. Défauts</strong> : pas de <code>set -euo pipefail</code> ; le code de retour de rsync n'est ni testé ni propagé : le script se termine toujours avec le code de la dernière commande, <code>echo</code>, donc 0 ; il écrit « Sauvegarde terminée » même après un échec, ce qui trompe le lecteur du journal ; rien n'enregistre la date de la dernière réussite, donc rien ne peut être supervisé ; et le comportement SSH n'est pas maîtrisé (une invite de clé inconnue ferait attendre une saisie dans cron).</p>
<p><strong>2. Script corrigé</strong> (analysé sans erreur par <code>bash -n</code>) :</p>
<pre><code class="lang-bash">#!/bin/bash
# /usr/local/sbin/sauvegarde-lnx01.sh : copie /srv/suivi de SRV-LNX01 vers SRV-SAV01 (lancé par cron sur SRV-SAV01)
set -euo pipefail
RACINE=/srv/sauvegardes/srv-lnx01
DEST="$RACINE/$(date +%F)"
JOURNAL=/var/log/sauvegarde-lnx01.log
mkdir -p "$DEST"
if rsync -a -e "ssh -o BatchMode=yes -o StrictHostKeyChecking=yes" &#92;
     sauvegarde@srv-lnx01:/srv/suivi/ "$DEST/" &gt;&gt;"$JOURNAL" 2&gt;&amp;1; then
  echo "$(date '+%F %T') OK $DEST" &gt;&gt;"$JOURNAL"
  date +%s &gt; "$RACINE/derniere-reussite"
else
  code=$?
  echo "$(date '+%F %T') ECHEC code $code" &gt;&gt;"$JOURNAL"
  exit "$code"
fi</code></pre>
<ul>
  <li><code>BatchMode=yes</code> : SSH n'attend jamais de saisie (mot de passe ou confirmation) ; il échoue à la place.</li>
  <li><code>StrictHostKeyChecking=yes</code> : une clé inconnue ou modifiée est refusée ; la clé doit être préparée dans <code>known_hosts</code>.</li>
  <li>La commande placée dans le <code>if</code> n'interrompt pas le script malgré <code>set -e</code> ; dans la branche <code>else</code>, <code>$?</code> contient le code de rsync (comportement vérifié lors de la rédaction : un code 255 est bien journalisé puis renvoyé).</li>
</ul>
<p><strong>3. Âge de la dernière réussite</strong> :</p>
<pre><code class="lang-bash">#!/bin/bash
# age-sauvegarde.sh : renvoie l'âge en heures de la dernière copie réussie (pour Zabbix)
set -euo pipefail
derniere=$(cat /srv/sauvegardes/srv-lnx01/derniere-reussite)
echo $(( ( $(date +%s) - derniere ) / 3600 ))</code></pre>
<p>Un déclencheur Zabbix alerte au-delà de <strong>26 heures</strong> (une nuit manquée plus une marge). Une alerte sur l'âge détecte aussi le cas où le script ne s'exécute plus du tout, ce qu'aucun message d'échec ne signalerait. Un test de restauration mensuel complète le dispositif.</p>
<p><strong>4. Nouvelle clé d'hôte</strong> : relever l'empreinte sur la console de SRV-LNX01 (accès local ou console de l'hyperviseur) avec <code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code> ; sur SRV-SAV01, sous le compte qui exécute la sauvegarde, <code>ssh-keygen -R srv-lnx01</code>, puis une connexion manuelle <code>ssh sauvegarde@srv-lnx01</code> qui affiche l'empreinte, acceptée seulement si elle est identique. Lancer le script à la main et vérifier le journal. Lors d'une réinstallation, <strong>restaurer les anciennes clés d'hôte</strong> depuis la sauvegarde évite l'incident.</p>`
    },
    {
      titre: "Poste compromis : trier les bons et les mauvais gestes",
      niveau: 3,
      enonce: `
<p>Vendredi 14 h 05, PC-SIE-012 affiche « Sécurité Windows : menaces trouvées » après que Lucas Petit a branché une clé USB reçue sur un salon. Un technicien débutant propose le plan suivant :</p>
<ol>
  <li>Lancer une analyse complète de Defender et supprimer tout ce qu'elle trouve.</li>
  <li>Redémarrer le poste pour « nettoyer la mémoire ».</li>
  <li>Retirer la clé USB et la jeter.</li>
  <li>Rendre le poste à l.petit si l'analyse ne trouve plus rien.</li>
  <li>Changer le mot de passe de l.petit.</li>
</ol>
<ol>
  <li>Commentez chaque geste : conservé, modifié ou interdit, et pourquoi.</li>
  <li>Donnez la séquence correcte des premières minutes.</li>
  <li>Écrivez les commandes de lecture qui relèvent l'historique des détections, et dites à quelle condition vous les lancez.</li>
  <li>Le niveau 3 constate une tâche planifiée inconnue créée à la minute de la détection, et des connexions sortantes bloquées par FW-SIE-01. Quelle décision sur le poste, et quelles mesures pour les autres comptes et postes ?</li>
  <li>Rédigez la clôture du ticket selon les quatre questions du cours.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Analyse et suppression : interdit</strong> en première intention. Cela détruit des preuves, laisse ce que l'antivirus n'a pas détecté et ne dit rien des autres postes.</li>
      <li><strong>Redémarrage : interdit.</strong> Il efface la mémoire vive, qui contient des preuves, et peut déclencher une persistance installée par la menace.</li>
      <li><strong>Jeter la clé : interdit.</strong> Elle est conservée pour analyse. Ne pas la retirer tant qu'on n'en a pas reçu la consigne.</li>
      <li><strong>Rendre le poste : interdit.</strong> On ne fait jamais confiance à un système compromis : la décision revient au responsable sécurité, et c'est en général une réinstallation.</li>
      <li><strong>Changer le mot de passe : conservé mais étendu</strong>, sur décision de la réponse à incident : tous les utilisateurs ayant ouvert une session sur ce poste partagé depuis l'incident sont exposés.</li>
    </ul>
  </li>
  <li>Demander à l'utilisateur de ne plus rien toucher et de ne pas éteindre ; <strong>isoler</strong> le poste sans l'éteindre (câble débranché ou port Fa0/12 de SW-SIE-02 désactivé, Wi-Fi coupé) ; <strong>escalader immédiatement</strong> selon la procédure de réponse à incident, avec l'heure exacte et les gestes déjà faits ; noter tout dans le ticket.</li>
  <li>
<pre><code class="lang-powershell">Get-MpThreatDetection | Select-Object InitialDetectionTime, ThreatID, ActionSuccess, ProcessName, Resources
Get-MpThreat | Select-Object ThreatID, ThreatName, SeverityID</code></pre>
  Commandes de lecture seule, lancées <strong>avec l'accord du responsable sécurité</strong>, une fois le poste isolé.</li>
  <li>La menace a tenté de s'installer durablement et de communiquer vers l'extérieur : <strong>réinstallation complète</strong> du poste après collecte des éléments utiles, plutôt qu'un nettoyage. Recherche de la même menace sur les autres postes depuis la console de l'antivirus ; réinitialisation des mots de passe de tous les comptes ayant ouvert une session sur PC-SIE-012 depuis l'incident ; maintien du filtrage sortant qui a limité les conséquences.</li>
  <li>
<pre><code class="lang-text">Cause : clé USB piégée reçue sur un salon et branchée par un utilisateur de bonne
foi (ingénierie sociale) ; exécutable détecté et mis en quarantaine par Defender,
second fichier déposé dans le profil, tâche planifiée de persistance créée,
connexions sortantes bloquées par FW-SIE-01.
Actions : isolement du poste à 14:10 sans extinction, escalade à 14:12, relevé
des détections avec accord du responsable sécurité, collecte des éléments,
réinstallation complète de PC-SIE-012, réinitialisation des mots de passe des
comptes exposés, recherche de la menace sur le parc. Clé conservée pour analyse.
Vérification : poste réinstallé contrôlé (Autoruns sans entrée inconnue),
aucune détection sur les autres postes, aucune connexion sortante suspecte.
Prévention : GPO restreignant les supports amovibles, sensibilisation (toute clé
d'origine inconnue est remise au service Informatique), filtrage sortant maintenu.</code></pre></li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Deux utilisateurs différents obtiennent un profil temporaire sur le même poste partagé. Quel test faites-vous en premier ?", choix: ["Supprimer leurs profils dans la clé ProfileList du registre", "Vérifier l'espace libre du disque C:", "Réinstaller Windows", "Réinitialiser les deux mots de passe"], bonne: 1, explication: "Deux comptes touchés sur un même poste désignent le poste. Le rasoir d'Ockham commande de vérifier d'abord l'espace disque : dix secondes, aucun risque. Toucher au registre sur un disque plein ne réglerait rien et risquerait de faire perdre des données." },
      { q: "L'application de suivi des tournées renvoie « 502 Bad Gateway ». Que pouvez-vous écarter immédiatement ?", choix: ["Un arrêt de l'application relayée par nginx", "Une fuite de mémoire de l'application", "Un mauvais port de relais dans la configuration de nginx sur SRV-LNX01", "Un problème de réseau ou de DNS entre le poste et le serveur"], bonne: 3, explication: "Une 502 est une réponse HTTP de nginx : le poste a joint le serveur, le nom a été résolu. Le problème se situe entre nginx et l'application qu'il relaie." },
      { q: "Le journal du noyau contient « Out of memory: Killed process 1504 (node) ». Que s'est-il passé ?", choix: ["Le noyau a arrêté le processus le plus gourmand faute de mémoire", "L'administrateur a arrêté l'application par erreur", "nginx a refusé la connexion de l'application parce que son certificat a expiré", "Le disque du serveur est plein"], bonne: 0, explication: "L'OOM killer du noyau arrête un processus quand la mémoire est épuisée. Ici l'application Node.js, victime d'une fuite de mémoire, a été arrêtée : nginx reçoit alors un refus et renvoie une 502." },
      { q: "Après le cas 2, le service est configuré avec Restart=on-failure. De quoi s'agit-il ?", choix: ["De la résolution définitive du problème", "D'un correctif qui supprime définitivement la fuite de mémoire de l'application", "D'une réduction des interruptions, pas d'une résolution", "D'une alerte de supervision"], bonne: 2, explication: "Le redémarrage automatique limite la durée d'une prochaine interruption ; la cause (fuite de mémoire) reste. Un problème est ouvert et transmis à l'éditeur." },
      { q: "Pour ajouter le VLAN 30 à un trunk qui autorise déjà 10, 20 et 99, quelle commande utilisez-vous ?", choix: ["switchport trunk allowed vlan 30", "switchport trunk allowed vlan add 30", "switchport access vlan 30", "switchport voice vlan 30"], bonne: 1, explication: "Le mot-clé add ajoute le VLAN à la liste. Sans add, la liste est remplacée par le seul VLAN 30 et les autres VLAN sont coupés. Les deux dernières commandes concernent un port d'accès." },
      { q: "Les téléphones d'un nouveau commutateur restent sur « Recherche réseau », les postes du même commutateur fonctionnent. Que vérifiez-vous sur le commutateur amont ?", choix: ["La liste des VLAN autorisés sur le trunk", "Le PoE des téléphones", "Le serveur DNS configuré sur les postes du deuxième étage", "La table de routage du pare-feu"], bonne: 0, explication: "Les postes fonctionnent, donc le lien et le trunk existent ; les téléphones allumés prouvent le PoE. Il reste à suivre le chemin : le VLAN 30 manque probablement sur le trunk amont." },
      { q: "Une ACL appliquée en entrée de l'interface inter-sites ne contient que des lignes visant le VLAN 99. Que devient le trafic de l'agence vers les serveurs ?", choix: ["Il passe, car aucune ligne ne le mentionne", "Il passe, mais il est journalisé par le routeur", "Il est redirigé vers le VLAN 99", "Il est rejeté par le refus implicite"], bonne: 3, explication: "Toute ACL se termine par un refus implicite : le trafic qui ne correspond à aucune ligne est rejeté. Ce refus n'a pas de compteur, ce qui peut tromper à la lecture de show access-lists." },
      { q: "Un poste de l'agence affiche une adresse 192.168.1.23 et un serveur DHCP 192.168.1.1. Quelle est l'hypothèse principale ?", choix: ["Le relais DHCP de RT-GRE-01 est absent depuis le dernier changement", "L'étendue DHCP de l'agence est pleine", "Un serveur DHCP non autorisé répond sur le réseau", "Le poste a une adresse APIPA"], bonne: 2, explication: "Une adresse et un serveur DHCP hors du plan d'adressage signalent un serveur DHCP pirate. Un relais absent ou une étendue pleine produiraient une adresse APIPA en 169.254.x.x." },
      { q: "Avec DHCP snooping, quel port du commutateur de l'agence déclarez-vous de confiance ?", choix: ["Tous les ports d'accès des bureaux", "Le port de la salle de réunion où se trouvait l'appareil", "Aucun port, pour tout bloquer", "Le seul port montant vers le routeur RT-GRE-01"], bonne: 3, explication: "Seul le port par lequel arrivent les réponses du serveur légitime, relayées par RT-GRE-01, est de confiance : toute offre DHCP reçue sur un autre port est rejetée." },
      { q: "gpresult /r /scope user affiche CN=Lucas Petit,OU=Comptabilite,... pour un commercial. Que concluez-vous ?", choix: ["Le compte est dans la mauvaise unité d'organisation", "Le compte a été supprimé puis recréé", "La GPO du service Commercial est corrompue", "Le poste n'est plus membre du domaine"], bonne: 0, explication: "Le nom distinctif indique l'unité d'organisation du compte. Placé dans OU=Comptabilite, il reçoit les GPO liées à cette unité, mais pas les droits NTFS, accordés par groupe." },
      { q: "Une sauvegarde par rsync échoue chaque nuit avec « Host key verification failed » depuis la réinstallation du serveur source. Quelle est la bonne correction ?", choix: ["Ajouter StrictHostKeyChecking=no au script", "Supprimer le fichier known_hosts entier de tous les comptes de SRV-SAV01", "Vérifier l'empreinte sur la console du serveur, puis remplacer l'ancienne clé", "Désactiver SSH et utiliser un partage non chiffré"], bonne: 2, explication: "Le refus est une protection contre l'usurpation : on vérifie d'abord la nouvelle empreinte sur la console (ssh-keygen -lf), puis on retire l'ancienne clé (ssh-keygen -R) et on accepte la nouvelle si elle est identique." },
      { q: "Quelle mesure aurait détecté une sauvegarde qui ne s'exécute plus du tout ?", choix: ["Un message « Sauvegarde terminée » à la fin du script", "Une alerte sur l'âge de la dernière copie réussie", "Un journal plus détaillé de rsync", "Un second script identique lancé à une autre heure"], bonne: 1, explication: "Un script qui ne tourne plus ne produit aucun message d'échec. La supervision de l'âge de la dernière réussite (alerte au-delà de 26 heures) détecte l'échec comme l'absence d'exécution." },
      { q: "Une alerte de menace apparaît sur un poste après le branchement d'une clé USB inconnue. Quel est le premier geste technique ?", choix: ["Isoler le poste du réseau sans l'éteindre", "Lancer une analyse complète et tout supprimer", "Redémarrer en mode sans échec", "Retirer la clé et la formater"], bonne: 0, explication: "On contient et on préserve : isolement réseau sans extinction (la mémoire vive contient des preuves), puis escalade immédiate. Analyse improvisée, redémarrage et formatage détruisent des preuves." },
      { q: "Sur un poste partagé compromis, pourquoi réinitialiser les mots de passe de plusieurs utilisateurs ?", choix: ["Parce que la charte l'impose chaque trimestre", "Parce que l'antivirus l'exige pour lever la quarantaine", "Parce que les comptes ouverts sur ce poste sont exposés", "Parce que la réinstallation efface les comptes du domaine"], bonne: 2, explication: "Une menace active sur un poste peut capturer les identifiants de toute personne qui s'y connecte : la réponse doit couvrir tous les utilisateurs du poste depuis l'incident." }
    ]
  },
  tp: {
    titre: "Rejouer quatre études de cas sur le laboratoire",
    duree: "3 h",
    objectif: "Reproduire sur les VM et dans Packet Tracer quatre pannes des études de cas (502 par arrêt de l'application relayée, trunk incomplet, serveur DHCP pirate, clé d'hôte SSH changée qui fait échouer la sauvegarde), les diagnostiquer avec la trame du chapitre, puis mettre en place la prévention correspondante.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13, nginx, SSH) à l'adresse 10.10.10.30/24 sur le réseau interne VirtualBox LAB, avec le paquet python3",
      "Une VM SRV-SAV01 (Debian 13) à l'adresse 10.10.10.50/24 sur LAB, avec les paquets rsync et openssh-client",
      "Une VM cliente (Windows 11 ou Debian 13) sur LAB",
      "Cisco Packet Tracer 8.2 ou plus récent",
      "Un journal d'intervention et le modèle de clôture de m15-c04"
    ],
    etapes: [
      { titre: "Préparer une application relayée par nginx", html: `
<p>Sur SRV-LNX01, créez une application minimale qui écoute en local sur le port 8080, sous forme de service systemd :</p>
<pre><code class="lang-bash">sudo mkdir -p /srv/suivi
echo "Suivi des tournées - application" | sudo tee /srv/suivi/index.html
sudo nano /etc/systemd/system/suivi-tournees.service</code></pre>
<pre><code class="lang-text">[Unit]
Description=Application de suivi des tournées (laboratoire)
After=network.target

[Service]
ExecStart=/usr/bin/python3 -m http.server 8080 --bind 127.0.0.1 --directory /srv/suivi
User=www-data

[Install]
WantedBy=multi-user.target</code></pre>
<p>Dans <code>/etc/nginx/sites-available/default</code> (copie préalable : <code>sudo cp -a /etc/nginx/sites-available/default /root/default.bak</code>), remplacez dans le bloc <code>location /</code> la ligne <code>try_files $uri $uri/ =404;</code> par <code>proxy_pass http://127.0.0.1:8080;</code>, puis :</p>
<pre><code class="lang-bash">sudo systemctl daemon-reload
sudo systemctl enable --now suivi-tournees
sudo nginx -t &amp;&amp; sudo systemctl reload nginx
curl -s http://10.10.10.30/</code></pre>
<p>La page de l'application doit s'afficher depuis le client.</p>` },
      { titre: "Cas 2 rejoué : la 502 et le redémarrage automatique", html: `
<p>Simulez l'arrêt brutal de l'application, comme l'aurait fait l'OOM killer :</p>
<pre><code class="lang-bash">sudo systemctl kill -s KILL suivi-tournees</code></pre>
<p>Depuis le client, constatez la 502 (<code>curl -sI http://10.10.10.30/</code>). Diagnostiquez dans l'ordre du cours, en notant chaque résultat :</p>
<pre><code class="lang-bash">curl -I http://127.0.0.1:8080/
sudo tail -n 3 /var/log/nginx/error.log
systemctl status suivi-tournees --no-pager
journalctl -k --since "today" | grep -i "out of memory"</code></pre>
<p>La dernière commande ne renvoie rien ici : l'arrêt a été provoqué par un signal, pas par le noyau ; notez comment <code>systemctl status</code> l'indique. Rétablissez le service, puis ajoutez le redémarrage automatique avec <code>sudo systemctl edit suivi-tournees</code> :</p>
<pre><code class="lang-text">[Service]
Restart=on-failure
RestartSec=5s</code></pre>
<p>Reproduisez l'arrêt brutal et vérifiez qu'après cinq secondes le service est de nouveau actif et la page accessible. Expliquez dans votre journal pourquoi ce n'est qu'une mesure de réduction d'interruption.</p>` },
      { titre: "Variante : le service actif sur le mauvais port", html: `
<p>Modifiez le port de l'application dans le fichier de service (8081 au lieu de 8080), puis <code>sudo systemctl daemon-reload</code> et <code>sudo systemctl restart suivi-tournees</code>. Constatez de nouveau la 502, alors que <code>systemctl is-active suivi-tournees</code> répond <code>active</code>. Trouvez la cause avec <code>sudo ss -tlnp</code> et le journal d'erreurs de nginx, comme dans l'exercice 2, corrigez par une seule modification, puis vérifiez. Notez pourquoi <code>Restart=on-failure</code> ne pouvait rien ici.</p>` },
      { titre: "Cas 3 rejoué : le trunk incomplet", html: `
<p>Dans Packet Tracer : deux commutateurs 2960 (SW-SIE-01 et SW-SIE-03) reliés par un trunk entre Gi0/2 de SW-SIE-01 et Gi0/1 de SW-SIE-03, un routeur 2911 (RT-SIE-01) relié à SW-SIE-01 par un trunk sur Fa0/24, avec les sous-interfaces des VLAN 20 et 30 et un serveur DHCP Packet Tracer (pools 10.10.20.0/24 et 10.10.30.0/24, relais <code>ip helper-address</code> sur chaque sous-interface, comme au TP de m09-c05). Sur SW-SIE-03, un PC dans le VLAN 20 et un second PC qui joue le téléphone dans le VLAN 30. Configurez d'abord le trunk de SW-SIE-01 avec <code>switchport trunk allowed vlan 10,20,40,99</code> : le « téléphone » n'obtient pas d'adresse, le PC si. Diagnostiquez en suivant le chemin (<code>show vlan brief</code> sur SW-SIE-03, <code>show interfaces trunk</code> sur SW-SIE-01), puis corrigez avec <code>switchport trunk allowed vlan add 30</code>. Enfin, tapez volontairement la commande sans <code>add</code> et observez que le PC du VLAN 20 perd son accès : c'est le piège du cours. Rétablissez la liste complète.</p>` },
      { titre: "Cas 5 rejoué : le serveur DHCP pirate", html: `
<p>Toujours dans Packet Tracer, branchez sur un port d'accès du VLAN 20 de SW-SIE-03 un routeur domestique (<em>Home Router</em>) dont le serveur DHCP est actif par défaut, et un nouveau PC qui demande une adresse. Selon l'ordre des réponses, il peut obtenir une adresse du réseau domestique (192.168.0.x par défaut). Localisez l'appareil : <code>arp -a</code> sur le PC touché (onglet <em>Command Prompt</em>), puis <code>show mac address-table</code> sur SW-SIE-03. Débranchez-le, redemandez une adresse. Activez enfin DHCP snooping sur SW-SIE-03 :</p>
<pre><code class="lang-cisco">ip dhcp snooping
ip dhcp snooping vlan 20,30
interface GigabitEthernet0/1
 ip dhcp snooping trust</code></pre>
<p>Rebranchez le routeur domestique et vérifiez que les PC obtiennent toujours une adresse du serveur légitime. Si les PC n'obtiennent plus rien, testez <code>no ip dhcp snooping information option</code> en mode de configuration globale (option 82) et notez le résultat : c'est la raison pour laquelle ce changement se teste en fenêtre de maintenance.</p>` },
      { titre: "Cas 7 rejoué : préparer la sauvegarde", html: `
<p>Sur SRV-LNX01, créez le compte de sauvegarde : <code>sudo adduser --disabled-password --gecos "" sauvegarde</code>. Sur SRV-SAV01, sous root, générez une clé et déposez-la sur SRV-LNX01 (en passant temporairement par un compte disposant d'un mot de passe, ou par copie manuelle du fichier dans <code>/home/sauvegarde/.ssh/authorized_keys</code>, droits 600, propriétaire sauvegarde), puis préparez le fichier <code>known_hosts</code> en vérifiant l'empreinte :</p>
<pre><code class="lang-bash">ssh-keygen -t ed25519 -N "" -f /root/.ssh/id_ed25519
ssh-keyscan srv-lnx01 &gt; /tmp/cle-lnx01
ssh-keygen -lf /tmp/cle-lnx01</code></pre>
<p>Comparez l'empreinte ed25519 affichée avec celle relevée sur la console de SRV-LNX01 (<code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code>) ; si elles sont identiques : <code>cat /tmp/cle-lnx01 &gt;&gt; /root/.ssh/known_hosts</code>. Le nom <code>srv-lnx01</code> doit se résoudre : ajoutez au besoin <code>10.10.10.30 srv-lnx01</code> dans <code>/etc/hosts</code> de SRV-SAV01. Installez ensuite le script corrigé de l'exercice 5 dans <code>/usr/local/sbin/sauvegarde-lnx01.sh</code> (<code>chmod 700</code>), ainsi que le script d'âge, et lancez une première sauvegarde à la main : le journal doit contenir une ligne OK.</p>` },
      { titre: "Cas 7 rejoué : la clé d'hôte qui change", html: `
<p>Simulez la réinstallation de SRV-LNX01 en régénérant ses clés d'hôte, après avoir mis les anciennes de côté :</p>
<pre><code class="lang-bash">sudo mkdir -p /root/anciennes-cles
sudo mv /etc/ssh/ssh_host_* /root/anciennes-cles/
sudo ssh-keygen -A
sudo systemctl restart ssh</code></pre>
<p>Sur SRV-SAV01, relancez le script : il échoue. Relevez le message de <code>/var/log/sauvegarde-lnx01.log</code> et le code de sortie (<code>echo $?</code>), et constatez que le script d'âge renvoie une valeur qui augmente. Appliquez la procédure sûre (empreinte relevée sur la console, <code>ssh-keygen -R srv-lnx01</code>, nouvelle clé acceptée seulement si elle est identique), relancez et vérifiez la ligne OK. Puis appliquez la prévention du cours : restaurez les anciennes clés d'hôte sur SRV-LNX01 (<code>sudo sh -c 'cp -a /root/anciennes-cles/ssh_host_* /etc/ssh/'</code>, le motif étant ainsi développé avec les droits de root, puis redémarrage de ssh) et observez de nouveau l'échec côté SRV-SAV01, que vous corrigez de la même façon : retenez que restaurer les clés <strong>au moment</strong> de la réinstallation, avant toute connexion, est ce qui évite l'incident.</p>` },
      { titre: "Rédiger les quatre clôtures", html: `
<p>Pour chacune des quatre pannes, rédigez la clôture selon la trame du chapitre : symptôme rapporté, hypothèses classées, tests dans l'ordre avec leurs résultats, cause racine, correction ou contournement, vérification, prévention. Ajoutez pour chacune la ligne du tableau de synthèse du cours : domaine, test décisif, chapitres mobilisés. Comparez enfin : dans combien de cas la question « qu'est-ce qui a changé ? » donnait-elle la piste dès la première minute ?</p>` }
    ],
    verification: [
      "L'application est servie par nginx en relais ; son arrêt brutal produit une 502 diagnostiquée par curl local, journal nginx et systemctl status",
      "Le redémarrage automatique relance le service en quelques secondes, et son inefficacité face au mauvais port est expliquée",
      "Dans Packet Tracer, le VLAN 30 manquant sur le trunk est diagnostiqué et corrigé avec add, et l'effet de la commande sans add est observé",
      "Le serveur DHCP pirate est localisé par la table MAC, puis neutralisé par DHCP snooping avec le seul port montant de confiance",
      "Le script de sauvegarde journalise OK puis ECHEC avec le code 255 après le changement de clé, et le script d'âge reflète l'échec",
      "La nouvelle clé d'hôte n'est acceptée qu'après comparaison de l'empreinte relevée sur la console",
      "Les quatre clôtures sont rédigées selon la trame, prévention comprise"
    ],
    pourAllerPlusLoin: `
<p>Si vous disposez du domaine de laboratoire du module m10, rejouez le cas 6 : déplacez un compte de test d'une unité d'organisation à une autre par glisser-déposer, observez avec <code>gpresult /r /scope user</code> le nom distinctif et les GPO appliquées, activez l'audit des modifications de l'annuaire, refaites le déplacement et retrouvez l'événement correspondant dans le journal Sécurité du contrôleur de domaine. Remettez enfin le compte en place avec <code>Move-ADObject</code>.</p>`
  }
});
