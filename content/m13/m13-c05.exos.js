COURSE.registerExos({
  id: "m13-c05",
  exercices: [
    {
      titre: "Facteurs d'authentification : MFA ou non ?",
      niveau: 1,
      enonce: `
<p>Pour chaque dispositif, indiquez les catégories de facteurs utilisées (connaissance, possession, inhérence) et s'il s'agit d'une authentification multifacteur.</p>
<ol>
  <li>Mot de passe, puis réponse à la question « nom de votre premier animal ».</li>
  <li>Mot de passe, puis code à 6 chiffres affiché par une application TOTP sur le téléphone.</li>
  <li>Carte à puce insérée dans le lecteur du poste, débloquée par un code PIN.</li>
  <li>Clé d'accès (passkey) stockée dans le téléphone, déverrouillée par l'empreinte digitale.</li>
  <li>Deux mots de passe différents demandés successivement.</li>
  <li>Mot de passe, puis code reçu par SMS.</li>
</ol>
<p>Pour la situation 4, l'empreinte digitale de l'utilisatrice circule-t-elle sur le réseau ? Enfin, distinguez identification, authentification et autorisation lorsque Julien Martin ouvre le dossier Comptabilité de SRV-FIC01.</p>`,
      correction: `
<ol>
  <li>Connaissance + connaissance : <strong>pas de MFA</strong>. Deux éléments de la même catégorie ; la question secrète est en outre souvent devinable, et le NIST interdit désormais ce mécanisme.</li>
  <li>Connaissance + possession (le téléphone qui détient le secret TOTP) : <strong>MFA</strong>, mais pas résistante à l'hameçonnage par relais.</li>
  <li>Possession (carte) + connaissance (PIN) : <strong>MFA</strong>, résistante à l'hameçonnage.</li>
  <li>Possession (le téléphone qui détient la clé privée) + inhérence (empreinte) : <strong>MFA</strong>, résistante à l'hameçonnage.</li>
  <li>Connaissance + connaissance : <strong>pas de MFA</strong>.</li>
  <li>Connaissance + possession (la ligne téléphonique) : <strong>MFA</strong>, mais méthode « restreinte » selon le NIST (détournement de ligne, relais), à n'utiliser qu'en dernier recours.</li>
</ol>
<p>Situation 4 : <strong>non</strong>. La biométrie déverrouille localement une clé stockée dans une puce sécurisée ; seule une signature produite avec cette clé est envoyée au site.</p>
<p>Julien Martin : <strong>identification</strong> quand il saisit <code>j.martin</code> ; <strong>authentification</strong> quand il prouve son identité (mot de passe, et second facteur si exigé) ; <strong>autorisation</strong> quand SRV-FIC01 vérifie, d'après ses groupes et les droits NTFS et de partage, qu'il peut ouvrir le dossier. La traçabilité de l'accès n'a de valeur que parce que <code>j.martin</code> est un compte nominatif.</p>`
    },
    {
      titre: "Évaluer la force de mots de passe",
      niveau: 2,
      enonce: `
<p>On suppose chaque mot de passe <strong>tiré au hasard</strong>. Calculez l'entropie (log2 du nombre de combinaisons) puis jugez chaque proposition au regard de la CNIL (80 bits pour un mot de passe utilisé seul) et du NIST SP 800-63B rév. 4.</p>
<ol>
  <li>8 caractères parmi les 94 caractères imprimables.</li>
  <li>10 lettres minuscules.</li>
  <li>12 caractères parmi 94.</li>
  <li>6 mots tirés au hasard dans une liste de 7 776 mots, puis 7 mots.</li>
  <li>16 caractères parmi 94, pour un compte d'administration.</li>
</ol>
<p>Avec l'hypothèse d'un attaquant qui teste hors ligne 10 milliards de candidats par seconde, combien de temps faut-il en moyenne (la moitié de l'espace) pour les cas 1 et 2 ? Enfin, que vaut réellement « Transports2026! » (15 caractères, quatre types) ?</p>`,
      correction: `
<table>
  <thead><tr><th>Cas</th><th>Combinaisons</th><th>Entropie</th><th>Jugement</th></tr></thead>
  <tbody>
    <tr><td>1. 8 parmi 94</td><td>94<sup>8</sup> ≈ 6,1 × 10<sup>15</sup></td><td>≈ 52 bits</td><td>Insuffisant seul ; NIST : 8 caractères seulement si la MFA est en place</td></tr>
    <tr><td>2. 10 minuscules</td><td>26<sup>10</sup> ≈ 1,4 × 10<sup>14</sup></td><td>≈ 47 bits</td><td>Insuffisant</td></tr>
    <tr><td>3. 12 parmi 94</td><td>94<sup>12</sup> ≈ 4,8 × 10<sup>23</sup></td><td>≈ 79 bits</td><td>Correspond à l'exemple de la CNIL (12 caractères de 4 types) ; inférieur aux 15 caractères du NIST pour un mot de passe seul</td></tr>
    <tr><td>4. 6 mots</td><td>7 776<sup>6</sup> ≈ 2,2 × 10<sup>23</sup></td><td>≈ 77,5 bits</td><td>Juste sous 80 bits</td></tr>
    <tr><td>4. 7 mots</td><td>7 776<sup>7</sup> ≈ 1,7 × 10<sup>27</sup></td><td>≈ 90,5 bits</td><td>Conforme à la CNIL (7 mots), mémorisable</td></tr>
    <tr><td>5. 16 parmi 94</td><td>94<sup>16</sup> ≈ 3,7 × 10<sup>31</sup></td><td>≈ 105 bits</td><td>Conforme à la PSO des administrateurs ; toujours associé à la MFA</td></tr>
  </tbody>
</table>
<p>Temps moyen : cas 1, 6,1 × 10<sup>15</sup> / 2 / 10<sup>10</sup> ≈ 3 × 10<sup>5</sup> secondes, soit <strong>environ 85 heures</strong> (trois jours et demi) ; cas 2, environ 7 000 secondes, soit <strong>2 heures</strong>. Le cas 3 demanderait de l'ordre de 750 000 ans : chaque caractère ajouté multiplie l'effort par 94, d'où la priorité donnée à la longueur.</p>
<p>« Transports2026! » : ces calculs supposent un tirage au hasard. Ce mot de passe suit le schéma mot du métier + année + caractère spécial, figure dans toutes les listes d'essai et contient un terme de la liste de mots de passe interdits de l'entreprise : sa force réelle est <strong>quasi nulle</strong>, malgré ses 15 caractères et ses quatre types. C'est exactement le candidat d'une attaque par pulvérisation.</p>`
    },
    {
      titre: "Reconnaître l'attaque et choisir la parade",
      niveau: 2,
      enonce: `
<p>Les journaux et les témoignages font apparaître les situations suivantes. Nommez l'attaque et donnez la parade principale.</p>
<ol>
  <li>Chaque heure depuis trois jours, une seule tentative de connexion échoue sur chacun des 50 comptes de la messagerie en ligne, depuis des adresses différentes.</li>
  <li>Des connexions réussies au VPN avec le compte de <code>l.petit</code>, qui utilisait le même mot de passe sur un site de réservation de vols victime d'une fuite.</li>
  <li>Sandrine Bernard reçoit vingt notifications d'approbation en une heure, puis un appel d'un « technicien » qui lui demande d'en accepter une « pour que cela s'arrête ».</li>
  <li>Une comptable a saisi son mot de passe et son code TOTP sur une page imitant la messagerie ; une heure plus tard, sa boîte envoie des courriels à des fournisseurs, sans nouvelle demande de code.</li>
  <li>Le compte de service <code>svc-sauvegarde</code>, membre des Admins du domaine, porte un SPN et son mot de passe n'a pas changé depuis 2019.</li>
  <li>Un technicien a ouvert une session avec un compte Admins du domaine sur un poste du VLAN 20 pour installer un logiciel ; ce poste était infecté.</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Pulvérisation</strong> (password spraying) : quelques mots de passe courants sur tous les comptes, lentement, pour rester sous le seuil de verrouillage. Parades : liste de mots de passe interdits, MFA, détection des échecs répartis sur de nombreux comptes.</li>
  <li><strong>Réutilisation d'identifiants</strong> (credential stuffing). Parades : un mot de passe unique par service grâce au gestionnaire de mots de passe, MFA sur le VPN ; immédiatement, changement du mot de passe et examen des connexions.</li>
  <li><strong>Lassitude MFA</strong> (MFA fatigue) doublée d'ingénierie sociale. Parades : correspondance de nombres sur les notifications, sensibilisation (le support ne demande jamais d'approuver une connexion) ; le mot de passe est compromis et doit être changé.</li>
  <li><strong>Hameçonnage par relais</strong> (adversary-in-the-middle) : le kit a relayé mot de passe et code, puis volé le cookie de session. Parades : MFA résistante à l'hameçonnage (FIDO2, clés d'accès, Windows Hello Entreprise) ; immédiatement, révocation des sessions, changement du mot de passe, revue des méthodes MFA et des règles de transfert ajoutées dans la boîte.</li>
  <li>Cible idéale du <strong>kerberoasting</strong> : tout utilisateur du domaine peut demander un ticket chiffré avec une clé dérivée de ce mot de passe et le casser hors ligne. Parades : gMSA (mot de passe long, aléatoire, renouvelé par l'AD) ou mot de passe aléatoire d'au moins 30 caractères, et retrait des Admins du domaine.</li>
  <li><strong>Pass-the-hash</strong> (ou pass-the-ticket) : l'empreinte du compte, extraite de LSASS, permet de s'authentifier ailleurs. Parades : modèle de niveaux (un compte de niveau 0 ne s'ouvre jamais sur un poste), restrictions d'ouverture de session par GPO, groupe Protected Users, Credential Guard, LAPS.</li>
</ol>`
    },
    {
      titre: "Appliquer la politique de mots de passe dans l'AD",
      niveau: 2,
      enonce: `
<p>La Default Domain Policy de <code>ad.durand-transports.example</code> impose 12 caractères. Vous devez appliquer aux comptes d'administration la politique du cours (16 caractères, historique de 24, validité d'un an, verrouillage après 10 échecs pendant 15 minutes).</p>
<ol>
  <li>Écrivez les commandes qui créent la PSO, l'appliquent aux groupes « Admins du domaine » et <code>GG_Helpdesk</code>, puis vérifient la politique effective de <code>adm.dupont</code>.</li>
  <li>Un collègue propose d'appliquer la PSO à l'UO « Informatique ». Est-ce possible ?</li>
  <li>Une seconde PSO « PSO-Comptes-Service » (priorité 20, 30 caractères) s'applique aussi à <code>adm.dupont</code> par un autre groupe. Laquelle l'emporte ?</li>
  <li>Pourquoi maintenir une validité d'un an pour ces comptes, alors que le NIST interdit la rotation périodique ?</li>
  <li>L'entreprise veut interdire les mots de passe contenant « Durand » ou « Transports ». La PSO le permet-elle ?</li>
  <li>Le support reçoit l'appel d'une personne qui se présente comme la comptable et demande la réinitialisation de son mot de passe. Décrivez la procédure.</li>
</ol>`,
      correction: `
<ol>
  <li>
<pre><code class="lang-powershell">New-ADFineGrainedPasswordPolicy -Name "PSO-Administrateurs" -Precedence 10 -MinPasswordLength 16 -PasswordHistoryCount 24 -ComplexityEnabled $true -MaxPasswordAge "365.00:00:00" -MinPasswordAge "1.00:00:00" -LockoutThreshold 10 -LockoutDuration "00:15:00" -LockoutObservationWindow "00:15:00" -ReversibleEncryptionEnabled $false
Add-ADFineGrainedPasswordPolicySubject -Identity "PSO-Administrateurs" -Subjects "Admins du domaine", "GG_Helpdesk"
Get-ADUserResultantPasswordPolicy -Identity adm.dupont</code></pre>
  La dernière commande doit renvoyer PSO-Administrateurs, à condition que <code>adm.dupont</code> soit membre de l'un des groupes visés.</li>
  <li><strong>Non</strong> : une PSO s'applique à des utilisateurs ou à des <strong>groupes globaux</strong>, jamais à une UO. On crée au besoin un groupe global (par exemple les comptes d'administration du service Informatique) et on lui applique la PSO.</li>
  <li>Celle dont la <strong>priorité a la plus petite valeur</strong> : PSO-Administrateurs (10) l'emporte sur PSO-Comptes-Service (20). Les deux politiques ne se cumulent pas.</li>
  <li>La CNIL maintient le renouvellement périodique pour les <strong>comptes à privilèges</strong>, ce que la politique de Transports Durand retient ; pour les comptes ordinaires, protégés par la MFA et une liste de mots de passe interdits, on ne l'impose pas.</li>
  <li><strong>Non</strong> : l'Active Directory seul ne sait pas refuser les mots de passe d'une liste. Il faut un composant complémentaire, comme la protection par mot de passe de Microsoft Entra étendue aux contrôleurs de domaine, ou un filtre de mots de passe tiers.</li>
  <li>Vérification d'identité par un moyen non usurpable : rappel sur le numéro de l'annuaire interne (jamais sur le numéro donné par l'appelant), ou validation par son responsable, ou présentation en personne. Puis mot de passe provisoire à usage unique, transmis par ce canal vérifié, avec l'option « l'utilisateur doit changer le mot de passe à la prochaine ouverture de session ». Si l'appelant insiste sur l'urgence pour éviter la vérification, c'est un signal d'alerte : les attaques contre les centres de support sont une technique courante.</li>
</ol>`
    },
    {
      titre: "Le modèle de niveaux chez Transports Durand",
      niveau: 3,
      enonce: `
<p>M. Dupont, seul technicien, dispose aujourd'hui de deux comptes : <code>dupont</code> (messagerie, navigation) et <code>adm.dupont</code>, membre des Admins du domaine, qu'il utilise pour tout. Vous préparez la mise en place du modèle de niveaux.</p>
<ol>
  <li>Classez dans les niveaux 0, 1 ou 2 : SRV-DC01, SRV-HV01, SRV-FIC01, SRV-SAV01, PC-SIE-012, l'autorité AD CS, le poste d'administration dédié de M. Dupont, l'imprimante IMP-SIE-EXPL01. Justifiez le classement de SRV-HV01.</li>
  <li>Proposez les comptes de M. Dupont après la réforme, avec leur usage et leurs droits.</li>
  <li>Indiquez, pour chacune des situations suivantes, si elle respecte le modèle et sinon ce qu'il faut faire : a) M. Dupont ouvre une session RDP sur SRV-FIC01 avec son compte de niveau 0 ; b) il dépanne PC-SIE-012 en lisant le mot de passe LAPS avec un compte membre de <code>GG_Helpdesk</code> ; c) le compte de service de sauvegarde est membre des Admins du domaine « pour pouvoir tout lire » ; d) il place le compte de service de supervision dans Protected Users.</li>
  <li>Comment rendre techniques les interdictions de connexion entre niveaux ?</li>
  <li>Quels avantages apporte Protected Users pour les comptes de niveau 0 ?</li>
</ol>`,
      correction: `
<ol>
  <li><strong>Niveau 0</strong> : SRV-DC01, l'autorité AD CS, SRV-HV01 et le poste d'administration dédié. SRV-HV01 héberge les contrôleurs de domaine virtualisés : qui contrôle l'hyperviseur peut copier ou modifier leurs disques, donc contrôle le domaine. <strong>Niveau 1</strong> : SRV-FIC01, SRV-SAV01. <strong>Niveau 2</strong> : PC-SIE-012, l'imprimante.</li>
  <li>Exemple : <code>dupont</code> (utilisateur : messagerie, navigation, aucun droit d'administration) ; <code>adm.dupont</code> (niveau 1 : administration des serveurs, sans droits sur les contrôleurs de domaine) ; un compte de niveau 0 distinct, seul membre des Admins du domaine avec un second compte de secours, utilisé uniquement depuis le poste d'administration dédié ; un compte de niveau 2 membre de <code>GG_Helpdesk</code> pour les postes. Tous les comptes d'administration ont la MFA, un mot de passe différent et d'au moins 16 caractères.</li>
  <li>
    <ul>
      <li>a) <strong>Non</strong> : un compte de niveau 0 ne se connecte jamais à une machine de niveau inférieur. Il utilise <code>adm.dupont</code> (niveau 1).</li>
      <li>b) <strong>Oui</strong> : compte de niveau 2 sur une machine de niveau 2 ; la lecture du mot de passe LAPS est déléguée à <code>GG_Helpdesk</code> seul, journalisée, et le mot de passe est renouvelé après usage.</li>
      <li>c) <strong>Non</strong> : un compte de service ne doit jamais être Admins du domaine (cible du kerberoasting, et sa compromission donne le domaine). On lui accorde uniquement les droits nécessaires à la sauvegarde, idéalement sous forme de gMSA.</li>
      <li>d) <strong>Non</strong> : Protected Users ne convient pas aux comptes de service, que ses restrictions (NTLM refusé, pas de délégation, tickets de 4 heures) empêcheraient de fonctionner.</li>
    </ul>
  </li>
  <li>Par GPO, avec les droits d'ouverture de session « Interdire l'ouverture de session locale », « Interdire l'ouverture de session par les services Bureau à distance » et « Interdire l'accès à cet ordinateur à partir du réseau » : sur les postes, on y place les comptes de niveaux 0 et 1 ; sur les serveurs, les comptes de niveau 0. La règle ne repose plus sur la seule discipline.</li>
  <li>NTLM refusé (seul Kerberos est accepté, ce qui rend le pass-the-hash inopérant contre ces comptes), pas de mise en cache des identifiants, pas de délégation, tickets Kerberos de 4 heures. On y place les comptes d'administration après test.</li>
</ol>`
    },
    {
      titre: "Revue des comptes et procédure de départ",
      niveau: 3,
      enonce: `
<p>La revue semestrielle des comptes de Transports Durand donne les résultats suivants (extraits, exemple représentatif) :</p>
<pre class="terminal">PS&gt; Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object Enabled | Select-Object Name, SamAccountName, LastLogonDate

Name            SamAccountName LastLogonDate
----            -------------- -------------
Stagiaire Expl  stage.expl     12/03/2026 08:41:17
Test Migration  test.migr      02/09/2024 17:05:52
Karine Morel    k.morel        28/06/2026 18:12:03

PS&gt; Get-ADGroupMember -Identity "Admins du domaine" -Recursive | Select-Object Name, SamAccountName

Name              SamAccountName
----              --------------
Administrateur    Administrateur
Admin Dupont      adm.dupont
Test Migration    test.migr
Sauvegarde        svc-sauvegarde</pre>
<p>Informations complémentaires : le stage s'est terminé en mars ; Karine Morel est en congé maternité ; le compte « maintenance » du prestataire de tournées est utilisé par toute son équipe.</p>
<ol>
  <li>Pour chaque compte, décidez de l'action et de qui la valide.</li>
  <li>Marc Roux, du service Commercial, quitte l'entreprise le 30 novembre 2026 (ticket RH 2026-1184). Écrivez les commandes du jour de son départ, et listez les étapes qui ne relèvent pas de PowerShell.</li>
  <li>Le prestataire <code>presta.lefevre</code> intervient jusqu'au 31 mars 2027 inclus. Quelle commande et quelle date utilisez-vous ?</li>
  <li>Pourquoi désactiver plutôt que supprimer le compte de Marc Roux ? Pourquoi la désactivation dans l'AD ne suffit-elle pas si la messagerie est dans le cloud ?</li>
  <li>Quelle étape du cycle de vie explique le plus souvent les droits excessifs constatés en audit, et comment l'éviter ?</li>
</ol>`,
      correction: `
<ol>
  <li>
    <ul>
      <li><code>stage.expl</code> : stage terminé, <strong>désactiver</strong> immédiatement et déplacer dans <code>OU=Desactives</code> ; c'est un oubli de la procédure de départ, à signaler aux RH. Validation : responsable de l'Exploitation.</li>
      <li><code>test.migr</code> : compte de test, membre des Admins du domaine, inactif depuis 2024 : <strong>retirer des Admins du domaine et désactiver sur-le-champ</strong>, vérifier dans les journaux qu'il n'a pas été utilisé, puis le supprimer. C'est exactement le constat du cas réel du cours.</li>
      <li><code>k.morel</code> : absence légitime, le compte <strong>reste</strong> ; on peut le désactiver pendant le congé en accord avec les RH et la salariée, et le réactiver au retour. Validation : RH.</li>
      <li><code>svc-sauvegarde</code> dans les Admins du domaine : <strong>retirer</strong> et ne lui laisser que les droits nécessaires à la sauvegarde (gMSA si possible), après test d'une sauvegarde complète.</li>
      <li>Compte « maintenance » partagé : remplacer par des <strong>comptes nominatifs</strong> pour chaque intervenant, avec MFA et date d'expiration, puis désactiver le compte générique.</li>
      <li>Restent dans les Admins du domaine : <code>Administrateur</code> (compte intégré, mot de passe long au coffre) et le seul compte de niveau 0 du technicien ; <code>adm.dupont</code> devient un compte de niveau 1 selon le modèle de niveaux.</li>
    </ul>
  </li>
  <li>
<pre><code class="lang-powershell">Disable-ADAccount -Identity m.roux
Set-ADUser -Identity m.roux -Description "Départ le 30/11/2026 - ticket RH 2026-1184"
Get-ADPrincipalGroupMembership -Identity m.roux | Where-Object Name -ne "Utilisateurs du domaine" | ForEach-Object { Remove-ADGroupMember -Identity $_ -Members m.roux -Confirm:$false }
Get-ADUser -Identity m.roux | Move-ADObject -TargetPath "OU=Desactives,DC=ad,DC=durand-transports,DC=example"</code></pre>
  Hors PowerShell : révocation des sessions en cours et suppression des méthodes MFA dans le portail Entra ID, retrait des accès VPN et des applications métier (comptes locaux d'applications), transfert de la boîte aux lettres au responsable pour une durée définie, restitution et inventaire du matériel, changement des secrets partagés qu'il connaissait, liste de contrôle cochée et horodatée dans le ticket ; suppression du compte après le délai fixé.</li>
  <li><code>Set-ADAccountExpiration -Identity presta.lefevre -DateTime "2027-04-01"</code> : le compte expire le 1<sup>er</sup> avril à 0 h, donc après la dernière journée du 31 mars. Le format ISO évite toute ambiguïté de format de date.</li>
  <li>La suppression efface le <strong>SID</strong> : les journaux et les listes de droits n'affichent plus qu'un identifiant inconnu, et les données de l'utilisateur deviennent plus difficiles à récupérer. On désactive le jour J et on supprime après le délai prévu. Dans un environnement hybride, désactiver le compte local ne coupe pas immédiatement les sessions déjà ouvertes dans le cloud : il faut <strong>révoquer les sessions</strong> depuis le portail Entra ID.</li>
  <li>La <strong>mutation</strong> : on ajoute les groupes du nouveau service sans retirer ceux de l'ancien. On l'évite par un ticket RH à la date d'effet, le retrait systématique des anciens groupes et la validation des accès par le nouveau responsable ; la revue des comptes rattrape les oublis.</li>
</ol>`
    }
  ],
  quiz: {
    seuil: 70,
    questions: [
      { q: "Un mot de passe suivi d'une question secrète constitue-t-il une authentification multifacteur ?", choix: ["Oui, puisque deux éléments sont demandés à la suite", "Non, car les deux facteurs sont de la même catégorie", "Oui, si la question secrète est changée chaque année", "Non, car la MFA exige obligatoirement une donnée biométrique"], bonne: 1, explication: "La MFA combine au moins deux facteurs de catégories différentes (connaissance, possession, inhérence). Mot de passe et question secrète relèvent tous deux de la connaissance. La biométrie n'est pas obligatoire." },
      { q: "Une tentative de connexion échoue chaque heure sur chacun des comptes, depuis des adresses variées. De quelle attaque s'agit-il ?", choix: ["Pass-the-hash", "Kerberoasting", "Pulvérisation de mots de passe", "Force brute sur un seul compte"], bonne: 2, explication: "La pulvérisation essaie quelques mots de passe courants sur tous les comptes, lentement, pour rester sous le seuil de verrouillage. On la contre par une liste de mots de passe interdits, la MFA et la détection des échecs répartis." },
      { q: "Que recommande la révision 4 du NIST SP 800-63B pour un mot de passe utilisé seul ?", choix: ["8 caractères avec majuscule, chiffre et caractère spécial, changés tous les 90 jours", "12 caractères, avec obligation de mélanger quatre types de caractères", "Aucune longueur minimale si une liste de mots de passe interdits est utilisée", "Au moins 15 caractères, sans règle de composition ni rotation périodique"], bonne: 3, explication: "Le NIST impose 15 caractères pour un mot de passe seul (8 avec MFA), interdit les règles de composition et la rotation périodique, et exige la vérification contre une liste de mots de passe interdits." },
      { q: "Quelle est l'entropie approximative d'une phrase de passe de 7 mots tirés au hasard parmi 7 776 ?", choix: ["Environ 90 bits", "Environ 52 bits", "Environ 7 bits", "Environ 300 bits"], bonne: 0, explication: "7776^7 ≈ 1,7 × 10^27 combinaisons, soit environ 90 bits : au-dessus des 80 bits de la CNIL, et mémorisable. Ce calcul suppose un tirage réellement aléatoire." },
      { q: "Deux PSO s'appliquent à un même compte, de priorités 10 et 20. Que se passe-t-il ?", choix: ["Les deux s'appliquent et la règle la plus stricte de chacune est retenue", "La PSO de priorité 10 s'applique", "La PSO de priorité 20 s'applique, car c'est la plus élevée", "Aucune ne s'applique ; la Default Domain Policy reprend la main"], bonne: 1, explication: "Lorsqu'un compte est concerné par plusieurs PSO, celle dont la priorité a la plus petite valeur l'emporte, sans cumul des paramètres." },
      { q: "À quoi une PSO peut-elle être appliquée ?", choix: ["À une unité d'organisation", "Au domaine entier, en remplacement de la Default Domain Policy", "À un ordinateur ou à un groupe d'ordinateurs", "À des utilisateurs ou à des groupes globaux"], bonne: 3, explication: "Une stratégie de mot de passe affinée s'applique à des utilisateurs ou à des groupes globaux, jamais à une UO. On crée au besoin un groupe global pour la population visée." },
      { q: "Pourquoi un gestionnaire de mots de passe aide-t-il à repérer une page d'hameçonnage ?", choix: ["Il ne propose aucun remplissage sur un domaine différent", "Il analyse le contenu de la page avec un antivirus intégré", "Il bloque toutes les pages qui demandent un mot de passe", "Il affiche le certificat du site à chaque connexion"], bonne: 0, explication: "Le gestionnaire associe chaque mot de passe à l'adresse exacte du site : sur une fausse page hébergée sur un autre domaine, il ne propose rien, ce qui alerte l'utilisateur." },
      { q: "Pourquoi une clé FIDO2 résiste-t-elle à l'hameçonnage par relais (AiTM), contrairement à un code TOTP ?", choix: ["Parce que son code change toutes les 10 secondes au lieu de 30", "Parce qu'elle fonctionne sans connexion à Internet", "Parce que la signature inclut le domaine réellement visité", "Parce qu'elle chiffre le mot de passe avant son envoi"], bonne: 2, explication: "L'authentificateur signe un défi avec une clé propre au site, et le navigateur inclut le domaine visité dans les données signées : sur une fausse page, la signature ne correspond pas à ce qu'attend le vrai site. Un code recopié, lui, peut être relayé." },
      { q: "Quelle mesure Microsoft a-t-elle imposée en 2023 sur les notifications d'Authenticator contre la lassitude MFA ?", choix: ["La suppression complète des notifications au profit des codes SMS", "La correspondance de nombres", "Une limite d'une notification par jour et par utilisateur", "L'obligation d'utiliser une clé FIDO2 pour chaque approbation"], bonne: 1, explication: "Avec la correspondance de nombres, l'utilisateur doit taper le nombre affiché sur l'écran de connexion : il ne peut plus approuver à l'aveugle une demande qu'il n'a pas initiée." },
      { q: "Selon le modèle de niveaux, quel usage est interdit ?", choix: ["Un compte de niveau 0 qui ouvre une session sur un poste utilisateur", "Un compte de niveau 2 qui administre un poste utilisateur", "Un compte de niveau 0 qui administre un contrôleur de domaine depuis un poste d'administration dédié", "Un compte de niveau 1 qui administre un serveur de fichiers"], bonne: 0, explication: "Un compte de niveau N ne se connecte jamais à une machine de niveau inférieur : son empreinte pourrait y être volée. Les trois autres usages respectent le modèle." },
      { q: "Pourquoi ne faut-il pas placer un compte de service dans le groupe Protected Users ?", choix: ["Parce que ce groupe est réservé aux comptes d'ordinateur", "Parce que ce groupe impose l'utilisation de NTLM", "Parce que ses membres sont automatiquement désactivés après 4 heures", "Parce que ses restrictions (pas de NTLM, pas de délégation) l'empêcheraient de fonctionner"], bonne: 3, explication: "Protected Users refuse NTLM, interdit la délégation et la mise en cache, et limite les tickets à 4 heures : excellent pour les comptes d'administration, bloquant pour les comptes de service et d'ordinateur." },
      { q: "Le jour du départ d'un salarié, que fait-on de son compte AD ?", choix: ["On le supprime immédiatement pour libérer l'identifiant", "On change son mot de passe et on le laisse actif un mois", "On le désactive, on retire ses groupes et on le déplace dans l'UO des comptes désactivés", "On le renomme au nom de son remplaçant"], bonne: 2, explication: "La suppression efface le SID et rend illisibles journaux et droits ; on désactive le jour J, on retire les appartenances, on documente, puis on supprime après le délai fixé par la procédure." },
      { q: "Un prestataire intervient jusqu'au 31 mars 2027 inclus. Quelle commande prépare la fin de son accès ?", choix: ["Set-ADAccountExpiration -Identity presta.lefevre -DateTime \"2027-03-31\"", "Disable-ADAccount -Identity presta.lefevre -Date \"2027-04-01\"", "Set-ADUser -Identity presta.lefevre -Description \"fin 31/03\"", "Set-ADAccountExpiration -Identity presta.lefevre -DateTime \"2027-04-01\""], bonne: 3, explication: "Le compte expire à 0 h du jour indiqué : avec 2027-04-01, il reste utilisable toute la journée du 31 mars. Avec 2027-03-31, il expirerait dès le début de sa dernière journée. Disable-ADAccount n'a pas de paramètre de date." }
    ]
  },
  tp: {
    titre: "Politique de mots de passe, revue des comptes et procédure de départ dans l'AD du laboratoire",
    duree: "2 h 30",
    objectif: "Appliquer une stratégie de mot de passe affinée aux comptes d'administration, mesurer la force de phrases de passe avec un gestionnaire, réaliser une revue des comptes et dérouler les procédures de départ et d'expiration sur des comptes de test.",
    materiel: [
      "La VM SRV-DC01 (Windows Server 2025 évaluation) promue contrôleur du domaine ad.durand-transports.example lors du module m10, sur le réseau interne LAB",
      "La VM Windows 11 d'évaluation PC-SIE-012, jointe au domaine",
      "La VM SRV-LNX01 (Debian 13) pour la revue des comptes Linux",
      "KeePassXC (logiciel libre) installé sur PC-SIE-012 ou sur la machine hôte"
    ],
    etapes: [
      { titre: "Préparer les comptes de test", html: `
<p>Sur SRV-DC01, dans PowerShell en administrateur, créez l'UO des comptes désactivés et les comptes de test (mot de passe robuste de votre choix, saisi de façon interactive) :</p>
<pre><code class="lang-powershell">New-ADOrganizationalUnit -Name "Desactives" -Path "DC=ad,DC=durand-transports,DC=example"
$mdp = Read-Host -AsSecureString "Mot de passe des comptes de test"
New-ADUser -Name "Marc Roux" -SamAccountName m.roux -AccountPassword $mdp -Enabled $true
New-ADUser -Name "Prestataire Lefevre" -SamAccountName presta.lefevre -AccountPassword $mdp -Enabled $true
New-ADUser -Name "Test Migration" -SamAccountName test.migr -AccountPassword $mdp -Enabled $true -PasswordNeverExpires $true
New-ADGroup -Name "GG_Commercial" -GroupScope Global
Add-ADGroupMember -Identity "GG_Commercial" -Members m.roux
Add-ADGroupMember -Identity "Admins du domaine" -Members test.migr</code></pre>
<p>Le compte <code>test.migr</code> reproduit volontairement le défaut du cas réel du cours ; il sera traité à l'étape 4. Vérifiez aussi que <code>adm.dupont</code> existe (module m10) ; sinon, créez-le.</p>` },
      { titre: "Créer et vérifier la PSO des administrateurs", html: `
<pre><code class="lang-powershell">New-ADFineGrainedPasswordPolicy -Name "PSO-Administrateurs" -Precedence 10 -MinPasswordLength 16 -PasswordHistoryCount 24 -ComplexityEnabled $true -MaxPasswordAge "365.00:00:00" -MinPasswordAge "1.00:00:00" -LockoutThreshold 10 -LockoutDuration "00:15:00" -LockoutObservationWindow "00:15:00" -ReversibleEncryptionEnabled $false
Add-ADFineGrainedPasswordPolicySubject -Identity "PSO-Administrateurs" -Subjects "Admins du domaine"
Get-ADUserResultantPasswordPolicy -Identity test.migr
Get-ADUserResultantPasswordPolicy -Identity m.roux</code></pre>
<p>Comparez les deux résultats : la PSO s'applique au membre des Admins du domaine, pas à <code>m.roux</code>, soumis à la seule stratégie du domaine. Tentez ensuite de donner à <code>test.migr</code> un mot de passe de 12 caractères (<code>Set-ADAccountPassword -Identity test.migr -Reset</code>) et relevez le refus.</p>` },
      { titre: "Mesurer des phrases de passe avec KeePassXC", html: `
<p>Créez dans KeePassXC une base de test protégée par une phrase de passe. Dans le générateur, onglet des phrases de passe, générez une phrase de 5, puis 7 mots, et relevez l'entropie affichée. Faites de même pour un mot de passe aléatoire de 12 puis 16 caractères de tous types. Comparez avec les calculs de l'exercice 2. Saisissez enfin dans l'indicateur de force un mot de passe du type « Transports2026! » et commentez l'écart entre sa longueur et son évaluation.</p>` },
      { titre: "Réaliser la revue des comptes", html: `
<pre><code class="lang-powershell">Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object Enabled | Select-Object Name, SamAccountName, LastLogonDate
Get-ADGroupMember -Identity "Admins du domaine" -Recursive | Select-Object Name, SamAccountName
Get-ADUser -Filter 'PasswordNeverExpires -eq $true -and Enabled -eq $true' | Select-Object Name, SamAccountName
Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties ServicePrincipalName | Select-Object Name, ServicePrincipalName</code></pre>
<p>Les comptes tout juste créés, qui n'ont jamais ouvert de session, peuvent figurer dans la liste : <code>Search-ADAccount -AccountInactive</code> retient aussi les comptes dont <code>LastLogonDate</code> est vide ; on croise donc le résultat avec la date de création (propriété <code>whenCreated</code>). Traitez <code>test.migr</code> : retrait des Admins du domaine, désactivation, déplacement dans <code>OU=Desactives</code>. Notez que le compte <code>krbtgt</code> apparaît parmi les comptes à SPN : c'est normal, il ne s'agit pas d'un compte de service à corriger.</p>` },
      { titre: "Dérouler la procédure de départ de Marc Roux", html: `
<pre><code class="lang-powershell">Disable-ADAccount -Identity m.roux
Set-ADUser -Identity m.roux -Description "Départ le 30/11/2026 - ticket RH 2026-1184"
Get-ADPrincipalGroupMembership -Identity m.roux | Where-Object Name -ne "Utilisateurs du domaine" | ForEach-Object { Remove-ADGroupMember -Identity $_ -Members m.roux -Confirm:$false }
Get-ADUser -Identity m.roux | Move-ADObject -TargetPath "OU=Desactives,DC=ad,DC=durand-transports,DC=example"
Get-ADUser -Identity m.roux -Properties Description, MemberOf | Select-Object Enabled, DistinguishedName, Description, MemberOf</code></pre>
<p>Tentez une ouverture de session avec <code>m.roux</code> sur PC-SIE-012 et relevez le message. Rédigez la liste de contrôle complète du départ (étapes hors AD comprises : cloud, VPN, applications, messagerie, matériel, secrets partagés), comme si elle était jointe au ticket.</p>` },
      { titre: "Préparer l'expiration du compte prestataire", html: `
<pre><code class="lang-powershell">Set-ADAccountExpiration -Identity presta.lefevre -DateTime "2027-04-01"
Get-ADUser -Identity presta.lefevre -Properties AccountExpirationDate | Select-Object SamAccountName, AccountExpirationDate</code></pre>
<p>Vérifiez la date et l'heure affichées et justifiez le choix du 1<sup>er</sup> avril pour une mission qui se termine le 31 mars. Dans la console « Utilisateurs et ordinateurs Active Directory », retrouvez la même information dans l'onglet Compte.</p>` },
      { titre: "Revoir les comptes de SRV-LNX01", html: `
<pre><code class="lang-bash">getent passwd | awk -F: '$3 &gt;= 1000 &amp;&amp; $3 &lt; 65534 {print $1}'
getent group sudo
sudo find /home /root -name authorized_keys -exec ls -l {} &#92;; -exec cat {} &#92;;</code></pre>
<p>Pour chaque compte humain, chaque membre du groupe <code>sudo</code> et chaque clé SSH autorisée, notez le propriétaire et la justification. Une clé dont on ne connaît pas le propriétaire est retirée après vérification.</p>` },
      { titre: "Rédiger la synthèse", html: `
<p>Rédigez une page : politique de mots de passe retenue par type de compte (utilisateur, administration, service), résultat de la revue (constats, actions, validations attendues), procédure de départ sous forme de liste de contrôle, et trois mesures prioritaires pour la MFA à Transports Durand (accès depuis Internet, comptes d'administration, données sensibles).</p>` }
    ],
    verification: [
      "Get-ADUserResultantPasswordPolicy renvoie PSO-Administrateurs pour un membre des Admins du domaine et rien pour m.roux",
      "Un mot de passe de 12 caractères est refusé pour test.migr",
      "Les entropies relevées dans KeePassXC sont comparées aux calculs de l'exercice 2",
      "test.migr n'est plus membre des Admins du domaine, il est désactivé et placé dans OU=Desactives",
      "m.roux est désactivé, documenté, sans autre groupe que Utilisateurs du domaine, et l'ouverture de session échoue",
      "AccountExpirationDate de presta.lefevre correspond au 1er avril 2027",
      "La revue des comptes et des clés SSH de SRV-LNX01 est consignée"
    ],
    pourAllerPlusLoin: `
<p>Créez par GPO, liée à l'UO des postes, les restrictions « Interdire l'ouverture de session locale » et « Interdire l'ouverture de session par les services Bureau à distance » pour le groupe Admins du domaine, puis vérifiez qu'un compte de ce groupe ne peut plus ouvrir de session sur PC-SIE-012. Ajoutez ensuite un compte d'administration de test au groupe Protected Users et observez, avec <code>klist</code>, la durée de vie de ses tickets Kerberos.</p>`
  }
});
