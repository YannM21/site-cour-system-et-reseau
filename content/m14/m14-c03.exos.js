COURSE.registerExos({
  id: "m14-c03",
  exercices: [
    {
      titre: "Établir la matrice des flux de Zabbix",
      niveau: 1,
      enonce: `
<p>Avant la mise en service de Zabbix sur SRV-SUP01 (10.10.10.40), le responsable sécurité exige la liste exacte des flux à autoriser dans les pare-feu. Complétez le tableau suivant : pour chaque besoin, indiquez la machine qui ouvre la connexion, la machine qui la reçoit, le protocole et le port.</p>
<ol>
  <li>Vérifications passives de l'agent 2 de SRV-LNX01.</li>
  <li>Vérifications actives de l'agent 2 de SRV-FIC01, dont la lecture du journal d'événements.</li>
  <li>Envoi du résultat de la sauvegarde par <code>zabbix_sender</code> depuis SRV-SAV01.</li>
  <li>Interrogation SNMPv3 de RT-SIE-01 (adresse 10.10.99.254).</li>
  <li>Réception des traps de RT-SIE-01.</li>
  <li>Consultation de l'interface web par adm.dupont depuis le VLAN 99 ADMIN.</li>
</ol>
<p>Écrivez ensuite la règle du pare-feu Windows de SRV-FIC01 en PowerShell, et dites pourquoi on ne crée pas de règle entrante sur SRV-FIC01 pour le port 10051.</p>`,
      correction: `
<table>
  <thead><tr><th>Besoin</th><th>Initiateur</th><th>Destination</th><th>Protocole et port</th></tr></thead>
  <tbody>
    <tr><td>1. Agent passif de SRV-LNX01</td><td>SRV-SUP01</td><td>SRV-LNX01 (10.10.10.30)</td><td>TCP 10050</td></tr>
    <tr><td>2. Agent actif de SRV-FIC01</td><td>SRV-FIC01 (10.10.10.20)</td><td>SRV-SUP01</td><td>TCP 10051</td></tr>
    <tr><td>3. zabbix_sender</td><td>SRV-SAV01 (10.10.10.50)</td><td>SRV-SUP01</td><td>TCP 10051</td></tr>
    <tr><td>4. Interrogation SNMP</td><td>SRV-SUP01</td><td>RT-SIE-01 (10.10.99.254)</td><td>UDP 161</td></tr>
    <tr><td>5. Traps SNMP</td><td>RT-SIE-01</td><td>SRV-SUP01</td><td>UDP 162</td></tr>
    <tr><td>6. Interface web</td><td>Poste du VLAN 99 (10.10.99.0/24)</td><td>SRV-SUP01</td><td>TCP 443 (HTTPS) de préférence, ou TCP 80</td></tr>
  </tbody>
</table>
<p>Règle sur SRV-FIC01, limitée au seul serveur de supervision :</p>
<pre><code class="lang-powershell">New-NetFirewallRule -DisplayName 'Zabbix Agent 2' -Direction Inbound -Protocol TCP -LocalPort 10050 -RemoteAddress 10.10.10.40 -Action Allow</code></pre>
<p>Le port 10051 est un port <strong>du serveur</strong> : en mode actif, c'est l'agent de SRV-FIC01 qui ouvre la connexion <strong>sortante</strong> vers SRV-SUP01. La règle entrante pour 10051 se pose donc sur SRV-SUP01, ouverte aux serveurs supervisés et à SRV-SAV01. Le pare-feu Windows autorise par défaut les connexions sortantes ; seul un pare-feu réseau entre les VLAN devrait laisser passer ce flux. Ce sens d'ouverture explique aussi pourquoi le mode actif traverse mieux les pare-feu et le NAT.</p>`
    },
    {
      titre: "Diagnostiquer un hôte indisponible",
      niveau: 1,
      enonce: `
<p>Vous avez déclaré l'hôte <code>SRV-LNX01</code> dans l'interface (interface agent 10.10.10.30:10050, chiffrement PSK, identité <code>PSK-SRV-LNX01</code>). Il reste indisponible, et ses éléments actifs ne reçoivent aucune donnée. Voici le fichier <code>/etc/zabbix/zabbix_agent2.conf</code> (lignes utiles) et une vérification :</p>
<pre><code class="lang-text">Server=127.0.0.1
ServerActive=10.10.10.40
Hostname=srv-lnx01
TLSConnect=psk
TLSAccept=psk
TLSPSKIdentity=PSK-SRV-LNX01
TLSPSKFile=/etc/zabbix/zabbix_agent2.psk</code></pre>
<pre class="terminal">$ ls -l /etc/zabbix/zabbix_agent2.psk
-rw------- 1 root root 65 nov.  23 09:14 /etc/zabbix/zabbix_agent2.psk</pre>
<ol>
  <li>Relevez les trois erreurs et leur effet.</li>
  <li>Donnez les corrections et l'ordre des vérifications après correction.</li>
  <li>Écrivez la commande <code>zabbix_get</code> qui, depuis SRV-SUP01, vérifie l'agent en lisant sa version, et dites ce que prouve une réponse.</li>
</ol>`,
      correction: `
<ol>
  <li>Les trois erreurs :
    <ul>
      <li><code>Server=127.0.0.1</code> : la valeur par défaut, l'erreur la plus fréquente. L'agent refuse les vérifications passives venant de 10.10.10.40 : l'hôte reste <strong>indisponible</strong>.</li>
      <li><code>Hostname=srv-lnx01</code> : le nom doit être <strong>exactement</strong> celui de l'interface, casse comprise (<code>SRV-LNX01</code>). Le serveur ne reconnaît pas l'agent quand il demande ses vérifications actives : les éléments actifs ne reçoivent <strong>rien</strong>.</li>
      <li>Le fichier PSK appartient à <code>root</code> avec les droits 600 : le service, qui tourne sous le compte <code>zabbix</code>, ne peut pas le lire. L'agent ne peut pas établir les connexions chiffrées (selon les cas, il ne démarre même pas ; son journal <code>/var/log/zabbix/zabbix_agent2.log</code> le signale).</li>
    </ul>
  </li>
  <li>Corrections : <code>Server=10.10.10.40</code>, <code>Hostname=SRV-LNX01</code>, puis :
<pre><code class="lang-bash">sudo chown zabbix:zabbix /etc/zabbix/zabbix_agent2.psk
sudo chmod 600 /etc/zabbix/zabbix_agent2.psk
sudo systemctl restart zabbix-agent2
sudo systemctl status zabbix-agent2 --no-pager
sudo ss -tlnp | grep 10050</code></pre>
    Ordre des vérifications, celui du cours : le service de l'agent, le pare-feu du serveur supervisé, le paramètre <code>Server</code>, puis l'identité et la clé PSK (identiques des deux côtés).</li>
  <li>Depuis SRV-SUP01, avec la copie de la clé :
<pre><code class="lang-bash">zabbix_get -s 10.10.10.30 -k agent.version --tls-connect psk --tls-psk-identity PSK-SRV-LNX01 --tls-psk-file /etc/zabbix/psk/srv-lnx01.psk</code></pre>
    Une réponse (la version de l'agent) prouve d'un coup que le réseau et le pare-feu laissent passer le port 10050, que <code>Server</code> autorise SRV-SUP01 et que l'identité et la clé PSK concordent. Elle ne teste pas le mode actif : pour <code>Hostname</code>, on vérifie dans l'interface que les éléments actifs reçoivent des données.</li>
</ol>`
    },
    {
      titre: "Écrire des déclencheurs",
      niveau: 2,
      enonce: `
<p>Écrivez l'expression Zabbix 7.0 (syntaxe <code>/hôte/clé</code>) de chaque déclencheur, l'expression de rétablissement quand elle est demandée, et proposez une gravité.</p>
<ol>
  <li>Le système de fichiers racine de SRV-LNX01 dépasse 90 % ; le problème ne doit se fermer qu'en dessous de 85 %.</li>
  <li>Le processeur de SRV-FIC01 reste au-dessus de 95 % pendant 15 minutes.</li>
  <li>Le temps de réponse au ping de RT-GRE-01 (clé <code>icmppingsec</code>, en secondes) dépasse 150 ms en moyenne sur 5 minutes.</li>
  <li>L'agent de SRV-DC01 n'a envoyé aucune donnée depuis 5 minutes.</li>
  <li>Le service HTTP de SRV-LNX01 (clé <code>net.tcp.service[http,,80]</code>, qui vaut 1 si le port répond et 0 sinon) a échoué à toutes les vérifications des 3 dernières minutes.</li>
  <li>Le modèle Linux by Zabbix agent, lié à SRV-LNX01 et à SRV-SUP01, fixe le seuil d'avertissement d'occupation des systèmes de fichiers par la macro <code>{$VFS.FS.PUSED.MAX.WARN}</code>. Ce seuil doit valoir 95 % pour SRV-SUP01 seulement, sans modifier le modèle : comment faire ?</li>
</ol>
<p>Expliquez enfin pourquoi l'expression <code>last(/SRV-FIC01/system.cpu.util)&gt;95</code> serait un mauvais choix pour le point 2.</p>`,
      correction: `
<ol>
  <li>Problème : <code>last(/SRV-LNX01/vfs.fs.size[/,pused])&gt;90</code> ; rétablissement : <code>last(/SRV-LNX01/vfs.fs.size[/,pused])&lt;85</code>. L'écart entre les deux seuils est l'<strong>hystérésis</strong> qui évite le battement. Gravité : moyen ou haut, selon l'espace restant en valeur absolue.</li>
  <li><code>min(/SRV-FIC01/system.cpu.util,15m)&gt;95</code> : la plus petite valeur des 15 dernières minutes dépasse 95, donc <strong>toutes</strong> les valeurs l'ont dépassé. C'est la persistance. Gravité : avertissement (un processeur saturé ralentit, il n'arrête pas forcément le service).</li>
  <li><code>avg(/RT-GRE-01/icmppingsec,5m)&gt;0.15</code> : la clé renvoie des <strong>secondes</strong>, 150 ms s'écrivent donc 0.15 (point décimal). Gravité : avertissement.</li>
  <li><code>nodata(/SRV-DC01/agent.ping,5m)=1</code> : <code>nodata</code> renvoie 1 si aucune donnée n'est arrivée pendant la période. Gravité : haut (un contrôleur de domaine qu'on ne voit plus).</li>
  <li><code>avg(/SRV-LNX01/net.tcp.service[http,,80],3m)=0</code> : la moyenne de valeurs qui valent 0 ou 1 n'est nulle que si <strong>toutes</strong> valent 0. Une seule réussite pendant ces 3 minutes suffit à ne pas déclencher. Gravité : haut, voire désastre si c'est l'application métier principale.</li>
  <li>On redéfinit la <strong>macro</strong> <code>{$VFS.FS.PUSED.MAX.WARN}</code> sur l'hôte SRV-SUP01, avec la valeur 95. Les déclencheurs du modèle comparent la mesure à la macro, et la valeur définie sur l'hôte l'emporte sur celle du modèle. Le modèle reste intact et continue de servir à SRV-LNX01 avec sa valeur d'origine.</li>
</ol>
<p><code>last()</code> ne regarde que la dernière valeur : un pic de quelques secondes au moment de la mesure suffit à déclencher, puis la valeur suivante referme le problème. On obtient exactement les fausses alertes et le battement que la persistance de m14-c01 doit éviter.</p>`
    },
    {
      titre: "Dépendances et proxy pour l'agence de Grenoble",
      niveau: 2,
      enonce: `
<p>À l'agence de Grenoble sont supervisés : RT-GRE-01, une imprimante, deux bornes Wi-Fi et le poste PC-GRE-001 (simple ping). Au siège : RT-SIE-01 et SW-SIE-01. Hier, une coupure de la liaison inter-sites de 40 minutes a produit cinq problèmes simultanés et cinq SMS au technicien.</p>
<ol>
  <li>Dessinez l'arbre de dépendances des déclencheurs d'indisponibilité, du siège vers l'agence.</li>
  <li>Avec ces dépendances, combien de problèmes seront signalés lors de la prochaine coupure de la liaison ? Et si RT-SIE-01 lui-même tombe ?</li>
  <li>Un collègue propose de rendre aussi le déclencheur « SRV-SUP01 sans données de l'agent » dépendant de RT-SIE-01. Qu'en pensez-vous ?</li>
  <li>La direction veut conserver l'historique complet de l'agence même pendant les coupures. Que proposez-vous, avec quel paquet ?</li>
</ol>`,
      correction: `
<ol>
  <li>Arbre :
<pre class="schema">
  RT-SIE-01 injoignable                         (racine : aucune dépendance)
     ├── SW-SIE-01 injoignable                  dépend de RT-SIE-01
     └── RT-GRE-01 injoignable                  dépend de RT-SIE-01
            ├── Imprimante de Grenoble          dépend de RT-GRE-01
            ├── Borne Wi-Fi 1 de Grenoble       dépend de RT-GRE-01
            ├── Borne Wi-Fi 2 de Grenoble       dépend de RT-GRE-01
            └── PC-GRE-001                      dépend de RT-GRE-01
</pre>
    SW-SIE-01 dépend de RT-SIE-01 si SRV-SUP01 le joint à travers le routeur (adresse dans le VLAN 99, routé par RT-SIE-01) ; c'est le cas chez Transports Durand.</li>
  <li>Coupure de la liaison : RT-GRE-01 devient injoignable, RT-SIE-01 reste joignable. <strong>Un seul problème</strong> est signalé, « RT-GRE-01 injoignable », au bon endroit ; les quatre équipements de l'agence ne notifient pas tant que ce problème est actif. Si RT-SIE-01 tombe : un seul problème, « RT-SIE-01 injoignable », qui masque tous les autres.</li>
  <li>C'est une erreur de logique : SRV-SUP01 est dans le VLAN 10, il ne dépend pas de RT-SIE-01 pour se joindre lui-même, et une panne du serveur de supervision serait masquée à tort par une panne du routeur. Une dépendance ne doit relier qu'un élément à ce dont il dépend <strong>réellement</strong> pour être vu. Par ailleurs, SRV-SUP01 ne peut pas signaler sa propre panne : il faut un moyen externe (voir m14-c01).</li>
  <li>Un <strong>proxy Zabbix</strong> installé à Grenoble, sur une petite VM, avec le paquet <code>zabbix-proxy-sqlite3</code> : il collecte localement les données de l'agence, les conserve pendant la coupure et les transmet au serveur au rétablissement. L'historique reste complet. Les dépendances restent utiles pour les notifications.</li>
</ol>`
    },
    {
      titre: "Suivre une sauvegarde avec un trappeur",
      niveau: 2,
      enonce: `
<p>Sur l'hôte SRV-SAV01, l'élément trappeur <code>sauvegarde.rsnapshot</code> (hôtes autorisés : 10.10.10.50) porte les deux déclencheurs du cours :</p>
<pre><code class="lang-text">last(/SRV-SAV01/sauvegarde.rsnapshot)&lt;&gt;0
nodata(/SRV-SAV01/sauvegarde.rsnapshot,26h)=1</code></pre>
<p>La tâche planifiée de SRV-SAV01 démarre chaque nuit à 1 h 30 et envoie son code de sortie en fin d'exécution. Valeurs reçues la semaine dernière :</p>
<table>
  <thead><tr><th>Jour</th><th>Heure de réception</th><th>Valeur</th></tr></thead>
  <tbody>
    <tr><td>Lundi</td><td>2 h 10</td><td>0</td></tr>
    <tr><td>Mardi</td><td>2 h 12</td><td>1</td></tr>
    <tr><td>Mercredi</td><td>2 h 09</td><td>0</td></tr>
    <tr><td>Jeudi</td><td>aucune</td><td></td></tr>
    <tr><td>Vendredi</td><td>2 h 11</td><td>0</td></tr>
  </tbody>
</table>
<ol>
  <li>Pour chaque déclencheur, indiquez les moments d'ouverture et de fermeture des problèmes.</li>
  <li>Pourquoi 26 heures et pas 24 ?</li>
  <li>Une collègue lance <code>zabbix_sender</code> depuis son poste d'administration pour tester ; la valeur est refusée. Pourquoi ?</li>
  <li>Écrivez les trois lignes de fin du script de sauvegarde qui envoient le code, et expliquez pourquoi on écrit <code>rsnapshot quotidien || code=$?</code> plutôt que de lire <code>$?</code> sur une ligne suivante.</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li>Déclencheur « valeur différente de 0 » : il s'ouvre <strong>mardi à 2 h 12</strong> (valeur 1) et se ferme <strong>mercredi à 2 h 09</strong> (valeur 0). Il ne voit rien jeudi : sans nouvelle valeur, la dernière reste 0.</li>
      <li>Déclencheur <code>nodata</code> de 26 h : la dernière valeur avant le trou est celle de mercredi 2 h 09. Le problème s'ouvre <strong>jeudi vers 4 h 09</strong> (mercredi 2 h 09 + 26 h ; Zabbix évalue cette fonction toutes les 30 secondes environ) et se ferme <strong>vendredi à 2 h 11</strong>, à l'arrivée d'une nouvelle valeur.</li>
    </ul>
    Les deux déclencheurs se complètent : le premier voit une sauvegarde en échec, le second une sauvegarde qui n'a pas tourné, exactement le cas de la collectivité du cours.</li>
  <li>La sauvegarde ne se termine pas chaque jour à la même minute : sa durée varie avec le volume modifié. Avec 24 heures, une sauvegarde terminée quelques minutes plus tard que la veille ouvrirait un problème à tort. Les 2 heures de marge absorbent ces variations tout en alertant avant la journée de travail.</li>
  <li>Le champ « hôtes autorisés » de l'élément trappeur n'accepte que 10.10.10.50 : une valeur envoyée depuis une autre adresse est rejetée, ce qui empêche n'importe quelle machine d'écrire un faux succès. Pour un test, on lance <code>zabbix_sender</code> depuis SRV-SAV01, ou l'on ajoute temporairement l'adresse du poste, puis on la retire.</li>
  <li>Fin du script :
<pre><code class="lang-bash">code=0
rsnapshot quotidien || code=$?
zabbix_sender -z 10.10.10.40 -s SRV-SAV01 -k sauvegarde.rsnapshot -o "$code"</code></pre>
    <code>$?</code> ne contient que le code de la <strong>dernière</strong> commande exécutée : toute commande intercalée (un <code>echo</code>, un <code>logger</code>) l'écraserait. La forme <code>|| code=$?</code> capture le code au moment même de l'échec, et <code>code=0</code> couvre le cas de succès. Elle reste correcte si le script active <code>set -e</code>, car une commande suivie de <code>||</code> n'interrompt pas le script.</li>
</ol>`
    },
    {
      titre: "Écrire une sonde au format Nagios",
      niveau: 3,
      enonce: `
<p>Centreon et Nagios n'utilisent pas d'agent Zabbix : vous devez écrire une sonde <code>check_disque.sh</code> qui contrôle l'occupation d'un système de fichiers. Cahier des charges :</p>
<ul>
  <li>appel : <code>check_disque.sh POINT_DE_MONTAGE AVERT_PCT CRIT_PCT</code> ;</li>
  <li>une seule ligne de sortie, préfixée par l'état, suivie des données de performance <code>pused</code> en pourcentage, avec les seuils, le minimum 0 et le maximum 100 ;</li>
  <li>codes de sortie normalisés ;</li>
  <li>état UNKNOWN si le nombre d'arguments est faux, si un seuil n'est pas un entier, si le seuil d'avertissement n'est pas inférieur au seuil critique, ou si la mesure est impossible.</li>
</ul>
<ol>
  <li>Écrivez la sonde en Bash.</li>
  <li>Donnez la sortie et le code de sortie attendus pour : un disque à 87 % avec les seuils 85 et 95 ; le même disque avec les seuils 90 et 95 ; un point de montage inexistant.</li>
  <li>Pourquoi un point de montage inexistant ne doit-il pas renvoyer OK, ni CRITICAL ?</li>
</ol>`,
      correction: `
<pre><code class="lang-bash">#!/usr/bin/env bash
# check_disque.sh POINT_DE_MONTAGE AVERT_PCT CRIT_PCT
# Sonde au format Nagios : occupation d'un système de fichiers en pourcentage
if [ $# -ne 3 ]; then
    echo "UNKNOWN - usage : $0 POINT_DE_MONTAGE AVERT_PCT CRIT_PCT"
    exit 3
fi
case "$2$3" in
    *[!0-9]*)
        echo "UNKNOWN - seuils non numériques : $2 et $3"
        exit 3 ;;
esac
if [ "$2" -ge "$3" ]; then
    echo "UNKNOWN - le seuil d'avertissement doit être inférieur au seuil critique"
    exit 3
fi
pct=$(df --output=pcent "$1" 2&gt;/dev/null | tail -n 1 | tr -dc '0-9')
if [ -z "$pct" ]; then
    echo "UNKNOWN - impossible de mesurer $1"
    exit 3
fi
perf="pused=$pct%;$2;$3;0;100"
if [ "$pct" -ge "$3" ]; then
    echo "CRITICAL - $1 occupé à $pct % | $perf"
    exit 2
elif [ "$pct" -ge "$2" ]; then
    echo "WARNING - $1 occupé à $pct % | $perf"
    exit 1
fi
echo "OK - $1 occupé à $pct % | $perf"
exit 0</code></pre>
<ul>
  <li><code>df --output=pcent</code> n'affiche que la colonne du pourcentage ; <code>tail -n 1</code> retire l'en-tête et <code>tr -dc '0-9'</code> ne garde que les chiffres.</li>
  <li>Le test <code>case</code> rejette tout seuil contenant autre chose que des chiffres (le motif <code>*[!0-9]*</code>), avant toute comparaison numérique qui échouerait.</li>
  <li>Les tests vont du plus grave au moins grave : un disque à 97 % est critique, pas seulement en avertissement.</li>
</ul>
<p>Sorties obtenues en exécutant réellement la sonde (sur un système de fichiers à 87 %) :</p>
<pre class="terminal">$ ./check_disque.sh / 85 95
WARNING - / occupé à 87 % | pused=87%;85;95;0;100
$ echo $?
1
$ ./check_disque.sh / 90 95
OK - / occupé à 87 % | pused=87%;90;95;0;100
$ echo $?
0
$ ./check_disque.sh /inexistant 85 95
UNKNOWN - impossible de mesurer /inexistant
$ echo $?
3</pre>
<p>Un point de montage inexistant signifie que la sonde <strong>ne sait pas</strong> : répondre OK ferait croire qu'un disque est surveillé alors qu'il ne l'est pas (un faux succès, pire qu'un échec visible) ; répondre CRITICAL affirmerait une saturation qui n'existe pas et réveillerait quelqu'un pour une erreur de configuration. UNKNOWN (code 3) signale précisément que la mesure est impossible et qu'il faut examiner la sonde ou sa configuration. C'est l'équivalent de l'élément « non pris en charge » de Zabbix. Pour l'utiliser dans Centreon ou Nagios, on la dépose avec les autres sondes (sur Debian, à côté de celles du paquet <code>monitoring-plugins</code>) et on l'exécute sur la machine distante par un agent comme NRPE ou NCPA.</p>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "En vérification passive, sur quel port le serveur Zabbix contacte-t-il l'agent ?", choix: ["TCP 10051", "TCP 10050", "UDP 161", "TCP 443"], bonne: 1, explication: "En mode passif, le serveur se connecte à l'agent sur TCP 10050. Le port 10051 est celui du serveur, qui reçoit les données actives et celles de zabbix_sender ; UDP 161 sert à SNMP et 443 à l'interface web en HTTPS." },
      { q: "Pourquoi l'élément eventlog qui lit le journal Sécurité de SRV-DC01 doit-il être une vérification active ?", choix: ["Parce que la lecture des journaux exige le mode actif", "Parce que le mode passif n'est pas chiffré", "Parce que le journal Sécurité n'est lisible que par SNMP", "Parce que le serveur Zabbix ne fonctionne pas sous Windows"], bonne: 0, explication: "La surveillance des journaux (clés log et eventlog) se fait uniquement en vérification active : l'agent lit le journal et envoie les nouvelles lignes au serveur sur le port 10051. Le mode passif peut lui aussi être chiffré par PSK." },
      { q: "Les éléments passifs de SRV-LNX01 fonctionnent, mais ses éléments actifs ne reçoivent rien. Quelle est la cause la plus probable ?", choix: ["Le paramètre Server vaut toujours 127.0.0.1, la valeur par défaut", "Le port 10050 est fermé par le pare-feu de SRV-LNX01", "Le Hostname de l'agent ne correspond pas exactement au nom de l'hôte dans l'interface", "La base MariaDB est pleine"], bonne: 2, explication: "En mode actif, l'agent s'annonce avec son Hostname, sensible à la casse : s'il diffère du nom déclaré, le serveur ne lui attribue aucune vérification. Server à 127.0.0.1 ou un port 10050 fermé bloqueraient au contraire les éléments passifs, qui fonctionnent ici." },
      { q: "Que signifie le déclencheur min(/SRV-FIC01/system.cpu.util,15m)>95 ?", choix: ["Au moins une valeur a dépassé 95 % pendant les 15 dernières minutes", "La moyenne des 15 dernières minutes dépasse 95 %", "Toutes les valeurs des 15 dernières minutes ont dépassé 95 %", "Le processeur a dépassé 95 % il y a exactement 15 minutes"], bonne: 2, explication: "Si la plus petite valeur de la période dépasse 95, toutes les valeurs l'ont dépassé : c'est une persistance stricte. La moyenne correspondrait à avg(), et un seul dépassement suffirait avec un test sur la plus grande valeur." },
      { q: "Quel déclencheur détecte une sauvegarde qui ne s'est pas exécutée du tout ?", choix: ["last(/SRV-SAV01/sauvegarde.rsnapshot)<>0", "nodata(/SRV-SAV01/sauvegarde.rsnapshot,26h)=1", "avg(/SRV-SAV01/sauvegarde.rsnapshot,26h)>0", "min(/SRV-SAV01/sauvegarde.rsnapshot,26h)=0"], bonne: 1, explication: "Si la sauvegarde ne tourne pas, aucune valeur n'arrive : la dernière valeur reste celle de la veille, et les fonctions last, avg ou min ne voient rien de nouveau. Seul nodata transforme l'absence de données en problème : c'est le contrôle de fraîcheur." },
      { q: "Un élément est à l'état « non pris en charge » depuis une semaine. Quelle conséquence ?", choix: ["Aucune : ses déclencheurs continuent de s'évaluer sur la dernière valeur", "Ses déclencheurs ne s'évaluent plus : un problème peut passer inaperçu", "L'hôte entier est mis en maintenance automatiquement", "Zabbix supprime l'élément au bout de 24 heures"], bonne: 1, explication: "Un élément non pris en charge ne produit plus de valeurs : aucun déclencheur ne s'évalue sur des données absentes. C'est l'équivalent de l'état UNKNOWN de m14-c01, à traiter comme une anomalie. Zabbix ne supprime rien et ne met rien en maintenance." },
      { q: "La liaison inter-sites tombe et Zabbix lève des dizaines de problèmes pour tous les équipements de Grenoble. Que configurez-vous ?", choix: ["Des dépendances vers le déclencheur de RT-GRE-01", "Une période de maintenance permanente sur l'agence", "La suppression des notifications pour l'agence", "Un seuil plus bas sur le ping des équipements"], bonne: 0, explication: "Une dépendance supprime la notification d'un problème tant que celui dont il dépend est actif : la coupure produit un seul problème, au bon endroit. Une maintenance permanente ou des notifications coupées rendraient l'agence invisible, comme dans le cas réel du cours." },
      { q: "Vous voulez un seuil d'occupation différent pour SRV-FIC01 sans modifier le modèle Windows lié à tous les serveurs. Comment faire ?", choix: ["Dupliquer le modèle et le modifier", "Délier le modèle de SRV-FIC01", "Changer le seuil dans le modèle pour tous les hôtes", "Redéfinir la macro du seuil sur l'hôte SRV-FIC01"], bonne: 3, explication: "Les déclencheurs des modèles utilisent des macros ; une macro redéfinie sur un hôte l'emporte sur celle du modèle. Dupliquer le modèle crée une copie à maintenir, le délier fait perdre la supervision, le modifier change tous les hôtes." },
      { q: "On ajoute un second disque de données à SRV-FIC01. Que se passe-t-il avec le modèle Windows by Zabbix agent ?", choix: ["La découverte de bas niveau crée ses éléments", "Rien tant qu'un technicien ne crée pas les éléments à la main", "L'hôte passe en état non pris en charge", "Il faut réinstaller l'agent"], bonne: 0, explication: "Les modèles utilisent la découverte de bas niveau (LLD) : les systèmes de fichiers, interfaces ou services présents sont découverts et leurs éléments créés automatiquement, sans intervention." },
      { q: "À quoi sert zabbix_get lancé depuis SRV-SUP01 ?", choix: ["À envoyer une valeur vers un élément trappeur", "À télécharger les modèles depuis le dépôt officiel", "À importer le schéma de la base", "À tester un agent en lisant une clé"], bonne: 3, explication: "zabbix_get joue le rôle du serveur pour une seule requête passive : il valide le réseau, le paramètre Server et la PSK avant toute configuration dans l'interface. L'envoi d'une valeur vers un trappeur est le rôle de zabbix_sender." },
      { q: "Une sonde au format Nagios se termine par le code de sortie 2. Quel état l'outil affiche-t-il ?", choix: ["WARNING", "UNKNOWN", "CRITICAL", "OK"], bonne: 2, explication: "Codes normalisés : 0 OK, 1 WARNING, 2 CRITICAL, 3 UNKNOWN. Le texte affiché ne compte pas pour l'état : c'est le code de sortie qui le détermine." },
      { q: "Dans la sortie « WARNING - dernière sauvegarde réussie il y a 30 h | age=108000s;93600;172800;0 », que représente 93600 ?", choix: ["La valeur mesurée : l'âge du fichier en secondes", "Le seuil d'avertissement, en secondes", "Le seuil critique, en secondes", "La valeur minimale possible"], bonne: 1, explication: "Les données de performance s'écrivent nom=valeur[unité];avertissement;critique;min;max. 108000 s est la valeur mesurée (30 h), 93600 s le seuil d'avertissement (26 h), 172800 s le seuil critique (48 h) et 0 le minimum." },
      { q: "Combien de niveaux de gravité Zabbix propose-t-il pour un déclencheur ?", choix: ["Quatre, comme les états de Nagios", "Trois : information, avertissement, critique", "Huit, comme les gravités syslog", "Six, de non classé à désastre"], bonne: 3, explication: "Zabbix utilise six gravités : non classé, information, avertissement, moyen, haut et désastre. Elles sont plus fines que les quatre états de Nagios et servent à router les alertes (m14-c04)." },
      { q: "Quelle affirmation sur Centreon est exacte ?", choix: ["C'est un logiciel américain écrit en Go", "Il utilise uniquement l'agent Zabbix pour collecter", "Éditeur français, moteur dérivé de Nagios", "Il ne fonctionne qu'avec Prometheus"], bonne: 2, explication: "Centreon, éditeur français très présent dans les collectivités et les hôpitaux, possède son propre moteur (Centreon Engine, dérivé de Nagios) et un vaste catalogue de sondes. Il ne dépend ni de l'agent Zabbix ni de Prometheus." }
    ]
  },
  tp: {
    titre: "Installer Zabbix 7.0 et superviser un serveur Linux et une sauvegarde",
    duree: "3 h",
    objectif: "Installer Zabbix 7.0 LTS sur SRV-SUP01, superviser SRV-LNX01 par l'agent 2 chiffré en PSK après l'avoir testé avec zabbix_get, écrire et éprouver des déclencheurs (persistance, hystérésis, fraîcheur), et remonter un code de sauvegarde avec zabbix_sender.",
    materiel: [
      "Les deux VM Debian 13 du TP de m14-c02, sur le réseau interne LAB : SRV-SUP01 10.10.10.40 (porter sa mémoire à 4 Go) et SRV-LNX01 10.10.10.30, chacune avec une carte NAT pour l'installation des paquets",
      "Un navigateur sur l'hôte : ajoutez à SRV-SUP01 une carte réseau « réseau privé hôte » de VirtualBox, ou utilisez une redirection de port NAT vers son port 80",
      "Le paquet zabbix-release pour Zabbix 7.0 et Debian 13, téléchargé depuis repo.zabbix.com"
    ],
    etapes: [
      { titre: "Installer le serveur Zabbix sur SRV-SUP01", html: `
<pre><code class="lang-bash">sudo dpkg -i zabbix-release_latest_7.0+debian13_all.deb
sudo apt update
sudo apt install -y zabbix-server-mysql zabbix-frontend-php zabbix-apache-conf zabbix-sql-scripts zabbix-agent2 zabbix-get mariadb-server</code></pre>
<p>Créez la base comme dans le cours (<code>sudo mariadb</code>, base <code>zabbix</code> en <code>utf8mb4_bin</code>, compte <code>zabbix@localhost</code> avec un mot de passe robuste de votre choix, <code>log_bin_trust_function_creators</code> à 1), importez le schéma puis rétablissez le paramètre :</p>
<pre><code class="lang-bash">zcat /usr/share/zabbix-sql-scripts/mysql/server.sql.gz | mariadb --default-character-set=utf8mb4 -uzabbix -p zabbix
sudo mariadb -e "SET GLOBAL log_bin_trust_function_creators = 0;"</code></pre>
<p>Renseignez <code>DBPassword=</code> dans <code>/etc/zabbix/zabbix_server.conf</code>, puis démarrez et activez <code>zabbix-server</code>, <code>zabbix-agent2</code> et <code>apache2</code>. Contrôlez <code>/var/log/zabbix/zabbix_server.log</code> : aucune erreur de connexion à la base ne doit apparaître.</p>` },
      { titre: "Terminer l'installation dans le navigateur", html: `
<p>Ouvrez <code>http://&lt;adresse-de-SRV-SUP01&gt;/zabbix</code>, suivez l'assistant (prérequis PHP, paramètres de la base, fuseau <code>Europe/Paris</code>), puis connectez-vous avec le compte <code>Admin</code> et le mot de passe par défaut indiqué dans la documentation de l'éditeur. Immédiatement :</p>
<ul>
  <li>changez le mot de passe du compte <code>Admin</code> ;</li>
  <li>créez un compte nominatif <code>adm.dupont</code> de type super administrateur et utilisez-le pour la suite.</li>
</ul>
<p>Dans le menu de configuration des hôtes (collecte de données), vérifiez que l'hôte local « Zabbix server » est disponible : c'est l'agent 2 de SRV-SUP01 lui-même.</p>` },
      { titre: "Installer l'agent 2 chiffré sur SRV-LNX01", html: `
<p>Ajoutez le même dépôt sur SRV-LNX01, installez <code>zabbix-agent2</code> et réglez <code>Server</code>, <code>ServerActive</code>, <code>Hostname=SRV-LNX01</code> et les quatre paramètres <code>TLS</code> du cours. Puis :</p>
<pre><code class="lang-bash">openssl rand -hex 32 | sudo tee /etc/zabbix/zabbix_agent2.psk
sudo chown zabbix:zabbix /etc/zabbix/zabbix_agent2.psk
sudo chmod 600 /etc/zabbix/zabbix_agent2.psk
sudo systemctl restart zabbix-agent2
sudo ss -tlnp | grep 10050</code></pre>
<p>Recopiez la clé sur SRV-SUP01 dans <code>/etc/zabbix/psk/srv-lnx01.psk</code> (droits 600 ; le fichier appartenant à root, lancez les commandes <code>zabbix_get</code> suivantes avec <code>sudo</code>), puis testez avant de toucher à l'interface :</p>
<pre><code class="lang-bash">zabbix_get -s 10.10.10.30 -k agent.version --tls-connect psk --tls-psk-identity PSK-SRV-LNX01 --tls-psk-file /etc/zabbix/psk/srv-lnx01.psk
zabbix_get -s 10.10.10.30 -k 'vfs.fs.size[/,pused]' --tls-connect psk --tls-psk-identity PSK-SRV-LNX01 --tls-psk-file /etc/zabbix/psk/srv-lnx01.psk</code></pre>
<p>Provoquez ensuite une erreur (identité PSK modifiée d'un caractère) et notez le message : il s'agit d'un problème d'identifiants, pas de réseau.</p>` },
      { titre: "Déclarer l'hôte SRV-LNX01", html: `
<p>Créez le groupe d'hôtes « Serveurs Linux », puis l'hôte <code>SRV-LNX01</code> (nom identique au <code>Hostname</code> de l'agent) : interface agent 10.10.10.30, port 10050, modèle « Linux by Zabbix agent ». Dans l'onglet Chiffrement, choisissez PSK pour les connexions vers l'hôte et depuis l'hôte, avec l'identité <code>PSK-SRV-LNX01</code> et la clé. Après quelques minutes, l'icône de disponibilité de l'agent passe au vert et les dernières données s'affichent. Relevez trois éléments créés par la découverte de bas niveau (systèmes de fichiers, interfaces réseau).</p>` },
      { titre: "Écrire et éprouver un déclencheur avec hystérésis", html: `
<p>Sur SRV-LNX01, créez un système de fichiers de test : <code>sudo mkdir -p /mnt/essai &amp;&amp; sudo mount -t tmpfs -o size=100M tmpfs /mnt/essai</code>. Sur l'hôte, créez l'élément de type agent <code>vfs.fs.size[/mnt/essai,pused]</code> (intervalle 30 s), puis un déclencheur de gravité Moyen :</p>
<pre><code class="lang-text">Problème       : last(/SRV-LNX01/vfs.fs.size[/mnt/essai,pused])&gt;85
Rétablissement : last(/SRV-LNX01/vfs.fs.size[/mnt/essai,pused])&lt;80</code></pre>
<p>Remplissez puis videz progressivement le disque de test et observez les problèmes :</p>
<pre><code class="lang-bash">sudo fallocate -l 88M /mnt/essai/f1     # 88 % : le problème s'ouvre
sudo rm /mnt/essai/f1
sudo fallocate -l 83M /mnt/essai/f2     # 83 % : le problème reste ouvert (hystérésis)
sudo rm /mnt/essai/f2                   # 0 % : le problème se ferme</code></pre>
<p>Attendez au moins une minute entre chaque commande. Notez que le passage de 88 % à 83 % ne ferme pas le problème : c'est l'effet recherché.</p>` },
      { titre: "Observer un élément non pris en charge et l'arrêt de l'agent", html: `
<p>Ajoutez un élément <code>vfs.fs.size[/inexistant,pused]</code> et constatez qu'il passe à l'état non pris en charge, avec un message d'erreur. Retrouvez-le grâce au filtre d'état des éléments, puis supprimez-le.</p>
<p>Sur SRV-LNX01, arrêtez l'agent (<code>sudo systemctl stop zabbix-agent2</code>) et mesurez le temps avant qu'un problème d'indisponibilité de l'agent apparaisse. Ajoutez ensuite votre propre déclencheur de fraîcheur, de gravité Haut, et comparez :</p>
<pre><code class="lang-text">nodata(/SRV-LNX01/agent.ping,5m)=1</code></pre>
<p>Redémarrez l'agent et vérifiez la fermeture des problèmes.</p>` },
      { titre: "Remonter un code de sauvegarde avec zabbix_sender", html: `
<p>Dans ce laboratoire, SRV-LNX01 joue le rôle de SRV-SAV01. Créez un hôte <code>SRV-SAV01</code> sans interface, dans le groupe « Serveurs Linux », et sur cet hôte un élément de type trappeur Zabbix, clé <code>sauvegarde.rsnapshot</code>, type numérique entier, hôtes autorisés <code>10.10.10.30</code>. Ajoutez les deux déclencheurs, avec 5 minutes au lieu de 26 heures pour le test :</p>
<pre><code class="lang-text">last(/SRV-SAV01/sauvegarde.rsnapshot)&lt;&gt;0
nodata(/SRV-SAV01/sauvegarde.rsnapshot,5m)=1</code></pre>
<p>Sur SRV-LNX01, installez <code>zabbix-sender</code> puis envoyez successivement un succès, un échec et de nouveau un succès :</p>
<pre><code class="lang-bash">zabbix_sender -z 10.10.10.40 -s SRV-SAV01 -k sauvegarde.rsnapshot -o 0
zabbix_sender -z 10.10.10.40 -s SRV-SAV01 -k sauvegarde.rsnapshot -o 23
zabbix_sender -z 10.10.10.40 -s SRV-SAV01 -k sauvegarde.rsnapshot -o 0</code></pre>
<p>Lisez la ligne <code>processed</code> / <code>failed</code> de chaque réponse. Envoyez ensuite une valeur depuis SRV-SUP01 lui-même et constatez qu'elle est refusée (adresse non autorisée). Enfin, n'envoyez plus rien pendant cinq minutes : le problème de fraîcheur doit s'ouvrir. Remettez la période à 26 h une fois le test terminé.</p>` }
    ],
    verification: [
      "L'interface est accessible avec le compte adm.dupont ; le mot de passe par défaut d'Admin a été changé",
      "zabbix_get renvoie la version de l'agent de SRV-LNX01 avec la PSK, et échoue avec une identité erronée",
      "L'hôte SRV-LNX01 est disponible, chiffré en PSK, et lié au modèle Linux by Zabbix agent",
      "Le déclencheur du disque de test s'ouvre à 88 %, reste ouvert à 83 % et se ferme à 0 %",
      "L'arrêt de l'agent ouvre le problème nodata en 5 minutes environ, et le redémarrage le ferme",
      "La valeur 23 ouvre le problème de sauvegarde, la valeur 0 le ferme, une valeur venue d'une adresse non autorisée est rejetée et l'absence de valeur ouvre le problème de fraîcheur"
    ],
    pourAllerPlusLoin: `
<p>Installez le paquet <code>monitoring-plugins</code> sur SRV-LNX01 et exécutez <code>/usr/lib/nagios/plugins/check_disk -w 20% -c 10% -p /</code> : comparez sa sortie (état, texte, données de performance) avec celle de la sonde <code>check_disque.sh</code> de l'exercice 6. Puis ajoutez à Zabbix une seconde VM Windows Server 2025 d'évaluation (SRV-FIC01, 10.10.10.20) avec l'agent 2 MSI, la règle de pare-feu du cours et le modèle Windows by Zabbix agent, et créez un élément actif <code>eventlog[Security,,,,^(4625|4740)$,,skip]</code>.</p>`
  }
});
