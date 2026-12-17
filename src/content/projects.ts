import type { SkillId } from "./skills";
import type { Localized } from "./types";

export type ProjectImage = { src: string; alt: Localized; width: number; height: number };
export type ProjectVideo = { src: string; title: Localized; description: Localized };
export type CinematicCover = { src: string; width: number; height: number };
export type ProjectLink = { label: Localized; href: string; kind: "github" | "demo" | "video" | "data" };

export type Project = {
  slug: string;
  title: string;
  category: Localized;
  year: string;
  summary: Localized;
  award?: Localized;
  featured: boolean;
  /** Tech tags, language-neutral. */
  tags: string[];
  skills: SkillId[];
  role: Localized;
  /** Two or three words for the Selected Work meta column (featured projects). */
  roleShort?: Localized;
  context: Localized;
  approach: Localized[];
  results: Localized[];
  cinematic?: CinematicCover;
  images: ProjectImage[];
  videos?: ProjectVideo[];
  links?: ProjectLink[];
};

export function projectCover(p: Project) {
  return p.cinematic ?? p.images[0];
}

export const projects: Project[] = [
  {
    slug: "prisme",
    title: "PRISME",
    category: { fr: "Hackathon KPMG · Études de marché sourcées", en: "KPMG hackathon · Source-backed market research" },
    year: "2026",
    award: { fr: "1ers de la track · 3es au général", en: "1st in track · 3rd overall" },
    featured: true,
    tags: ["Agents IA", "ColPali", "Validation humaine"],
    skills: ["llm", "rag", "agents-ia"],
    summary: {
      fr: "Un prototype d’étude de marché qui remonte de chaque constat au passage du document qui le justifie.",
      en: "A market research prototype that traces each finding back to the passage that supports it.",
    },
    roleShort: { fr: "Vérification des constats & pitch", en: "Evidence review & pitch" },
    role: {
      fr: "Projet réalisé avec Bruno Da Silva Lopes et Orehn Ansellem, sans chef de projet désigné. Lors de la finale, j’ai présenté le module de vérification des constats et expliqué les hypothèses de coût du prototype.",
      en: "Built with Bruno Da Silva Lopes and Orehn Ansellem, without a designated team lead. At the final, I presented the evidence review module and explained the prototype’s cost assumptions.",
    },
    context: {
      fr: "Le défi Make AI Happen de KPMG : accélérer la production d’études de marché sans perdre la trace des chiffres ni la validation de l’expert.",
      en: "KPMG’s Make AI Happen challenge: speed up market research while keeping figures traceable and experts in control.",
    },
    approach: [
      { fr: "Cadrer : l’expert précise la question et valide le périmètre avant la collecte.", en: "Scope: the expert refines the question and approves the scope before collection." },
      { fr: "Sourcer : le prototype repère des passages dans les rapports publics, y compris les tableaux et graphiques.", en: "Retrieve: the prototype finds passages in public reports, including tables and charts." },
      { fr: "Vérifier : les constats sont comparés et contestés à partir des preuves. L’expert tranche et valide l’étude.", en: "Verify: findings are compared and challenged against the evidence. The expert makes the final call and signs off." },
    ],
    results: [
      { fr: "1re place sur la track Études et analyses de marché", en: "1st place in the Market Research and Analysis track" },
      { fr: "3e place au classement général de Make AI Happen", en: "3rd overall at Make AI Happen" },
    ],
    images: [
      { src: "/projects/prisme/equipe.jpg", alt: { fr: "L’équipe PRISME lors de la remise des prix KPMG", en: "The PRISME team at the KPMG awards ceremony" }, width: 1200, height: 800 },
    ],
    videos: [
      { src: "/projects/prisme/demo-prism.mp4", title: { fr: "Démo du prototype", en: "Prototype demo" }, description: { fr: "29 s · De la question de départ à l’étude sourcée", en: "29 sec · From the initial question to a source-backed study" } },
      { src: "/projects/prisme/video-fin.mp4", title: { fr: "Le film PRISME", en: "The PRISME film" }, description: { fr: "1 min 08 · Le parcours présenté lors de la finale", en: "1 min 08 sec · The workflow presented at the final" } },
    ],
  },
  {
    slug: "brasserie-de-tahiti",
    title: "Brasserie de Tahiti",
    category: { fr: "Stage · 5 applications métiers", en: "Internship · 5 business apps" },
    year: "2026",
    featured: true,
    summary: {
      fr: "Huit semaines pour livrer cinq outils métiers : RAG sur plus de 16 000 pages, 19 tableaux de bord, extraction IA de contrats PDF et 22 000 entrées reprises.",
      en: "Eight weeks to ship five business tools: RAG over 16,000+ pages, 19 dashboards, AI extraction of PDF contracts and 22,000 entries migrated.",
    },
    tags: ["RAG", "LLM", "BI", "Dashboards", "ITSM", "Excel → App"],
    skills: ["rag", "llm", "recueil-besoins", "reprise-donnees", "gestion-droits", "tests-utilisateurs", "dashboards"],
    roleShort: { fr: "Développeur applications & IA", en: "Apps & AI developer" },
    role: {
      fr: "Stagiaire développeur d'applications métiers : recueil des besoins, modélisation des données, développement, reprise des historiques, gestion des droits, contrôles de cohérence, tests utilisateurs et préparation du déploiement.",
      en: "Business-application developer intern: requirements gathering, data modelling, development, legacy data migration, access management, consistency checks, user testing and deployment preparation.",
    },
    context: {
      fr: "Les équipes travaillaient avec des sources hétérogènes : documents internes, historiques Excel, données financières et procédures terrain. Chaque application devait respecter les rôles métier, reprendre l'existant et rester compréhensible par des utilisateurs non techniques.",
      en: "Teams worked with heterogeneous sources: internal documents, Excel histories, financial data and field procedures. Each application had to respect business roles, migrate the existing data and stay understandable for non-technical users.",
    },
    approach: [
      {
        fr: "Data Hub & Omni : couche sémantique, environ 50 corrections de modèles, 19 tableaux de bord et recherche RAG sur plus de 16 000 pages documentaires.",
        en: "Data Hub & Omni: semantic layer, around 50 model fixes, 19 dashboards and RAG search over 16,000+ pages of documentation.",
      },
      {
        fr: "GestioPro : gestion des investissements avec 9 statuts, 7 rôles, budgets multi-devises, plus de 200 contrôles et une dizaine d'exports.",
        en: "GestioPro: investment management with 9 statuses, 7 roles, multi-currency budgets, 200+ checks and about ten exports.",
      },
      {
        fr: "Flotte & carburant : 26 feuilles Excel remplacées, 150 véhicules suivis, dix ans d'historique repris dont 22 000 entrées carburant, environ 400 anomalies détectées.",
        en: "Fleet & fuel: 26 Excel sheets replaced, 150 vehicles tracked, ten years of history migrated including 22,000 fuel entries, around 400 anomalies detected.",
      },
      {
        fr: "HSE : six types de permis de travail et 17 formulaires dynamiques adaptés aux opérations terrain.",
        en: "HSE: six types of work permits and 17 dynamic forms adapted to field operations.",
      },
      {
        fr: "Pilotage DSI : intégration ITSM, extraction assistée par IA des contrats PDF et espace de documentation interne.",
        en: "IT management: ITSM integration, AI-assisted extraction of PDF contracts and an internal documentation space.",
      },
    ],
    results: [
      { fr: "5 applications livrées en 8 semaines", en: "5 applications shipped in 8 weeks" },
      { fr: "Recherche RAG sur plus de 16 000 pages", en: "RAG search over 16,000+ pages" },
      { fr: "19 tableaux de bord, environ 50 corrections de modèles", en: "19 dashboards, around 50 model fixes" },
      { fr: "22 000 entrées reprises, environ 400 anomalies détectées", en: "22,000 entries migrated, around 400 anomalies detected" },
      { fr: "26 feuilles Excel remplacées, 150 véhicules suivis", en: "26 Excel sheets replaced, 150 vehicles tracked" },
      { fr: "Plus de 200 contrôles, 7 rôles, 9 statuts, 17 formulaires dynamiques", en: "200+ checks, 7 roles, 9 statuses, 17 dynamic forms" },
    ],
    images: [
      {
        src: "/projects/brasserie-de-tahiti/photo-tahiti.jpg",
        alt: { fr: "Vue de Tahiti et de l’océan au coucher du soleil depuis une terrasse", en: "View of Tahiti and the ocean at sunset from a terrace" },
        width: 1206,
        height: 678,
      },
      {
        src: "/projects/brasserie-de-tahiti/cover.webp",
        alt: { fr: "Maquette d'un tableau de bord Brasserie de Tahiti : pages indexées, tableaux de bord, entrées reprises", en: "Mock-up of a Brasserie de Tahiti dashboard: indexed pages, dashboards, migrated entries" },
        width: 1600,
        height: 1000,
      },
      {
        src: "/projects/brasserie-de-tahiti/logo.webp",
        alt: { fr: "Logo de la Brasserie de Tahiti", en: "Brasserie de Tahiti logo" },
        width: 894,
        height: 630,
      },
      {
        src: "/projects/brasserie-de-tahiti/ambiance-dashboards.webp",
        alt: { fr: "Illustration : tableaux de bord sur un ordinateur portable face au lagon au coucher du soleil", en: "Illustration: dashboards on a laptop facing the lagoon at sunset" },
        width: 2400,
        height: 1340,
      },
      {
        src: "/projects/brasserie-de-tahiti/ambiance-flotte.webp",
        alt: { fr: "Illustration : camions de livraison garés sous les palmiers au crépuscule", en: "Illustration: delivery trucks parked under palm trees at dusk" },
        width: 2000,
        height: 1116,
      },
    ],
  },
  {
    slug: "nami",
    title: "Nami",
    category: { fr: "Hackathon H Company × 42AI · Agent computer use", en: "H Company × 42AI hackathon · Computer-use agent" },
    year: "2026",
    featured: true,
    summary: {
      fr: "Un agent de voyage vocal qui remplit les formulaires officiels dans un Chrome visible et s'arrête toujours avant le paiement. Construit en 36 heures, Paris, 7 et 8 novembre 2026.",
      en: "A voice travel agent that fills official forms in a visible Chrome and always stops before payment. Built in 36 hours, Paris, 7–8 November 2026.",
    },
    tags: ["Next.js 16", "React 19", "TypeScript", "H Agents API", "CDP", "Gladia", "Linkup", "zod", "vitest"],
    skills: ["computer-use", "agents-ia", "prompt-engineering", "llm", "nextjs", "react"],
    roleShort: { fr: "Lead agent computer use", en: "Computer-use agent lead" },
    role: {
      fr: "Responsable de l'agent H (computer use) dans une équipe de quatre : création et suivi des sessions, consignes et conditions d'arrêt, pont vers le navigateur local, module Vol et banc de démo sur mon Mac.",
      en: "Owner of the H (computer-use) agent in a team of four: session creation and tracking, instructions and stop conditions, bridge to the local browser, Flight module and the demo bench on my Mac.",
    },
    context: {
      fr: "Un voyage lointain, c'est surtout des papiers : pour Bali, un visa électronique, une carte d'arrivée et une taxe touristique sur trois sites officiels, entourés de sites miroirs qui font payer des formulaires gratuits. Le hackathon H Company × 42AI portait sur les agents « computer use » : des IA qui observent un écran et agissent par clics et saisies.",
      en: "A long-haul trip is mostly paperwork: for Bali, an e-visa, an arrival card and a tourist tax on three official websites, surrounded by copycat sites charging for free forms. The H Company × 42AI hackathon focused on computer-use agents: AIs that observe a screen and act through clicks and typing.",
    },
    approach: [
      {
        fr: "L'utilisateur parle comme à un concierge. Nami comprend la demande, déduit les papiers nécessaires, retrouve le passeport sur l'ordinateur et le lit avec un modèle de vision, MRZ vérifiée.",
        en: "The user talks to Nami like a concierge. Nami understands the request, infers the required papers, finds the passport on the computer and reads it with a vision model, MRZ verified.",
      },
      {
        fr: "Un agent H pilote un Chrome dédié par le port de débogage (CDP) : il remplit le visa e-VOA puis la carte d'arrivée, et cherche un vol réel sur Google Flights. Le dépôt de fichiers et les menus fragiles passent par des outils personnalisés servis par Nami.",
        en: "An H agent drives a dedicated Chrome through the debug port (CDP): it fills the e-VOA visa then the arrival card, and looks up a real flight on Google Flights. File uploads and fragile menus go through custom tools served by Nami.",
      },
      {
        fr: "Les garde-fous sont dans le code, pas dans la bonne volonté de l'agent : domaine officiel obligatoire, boutons interdits (Submit, Pay, Sign in…), contenu des pages traité comme non fiable, arrêt par construction avant tout envoi ou paiement.",
        en: "Guardrails live in code, not in the agent's goodwill: official domain only, forbidden buttons (Submit, Pay, Sign in…), page content treated as untrusted, stop by design before any submission or payment.",
      },
      {
        fr: "Robustesse quand l'API H ralentit : réessai, relance automatique d'une session muette au bout de 45 s, libération locale du navigateur, repli de modèle. Chaque correction rejouée en réel avec des scripts.",
        en: "Robustness when the H API slows down: retry, automatic restart of a silent session after 45 s, local browser release, model fallback. Every fix replayed for real with scripts.",
      },
    ],
    results: [
      { fr: "Visa e-VOA : menus, passeport et photo déposés, arrêt à l'étape 1 sans clic humain (60 à 125 s)", en: "e-VOA visa: menus, passport and photo uploaded, stopped at step 1 with no human click (60 to 125 s)" },
      { fr: "Carte d'arrivée remplie, arrêt avant Submit ; vols réels lus en 13 s, page de réservation en 27 s", en: "Arrival card filled, stopped before Submit; real flights read in 13 s, booking page reached in 27 s" },
      { fr: "Environ 0,09 $ par session de visa", en: "Around $0.09 per visa session" },
      { fr: "Équipe : ~117 PR fusionnées, 1 018 tests vitest, lint et build verts au rendu", en: "Team: ~117 merged PRs, 1,018 vitest tests, lint and build green at submission" },
      { fr: "Parcours complet à la voix démontré sur mon Mac la nuit du 7 au 8 novembre", en: "Full voice journey demonstrated on my Mac on the night of 7–8 November" },
    ],
    images: [
      {
        src: "/projects/nami/photo-hackathon.jpg",
        alt: { fr: "Participants en discussion au hackathon H Company × 42AI, photo © H Company", en: "Participants talking at the H Company × 42AI hackathon, photo © H Company" },
        width: 1600,
        height: 1067,
      },
      {
        src: "/projects/nami/cover.webp",
        alt: { fr: "Porte balinaise face à la mer au lever du soleil, fond du panneau Nami", en: "Balinese gate facing the sea at sunrise, background of the Nami panel" },
        width: 900,
        height: 1598,
      },
      {
        src: "/projects/nami/ambiance-passeport.webp",
        alt: { fr: "Illustration : passeport et carte d'embarquement sur un bureau, sous une lampe chaude", en: "Illustration: passport and boarding pass on a desk under a warm lamp" },
        width: 2400,
        height: 1340,
      },
      {
        src: "/projects/nami/ambiance-bali.webp",
        alt: { fr: "Illustration : rizières en terrasses de Bali au lever du soleil, un petit avion dans le ciel", en: "Illustration: Bali rice terraces at sunrise with a small plane in the sky" },
        width: 2000,
        height: 1116,
      },
    ],
    links: [{ label: { fr: "Code sur GitHub", en: "Code on GitHub" }, href: "https://github.com/llecalvez-dotcom/nami", kind: "github" }],
  },
  {
    slug: "european-ai-championship",
    title: "European AI Championship Paris",
    category: { fr: "Hackathon CISPA × Fraunhofer AISEC · Sécurité de l'IA", en: "CISPA × Fraunhofer AISEC hackathon · AI security" },
    year: "2026",
    featured: true,
    award: { fr: "10e sur 44 équipes au classement public", en: "10th of 44 teams on the public leaderboard" },
    summary: {
      fr: "Trois épreuves de recherche en sécurité de l'IA en moins de 24 heures : faire oublier des images à un modèle, localiser des filigranes invisibles et reconnaître quel modèle se cache derrière une API. Epitech Paris, 21 et 22 novembre 2026.",
      en: "Three AI-security research challenges in under 24 hours: make a model forget images, locate invisible watermarks and recognise which model hides behind an API. Epitech Paris, 21–22 November 2026.",
    },
    tags: ["PyTorch", "ViT-B/16", "DINOv2", "Distillation", "JURECA · 4× A100", "Slurm", "Hugging Face", "Devin", "Claude", "Codex"],
    skills: ["python", "llm", "agents-ia", "prompt-engineering"],
    roleShort: { fr: "Lead Unlearning", en: "Unlearning lead" },
    role: {
      fr: "Responsable de l'épreuve Unlearning dans une équipe de trois, avec Orehn et Bruno : stratégie, lancement et suivi des entraînements avec des agents de code (Devin, Claude, Codex), vérification et envoi des soumissions, dont le record final.",
      en: "Owner of the Unlearning challenge in a team of three, with Orehn and Bruno: strategy, launching and monitoring training runs with coding agents (Devin, Claude, Codex), checking and sending submissions, including the final record.",
    },
    context: {
      fr: "Organisé par CISPA et Fraunhofer AISEC avec PoC Innovation, l'European AI Championship a fait étape à Epitech Paris, avec une keynote de Pierre Fernandez (Meta) et 10 000 € pour la première place. Trois épreuves autour de la traçabilité de l'IA, chacune avec son classement : Unlearning, Watermark Localisation et Model Equality, sur les GPU du supercalculateur JURECA.",
      en: "Organised by CISPA and Fraunhofer AISEC with PoC Innovation, the European AI Championship stopped at Epitech Paris, with a keynote by Pierre Fernandez (Meta) and €10,000 for first place. Three challenges around AI traceability, each with its own leaderboard: Unlearning, Watermark Localisation and Model Equality, on GPUs of the JURECA supercomputer.",
    },
    approach: [
      {
        fr: "Unlearning : un classifieur ViT-B/16 devait se comporter comme s'il n'avait jamais vu 3 500 images, sans perdre sa précision sur le reste (score nul sous 70 %). Pour chaque image, on calcule ce que prédisent des « enseignants » entraînés sans elle (cibles hors-pli, DINOv2), puis on affine les 6 derniers blocs du modèle vers ces cibles, en le gardant proche de l'original sur des images de contrôle.",
        en: "Unlearning: a ViT-B/16 classifier had to behave as if it had never seen 3,500 images, without losing accuracy on the rest (score zero below 70%). For each image we compute what \"teachers\" trained without it predict (out-of-fold targets, DINOv2), then fine-tune the model's last 6 blocks towards those targets while keeping it close to the original on control images.",
      },
      {
        fr: "Chaque candidat était vérifié avant envoi : précision estimée d'au moins 75 %, robustesse sur images recadrées et bruitées, poids validés (clés, formes, float32) et empreinte SHA-256 identique entre JURECA, mon Mac et la VM. Un verrou et un délai de 10 minutes partagés évitaient les envois en double entre trois personnes et leurs agents.",
        en: "Every candidate was checked before submission: estimated accuracy of at least 75%, robustness on cropped and noisy images, validated weights (keys, shapes, float32) and an identical SHA-256 on JURECA, my Mac and the VM. A shared lock and 10-minute cooldown prevented double submissions between three people and their agents.",
      },
      {
        fr: "Watermark Localisation : deux approches complémentaires. Une recherche sans entraînement du rectangle qui décode le mieux le message avec le décodeur officiel, et des réseaux de segmentation affinés pour chaque méthode de marquage (PixelSeal, TrustMark, StegaStamp), tout validé sur les vraies images.",
        en: "Watermark Localisation: two complementary approaches. A training-free search for the rectangle that best decodes the message with the official decoder, and segmentation networks fine-tuned per watermarking method (PixelSeal, TrustMark, StegaStamp), all validated on the real images.",
      },
      {
        fr: "Model Equality : un simulateur local avec des modèles ouverts (Llama 3.2, Qwen 2.5, SmolLM2), leurs versions quantifiées, LoRA et distillées, pour mettre au point les questions et la règle de décision avant de dépenser le vrai budget de 100 réponses par API.",
        en: "Model Equality: a local simulator with open models (Llama 3.2, Qwen 2.5, SmolLM2) and their quantised, LoRA and distilled variants, to design the queries and the decision rule before spending the real budget of 100 answers per API.",
      },
      {
        fr: "Un seul nœud de 4 GPU A100 pour toute l'équipe : une file de tâches par GPU, alimentée jour et nuit par des agents de code qui lançaient, suivaient et documentaient les expériences.",
        en: "A single 4× A100 node for the whole team: one job queue per GPU, fed day and night by coding agents that launched, monitored and documented the experiments.",
      },
    ],
    results: [
      { fr: "10e sur 44 équipes au classement public général (0,78)", en: "10th of 44 teams on the overall public leaderboard (0.78)" },
      { fr: "Model Equality : 1,00, score parfait", en: "Model Equality: 1.00, a perfect score" },
      { fr: "Watermark Localisation : 0,76", en: "Watermark Localisation: 0.76" },
      { fr: "Unlearning : de 0,005 à 0,2642 en une nuit, record final reçu à 11 h 58, deux minutes avant la fermeture", en: "Unlearning: from 0.005 to 0.2642 overnight, final record received at 11:58, two minutes before closing" },
      { fr: "Leçon : nos mesures locales ne prédisaient pas le score officiel, seule la mesure réelle tranche", en: "Lesson: our local metrics did not predict the official score; only real measurement settles it" },
      { fr: "Scores sur la partie publique ; le classement final sur la partie cachée n'a pas été publié", en: "Scores on the public split; the final ranking on the hidden split has not been published" },
    ],
    cinematic: { src: "/projects/european-ai-championship/cinematic.webp", width: 2400, height: 1340 },
    images: [
      {
        src: "/projects/european-ai-championship/cover.webp",
        alt: {
          fr: "Classement public : Model Equality 1,00, Watermark Localisation 0,76 et Unlearning 0,2642, 10e sur 44 équipes",
          en: "Public leaderboard: Model Equality 1.00, Watermark Localisation 0.76 and Unlearning 0.2642, 10th of 44 teams",
        },
        width: 900,
        height: 1598,
      },
      {
        src: "/projects/european-ai-championship/challenges.webp",
        alt: {
          fr: "Trois épreuves de sécurité de l'IA : Unlearning, localisation de filigranes et Model Equality",
          en: "Three AI-security challenges: Unlearning, watermark localisation and Model Equality",
        },
        width: 2400,
        height: 1340,
      },
    ],
    links: [{ label: { fr: "Code sur GitHub", en: "Code on GitHub" }, href: "https://github.com/ccochod-source/euroai-championship-paris-2026", kind: "github" }],
  },
  {
    slug: "hackathon-payfit",
    title: "Hackathon PayFit",
    category: { fr: "Hackathon · Rédaction assistée paie & RH", en: "Hackathon · AI-assisted payroll & HR writing" },
    year: "2026",
    featured: true,
    award: { fr: "1er prix · Hackathon PayFit", en: "1st prize · PayFit hackathon" },
    summary: {
      fr: "Une plateforme de rédaction assistée pour la paie et les RH : agents Dust (EEAT, SEO, garde-fous juridiques), interface React, démo sur Vercel. 1er prix en équipe.",
      en: "An assisted-writing platform for payroll and HR: Dust agents (EEAT, SEO, legal guardrails), React interface, demo on Vercel. 1st prize as a team.",
    },
    tags: ["Dust", "React", "Vercel", "LLM", "SEO", "MCP"],
    skills: ["dust", "agents-ia", "prompt-engineering", "llm", "react", "vercel"],
    roleShort: { fr: "Agents IA & démo produit", en: "AI agents & product demo" },
    role: {
      fr: "Conception des parcours d'agents et des consignes, intégration par API, structuration de la démo produit et narration de la valeur : qualité et vitesse face à la rédaction manuelle.",
      en: "Design of the agent flows and instructions, API integration, structure of the product demo and value narrative: quality and speed versus manual writing.",
    },
    context: {
      fr: "Hackathon organisé avec PayFit : produire des articles sérieux sur la paie et les RH, un domaine où le fond juridique est sensible et où le référencement exige structure, cohérence et sources plutôt que du texte générique.",
      en: "Hackathon organised with PayFit: produce serious articles on payroll and HR, a field where legal content is sensitive and where search ranking demands structure, consistency and sources rather than generic text.",
    },
    approach: [
      {
        fr: "Des agents orchestrés sur Dust se répartissent les rôles : un agent créateur rédige un article structuré de 800 à 1 500 mots à partir d'un brief, un agent législatif vérifie la conformité au droit du travail français et liste les corrections, un agent EEAT contrôle expertise et sources.",
        en: "Agents orchestrated on Dust share the work: a creator agent writes a structured 800–1,500-word article from a brief, a legal agent checks compliance with French labour law and lists corrections, an EEAT agent reviews expertise and sources.",
      },
      {
        fr: "Génération et contrôle restent des étapes distinctes : un humain relit avant toute mise en ligne.",
        en: "Generation and review stay separate steps: a human reads before anything goes live.",
      },
      {
        fr: "Interface React pour la recherche et la génération, déploiement d'une démo sur Vercel, deck de soutenance.",
        en: "React interface for search and generation, demo deployed on Vercel, pitch deck.",
      },
    ],
    results: [
      { fr: "1er prix du hackathon, en équipe", en: "1st prize of the hackathon, as a team" },
      { fr: "Démonstration fonctionnelle lors de la soutenance", en: "Working demo during the final pitch" },
      { fr: "Articles structurés, relisibles par un humain avant publication", en: "Structured articles, reviewable by a human before publication" },
    ],
    images: [
      {
        src: "/projects/hackathon-payfit/photo-hackathon.jpg",
        alt: { fr: "Photo de groupe devant l’écran du hackathon PayFit", en: "Group photo in front of the PayFit hackathon screen" },
        width: 2048,
        height: 1150,
      },
      {
        src: "/projects/hackathon-payfit/cover.webp",
        alt: { fr: "Première diapositive de la soutenance PayFit", en: "First slide of the PayFit pitch" },
        width: 1024,
        height: 579,
      },
      {
        src: "/projects/hackathon-payfit/agent-legislatif.webp",
        alt: { fr: "Diapositive présentant l'agent législatif", en: "Slide presenting the legal agent" },
        width: 1600,
        height: 900,
      },
      {
        src: "/projects/hackathon-payfit/agent-createur.webp",
        alt: { fr: "Diapositive présentant l'agent créateur", en: "Slide presenting the creator agent" },
        width: 1600,
        height: 900,
      },
      {
        src: "/projects/hackathon-payfit/ambiance-equipe.webp",
        alt: { fr: "Illustration : une équipe d'étudiants en pleine session de hackathon, ordinateurs et post-it sur la table", en: "Illustration: a student team mid-hackathon, laptops and sticky notes on the table" },
        width: 2400,
        height: 1191,
      },
      {
        src: "/projects/hackathon-payfit/ambiance-paie.webp",
        alt: { fr: "Illustration : bulletins de paie annotés à vérifier à côté d'un ordinateur portable", en: "Illustration: annotated payslips waiting to be checked next to a laptop" },
        width: 2400,
        height: 1610,
      },
    ],
    links: [{ label: { fr: "Voir la démo", en: "See the demo" }, href: "https://payfit-pied.vercel.app", kind: "demo" }],
  },
  {
    slug: "hackathon-mirakl",
    title: "Hackathon Mirakl",
    category: { fr: "Hackathon · Prospection automatisée par IA", en: "Hackathon · AI-automated prospecting" },
    year: "2026",
    featured: true,
    award: { fr: "1er du cas d'usage · Hackathon Mirakl", en: "1st in the use-case track · Mirakl hackathon" },
    summary: {
      fr: "Une chaîne complète de prospection : collecte, enrichissement des prospects, e-mails personnalisés par IA générative et suivi des campagnes. 1er sur le cas d'usage, 2e au général.",
      en: "An end-to-end prospecting pipeline: collection, lead enrichment, AI-generated personalised e-mails and campaign tracking. 1st on the use case, 2nd overall.",
    },
    tags: ["n8n", "OpenAI API", "Brevo", "Slack", "Scraping", "Vercel"],
    skills: ["llm", "agents-ia", "openai-api", "n8n-make", "vercel", "dashboards"],
    roleShort: { fr: "Pipeline data → IA", en: "Data → AI pipeline" },
    role: {
      fr: "Co-conception en équipe du pipeline données → texte, de la démo et du récit pour le jury, côté métier comme côté technique.",
      en: "Co-design, as a team, of the data → text pipeline, the demo and the story for the jury, on both the business and technical sides.",
    },
    context: {
      fr: "Hackathon Eugenia School autour d'un défi Mirakl : industrialiser une prospection sortante sans sacrifier la personnalisation, à partir de données accessibles et d'IA générative.",
      en: "Eugenia School hackathon around a Mirakl challenge: scale outbound prospecting without sacrificing personalisation, using accessible data and generative AI.",
    },
    approach: [
      {
        fr: "Collecte et nettoyage des signaux, enrichissement des prospects, puis génération de plusieurs variantes d'e-mails par l'IA à partir du contexte vendeur et marketplace, dans des workflows n8n.",
        en: "Collect and clean signals, enrich leads, then let the AI generate several e-mail variants from the seller and marketplace context, inside n8n workflows.",
      },
      {
        fr: "Suivi des campagnes relié aux événements Brevo (ouvertures, clics, réponses, échecs) avec notification Slack dès qu'un prospect se montre intéressé.",
        en: "Campaign tracking wired to Brevo events (opens, clicks, replies, bounces) with a Slack notification as soon as a lead shows interest.",
      },
      {
        fr: "Un tableau de bord de campagnes déployé sur Vercel et un pitch pour raconter le produit : une démo cliquable, pas seulement un script.",
        en: "A campaign dashboard deployed on Vercel and a pitch to tell the product story: a clickable demo, not just a script.",
      },
    ],
    results: [
      { fr: "1er sur le cas d'usage, 2e au classement général", en: "1st on the use case, 2nd overall" },
      { fr: "Accès API OpenAI d'une valeur annoncée de 5 000 €", en: "OpenAI API access with an announced value of €5,000" },
      { fr: "Tableau de bord en ligne et workflows de bout en bout", en: "Live dashboard and end-to-end workflows" },
    ],
    images: [
      {
        src: "/projects/hackathon-mirakl/photo-hackathon.jpg",
        alt: { fr: "Photo de groupe au hackathon Mirakl", en: "Group photo at the Mirakl hackathon" },
        width: 2048,
        height: 1150,
      },
      {
        src: "/projects/hackathon-mirakl/cover.webp",
        alt: { fr: "Illustration : vendeur, marketplace et message personnalisé reliés par l'IA", en: "Illustration: seller, marketplace and personalised message linked by AI" },
        width: 1600,
        height: 900,
      },
      {
        src: "/projects/hackathon-mirakl/workflow-emails.webp",
        alt: { fr: "Workflow n8n de génération d'e-mails : chargement du contexte, préparation IA, enregistrement et mise à jour du statut", en: "n8n e-mail generation workflow: context loading, AI preparation, saving and status update" },
        width: 1600,
        height: 640,
      },
      {
        src: "/projects/hackathon-mirakl/workflow-suivi.webp",
        alt: { fr: "Workflow n8n de suivi Brevo : réception des événements, mise à jour du prospect et notification Slack", en: "n8n Brevo tracking workflow: event reception, lead update and Slack notification" },
        width: 1600,
        height: 584,
      },
      {
        src: "/projects/hackathon-mirakl/ambiance-reseau.webp",
        alt: { fr: "Illustration : réseau de points lumineux reliés, comme une carte de prospects", en: "Illustration: a network of glowing connected points, like a map of prospects" },
        width: 2400,
        height: 1340,
      },
      {
        src: "/projects/hackathon-mirakl/ambiance-emails.webp",
        alt: { fr: "Illustration : une pile d'enveloppes qui s'envolent en particules dorées, image des e-mails envoyés automatiquement", en: "Illustration: a stack of envelopes flying off in golden particles, a picture of automated emails" },
        width: 2400,
        height: 1340,
      },
    ],
    links: [{ label: { fr: "Voir le tableau de bord", en: "See the dashboard" }, href: "https://mirakl.vercel.app", kind: "demo" }],
  },
  {
    slug: "ecrire-son-livre",
    title: "Écrire son livre",
    category: { fr: "Application client · IA éditoriale", en: "Client app · Editorial AI" },
    year: "2026",
    featured: false,
    summary: {
      fr: "Une application privée qui transforme des idées racontées à l'oral en manuscrit structuré : transcription, vérification factuelle, assistant contextualisé et export Word.",
      en: "A private app that turns spoken ideas into a structured manuscript: transcription, fact-checking, context-aware assistant and Word export.",
    },
    tags: ["Speech-to-text", "LLM", "DOCX"],
    skills: ["llm", "prompt-engineering"],
    role: {
      fr: "Conception du parcours d'écriture, structuration des données du manuscrit, intégration des fonctions d'IA, développement de l'interface privée et génération de l'export DOCX. Projet mené avec Cochod Elevate.",
      en: "Design of the writing flow, structure of the manuscript data, integration of the AI features, development of the private interface and DOCX export. Delivered through Cochod Elevate.",
    },
    context: {
      fr: "L'écriture longue est freinée par la page blanche, la dispersion des notes et le temps nécessaire pour reprendre chaque passage. Le projet devait faciliter la production sans uniformiser la voix de l'autrice.",
      en: "Long-form writing is slowed by the blank page, scattered notes and the time needed to rework each passage. The project had to ease production without flattening the author's voice.",
    },
    approach: [
      {
        fr: "Le parcours commence par l'enregistrement audio et la transcription, dans le même espace.",
        en: "The flow starts with audio recording and transcription, in the same workspace.",
      },
      {
        fr: "Les contenus sont ensuite organisés progressivement dans le manuscrit, corrigés et retravaillés. Correction et vérification factuelle restent des étapes séparées.",
        en: "Content is then progressively organised into the manuscript, corrected and reworked. Proofreading and fact-checking stay separate steps.",
      },
      {
        fr: "Un assistant conserve le contexte du livre pour répondre sans tout réexpliquer ; un export Word permet de poursuivre hors de l'outil.",
        en: "An assistant keeps the book's context to answer without re-explaining everything; a Word export lets the author continue outside the tool.",
      },
    ],
    results: [
      { fr: "Un espace unique qui relie parole, transcription, édition et export", en: "A single space linking speech, transcription, editing and export" },
      { fr: "Le premier résultat de l'IA n'est jamais présenté comme un texte définitif", en: "The AI's first draft is never presented as final text" },
      { fr: "Export DOCX exploitable", en: "Usable DOCX export" },
    ],
    images: [
      {
        src: "/projects/ecrire-son-livre/cover.webp",
        alt: { fr: "Visuel éditorial : un livre ouvert, un micro et une onde sonore", en: "Editorial visual: an open book, a microphone and a sound wave" },
        width: 1600,
        height: 900,
      },
    ],
  },
  {
    slug: "hackathon-essec",
    title: "Secure Horizons",
    category: { fr: "Hackathon ESSEC · Sécurité des agents IA", en: "ESSEC hackathon · AI-agent security" },
    year: "2026",
    featured: false,
    summary: {
      fr: "36 heures sur la sécurité des agents IA et le contrôle humain, avec des mentors KPMG : un copilote SOC pour enquêter sur les incidents impliquant des agents compromis.",
      en: "36 hours on AI-agent security and human oversight, with KPMG mentors: a SOC copilot to investigate incidents involving compromised agents.",
    },
    tags: ["Python", "Next.js", "Supabase", "PostgreSQL", "OpenAI API", "RAG"],
    skills: ["agents-ia", "rag", "openai-api", "python", "nextjs", "supabase"],
    role: {
      fr: "Chef de projet : répartition du travail, cadrage du parcours, arbitrages pendant 36 heures et restitution devant les mentors KPMG.",
      en: "Project lead: task allocation, scoping of the user journey, trade-offs over 36 hours and presentation to the KPMG mentors.",
    },
    context: {
      fr: "Hackathon ESSEC Secure Horizons : comment garder la main sur des agents IA qui exécutent des outils, et enquêter quand l'un d'eux est compromis ?",
      en: "ESSEC Secure Horizons hackathon: how to keep control over AI agents that run tools, and investigate when one is compromised?",
    },
    approach: [
      {
        fr: "Une interface d'enquête (TRACE) reliée à un assistant RAG sur Supabase et à un pipeline de défense en Python.",
        en: "An investigation interface (TRACE) wired to a RAG assistant on Supabase and a Python defence pipeline.",
      },
      {
        fr: "Une passerelle qui trace les conversations des agents, un coffre, des leurres et un contrôle des paquets installés ; les suspensions d'outils sont appliquées après approbation humaine.",
        en: "A gateway that traces agent conversations, a vault, decoys and an audit of installed packages; tool suspensions are applied after human approval.",
      },
    ],
    results: [
      { fr: "Prototype de bout en bout : question → RAG → traces → incidents → confinement", en: "End-to-end prototype: question → RAG → traces → incidents → containment" },
      { fr: "Tests Python et build front-end au vert", en: "Python tests passing, front-end build green" },
    ],
    images: [
      {
        src: "/projects/hackathon-essec/cover.webp",
        alt: { fr: "Maquette de l'interface TRACE : centre de contrôle, enquête et agents", en: "Mock-up of the TRACE interface: control centre, investigation and agents" },
        width: 1536,
        height: 1024,
      },
    ],
    links: [{ label: { fr: "Code sur GitHub", en: "Code on GitHub" }, href: "https://github.com/ccochod-source/secure-horizons-soc", kind: "github" }],
  },
  {
    slug: "bizroast",
    title: "Bizroast",
    category: { fr: "SaaS · Analyse business par IA", en: "SaaS · AI business analysis" },
    year: "2026",
    featured: false,
    summary: {
      fr: "Un prototype qui challenge une idée d'entreprise : marché, risques, modèle économique, décision Go/No-Go argumentée et mentor IA qui garde le contexte du rapport.",
      en: "A prototype that challenges a business idea: market, risks, business model, reasoned Go/No-Go decision and an AI mentor that keeps the report's context.",
    },
    tags: ["LLM", "SaaS", "Prototype"],
    skills: ["llm", "prompt-engineering"],
    role: {
      fr: "Définition du parcours, structuration du rapport, conception des critères d'analyse, prototypage de l'interface et du mentor contextualisé.",
      en: "Definition of the flow, structure of the report, design of the analysis criteria, prototyping of the interface and the context-aware mentor.",
    },
    context: {
      fr: "Les porteurs de projet obtiennent facilement des réponses encourageantes, rarement une critique structurée de leurs hypothèses, de leurs risques et de leur modèle économique.",
      en: "Founders easily get encouraging answers, rarely a structured critique of their assumptions, risks and business model.",
    },
    approach: [
      {
        fr: "L'analyse est organisée autour du besoin, du marché, de la concurrence, des risques et de la monétisation ; la sortie comprend une décision Go/No-Go, les hypothèses à tester et un plan de MVP.",
        en: "The analysis is organised around need, market, competition, risks and monetisation; the output includes a Go/No-Go decision, the assumptions to test and an MVP plan.",
      },
      {
        fr: "Un mentor IA conserve le contexte du rapport pour répondre aux questions suivantes sans recommencer l'analyse.",
        en: "An AI mentor keeps the report's context to answer follow-up questions without redoing the analysis.",
      },
    ],
    results: [
      { fr: "Un concept produit cohérent et un prototype pour évaluer le ton critique et l'utilité des recommandations", en: "A coherent product concept and a prototype to assess the critical tone and usefulness of the recommendations" },
    ],
    images: [
      {
        src: "/projects/bizroast/cover.webp",
        alt: { fr: "Visuel éditorial Bizroast : rapport, graphiques et tampon Go / No-Go", en: "Bizroast editorial visual: report, charts and Go / No-Go stamp" },
        width: 1600,
        height: 900,
      },
    ],
  },
  {
    slug: "ping-pang",
    title: "Ping Pang",
    category: { fr: "Architecture data · Sport", en: "Data architecture · Sport" },
    year: "2026",
    featured: false,
    summary: {
      fr: "Deux applications de suivi des entraînements et de classement pour le tennis de table, créées en équipe : architecture Supabase, imports multi-sources et moteur Glicko-2 testé.",
      en: "Two training-tracking and ranking apps for table tennis, built as a team: Supabase architecture, multi-source imports and a tested Glicko-2 engine.",
    },
    tags: ["Supabase", "Glicko-2", "TypeScript"],
    skills: ["supabase", "reprise-donnees", "gestion-droits"],
    role: {
      fr: "Modélisation du schéma, identifiants et déduplication des joueurs, règles de sécurité, préparation des imports et validation du moteur de classement.",
      en: "Schema modelling, player identifiers and deduplication, security rules, import preparation and validation of the ranking engine.",
    },
    context: {
      fr: "Les données viennent de plusieurs sources et ne désignent pas toujours les joueurs de la même façon. Il fallait une base fiable avant d'ajouter les fonctions visibles.",
      en: "Data comes from several sources that don't always name players the same way. A reliable base was needed before adding visible features.",
    },
    approach: [
      {
        fr: "Une architecture Supabase partagée par les applications d'entraînement et de classement ; les imports sont normalisés avant rapprochement avec les profils.",
        en: "A Supabase architecture shared by the training and ranking apps; imports are normalised before matching with profiles.",
      },
      {
        fr: "Le moteur Glicko-2 est isolé et testé pour des calculs reproductibles ; les règles de sécurité limitent accès et modifications selon le rôle.",
        en: "The Glicko-2 engine is isolated and tested for reproducible results; security rules restrict access and edits by role.",
      },
    ],
    results: [
      { fr: "Une fondation commune pour les joueurs, les matchs et les classements", en: "A shared foundation for players, matches and rankings" },
    ],
    images: [
      {
        src: "/projects/ping-pang/cover.webp",
        alt: { fr: "Visuel Ping Pang × Alliance Nîmes Montpellier", en: "Ping Pang × Alliance Nîmes Montpellier visual" },
        width: 718,
        height: 404,
      },
    ],
    links: [{ label: { fr: "Base de données sur GitHub", en: "Database on GitHub" }, href: "https://github.com/ccochod-source/bdd_pingpang", kind: "github" }],
  },
  {
    slug: "auralife",
    title: "Auralife",
    category: { fr: "Site client · Administration & automatisation", en: "Client website · Admin & automation" },
    year: "2026",
    featured: true,
    summary: {
      fr: "Un site en production pour une activité d'accompagnement : blog administrable, témoignages, messages, réglages centralisés et demande d'avis automatique après rendez-vous.",
      en: "A live website for a coaching business: editable blog, testimonials, messages, central settings and an automatic review request after each appointment.",
    },
    tags: ["CMS", "Make", "Webhooks"],
    skills: ["n8n-make", "recueil-besoins"],
    roleShort: { fr: "Produit & développement", en: "Product & development" },
    role: {
      fr: "Cadrage du besoin, organisation des contenus, conception des parcours public et administrateur, développement, automatisations et mise en ligne.",
      en: "Scoping, content organisation, design of the public and admin flows, development, automations and launch.",
    },
    context: {
      fr: "Le besoin dépassait une page vitrine : centraliser services, articles, témoignages, demandes reçues et réglages dans une interface cohérente, sans dépendre d'un développeur pour chaque modification.",
      en: "The need went beyond a showcase page: centralise services, articles, testimonials, incoming requests and settings in one coherent interface, without depending on a developer for every change.",
    },
    approach: [
      {
        fr: "Site public, blog administrable et parcours de contact ; une administration pour gérer articles, témoignages, messages et réglages.",
        en: "Public site, editable blog and contact flow; an admin area to manage articles, testimonials, messages and settings.",
      },
      {
        fr: "Une automatisation envoie une demande d'avis après chaque rendez-vous.",
        en: "An automation sends a review request after each appointment.",
      },
    ],
    results: [
      { fr: "Site en production, modifiable par la cliente", en: "Live in production, editable by the client" },
    ],
    images: [
      {
        src: "/projects/auralife/cover.webp",
        alt: { fr: "Page d'accueil du site Auralife", en: "Auralife website home page" },
        width: 1600,
        height: 953,
      },
      {
        src: "/projects/auralife/ambiance-avis.webp",
        alt: { fr: "Illustration : un client consulte des avis cinq étoiles sur son téléphone", en: "Illustration: a client reading five-star reviews on a phone" },
        width: 2400,
        height: 1340,
      },
      {
        src: "/projects/auralife/ambiance-carnet.webp",
        alt: { fr: "Illustration : tisane fumante et carnet ouvert dans la lumière dorée du soir", en: "Illustration: steaming herbal tea and an open notebook in golden evening light" },
        width: 2400,
        height: 1340,
      },
    ],
    cinematic: { src: "/projects/auralife/cinematic.webp", width: 2400, height: 1340 },
    links: [{ label: { fr: "Visiter Auralife", en: "Visit Auralife" }, href: "https://auralife.fr", kind: "demo" }],
  },
  {
    slug: "eugeniagram",
    title: "Eugeniagram",
    category: { fr: "Projet étudiant · Réseau social de portfolios", en: "Student project · Portfolio social network" },
    year: "2025",
    featured: false,
    summary: {
      fr: "Un fil social de portfolios pour les étudiants : publications de projets, navigation type fil d'actualité et vitrine collective pour l'école et les recruteurs.",
      en: "A social feed of portfolios for students: project posts, feed-style navigation and a collective showcase for the school and recruiters.",
    },
    tags: ["React", "UX"],
    skills: ["react"],
    role: {
      fr: "Participation à la conception produit et à l'expérience utilisateur sur un MVP orienté clarté plutôt qu'accumulation de fonctions.",
      en: "Contribution to product design and user experience on an MVP focused on clarity rather than feature count.",
    },
    context: {
      fr: "Les réalisations étudiantes sont éparpillées (PDF, drive, réseaux personnels) : difficile pour une école de porter une image unifiée, et pour un recruteur de parcourir un parcours cohérent.",
      en: "Student work is scattered (PDFs, drives, personal networks): hard for a school to present a unified image, and for a recruiter to browse a coherent path.",
    },
    approach: [
      {
        fr: "Cartes projet (visuel, titre, contexte, lien), parcours de publication et de découverte, attention au mobile et aux parcours de compte.",
        en: "Project cards (visual, title, context, link), publishing and discovery flows, attention to mobile and account flows.",
      },
    ],
    results: [{ fr: "Un MVP démontré en vidéo", en: "An MVP demonstrated on video" }],
    images: [
      {
        src: "/projects/eugeniagram/cover.webp",
        alt: { fr: "Maquette d'Eugeniagram : fil de publications de projets", en: "Eugeniagram mock-up: feed of project posts" },
        width: 1600,
        height: 900,
      },
    ],
  },
  {
    slug: "ar-plate",
    title: "AR Plate",
    category: { fr: "Étude de marché · FoodTech", en: "Market study · FoodTech" },
    year: "2026",
    featured: false,
    summary: {
      fr: "Étude de marché d'un service IA d'amélioration de photos culinaires pour les restaurateurs : 8 entretiens, 4 hypothèses testées, 5 risques classés avant tout développement.",
      en: "Market study for an AI service improving food photos for restaurants: 8 interviews, 4 hypotheses tested, 5 risks ranked before any development.",
    },
    tags: ["FoodTech", "Interviews", "MVP"],
    skills: ["recueil-besoins", "tests-utilisateurs"],
    role: {
      fr: "Guide d'entretien, conduite et synthèse des échanges, analyse des objections et du prix, transformation des résultats en prochaines expériences.",
      en: "Interview guide, running and summarising the conversations, analysis of objections and pricing, turning results into next experiments.",
    },
    context: {
      fr: "De meilleures photos peuvent-elles créer assez de valeur pour qu'un restaurant adopte et paie un service dédié, sans rendre les plats artificiels ni alourdir le travail de l'équipe ?",
      en: "Can better photos create enough value for a restaurant to adopt and pay for a dedicated service, without making dishes look artificial or adding work for the team?",
    },
    approach: [
      {
        fr: "Huit entretiens avec des restaurateurs pour tester quatre hypothèses : qualité des photos existantes, usages livraison et réseaux sociaux, objections face à la retouche, sensibilité au prix.",
        en: "Eight interviews with restaurant owners to test four hypotheses: quality of existing photos, delivery and social media usage, objections to retouching, price sensitivity.",
      },
      {
        fr: "Cinq risques principaux classés pour préparer un pilote.",
        en: "Five main risks ranked to prepare a pilot.",
      },
    ],
    results: [
      { fr: "Une lecture structurée du marché et un plan de pilote avant développement", en: "A structured reading of the market and a pilot plan before development" },
    ],
    images: [
      {
        src: "/projects/ar-plate/cover.webp",
        alt: { fr: "Visuel éditorial AR Plate", en: "AR Plate editorial visual" },
        width: 1600,
        height: 900,
      },
    ],
  },
  {
    slug: "omi",
    title: "Omi",
    category: { fr: "Produit · Organisation familiale", en: "Product · Family organisation" },
    year: "2026",
    featured: false,
    summary: {
      fr: "Concept d'application pour répartir les tâches familiales, organiser les plannings, préparer les repas et envoyer des rappels, avec un travail sur l'acquisition et la fidélisation.",
      en: "App concept to share family chores, organise schedules, plan meals and send reminders, with work on acquisition and retention.",
    },
    tags: ["B2C", "MVP", "Branding"],
    skills: ["recueil-besoins"],
    role: {
      fr: "Cadrage du problème, définition des utilisateurs, priorisation des fonctions et première stratégie de mise sur le marché.",
      en: "Problem framing, user definition, feature prioritisation and a first go-to-market strategy.",
    },
    context: {
      fr: "Tâches, rendez-vous, repas et rappels sont dispersés entre plusieurs applications ou restent dans la tête d'une seule personne. Le problème est la fragmentation et la difficulté à faire participer toute la famille.",
      en: "Chores, appointments, meals and reminders are scattered across apps or stay in one person's head. The problem is fragmentation and getting the whole family involved.",
    },
    approach: [
      {
        fr: "Omi réunit missions, plannings, repas, messages et rappels ; le travail couvre aussi l'identité de marque, le positionnement B2C et les canaux d'acquisition.",
        en: "Omi gathers missions, schedules, meals, messages and reminders; the work also covers brand identity, B2C positioning and acquisition channels.",
      },
    ],
    results: [
      { fr: "Exploration produit : parcours et approche marketing définis, service non commercialisé", en: "Product exploration: flows and marketing approach defined, service not launched" },
    ],
    images: [
      {
        src: "/projects/omi/cover.webp",
        alt: { fr: "Logo Omi : une maison souriante", en: "Omi logo: a smiling house" },
        width: 1600,
        height: 900,
      },
      {
        src: "/projects/omi/presentation.webp",
        alt: { fr: "Support de présentation Omi : missions, planning, messages, notifications", en: "Omi presentation deck: missions, planning, messages, notifications" },
        width: 1600,
        height: 900,
      },
    ],
  },
  {
    slug: "analyse-accidentologie",
    title: "Analyse Accidentologie",
    category: { fr: "Étude de données · Sécurité routière", en: "Data study · Road safety" },
    year: "2025",
    featured: false,
    summary: {
      fr: "Exploration géographique de l'accidentologie française (base BAAC 2024) avec comparaison métropole / outre-mer et restitution lisible pour un décideur.",
      en: "Geographic exploration of French road accidents (BAAC 2024 database) comparing mainland and overseas territories, delivered in a decision-maker-friendly format.",
    },
    tags: ["BAAC", "Google Sheets", "Data viz"],
    skills: ["dashboards"],
    role: {
      fr: "Construction des indicateurs, choix d'agrégats prudents, rédaction d'un récit chiffré vérifiable et tableaux annexes sous Sheets.",
      en: "Building the indicators, choosing cautious aggregates, writing a verifiable quantified story and annex tables in Sheets.",
    },
    context: {
      fr: "La sécurité routière varie fortement selon les territoires ; les séries nationales masquent des écarts structurels entre métropole et outre-mer.",
      en: "Road safety varies widely across territories; national series hide structural gaps between mainland France and overseas territories.",
    },
    approach: [
      {
        fr: "Analyses territoriales à partir du BAAC 2024, croisées avec quelques corrélats (densité urbaine, profil géographique) lorsque défendables.",
        en: "Territorial analyses based on BAAC 2024, cross-checked with a few correlates (urban density, geography) where defensible.",
      },
    ],
    results: [
      { fr: "Un taux de tués environ 5,7 fois plus élevé outre-mer qu'en métropole selon les calculs documentés", en: "A fatality rate around 5.7 times higher overseas than in mainland France according to the documented calculations" },
    ],
    images: [
      {
        src: "/projects/analyse-accidentologie/cover.webp",
        alt: { fr: "Première diapositive : analyse géographique et territoriale de l'accidentologie", en: "First slide: geographic and territorial analysis of road accidents" },
        width: 1600,
        height: 877,
      },
      {
        src: "/projects/analyse-accidentologie/donnees.webp",
        alt: { fr: "Diapositive présentant les données BAAC utilisées", en: "Slide presenting the BAAC data used" },
        width: 1600,
        height: 900,
      },
    ],
    links: [
      { label: { fr: "Voir les données", en: "See the data" }, href: "https://docs.google.com/spreadsheets/d/1JZKTVJMfaLkBYb8Slpvts0pnSDhyRS8baDxn33wMP68/edit?usp=sharing", kind: "data" },
    ],
  },
];

/** Display order of the Selected Work section; featured projects missing here go last. */
const FEATURED_ORDER = ["prisme", "hackathon-payfit", "hackathon-mirakl", "brasserie-de-tahiti", "auralife", "european-ai-championship", "nami"];
const featuredRank = (slug: string) => (FEATURED_ORDER.includes(slug) ? FEATURED_ORDER.indexOf(slug) : FEATURED_ORDER.length);
export const featuredProjects = projects.filter((p) => p.featured).sort((a, b) => featuredRank(a.slug) - featuredRank(b.slug));
export const otherProjects = projects.filter((p) => !p.featured);
export const getProject = (slug: string): Project | undefined => projects.find((p) => p.slug === slug);
export const getNextProject = (slug: string): Project => {
  const index = projects.findIndex((p) => p.slug === slug);
  return projects[(index + 1) % projects.length];
};
