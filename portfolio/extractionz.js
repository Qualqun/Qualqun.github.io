const video = (file, label, caption, start = 0) => ({
  type: "video", src: "../Asset/video/xuevfogbnkbsolhzdhvp.supabase.co/"+file+".mp4", label, caption, start
});
const image = (file, label, caption) => ({
  type: "image", src: "../Asset/external/cdn.prod.website-files.com/68305b58968b72b95622cfd9/"+file+".avif", label, caption
});

const chapters = [
  {
    id: "prototype", label: "Prototype",
    title: t("Deux joueurs, une horde", "Two players, one horde"),
    intro: t("Avant de commencer ce projet de troisième année, je n’avais encore abordé ni l’ECS ni le multijoueur en cours. J’avais besoin de me familiariser avec les deux avant de me lancer dans la production du FPS.", "Before this third-year project, I hadn’t studied ECS or multiplayer programming in class. I needed some hands-on experience with both before starting production on the FPS."),
    question: t("Étais-je capable de développer un jeu multijoueur avec l’ECS de Unity et Netcode for Entities ?", "Could I build a multiplayer game with Unity ECS and Netcode for Entities?"),
    body: t("Pour le vérifier, j’ai créé une démo technique dans laquelle je devais synchroniser deux joueurs poursuivis par une horde de zombies. J’ai utilisé les packages gratuits de Unity, dont Entities, Netcode for Entities, Multiplayer Center et Multiplayer Play Mode. Pour animer les zombies, j’ai choisi une approche hybride.", "To find out, I built a technical demo where I had to synchronize two players being chased by a horde of zombies. I used Unity’s free packages, including Entities, Netcode for Entities, Multiplayer Center and Multiplayer Play Mode. I chose a hybrid approach to animate the zombies."),
    detail: t("Pourquoi une animation hybride ?", "Why use hybrid animation?"),
    more: t("Nous ne pouvions pas utiliser de packages payants pour ce projet. J’ai donc gardé la simulation en ECS et utilisé des GameObjects pour jouer les animations des zombies.", "We couldn’t use paid packages on this project, so I kept the simulation in ECS and used GameObjects to play the zombie animations."),
    media: [
      video("Preprod",t("Démo","Demo"),t("Prototype de préproduction avec deux clients Unity côte à côte.","Preproduction prototype with two Unity clients side by side."),18),
      image("6838416720391b9d9224e3e2_DataSheet",t("Fiche du jeu","Game overview"),t("Plateforme, direction artistique et logiciels utilisés par l’équipe.","Platform, art direction and software used by the team."))
    ]
  },
  {
    id: "movement", label: t("Déplacements","Movement"),
    title: t("Du sprint à la glissade", "From sprint to slide"),
    intro: t("L’équipe avait besoin d’un personnage jouable très tôt. Je voulais aussi que la vitesse acquise en courant ait un effet sur le mouvement suivant.", "The team needed a playable character early. I also wanted the speed built up during a sprint to affect the next move."),
    question: t("Comment laisser la physique influencer les déplacements ?", "How could physics shape movement?"),
    body: t("En étudiant Titanfall et Half-Life 2, je me suis intéressé aux mouvements qui émergent des règles physiques. J’ai choisi la physique de Unity et séparé les contacts du corps et des pieds avec deux colliders. Leurs matériaux me permettent de régler la glisse au sol indépendamment de l’adhérence aux murs.", "Studying Titanfall and Half-Life 2 got me interested in movement that emerges from physics rules. I chose Unity physics and split the body and feet into two colliders. Their physics materials let me tune ground sliding independently of wall contact."),
    detail: t("Les états du contrôleur","Controller states"),
    more: t("Une machine à états finis distingue la marche, la course, le saut, l’escalade, l’accroupissement et la glissade. Je peux ainsi identifier l’action en cours même quand deux mouvements commencent au même endroit.", "A finite state machine separates walking, sprinting, jumping, climbing, crouching and sliding. This lets me identify the current action even when two moves start in the same position."),
    media: [video("PlayerController",t("Contrôleur","Controller"),t("La vitesse s’affiche en bas à gauche. La seconde caméra montre le corps du joueur.","Speed appears at the bottom left. A second camera shows the player’s body."))]
  },
  {
    id: "network", label: t("Réseau","Networking"),
    title: t("Du GameObject au réseau ECS","From GameObject to ECS"),
    intro: t("Mon contrôleur tournait dans un MonoBehaviour. J’ai relié le joueur local à une entité ECS et envoyé sa position au serveur via IInputComponentData. Le serveur recevait bien les données, mais les autres clients ne les voyaient pas.", "My controller ran in a MonoBehaviour. I linked the local player to an ECS entity and sent its position through IInputComponentData. The server received the data, but the other clients couldn’t see it."),
    question: t("Où rendre la position visible aux autres joueurs ?", "Where could I share the position with other players?"),
    body: t("Côté serveur, j’ai recopié la position reçue dans le LocalTransform de l’entité synchronisée. Les autres clients récupèrent alors la position via cette entité.", "On the server, I copied the incoming position into the synchronized entity’s LocalTransform. Other clients could then read the position through that entity."),
    steps: [t("Joueur local","Local player"),"IInputComponentData",t("Serveur","Server"),"LocalTransform",t("Autres clients","Other clients")],
    media: [
      video("SyncPlayer",t("Test réseau","Network test"),t("Le même déplacement vu par deux clients dans la scène de test.","The same movement seen by two clients in the test scene."),14),
      {type:"image", src:"../portfolio/ecs-sync.svg", label:t("Schéma ECS","ECS diagram"), caption:t("Le serveur copie la position de SyncPlayer dans LocalTransform pour la transmettre au second client.","The server copies the position from SyncPlayer to LocalTransform to replicate it to the second client.")}
    ]
  },
  {
    id: "mutants", label: t("IA des mutants","Mutant AI"),
    title: t("Répartir la simulation des mutants","Sharing the mutant simulation"),
    intro: t("Après plusieurs essais en ECS, nous avons choisi de garder le NavMesh de Unity pour les déplacements des mutants. Nous avons réservé l’ECS à leur synchronisation réseau.", "After several ECS experiments, we decided to keep Unity’s NavMesh for mutant movement and use ECS for network synchronization."),
    question: t("Qui contrôle quoi pendant la partie ?", "Who controls what during a match?"),
    body: t("Chaque client simule un groupe de mutants et transmet leur position et leur animation au serveur. J’ai repris le principe de synchronisation du joueur. Le serveur garde la main sur les points de vie pour limiter les échanges entre clients.", "Each client simulates a group of mutants and sends their positions and animations to the server. I reused the player synchronization approach. The server owns health values to limit traffic between clients."),
    detail: t("Quand un mutant se réveille-t-il ?","What wakes a mutant up?"),
    more: t("J’ai implémenté quatre états animés, de l’attente à la mort en passant par la course et l’attaque. Un mutant quitte l’attente s’il détecte un joueur devant lui, reçoit un tir ou si quelqu’un ramasse la matière noire. Dans ce dernier cas, toute la horde cible le porteur.", "I implemented four animated states covering idle, running, attacking and dying. A mutant wakes when it detects a player ahead, gets hit or someone picks up the dark matter. In the last case, the entire horde targets the carrier."),
    media: [
      video("SharedAuthority",t("Autorité","Authority"),t("Répartition des mutants entre les clients.","How mutants are distributed across clients.")),
      video("ZombiePaterns",t("Comportement","Behavior"),t("Réaction des mutants en jeu, du repérage du joueur à l’attaque.","Mutant behavior in game, from spotting the player to attacking.")),
      image("683a472f018d16b74112aceb_ZombieInfo",t("Portées","Ranges"),t("Visualisation des seuils de détection, d’attaque et de désengagement.","Detection, attack and disengagement thresholds.")),
      image("683a47328ab2b6e9ce314a82_ZombieInfoInspector",t("Réglages","Settings"),t("Paramètres de l’IA dans l’inspecteur Unity.","AI parameters in the Unity Inspector."))
    ]
  },
  {
    id: "spawn", label: t("Outil de spawn","Spawn tool"),
    title: t("Régler la horde salle par salle","Tuning the horde room by room"),
    intro: t("Les graphistes voulaient contrôler la densité de mutants dans chaque salle de la carte. Sur un niveau de cette taille, ils avaient besoin de voir directement où leurs réglages s’appliquaient.", "The artists wanted to control mutant density in each room. On a level this large, they needed to see where their settings applied."),
    question: t("Comment donner la main aux graphistes dans Unity ?", "How could artists tune spawns directly in Unity?"),
    body: t("J’ai développé un outil qui associe une zone d’influence à une salle. Chaque zone contient trois sous-zones. Les graphistes ajustent les rayons et les taux d’apparition dans l’inspecteur et voient les volumes colorés directement dans la scène.", "I built a tool that assigns an influence zone to a room. Each zone has three subzones. Artists adjust radii and spawn rates in the Inspector and see the colored volumes directly in the scene."),
    media: [
      video("ToolSpawn",t("Démo","Demo"),t("Utilisation de l’outil dans l’éditeur Unity.","Using the tool in the Unity editor.")),
      image("683afa1bccfefd2127b88d7b_HierarchySpawnTool",t("Salles","Rooms"),t("Les salles du niveau dans la hiérarchie.","Level rooms in the hierarchy.")),
      image("683afa273d46fbe84344b046_InspectorSpawnTool",t("Zones","Zones"),t("Réglages des trois sous-zones dans l’inspecteur.","Inspector settings for the three subzones.")),
      image("683afa111b3190fc20af2bb7_HierarchySpawnInfoTool",t("Données","Data"),t("Données d’apparition associées à la zone.","Spawn data associated with the zone.")),
      image("683afe39de0a388c0c02a42e_ToolSpawnResult",t("Résultat","Result"),t("Vue d’ensemble des zones sur la carte.","Overview of the level’s spawn zones."))
    ]
  },
  {
    id: "combat", label: "Combat",
    title: t("Vérifier un impact malgré la latence","Checking hits under latency"),
    intro: t("Les deux joueurs ne voient pas toujours la même scène au même instant. Je voulais éviter qu’un joueur à couvert perde des points de vie pour un impact qu’il ne pouvait pas voir sur son écran.", "Two players don’t always see the same scene at the same instant. I wanted to avoid a player losing health behind cover because of a hit they couldn’t see on their screen."),
    question: t("Quelle vue doit faire foi ?", "Which view should decide the hit?"),
    body: t("Dans notre prototype, le joueur touché gère ses propres points de vie. Le premier client envoie l’identifiant de la cible, l’origine et la direction du tir au serveur. Celui-ci transmet ces données au second client, qui rejoue le tir avec un raycast et applique les dégâts seulement si l’impact se confirme localement.", "In our prototype, the receiving player owns their health. The first client sends the target ID, origin and direction to the server. It forwards them to the second client, which repeats the raycast and applies damage only if the hit is confirmed locally."),
    detail: t("Pourquoi les mutants suivent une autre règle","Why mutants follow a different rule"),
    steps: [t("Impact détecté","Hit detected"),t("Relais serveur","Server relay"),t("Raycast local","Local raycast"),t("Dégâts si confirmé","Damage if confirmed")],
    more: t("Un mutant n’a pas de point de vue local à prendre en compte. Si un joueur tire sur un mutant et que celui-ci survit à un tir qui aurait dû le tuer, c’est le tireur qui risque d’être frustré. J’ai donc choisi le chemin le plus direct. Le serveur gère les points de vie du mutant. Le client lui envoie une RPC avec l’entité touchée et un indicateur d’impact à la tête. À zéro point de vie, le serveur détruit l’entité. Le MonoBehaviour détecte la rupture du lien, joue l’animation de mort puis lance le shader de disparition.", "A mutant has no local viewpoint to account for. If a mutant survives what should have been a lethal shot, the shooter is the one who gets frustrated. I chose the most direct approach. The server manages the mutant’s health. A client sends an RPC containing the entity and a headshot flag. At zero health, the server destroys the entity. The MonoBehaviour detects the lost reference, plays the death animation and triggers the dissolve shader."),
    media: [
      {type:"image",src:"../portfolio/dissolve.svg",label:t("Vue d’ensemble","Overview"),caption:t("Shader de disparition des mutants. Ce schéma simplifié montre comment le matériau et la dissolution alimentent le même bloc Fragment.","Mutant dissolve shader. This simplified diagram shows how the material and dissolve branches feed the same Fragment block.")},
      image("683b63c375049f49f11beca8_Shader1",t("01 · Matériau","01 · Material"),t("Les textures définissent la couleur, les normales et l’aspect métallique du mutant. Le canal alpha de la Metal Map module la valeur de Smoothness.","The textures define the mutant’s color, normals and metallic response. The Metal Map’s alpha channel modulates Smoothness.")),
      image("683b63c953773d988109fac7_Shader2",t("02 · Dissolution","02 · Dissolve"),t("J’ajoute Amount au bruit pour faire varier le seuil de découpe des pixels. La comparaison pilote l’émission du liseré coloré au bord de la zone qui disparaît.","I add Amount to the noise to vary the alpha clip threshold. The comparison controls the glowing edge along the dissolving surface."))
    ]
  },
  {
    id: "objective", label: t("Objectif","Objective"),
    title: t("Un objectif, six points de vue","One objective, six viewpoints"),
    intro: t("Au ramassage, l’objet disparaît du sol et apparaît sur le dos du porteur. Le HUD indique où extraire la matière noire ou défendre la zone. Toute la horde change de cible.", "On pickup, the item disappears from the ground and appears on the carrier’s back. The HUD shows where to extract or defend. The entire horde switches targets."),
    question: t("Comment garder un état commun à tous les joueurs ?", "How do all players share the same state?"),
    body: t("Le serveur crée une seule entité avec un FlagComponent. Quand un joueur demande le ramassage, le serveur vérifie le changement d’état, identifie le porteur et diffuse son entité aux clients. Au dépôt, il leur envoie la position et la rotation de l’objet.", "The server creates a single entity with a FlagComponent. On pickup, the server checks the state change, identifies the carrier and broadcasts their entity to clients. On drop, it sends the item’s position and rotation."),
    detail: t("Du ramassage à la victoire","From pickup to victory"),
    more: t("J’avais appelé l’objet « drapeau » avant de connaître son apparence finale. Chaque personnage a sa propre copie visuelle dans sa hiérarchie. Les clients activent uniquement celle du porteur. Un autre système vérifie sa position et son équipe avant d’annoncer la victoire par RPC.", "I called the item a flag before we had the final art. Each character has a visual copy in its hierarchy. Clients enable only the carrier’s copy. A separate system checks the carrier’s position and team before announcing the win via RPC."),
    code: listings[0], codeTitle: "FlagComponent · RPC · FlagSystem",
    media: [
      image("683bb5f9ac2fe38f7ebb6c3a_TakeObjective",t("Ramassage","Pickup"),t("La matière noire dans le niveau.","Dark matter in the level.")),
      image("683bb6bd2036809168186455_PlayerObjective",t("Porteur","Carrier"),t("L’objet sur le dos du personnage.","The item attached to the character’s back.")),
      { ...image("683bb5e7ae45c6b7337a4f65_HUDObjective","HUD",t("Le repère entouré en rouge indique où se rendre.","The marker circled in red shows where to go.")), highlight:true },
      image("683bb602fc75e080b8934ea8_Win",t("Victoire","Victory"),t("Fin de partie après l’extraction.","Match end after extraction.")),
      image("683bb6f2ac2fe38f7ebbea13_ObjectiveInteraction",t("Hiérarchie","Hierarchy"),t("Hiérarchie de l’objet au sol dans Unity.","Hierarchy of the ground item in Unity."))
    ]
  },
  {
    id: "sessions", label: "Sessions",
    title: t("Héberger plusieurs parties","Hosting concurrent matches"),
    intro: t("J’ai d’abord suivi l’exemple de gestion des sessions de Unity Multiplayer Services. Avec cette première implémentation, je n’arrivais pas à héberger plusieurs parties en parallèle.", "I started with the session example from Unity Multiplayer Services. My first implementation didn’t let me host matches in parallel the way I needed."),
    question: t("Comment isoler chaque partie sans perdre le lobby ?", "How could I isolate matches while keeping the lobby?"),
    body: t("En lisant ClientServerBootstrap, j’ai repéré comment Unity crée un monde serveur. J’ai repris cette fonction pour créer un monde par partie. Le serveur principal associe l’identifiant de session à un port et dirige les joueurs du même lobby vers le même monde.", "Reading ClientServerBootstrap showed me how Unity creates a server world. I reused that function to create one world per match. The main server maps each session ID to a port and routes players from the same lobby to the same world."),
    detail: t("À la fin d’une partie","When a match ends"),
    more: t("Les joueurs se reconnectent au serveur principal. J’ai conservé le système de lobby de Unity pour qu’ils puissent se retrouver facilement. J’ai aussi développé un outil de chargement asynchrone de plusieurs scènes.", "Players reconnect to the main server. I kept Unity’s lobby system so they could find each other easily. I also built a tool to load multiple scenes asynchronously."),
    code: listings.slice(1).join("\n\n"), codeTitle: t("Sessions multijoueurs","Multiplayer sessions"),
    media: [video("MultiplayerSession",t("Architecture","Architecture"),t("Du lobby Unity à une instance de partie.","From the Unity lobby to a match instance."))]
  }
];
