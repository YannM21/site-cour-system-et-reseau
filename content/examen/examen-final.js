/* Examen final du parcours systèmes et réseaux : 60 questions (4 par module) et 3 cas pratiques transversaux. */
COURSE.registerExamen({
  seuil: 70,
  duree: "3 h",
  questions: [
    { module: "m01", q: "Six disques durs de 4 To sont montés en RAID 6. Quelle capacité utile obtenez-vous, et combien de disques peuvent tomber en panne en même temps sans perte de données ?",
      choix: ["20 To utiles et une seule panne tolérée, puisque la parité n'occupe l'équivalent que d'un disque", "16 To utiles, deux pannes tolérées", "12 To utiles, trois pannes tolérées", "24 To utiles, aucune panne tolérée"], bonne: 1,
      explication: "En RAID 6, l'équivalent de deux disques sur n est consacré à la double parité : (6 - 2) x 4 To = 16 To, et deux pannes simultanées sont tolérées. 20 To avec une panne correspond au RAID 5 ; 24 To sans tolérance correspond au RAID 0 ; 12 To serait la capacité d'un RAID 10, qui ne garantit qu'une panne, et aucun niveau étudié ne tolère trois pannes." },
    { module: "m01", q: "Pourquoi un disque de 4 To destiné aux données doit-il être initialisé en GPT plutôt qu'en MBR ?",
      choix: ["Le MBR ne peut adresser que 2 Tio : une partie du disque resterait inutilisable", "Le MBR est réservé aux disques durs mécaniques et refuse les SSD récents en NVMe", "GPT n'est obligatoire que pour les disques système démarrés en UEFI, jamais pour les disques de données", "Le MBR limite le nombre de fichiers par partition, et non la taille totale du disque"], bonne: 0,
      explication: "Le MBR stocke les adresses de secteur sur 32 bits : 2 puissance 32 secteurs de 512 octets font 2 Tio, au-delà l'espace est inaccessible ; tout disque de plus de 2 To s'initialise donc en GPT. Le MBR ne dépend pas du type de disque, GPT sert à tout disque de grande capacité et pas seulement au démarrage, et le nombre de fichiers dépend du système de fichiers, pas de la table de partitions." },
    { module: "m01", q: "Chaque matin, PC-SIE-012 démarre avec une date en 2015, puis le navigateur signale des erreurs de certificat et l'ouverture de session sur le domaine échoue parfois. Quelle cause matérielle soupçonnez-vous d'abord ?",
      choix: ["Une barrette mémoire défectueuse qui corrompt l'horloge du système à chaque démarrage", "Un SSD dont la commande TRIM est désactivée", "Une alimentation sous-dimensionnée qui coupe le poste pendant la nuit", "Une pile CMOS usée, qui ne conserve plus l'heure hors tension"], bonne: 3,
      explication: "La pile CMOS maintient l'horloge quand le poste est éteint ; usée, elle laisse l'heure revenir à une date ancienne, ce qui invalide les certificats et fait échouer Kerberos. Une barrette défectueuse provoque plutôt des plantages variés, un TRIM inactif dégrade les performances d'un SSD sans toucher à l'heure, et une alimentation insuffisante provoque des arrêts sous charge, pas une date erronée au démarrage." },
    { module: "m01", q: "Un poste reçoit deux barrettes DDR5-5600 installées en double canal. Quelle est la bande passante mémoire théorique ?",
      choix: ["44,8 Go/s", "11,2 Go/s", "89,6 Go/s", "179,2 Go/s"], bonne: 2,
      explication: "Un canal transfère 8 octets par transfert : 5 600 MT/s x 8 octets = 44 800 Mo/s, soit 44,8 Go/s par canal ; deux canaux doublent ce chiffre : 89,6 Go/s. 44,8 Go/s oublie le double canal, 11,2 Go/s divise au lieu de multiplier, 179,2 Go/s compte quatre canaux." },
    { module: "m02", q: "Pour « repartir de zéro », un collègue a supprimé dans l'Explorateur le dossier C:\\Users\\l.petit de PC-SIE-012. À la connexion suivante, Lucas Petit obtient un profil temporaire. Pourquoi ?",
      choix: ["Le compte l.petit a été désactivé dans l'annuaire par la suppression de son dossier", "La clé ProfileList pointe toujours vers le dossier supprimé", "Le disque est plein, car le dossier supprimé occupe toujours de la place dans la corbeille", "Le poste a perdu sa relation d'approbation avec le domaine"], bonne: 1,
      explication: "Supprimer un dossier de profil dans l'Explorateur laisse l'entrée de la clé ProfileList : Windows tente de charger un profil dont le dossier n'existe plus et ouvre un profil temporaire. On supprime un profil par les paramètres système avancés, ou l'on corrige ProfileList après export. Supprimer un dossier ne touche à aucun compte de l'annuaire ; un disque plein provoquerait un profil temporaire pour tous les utilisateurs et se vérifie à part ; une relation d'approbation rompue empêcherait toute ouverture de session de domaine, pas seulement le chargement de ce profil." },
    { module: "m02", q: "Sur le partage Compta, l'autorisation de partage accorde Lecture aux Utilisateurs authentifiés ; l'ACL NTFS du dossier accorde Modification au groupe de j.martin. Que peut faire Julien Martin à travers le réseau ?",
      choix: ["Modifier et supprimer les fichiers, car les autorisations NTFS l'emportent toujours sur celles du partage", "Rien, car les deux autorisations se contredisent", "Seulement lire les fichiers, l'accès effectif étant le plus restrictif", "Modifier les fichiers existants, mais sans en créer"], bonne: 2,
      explication: "À travers le réseau, Windows calcule l'accès effectif comme le plus restrictif entre l'autorisation de partage et l'autorisation NTFS : ici Lecture. NTFS ne l'emporte seul qu'en accès local ; les deux autorisations ne s'annulent pas, elles se combinent ; et aucune règle ne permet de modifier sans créer dans cette combinaison. D'où la bonne pratique : partage large, finesse portée par NTFS." },
    { module: "m02", q: "Sur un poste du domaine, un technicien a modifié à la main une valeur située sous HKLM\\SOFTWARE\\Policies ; quelques heures plus tard, l'ancienne valeur est revenue. Pourquoi ?",
      choix: ["Le registre annule toute modification qui n'a pas été exportée au préalable avec reg export", "Un point de restauration automatique a été appliqué", "La valeur vient d'une stratégie de groupe, réécrite à chaque actualisation", "La valeur était de type REG_SZ au lieu de REG_DWORD"], bonne: 2,
      explication: "Les valeurs placées sous les branches Policies proviennent des stratégies de groupe : elles sont réécrites à la prochaine application de la GPO (actualisation en arrière-plan ou redémarrage). On modifie donc la GPO, pas le registre. L'export est une précaution, pas une condition ; un point de restauration ne s'applique pas tout seul ; un mauvais type rend un réglage inopérant mais ne fait pas revenir l'ancienne donnée." },
    { module: "m02", q: "Après un écran d'arrêt suivi d'un redémarrage, quel événement de l'Observateur d'événements donne le code d'arrêt ?",
      choix: ["L'événement 4624 du journal Sécurité", "L'événement 7045 du journal Système", "L'événement 6008, qui signale l'arrêt inattendu et précise le code d'arrêt et le pilote fautif", "L'événement 1001 BugCheck"], bonne: 3,
      explication: "Après un écran d'arrêt, l'événement 1001 BugCheck consigne le code d'arrêt et l'emplacement du fichier de vidage. Le 6008 signale seulement qu'un arrêt précédent était inattendu, sans code ni pilote ; le 4624 est une ouverture de session réussie ; le 7045 signale l'installation d'un service." },
    { module: "m03", q: "Sur SRV-LNX01, pour donner à j.martin l'accès au groupe compta, un technicien tape : sudo usermod -G compta j.martin. Le lendemain, j.martin n'a plus accès aux dossiers de ses autres groupes. Que s'est-il passé ?",
      choix: ["Sans -a, la liste de ses groupes secondaires a été remplacée par compta", "usermod -G a remplacé le groupe principal de j.martin par compta, ce qui retire les droits de son ancien groupe principal", "Le compte a été verrouillé, car usermod sans l'option -U verrouille le compte par défaut", "La modification n'est pas encore active : il faut redémarrer le serveur"], bonne: 0,
      explication: "usermod -G fixe la liste complète des groupes secondaires : sans -a (append), les anciens groupes secondaires disparaissent. La bonne commande est usermod -aG compta j.martin. Le groupe principal se change avec -g, usermod ne verrouille un compte qu'avec -L, et une nouvelle appartenance demande une reconnexion de l'utilisateur, pas un redémarrage du serveur." },
    { module: "m03", q: "Sur SRV-LNX01 (Debian 13), vous cherchez les tentatives de connexion SSH dans /var/log/auth.log, mais le fichier n'existe pas. Que faites-vous ?",
      choix: ["Réinstaller le paquet openssh-server, dont l'installation est manifestement incomplète puisque le journal manque", "Créer le fichier avec touch, puis redémarrer le service ssh", "Conclure qu'aucune connexion n'a eu lieu depuis l'installation", "Consulter le journal systemd avec journalctl -u ssh, rsyslog n'étant plus installé"], bonne: 3,
      explication: "Depuis Debian 12, rsyslog n'est plus installé : il n'y a ni /var/log/syslog ni /var/log/auth.log, les événements sont dans le journal de systemd (journalctl -u ssh, éventuellement --since). Le paquet SSH n'est pas en cause, créer un fichier vide n'y fera rien écrire sans rsyslog, et l'absence du fichier ne prouve rien sur les connexions." },
    { module: "m03", q: "Dans le répertoire partagé /srv/exploitation (groupe exploit, droits 2770), quel est l'effet du bit setgid ?",
      choix: ["Les nouveaux fichiers héritent du groupe exploit", "Seul le propriétaire d'un fichier peut le supprimer", "Les programmes du répertoire s'exécutent avec les droits de leur propriétaire, quel que soit l'utilisateur qui les lance", "Les membres du groupe exploit n'ont plus besoin du droit x pour traverser le répertoire"], bonne: 0,
      explication: "Sur un répertoire, le bit setgid (2000) fait hériter les nouveaux fichiers du groupe du répertoire, ce qui rend le partage cohérent entre les membres. La restriction de suppression au propriétaire est l'effet du bit sticky (1000) ; l'exécution sous l'identité du propriétaire est celui du setuid sur un programme ; et le droit x reste nécessaire pour traverser un répertoire." },
    { module: "m03", q: "En vous connectant en SSH à SRV-SUP01, vous obtenez l'avertissement REMOTE HOST IDENTIFICATION HAS CHANGED. Quelle est la bonne réaction ?",
      choix: ["Relancer la connexion avec -o StrictHostKeyChecking=no pour passer outre", "Supprimer tout le fichier ~/.ssh/known_hosts pour repartir sur une base propre et saine", "Établir la cause et comparer l'empreinte avec celle du serveur avant ssh-keygen -R", "Accepter la nouvelle clé : l'avertissement apparaît normalement après chaque mise à jour d'OpenSSH"], bonne: 2,
      explication: "Une clé d'hôte modifiée peut signaler une réinstallation légitime ou une interception : on établit la cause et l'on compare l'empreinte avec celle du serveur (ssh-keygen -lf sur la clé d'hôte) avant de supprimer l'ancienne entrée avec ssh-keygen -R. StrictHostKeyChecking=no désactive la protection ; vider known_hosts efface aussi les clés légitimes des autres serveurs ; une mise à jour d'OpenSSH ne change pas la clé d'hôte." },
    { module: "m04", q: "Quelle ligne ajoute à la fin de journal.log à la fois la sortie standard et la sortie d'erreur du script sauvegarde.sh ?",
      choix: ["./sauvegarde.sh 2>&1 >> journal.log", "./sauvegarde.sh > journal.log 2>&1", "./sauvegarde.sh >> journal.log 2>&1", "./sauvegarde.sh 2>> journal.log"], bonne: 2,
      explication: "Les redirections se lisent de gauche à droite : >> journal.log envoie la sortie standard en ajout dans le fichier, puis 2>&1 envoie les erreurs au même endroit. Avec 2>&1 placé avant, les erreurs partent vers l'ancienne destination de la sortie standard, le terminal ; > écrase le fichier au lieu d'ajouter ; 2>> ne redirige que les erreurs." },
    { module: "m04", q: "Que fait la ligne crontab suivante : 30 2 * * 1-5 /opt/scripts/inventaire.sh >> /var/log/inventaire.log 2>&1 ?",
      choix: ["Elle lance le script le 30 de chaque mois à 2 h, de janvier à mai, et ajoute ses sorties au journal", "Elle lance le script à 2 h 30 du lundi au vendredi", "Elle lance le script toutes les 30 minutes entre 2 h et 5 h", "Elle est refusée par cron, car l'heure 30 n'existe pas"], bonne: 1,
      explication: "Les cinq champs sont, dans l'ordre : minute (30), heure (2), jour du mois (*), mois (*), jour de la semaine (1-5, du lundi au vendredi). Le jour du mois n'est pas le premier champ, une répétition toutes les 30 minutes s'écrirait */30 dans le champ des minutes, et le premier champ est celui des minutes, pas des heures." },
    { module: "m04", q: "Un script PowerShell contient : try { Get-Item C:\\Rapports\\absent.txt } catch { Write-Warning \"Fichier manquant\" }. Le fichier n'existe pas, une erreur rouge s'affiche, mais le bloc catch ne s'exécute jamais. Pourquoi ?",
      choix: ["Le bloc catch doit obligatoirement préciser entre crochets le type exact de l'exception attendue", "L'erreur de Get-Item est non bloquante : il manque -ErrorAction Stop", "Write-Warning ne fonctionne pas dans un bloc catch", "try et catch n'existent que dans PowerShell 7"], bonne: 1,
      explication: "Une erreur non bloquante s'affiche mais ne déclenche pas catch : il faut ajouter -ErrorAction Stop à la cmdlet pour la rendre bloquante. Le type d'exception est facultatif dans un catch, Write-Warning s'utilise partout, et try/catch/finally existe aussi dans Windows PowerShell 5.1." },
    { module: "m04", q: "La commande Get-Service | Format-Table Name, Status | Export-Csv services.csv produit un fichier inexploitable. Quelle correction appliquez-vous ?",
      choix: ["Ajouter -Encoding UTF8 et -Delimiter ';' à Export-Csv pour qu'Excel lise correctement le fichier", "Remplacer Export-Csv par Out-File", "Placer Format-Table après Export-Csv", "Remplacer Format-Table par Select-Object Name, Status"], bonne: 3,
      explication: "Format-Table produit des objets de mise en forme destinés à l'écran : exportés, ils donnent un CSV sans les données attendues. On sélectionne les propriétés avec Select-Object Name, Status, et l'on ne formate qu'à droite, pour l'affichage. L'encodage et le délimiteur ne changent rien au problème, Out-File écrirait le tableau mis en forme comme du texte, et Export-Csv n'émet rien qu'un Format-Table placé après pourrait traiter." },
    { module: "m05", q: "Un paquet émis par PC-SIE-012 vers PC-GRE-003 traverse RT-SIE-01. Qu'est-ce qui change dans ce paquet à la sortie du routeur (hors NAT) ?",
      choix: ["Les adresses MAC de la trame, reconstruite, et le TTL, diminué de 1", "Les adresses IP source et destination, remplacées par celles des interfaces du routeur", "Les ports source et destination, renumérotés par le routeur", "Rien : le routeur retransmet la trame telle qu'il l'a reçue"], bonne: 0,
      explication: "À chaque saut, le routeur décapsule le paquet, décrémente le TTL de 1 et le réencapsule dans une nouvelle trame portant ses propres adresses MAC et celles du prochain saut. Les adresses IP et les ports restent les mêmes de bout en bout en l'absence de NAT ; un routeur ne retransmet jamais une trame inchangée, c'est le comportement d'un commutateur." },
    { module: "m05", q: "Depuis PC-SIE-012, Test-NetConnection SRV-FIC01 -Port 3389 met une vingtaine de secondes avant d'afficher TcpTestSucceeded : False, alors que le ping fonctionne. Que suggère ce délai ?",
      choix: ["Le service Bureau à distance est arrêté, car un port fermé ne répond jamais au client", "Le DNS ne résout pas SRV-FIC01", "Un pare-feu filtre ce port et jette les paquets sans répondre", "Le câble réseau du poste est défectueux"], bonne: 2,
      explication: "Un port fermé répond immédiatement par un RST (refus) ; un port filtré ne répond pas et le client attend jusqu'au délai dépassé. Le délai oriente donc vers un pare-feu. Si le nom n'était pas résolu, le test échouerait avant toute tentative TCP, et le ping qui réussit écarte un problème de câble." },
    { module: "m05", q: "Quelle association protocole et port est correcte ?",
      choix: ["SSH : TCP 23", "NTP : TCP 123", "DNS : uniquement UDP 53, jamais TCP", "SMB : TCP 445"], bonne: 3,
      explication: "SMB utilise TCP 445. SSH utilise TCP 22 (23 est Telnet), NTP utilise UDP 123, et DNS utilise le port 53 en UDP et en TCP, le TCP servant aux grosses réponses et aux transferts de zone." },
    { module: "m05", q: "Pourquoi une liaison entre un poste et un commutateur, tous deux Gigabit, peut-elle se négocier à 100 Mbit/s seulement ?",
      choix: ["Une paire du câble ou de la prise est défectueuse", "Le câble dépasse 30 m, longueur maximale du Gigabit en catégorie 6", "Le câble est serti en T568A alors que la prise murale suit T568B", "Le poste a reçu une adresse IP d'un mauvais VLAN, ce qui limite automatiquement son débit"], bonne: 0,
      explication: "Le Gigabit sur cuivre utilise les quatre paires, le 100 Mbit/s seulement deux : une paire coupée fait retomber le lien à 100 Mbit/s. Le canal cuivre atteint 100 m, T568A et T568B ne diffèrent que par l'inversion de deux paires et seule compte la cohérence de câblage, et un VLAN ou une adresse IP n'a aucun effet sur la vitesse négociée." },
    { module: "m06", q: "À quel réseau appartient l'adresse 172.16.45.200/20, et quelle est l'adresse de diffusion de ce réseau ?",
      choix: ["Réseau 172.16.45.0, diffusion 172.16.45.255", "Réseau 172.16.40.0, diffusion 172.16.55.255", "Réseau 172.16.0.0, diffusion 172.16.15.255", "Réseau 172.16.32.0, diffusion 172.16.47.255"], bonne: 3,
      explication: "Un /20 donne le masque 255.255.240.0 : le bloc vaut 256 - 240 = 16 dans le troisième octet. 45 est entre 32 et 47, le réseau est donc 172.16.32.0 et la diffusion 172.16.47.255. 172.16.45.0 raisonne comme un /24, 172.16.40.0 n'est pas un multiple de 16, et 172.16.0.0 à 172.16.15.255 ne contient pas l'adresse." },
    { module: "m06", q: "Un sous-réseau doit accueillir 60 hôtes, sans marge supplémentaire. Quel est le plus long préfixe possible ?",
      choix: ["/27", "/25", "/28", "/26"], bonne: 3,
      explication: "On cherche le plus petit h tel que 2^h - 2 >= 60 : h = 6, car 2^6 - 2 = 62 ; le préfixe vaut 32 - 6 = /26. Un /27 n'offre que 30 hôtes et un /28 que 14 ; un /25 (126 hôtes) conviendrait mais gaspille la moitié du bloc et n'est pas le plus long préfixe possible." },
    { module: "m06", q: "Les postes d'une PME naviguent sur Internet grâce au PAT, mais un serveur interne reste injoignable depuis Internet sur l'adresse publique de l'entreprise. Que manque-t-il ?",
      choix: ["Une seconde traduction de sortie (PAT) réservée au serveur", "Une adresse de la plage 100.64.0.0/10 attribuée au serveur", "Une redirection de port (NAT de destination) et la règle de filtrage associée", "Rien : le NAT bloque toujours les connexions entrantes et aucune configuration ne permet de publier un service interne"], bonne: 2,
      explication: "Une traduction dynamique n'est créée que par une connexion sortante ; pour publier un service, il faut une entrée statique, la redirection de port (NAT de destination), complétée par une règle de filtrage. Le PAT ne traite que les flux initiés de l'intérieur, 100.64.0.0/10 est l'espace du CGNAT et non une adresse publique, et la publication de services est précisément le rôle du NAT statique." },
    { module: "m06", q: "Quelle est l'écriture abrégée correcte de l'adresse IPv6 2001:0db8:0000:0000:0000:0001:0000:00ab ?",
      choix: ["2001:db8::1::ab", "2001:db8::1:0:ab", "2001:db8:0:1:0:ab", "2001:db8::10:ab"], bonne: 1,
      explication: "On supprime les zéros de tête de chaque groupe (0db8 devient db8, 00ab devient ab), puis on remplace une seule fois la plus longue suite de groupes nuls, ici les trois groupes après db8, par :: ; le groupe nul isolé reste écrit 0. Deux :: rendraient l'adresse ambiguë, 2001:db8:0:1:0:ab n'a que six groupes, et 10 n'est pas la même valeur que 1." },
    { module: "m07", q: "Pour faire passer la VoIP, un technicien tape switchport trunk allowed vlan 30 sur Fa0/24 de SW-SIE-01, le trunk vers RT-SIE-01. Aussitôt, plus aucun poste du siège ne joint sa passerelle. Pourquoi ?",
      choix: ["La sous-interface du VLAN 30 n'existe pas encore sur RT-SIE-01, ce qui bloque l'ensemble du trunk", "La liste des VLAN autorisés a été remplacée : il fallait le mot-clé add", "Le trunk est repassé en mode dynamic auto", "Spanning Tree a bloqué le trunk le temps de recalculer l'arbre"], bonne: 1,
      explication: "switchport trunk allowed vlan suivi d'une liste remplace la liste existante : seules les trames du VLAN 30 passent désormais vers le routeur : les VLAN 10, 20, 40 et 99 n'atteignent plus leurs passerelles. On ajoute un VLAN avec le mot-clé add. L'absence de sous-interface du VLAN 30 n'empêcherait pas les autres VLAN de passer, la commande ne change pas le mode du port, et la convergence RSTP ne coupe pas durablement un trunk." },
    { module: "m07", q: "Trois commutateurs Cisco ont gardé la priorité Spanning Tree par défaut. Quelle priorité affiche show spanning-tree vlan 20 pour chacun d'eux ?",
      choix: ["32768", "4096", "32788", "20"], bonne: 2,
      explication: "La priorité par défaut vaut 32768 ; Cisco y ajoute le numéro de VLAN (identifiant système étendu), soit 32768 + 20 = 32788 pour le VLAN 20. 32768 seul oublie cette addition, 4096 est la valeur fixée à la main sur SW-SIE-01 pour en faire la racine, et 20 n'est que le numéro du VLAN." },
    { module: "m07", q: "Un utilisateur a branché un petit commutateur personnel sous son bureau ; depuis, son port sur SW-SIE-02 apparaît en err-disabled. Le commutateur personnel retiré, comment rétablissez-vous le port ?",
      choix: ["shutdown puis no shutdown sur l'interface, après lecture du journal", "Avec no switchport port-security sur le port, pour éviter que l'incident se reproduise", "En redémarrant SW-SIE-02 par reload", "En attendant 300 secondes que la table MAC vieillisse"], bonne: 0,
      explication: "Un port err-disabled (violation de sécurité des ports ou BPDU Guard) se réactive par shutdown puis no shutdown, une fois la cause supprimée et le journal lu. Retirer la sécurité des ports supprime la protection, redémarrer tout le commutateur coupe tous les utilisateurs pour rien, et le vieillissement de la table MAC ne réactive pas un port désactivé." },
    { module: "m07", q: "Quelle combinaison de modes aux deux extrémités forme un agrégat EtherChannel ?",
      choix: ["passive d'un côté, passive de l'autre", "active d'un côté, passive de l'autre", "auto d'un côté, auto de l'autre", "on d'un côté, active de l'autre"], bonne: 1,
      explication: "En LACP, il suffit qu'un côté soit actif : active avec active ou avec passive forme l'agrégat. Deux ports passifs (LACP) ou deux ports auto (PAgP) attendent chacun que l'autre commence et ne négocient jamais ; le mode on n'émet aucun protocole et ne s'associe pas avec un port LACP." },
    { module: "m08", q: "La table de RT-SIE-01 contient 0.0.0.0/0, 10.0.0.0/8, 10.20.0.0/16 et 10.20.20.0/24. Quelle route est utilisée pour un paquet destiné à 10.20.20.5 ?",
      choix: ["0.0.0.0/0, la route par défaut, qui s'applique à tout le trafic sortant", "10.0.0.0/8, la première route de la table qui contient la destination", "10.20.20.0/24, le préfixe le plus long qui contient la destination", "10.20.0.0/16, la route de résumé du site de Grenoble"], bonne: 2,
      explication: "Le routeur retient, parmi les routes qui contiennent la destination, celle dont le préfixe est le plus long (longest prefix match) : 10.20.20.0/24. La route par défaut ne sert qu'en dernier recours, et l'ordre d'écriture ou le caractère résumé d'une route n'intervient pas dans le choix." },
    { module: "m08", q: "Que signifie la commande ip route 0.0.0.0 0.0.0.0 198.51.100.1 200 sur un routeur qui possède déjà une route par défaut statique ordinaire ?",
      choix: ["Elle répartit le trafic entre les deux routes par défaut", "Elle limite la route à 200 paquets par seconde", "Elle remplace la route par défaut existante, car la dernière route saisie l'emporte toujours", "C'est une route flottante, installée seulement si la route principale disparaît"], bonne: 3,
      explication: "Le dernier nombre est la distance administrative : 200, supérieure à la distance 1 d'une route statique ordinaire. La route reste donc hors de la table tant que la route principale existe : c'est une route flottante de secours. Deux distances différentes excluent la répartition de charge, aucun débit n'est exprimé dans ip route, et l'ordre de saisie ne compte pas." },
    { module: "m08", q: "On applique en entrée sur la sous-interface du VLAN 20 une ACL étendue ne contenant que : deny tcp any host 10.10.10.30 eq 22. Aussitôt, tous les postes du VLAN 20 perdent l'accès au réseau. Pourquoi ?",
      choix: ["Le refus implicite de fin de liste bloque tout ce qui n'est pas autorisé", "L'ACL est appliquée dans le mauvais sens : il fallait l'appliquer en sortie (out) sur la même sous-interface", "Une ACL étendue ne peut pas filtrer un port TCP", "Le mot-clé host ne s'utilise que dans les ACL standard"], bonne: 0,
      explication: "Toute ACL se termine par un deny any invisible : une liste qui ne contient que des refus bloque tout. Il faut ajouter une entrée permit après le refus ciblé. Le sens out filtrerait un autre trafic et ne résoudrait pas le problème, les ACL étendues sont justement faites pour filtrer les ports, et host s'emploie dans les deux types d'ACL." },
    { module: "m08", q: "Entre RT-SIE-01 et un nouveau routeur, show ip ospf neighbor montre le voisin bloqué en état EXSTART. Quelle cause vérifiez-vous en premier ?",
      choix: ["Une différence de numéro de processus OSPF entre les deux routeurs", "Une route statique de distance 1 vers le même réseau", "Une MTU différente", "L'absence de route par défaut sur le nouveau routeur"], bonne: 2,
      explication: "Un voisinage bloqué en ExStart ou Exchange signale presque toujours une MTU différente des deux côtés. Le numéro de processus OSPF est local et n'a pas à être identique, une route statique influence le choix des routes mais pas l'adjacence, et la route par défaut n'intervient pas dans la formation du voisinage." },
    { module: "m09", q: "Au siège, un VLAN 50 vient d'être créé avec sa sous-interface sur RT-SIE-01 et son étendue DHCP sur SRV-DC01. Les postes branchés dans ce VLAN obtiennent une adresse 169.254.x.x, ceux du VLAN 20 fonctionnent. Que manque-t-il le plus probablement ?",
      choix: ["Le relais DHCP sur la sous-interface du VLAN 50", "L'autorisation du serveur DHCP dans Active Directory", "L'option 6 (serveurs DNS) dans l'étendue du VLAN 50", "Une réservation DHCP pour chacun des postes du VLAN 50"], bonne: 0,
      explication: "Le client DHCP émet en diffusion, que le routeur ne transmet pas : chaque passerelle de VLAN client doit porter un relais (ip helper-address 10.10.10.10 et 10.10.10.11) vers les serveurs DHCP. Les réservations ne concernent que des clients précis, un serveur non autorisé ne servirait pas non plus le VLAN 20 qui fonctionne, et l'absence d'option DNS n'empêcherait pas l'attribution d'une adresse." },
    { module: "m09", q: "Un poste du siège obtient un bail de 8 jours. Quand tente-t-il de le renouveler pour la première fois, et comment ?",
      choix: ["Au bout de 7 jours, en diffusion vers tout serveur DHCP du réseau", "Au bout de 4 jours, en unicast", "À l'expiration du bail, en recommençant un échange DORA complet", "À chaque démarrage du poste, quelle que soit l'ancienneté du bail"], bonne: 1,
      explication: "Le premier renouvellement a lieu à T1, soit 50 % du bail : 4 jours, en unicast vers le serveur qui a accordé le bail. À T2, 87,5 % du bail, soit 7 jours, le client tente en diffusion auprès de n'importe quel serveur ; à l'expiration seulement, il repart de zéro." },
    { module: "m09", q: "Après une modification de zone sur un serveur BIND primaire et un rndc reload, pourquoi le secondaire peut-il continuer à servir l'ancienne version de la zone pendant des heures ?",
      choix: ["Le numéro de série du SOA n'a pas été augmenté", "Le TTL négatif inscrit dans le SOA est trop long et bloque les transferts", "Le secondaire n'accepte que les transferts de zone en UDP", "Les clients du réseau n'ont pas vidé leur cache DNS"], bonne: 0,
      explication: "Le secondaire ne transfère la zone que si le numéro de série du SOA a augmenté : sans incrément, il conserve l'ancienne version. Le TTL négatif concerne la mise en cache des réponses négatives, les transferts de zone se font en TCP 53, et le cache des clients n'explique pas la réponse du secondaire interrogé directement." },
    { module: "m09", q: "Un poste du domaine a une horloge qui avance de 7 minutes sur celle des contrôleurs de domaine. Quelle conséquence est la plus directe ?",
      choix: ["Le poste perd son bail DHCP", "Les partages SMB passent en version 1", "Les authentifications Kerberos échouent", "Le serveur DNS refuse de résoudre ses requêtes, car les réponses sont horodatées"], bonne: 2,
      explication: "Kerberos tolère par défaut un écart d'horloge de 5 minutes au plus : au-delà, les tickets sont refusés et l'authentification échoue. Le bail DHCP n'est pas invalidé par l'heure du client, la version de SMB ne dépend pas de l'horloge, et une requête DNS ordinaire ne contrôle pas l'heure du client." },
    { module: "m10", q: "Selon la méthode AGDLP, à quel objet accordez-vous l'autorisation NTFS Modification sur le dossier Compta ?",
      choix: ["Au groupe global GG_Comptabilite, qui regroupe les comptes du service", "Directement aux comptes j.martin et à ses collègues", "À l'unité d'organisation Comptabilité", "Au groupe domaine local DL_Partage-Compta_RW"], bonne: 3,
      explication: "AGDLP : les comptes vont dans des groupes globaux (par service), ces groupes globaux deviennent membres de groupes domaine local, et seuls les groupes domaine local reçoivent les permissions. On n'accorde jamais de droits directement aux comptes, et une UO ne peut pas recevoir de permission NTFS : elle sert à déléguer et à lier des GPO." },
    { module: "m10", q: "Une GPO liée au domaine fixe un fond d'écran A et porte l'option Appliqué ; une GPO liée à l'UO des utilisateurs fixe un fond d'écran B. Quel fond d'écran reçoit un utilisateur de cette UO ?",
      choix: ["Le fond d'écran A, la GPO marquée Appliqué l'emportant", "Le fond d'écran B, car la GPO la plus proche de l'objet l'emporte dans tous les cas", "Aucun des deux : un conflit annule les deux réglages", "Celui de la GPO modifiée le plus récemment"], bonne: 0,
      explication: "Sans option particulière, l'ordre LSDOU fait gagner la GPO de l'UO, appliquée en dernier. Mais l'option Appliqué fait passer une GPO à travers les blocages d'héritage et la fait gagner sur les GPO des niveaux inférieurs : le fond A s'impose. Un conflit n'annule rien, et la date de modification d'une GPO n'intervient pas dans la priorité." },
    { module: "m10", q: "l.petit vient d'être ajouté au groupe donnant accès au dossier Commercial ; il reste en accès refusé alors que vous avez vérifié l'appartenance dans l'annuaire. Que lui demandez-vous ?",
      choix: ["De changer son mot de passe", "De fermer puis rouvrir sa session", "D'attendre la fin de la réplication de SYSVOL vers tous les contrôleurs de domaine", "De lancer gpupdate /force, qui recharge les groupes de l'utilisateur"], bonne: 1,
      explication: "Les groupes d'un utilisateur sont inscrits dans son jeton (et ses tickets Kerberos) à l'ouverture de session : un ajout n'est effectif qu'après une nouvelle session ou klist purge. Changer le mot de passe ne régénère pas le jeton de la session ouverte, SYSVOL ne contient pas les appartenances aux groupes, et gpupdate applique les stratégies sans modifier le jeton." },
    { module: "m10", q: "Un poste restauré d'un ancien instantané affiche à l'ouverture de session une erreur de relation d'approbation avec le domaine. Quelle réparation privilégiez-vous ?",
      choix: ["Supprimer le compte d'ordinateur dans l'annuaire, puis le recréer sous le même nom", "Sortir le poste du domaine et le joindre de nouveau", "Réinitialiser le mot de passe de l'utilisateur dans l'annuaire", "Test-ComputerSecureChannel -Repair"], bonne: 3,
      explication: "L'instantané contient un ancien mot de passe de compte d'ordinateur : le canal sécurisé est rompu. Test-ComputerSecureChannel -Repair (Windows PowerShell 5.1, avec un compte autorisé) resynchronise ce mot de passe sans perdre l'appartenance aux groupes ni l'emplacement dans l'UO, contrairement à la suppression du compte (nouveau SID) ou à une sortie suivie d'une nouvelle jonction, plus lourdes. Le mot de passe de l'utilisateur n'a aucun rapport avec le canal sécurisé du poste." },
    { module: "m11", q: "Parmi ces hyperviseurs, lequel est de type 2 ?",
      choix: ["VMware ESXi", "Oracle VirtualBox", "Proxmox VE", "Hyper-V"], bonne: 1,
      explication: "VirtualBox s'installe comme une application sur un système d'exploitation hôte : c'est un hyperviseur de type 2, réservé au poste de travail et au laboratoire. ESXi, Proxmox VE (KVM) et Hyper-V s'exécutent directement sur le matériel : ce sont des hyperviseurs de type 1, utilisés en production." },
    { module: "m11", q: "SRV-DC02 se comporte mal depuis une mise à jour ; un collègue propose de restaurer son instantané Hyper-V d'il y a trois semaines. Que lui répondez-vous ?",
      choix: ["C'est la meilleure solution, puisqu'un instantané constitue une sauvegarde complète et cohérente du DC", "Non : on ne restaure pas un DC par instantané, risque de restauration USN", "C'est sans risque, à condition de redémarrer SRV-DC01 juste après la restauration", "C'est possible uniquement si l'instantané est de type standard"], bonne: 1,
      explication: "Revenir à un ancien état d'un DC fait réapparaître d'anciens numéros de mise à jour (USN) : c'est la restauration USN, qui perturbe la réplication. VM-GenerationID protège la base sans récupérer les modifications perdues. Un instantané n'est pas une sauvegarde, redémarrer l'autre DC n'y change rien, et le type d'instantané ne lève pas le risque." },
    { module: "m11", q: "Sur un hôte Hyper-V, des VM de test doivent communiquer entre elles et avec l'hôte, sans jamais atteindre le réseau de l'entreprise. Quel commutateur virtuel créez-vous ?",
      choix: ["Un commutateur externe, relié à la carte physique de l'hôte", "Un commutateur privé", "Un commutateur interne", "Un commutateur en mode trunk"], bonne: 2,
      explication: "Le commutateur interne relie les VM entre elles et à l'hôte, sans accès au réseau physique. L'externe s'appuie sur une carte physique et ouvre le réseau réel ; le privé isole les VM entre elles, sans même l'hôte ; trunk n'est pas un type de commutateur virtuel Hyper-V mais un mode de port de commutateur." },
    { module: "m11", q: "Que provoque la commande docker compose down -v sur une application dont les données sont dans des volumes nommés ?",
      choix: ["Elle arrête les conteneurs en mode verbeux, sans toucher aux données", "Elle supprime aussi les volumes, donc les données", "Elle supprime les images de l'application, ce qui efface du même coup toutes les données", "Elle met seulement les conteneurs en pause"], bonne: 1,
      explication: "docker compose down arrête et supprime les conteneurs et les réseaux de l'application ; avec -v, il supprime aussi les volumes, donc les données. Ce n'est pas une option de verbosité, down ne supprime pas les images sans option dédiée, et une mise en pause s'obtient par une autre commande." },
    { module: "m12", q: "Un serveur stocke 800 Go ; une complète est faite le dimanche, puis 30 Go changent chaque jour, du lundi au samedi. Quel volume total occupe la semaine en sauvegardes différentielles ?",
      choix: ["980 Go", "630 Go", "1 600 Go", "1 430 Go"], bonne: 3,
      explication: "Une différentielle copie tout ce qui a changé depuis la dernière complète : 30, 60, 90, 120, 150 puis 180 Go, soit 630 Go, plus les 800 Go de la complète : 1 430 Go. 980 Go (800 + 6 x 30) est le total en incrémentielle, 630 Go oublie la complète, et 1 600 Go correspondrait à deux complètes." },
    { module: "m12", q: "La directrice de l'exploitation déclare : « Si le logiciel de tournées tombe, nous pouvons tenir deux heures sans lui, et nous pouvons ressaisir au plus une heure de travail. » Comment traduisez-vous ces exigences ?",
      choix: ["RPO de 2 heures et RTO de 1 heure", "RTO et RPO de 3 heures", "RTO de 2 heures, RPO de 1 heure", "RPO de 2 heures, sans RTO puisque la durée d'interruption n'est pas fixée par la directrice"], bonne: 2,
      explication: "Le RTO (durée maximale d'interruption admissible) est ici de 2 heures, et le RPO (perte de données maximale admissible) d'une heure de saisie, ce qui impose au moins une sauvegarde ou une réplication par heure. Inverser les deux notions conduirait à une stratégie fausse, additionner les deux n'a aucun sens, et la durée d'interruption est bien fixée par la phrase « tenir deux heures »." },
    { module: "m12", q: "Que signifient les deux derniers chiffres de la règle 3-2-1-1-0 ?",
      choix: ["Une sauvegarde par jour, et aucune donnée personnelle sauvegardée", "Une restauration complète par an, et aucune copie confiée à un prestataire de cloud", "Un seul administrateur des sauvegardes, et aucun accès depuis le réseau", "Une copie hors ligne ou immuable, et zéro erreur"], bonne: 3,
      explication: "La règle 3-2-1 (trois copies, deux supports, une copie hors site) est complétée par une copie hors ligne ou immuable, que le rançongiciel ne peut pas atteindre, et par zéro erreur constatée lors des vérifications et des tests de restauration. Les autres propositions inventent des contraintes absentes de la règle." },
    { module: "m12", q: "Quelle limite présente la Sauvegarde Windows Server lorsqu'elle écrit vers un dossier partagé distant ?",
      choix: ["Elle ne conserve qu'une version", "Elle refuse de sauvegarder vers un dossier partagé, seule une cible locale est acceptée", "Elle impose une restauration à nu pour récupérer le moindre fichier", "Elle chiffre la sauvegarde avec une clé impossible à exporter"], bonne: 0,
      explication: "Vers un dossier partagé distant, la Sauvegarde Windows Server ne garde qu'une version : chaque sauvegarde écrase la précédente, même si elle échoue. Un fichier supprimé avant la dernière sauvegarde n'est donc plus récupérable. WSB accepte bien un dossier partagé comme cible, une restauration de fichier n'exige pas de restauration à nu, et aucune clé non exportable n'est en jeu." },
    { module: "m13", q: "Sur PC-SIE-012, les fichiers prennent une extension inconnue et une note de rançon s'affiche. Quelle est la première action ?",
      choix: ["Isoler le poste du réseau sans l'éteindre", "Lancer une analyse antivirus complète et attendre le résultat", "Restaurer tout de suite les fichiers depuis la sauvegarde de la nuit", "Éteindre immédiatement le poste pour arrêter le chiffrement des fichiers"], bonne: 0,
      explication: "On isole sans éteindre : le chiffrement ne se propage plus, et la mémoire vive conserve des preuves (processus, connexions) qu'un arrêt détruirait. On alerte ensuite et l'on tient une main courante horodatée. Une analyse antivirus laisse l'attaque se poursuivre pendant ce temps, et restaurer avant de connaître la date de compromission risque de réintroduire la menace ou d'écraser des preuves." },
    { module: "m13", q: "Quelle méthode d'authentification multifacteur résiste à l'hameçonnage par relais (faux site qui retransmet en temps réel) ?",
      choix: ["Un code reçu par SMS sur le téléphone professionnel", "Une clé FIDO2 ou une clé d'accès", "Un code TOTP généré par une application", "Une notification à approuver sur le téléphone"], bonne: 1,
      explication: "Avec FIDO2 et les clés d'accès, la signature est liée au domaine du site : un faux domaine n'obtient rien d'utilisable. Un code SMS, un code TOTP ou une approbation de notification peuvent être saisis ou validés par la victime sur le faux site, puis relayés immédiatement par l'attaquant." },
    { module: "m13", q: "Quelle règle de filtrage respecte le principe d'une DMZ ?",
      choix: ["Le réseau interne ne peut en aucun cas atteindre la DMZ, même pour l'administration", "La DMZ peut joindre librement le réseau interne, puisqu'elle appartient à l'entreprise", "La DMZ n'initie aucune connexion vers l'interne", "La DMZ et le réseau interne partagent le même VLAN"], bonne: 2,
      explication: "La DMZ héberge les services exposés à Internet, donc les plus susceptibles d'être compromis : elle ne doit jamais pouvoir initier de connexion vers le réseau interne. L'interne peut, lui, administrer la DMZ selon la matrice des flux ; ouvrir la DMZ vers l'interne ou la fusionner dans le même VLAN annule l'intérêt du cloisonnement." },
    { module: "m13", q: "Quel est l'apport de Windows LAPS sur le parc ?",
      choix: ["Il supprime les comptes administrateurs locaux de tous les postes du domaine", "Il impose la MFA à l'ouverture de session locale", "Il chiffre le disque système avec une clé stockée dans l'annuaire", "Un mot de passe d'administrateur local unique et renouvelé par machine"], bonne: 3,
      explication: "LAPS gère le mot de passe du compte administrateur local : unique par machine, renouvelé automatiquement et sauvegardé dans l'annuaire, ce qui empêche une attaque de rebondir de poste en poste avec un même mot de passe. Il ne supprime pas le compte, n'ajoute pas de MFA, et le chiffrement du disque relève de BitLocker." },
    { module: "m14", q: "Un contrat garantit 99,5 % de disponibilité mensuelle. Quelle indisponibilité est tolérée sur un mois de 30 jours ?",
      choix: ["3 heures 36 minutes", "43,2 minutes", "7 heures 12 minutes", "36 minutes"], bonne: 0,
      explication: "Un mois de 30 jours compte 30 x 24 x 60 = 43 200 minutes ; 0,5 % d'indisponibilité donne 216 minutes, soit 3 heures 36 minutes. 43,2 minutes correspond à 99,9 %, 7 heures 12 minutes à 99 %, et 36 minutes ne correspond à aucun calcul cohérent." },
    { module: "m14", q: "Pour mesurer en SNMP le débit d'un lien à 10 Gbit/s, quels compteurs d'interface faut-il interroger ?",
      choix: ["ifInOctets et ifOutOctets, les compteurs 32 bits d'origine", "ifHCInOctets et ifHCOutOctets", "Le nombre de traps reçus sur UDP 162", "Le compteur sysUpTime de l'équipement"], bonne: 1,
      explication: "Sur les liens rapides, les compteurs 32 bits ifInOctets et ifOutOctets reviennent à zéro trop vite entre deux interrogations et faussent la mesure ; les compteurs 64 bits ifHCInOctets et ifHCOutOctets évitent ce problème. Les traps signalent des événements, pas un volume de trafic, et sysUpTime mesure la durée de fonctionnement de l'agent." },
    { module: "m14", q: "Depuis SRV-SUP01, zabbix_get -s 10.10.10.30 -k agent.ping échoue, alors que l'agent Zabbix tourne sur SRV-LNX01. Dans zabbix_agent2.conf, vous lisez Server=127.0.0.1. Que corrigez-vous ?",
      choix: ["ServerActive=127.0.0.1, puisque l'agent doit envoyer lui-même ses données au serveur", "Le paramètre Hostname, qui doit valoir 10.10.10.30", "Le port d'écoute de l'agent, qui doit passer à 10051", "Server=10.10.10.40, puis redémarrer l'agent"], bonne: 3,
      explication: "En mode passif, le serveur interroge l'agent sur TCP 10050, et l'agent n'accepte que les adresses listées dans Server : laissé à 127.0.0.1, il refuse SRV-SUP01 (10.10.10.40). ServerActive concerne le mode actif vers le port 10051 du serveur, Hostname doit reprendre le nom de l'hôte déclaré dans l'interface et non son adresse, et 10051 est le port d'écoute du serveur, pas de l'agent." },
    { module: "m14", q: "Un serveur Linux émet un message syslog en facilité local0 (code 16) avec la gravité err (3). Quelle valeur PRI porte ce message ?",
      choix: ["19", "48", "3", "131"], bonne: 3,
      explication: "PRI = facilité x 8 + gravité = 16 x 8 + 3 = 128 + 3 = 131. 19 additionne les deux codes sans multiplier, 48 multiplie la facilité par la gravité, et 3 n'est que la gravité." },
    { module: "m15", q: "Un utilisateur du siège appelle : « Je n'ai plus Internet. » Quelle est votre première question ?",
      choix: ["« Avez-vous redémarré votre box Internet depuis ce matin ? »", "« Pouvez-vous me donner votre mot de passe pour que je vérifie votre compte ? »", "« Vos collègues ont-ils le même problème ? »", "« Quel navigateur utilisez-vous ? »"], bonne: 2,
      explication: "Délimiter le périmètre oriente tout de suite : si les collègues sont touchés, l'élément en cause est partagé (accès Internet, pare-feu, DNS) ; sinon, il est propre au poste ou au compte. La box ne concerne pas un siège d'entreprise, le support ne demande jamais de mot de passe, et le navigateur n'est qu'une piste secondaire." },
    { module: "m15", q: "Le directeur demande en urgence l'installation d'une imprimante personnelle, au moment où tout le service Comptabilité ne peut plus ouvrir l'application de paie la veille de la clôture. Comment fixez-vous les priorités ?",
      choix: ["La Comptabilité d'abord, la priorité se déduisant de l'impact et de l'urgence", "Le directeur d'abord, car sa demande engage la direction et son rang lui donne priorité", "Dans l'ordre d'arrivée des appels", "Les deux en même temps, en partageant le temps à parts égales"], bonne: 0,
      explication: "La priorité combine l'impact (un service entier bloqué) et l'urgence (clôture imminente) : l'incident de la Comptabilité passe en premier. Le grade de l'appelant n'entre pas dans le calcul, l'ordre d'arrivée ignore la gravité, et partager le temps à parts égales retarde le rétablissement le plus important. La demande du directeur, une demande de service, est planifiée et il en est informé." },
    { module: "m15", q: "Sur un poste, le ping de la passerelle et celui d'une adresse IP publique connue réussissent, mais ping www.example.com répond que l'hôte est introuvable. Où se situe la panne ?",
      choix: ["Au niveau du câble ou de la carte réseau du poste", "Au niveau de la passerelle par défaut", "Au niveau de la résolution de noms", "Au niveau du routage vers Internet, au-delà du pare-feu de l'entreprise"], bonne: 2,
      explication: "Le ping par étapes localise la panne à la première étape en échec : la passerelle et Internet par adresse IP répondent, donc le câble, la carte, la passerelle et le routage fonctionnent ; seul l'accès par nom échoue, ce qui désigne la résolution DNS (serveurs configurés, cache, fichier hosts)." },
    { module: "m15", q: "Le même incident d'impression se reproduit chaque lundi matin depuis un mois ; à chaque fois, le redémarrage du spouleur le contourne. Que faut-il ouvrir en plus des tickets d'incident ?",
      choix: ["Un problème, pour rechercher et supprimer la cause", "Une demande de service pour chaque utilisateur concerné par les impressions bloquées", "Un changement urgent pour remplacer toutes les imprimantes", "Rien : un contournement efficace suffit"], bonne: 0,
      explication: "La gestion des incidents rétablit le service, ici par un contournement ; la gestion des problèmes recherche la cause d'incidents répétés pour la supprimer, et documente l'erreur connue en attendant. Une demande de service porte sur une prestation prévue, un changement urgent sans diagnostic est prématuré, et se contenter du contournement laisse l'incident revenir chaque semaine." }
  ],
  casPratiques: [
    {
      titre: "Ouvrir l'agence de Chambéry",
      enonce: `<p><strong>Modules mobilisés :</strong> m06 (adressage), m07 (VLAN et trunk), m08 (routage inter-VLAN et statique), m09 (DHCP et relais, DNS), m10 (sites Active Directory et jonction), m15 (dépannage). Durée conseillée : 1 heure.</p>
<h4>Contexte</h4>
<p>Transports Durand ouvre une seconde agence à Chambéry : huit personnes (postes <code>PC-CHA-001</code> à <code>PC-CHA-008</code>, Windows 11, membres du domaine) et huit téléphones IP. Comme Grenoble, l'agence n'a pas d'accès Internet propre : tout son trafic passe par le siège. Vous préparez et mettez en service le réseau de l'agence.</p>
<div class="callout info"><strong>Hypothèses propres à ce cas</strong><p>Le référentiel du parcours ne connaît pas encore Chambéry ; ces valeurs suivent les conventions du plan d'adressage étudiées en m06-c04 (un /16 par site, un /24 par VLAN avec le numéro de VLAN en troisième octet, passerelle en .254, liaisons /30 dans <code>10.255.0.0/16</code>) et la convention de VLAN de m07-c03.</p></div>
<ul>
  <li>Bloc du site : <code>10.40.0.0/16</code>. VLAN 20 UTILISATEURS, 30 VOIP, 99 ADMIN, 998 PARKING (ports inutilisés), 999 NATIF (VLAN natif des trunks, sans trafic).</li>
  <li>Routeur <code>RT-CHA-01</code> en routeur sur un bâton : <code>GigabitEthernet0/0</code> vers le commutateur, <code>GigabitEthernet0/1</code> vers la liaison opérateur.</li>
  <li>Commutateur <code>SW-CHA-01</code> (24 ports <code>FastEthernet0/1</code> à <code>0/24</code>, plus <code>GigabitEthernet0/1</code> relié au routeur). Les postes et leur téléphone occupent <code>Fa0/1</code> à <code>Fa0/8</code> ; le téléphone est chaîné devant le poste.</li>
  <li>Liaison inter-sites : le premier /30 libre de <code>10.255.0.0/16</code>, sachant que <code>10.255.0.0/30</code> (liaison principale avec Grenoble), <code>.4/30</code> (transit entre RT-SIE-01 et FW-SIE-01), <code>.8/30</code> (liaison de secours avec Grenoble, m08-c02) et <code>.12/30</code> (réservé) sont déjà employés. Côté siège, elle arrive sur un port d'extension de <code>RT-SIE-01</code>, noté ici <code>GigabitEthernet0/0/0</code> (le nom exact dépend du modèle).</li>
  <li>Au siège, <code>FW-SIE-01</code> possède la route <code>ip route 10.0.0.0 255.0.0.0 10.255.0.5</code> et sa traduction PAT couvre déjà les sources <code>10.0.0.0/8</code>.</li>
  <li>Le DHCP est assuré par <code>SRV-DC01</code> et <code>SRV-DC02</code> en basculement (relation <code>SIE-DC01-DC02</code>) ; les options 6 (serveurs DNS <code>10.10.10.10</code> et <code>10.10.10.11</code>) et 15 (<code>ad.durand-transports.example</code>) sont définies au niveau serveur.</li>
</ul>
<h4>Questions</h4>
<ol>
  <li><strong>Plan d'adressage (3 points).</strong> Pour les VLAN 20, 30 et 99 : adresse du réseau, masque, passerelle, adresses statiques et plage DHCP éventuelle. Pour la liaison inter-sites : adresse du réseau, adresses de <code>RT-SIE-01</code> et de <code>RT-CHA-01</code>, diffusion. Justifiez le choix du /30.</li>
  <li><strong>Configuration de SW-CHA-01 (3 points).</strong> Donnez les commandes : VLAN nommés, ports des postes avec téléphone, ports inutilisés, trunk vers le routeur, interface d'administration (le commutateur prend <code>.1</code> dans le VLAN 99), sauvegarde de la configuration.</li>
  <li><strong>Routage (4 points).</strong> Donnez la configuration de <code>RT-CHA-01</code> (interfaces, sous-interfaces, relais DHCP, route) et les ajouts nécessaires sur <code>RT-SIE-01</code>. Expliquez pourquoi <code>FW-SIE-01</code> n'a besoin d'aucune nouvelle route, et comment vous testez le chemin aller et retour depuis le routeur de l'agence.</li>
  <li><strong>Services du domaine (3 points).</strong> Donnez les commandes PowerShell qui créent sur <code>SRV-DC01</code> les étendues DHCP des VLAN 20 et 30 (bail de 8 jours) et les protègent par le basculement existant, puis celles qui déclarent l'agence dans Active Directory (site <code>CHAMBERY-AGENCE</code>, sous-réseau, lien de sites).</li>
  <li><strong>Premier incident (4 points).</strong> Le jour de la mise en service, les téléphones obtiennent une adresse, mais pas les postes. Vous relevez (exemple représentatif) :
<pre class="terminal">C:&#92;&gt; ipconfig
Carte Ethernet Ethernet :
   Suffixe DNS propre à la connexion. . . :
   Adresse IPv4 de configuration automatique : 169.254.23.51(préféré)
   Masque de sous-réseau. . . . . . . . . : 255.255.0.0
   Passerelle par défaut. . . . . . . . . :

SW-CHA-01#show interfaces trunk
Port        Mode             Encapsulation  Status        Native vlan
Gi0/1       on               802.1q         trunking      999

Port        Vlans allowed on trunk
Gi0/1       30,99

Port        Vlans allowed and active in management domain
Gi0/1       30,99

Port        Vlans in spanning tree forwarding state and not pruned
Gi0/1       30,99</pre>
  Interprétez ces sorties, corrigez et indiquez comment vous vérifiez le résultat.</li>
  <li><strong>Second incident (3 points).</strong> Les postes reçoivent désormais une adresse en <code>10.40.20.1xx</code> et naviguent sur Internet, mais la jonction de <code>PC-CHA-004</code> au domaine échoue avec un message indiquant qu'aucun contrôleur de domaine n'a pu être contacté. Vous relevez (exemple représentatif) :
<pre class="terminal">C:&#92;&gt; ipconfig /all
   Serveurs DNS. . . . . . . . . . . . . : 192.0.2.53

PS C:&#92;&gt; Get-DhcpServerv4OptionValue -ScopeId 10.40.20.0
OptionId   Name            Type       Value
--------   ----            ----       -----
6          DNS Servers     IPv4Add... {192.0.2.53}
3          Router          IPv4Add... {10.40.20.254}
51         Lease           DWord      {691200}</pre>
  Expliquez la cause, corrigez et vérifiez que les postes trouvent désormais un contrôleur de domaine.</li>
</ol>`,
      corrige: `<h4>1. Plan d'adressage (3 points)</h4>
<table>
  <thead><tr><th>Réseau</th><th>Adresse et masque</th><th>Passerelle</th><th>Statiques</th><th>Plage DHCP</th></tr></thead>
  <tbody>
    <tr><td>VLAN 20 UTILISATEURS</td><td><code>10.40.20.0/24</code> (255.255.255.0), hôtes .1 à .254, diffusion .255</td><td><code>10.40.20.254</code></td><td>.1 à .99 (imprimantes, réservations)</td><td><code>10.40.20.100</code> à <code>.200</code> (101 adresses pour 8 postes : large marge)</td></tr>
    <tr><td>VLAN 30 VOIP</td><td><code>10.40.30.0/24</code> (255.255.255.0)</td><td><code>10.40.30.254</code></td><td>.1 à .99</td><td><code>10.40.30.100</code> à <code>.200</code></td></tr>
    <tr><td>VLAN 99 ADMIN</td><td><code>10.40.99.0/24</code> (255.255.255.0)</td><td><code>10.40.99.254</code></td><td><code>SW-CHA-01</code> en <code>10.40.99.1</code></td><td>aucune : tout est statique</td></tr>
    <tr><td>Liaison inter-sites</td><td><code>10.255.0.16/30</code> (255.255.255.252)</td><td>sans objet</td><td><code>RT-SIE-01</code> <code>10.255.0.17</code>, <code>RT-CHA-01</code> <code>10.255.0.18</code></td><td>diffusion <code>10.255.0.19</code></td></tr>
  </tbody>
</table>
<p>Les /30 occupés couvrent <code>10.255.0.0</code> à <code>10.255.0.15</code> ; le suivant commence à <code>10.255.0.16</code>, multiple de 4, donc aligné. Un /30 offre 2^2 - 2 = 2 adresses d'hôtes, exactement les deux extrémités d'une liaison point à point : aucune adresse n'est gaspillée et la liaison se repère d'un coup d'œil dans une table de routage (m06-c04). Le /31 serait possible (m06-c02), mais le plan de l'entreprise a retenu le /30 pour toutes ses liaisons : on respecte la convention.</p>
<h4>2. Configuration de SW-CHA-01 (3 points)</h4>
<pre><code class="lang-cisco">configure terminal
vlan 20
 name UTILISATEURS
vlan 30
 name VOIP
vlan 99
 name ADMIN
vlan 998
 name PARKING
vlan 999
 name NATIF
interface range FastEthernet0/1 - 8
 description Poste et telephone agence
 switchport mode access
 switchport access vlan 20
 switchport voice vlan 30
 spanning-tree portfast
 spanning-tree bpduguard enable
interface range FastEthernet0/9 - 24
 description Port inutilise
 switchport mode access
 switchport access vlan 998
 shutdown
interface GigabitEthernet0/1
 description Trunk vers RT-CHA-01 Gi0/0
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 20,30,99
 switchport nonegotiate
interface Vlan99
 ip address 10.40.99.1 255.255.255.0
 no shutdown
exit
ip default-gateway 10.40.99.254
end
copy running-config startup-config</code></pre>
<p>Points attendus : VLAN créés et nommés avant usage ; ports d'accès statiques avec VLAN voix (le téléphone étiquette en VLAN 30, le poste reste non étiqueté en VLAN 20) ; PortFast et BPDU Guard sur les ports d'accès ; ports libres désactivés dans le VLAN parking ; trunk statique, VLAN natif dédié, liste explicite des VLAN autorisés, DTP coupé (m07-c03) ; SVI d'administration et passerelle par défaut ; configuration enregistrée. On ajoute en pratique les comptes nominatifs et SSH vus en m07-c02.</p>
<h4>3. Routage (4 points)</h4>
<pre><code class="lang-cisco">! RT-CHA-01
interface GigabitEthernet0/1
 description Liaison vers RT-SIE-01
 ip address 10.255.0.18 255.255.255.252
 no shutdown
interface GigabitEthernet0/0
 description Trunk vers SW-CHA-01
 no ip address
 no shutdown
interface GigabitEthernet0/0.20
 encapsulation dot1Q 20
 ip address 10.40.20.254 255.255.255.0
 ip helper-address 10.10.10.10
 ip helper-address 10.10.10.11
interface GigabitEthernet0/0.30
 encapsulation dot1Q 30
 ip address 10.40.30.254 255.255.255.0
 ip helper-address 10.10.10.10
 ip helper-address 10.10.10.11
interface GigabitEthernet0/0.99
 encapsulation dot1Q 99
 ip address 10.40.99.254 255.255.255.0
exit
ip route 0.0.0.0 0.0.0.0 10.255.0.17

! RT-SIE-01
interface GigabitEthernet0/0/0
 description Liaison vers RT-CHA-01
 ip address 10.255.0.17 255.255.255.252
 no shutdown
exit
ip route 10.40.0.0 255.255.0.0 10.255.0.18</code></pre>
<ul>
  <li>Sous-interfaces : <code>encapsulation dot1Q</code> saisi avant l'adresse ; l'interface physique est sans adresse mais activée ; le VLAN natif 999 n'a pas de sous-interface puisqu'il ne transporte rien (m08-c03).</li>
  <li>Relais : une ligne <code>ip helper-address</code> par serveur du basculement, sur chaque passerelle de VLAN client (20 et 30) ; inutile sur le VLAN 99, tout statique (m09-c05).</li>
  <li>L'agence est un réseau terminal : une route par défaut vers le siège suffit (m08-c02). Au siège, une seule route de résumé <code>10.40.0.0/16</code> couvre tous les VLAN présents et futurs de l'agence.</li>
  <li><code>FW-SIE-01</code> renvoie déjà tout <code>10.0.0.0/8</code> vers <code>RT-SIE-01</code> (<code>10.255.0.5</code>), qui connaît désormais Chambéry : le retour du trafic Internet est assuré, et le PAT couvre déjà ces sources. On vérifie tout de même que la politique de filtrage du pare-feu n'énumère pas les sites un par un.</li>
  <li>Test : <code>ping 10.10.10.10 source 10.40.20.254</code> (ping étendu) depuis <code>RT-CHA-01</code>. Un ping simple partirait de <code>10.255.0.18</code> et ne prouverait pas que le siège sait répondre au réseau des postes ; avec la source du VLAN 20, on teste l'aller et le retour réels (m08-c02). <code>show ip route</code> doit montrer <code>S* 0.0.0.0/0 [1/0] via 10.255.0.17</code> et les réseaux connectés des sous-interfaces.</li>
</ul>
<h4>4. Services du domaine (3 points)</h4>
<pre><code class="lang-powershell"># Sur SRV-DC01, session d'administration (compte adm.dupont)
Add-DhcpServerv4Scope -Name "CHA-UTILISATEURS" -StartRange 10.40.20.100 -EndRange 10.40.20.200 -SubnetMask 255.255.255.0 -LeaseDuration 8.00:00:00 -State Active
Set-DhcpServerv4OptionValue -ScopeId 10.40.20.0 -Router 10.40.20.254
Add-DhcpServerv4Scope -Name "CHA-VOIP" -StartRange 10.40.30.100 -EndRange 10.40.30.200 -SubnetMask 255.255.255.0 -LeaseDuration 8.00:00:00 -State Active
Set-DhcpServerv4OptionValue -ScopeId 10.40.30.0 -Router 10.40.30.254
Add-DhcpServerv4FailoverScope -Name "SIE-DC01-DC02" -ScopeId 10.40.20.0, 10.40.30.0

# Active Directory : site, sous-réseau, lien de sites
New-ADReplicationSite -Name 'CHAMBERY-AGENCE' -Description 'Agence de Chambéry'
New-ADReplicationSubnet -Name '10.40.0.0/16' -Site 'CHAMBERY-AGENCE' -Location 'Chambéry, agence'
Set-ADReplicationSiteLink -Identity 'DEFAULTIPSITELINK' -SitesIncluded @{ Add = 'CHAMBERY-AGENCE' }</code></pre>
<p>Les options 6 et 15 ne sont pas répétées : définies au niveau serveur, elles s'appliquent aux nouvelles étendues ; seule la passerelle (option 3) est propre à chaque étendue. Ajouter les étendues à la relation de basculement existante réplique leurs baux sur <code>SRV-DC02</code> ; la configuration des étendues se réplique ensuite à la demande (m09-c05). Le sous-réseau rattache les postes de Chambéry au site <code>CHAMBERY-AGENCE</code> ; sans contrôleur de domaine sur place, ils s'authentifient auprès des DC du site relié par le lien de sites (m10-c02, m10-c03). La jonction des postes se fait ensuite avec <code>Add-Computer -DomainName ad.durand-transports.example -OUPath</code> vers l'UO des ordinateurs de l'agence, sous Windows PowerShell 5.1. La documentation (plan d'adressage, fiche des équipements) est mise à jour.</p>
<h4>5. Premier incident (4 points)</h4>
<p><strong>Interprétation.</strong> L'adresse <code>169.254.23.51</code> est une adresse APIPA : le poste n'a reçu aucune réponse DHCP (m09-c04). Les téléphones, eux, en reçoivent : le serveur, le relais et la liaison fonctionnent. La sortie de <code>show interfaces trunk</code> donne la cause : le VLAN 20 ne figure pas dans la liste des VLAN autorisés du trunk. Les trames du VLAN 20 n'atteignent donc jamais la sous-interface <code>Gi0/0.20</code> : la diffusion DHCPDISCOVER des postes ne sort pas du commutateur. C'est le piège classique de <code>switchport trunk allowed vlan</code> saisi avec une liste incomplète, ou d'une liste ressaisie sans <code>add</code> (m07-c03, m15-c05).</p>
<p><strong>Correction.</strong></p>
<pre><code class="lang-cisco">SW-CHA-01(config)# interface GigabitEthernet0/1
SW-CHA-01(config-if)# switchport trunk allowed vlan add 20
SW-CHA-01(config-if)# end
SW-CHA-01# copy running-config startup-config</code></pre>
<p>Le mot-clé <code>add</code> ajoute le VLAN sans réécrire la liste : une commande sans <code>add</code> qui oublierait 30 ou 99 couperait cette fois les téléphones ou l'administration.</p>
<p><strong>Vérification.</strong> <code>show interfaces trunk</code> doit afficher <code>20,30,99</code> dans les trois blocs ; sur le poste, <code>ipconfig /renew</code> puis <code>ipconfig /all</code> : adresse dans <code>10.40.20.100</code> à <code>.200</code>, passerelle <code>10.40.20.254</code>, serveur DHCP indiqué ; sur <code>SRV-DC01</code>, <code>Get-DhcpServerv4Lease -ScopeId 10.40.20.0</code> montre le bail. On consigne la cause et la correction dans le ticket.</p>
<h4>6. Second incident (3 points)</h4>
<p><strong>Cause.</strong> Les postes utilisent un serveur DNS public (<code>192.0.2.53</code>) : il ne connaît pas la zone <code>ad.durand-transports.example</code> ni les enregistrements SRV qui permettent de localiser un contrôleur de domaine. Or un membre du domaine doit utiliser exclusivement les DC comme serveurs DNS (m09-c01, m10-c02). L'option 6 a été définie par erreur au niveau de l'étendue, et le niveau le plus précis l'emporte sur l'option du serveur (m09-c05). Internet fonctionne, ce qui a masqué le problème.</p>
<pre><code class="lang-powershell">Set-DhcpServerv4OptionValue -ScopeId 10.40.20.0 -DnsServer 10.10.10.10, 10.10.10.11
# Sur le poste
ipconfig /renew
ipconfig /flushdns
Resolve-DnsName -Type SRV _ldap._tcp.dc._msdcs.ad.durand-transports.example</code></pre>
<p>Supprimer l'option de l'étendue pour hériter de celle du serveur est encore plus propre : une seule valeur à maintenir. La vérification attendue : <code>ipconfig /all</code> affiche <code>10.10.10.10</code> et <code>10.10.10.11</code>, la requête SRV renvoie <code>SRV-DC01</code> et <code>SRV-DC02</code>, puis la jonction réussit. Même contrôle sur l'étendue VoIP.</p>
<h4>Barème indicatif (20 points)</h4>
<table>
  <thead><tr><th>Question</th><th>Points</th><th>Critères</th></tr></thead>
  <tbody>
    <tr><td>1. Plan d'adressage</td><td>3</td><td>Réseaux, masques et passerelles exacts (1) ; plages statiques et DHCP cohérentes (1) ; /30 juste et justifié (1)</td></tr>
    <tr><td>2. SW-CHA-01</td><td>3</td><td>VLAN et ports d'accès avec VLAN voix (1) ; trunk professionnel (1) ; ports libres, SVI, enregistrement (1)</td></tr>
    <tr><td>3. Routage</td><td>4</td><td>Sous-interfaces exactes (1) ; relais vers les deux serveurs (1) ; routes de l'agence et du siège (1) ; justification du pare-feu et ping étendu (1)</td></tr>
    <tr><td>4. Services du domaine</td><td>3</td><td>Étendues et passerelles (1) ; basculement (1) ; site, sous-réseau et lien (1)</td></tr>
    <tr><td>5. Premier incident</td><td>4</td><td>Lecture d'APIPA (1) ; cause sur le trunk (1) ; correction avec add (1) ; vérification (1)</td></tr>
    <tr><td>6. Second incident</td><td>3</td><td>Cause DNS et priorité de l'option d'étendue (1) ; correction (1) ; vérification par la requête SRV (1)</td></tr>
  </tbody>
</table>`
    },
    {
      titre: "Lundi matin, plus personne n'accède au serveur de fichiers",
      enonce: `<p><strong>Modules mobilisés :</strong> m15 (méthode, ticket), m05 (ports), m09 (DNS), m10 (Active Directory, DFS, clichés instantanés), m11 (clonage de VM), m12 (sauvegarde, RPO), m14 (supervision). Durée conseillée : 1 heure.</p>
<h4>Contexte</h4>
<p>Lundi 7 décembre 2026, 8 h 05. En un quart d'heure, le centre de services reçoit 23 appels, du siège comme de l'agence de Grenoble : le lecteur réseau des partages est déconnecté, et l'ouverture de <code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Compta</code> donne « Le chemin réseau est introuvable ». Les ouvertures de session, la messagerie, Internet et l'application de suivi des tournées (sur <code>SRV-LNX01</code>) fonctionnent. Les dossiers de l'espace de noms DFS ont pour cible le serveur <code>SRV-FIC01</code> (<code>10.10.10.20</code>, machine virtuelle hébergée sur <code>SRV-HV01</code>).</p>
<h4>Éléments recueillis</h4>
<p><strong>a) Tests depuis PC-SIE-012</strong> (poste partagé du siège, adresse <code>10.10.20.117</code> obtenue par bail DHCP ; exemple représentatif) :</p>
<pre class="terminal">PS C:&#92;&gt; Resolve-DnsName SRV-FIC01.ad.durand-transports.example

Name                                    Type   TTL   Section    IPAddress
----                                    ----   ---   -------    ---------
SRV-FIC01.ad.durand-transports.example  A      1200  Answer     10.10.10.21

PS C:&#92;&gt; Test-NetConnection 10.10.10.21 -Port 445
ComputerName           : 10.10.10.21
RemoteAddress          : 10.10.10.21
RemotePort             : 445
InterfaceAlias         : Ethernet
SourceAddress          : 10.10.20.117
PingSucceeded          : False
TcpTestSucceeded       : False

PS C:&#92;&gt; Test-NetConnection 10.10.10.20 -Port 445
ComputerName     : 10.10.10.20
RemoteAddress    : 10.10.10.20
RemotePort       : 445
InterfaceAlias   : Ethernet
SourceAddress    : 10.10.20.117
TcpTestSucceeded : True</pre>
<p><strong>b) Sur SRV-DC01</strong> (exemple représentatif) :</p>
<pre class="terminal">PS C:&#92;&gt; Get-DnsServerResourceRecord -ZoneName "ad.durand-transports.example" -Name "SRV-FIC01"

HostName     RecordType  Type  Timestamp             TimeToLive  RecordData
--------     ----------  ----  ---------             ----------  ----------
SRV-FIC01    A           1     06/12/2026 13:00:00   00:20:00    10.10.10.21</pre>
<p><strong>c) Registre des changements et messages du week-end.</strong> Aucune demande de changement n'a été validée pour le week-end. Le prestataire chargé de la future mise à niveau du logiciel de gestion documentaire écrit dimanche à 17 h 40 : « Vendredi soir, j'ai fait un clone complet de la VM SRV-FIC01 sur SRV-HV01 pour préparer la mise à niveau. Je l'ai démarré dimanche vers 13 h 40 sur le commutateur virtuel de production ; pour éviter un conflit d'adresse, je lui ai donné l'adresse 10.10.10.21. Tests concluants, clone arrêté à 17 h 30. »</p>
<p><strong>d) Supervision.</strong> Dans Zabbix, un problème de gravité Moyenne est ouvert, non acquitté, depuis le jeudi 3 décembre à 02 h 15 : « Sauvegarde SRV-FIC01 : code de sortie non nul ». La dernière sauvegarde réussie de <code>SRV-FIC01</code> date du mercredi 2 décembre à 02 h 15.</p>
<p><strong>e) Demande annexe.</strong> À 9 h 30, j.martin (Comptabilité) signale avoir supprimé par erreur, vendredi 4 décembre vers 16 h 30, le dossier <code>Compta&#92;Clotures&#92;2026</code>, qu'il avait encore modifié vendredi matin. Sur le volume <code>D:</code> de <code>SRV-FIC01</code>, les clichés instantanés sont planifiés à 7 h et 12 h les jours ouvrés.</p>
<h4>Questions</h4>
<ol>
  <li><strong>Délimiter (3 points).</strong> Que vous apprend le périmètre de l'incident ? Formulez vos premières hypothèses, classées, et la question à poser avant tout test.</li>
  <li><strong>Diagnostiquer (4 points).</strong> Interprétez les éléments a, b et c. Établissez la cause racine et expliquez le mécanisme, y compris pourquoi le chemin DFS échoue alors que <code>SRV-FIC01</code> fonctionne.</li>
  <li><strong>Corriger et vérifier (4 points).</strong> Donnez les actions et les commandes, dans l'ordre, puis les vérifications. Quel contrôle supplémentaire faites-vous sur le compte d'ordinateur de <code>SRV-FIC01</code>, et pourquoi ?</li>
  <li><strong>Restaurer pour j.martin (3 points).</strong> Quelle source de restauration retenez-vous, comment procédez-vous, et quelles données restent perdues ?</li>
  <li><strong>La sauvegarde en échec (3 points).</strong> Quelle conséquence a eu l'alerte non traitée ? Que faites-vous aujourd'hui, et que changez-vous dans le traitement des alertes ?</li>
  <li><strong>Prévenir et rendre compte (3 points).</strong> Proposez les mesures qui évitent la répétition de l'incident principal, et rédigez la clôture du ticket.</li>
</ol>`,
      corrige: `<h4>1. Délimiter (3 points)</h4>
<p>Tous les utilisateurs, des deux sites, sont touchés, et seulement pour les partages : l'élément en cause est central et commun au chemin d'accès aux fichiers (serveur de fichiers, résolution de son nom, espace de noms DFS), pas un poste, un compte ni la liaison de Grenoble (m15-c01). Les ouvertures de session fonctionnent : les DC et l'authentification répondent. Internet et <code>SRV-LNX01</code> répondent : le réseau du siège et le routage fonctionnent.</p>
<p>Hypothèses classées, des plus simples aux plus rares : <code>SRV-FIC01</code> arrêté ou service Serveur arrêté ; problème de résolution du nom <code>SRV-FIC01</code> ; pare-feu bloquant TCP 445 ; défaut de l'espace de noms DFS ; problème de droits (peu probable, puisque le message n'est pas un refus d'accès). Avant tout test, la question qui raccourcit le plus souvent le diagnostic : <strong>qu'est-ce qui a changé pendant le week-end ?</strong> (registre des changements, interventions de prestataires, mises à jour).</p>
<h4>2. Diagnostiquer (4 points)</h4>
<ul>
  <li><code>Test-NetConnection 10.10.10.20 -Port 445</code> réussit : <code>SRV-FIC01</code> est allumé et son service SMB écoute ; le réseau et le pare-feu laissent passer TCP 445 (m05-c05).</li>
  <li>Le nom <code>SRV-FIC01</code> se résout en <code>10.10.10.21</code>, une adresse où rien ne répond (ni ping, ni 445).</li>
  <li>Sur <code>SRV-DC01</code>, l'enregistrement A de <code>SRV-FIC01</code> vaut <code>10.10.10.21</code>, horodaté du dimanche 6 décembre en début d'après-midi : c'est un enregistrement dynamique créé pendant que le clone fonctionnait.</li>
</ul>
<p><strong>Cause racine.</strong> Le clone, non généralisé, portait le même nom et le même compte d'ordinateur que <code>SRV-FIC01</code>. Démarré sur le réseau de production avec l'adresse <code>10.10.10.21</code>, il a mis à jour dynamiquement l'enregistrement A de <code>SRV-FIC01</code> ; la zone intégrée à Active Directory n'accepte que des mises à jour sécurisées, mais le clone présentait les identifiants du compte d'ordinateur légitime : la mise à jour a donc été acceptée (m09-c03, m11-c04). Le clone arrêté, l'enregistrement est resté ; le vrai serveur ne l'a pas encore réécrit. L'espace de noms DFS renvoie les postes vers la cible <code>&#92;&#92;SRV-FIC01&#92;...</code> : le client reçoit la référence, puis résout le nom de la cible et tente de joindre <code>10.10.10.21</code> (m10-c06). D'où « chemin réseau introuvable » partout, alors que le serveur fonctionne parfaitement.</p>
<h4>3. Corriger et vérifier (4 points)</h4>
<ol>
  <li>Ouvrir un incident majeur, prévenir les utilisateurs (message unique : cause identifiée, rétablissement estimé), noter chaque action avec l'heure.</li>
  <li>Vérifier sur <code>SRV-HV01</code> que le clone est bien arrêté (<code>Get-VM</code>) et le laisser arrêté ; le déconnecter du commutateur virtuel de production.</li>
  <li>Corriger le DNS sur un DC, puis faire réenregistrer le vrai serveur :
<pre><code class="lang-powershell"># Sur SRV-DC01
Remove-DnsServerResourceRecord -ZoneName "ad.durand-transports.example" -RRType "A" -Name "SRV-FIC01" -RecordData "10.10.10.21" -Force
# Sur SRV-FIC01
ipconfig /registerdns</code></pre></li>
  <li>Vérifier sur chaque serveur DNS, en l'interrogeant directement (la zone est répliquée par l'annuaire, la réplication peut prendre quelques minutes) :
<pre><code class="lang-powershell">Resolve-DnsName SRV-FIC01.ad.durand-transports.example -Server 10.10.10.10 -DnsOnly
Resolve-DnsName SRV-FIC01.ad.durand-transports.example -Server 10.10.10.11 -DnsOnly</code></pre>
  Les deux doivent répondre <code>10.10.10.20</code>.</li>
  <li>Côté postes : la mauvaise réponse est en cache pour la durée du TTL (20 minutes ici). On fait vider le cache sur les postes des appelants (<code>ipconfig /flushdns</code> ou <code>Clear-DnsClientCache</code>), ou l'on annonce un rétablissement automatique dans les 20 minutes.</li>
  <li>Vérifier depuis un poste de chaque site : <code>Resolve-DnsName SRV-FIC01</code>, <code>Test-NetConnection SRV-FIC01 -Port 445</code>, ouverture de <code>&#92;&#92;ad.durand-transports.example&#92;Partages&#92;Compta</code> ; rappeler quelques appelants.</li>
</ol>
<p><strong>Contrôle du compte d'ordinateur.</strong> Pendant ses quatre heures de fonctionnement, le clone a utilisé le compte d'ordinateur de <code>SRV-FIC01</code> ; s'il a renouvelé le mot de passe de ce compte, le vrai serveur ne le connaît plus et son canal sécurisé est rompu (m10-c03). Sur <code>SRV-FIC01</code>, sous Windows PowerShell 5.1 : <code>Test-ComputerSecureChannel</code> ; s'il renvoie <code>False</code>, <code>Test-ComputerSecureChannel -Repair -Credential</code> avec un compte autorisé. Le clone ne doit plus jamais être démarré sur le réseau de production.</p>
<h4>4. Restaurer pour j.martin (3 points)</h4>
<p>La dernière sauvegarde réussie date du mercredi 2 décembre à 02 h 15 : elle perdrait tout le travail de mercredi, jeudi et vendredi. Les clichés instantanés de <code>D:</code> offrent un point plus récent : celui du vendredi 4 décembre à 12 h, antérieur à la suppression de 16 h 30. Procédure : depuis l'onglet Versions précédentes du dossier parent <code>Compta&#92;Clotures</code>, ouvrir le cliché de vendredi 12 h, contrôler le contenu, puis restaurer de préférence vers un autre emplacement et laisser j.martin valider avant de remettre le dossier en place (m10-c06, m12-c04). Les modifications faites entre vendredi 12 h et 16 h 30 sont perdues : j.martin doit les ressaisir. Le cliché instantané a sauvé la situation, mais il n'est pas une sauvegarde : il réside sur le même volume que les données.</p>
<h4>5. La sauvegarde en échec (3 points)</h4>
<p>Depuis jeudi, aucune sauvegarde de <code>SRV-FIC01</code> n'a réussi. Le RPO réel est passé d'une nuit à plus de cinq jours (depuis mercredi 2 h 15) : une panne du serveur ce matin aurait fait perdre tout le travail depuis mercredi (m12-c01). L'alerte existait mais personne n'a agi : gravité Moyenne sans destinataire actif, pas d'escalade, pas d'acquittement exigé.</p>
<p>Aujourd'hui : diagnostiquer l'échec (journaux de l'outil de sauvegarde, espace disponible sur <code>SRV-SAV01</code>, connectivité), relancer une sauvegarde complète dès que l'incident principal est clos, vérifier qu'elle réussit et qu'un fichier se restaure. Dans le traitement des alertes (m14-c04) : un échec de sauvegarde d'un serveur de données en gravité Haute, avec destinataire nommé et escalade tant qu'il n'est pas acquitté ; une alerte complémentaire d'absence de résultat (pas de valeur depuis 26 h) ; une fiche réflexe liée à l'alerte ; le contrôle quotidien des sauvegardes inscrit dans la routine du matin.</p>
<h4>6. Prévenir et rendre compte (3 points)</h4>
<ul>
  <li>Gestion des changements : toute intervention sur un serveur de production passe par une demande de changement évaluée, avec plan de retour arrière, même en week-end (m15-c04).</li>
  <li>Clonage : un clone de serveur membre du domaine ne démarre jamais sur le réseau de production ; il est généralisé par Sysprep ou démarré sur un commutateur virtuel privé, isolé (m11-c02, m11-c04).</li>
  <li>Supervision : un élément qui vérifie que <code>SRV-FIC01</code> se résout bien en <code>10.10.10.20</code> et un test d'accès au chemin DFS auraient détecté l'anomalie dimanche à 14 h, avant les utilisateurs.</li>
  <li>Ouvrir un enregistrement de problème pour suivre ces actions et la cause de l'échec des sauvegardes.</li>
</ul>
<p><strong>Clôture du ticket (exemple)</strong> : « Cause : enregistrement DNS de SRV-FIC01 remplacé dimanche par un clone de test non généralisé démarré sur le réseau de production (adresse 10.10.10.21), puis arrêté. Action : suppression de l'enregistrement erroné, réenregistrement de SRV-FIC01, vidage des caches, contrôle du canal sécurisé. Vérification : résolution correcte sur les deux DC, accès aux partages validé depuis Lyon et Grenoble, appelants rappelés. Prévention : procédure de clonage, changements soumis à validation, supervision de la résolution ; problème ouvert. Incident lié : sauvegardes de SRV-FIC01 en échec depuis le 3 décembre, en cours de traitement. »</p>
<h4>Barème indicatif (20 points)</h4>
<table>
  <thead><tr><th>Question</th><th>Points</th><th>Critères</th></tr></thead>
  <tbody>
    <tr><td>1. Délimiter</td><td>3</td><td>Conclusion sur l'élément central (1) ; hypothèses classées (1) ; question du changement (1)</td></tr>
    <tr><td>2. Diagnostiquer</td><td>4</td><td>Lecture des tests 445 (1) ; enregistrement A erroné et son origine (1) ; mécanisme de la mise à jour sécurisée par le clone (1) ; rôle de DFS (1)</td></tr>
    <tr><td>3. Corriger et vérifier</td><td>4</td><td>Correction DNS (1) ; vérification sur chaque serveur DNS (1) ; caches et vérification depuis les deux sites (1) ; canal sécurisé (1)</td></tr>
    <tr><td>4. Restaurer</td><td>3</td><td>Choix du cliché de vendredi 12 h (1) ; restauration vers un autre emplacement et validation (1) ; données perdues identifiées (1)</td></tr>
    <tr><td>5. Sauvegarde</td><td>3</td><td>RPO réel (1) ; actions du jour (1) ; amélioration des alertes (1)</td></tr>
    <tr><td>6. Prévenir</td><td>3</td><td>Changements et clonage (1) ; supervision (1) ; clôture complète du ticket (1)</td></tr>
  </tbody>
</table>`
    },
    {
      titre: "Rançongiciel sur un poste du siège",
      enonce: `<p><strong>Modules mobilisés :</strong> m13 (réponse à incident, identités, durcissement, cadre réglementaire), m07 (commutation), m10 (Active Directory), m11 (Hyper-V), m12 (restauration), m14 (journaux et supervision), m15 (escalade). Durée conseillée : 1 heure.</p>
<h4>Contexte</h4>
<p>Mardi 12 janvier 2027, 10 h 12. Lucas Petit (l.petit, Commercial) appelle depuis <code>PC-SIE-012</code>, le poste partagé du siège : les fichiers de son bureau et du lecteur réseau du service Commercial portent l'extension <code>.lck7</code>, et un fichier <code>LISEZ-MOI.txt</code> réclame une rançon en échange de la clé de déchiffrement et de la non-publication des « données clients ». À 10 h 09, Zabbix a signalé sur <code>SRV-FIC01</code> un volume d'écritures disque anormal sur <code>D:</code>.</p>
<h4>Éléments recueillis</h4>
<p><strong>a) Collecteur central des journaux</strong> (événements transmis en continu par les postes et serveurs ; extrait, exemple représentatif) :</p>
<pre class="terminal">Date et heure         Machine      Id    Résumé
08/01/2027 15:52:10   (messagerie) -     l.petit reçoit « Relance facture impayée » avec un lien vers une prétendue facture ; lien cliqué à 15:58
08/01/2027 16:20:02   PC-SIE-012   4624  Ouverture de session réussie : DURAND&#92;adm.dupont (intervention sur l'imprimante)
09/01/2027 03:12:44   PC-SIE-012   7045  Service installé : « WinTelemetryHelper », compte LocalSystem
12/01/2027 10:04:51   SRV-FIC01    4624  Ouverture de session réussie : DURAND&#92;adm.dupont, adresse source 10.10.20.117
12/01/2027 10:04:51   SRV-FIC01    4672  Privilèges spéciaux attribués à DURAND&#92;adm.dupont
12/01/2027 10:05:07   SRV-FIC01    7045  Service installé : « UpdSvcHost », compte LocalSystem
12/01/2027 10:11:40   PC-SIE-012   1102  Le journal d'audit a été effacé (DURAND&#92;adm.dupont)</pre>
<p>Le compte <code>adm.dupont</code> est membre du groupe Admins du domaine. Personne du service Informatique n'a travaillé sur <code>SRV-FIC01</code> ce matin.</p>
<p><strong>b) Commutation.</strong> L'adresse MAC de <code>PC-SIE-012</code> est relevée dans l'inventaire : <code>3c:52:82:1a:4f:07</code>.</p>
<pre class="terminal">SW-SIE-02#show mac address-table address 3c52.821a.4f07
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
  20    3c52.821a.4f07    DYNAMIC     Fa0/12
Total Mac Addresses for this criterion: 1</pre>
<p><strong>c) Sauvegardes.</strong> <code>SRV-SAV01</code> (Debian 13, hors domaine) tire chaque nuit à 2 h une sauvegarde des données de <code>SRV-FIC01</code> et en conserve 30 jours ; une copie hebdomadaire chiffrée part le dimanche vers un stockage objet avec Object Lock en mode conformité, conservée 90 jours. <code>SRV-FIC01</code> est une machine virtuelle de <code>SRV-HV01</code>.</p>
<p><strong>d) Données.</strong> Le partage Commercial contient les fichiers clients : noms, adresses et téléphones des contacts, conditions tarifaires.</p>
<h4>Questions</h4>
<ol>
  <li><strong>Premières minutes (3 points).</strong> Qualifiez l'incident et donnez, dans l'ordre, vos actions du premier quart d'heure. Que demandez-vous à Lucas Petit ?</li>
  <li><strong>Confiner (3 points).</strong> Donnez les commandes et actions concrètes pour isoler <code>PC-SIE-012</code> et <code>SRV-FIC01</code>, et pour neutraliser le compte utilisé par l'attaquant. Qu'évitez-vous de faire ?</li>
  <li><strong>Analyser (4 points).</strong> Reconstituez la chronologie de l'attaque à partir de l'extrait a. Quel est le vecteur initial, comment l'attaquant a-t-il obtenu des droits d'administration, et quelle est la date de compromission à retenir ? Quelle conclusion en tirez-vous sur l'étendue de la compromission, et quelle décision d'escalade ?</li>
  <li><strong>Restaurer (4 points).</strong> Comment remettez-vous en service <code>SRV-FIC01</code> et <code>PC-SIE-012</code> ? Quelle copie de sauvegarde utilisez-vous, après quelles vérifications ? Quelles données sont perdues ?</li>
  <li><strong>Obligations (3 points).</strong> Quelles démarches réglementaires et administratives engagez-vous, avec quels délais ?</li>
  <li><strong>Durcir (3 points).</strong> Proposez six mesures, chacune reliée à une étape de l'attaque qu'elle aurait empêchée ou détectée.</li>
</ol>`,
      corrige: `<h4>1. Premières minutes (3 points)</h4>
<p>C'est un incident de sécurité grave : atteinte à la disponibilité (fichiers chiffrés), probablement à la confidentialité (menace de publication, double extorsion) et à l'intégrité ; un serveur et un compte d'administration du domaine sont impliqués (m13-c06). Actions, dans l'ordre :</p>
<ol>
  <li>Demander à Lucas Petit de ne plus rien toucher, de <strong>débrancher le câble réseau</strong> du poste (ou le faire à distance, question 2) <strong>sans l'éteindre</strong>, et de rester joignable ; lui demander ce qu'il a vu, à quelle heure, et ce qu'il a ouvert ces derniers jours. Ne pas le culpabiliser : son signalement rapide est précieux.</li>
  <li>Isoler <code>SRV-FIC01</code>, qui chiffre le partage en ce moment (question 2).</li>
  <li>Alerter le responsable informatique et la direction selon la procédure ; déclencher la cellule de crise ; prévenir le prestataire de réponse à incident.</li>
  <li>Protéger les sauvegardes : vérifier que <code>SRV-SAV01</code> n'est pas atteint et suspendre la sauvegarde de la nuit, qui pourrait écraser des versions saines par des fichiers chiffrés.</li>
  <li>Ouvrir une main courante horodatée (qui, quoi, quand) et préserver les preuves : ne rien supprimer, ne pas réinstaller, ne pas payer.</li>
</ol>
<h4>2. Confiner (3 points)</h4>
<pre><code class="lang-cisco">SW-SIE-02# configure terminal
SW-SIE-02(config)# interface FastEthernet0/12
SW-SIE-02(config-if)# description ISOLE INCIDENT 12/01 PC-SIE-012
SW-SIE-02(config-if)# shutdown</code></pre>
<p>La table MAC situe le poste sur <code>Fa0/12</code> de <code>SW-SIE-02</code> (m07-c01). Désactiver le port isole le poste sans l'éteindre ; on pourrait aussi le placer dans le VLAN parking 998, sans routage.</p>
<pre><code class="lang-powershell"># Sur SRV-HV01 : couper le réseau de la VM sans l'arrêter
Disconnect-VMNetworkAdapter -VMName "SRV-FIC01"
# Depuis une machine d'administration saine, avec un autre compte d'administration
Disable-ADAccount -Identity "adm.dupont"</code></pre>
<p>La carte réseau virtuelle déconnectée (ou retirée du commutateur virtuel dans le Gestionnaire Hyper-V), la VM reste en mémoire pour l'analyse (m11-c02). Le compte <code>adm.dupont</code> est désactivé, puis son mot de passe réinitialisé à partir d'un poste sain ; ses sessions ouvertes sont signalées au prestataire. On évite : d'éteindre les machines (la mémoire vive contient processus, connexions et parfois des clés), de lancer un nettoyage antivirus qui modifie les preuves, de se connecter avec un compte à privilèges sur les machines compromises, et de communiquer par la messagerie de l'entreprise, peut-être surveillée (canal sûr : téléphone).</p>
<h4>3. Analyser (4 points)</h4>
<table>
  <thead><tr><th>Date</th><th>Étape</th><th>Lecture</th></tr></thead>
  <tbody>
    <tr><td>Vendredi 8/01, 15 h 58</td><td>Accès initial</td><td>Hameçonnage : l.petit clique sur le lien de la fausse relance ; un code malveillant s'exécute sur <code>PC-SIE-012</code>.</td></tr>
    <tr><td>Vendredi 8/01, 16 h 20</td><td>Vol d'identifiants</td><td>adm.dupont ouvre une session interactive sur un poste déjà compromis : ses identifiants d'administrateur du domaine restent exposés en mémoire et peuvent être récupérés par l'attaquant.</td></tr>
    <tr><td>Samedi 9/01, 3 h 12</td><td>Persistance</td><td>Un service est installé sur le poste (7045) en pleine nuit : l'attaquant s'installe durablement.</td></tr>
    <tr><td>Mardi 12/01, 10 h 04</td><td>Mouvement latéral</td><td>Ouverture de session sur <code>SRV-FIC01</code> avec adm.dupont depuis <code>10.10.20.117</code>, l'adresse de <code>PC-SIE-012</code> ; privilèges spéciaux (4672).</td></tr>
    <tr><td>Mardi 12/01, 10 h 05</td><td>Action sur l'objectif</td><td>Service installé sur le serveur (7045) : lancement probable du chiffrement du partage.</td></tr>
    <tr><td>Mardi 12/01, 10 h 11</td><td>Effacement des traces</td><td>Journal de sécurité du poste effacé (1102) ; la copie centrale conserve néanmoins les événements antérieurs.</td></tr>
  </tbody>
</table>
<p>Date de compromission à retenir : au plus tard le <strong>vendredi 8 janvier à 15 h 58</strong>. L'attaquant a disposé pendant près de quatre jours d'un compte membre des Admins du domaine : il faut considérer que tout le domaine est potentiellement compromis (autres serveurs, contrôleurs de domaine, comptes, exfiltration des fichiers clients annoncée par la note). La cause profonde est organisationnelle : un compte d'administration du domaine utilisé sur un poste de travail, en violation du modèle de niveaux (m13-c05). Décision : escalade immédiate vers la direction et un prestataire spécialisé en réponse à incident ; l'assainissement du domaine (réinitialisation de tous les mots de passe à privilèges, double réinitialisation du mot de passe de krbtgt, recherche de persistance) se fait dans un plan piloté par ces spécialistes, pas en improvisation (m13-c06, m15-c01).</p>
<h4>4. Restaurer (4 points)</h4>
<ul>
  <li><strong>On réinstalle, on ne nettoie pas</strong> : <code>SRV-FIC01</code> et <code>PC-SIE-012</code> sont reconstruits à partir d'un support sain, mis à jour et durcis, après la collecte des preuves et l'accord du prestataire (m12-c04, m15-c05). Les autres machines sont contrôlées selon le plan d'assainissement.</li>
  <li><strong>Seules les données sont restaurées</strong>, depuis une copie antérieure au chiffrement et vérifiée. La sauvegarde de la nuit du 12 janvier (2 h) précède le chiffrement de 10 h 05 : les fichiers y sont sains. Mais l'attaquant est présent depuis le 8 janvier : on contrôle les fichiers restaurés (absence d'exécutables ou de scripts inattendus, analyse antivirus) et l'on ne restaure jamais un système ou un service depuis cette période.</li>
  <li><strong>Vérifier la copie avant de s'y fier</strong> : <code>SRV-SAV01</code>, hors domaine et fonctionnant en mode tiré, n'était pas joignable avec les identifiants volés ; on le vérifie néanmoins (journaux, intégrité du dépôt, dates). S'il était atteint, la copie hebdomadaire sous Object Lock en mode conformité, non effaçable pendant 90 jours, reste disponible : celle du dimanche 10 janvier (m12-c02, m12-c03).</li>
  <li><strong>Ordre</strong> : socle réseau et identités assainis d'abord, puis le serveur de fichiers reconstruit, puis les données, restaurées d'abord à un autre emplacement et validées par les responsables de service, puis les postes (m12-c04).</li>
  <li><strong>Données perdues</strong> : le travail du 12 janvier entre 2 h et le chiffrement (au mieux, une matinée), à ressaisir. Les clichés instantanés du volume, sur le serveur compromis, ne sont pas une source fiable. Après restauration, le registre des effacements RGPD est réappliqué.</li>
</ul>
<h4>5. Obligations (3 points)</h4>
<ul>
  <li><strong>Plainte</strong> auprès de la police ou de la gendarmerie, dans les 72 heures, condition de l'indemnisation par l'assureur cyber ; prévenir l'assureur.</li>
  <li><strong>RGPD</strong> : la violation est inscrite au registre interne ; les fichiers clients contiennent des données personnelles et leur publication est annoncée : notification à la CNIL dans les 72 heures après en avoir pris connaissance ; si le risque pour les personnes est élevé, information des personnes concernées.</li>
  <li><strong>Assistance</strong> : cybermalveillance.gouv.fr oriente vers des prestataires ; le CERT-FR et l'ANSSI pour signaler. Vérifier avec la direction si l'entreprise relève de NIS 2 (déclarations sous 24 h, 72 h et un mois), en tenant compte de l'état de la transposition française à la date de l'incident.</li>
  <li><strong>Ne pas payer</strong> la rançon : rien ne garantit le déchiffrement ni la non-publication, et le paiement finance de nouvelles attaques.</li>
</ul>
<h4>6. Durcir (3 points)</h4>
<table>
  <thead><tr><th>Mesure</th><th>Étape visée</th></tr></thead>
  <tbody>
    <tr><td>Sensibilisation à l'hameçonnage et bouton de signalement ; filtrage des pièces jointes et des liens par la passerelle de messagerie</td><td>Accès initial</td></tr>
    <tr><td>Modèle de niveaux : les comptes d'administration du domaine ne se connectent jamais à un poste ; poste d'administration dédié ; adm.dupont dans le groupe Protected Users ; restrictions d'ouverture de session par GPO</td><td>Vol d'identifiants</td></tr>
    <tr><td>Windows LAPS et pare-feu local bloquant SMB et l'administration à distance entre postes</td><td>Mouvement latéral</td></tr>
    <tr><td>EDR et règles ASR en blocage ; Credential Guard sur les postes</td><td>Exécution, vol d'identifiants</td></tr>
    <tr><td>Alertes sur 7045 et 4672 hors heures ouvrées, sur 1102 et sur les ouvertures de session d'un compte d'administration depuis un poste ; journaux centralisés et protégés</td><td>Persistance, effacement des traces</td></tr>
    <tr><td>MFA résistante à l'hameçonnage pour les accès distants et les comptes d'administration ; sauvegarde immuable testée par des restaurations régulières</td><td>Compromission de comptes, reprise</td></tr>
  </tbody>
</table>
<p>Le retour d'expérience, quelques semaines plus tard, met à jour la procédure de réponse à incident, l'annuaire de crise et le plan de reprise (m12-c04, m13-c06).</p>
<h4>Barème indicatif (20 points)</h4>
<table>
  <thead><tr><th>Question</th><th>Points</th><th>Critères</th></tr></thead>
  <tbody>
    <tr><td>1. Premières minutes</td><td>3</td><td>Qualification (1) ; isoler sans éteindre en premier (1) ; alerte, sauvegardes, main courante (1)</td></tr>
    <tr><td>2. Confiner</td><td>3</td><td>Port du commutateur (1) ; VM isolée sans arrêt (1) ; compte désactivé et erreurs à éviter (1)</td></tr>
    <tr><td>3. Analyser</td><td>4</td><td>Chronologie (1) ; vecteur et vol d'identifiants (1) ; date de compromission (1) ; étendue et escalade (1)</td></tr>
    <tr><td>4. Restaurer</td><td>4</td><td>Réinstallation (1) ; choix et contrôle de la copie (1) ; ordre de reprise (1) ; pertes et RGPD (1)</td></tr>
    <tr><td>5. Obligations</td><td>3</td><td>Plainte et assureur (1) ; RGPD avec délais (1) ; assistance et refus de payer (1)</td></tr>
    <tr><td>6. Durcir</td><td>3</td><td>Six mesures pertinentes, chacune reliée à une étape (0,5 par mesure)</td></tr>
  </tbody>
</table>`
    }
  ]
});
