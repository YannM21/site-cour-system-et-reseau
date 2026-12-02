COURSE.registerExos({
  id: "m12-c03",
  exercices: [
    {
      titre: "Relire une sauvegarde WSB et préparer une restauration",
      niveau: 1,
      enonce: `
<p>Un collègue a planifié chaque nuit sur <code>SRV-FIC01</code> la commande suivante, alors que la VM est déjà sauvegardée par Veeam au niveau de l'hyperviseur :</p>
<pre><code class="lang-cmd">wbadmin start backup -backupTarget:&#92;&#92;SRV-SAV01&#92;wsb -include:D: -allCritical -vssFull -quiet</code></pre>
<ol>
  <li>Relevez les deux problèmes de cette commande et leurs conséquences.</li>
  <li>Réécrivez-la pour le volume <code>E:</code> réservé aux sauvegardes, en gardant la possibilité d'une restauration à nu.</li>
  <li>Le lendemain, <code>wbadmin get versions -backupTarget:E:</code> affiche notamment :
<pre class="terminal">Heure de la sauvegarde : 19/11/2026 21:00
Cible de la sauvegarde : Disque dur fixe étiqueté E:
Identificateur de version : 11/19/2026-21:00</pre>
  Écrivez la commande qui restaure le dossier <code>D:&#92;Partages&#92;Exploitation&#92;Plannings</code> et tout son contenu, tel qu'il était à cette heure-là, dans <code>D:&#92;Restaurations</code>, sans écraser quoi que ce soit.</li>
</ol>
<p>La sortie de la question 3 est un exemple représentatif, au format de celle du cours.</p>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Cible sur un dossier partagé distant</strong> : WSB n'y conserve <strong>qu'une seule version</strong> ; chaque nuit écrase la précédente, et si la sauvegarde échoue, l'ancienne est déjà perdue. Aucune rétention, comme dans le cas réel du cabinet comptable.</li>
      <li><strong><code>-vssFull</code> alors que Veeam sauvegarde aussi le serveur</strong> : un seul outil doit faire des sauvegardes VSS complètes sur un serveur, sinon les chaînes incrémentielles de l'autre outil sont faussées. Ici, WSB doit faire une sauvegarde de copie, le comportement par défaut.</li>
    </ul>
  </li>
  <li>
<pre><code class="lang-cmd">wbadmin start backup -backupTarget:E: -include:D: -allCritical -quiet</code></pre>
  Sans <code>-vssFull</code>, WSB fait une sauvegarde de copie (<code>-vssCopy</code> par défaut). <code>-allCritical</code> ajoute les volumes nécessaires au démarrage, ce qui permet la restauration à nu ; le volume cible <code>E:</code> ne fait pas partie des volumes sauvegardés.</li>
  <li>L'identifiant de version suit le format américain <code>MM/JJ/AAAA-HH:MM</code> : on reprend la ligne « Identificateur de version », pas l'heure affichée à la française.
<pre><code class="lang-cmd">wbadmin start recovery -version:11/19/2026-21:00 -itemType:File -items:D:&#92;Partages&#92;Exploitation&#92;Plannings -recursive -recoveryTarget:D:&#92;Restaurations -overwrite:CreateCopy -quiet</code></pre>
  <code>-recursive</code> restaure le dossier entier ; la restauration se fait à côté de l'original, et l'utilisateur vérifie avant que l'on remplace quoi que ce soit.</li>
</ol>`
    },
    {
      titre: "Lire les résultats du script rsync",
      niveau: 2,
      enonce: `
<p>Le script <code>/usr/local/sbin/sauve-srv-lnx01.sh</code> du cours tourne chaque nuit à 23 h sur <code>SRV-SAV01</code>. Voici ses messages de quatre nuits consécutives :</p>
<pre class="terminal">18/11 : Sauvegarde 2026-11-18_2300 terminée (code rsync 0)
19/11 : Sauvegarde 2026-11-19_2300 terminée (code rsync 24)
20/11 : ÉCHEC rsync (code 23) pour sauvegarde@10.10.10.30:/srv/tournees/
21/11 : ÉCHEC rsync (code 30) pour sauvegarde@10.10.10.30:/srv/tournees/</pre>
<ol>
  <li>Interprétez chaque code. Quelles nuits faut-il traiter, et lesquelles sont acceptables ?</li>
  <li>Le matin du 22 novembre, vers quel dossier pointe le lien <code>dernier</code> ? Que contient le dossier <code>2026-11-20_2300</code> ?</li>
  <li>Le 20, le journal de rsync signale « Permission denied » sur <code>/srv/tournees/exports/tournees-2026-11-20.dump</code>. Quelle est la cause probable, et pourquoi est-ce grave ?</li>
  <li>Les données de <code>/srv/tournees</code> font 40 Go ; environ 2 Go de fichiers changent chaque jour. Quelle place occupent 30 dossiers datés grâce à <code>--link-dest</code>, comparée à 30 copies complètes ?</li>
  <li>Un stagiaire propose de remplacer le script par <code>rsync -a --delete sauvegarde@10.10.10.30:/srv/tournees/ /srv/sauvegardes/srv-lnx01/copie/</code>, « plus simple ». Que lui répondez-vous ? Que manquerait-il aussi à une copie faite avec <code>-a</code> seul ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>0</strong> le 18 : succès.</li>
      <li><strong>24</strong> le 19 : des fichiers source ont disparu pendant la copie (fichiers temporaires). Le script l'accepte : la sauvegarde est valable.</li>
      <li><strong>23</strong> le 20 : transfert partiel à cause d'une erreur (fichier illisible, droits insuffisants). Une partie des données n'est pas sauvegardée : <strong>alerte</strong>.</li>
      <li><strong>30</strong> le 21 : délai dépassé lors de l'envoi ou de la réception (réseau, serveur source bloqué) : <strong>alerte</strong>.</li>
    </ul>
  </li>
  <li>Le script ne met à jour <code>dernier</code> qu'après un succès (code 0 ou 24) : le lien pointe toujours vers <strong><code>2026-11-19_2300</code></strong>, qui sert aussi de base au <code>--link-dest</code> suivant. Le dossier <code>2026-11-20_2300</code> existe mais ne contient qu'une copie <strong>partielle</strong> : on ne doit pas s'en servir pour restaurer sans le savoir. Depuis le 19 à 23 h, le RPO réel s'allonge chaque nuit.</li>
  <li>L'export du jour a probablement été créé avec des droits qui ne permettent pas au compte <code>sauvegarde</code> de le lire (fichier lisible par son seul propriétaire). C'est grave parce que c'est précisément le fichier qui contient la base cohérente de l'application : la sauvegarde « fonctionne », mais sans la donnée la plus précieuse. On corrige les droits de création de l'export (groupe ou droits de lecture pour <code>sauvegarde</code>) et on vérifie la nuit suivante que le code revient à 0.</li>
  <li>Avec <code>--link-dest</code>, seuls les fichiers modifiés occupent de la place : environ 40 + 29 × 2 = <strong>98 Go</strong>, contre 30 × 40 = <strong>1 200 Go</strong> pour 30 copies complètes. Chaque dossier reste pourtant une copie complète, parcourable et restaurable avec un simple <code>cp</code>. Nuance : un fichier modifié d'un seul octet est recopié en entier dans la nouvelle version.</li>
  <li>C'est une <strong>réplication, pas une sauvegarde</strong> : un fichier supprimé ou chiffré à la source l'est dans la copie dès la nuit suivante, et <code>--delete</code> sur une copie unique est dangereux. Il faut des versions. Par ailleurs, <code>-a</code> équivaut à <code>-rlptgoD</code> : il ne préserve ni les liens physiques, ni les ACL, ni les attributs étendus ; d'où <code>-aHAX</code> dans le script, avec <code>--numeric-ids</code>.</li>
</ol>`
    },
    {
      titre: "Corriger et planifier rsnapshot",
      niveau: 2,
      enonce: `
<p>Sur <code>SRV-SAV01</code>, un collègue a modifié <code>/etc/rsnapshot.conf</code> avec un éditeur qui remplace les tabulations par des espaces, puis a recopié des lignes d'un vieux tutoriel. Extrait (les espaces sont bien des espaces) :</p>
<pre><code class="lang-text">snapshot_root   /srv/sauvegardes/rsnapshot/
interval        quotidien       7
retain          hebdo   5
retain          mensuel 12
backup  sauvegarde@10.10.10.30:/srv/tournees/   srv-lnx01/</code></pre>
<ol>
  <li>Relevez les erreurs par rapport à la configuration du cours, qui applique le schéma GFS de m12-c01.</li>
  <li>Quelle commande signale l'erreur de syntaxe, et laquelle montre les commandes qui seraient exécutées sans rien faire ?</li>
  <li>Écrivez un fichier <code>/etc/cron.d/rsnapshot</code> qui lance : le niveau quotidien chaque soir à 23 h 30, l'hebdomadaire chaque dimanche, le mensuel le premier de chaque mois, en respectant la règle d'ordre du cours.</li>
  <li>Expliquez ce que fait réellement <code>rsnapshot hebdo</code>, et pourquoi seul le niveau quotidien contacte <code>SRV-LNX01</code>.</li>
  <li>Combien de points de restauration conserve la configuration corrigée ? Comment restaurer le fichier <code>/srv/tournees/config.yml</code> tel qu'il était hier soir ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><strong>Espaces au lieu de tabulations</strong> : <code>rsnapshot.conf</code> exige des tabulations entre les champs ; toutes les lignes sont en erreur.</li>
      <li><strong><code>interval</code></strong> est l'ancien mot-clé des tutoriels anciens ; on écrit <code>retain</code>.</li>
      <li><strong>7 quotidiennes</strong> au lieu des <strong>14</strong> du schéma GFS retenu.</li>
      <li>La ligne <code>backup</code> de <code>/etc/nginx/</code> a disparu : la configuration de nginx n'est plus sauvegardée. Les lignes <code>cmd_ssh</code> et <code>ssh_args</code> (clé dédiée, <code>StrictHostKeyChecking=yes</code>) manquent aussi dans cet extrait : à vérifier dans le fichier complet.</li>
    </ul>
    Lignes corrigées (séparées par des tabulations) :
<pre><code class="lang-text">snapshot_root	/srv/sauvegardes/rsnapshot/
cmd_ssh	/usr/bin/ssh
ssh_args	-i /root/.ssh/id_sauvegarde -o StrictHostKeyChecking=yes
retain	quotidien	14
retain	hebdo	5
retain	mensuel	12
backup	sauvegarde@10.10.10.30:/srv/tournees/	srv-lnx01/
backup	sauvegarde@10.10.10.30:/etc/nginx/	srv-lnx01/</code></pre></li>
  <li><code>sudo rsnapshot configtest</code> (doit répondre « Syntax OK »), puis <code>sudo rsnapshot -t quotidien</code>, qui affiche les commandes sans les exécuter. On lance <code>configtest</code> après <strong>chaque</strong> modification.</li>
  <li>Le niveau le plus haut est lancé <strong>avant</strong> le plus bas les jours où plusieurs tombent ensemble :
<pre><code class="lang-text"># /etc/cron.d/rsnapshot
# min heure jour mois jour-semaine utilisateur commande
00 23 1 * *   root  /usr/bin/rsnapshot mensuel
15 23 * * 0   root  /usr/bin/rsnapshot hebdo
30 23 * * *   root  /usr/bin/rsnapshot quotidien</code></pre>
  Le mensuel passe à 23 h 00 le 1er, l'hebdomadaire à 23 h 15 le dimanche (0), le quotidien à 23 h 30 chaque soir : ainsi, un dimanche 1er, les trois s'enchaînent dans le bon ordre.</li>
  <li><code>rsnapshot hebdo</code> ne copie rien depuis la source : il fait <strong>tourner les dossiers</strong>. Les <code>hebdo.N</code> sont décalés et le plus ancien quotidien, <code>quotidien.13</code>, devient <code>hebdo.0</code>. Seul le niveau le plus bas appelle rsync et contacte <code>SRV-LNX01</code>.</li>
  <li>14 + 5 + 12 = <strong>31 points</strong>. Le dernier passage quotidien est dans <code>quotidien.0</code> ; restaurer revient à recopier le fichier, à côté de l'original d'abord :
<pre><code class="lang-bash">sudo ls -l /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees/
sudo scp /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees/config.yml adm.dupont@10.10.10.30:/tmp/config.yml.restaure</code></pre>
  rsnapshot recrée sous <code>srv-lnx01/</code> le chemin complet de chaque source (<code>srv/tournees/</code>, <code>etc/nginx/</code>), c'est le chemin qu'utilise aussi l'exemple restic du cours. Le compte <code>sauvegarde</code> n'a que des droits de lecture sur <code>SRV-LNX01</code> : on dépose le fichier avec un compte d'administration, puis on le remet en place après vérification.</li>
</ol>`
    },
    {
      titre: "restic : copie hors site, restauration et immutabilité",
      niveau: 2,
      enonce: `
<p>La copie 3 de Transports Durand est faite chaque nuit par restic, depuis <code>SRV-SAV01</code>, vers le compartiment <code>s3:https://s3.hebergeur.example/durand-sauvegardes</code>, avec les variables du fichier <code>/root/restic.env</code> du cours.</p>
<ol>
  <li>Écrivez les commandes de la nuit : sauvegarde du dernier quotidien de rsnapshot avec l'étiquette <code>nuit</code>, rétention 14 / 5 / 12 avec libération de la place, puis vérification de la structure du dépôt et relecture de 5 % des données.</li>
  <li>Un mois plus tard, le compartiment n'a pas diminué alors que <code>restic snapshots</code> ne montre plus qu'une vingtaine d'instantanés. Quelle option a probablement été oubliée ?</li>
  <li>Écrivez la commande qui restaure, depuis le dernier instantané, le seul fichier <code>config.yml</code> de l'application dans <code>/srv/restauration</code>.</li>
  <li><code>SRV-SAV01</code> est entièrement détruit dans l'incendie de sa salle. Que faut-il, au minimum, pour restaurer depuis le compartiment sur une machine neuve ?</li>
  <li>Un auditeur affirme : « Un attaquant qui prend la main sur <code>SRV-SAV01</code> peut effacer votre copie hors site. » A-t-il raison ? Que proposez-vous ?</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-bash">source /root/restic.env
restic backup /srv/sauvegardes/rsnapshot/quotidien.0 --tag nuit
restic forget --keep-daily 14 --keep-weekly 5 --keep-monthly 12 --prune
restic check --read-data-subset=5%</code></pre>
  restic déduplique, compresse et chiffre côté client : seuls les blocs nouveaux partent vers l'hébergeur, qui ne détient jamais de données lisibles.</li>
  <li><code>--prune</code> : <code>restic forget</code> seul retire les instantanés en trop, mais ne supprime pas les blocs qui ne sont plus référencés. Sans <code>--prune</code>, la place n'est pas libérée.</li>
  <li>
<pre><code class="lang-bash">restic restore latest --target /srv/restauration --include /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees/config.yml</code></pre>
  Le chemin à inclure est celui qui a été sauvegardé, ici dans l'arborescence de rsnapshot. <code>restic mount</code> permet aussi de parcourir les instantanés comme un dossier pour retrouver le bon chemin.</li>
  <li>restic installé, l'adresse du dépôt, les identifiants d'accès au stockage objet et surtout le <strong>mot de passe du dépôt</strong>. Le chiffrement étant toujours actif, sans ce mot de passe la copie hors site est illisible. D'où les règles de m12-c01 : une copie dans le gestionnaire de mots de passe de l'équipe et une enveloppe scellée, hors de <code>SRV-SAV01</code>, et un test de restauration depuis une machine neuve.</li>
  <li><strong>Oui</strong>, si rien n'est imposé côté stockage : un client qui peut exécuter <code>restic forget --prune</code> peut tout effacer avec les mêmes identifiants. L'immutabilité doit être imposée <strong>par le stockage</strong> : verrouillage d'objets (Object Lock) sur le compartiment et clés d'accès de <code>SRV-SAV01</code> sans droit de suppression, ou serveur REST lancé avec <code>--append-only</code> sur une machine distincte. La purge se fait alors depuis une machine d'administration de confiance, ou par le cycle de vie du stockage, et l'ensemble est validé par un test de restauration.</li>
</ol>`
    },
    {
      titre: "Contrôler chaque matin : réussite et fraîcheur",
      niveau: 3,
      enonce: `
<p>Votre prédécesseur avait écrit ce contrôle, lancé chaque matin par une tâche planifiée sur <code>SRV-DC01</code> :</p>
<pre><code class="lang-powershell">$resume = Get-WBSummary
if ($resume.LastBackupResultHR -eq 0) {
    "OK" | Out-File C:&#92;Scripts&#92;etat.txt
} else {
    "ECHEC" | Out-File C:&#92;Scripts&#92;etat.txt
}</code></pre>
<p>En octobre, la planification WSB a été supprimée par erreur lors d'une maintenance. Le fichier <code>etat.txt</code> affiche « OK » depuis cinq semaines.</p>
<ol>
  <li>Expliquez pourquoi ce contrôle n'a rien détecté, et relevez ses autres défauts.</li>
  <li>Donnez la version correcte du contrôle et la manière de l'appeler depuis une tâche planifiée pour que son code de sortie soit exploitable.</li>
  <li>Écrivez l'équivalent en Bash pour le script rsync de <code>SRV-LNX01</code> : code 0 et message « OK » si la dernière sauvegarde réussie date de moins de 26 heures, code 2 et message « CRITIQUE » sinon. Appuyez-vous sur le lien <code>dernier</code>, que le script de sauvegarde ne recrée qu'en cas de succès.</li>
  <li>Quelles sources d'information complémentaires du cours permettent de surveiller WSB ?</li>
</ol>`,
      correction: `
<ol>
  <li><code>LastBackupResultHR</code> décrit la <strong>dernière</strong> sauvegarde exécutée : si plus rien ne s'exécute, elle reste à 0, celle de la dernière nuit réussie avant la maintenance. Une tâche qui ne s'exécute plus ne produit aucun échec, seulement un silence : il faut contrôler aussi la <strong>fraîcheur</strong>. Autres défauts : le résultat est écrit dans un fichier que personne ne lit, et le script ne renvoie aucun code de sortie, donc un agent de supervision ou une tâche planifiée ne peut rien en tirer.</li>
  <li>C'est le script du cours, qui teste les deux conditions et renvoie 0 ou 2 :
<pre><code class="lang-powershell"># Contrôle-SauvegardeWSB.ps1
$resume = Get-WBSummary
$ageHeures = ((Get-Date) - $resume.LastSuccessfulBackupTime).TotalHours
if ($resume.LastBackupResultHR -ne 0) {
    Write-Output "CRITIQUE : dernière sauvegarde en échec (code $($resume.LastBackupResultHR))"
    exit 2
}
if ($ageHeures -gt 26) {
    Write-Output ("CRITIQUE : aucune sauvegarde réussie depuis {0:N0} heures" -f $ageHeures)
    exit 2
}
Write-Output ("OK : dernière sauvegarde réussie le {0}" -f $resume.LastSuccessfulBackupTime)
exit 0</code></pre>
  Dans la tâche planifiée, on l'appelle avec <code>-File</code> pour que <code>exit 2</code> devienne le code de sortie du processus :
<pre><code class="lang-cmd">powershell.exe -NoProfile -File "C:&#92;Scripts&#92;Contrôle-SauvegardeWSB.ps1"</code></pre>
  Le fichier est enregistré en UTF-8 avec BOM, à cause des caractères accentués, pour Windows PowerShell 5.1. Le seuil de 26 heures laisse une marge de deux heures à une sauvegarde quotidienne.</li>
  <li>
<pre><code class="lang-bash">#!/usr/bin/env bash
# /usr/local/sbin/controle-srv-lnx01.sh : 0 = OK, 2 = CRITIQUE
DERNIER="/srv/sauvegardes/srv-lnx01/dernier"
SEUIL_HEURES=26

if [ ! -L "$DERNIER" ]; then
    echo "CRITIQUE : aucune sauvegarde réussie (lien $DERNIER absent)"
    exit 2
fi
age=$(( ($(date +%s) - $(stat -c %Y "$DERNIER")) / 3600 ))
if [ "$age" -ge "$SEUIL_HEURES" ]; then
    echo "CRITIQUE : dernière sauvegarde réussie il y a $age heures"
    exit 2
fi
echo "OK : dernière sauvegarde réussie il y a $age heures ($(readlink "$DERNIER"))"
exit 0</code></pre>
  <code>ln -sfn</code> recrée le lien à chaque succès : sa propre date de modification, lue par <code>stat</code> sans suivre le lien, est donc l'heure de la dernière sauvegarde réussie. Un échec (code 23 ou 30) ne touche pas au lien, et l'absence de toute exécution non plus : les deux cas finissent en CRITIQUE au bout de 26 heures. On ne se fie pas à la date du dossier daté, que <code>rsync -a</code> aligne sur celle de la source.</li>
  <li>Le journal <em>Microsoft-Windows-Backup/Operational</em> : événement <strong>4</strong> pour une sauvegarde réussie, <strong>5</strong> pour un échec avec son code d'erreur ; et <code>Get-WBBackupSet</code> pour lister les versions et leur date. Ces résultats sont remontés à <code>SRV-SUP01</code> (voir m14-c03) : les rapports par courriel ne suffisent pas, on finit toujours par ne plus les lire.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Comment installe-t-on la Sauvegarde Windows Server sur Windows Server 2025 ?", choix: ["Elle est installée et activée par défaut sur toutes les éditions du système", "Install-WindowsFeature -Name Windows-Server-Backup", "En téléchargeant Veeam Community Edition", "wbadmin enable backup"], bonne: 1, explication: "WSB n'est pas installée par défaut : on ajoute la fonctionnalité Windows-Server-Backup, qui fournit wbadmin.msc, wbadmin et le module PowerShell WindowsServerBackup. wbadmin enable backup sert ensuite à planifier." },
      { q: "SRV-FIC01 est sauvegardé chaque nuit par WSB vers le partage \\\\SRV-SAV01\\wsb. Combien de versions sont disponibles au bout d'un mois ?", choix: ["Une trentaine, une par nuit", "Autant que l'espace du partage le permet", "Sept, une par jour de la semaine, puis la première est écrasée", "Une seule : chaque sauvegarde écrase la précédente"], bonne: 3, explication: "Vers un dossier partagé distant, WSB ne conserve qu'une version par ordinateur ; si la sauvegarde échoue, l'ancienne a déjà été écrasée. Les versions multiples n'existent que sur un disque dédié ou un volume." },
      { q: "Quel paramètre de wbadmin start backup permet une restauration à nu du serveur ?", choix: ["-allCritical", "-vssFull", "-quiet", "-include:D:"], bonne: 0, explication: "-allCritical ajoute tous les volumes nécessaires au démarrage du système. -vssFull règle le type de sauvegarde VSS, -quiet supprime les confirmations et -include ajoute un volume de données." },
      { q: "Veeam sauvegarde déjà la VM SRV-FIC01. Pourquoi ne pas ajouter -vssFull à la commande wbadmin start backup de ce serveur ?", choix: ["Parce que -vssFull est interdit sur un serveur de fichiers", "Parce qu'un seul outil doit faire des sauvegardes VSS complètes, sous peine de fausser les chaînes de l'autre", "Parce que -vssFull désactive la restauration à nu", "Parce que -vssFull double la taille de la sauvegarde"], bonne: 1, explication: "-vssFull met à jour l'historique des sauvegardes et laisse les applications tronquer leurs journaux : si deux outils le font, les chaînes incrémentielles de l'un sont faussées. WSB fait alors une sauvegarde de copie (-vssCopy, par défaut)." },
      { q: "La seule sauvegarde de l'état du système de SRV-DC02 date d'il y a huit mois. Peut-on la restaurer ?", choix: ["Oui, une sauvegarde d'annuaire n'expire jamais", "Oui, à condition de redémarrer en mode sans échec", "Non : elle dépasse la durée de vie des objets désactivés", "Non : WSB supprime automatiquement les sauvegardes de plus de trois mois"], bonne: 2, explication: "La durée de vie des objets désactivés vaut 180 jours par défaut. Une sauvegarde plus ancienne réintroduirait des objets supprimés ailleurs (objets persistants) ; WSB refuse d'ailleurs par défaut de la restaurer." },
      { q: "wbadmin get versions affiche « Heure de la sauvegarde : 03/11/2026 21:00 ». Quel identifiant passer à -version ?", choix: ["03/11/2026-21:00", "2026-11-03-21:00", "3 novembre 2026 21:00", "11/03/2026-21:00"], bonne: 3, explication: "L'identifiant de version suit le format américain MM/JJ/AAAA-HH:MM quelle que soit la langue : le 3 novembre s'écrit 11/03/2026-21:00. On le lit sur la ligne « Identificateur de version »." },
      { q: "Quelles options rsync -a n'inclut-il pas ?", choix: ["-r, -l et -t", "-H, -A et -X", "-p, -t et -g", "-g, -o et -D"], bonne: 1, explication: "-a équivaut à -rlptgoD. Les liens physiques (-H), les ACL (-A) et les attributs étendus (-X) doivent être ajoutés explicitement pour une sauvegarde fidèle." },
      { q: "Pourquoi SRV-SAV01 tire-t-il les données de SRV-LNX01 au lieu que SRV-LNX01 les pousse ?", choix: ["Parce que rsync ne sait pas pousser vers un serveur Debian", "Parce que le mode tiré est plus rapide", "Pour que SRV-LNX01 n'ait aucun accès en écriture au dépôt", "Pour éviter de saisir une clé d'hôte"], bonne: 2, explication: "Si la source poussait, elle détiendrait des identifiants d'écriture sur le dépôt : un attaquant qui la compromet pourrait effacer les sauvegardes, comme dans le cas réel de la PME industrielle. En mode tiré, la production ne connaît rien du dépôt." },
      { q: "Le script rsync de la nuit se termine avec le code 23. Que faites-vous ?", choix: ["Rien : le code 23 signifie seulement que des fichiers temporaires ont disparu", "Vous traitez une alerte : une partie des données n'a pas été copiée", "Vous relancez rsync avec --delete pour forcer la copie", "Vous supprimez le lien dernier"], bonne: 1, explication: "Le code 23 signale un transfert partiel à cause d'une erreur (fichier illisible, droits insuffisants). Le code acceptable est 24, des fichiers source disparus pendant la copie." },
      { q: "Dans le script du cours, à quoi sert l'option --link-dest=\"$DERNIER\" ?", choix: ["À créer des liens physiques vers les fichiers inchangés de la version précédente", "À supprimer les dossiers datés trop anciens", "À chiffrer la copie avec la clé de la veille", "À suivre les liens symboliques de la source"], bonne: 0, explication: "Les fichiers inchangés deviennent des liens physiques vers ceux de la version précédente : chaque dossier daté apparaît complet, mais seuls les fichiers modifiés occupent de la place. La purge des vieux dossiers est gérée à part." },
      { q: "rsnapshot configtest répond par une erreur sur une ligne retain qui semble correcte. Quelle est la cause la plus fréquente ?", choix: ["Le niveau quotidien doit s'appeler daily", "rsnapshot exige que le dossier de destination soit vide", "La ligne doit commencer par interval", "Des espaces au lieu de tabulations entre les champs"], bonne: 3, explication: "rsnapshot.conf exige des tabulations entre les champs ; un éditeur qui les convertit en espaces provoque une erreur de syntaxe. interval est l'ancien mot-clé, remplacé par retain ; les noms de niveaux sont libres." },
      { q: "Pourquoi restic forget sans --prune ne libère-t-il pas de place ?", choix: ["Parce qu'il ne retire que les instantanés, pas les blocs devenus inutiles", "Parce que le dépôt est chiffré", "Parce qu'il faut d'abord lancer restic check", "Parce que le stockage objet hors site est monté en lecture seule pour le client restic"], bonne: 0, explication: "forget retire les instantanés au-delà de la politique de rétention ; --prune supprime ensuite les blocs qui ne sont plus référencés par aucun instantané. C'est cette seconde étape qui libère la place." },
      { q: "Qu'apporte la restauration instantanée (Instant Recovery) de Veeam ?", choix: ["Une copie hors site automatique de la VM vers le stockage objet de l'hébergeur", "Le chiffrement de la VM restaurée", "Le démarrage de la VM directement depuis sa sauvegarde, en quelques minutes", "La suppression des points de restauration inutiles"], bonne: 2, explication: "La VM démarre depuis le fichier de sauvegarde, puis est migrée vers le stockage de production pendant qu'elle fonctionne : c'est ce qui permet des RTO très courts." },
      { q: "Un responsable affirme que Microsoft sauvegarde les boîtes aux lettres Exchange Online « pour toujours ». Que lui répondez-vous ?", choix: ["C'est exact : la réplication entre centres de données suffit", "C'est exact pour OneDrive, mais pas pour Exchange Online", "Microsoft supprime les données au bout de 24 heures", "Les corbeilles ont des durées limitées ; au-delà, il faut une sauvegarde dédiée"], bonne: 3, explication: "Microsoft assure la disponibilité du service (responsabilité partagée) ; les éléments supprimés récupérables d'Exchange Online sont conservés 14 jours par défaut, extensibles à 30, les corbeilles SharePoint et OneDrive 93 jours. Au-delà, il faut Microsoft 365 Backup ou une solution tierce." }
    ]
  },
  tp: {
    titre: "Sauvegardes tirées par rsync et rsnapshot, copie restic et Sauvegarde Windows Server",
    duree: "3 h",
    objectif: "Mettre en place sur SRV-SAV01 une sauvegarde versionnée en mode tiré de SRV-LNX01 (script rsync puis rsnapshot), une copie chiffrée par restic, une sauvegarde et une restauration de fichier par la Sauvegarde Windows Server, puis contrôler automatiquement le résultat.",
    materiel: [
      "VM SRV-LNX01 (Debian 13, 10.10.10.30) et SRV-SAV01 (Debian 13, 10.10.10.50) sur le réseau interne VirtualBox LAB, avec un accès NAT temporaire pour installer les paquets",
      "Le compte adm.dupont, membre du groupe sudo, sur les deux VM",
      "VM SRV-FIC01 (Windows Server 2025 évaluation) avec deux disques supplémentaires de 5 Go : D: pour les données, E: pour les sauvegardes",
      "10 Go d'espace libre sur le disque de SRV-SAV01"
    ],
    etapes: [
      { titre: "Préparer la source et le compte de lecture", html: `
<p>Sur <strong>SRV-LNX01</strong>, installez rsync (il doit être présent aux deux bouts) et nginx (sa configuration fait partie des sauvegardes), créez quelques données et le compte <code>sauvegarde</code> :</p>
<pre><code class="lang-bash">sudo apt install -y rsync nginx
sudo mkdir -p /srv/tournees/exports
echo "version: 1" | sudo tee /srv/tournees/config.yml
for i in 1 2 3; do seq 1 100000 | sudo tee /srv/tournees/exports/export-$i.csv &gt; /dev/null; done
sudo adduser --disabled-password --gecos "" sauvegarde
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code></pre>
<p>Notez l'empreinte affichée par la dernière commande : vous la comparerez à l'étape suivante. Les fichiers de <code>/srv/tournees</code> sont lisibles par tous, donc par <code>sauvegarde</code>, qui ne peut rien y modifier.</p>` },
      { titre: "Clé dédiée et clé d'hôte vérifiée sur SRV-SAV01", html: `
<p>Sur <strong>SRV-SAV01</strong> :</p>
<pre><code class="lang-bash">sudo apt install -y rsync rsnapshot restic
sudo ssh-keygen -t ed25519 -N '' -C 'sauvegarde SRV-SAV01' -f /root/.ssh/id_sauvegarde
sudo ssh-keyscan -t ed25519 10.10.10.30 | sudo tee -a /root/.ssh/known_hosts
sudo ssh-keygen -lf /root/.ssh/known_hosts
sudo cat /root/.ssh/id_sauvegarde.pub</code></pre>
<p>Comparez l'empreinte avec celle relevée sur SRV-LNX01 ; ne continuez que si elles sont identiques. Sur <strong>SRV-LNX01</strong>, déposez la clé publique en la préfixant de l'option <code>from</code> :</p>
<pre><code class="lang-bash">sudo install -d -m 700 -o sauvegarde -g sauvegarde /home/sauvegarde/.ssh
sudo nano /home/sauvegarde/.ssh/authorized_keys
sudo chown sauvegarde: /home/sauvegarde/.ssh/authorized_keys
sudo chmod 600 /home/sauvegarde/.ssh/authorized_keys</code></pre>
<p>Dans <code>nano</code>, collez une seule ligne de la forme <code>from="10.10.10.50" ssh-ed25519 AAAA… sauvegarde SRV-SAV01</code>. De retour sur SRV-SAV01, testez :</p>
<pre><code class="lang-bash">sudo ssh -i /root/.ssh/id_sauvegarde -o StrictHostKeyChecking=yes sauvegarde@10.10.10.30 ls /srv/tournees</code></pre>` },
      { titre: "Script rsync avec versions par liens physiques", html: `
<p>Sur SRV-SAV01, créez <code>/usr/local/sbin/sauve-srv-lnx01.sh</code> avec le script du cours, rendez-le exécutable (<code>sudo chmod 700</code>), puis lancez-le deux fois en modifiant un fichier entre les deux passages ; attendez que la minute change avant le second passage, car les dossiers datés sont nommés à la minute près :</p>
<pre><code class="lang-bash">sudo /usr/local/sbin/sauve-srv-lnx01.sh; echo "code : $?"
# sur SRV-LNX01 : echo "version: 2" | sudo tee /srv/tournees/config.yml
sudo /usr/local/sbin/sauve-srv-lnx01.sh; echo "code : $?"
sudo ls -l /srv/sauvegardes/srv-lnx01/
sudo stat -c '%h liens  %n' /srv/sauvegardes/srv-lnx01/20*/exports/export-1.csv
sudo du -sh /srv/sauvegardes/srv-lnx01/20*/</code></pre>
<p>Le fichier inchangé <code>export-1.csv</code> a 2 liens : c'est le même fichier sur le disque. <code>du</code>, qui ne compte qu'une fois les liens physiques, attribue presque tout l'espace au premier dossier. <code>config.yml</code>, lui, existe en deux versions différentes. Vérifiez enfin vers quel dossier pointe <code>dernier</code> (<code>sudo readlink /srv/sauvegardes/srv-lnx01/dernier</code>).</p>` },
      { titre: "Provoquer un code 23", html: `
<p>Sur SRV-LNX01, créez un fichier illisible par le compte <code>sauvegarde</code> :</p>
<pre><code class="lang-bash">echo "confidentiel" | sudo tee /srv/tournees/secret.txt
sudo chmod 600 /srv/tournees/secret.txt</code></pre>
<p>Relancez le script sur SRV-SAV01, relevez le code de sortie et le message, puis vérifiez que le lien <code>dernier</code> n'a <strong>pas</strong> bougé. Notez qu'un dossier daté partiel a été créé. Rétablissez les droits (<code>sudo chmod 644 /srv/tournees/secret.txt</code>) et relancez : le code revient à 0.</p>` },
      { titre: "Passer à rsnapshot", html: `
<p>Sur SRV-SAV01, sauvegardez la configuration d'origine, puis éditez <code>/etc/rsnapshot.conf</code> pour obtenir les lignes du cours (<code>snapshot_root</code>, <code>cmd_ssh</code>, <code>ssh_args</code>, trois <code>retain</code>, deux <code>backup</code>), en séparant les champs par des <strong>tabulations</strong>. Mettez en commentaire les lignes <code>retain</code> et <code>backup</code> d'exemple déjà présentes.</p>
<pre><code class="lang-bash">sudo cp /etc/rsnapshot.conf /etc/rsnapshot.conf.origine
sudo nano /etc/rsnapshot.conf
sudo rsnapshot configtest
sudo rsnapshot -t quotidien
sudo rsnapshot quotidien
sudo rsnapshot quotidien
sudo ls /srv/sauvegardes/rsnapshot/</code></pre>
<p>Remplacez volontairement une tabulation par des espaces, relancez <code>configtest</code> et relevez le message, puis corrigez. Créez enfin le fichier <code>/etc/cron.d/rsnapshot</code> de l'exercice 3 et listez <code>/srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/</code> : vous y retrouvez les chemins complets <code>srv/tournees</code> et <code>etc/nginx</code>.</p>` },
      { titre: "Copie chiffrée avec restic", html: `
<p>Le laboratoire n'a pas de stockage objet : le dépôt restic est créé dans un dossier local qui joue le rôle du compartiment hors site. Ouvrez un shell root sur SRV-SAV01 (<code>sudo -i</code>), créez le fichier de mot de passe en y écrivant un mot de passe robuste de votre choix, puis :</p>
<pre><code class="lang-bash">install -m 600 /dev/null /root/.restic-motdepasse
nano /root/.restic-motdepasse
export RESTIC_REPOSITORY=/srv/hors-site/restic
export RESTIC_PASSWORD_FILE=/root/.restic-motdepasse
restic init
restic backup /srv/sauvegardes/rsnapshot/quotidien.0 --tag nuit
restic backup /srv/sauvegardes/rsnapshot/quotidien.0 --tag nuit
restic snapshots
restic forget --keep-daily 14 --keep-weekly 5 --keep-monthly 12 --prune
restic check --read-data-subset=5%
restic restore latest --target /srv/restauration --include /srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees/config.yml
cat /srv/restauration/srv/sauvegardes/rsnapshot/quotidien.0/srv-lnx01/srv/tournees/config.yml</code></pre>
<p>Comparez la quantité de données ajoutées par la seconde sauvegarde (indiquée par restic à la fin) avec la première : seule la déduplication explique l'écart. Ouvrez un fichier du dossier <code>/srv/hors-site/restic/data</code> avec <code>head -c 200</code> : son contenu est illisible. Notez dans votre fiche où devrait être conservée une copie du mot de passe.</p>` },
      { titre: "Sauvegarde Windows Server sur SRV-FIC01", html: `
<p>Sur SRV-FIC01, initialisez et formatez les deux disques supplémentaires (<code>D:</code> et <code>E:</code>) dans la Gestion des disques, créez <code>D:&#92;Partages&#92;Compta&#92;factures-fournisseurs.xlsx</code> (un fichier quelconque renommé suffit), puis, dans une console PowerShell d'administrateur :</p>
<pre><code class="lang-powershell">Install-WindowsFeature -Name Windows-Server-Backup
wbadmin start backup -backupTarget:E: -include:D: -quiet
wbadmin get versions -backupTarget:E:</code></pre>
<p>Modifiez ou supprimez le fichier, puis restaurez-le dans <code>D:&#92;Restaurations</code> en reprenant l'identificateur de version affiché (format <code>MM/JJ/AAAA-HH:MM</code>) :</p>
<pre><code class="lang-powershell">New-Item -ItemType Directory -Path 'D:&#92;Restaurations' -Force
wbadmin start recovery -version:11/20/2026-21:00 -itemType:File -items:D:&#92;Partages&#92;Compta&#92;factures-fournisseurs.xlsx -recoveryTarget:D:&#92;Restaurations -overwrite:CreateCopy -quiet</code></pre>
<p>Remplacez la version donnée en exemple par la vôtre. Dans l'Observateur d'événements, ouvrez <em>Microsoft-Windows-Backup/Operational</em> et retrouvez l'événement 4 de votre sauvegarde.</p>` },
      { titre: "Contrôler automatiquement", html: `
<p>Sur SRV-FIC01, enregistrez le script <code>Contrôle-SauvegardeWSB.ps1</code> du cours dans <code>C:&#92;Scripts</code> (UTF-8 avec BOM), puis exécutez-le comme le ferait une tâche planifiée et relevez le code de sortie :</p>
<pre><code class="lang-powershell">powershell.exe -NoProfile -File 'C:&#92;Scripts&#92;Contrôle-SauvegardeWSB.ps1'
$LASTEXITCODE
Get-WBSummary | Select-Object LastSuccessfulBackupTime, LastBackupResultHR, NumberOfVersions</code></pre>
<p>Sur SRV-SAV01, installez le script de contrôle Bash de l'exercice 5 dans <code>/usr/local/sbin/controle-srv-lnx01.sh</code>, exécutez-le et relevez son code (<code>echo $?</code>). Pour simuler une sauvegarde trop ancienne sans attendre 26 heures, vieillissez la date du lien lui-même :</p>
<pre><code class="lang-bash">sudo touch -h -d '2 days ago' /srv/sauvegardes/srv-lnx01/dernier
sudo /usr/local/sbin/controle-srv-lnx01.sh; echo "code : $?"
sudo /usr/local/sbin/sauve-srv-lnx01.sh
sudo /usr/local/sbin/controle-srv-lnx01.sh; echo "code : $?"</code></pre>` }
    ],
    verification: [
      "La connexion SSH par clé dédiée fonctionne avec StrictHostKeyChecking=yes après comparaison des empreintes",
      "Deux dossiers datés existent ; export-1.csv y a 2 liens physiques et config.yml deux versions différentes",
      "Le code 23 est provoqué et expliqué, le lien dernier n'a pas changé, puis le code revient à 0",
      "rsnapshot configtest répond Syntax OK, l'erreur provoquée par des espaces est relevée et quotidien.0 contient les fichiers de SRV-LNX01",
      "restic snapshots montre deux instantanés avant forget (un seul subsiste après, la rétention ne gardant qu'un instantané par jour), check ne signale aucune erreur et config.yml est restauré",
      "Le fichier factures-fournisseurs.xlsx est restauré dans D:\\Restaurations et l'événement 4 est retrouvé",
      "Les deux scripts de contrôle renvoient 0 quand tout va bien ; celui de SRV-SAV01 renvoie 2 après vieillissement du lien"
    ],
    pourAllerPlusLoin: `
<p>Si votre machine le permet, installez Veeam Backup &amp; Replication Community Edition dans une VM Windows Server d'évaluation, ou Proxmox Backup Server 4 dans une VM, et sauvegardez une VM de laboratoire. Comparez la durée de la première sauvegarde et celle d'une incrémentielle. Sur SRV-LNX01, complétez enfin la ligne de la clé de SRV-SAV01 dans le fichier authorized_keys du compte sauvegarde par une option <code>from="10.10.10.50",command="…"</code> utilisant <code>rrsync -ro</code> : vérifiez d'abord l'emplacement et la syntaxe de <code>rrsync</code> dans le paquet rsync de votre Debian, comme le recommande le cours.</p>`
  }
});
