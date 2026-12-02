COURSE.registerExos({
  id: "m03-c04",
  exercices: [
    {
      titre: "Choisir la bonne commande apt ou dpkg et lire dpkg -l",
      niveau: 1,
      enonce: `
<p><strong>Partie A.</strong> Pour chaque besoin, donnez la commande exacte (avec <code>sudo</code> seulement si elle est nécessaire) :</p>
<ol>
  <li>Rafraîchir la liste des paquets disponibles avant une installation.</li>
  <li>Voir quels paquets installés ont une version plus récente disponible.</li>
  <li>Appliquer les mises à jour sans jamais supprimer de paquet.</li>
  <li>Appliquer une mise à jour qui exige de remplacer une bibliothèque par une autre.</li>
  <li>Savoir quelle version de nginx est installée et de quel dépôt elle provient.</li>
  <li>Désinstaller nginx en conservant sa configuration, puis, plus tard, faire disparaître aussi sa configuration.</li>
  <li>Savoir quel paquet a installé le fichier <code>/usr/sbin/nginx</code>.</li>
  <li>Lister les fichiers installés par le paquet <code>nginx-common</code>.</li>
  <li>Installer le fichier local <code>agent-sauvegarde_2.1_amd64.deb</code> avec ses dépendances.</li>
  <li>Terminer une installation interrompue par une coupure de connexion.</li>
</ol>
<p><strong>Partie B.</strong> Interprétez la sortie suivante :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ dpkg -l nginx screen plocate unattended-upgrades
Desired=Unknown/Install/Remove/Purge/Hold
| Status=Not/Inst/Conf-files/Unpacked/halF-conf/Half-inst/trig-aWait/Trig-pend
|/ Err?=(none)/Reinst-required (Status,Err: uppercase=bad)
||/ Name           Version          Architecture Description
+++-==============-================-============-==============================================
ii  nginx          1.26.3-3+deb13u1 amd64        small, powerful, scalable web/proxy server
ii  plocate        1.1.23-1         amd64        much faster locate
rc  screen         4.9.1-3          amd64        terminal multiplexer with VT100/ANSI terminal emulation
dpkg-query: no packages found matching unattended-upgrades</pre>`,
      correction: `
<p><strong>Partie A</strong> :</p>
<pre><code class="lang-bash">sudo apt update                               # 1. index seulement, n'installe rien
apt list --upgradable                         # 2. consultation : pas de sudo
sudo apt upgrade                              # 3. ne supprime jamais de paquet
sudo apt full-upgrade                         # 4. autorise les suppressions exigées par les dépendances
apt policy nginx                              # 5. versions installée et candidate, dépôt d'origine
sudo apt remove nginx                         # 6a. configuration conservée dans /etc
sudo apt purge nginx                          # 6b. paquet et configuration supprimés
dpkg -S /usr/sbin/nginx                       # 7. quel paquet possède ce fichier ?
dpkg -L nginx-common                          # 8. fichiers installés par le paquet
sudo apt install ./agent-sauvegarde_2.1_amd64.deb   # 9. le ./ indique un fichier local
sudo dpkg --configure -a                      # 10. termine les configurations en suspens</code></pre>
<p>Pour le point 9, <code>sudo dpkg -i</code> installerait le fichier mais ne résoudrait pas les dépendances ; <code>apt install</code> suivi d'un chemin le fait. Sans le <code>./</code>, apt chercherait un paquet de ce nom dans les dépôts.</p>
<p><strong>Partie B</strong> : les deux premières lettres donnent l'état souhaité et l'état réel.</p>
<ul>
  <li><code>ii</code> pour <strong>nginx</strong> et <strong>plocate</strong> : installés normalement. Le suffixe <code>+deb13u1</code> de nginx signale une mise à jour publiée après la sortie de Debian 13.</li>
  <li><code>rc</code> pour <strong>screen</strong> : supprimé avec <code>remove</code>, mais ses fichiers de configuration sont encore présents. <code>sudo apt purge screen</code> ferait disparaître la ligne.</li>
  <li><strong>unattended-upgrades</strong> : dpkg ne le connaît pas, il n'a jamais été installé. Les mises à jour de sécurité automatiques ne sont donc pas actives sur ce serveur : c'est un point à corriger (voir l'exercice de TP).</li>
</ul>
<p>Les numéros de version de cette sortie sont donnés à titre d'exemple.</p>
<p><strong>Erreurs fréquentes</strong> : croire que <code>apt update</code> met à jour le système ; utiliser <code>sudo</code> pour une simple consultation (sans danger, mais inutile) ; confondre <code>dpkg -S</code> (quel paquet pour ce fichier) et <code>dpkg -L</code> (quels fichiers pour ce paquet) ; penser qu'un paquet en <code>rc</code> est encore installé.</p>`
    },
    {
      titre: "Relire la configuration des dépôts d'un serveur et la corriger",
      niveau: 2,
      enonce: `
<p>Vous reprenez un serveur Debian 13 installé par un prestataire chez un client. <code>apt update</code> affiche des avertissements de sources en double, et le prestataire a « ajouté des dépôts pour avoir des versions plus récentes ». Voici sa configuration :</p>
<pre class="terminal">adm.dupont@SRV-CLIENT:~$ cat /etc/apt/sources.list
deb http://deb.debian.org/debian stable main non-free-firmware
deb http://deb.debian.org/debian sid main
deb http://archive.ubuntu.com/ubuntu noble main universe
adm.dupont@SRV-CLIENT:~$ cat /etc/apt/sources.list.d/debian.sources
Types: deb
URIs: http://deb.debian.org/debian
Suites: trixie trixie-updates
Components: main non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg</pre>
<ol>
  <li>Relevez tous les problèmes de cette configuration et expliquez le risque de chacun.</li>
  <li>D'où viennent les avertissements de sources en double ?</li>
  <li>Écrivez le fichier <code>debian.sources</code> correct pour Debian 13 et indiquez ce que vous faites de <code>sources.list</code>.</li>
  <li>Comment vérifiez-vous ensuite qu'un paquet déjà installé, par exemple nginx, ne provient pas d'un dépôt indésirable ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Problèmes</strong> :
    <ul>
      <li><code>stable</code> au lieu du nom de code : ce nom générique changera de cible à la sortie de Debian 14 ; un simple <code>apt upgrade</code> lancerait alors une migration de version majeure non préparée ;</li>
      <li><code>sid</code> (la version de développement) mélangée à la version stable : dépendances incohérentes, le fameux « FrankenDebian » ;</li>
      <li>un dépôt <strong>Ubuntu</strong> sur un serveur Debian : paquets construits pour une autre distribution, même risque, aggravé ;</li>
      <li><strong>aucun dépôt de sécurité</strong> (<code>trixie-security</code> sur <code>security.debian.org</code>) : les correctifs de sécurité n'arrivent qu'avec les versions intermédiaires, avec des semaines de retard ; unattended-upgrades n'appliquerait que les mises à jour des versions intermédiaires (origine Debian, active par défaut avec Debian-Security), avec le même retard.</li>
    </ul>
  </li>
  <li>Aujourd'hui, <code>stable</code> désigne Trixie : la ligne <code>stable main non-free-firmware</code> du <code>sources.list</code> décrit le même dépôt que le bloc <code>trixie</code> de <code>debian.sources</code>. apt lit les deux fichiers et signale les doublons.</li>
  <li>Fichier correct, au format deb822 (deux blocs séparés par une ligne vide), édité avec <code>sudoedit /etc/apt/sources.list.d/debian.sources</code> :
<pre><code class="lang-text">Types: deb
URIs: http://deb.debian.org/debian
Suites: trixie trixie-updates
Components: main non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg

Types: deb
URIs: http://security.debian.org/debian-security
Suites: trixie-security
Components: main non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg</code></pre>
  Vérifiez le nom exact du trousseau avec <code>ls /usr/share/keyrings/</code> (<code>.gpg</code> ou <code>.pgp</code> selon la version du paquet). Quant à <code>sources.list</code>, tout son contenu est à retirer : on le met de côté plutôt que de le supprimer, pour garder une trace (<code>sudo mv /etc/apt/sources.list /etc/apt/sources.list.2026-11-21.bak</code> ; apt ne lit que <code>sources.list</code> et les fichiers <code>.list</code> ou <code>.sources</code> de <code>sources.list.d</code>). Puis <code>sudo apt update</code>, qui ne doit plus afficher d'avertissement.</li>
  <li><code>apt policy nginx</code> : la ligne marquée <code>***</code> est la version installée et les lignes en dessous indiquent de quel dépôt elle provient. Une version venant de <code>sid</code> ou d'Ubuntu serait plus récente que la version candidate de Trixie ; il faudrait alors planifier un retour aux versions de Trixie, ce qui peut être délicat. C'est la raison pour laquelle on ne mélange jamais les dépôts.</li>
</ol>
<p><strong>Erreurs fréquentes</strong> : supprimer seulement la ligne Ubuntu en gardant <code>sid</code> ; remplacer <code>trixie</code> par <code>stable</code> « pour ne plus avoir à modifier le fichier » ; oublier la ligne vide qui sépare deux blocs deb822 ; ajouter un dépôt tiers dans <code>debian.sources</code> au lieu de son propre fichier <code>.sources</code> avec sa propre clé.</p>`
    },
    {
      titre: "Lire systemctl status et le journal pour expliquer deux pannes",
      niveau: 2,
      enonce: `
<p><strong>Lundi</strong>, après la coupure électrique du week-end, l'application de suivi des tournées ne répond plus. Le serveur a redémarré normalement.</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ systemctl status nginx
○ nginx.service - A high performance web server and a reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; disabled; preset: enabled)
     Active: inactive (dead)
       Docs: man:nginx(8)</pre>
<p><strong>Mardi</strong>, après une modification du site par un collègue suivie d'un <code>sudo systemctl restart nginx</code>, l'application est de nouveau inaccessible :</p>
<pre class="terminal">adm.dupont@SRV-LNX01:~$ systemctl status nginx
× nginx.service - A high performance web server and a reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled; preset: enabled)
     Active: failed (Result: exit-code) since Tue 2026-11-24 08:02:13 CET; 4min ago
       Docs: man:nginx(8)
    Process: 1834 ExecStartPre=/usr/sbin/nginx -t -q -g daemon on; master_process on; (code=exited, status=1/FAILURE)
        CPU: 21ms

Nov 24 08:02:13 SRV-LNX01 systemd[1]: Starting nginx.service - A high performance web server and a reverse proxy server...
Nov 24 08:02:13 SRV-LNX01 nginx[1834]: 2026/11/24 08:02:13 [emerg] 1834#1834: unknown directive "rot" in /etc/nginx/sites-enabled/tournees:4
Nov 24 08:02:13 SRV-LNX01 nginx[1834]: nginx: configuration file /etc/nginx/nginx.conf test failed
Nov 24 08:02:13 SRV-LNX01 systemd[1]: nginx.service: Control process exited, code=exited, status=1/FAILURE
Nov 24 08:02:13 SRV-LNX01 systemd[1]: Failed to start nginx.service - A high performance web server and a reverse proxy server.</pre>
<ol>
  <li>Lundi : quelle est la cause ? Que signifient <code>disabled</code> et <code>preset: enabled</code> ? Corrigez en une commande et vérifiez en deux.</li>
  <li>Mardi : quelle est la cause exacte (fichier, ligne) ? Pourquoi <code>restart</code> a-t-il provoqué une coupure, alors qu'un <code>reload</code> n'en aurait pas provoqué ?</li>
  <li>Écrivez la procédure de correction de mardi, puis la procédure que le collègue aurait dû suivre pour modifier le site.</li>
  <li>Quelle commande lancez-vous en premier, sur n'importe quel serveur, pour repérer toutes les unités en échec ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Lundi</strong> : le service est <strong>désactivé</strong> (<code>disabled</code>) : il ne démarre plus avec la machine. Il fonctionnait jusqu'ici parce qu'il avait été démarré, mais quelqu'un a lancé <code>systemctl disable nginx</code> (ou l'a arrêté puis désactivé pendant un test) : le redémarrage du serveur a révélé l'oubli. <code>preset: enabled</code> indique seulement la politique par défaut du paquet (activé à l'installation sous Debian). Correction et vérification :
<pre><code class="lang-bash">sudo systemctl enable --now nginx    # activer ET démarrer
systemctl is-active nginx            # active
systemctl is-enabled nginx           # enabled</code></pre></li>
  <li><strong>Mardi</strong> : le journal indique <code>unknown directive "rot"</code> dans <code>/etc/nginx/sites-enabled/tournees</code>, <strong>ligne 4</strong> : une faute de frappe sur la directive <code>root</code>. Le test de configuration (<code>ExecStartPre=/usr/sbin/nginx -t</code>) échoue, donc nginx ne démarre pas. <code>restart</code> <strong>arrête d'abord</strong> le service, puis tente de le relancer : l'arrêt a réussi, le démarrage a échoué, d'où la coupure. Avec <code>reload</code>, nginx aurait refusé la nouvelle configuration et <strong>continué de tourner avec l'ancienne</strong>, comme le montre l'exemple du cours.</li>
  <li><strong>Correction</strong> :
<pre><code class="lang-bash">sudoedit /etc/nginx/sites-available/tournees   # corriger rot en root, ligne 4
sudo nginx -t                                   # syntax is ok / test is successful
sudo systemctl start nginx
systemctl status nginx                          # active (running)
journalctl -u nginx --since today               # plus d'erreur après la correction</code></pre>
  On corrige le fichier de <code>sites-available</code> : celui de <code>sites-enabled</code> n'est qu'un lien symbolique vers lui. <strong>Procédure correcte de modification</strong> : copie de sécurité datée du fichier, modification avec <code>sudoedit</code>, <code>sudo nginx -t</code>, puis <code>sudo systemctl reload nginx</code> seulement si le test est réussi, et vérification de l'état et du journal.</li>
  <li><code>systemctl --failed</code> : la liste des unités en échec, première commande d'un diagnostic.</li>
</ol>
<p>Les sorties ci-dessus sont des exemples représentatifs : le symbole en tête de ligne (<code>○</code> inactif, <code>×</code> échec), les numéros de processus et les dates varient.</p>
<p><strong>Erreurs fréquentes</strong> : redémarrer le serveur « pour voir » au lieu de lire <code>Loaded</code> et <code>Active</code> ; confondre <code>preset: enabled</code> et l'état réel ; modifier une configuration et appliquer avec <code>restart</code> sans <code>nginx -t</code> ; corriger seulement le service (<code>start</code>) le lundi sans l'activer, ce qui reproduira la panne au prochain redémarrage.</p>`
    },
    {
      titre: "Interroger le journal et maîtriser sa taille",
      niveau: 2,
      enonce: `
<p>Écrivez la commande <code>journalctl</code> (ou la configuration) qui répond à chaque besoin sur SRV-LNX01. <code>adm.dupont</code> est membre du groupe <code>adm</code>.</p>
<ol>
  <li>Toutes les erreurs (et plus graves) depuis le dernier démarrage.</li>
  <li>Les messages de nginx du 19 novembre 2026 entre 8 h et 9 h.</li>
  <li>Suivre en direct les messages du service <code>tournees-sync</code> pendant un test.</li>
  <li>Les avertissements (et plus graves) du démarrage <strong>précédent</strong>, pour comprendre un redémarrage inattendu dans la nuit.</li>
  <li>La liste des démarrages enregistrés.</li>
  <li>Les utilisations de <code>sudo</code> depuis hier.</li>
  <li>Les 50 dernières lignes du service SSH.</li>
  <li>Les messages du noyau depuis le démarrage.</li>
  <li>La place occupée par le journal, puis la suppression immédiate des entrées de plus de 30 jours.</li>
  <li>Une limite permanente de 500 Mo et une conservation de trois mois, sans modifier le fichier principal de journald.</li>
</ol>
<p>Question complémentaire : pourquoi <code>journalctl -p warning</code> affiche-t-il aussi des messages <code>err</code> ? Et pourquoi un technicien qui n'est ni dans <code>adm</code> ni dans <code>systemd-journal</code> ne voit-il presque rien sans <code>sudo</code> ?</p>`,
      correction: `
<pre><code class="lang-bash">journalctl -p err -b                                                    # 1
journalctl -u nginx --since "2026-11-19 08:00" --until "2026-11-19 09:00"  # 2
sudo journalctl -fu tournees-sync                                       # 3 (sudo facultatif pour un membre d'adm)
journalctl -b -1 -p warning                                             # 4
journalctl --list-boots                                                 # 5
journalctl _COMM=sudo --since yesterday                                 # 6
journalctl -u ssh -n 50                                                 # 7
journalctl -k -b                                                        # 8
journalctl --disk-usage                                                 # 9a
sudo journalctl --vacuum-time=30d                                       # 9b</code></pre>
<p><strong>10.</strong> Fichier de surcharge, créé avec <code>sudo mkdir -p /etc/systemd/journald.conf.d</code> puis <code>sudoedit /etc/systemd/journald.conf.d/taille.conf</code> :</p>
<pre><code class="lang-text">[Journal]
SystemMaxUse=500M
MaxRetentionSec=3month</code></pre>
<pre><code class="lang-bash">sudo systemctl restart systemd-journald
journalctl --disk-usage</code></pre>
<ul>
  <li>Le service SSH s'appelle <code>ssh</code> sous Debian (point 7) ; <code>-u sshd</code> ne renverrait rien.</li>
  <li><code>-b -1</code> suppose un journal persistant, ce qui est le cas sur Debian 12 et 13 (<code>/var/log/journal/</code>).</li>
  <li>Les options se combinent librement : <code>-u</code>, <code>-p</code>, <code>--since</code> et <code>-b</code> s'additionnent comme des filtres successifs.</li>
  <li>Le fichier de surcharge, plutôt que <code>/etc/systemd/journald.conf</code>, survit aux mises à jour et se retire facilement.</li>
</ul>
<p><strong>Question complémentaire</strong> : <code>-p</code> sélectionne la priorité indiquée <strong>et toutes les plus graves</strong> (warning = 4 ; err = 3, crit = 2, alert = 1, emerg = 0). Un utilisateur ordinaire ne voit que ses propres messages ; les groupes <code>adm</code> et <code>systemd-journal</code> donnent la lecture de tout le journal, sans aucun autre droit d'administration.</p>
<p><strong>Erreurs fréquentes</strong> : chercher dans <code>/var/log/syslog</code>, absent depuis Debian 12 ; oublier les guillemets autour d'une date contenant une espace (<code>--since "2026-11-19 08:00"</code>) ; oublier de redémarrer <code>systemd-journald</code> après la création de la surcharge ; utiliser <code>-b 1</code> (le premier démarrage enregistré) au lieu de <code>-b -1</code> (le précédent).</p>`
    },
    {
      titre: "Corriger une unité de service et surcharger nginx",
      niveau: 3,
      enonce: `
<p>L'éditeur de l'application des tournées livre un second programme, <code>/opt/tournees/bin/tournees-export</code>, qui exporte en continu les tournées vers le logiciel de facturation. Il doit tourner sous le compte <code>svc-tournees</code>, démarrer avec la machine une fois le réseau opérationnel et redémarrer seul en cas de plantage. La documentation de l'éditeur précise : « l'option <code>--daemon</code> place le programme en arrière-plan ; sans elle, il reste au premier plan ». Un technicien a écrit l'unité suivante :</p>
<pre><code class="lang-text"># /usr/lib/systemd/system/tournees-export.service
[Unit]
Description=Export des tournées vers la facturation
After=network.target

[Service]
Type=simple
User=svc-tournee
ExecStart=tournees-export --daemon --config /etc/tournees/export.conf
Restart=on-failure</code></pre>
<p>Il a ensuite corrigé une erreur dans le fichier, puis tapé <code>sudo systemctl restart tournees-export</code> : rien n'a changé, et <code>systemctl status</code> affiche un avertissement sur un fichier modifié sur le disque.</p>
<ol>
  <li>Relevez toutes les erreurs (il y en a au moins six, emplacement et procédure compris) et expliquez la conséquence de chacune.</li>
  <li>Écrivez l'unité corrigée, son emplacement et les commandes de mise en service et de vérification.</li>
  <li>Le responsable veut aussi que nginx soit relancé automatiquement s'il s'arrête de façon anormale, sans toucher au fichier livré par le paquet. Écrivez la procédure, le contenu de la surcharge, et la commande qui permet de revenir en arrière.</li>
</ol>`,
      correction: `
<p><strong>1. Erreurs</strong> :</p>
<table>
  <thead><tr><th>Erreur</th><th>Conséquence</th></tr></thead>
  <tbody>
    <tr><td>Fichier dans <code>/usr/lib/systemd/system/</code></td><td>Répertoire des unités livrées par les paquets : le fichier pourrait être écrasé ou perdu lors d'une mise à jour. Les unités de l'administrateur vont dans <code>/etc/systemd/system/</code>, prioritaire.</td></tr>
    <tr><td><code>User=svc-tournee</code> (sans s)</td><td>Le compte n'existe pas : le service échoue au démarrage.</td></tr>
    <tr><td><code>ExecStart</code> sans chemin absolu</td><td>La commande doit être donnée en chemin absolu, <code>/opt/tournees/bin/tournees-export</code>.</td></tr>
    <tr><td><code>--daemon</code> avec <code>Type=simple</code></td><td>Le programme se met lui-même en arrière-plan : le processus lancé se termine aussitôt et systemd croit que le service s'est arrêté.</td></tr>
    <tr><td><code>After=network.target</code> sans <code>Wants=network-online.target</code></td><td>Le programme peut démarrer avant que le réseau soit réellement opérationnel et échouer (cas réel du cours) ; il faut <code>After=network-online.target</code> et <code>Wants=network-online.target</code>.</td></tr>
    <tr><td>Section <code>[Install]</code> absente</td><td><code>systemctl enable</code> ne sait pas à quelle cible rattacher le service : il ne démarrera pas avec la machine.</td></tr>
    <tr><td>Pas de <code>daemon-reload</code> après modification</td><td>systemd garde l'ancienne version en mémoire : le <code>restart</code> a utilisé l'unité d'avant la correction, d'où l'avertissement.</td></tr>
  </tbody>
</table>
<p><strong>2. Unité corrigée</strong>, dans <code>/etc/systemd/system/tournees-export.service</code> (créée avec <code>sudoedit</code>) :</p>
<pre><code class="lang-text">[Unit]
Description=Export des tournées vers la facturation
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=svc-tournees
Group=svc-tournees
WorkingDirectory=/var/lib/tournees
ExecStart=/opt/tournees/bin/tournees-export --config /etc/tournees/export.conf
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target</code></pre>
<pre><code class="lang-bash">sudo mv /usr/lib/systemd/system/tournees-export.service /root/tournees-export.service.ancien   # retirer l'ancien fichier
sudo systemctl daemon-reload
sudo systemctl enable --now tournees-export
systemctl is-active tournees-export ; systemctl is-enabled tournees-export
systemctl cat tournees-export                    # unité réellement utilisée
journalctl -u tournees-export -b                 # messages depuis le démarrage
systemctl --failed</code></pre>
<p>La recette complète, comme dans le cas réel du cours, se termine par un redémarrage du serveur suivi de la vérification de l'état du service.</p>
<p><strong>3. Surcharge de nginx</strong> :</p>
<pre><code class="lang-bash">sudo systemctl edit nginx</code></pre>
<p>Dans l'éditeur qui s'ouvre, saisissez (le fichier est enregistré dans <code>/etc/systemd/system/nginx.service.d/override.conf</code> et systemd est rechargé automatiquement) :</p>
<pre><code class="lang-text">[Service]
Restart=on-failure
RestartSec=5</code></pre>
<pre><code class="lang-bash">systemctl cat nginx               # l'unité d'origine, puis la surcharge
sudo systemctl restart nginx      # pour que le processus en cours prenne en compte la nouvelle politique
sudo systemctl revert nginx       # retour arrière : supprime toutes les surcharges</code></pre>
<p>Seules les deux directives sont remplacées ; le reste de l'unité continue de suivre les mises à jour du paquet.</p>
<p><strong>Erreurs fréquentes</strong> : copier l'unité de nginx dans <code>/etc/systemd/system/nginx.service</code> pour la modifier (elle ne suivrait plus les mises à jour du paquet) ; utiliser <code>Restart=always</code> sans réfléchir (le service serait relancé même après un arrêt normal) ; garder <code>--daemon</code> en changeant de type sans comprendre ; oublier <code>enable</code>.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Que fait la commande sudo apt update ?", choix: ["Elle met à jour tous les paquets installés à partir des dépôts déclarés", "Elle met à jour apt lui-même", "Elle télécharge les index des dépôts sans rien installer", "Elle passe Debian à la version suivante"], bonne: 2, explication: "apt update rafraîchit seulement la liste de ce qui est disponible (/var/lib/apt/lists). Les mises à jour s'installent avec apt upgrade ou apt full-upgrade ; un changement de version majeure se prépare et passe par la modification des dépôts." },
      { q: "Quelle est la différence entre apt upgrade et apt full-upgrade ?", choix: ["full-upgrade peut supprimer des paquets si une dépendance l'exige, upgrade jamais", "full-upgrade installe aussi les paquets recommandés du dépôt sid, en plus des mises à jour", "upgrade ne met à jour que le noyau", "Aucune, ce sont des synonymes"], bonne: 0, explication: "apt upgrade met à jour sans jamais supprimer ; full-upgrade autorise les suppressions nécessaires, par exemple pour certains changements de noyau ou de bibliothèque. Aucune des deux ne va chercher de paquet dans un dépôt non déclaré, et upgrade concerne tous les paquets." },
      { q: "Vous désinstallez nginx avec sudo apt remove nginx. Que reste-t-il ?", choix: ["Rien du tout", "Le programme lui-même, désactivé mais prêt à être relancé avec systemctl start", "Les pages du site seulement", "Ses fichiers de configuration dans /etc, et la ligne rc dans dpkg -l"], bonne: 3, explication: "remove conserve la configuration ; dpkg -l affiche alors l'état rc. purge supprime aussi la configuration. Le programme lui-même est bien retiré, et les données déposées par l'administrateur (comme /var/www/tournees) ne sont pas gérées par le paquet." },
      { q: "Après une coupure de connexion pendant une mise à jour, toute commande apt échoue en demandant de lancer une commande dpkg. Laquelle ?", choix: ["sudo dpkg -i", "sudo dpkg --configure -a", "sudo dpkg -l", "sudo dpkg -S"], bonne: 1, explication: "dpkg --configure -a termine proprement les configurations restées en suspens ; un apt full-upgrade complète ensuite l'opération. dpkg -i installe un fichier .deb, dpkg -l liste les paquets et dpkg -S cherche le paquet propriétaire d'un fichier." },
      { q: "Comment savoir quel paquet a installé le fichier /usr/sbin/nginx ?", choix: ["dpkg -L /usr/sbin/nginx", "apt show /usr/sbin/nginx", "dpkg -S /usr/sbin/nginx", "apt policy /usr/sbin/nginx"], bonne: 2, explication: "dpkg -S cherche le paquet propriétaire d'un fichier. dpkg -L fait l'inverse (fichiers d'un paquet, à partir de son nom), apt show et apt policy attendent un nom de paquet." },
      { q: "Un collègue veut ajouter le dépôt sid sur SRV-LNX01 pour obtenir une version plus récente d'un logiciel. Que lui répondez-vous ?", choix: ["Non : mélanger des versions de Debian crée des dépendances incohérentes (FrankenDebian) très difficiles à réparer", "Oui, à condition de remplacer trixie par stable", "Oui, apt choisira toujours, pour chaque paquet, la version la plus sûre et la mieux testée parmi tous les dépôts déclarés", "Oui, si l'on ajoute aussi le dépôt d'Ubuntu"], bonne: 0, explication: "On ne mélange jamais les versions ni les distributions. Remplacer trixie par stable provoquerait une migration non préparée à la prochaine version ; apt installe la version la plus récente disponible, pas la plus sûre ; ajouter Ubuntu aggraverait le problème. Un dépôt tiers s'ajoute dans son propre fichier .sources, avec sa clé." },
      { q: "Que fait unattended-upgrades avec sa configuration par défaut ?", choix: ["Il installe toutes les mises à jour, y compris le passage à Debian 14", "Il redémarre le serveur chaque nuit", "Il envoie la liste des paquets à Debian", "Il installe chaque jour les correctifs de sécurité et des versions intermédiaires"], bonne: 3, explication: "Par défaut, les origines Debian (versions intermédiaires de trixie) et Debian-Security sont actives : ces correctifs sont appliqués quotidiennement, déclenchés par les timers apt-daily et apt-daily-upgrade. Jamais de version majeure ; le redémarrage automatique est une option désactivée par défaut." },
      { q: "Quelle est la différence entre systemctl start et systemctl enable ?", choix: ["Aucune", "start lance le service maintenant, enable l'inscrit pour le démarrage de la machine", "enable lance le service maintenant et à chaque démarrage, start seulement pour la session en cours", "start rend le service permanent, enable le teste"], bonne: 1, explication: "Ce sont deux axes indépendants : état courant (start, stop) et démarrage automatique (enable, disable). enable seul ne lance rien maintenant ; enable --now fait les deux." },
      { q: "Un service installé par un prestataire fonctionnait, mais il n'a pas redémarré après une coupure électrique. Quelle vérification fait apparaître la cause probable ?", choix: ["systemctl reload service", "apt policy service", "systemctl is-enabled service, qui répond disabled", "journalctl --vacuum-size=100M"], bonne: 2, explication: "Un service démarré mais jamais activé fonctionne jusqu'au prochain redémarrage. is-enabled répond disabled ; la correction est systemctl enable --now. reload relit une configuration, apt policy concerne les versions de paquets et --vacuum-size réduit le journal." },
      { q: "Où placez-vous le fichier d'unité d'un service que vous écrivez vous-même ?", choix: ["Dans /etc/systemd/system/", "Dans /usr/lib/systemd/system/", "Dans /etc/init.d/", "Dans /var/lib/systemd/"], bonne: 0, explication: "/etc/systemd/system/ accueille les unités et surcharges de l'administrateur et a priorité. /usr/lib/systemd/system/ est réservé aux paquets, qui l'écrasent lors des mises à jour ; /etc/init.d/ contient les anciens scripts SysV ; /var/lib/systemd/ stocke l'état interne de systemd." },
      { q: "Vous venez de modifier un fichier d'unité. Que faut-il faire avant de redémarrer le service ?", choix: ["Redémarrer le serveur", "Lancer apt update", "Rien, systemd relit le fichier à chaque démarrage du service", "Lancer sudo systemctl daemon-reload"], bonne: 3, explication: "systemd garde les unités en mémoire : sans daemon-reload, il utilise l'ancienne version et status signale que le fichier a changé sur le disque. Redémarrer le serveur fonctionnerait, mais de façon disproportionnée ; apt n'a aucun rôle ici." },
      { q: "Comment ajouter Restart=on-failure à nginx sans modifier le fichier livré par le paquet ?", choix: ["En modifiant /usr/lib/systemd/system/nginx.service", "Avec sudo systemctl edit nginx, qui crée une surcharge dans /etc/systemd/system/nginx.service.d/", "En ajoutant la directive Restart=on-failure dans /etc/nginx/nginx.conf, lu par systemd au démarrage", "Avec sudo systemctl enable --restart nginx"], bonne: 1, explication: "systemctl edit crée un fichier override.conf qui ne remplace que les directives indiquées et recharge systemd. Modifier le fichier du paquet serait écrasé à la mise à jour ; nginx.conf configure nginx, pas systemd ; l'option --restart d'enable n'existe pas." },
      { q: "Que montre journalctl -p err -b ?", choix: ["Uniquement les messages de priorité err, sans les plus graves, du démarrage précédent", "Les messages du noyau seulement", "Les messages de priorité err et plus graves depuis le dernier démarrage", "Les erreurs de nginx depuis hier"], bonne: 2, explication: "-p sélectionne une priorité et toutes les plus graves (crit, alert, emerg) ; -b limite au démarrage en cours, -b -1 désignerait le précédent. Le noyau seul s'obtient avec -k, et une unité avec -u." },
      { q: "Un technicien cherche les échecs de connexion SSH dans /var/log/auth.log sur SRV-LNX01 (Debian 13) et ne trouve pas le fichier. Que lui conseillez-vous ?", choix: ["De consulter le journal de systemd : journalctl -u ssh", "De réinstaller openssh-server", "De créer le fichier avec touch", "De redémarrer le service ssh"], bonne: 0, explication: "Depuis Debian 12, rsyslog n'est plus installé par défaut : les messages sont dans le journal de systemd, et le service SSH s'appelle ssh sous Debian. Créer le fichier ne le remplirait pas ; réinstaller ou redémarrer ne change rien. On installe rsyslog seulement si un outil exige des fichiers texte." },
      { q: "Le disque est plein. Vous supprimez avec rm un fichier access.log de 3 Go en cours d'écriture par nginx, mais df ne montre aucun espace libéré. Que fallait-il faire ?", choix: ["Redémarrer le serveur à chaque fois", "Utiliser rm -f", "Déplacer le fichier dans /tmp, vidé automatiquement, pour libérer immédiatement l'espace du disque", "Vider le fichier sans le supprimer avec sudo truncate -s 0, puis corriger la rotation"], bonne: 3, explication: "Un fichier supprimé mais encore ouvert par un processus occupe toujours sa place jusqu'à sa fermeture. truncate vide le fichier en place. -f ne change rien à ce mécanisme ; /tmp est en mémoire sur Debian 13 et un déplacement ne réglerait rien ; redémarrer nginx libérerait l'espace, pas besoin du serveur entier, mais la vraie correction est la règle logrotate." }
    ]
  },
  tp: {
    titre: "Installer nginx, gérer paquets et services, exploiter le journal sur SRV-LNX01",
    duree: "2 h 30",
    objectif: "Contrôler les dépôts, mettre à jour, installer et publier le site de suivi des tournées avec nginx, interroger dpkg, activer les mises à jour de sécurité automatiques, piloter les services avec systemctl, écrire une unité et une surcharge, et diagnostiquer une erreur grâce au journal.",
    materiel: [
      "La VM SRV-LNX01 (Debian 13) avec les comptes du TP de m03-c03 (adm.dupont, svc-tournees)",
      "Une capture instantanée prise avant le TP",
      "Un accès Internet depuis la VM pour les dépôts Debian",
      "Deux sessions ouvertes sur le serveur en adm.dupont"
    ],
    etapes: [
      { titre: "Donner la lecture du journal à adm.dupont et examiner les dépôts", html: `
<pre><code class="lang-bash">sudo usermod -aG adm adm.dupont
exit</code></pre>
<p>Reconnectez-vous, vérifiez avec <code>id</code> que <code>4(adm)</code> apparaît, puis :</p>
<pre><code class="lang-bash">ls /etc/apt/sources.list.d/
cat /etc/apt/sources.list.d/debian.sources
cat /etc/apt/sources.list
ls /usr/share/keyrings/</code></pre>
<p>Notez le format utilisé par votre serveur (deb822, ancien format, ou les deux), les suites et composants déclarés, et la présence du dépôt <code>trixie-security</code>. Si seul <code>sources.list</code> existe, ne le convertissez pas maintenant : la rubrique « Pour aller plus loin » propose <code>apt modernize-sources</code>.</p>` },
      { titre: "Mettre le serveur à jour en lisant ce qu'apt propose", html: `
<pre><code class="lang-bash">sudo apt update
apt list --upgradable
sudo apt upgrade
tail -n 20 /var/log/apt/history.log</code></pre>
<p>Avant de confirmer, lisez la liste des paquets et l'espace nécessaire. Dans <code>history.log</code>, repérez la ligne <code>Commandline</code> et la liste <code>Upgrade</code> de votre opération.</p>` },
      { titre: "Installer nginx et constater son démarrage automatique", html: `
<pre><code class="lang-bash">apt show nginx
sudo apt install nginx curl
apt policy nginx
systemctl status nginx
systemctl is-enabled nginx
curl -I http://localhost</code></pre>
<pre class="terminal">HTTP/1.1 200 OK
Server: nginx/1.26.3
Content-Type: text/html</pre>
<p>La réponse comporte d'autres en-têtes (date, taille) ; la version dépend des mises à jour. Notez que nginx est <code>active (running)</code> et <code>enabled</code> dès la fin de l'installation, sans aucune commande de votre part : un paquet installé peut ouvrir un port réseau.</p>` },
      { titre: "Publier le site de suivi des tournées", html: `
<pre><code class="lang-bash">sudo mkdir -p /var/www/tournees
sudoedit /var/www/tournees/index.html          # une ligne : Suivi des tournees - SRV-LNX01
sudoedit /etc/nginx/sites-available/tournees</code></pre>
<p>Contenu du fichier du site :</p>
<pre><code class="lang-text">server {
    listen 80;
    server_name tournees.ad.durand-transports.example;
    root /var/www/tournees;
    index index.html;
}</code></pre>
<pre><code class="lang-bash">sudo ln -s /etc/nginx/sites-available/tournees /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
ls -l /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
curl http://localhost</code></pre>
<p>Résultat attendu : <code>nginx -t</code> affiche <code>syntax is ok</code> et <code>test is successful</code>, et <code>curl</code> renvoie votre ligne. Le site <code>tournees</code>, seul site actif, répond pour toutes les requêtes sur le port 80. Le fichier <code>/etc/nginx/sites-available/default</code> existe toujours : seul le lien a été supprimé.</p>` },
      { titre: "Interroger dpkg et comparer remove et purge", html: `
<pre><code class="lang-bash">dpkg -l nginx
dpkg -S /usr/sbin/nginx
dpkg -L nginx-common | grep sites
sudo apt install screen
ls -l /etc/screenrc
sudo apt remove screen
dpkg -l screen
ls -l /etc/screenrc
sudo apt purge screen
dpkg -l screen
sudo apt autoremove</code></pre>
<p>Après <code>remove</code>, <code>dpkg -l</code> affiche l'état <code>rc</code> et <code>/etc/screenrc</code> existe encore ; après <code>purge</code>, le fichier a disparu et dpkg ne connaît plus le paquet. Si <code>screen</code> était déjà installé sur votre VM, faites l'essai avec un autre petit paquet qui livre un fichier dans <code>/etc</code> et notez lequel.</p>` },
      { titre: "Activer les mises à jour de sécurité automatiques", html: `
<pre><code class="lang-bash">dpkg -l unattended-upgrades
sudo apt install unattended-upgrades apt-listchanges
sudo dpkg-reconfigure -plow unattended-upgrades     # répondre Oui
cat /etc/apt/apt.conf.d/20auto-upgrades
grep -n "Debian-Security" /etc/apt/apt.conf.d/50unattended-upgrades
sudo unattended-upgrade --dry-run --debug 2&gt;&amp;1 | tail -n 15
systemctl status apt-daily-upgrade.timer</code></pre>
<pre class="terminal">APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";</pre>
<p>Vérifiez que la ligne contenant <code>label=Debian-Security</code> n'est pas commentée, et que le timer <code>apt-daily-upgrade.timer</code> est actif. La redirection <code>2&gt;&amp;1</code> et le pipe vers <code>tail</code> sont expliqués en m04-c01.</p>` },
      { titre: "Démarrer, arrêter, activer, désactiver : vérifier par un redémarrage", html: `
<pre><code class="lang-bash">sudo systemctl stop nginx ; systemctl is-active nginx
sudo systemctl start nginx ; systemctl is-active nginx
sudo systemctl disable nginx ; systemctl is-enabled nginx
sudo reboot</code></pre>
<p>Après le redémarrage : <code>systemctl is-active nginx</code> répond <code>inactive</code> et <code>curl http://localhost</code> échoue. Rétablissez, puis testez le masquage :</p>
<pre><code class="lang-bash">sudo systemctl enable --now nginx
systemctl is-active nginx ; systemctl is-enabled nginx
sudo systemctl mask nginx ; sudo systemctl start nginx     # refusé : unité masquée
sudo systemctl unmask nginx ; sudo systemctl start nginx
systemctl --failed
systemctl get-default</code></pre>
<p><code>get-default</code> doit répondre <code>multi-user.target</code>. Pendant le masquage, nginx continue de tourner : <code>mask</code> interdit les démarrages, il n'arrête pas le service en cours.</p>` },
      { titre: "Écrire l'unité du service de synchronisation", html: `
<p>Le programme de l'éditeur n'étant pas disponible, simulez-le par un petit script qui écrit une ligne toutes les 30 secondes. Créez <code>/usr/local/sbin/tournees-sync.sh</code> avec <code>sudoedit</code> :</p>
<pre><code class="lang-bash">#!/bin/bash
# Simulation du programme de synchronisation (l'écriture de scripts est vue en m04-c02)
while true; do
    echo "Synchronisation des tournees : $(date '+%H:%M:%S')"
    sleep 30
done</code></pre>
<pre><code class="lang-bash">sudo chmod 755 /usr/local/sbin/tournees-sync.sh
sudoedit /etc/systemd/system/tournees-sync.service</code></pre>
<pre><code class="lang-text">[Unit]
Description=Synchronisation des tournées (simulation)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=svc-tournees
Group=svc-tournees
WorkingDirectory=/var/lib/tournees
ExecStart=/usr/local/sbin/tournees-sync.sh
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target</code></pre>
<pre><code class="lang-bash">sudo systemctl daemon-reload
sudo systemctl enable --now tournees-sync
systemctl status tournees-sync
journalctl -u tournees-sync -f          # Ctrl+C après deux lignes</code></pre>
<p><code>enable</code> affiche le lien symbolique créé dans <code>/etc/systemd/system/multi-user.target.wants/</code> ; <code>status</code> doit montrer <code>active (running)</code> et un processus appartenant à <code>svc-tournees</code>. Modifiez ensuite <code>RestartSec</code> à 15 et lancez <code>systemctl status tournees-sync</code> <strong>sans</strong> <code>daemon-reload</code> : notez l'avertissement, puis faites le <code>daemon-reload</code>.</p>` },
      { titre: "Surcharger nginx, provoquer une erreur et la diagnostiquer", html: `
<pre><code class="lang-bash">sudo systemctl edit nginx           # saisir [Service], Restart=on-failure, RestartSec=5
systemctl cat nginx
sudo cp -a /etc/nginx/sites-available/tournees /etc/nginx/sites-available/tournees.2026-11-21.bak
sudoedit /etc/nginx/sites-available/tournees     # remplacer server_name par servr_name
sudo systemctl reload nginx
systemctl status nginx
journalctl -u nginx --since "10 min ago"
curl http://localhost</code></pre>
<p>Résultat attendu : le rechargement échoue, le journal affiche <code>unknown directive "servr_name"</code> avec le fichier et le numéro de ligne, mais <code>curl</code> répond toujours : nginx tourne avec l'ancienne configuration. Corrigez la faute, puis <code>sudo nginx -t</code> et <code>sudo systemctl reload nginx</code>. Notez enfin les numéros de priorité affichés par <code>journalctl -p err -b</code> et la liste de <code>journalctl --list-boots</code>.</p>
<p>Attention : la copie de sécurité est placée dans <code>sites-available</code>, qui n'est pas lu par nginx ; ne la placez jamais dans <code>sites-enabled</code>, où tous les fichiers sont chargés.</p>` },
      { titre: "Limiter la taille des journaux", html: `
<pre><code class="lang-bash">journalctl --disk-usage
sudo mkdir -p /etc/systemd/journald.conf.d
sudoedit /etc/systemd/journald.conf.d/taille.conf</code></pre>
<pre><code class="lang-text">[Journal]
SystemMaxUse=500M
MaxRetentionSec=3month</code></pre>
<pre><code class="lang-bash">sudo systemctl restart systemd-journald
journalctl --disk-usage
cat /etc/logrotate.d/nginx
sudo logrotate -d /etc/logrotate.d/nginx
ls -l /var/log/nginx/</code></pre>
<p><code>logrotate -d</code> simule la rotation sans rien modifier : repérez dans sa sortie les fichiers considérés et la décision prise (rotation nécessaire ou non). Comparez la règle réelle avec l'extrait simplifié du cours.</p>` }
    ],
    verification: [
      "id adm.dupont montre le groupe adm et journalctl -u ssh fonctionne sans sudo après reconnexion",
      "curl http://localhost renvoie la page du site tournees et ls -l /etc/nginx/sites-enabled/ ne montre qu'un lien vers sites-available/tournees",
      "dpkg -l screen affiche rc après remove, puis plus rien après purge",
      "/etc/apt/apt.conf.d/20auto-upgrades contient les deux lignes APT::Periodic à 1",
      "Après le redémarrage avec nginx désactivé, le site est inaccessible ; après enable --now, systemctl is-enabled nginx répond enabled",
      "tournees-sync est active et enabled, son processus tourne sous svc-tournees, et ses lignes apparaissent dans journalctl -u tournees-sync",
      "systemctl cat nginx montre la surcharge override.conf, et le rechargement raté n'a pas interrompu le site",
      "journalctl --disk-usage est relevé avant et après la création de /etc/systemd/journald.conf.d/taille.conf"
    ],
    pourAllerPlusLoin: `
<p>Si votre serveur utilise encore l'ancien <code>sources.list</code>, faites une capture instantanée puis testez <code>sudo apt modernize-sources</code> : comparez le fichier <code>.sources</code> produit avec celui du cours avant de valider. Testez ensuite la relance automatique de <code>tournees-sync</code> : le chapitre m03-c05 vous apprendra à envoyer un signal d'arrêt brutal au processus, et <code>journalctl -u tournees-sync</code> montrera alors le redémarrage par systemd au bout de <code>RestartSec</code>. Enfin, lisez <code>/etc/apt/apt.conf.d/50unattended-upgrades</code> et repérez les directives <code>Automatic-Reboot</code> et <code>Automatic-Reboot-Time</code>, sans les activer.</p>`
  }
});
