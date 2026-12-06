/**
 * radar. - Authoritative Global Intelligence, Research & Opportunity Database.
 * Verified, high-signal dispatches updated December 6, 2026 across all 7 planetary sectors.
 */

export const CONTENT_DB = [
  // 1. NEWS & GEOPOLITICS
  {
    id: 'news-01',
    topicId: 'news',
    title: 'US Commerce Rule on Remote Access to Advanced Semiconductors',
    tagline: 'Interim final rule addresses cloud/remote GPU access and rescinds the AI Diffusion Rule',
    category: 'REGULATORY',
    status: 'CONFIRMED',
    location: 'Washington, DC, USA',
    date: 'DEC 01, 2026',
    metrics: { sector: 'SILICON', scope: 'CLOUD / REMOTE' },
    summary: 'The US Department of Commerce published an interim final rule reshaping compliance for remote access to advanced AI accelerators while formally rescinding the prior AI Diffusion Rule.',
    source: 'Covington & Burling',
    url: 'https://www.cov.com/en/news-and-insights/insights/2026/12/us-department-of-commerce-publishes-interim-final-rule-addressing-remote-access-to-advanced-semiconductors-and-rescinding-the-ai-diffusion-rule'
  },
  {
    id: 'news-02',
    topicId: 'news',
    title: 'Dutch PM Slams US Chip Export Controls Bill (MATCH Act)',
    tagline: 'Transatlantic friction rises over lithography and semiconductor supply chain restrictions',
    category: 'GEOPOLITICS',
    status: 'ACTIVE',
    location: 'The Hague / Brussels',
    date: 'DEC 04, 2026',
    metrics: { impact: 'EU-US TECH', focus: 'EXPORT CONTROLS' },
    summary: 'Dutch leadership pushed back sharply against proposed US congressional semiconductor export legislation, highlighting growing tensions around European chipmaking autonomy.',
    source: 'POLITICO Europe',
    url: 'https://www.politico.eu/article/exceptionally-unwise-dutch-pm-jetten-slams-us-bill-chip-export-controls-match-act/'
  },
  {
    id: 'news-03',
    topicId: 'news',
    title: 'US & Nine Partners Sign Declaration on Critical AI Supply Chains',
    tagline: 'Multilateral pact targets resilient compute, energy, and silicon infrastructure',
    category: 'GLOBAL ACCORD',
    status: 'CONFIRMED',
    location: 'Geneva / Washington',
    date: 'DEC 06, 2026',
    metrics: { signatories: '10 NATIONS', focus: 'AI INFRA' },
    summary: 'Ten nations signed a joint declaration to coordinate security and resilience across critical artificial intelligence technologies, semiconductors, and data center supply chains.',
    source: 'Ilke News Agency',
    url: 'https://www.ilkha.com/english/science-technology/us-nine-partners-sign-declaration-to-secure-critical-ai-technologies-and-supply-chains-576162'
  },
  {
    id: 'news-04',
    topicId: 'news',
    title: 'US Ignites Data Center Energy & Infrastructure Shock Across Asia',
    tagline: 'Regional grids and hyperscalers race to secure power for 2027 AI clusters',
    category: 'MACRO / ENERGY',
    status: 'ACTIVE',
    location: 'Asia-Pacific',
    date: 'DEC 01, 2026',
    metrics: { sector: 'DATA CENTERS', region: 'ASIA' },
    summary: 'Shifting US policy and hyperscaler demand are triggering rapid capital reallocation and power-grid bottlenecks across Asian AI data center corridors.',
    source: 'POLITICO Surge',
    url: 'https://www.politico.com/newsletters/politico-surge/2026/12/01/us-ignites-data-center-shock-in-asia-01185813'
  },

  // 2. AI & TECH
  {
    id: 'ai-01',
    topicId: 'ai-tech',
    title: 'NVIDIA Launches Nemotron 4 Open Models as Jensen Huang Returns',
    tagline: 'Enterprise open-weight frontier models unveiled alongside GTC Washington',
    category: 'MODEL RELEASE',
    status: 'VERIFIED',
    location: 'Santa Clara, CA',
    date: 'DEC 01, 2026',
    metrics: { family: 'NEMOTRON 4', license: 'OPEN WEIGHTS' },
    summary: 'NVIDIA announced its Nemotron 4 open model family to advance enterprise and industrial AI adoption, positioning open-weight reasoning as a strategic pillar for sovereign intelligence.',
    source: 'NVIDIA IR',
    url: 'https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Open-Models-Advance-Frontier-for-Enterprises-and-Industries/default.aspx'
  },
  {
    id: 'ai-02',
    topicId: 'ai-tech',
    title: 'Jensen Huang Five-Page Statement on Open-Weight AI & CUDA',
    tagline: 'Strategic roadmap defending NVIDIA software moat amid custom silicon competition',
    category: 'SILICON STRATEGY',
    status: 'HIGH SIGNAL',
    location: 'Santa Clara, CA',
    date: 'DEC 02, 2026',
    metrics: { focus: 'CUDA MOAT', shift: 'OPEN-WEIGHT AI' },
    summary: 'In a detailed five-page statement, Jensen Huang outlined how NVIDIA plans to keep CUDA central to the AI stack while accelerating open-weight models against hyperscaler custom chips.',
    source: "Tom's Hardware",
    url: 'https://www.tomshardware.com/tech-industry/artificial-intelligence/jensen-huangs-five-page-statement-sheds-light-on-nvidias-next-steps-in-the-ai-race-securing-a-future-for-open-weight-ai-and-keeping-cuda-relevant'
  },
  {
    id: 'ai-03',
    topicId: 'ai-tech',
    title: 'Google Releases Gemini 4 Neon & Leads Real-World Debugging Benchmark',
    tagline: 'Midtier frontier model tops 9-model real-world debugging evaluation',
    category: 'MODEL RELEASE',
    status: 'VERIFIED',
    location: 'Mountain View, CA',
    date: 'DEC 04, 2026',
    metrics: { model: 'GEMINI 4 NEON', bench: '#1 DEBUGGING' },
    summary: 'Google launched Gemini 4 Neon, leading VentureBeat real-world debugging evaluations across nine frontier models while competing aggressively on midtier latency and price.',
    source: 'VentureBeat',
    url: 'https://venturebeat.com/technology/we-tested-9-frontier-ai-models-on-real-world-debugging-gemini-4-neon-leads-amazon-ergo-undercuts-qwen-by-6-5x-and-every-model-missed-the-same-trap'
  },
  {
    id: 'ai-04',
    topicId: 'ai-tech',
    title: 'Amazon Introduces Ergo: Fast, Cost-Effective Open-Weights Model',
    tagline: 'High-throughput open model undercuts Qwen on inference cost by 6.5x',
    category: 'OPEN WEIGHTS',
    status: 'RELEASED',
    location: 'Seattle, WA',
    date: 'DEC 01, 2026',
    metrics: { speed: '2,200 TOK/S', cost: '6.5X LOWER' },
    summary: 'Amazon Frontier Model Research released Amazon Ergo, an open-weights model engineered for ultra-fast inference and low-cost production agent workloads.',
    source: 'About Amazon',
    url: 'https://www.aboutamazon.com/amazon-ergo'
  },
  {
    id: 'ai-05',
    topicId: 'ai-tech',
    title: 'Anthropic Tests Opus Next & Sonnet Next Checkpoints',
    tagline: 'Next-generation Claude checkpoints in internal evaluation ahead of 2027 rollout',
    category: 'FRONTIER LABS',
    status: 'ACTIVE',
    location: 'San Francisco, CA',
    date: 'DEC 06, 2026',
    metrics: { models: 'OPUS / SONNET NEXT', stage: 'TESTING' },
    summary: 'Reports indicate Anthropic is evaluating Opus Next and Sonnet Next checkpoints while pacing its next major frontier pretraining milestone into January 2027.',
    source: 'Tremor Wire',
    url: 'https://tremorwire.com/s/anthropic-tests-opus-next-sonnet-next-checkpoints-report-say-fdf0ba'
  },
  {
    id: 'ai-06',
    topicId: 'ai-tech',
    title: 'OpenAI, Google & Anthropic Use AI to Design Rival Silicon',
    tagline: 'Frontier labs apply automated chip design to reduce reliance on external GPUs',
    category: 'SILICON & COMPUTE',
    status: 'ACTIVE',
    location: 'Silicon Valley, CA',
    date: 'DEC 06, 2026',
    metrics: { labs: '3 FRONTIER', target: 'CUSTOM ASIC' },
    summary: 'Leading AI labs are deploying internal AI systems to accelerate custom accelerator floorplanning and verification, intensifying long-term pressure on merchant GPU margins.',
    source: 'DailySynapse',
    url: 'https://dailysynapse.com/news/openai-google-anthropic-ai-chip-design-nvidia/'
  },

  // 3. STARTUPS
  {
    id: 'startups-01',
    topicId: 'startups',
    title: 'Inference Startup Baseten Raises $3B at $30B Valuation',
    tagline: 'Massive infrastructure round underscores explosive demand for low-latency model serving',
    category: 'VENTURE RECORD',
    status: 'FUNDED',
    location: 'San Francisco, CA',
    date: 'DEC 03, 2026',
    metrics: { round: '$3.0B', valuation: '$30B' },
    summary: 'Model inference platform Baseten closed a $3 billion financing at a $30 billion valuation, reflecting enterprise shift from training toward high-throughput production inference.',
    source: 'TechCrunch',
    url: 'https://techcrunch.com/2026/12/03/inference-startup-baseten-raises-3b-at-30b-valuation/'
  },
  {
    id: 'startups-02',
    topicId: 'startups',
    title: "Jeff Dean's Startup Discovery Loop Raises $1.2B Seed",
    tagline: 'Historic seed round targets automated scientific discovery and AI research loops',
    category: 'MEGADEAL SEED',
    status: 'FUNDED',
    location: 'Silicon Valley, CA',
    date: 'DEC 02, 2026',
    metrics: { round: '$1.2B SEED', focus: 'AI SCIENCE' },
    summary: 'Discovery Loop secured a $1.2 billion seed round to build autonomous scientific experimentation and reasoning loops, marking one of the largest seed financings in venture history.',
    source: 'TechCrunch',
    url: 'https://techcrunch.com/2026/12/02/jeff-deans-new-startup-discovery-loop-raises-whopping-1-2b-seed/'
  },
  {
    id: 'startups-03',
    topicId: 'startups',
    title: 'Sequoia, Index & Bessemer Back Ora $75M for Agent-Ready Web',
    tagline: 'Infrastructure layer rebuilding web interfaces for autonomous AI agents',
    category: 'AGENT INFRA',
    status: 'FUNDED',
    location: 'San Francisco / Tel Aviv',
    date: 'DEC 02, 2026',
    metrics: { round: '$75M', leads: 'SEQUOIA / INDEX' },
    summary: 'Ora raised $75 million from Sequoia, Index Ventures, and Bessemer to make websites and digital workflows natively navigable and reliable for autonomous AI agents.',
    source: 'TechCrunch',
    url: 'https://techcrunch.com/2026/12/02/sequoia-index-and-bessemer-back-oras-75m-bet-to-make-the-web-ready-for-ai-agents/'
  },
  {
    id: 'startups-04',
    topicId: 'startups',
    title: 'Crunchbase Top 10 Weekly Rounds: Pair of $3B AI Megadeals',
    tagline: 'Cognition and Baseten anchor a surging December venture funding cycle',
    category: 'MARKET LEDGER',
    status: 'VERIFIED',
    location: 'San Francisco, CA',
    date: 'DEC 04, 2026',
    metrics: { topDeals: '2X $3B', tracker: 'CRUNCHBASE' },
    summary: 'Weekly venture data shows capital concentrating heavily in AI coding agents and inference infrastructure, with Cognition and Baseten leading the top ten global financings.',
    source: 'Crunchbase News',
    url: 'https://news.crunchbase.com/venture/biggest-startup-rounds-cognition-baseten/'
  },
  {
    id: 'startups-05',
    topicId: 'startups',
    title: 'India Leads Soket $27M Round for Sovereign AI Models',
    tagline: 'Regional foundation model startup closes financing despite global VC skepticism',
    category: 'SOVEREIGN AI',
    status: 'FUNDED',
    location: 'Bengaluru, India',
    date: 'DEC 01, 2026',
    metrics: { round: '$27M', focus: 'REGIONAL LLMS' },
    summary: 'Soket secured $27 million backed by Indian strategic investors to train regional foundation models tailored for local languages and enterprise infrastructure.',
    source: 'TechCrunch',
    url: 'https://techcrunch.com/2026/12/01/india-leads-sokets-27m-round-after-vcs-doubted-its-ai-model-ambitions/'
  },

  // 4. RESEARCH
  {
    id: 'research-01',
    topicId: 'research',
    title: "Google Launches Humanity's First Exam & Kaggle Reliability Challenge",
    tagline: 'New benchmark and competition measuring LLM reliability on hard engineering tasks',
    category: 'AI BENCHMARK',
    status: 'OPEN NOW',
    location: 'London / Mountain View',
    date: 'NOV 25, 2026',
    metrics: { platform: 'KAGGLE', focus: 'LLM RELIABILITY' },
    summary: 'Google introduced a rigorous reliability evaluation alongside an open Kaggle competition testing agent harnesses on complex physical-engineering and reasoning problems.',
    source: 'Tendela / Kaggle',
    url: 'https://tendela.com/news/google-launches-humanitys-first-exam-and-kaggle-hackathon-to-measure-llm-reliability-e7f78576'
  },
  {
    id: 'research-02',
    topicId: 'research',
    title: '2026 Google PhD Fellows: $13M in Frontier Research Funding',
    tagline: 'Global graduate research fellowships backing systems, ML, and quantum computing',
    category: 'RESEARCH FUNDING',
    status: 'CONFIRMED',
    location: 'Global Universities',
    date: 'NOV 12, 2026',
    metrics: { funding: '$13M TOTAL', scope: 'GLOBAL PHD' },
    summary: 'Google awarded $13 million across its 2026 PhD Fellowship cohort, supporting doctoral researchers advancing machine learning, systems engineering, and AI safety.',
    source: 'Google Official Blog',
    url: 'https://blog.google/company-news/outreach-and-initiatives/google-org/phd-fellows-2026/'
  },
  {
    id: 'research-03',
    topicId: 'research',
    title: 'arXiv cs.AI & SemiAnalysis Direct Signal Feeds',
    tagline: 'Primary preprint and semiconductor engineering streams indexed for daily filtering',
    category: 'PRIMARY STREAM',
    status: 'LIVE FEED',
    location: 'Ithaca / Austin, USA',
    date: 'DAILY RSS',
    metrics: { stream1: 'ARXIV CS.AI', stream2: 'SEMIANALYSIS' },
    summary: 'Direct RSS ingestion from arXiv cs.AI and SemiAnalysis gives builders raw access to new papers, chip economics, and data center architecture before mainstream media coverage.',
    source: 'arXiv Official RSS',
    url: 'https://info.arxiv.org/help/rss.html'
  },
  {
    id: 'research-04',
    topicId: 'research',
    title: 'Wave Winter Research Fellowship 2026-2027 (Free Online STEM)',
    tagline: 'Remote mentored STEM research cohort open to ambitious high school & college students',
    category: 'STUDENT RESEARCH',
    status: 'OPEN NOW',
    location: 'Online (Global)',
    date: 'WINTER 2026-27',
    metrics: { cost: '$0 FREE', format: 'REMOTE STEM' },
    summary: 'Free online STEM research fellowship pairing students with mentors to design and publish independent technical investigations over the winter term.',
    source: 'Wave Fellowship',
    url: 'https://fully-fundedscholarships.com/2026/11/18/wave-winter-research-fellowship-2026-2027-free-online-stem-research-for-students/'
  },

  // 5. OPPORTUNITIES
  {
    id: 'opp-01',
    topicId: 'opportunities',
    title: 'OpenAI Foundation: $100M Frontier for All & Paid Fellowships',
    tagline: 'Grants and paid fellowships expanding access to frontier AI research and building',
    category: 'FELLOWSHIP & GRANTS',
    status: 'OPEN NOW',
    location: 'Global / San Francisco',
    date: 'DEC 03, 2026',
    metrics: { pool: '$100M', type: 'PAID FELLOWSHIP' },
    summary: 'The OpenAI Foundation launched Frontier for All, committing $100 million to grants and paid fellowships for builders, educators, and researchers working on high-impact AI systems.',
    source: 'OpenAI Foundation',
    url: 'https://openaifoundation.org/news/introducing-frontier-for-all'
  },
  {
    id: 'opp-02',
    topicId: 'opportunities',
    title: 'Anthropic Claude Corps Cohort 3 & AI Safety Fellows',
    tagline: '700 fellowship seats with rolling review for student builders and safety researchers',
    category: 'FELLOWSHIP',
    status: 'OPEN NOW',
    location: 'Global / San Francisco',
    date: 'DEADLINE: FEB 28, 2027',
    metrics: { seats: '700 SLOTS', review: 'ROLLING' },
    summary: 'Anthropic opened Cohort 3 applications for Claude Corps alongside rolling 4-month AI Safety Fellows cohorts with direct mentorship from Anthropic researchers.',
    source: 'Anthropic Portal',
    url: 'https://www.anthropic.com/claude-corps/fellow'
  },
  {
    id: 'opp-03',
    topicId: 'opportunities',
    title: 'IncuVersity 2027: AI Entrepreneurship Programme With Anthropic',
    tagline: 'Student AI startup and entrepreneurship track backed by Anthropic ecosystem',
    category: 'ENTREPRENEURSHIP',
    status: 'OPEN NOW',
    location: 'Global / Online',
    date: '2027 COHORT',
    metrics: { partner: 'ANTHROPIC', track: 'AI STARTUPS' },
    summary: 'Structured AI entrepreneurship program helping student founders turn technical prototypes into shippable products with mentorship and API support.',
    source: 'OpportunityLab',
    url: 'https://opportunitylab.net/incuversity-2027-ai-entrepreneurship-anthropic/'
  },
  {
    id: 'opp-04',
    topicId: 'opportunities',
    title: 'Built for ChatGPT Hackathon — OpenAI Developer Community',
    tagline: 'Official builder sprint focused on production apps and agentic workflows',
    category: 'HACKATHON',
    status: 'ACTIVE',
    location: 'San Francisco / Global',
    date: 'DEC 10, 2026',
    metrics: { host: 'OPENAI DEV', track: 'AI APPS' },
    summary: 'Official OpenAI Developer Community hackathon spotlighting builders shipping real-world tools and integrations on top of ChatGPT and frontier APIs.',
    source: 'OpenAI Community',
    url: 'https://community.openai.com/t/built-for-chatgpt-hackathon-san-francisco-dec-10/1424934'
  },
  {
    id: 'opp-05',
    topicId: 'opportunities',
    title: 'HackOut! 2027: Free Global Hackathon for High School Students',
    tagline: '$3,000 prize pool specifically open to international high school builders',
    category: 'HIGH SCHOOL HACK',
    status: 'OPEN NOW',
    location: 'Online (Global)',
    date: 'DEC 2026 - 2027',
    metrics: { prizes: '$3,000', age: 'HIGH SCHOOL' },
    summary: 'Free international hackathon designed for high school developers to ship working software prototypes, compete for cash prizes, and connect with mentors.',
    source: 'OpportunityLab',
    url: 'https://opportunitylab.net/hackout-2027-hackathon-high-school-students/'
  },
  {
    id: 'opp-06',
    topicId: 'opportunities',
    title: 'Devpost Open Hackathons: Codegeist ($120K) & Agentic Web ($10K)',
    tagline: 'Remote competitions running December 2026 through January 2027',
    category: 'GLOBAL HACKATHONS',
    status: 'OPEN NOW',
    location: 'Online (Global)',
    date: 'DEC 22 / JAN 12',
    metrics: { codegeist: '$120K', jetbrains: '$25K' },
    summary: 'High-prize remote hackathons currently open to international students and indie builders, including Codegeist 2026, QNX Global ($50K), Open Agentic Web Challenge, and Cloud9 x JetBrains.',
    source: 'Devpost Hackathons',
    url: 'https://devpost.com/hackathons'
  },
  {
    id: 'opp-07',
    topicId: 'opportunities',
    title: '1517 Fund Medici Project ($1K) & Emergent Ventures Grants',
    tagline: 'Non-dilutive rolling microgrants for high school and university builders worldwide',
    category: 'MICROGRANTS',
    status: 'OPEN NOW',
    location: 'Global (Remote)',
    date: 'ROLLING 2026-27',
    metrics: { medici: '$1,000 CASH', equity: '0% TAKEN' },
    summary: '1517 Fund Medici Project awards $1,000 grants to young builders shipping real projects outside school assignments, paired with Emergent Ventures rolling zero-to-one fellowships.',
    source: '1517 Fund Medici',
    url: 'https://www.1517fund.com/medici'
  },
  {
    id: 'opp-08',
    topicId: 'opportunities',
    title: 'ChangemakerXchange Responsible Tech & AI Fellowship (€1,200)',
    tagline: 'Online fellowship for young innovators across Asia-Pacific, Europe, MENA & Americas',
    category: 'FELLOWSHIP',
    status: 'OPEN NOW',
    location: 'Online (Asia/EU)',
    date: 'DEC 2026',
    metrics: { stipend: '€1,200', format: 'ONLINE' },
    summary: 'International fellowship supporting young technologists building responsible AI and civic-tech tools, with stipend support and peer network.',
    source: 'Youth Works Hub',
    url: 'https://youthworkshub.org/37190'
  },
  {
    id: 'opp-09',
    topicId: 'opportunities',
    title: 'Y Combinator Early Decision & Winter 2027 Late Applications',
    tagline: 'Lock in YC funding while still in school for Spring/Summer/Fall 2027 batches',
    category: 'ACCELERATOR',
    status: 'OPEN NOW',
    location: 'San Francisco, CA',
    date: '2027 BATCHES',
    metrics: { track: 'EARLY DECISION', eligibility: 'STUDENTS' },
    summary: 'Y Combinator accepts Early Decision applications from students who want to secure funding now and join a future 2027 batch after finishing their academic term.',
    source: 'Y Combinator',
    url: 'https://www.ycombinator.com/early-decision'
  },

  // 6. COLLEGE & ACADEMIA
  {
    id: 'col-01',
    topicId: 'college',
    title: 'Google DeepMind Education & International AI Scholarships',
    tagline: 'Central portal for graduate scholarships, fellowships, and academic AI pathways',
    category: 'SCHOLARSHIPS',
    status: 'ACTIVE',
    location: 'London, UK',
    date: '2026-2027 CYCLE',
    metrics: { partners: 'IIE / AIMS / UK', focus: 'AI & CS' },
    summary: 'Google DeepMind maintains an official education hub tracking funded graduate scholarships and international university fellowships across the UK, Europe, and partner institutions.',
    source: 'DeepMind Education',
    url: 'https://deepmind.google/education/'
  },
  {
    id: 'col-02',
    topicId: 'college',
    title: 'GitHub Education Student Developer Pack',
    tagline: 'Free cloud compute, Copilot, domains, and pro developer tools for verified students',
    category: 'STUDENT PERKS',
    status: 'OPEN NOW',
    location: 'Global (13+ Students)',
    date: 'ALWAYS OPEN',
    metrics: { cost: '$0 FREE', includes: 'COPILOT + CLOUD' },
    summary: 'Verified high school and university students receive free access to GitHub Copilot, Codespaces, cloud credits, .dev/.app domains, and compute hours for shipping production projects.',
    source: 'GitHub Education',
    url: 'https://education.github.com/pack'
  },
  {
    id: 'col-03',
    topicId: 'college',
    title: 'Major League Hacking (MLH) 2027 Season & Global Hack Weeks',
    tagline: 'Free student hackathons and API prize tracks running through June 2027',
    category: 'STUDENT HACKATHONS',
    status: 'OPEN NOW',
    location: 'Global / Online',
    date: 'JUL 2026 - JUN 2027',
    metrics: { season: '2027 LIVE', entry: 'FREE' },
    summary: 'MLH 2027 Season connects student developers globally through monthly Global Hack Weeks and weekend hackathons with hardware, API, and cash prize tracks.',
    source: 'MLH Official',
    url: 'https://www.mlh.com/events/prizes'
  },
  {
    id: 'col-04',
    topicId: 'college',
    title: 'ILF FutureLab 2027: High School AI & Entrepreneurship Program',
    tagline: 'Selective high school program combining applied AI building and leadership',
    category: 'HIGH SCHOOL',
    status: 'OPEN NOW',
    location: 'Global / Hybrid',
    date: '2027 COHORT',
    metrics: { target: 'HIGH SCHOOL', focus: 'AI + STARTUPS' },
    summary: 'International Leadership Foundation FutureLab 2027 trains high school students in AI product building, pitching, and venture fundamentals.',
    source: 'VisibleTogether',
    url: 'https://visibletogether.com/ilf-futurelab-2027-high-school-ai-entrepreneurship-program/'
  },
  {
    id: 'col-05',
    topicId: 'college',
    title: 'AskSia AI Literacy Scholarship ($1,500 Awards)',
    tagline: 'Two $1,500 scholarships for students demonstrating practical AI fluency',
    category: 'SCHOLARSHIP',
    status: 'OPEN NOW',
    location: 'International',
    date: '2026-2027',
    metrics: { award: '2X $1,500', focus: 'AI LITERACY' },
    summary: 'Merit scholarship awarding $1,500 grants to students applying AI tools responsibly to academic research, engineering, or community impact.',
    source: 'ScholarGem',
    url: 'https://scholargem.org/asksia-ai-literacy-scholarship/'
  },

  // 7. KAZAKHSTAN & CENTRAL ASIA
  {
    id: 'kz-01',
    topicId: 'kazakhstan',
    title: 'First in Central Eurasia: Astana Hub & Anthropic AI Hackathon',
    tagline: 'Over 300 developers in Astana built real business AI solutions with Anthropic',
    category: 'LANDMARK EVENT',
    status: 'CONFIRMED',
    location: 'Astana, Kazakhstan',
    date: 'DEC 03, 2026',
    metrics: { devs: '300+ BUILDERS', partner: 'ANTHROPIC' },
    summary: 'Astana Hub partnered with Anthropic to host the first official Anthropic hackathon in Central Eurasia, drawing over 300 engineers and builders in Astana to tackle applied enterprise AI challenges.',
    source: 'Gov.kz / MAIDD',
    url: 'https://www.gov.kz/org/maidd/press/news/details/1341521?lang=en'
  },
  {
    id: 'kz-02',
    topicId: 'kazakhstan',
    title: 'Decentrathon 6.0 Winners Announced Across Kazakhstan',
    tagline: 'Country-wide multi-city hackathon with 27M KZT prize pool and youth tracks',
    category: 'NATIONAL HACKATHON',
    status: 'CONFIRMED',
    location: 'Astana / Multi-City KZ',
    date: 'NOV 28, 2026',
    metrics: { prizePool: '27M KZT', youth: 'TEAM LEAD 18+' },
    summary: 'Kazakhstan concluded Decentrathon 6.0 across multiple regions with a 27 million tenge prize pool in AI, Web3, and game dev; high school builders can join alongside an 18+ team lead.',
    source: 'Gov.kz / MAIDD',
    url: 'https://www.gov.kz/org/maidd/press/news/details/1338720?lang=en'
  },
  {
    id: 'kz-03',
    topicId: 'kazakhstan',
    title: 'AI & Digital Bridge 2026: $100K Astana Hub Battle & 61 Deals',
    tagline: '14 finalist startups competed in Astana as 61 tech agreements were signed',
    category: 'TECH SUMMIT',
    status: 'VERIFIED',
    location: 'Astana EXPO, KZ',
    date: 'OCT 2026',
    metrics: { awards: '$100,000', deals: '61 AGREEMENTS' },
    summary: 'Astana Hub Battle at AI & Digital Bridge 2026 awarded $100,000 across winning startups while regional ecosystem players signed 61 strategic agreements for AI and venture growth.',
    source: 'Astana Hub',
    url: 'https://astanahub.com/en/article/na-ai-digital-bridge-2026-14-startapov-vyshli-v-final-astana-hub-battle1790945325'
  },
  {
    id: 'kz-04',
    topicId: 'kazakhstan',
    title: 'Central Asia Tech & VC Pulse: Digital Business, Bluescreen & MOST',
    tagline: 'Curated local feeds tracking Kazakhstani funding rounds, founders, and grants',
    category: 'ECOSYSTEM FEED',
    status: 'ACTIVE',
    location: 'Astana / Almaty, KZ',
    date: 'DEC 2026',
    metrics: { media: 'DIGITAL BUSINESS', vc: 'MOST VENTURES' },
    summary: 'Continuous monitoring of Kazakhstan startup rounds, Tech Orda vouchers, MOST Ventures deals, and local developer communities without social-media gossip.',
    source: 'Digital Business KZ',
    url: 'https://digitalbusiness.kz/'
  }
];

export const CURATED_SOURCES = [
  { name: 'OpenAI News RSS', sector: 'AI & Tech', type: 'RSS', region: 'San Francisco', url: 'https://openai.com/news/rss.xml' },
  { name: 'Anthropic Newsroom', sector: 'AI & Tech', type: 'EXA', region: 'San Francisco', url: 'https://www.anthropic.com/news' },
  { name: 'Anthropic Claude Corps', sector: 'Opportunities', type: 'PORTAL', region: 'Global', url: 'https://www.anthropic.com/claude-corps/fellow' },
  { name: 'OpenAI Foundation Frontier', sector: 'Opportunities', type: 'PORTAL', region: 'Global', url: 'https://openaifoundation.org/news/introducing-frontier-for-all' },
  { name: 'Google DeepMind Blog', sector: 'Research', type: 'RSS', region: 'London', url: 'https://deepmind.google/blog/rss.xml' },
  { name: 'DeepMind Education', sector: 'College', type: 'PORTAL', region: 'London', url: 'https://deepmind.google/education/' },
  { name: 'NVIDIA Blog (CUDA/GPU)', sector: 'AI & Tech', type: 'RSS', region: 'Santa Clara', url: 'https://blogs.nvidia.com/feed/' },
  { name: 'Hugging Face Blog', sector: 'AI & Tech', type: 'RSS', region: 'Paris / NY', url: 'https://huggingface.co/blog/feed.xml' },
  { name: 'SemiAnalysis', sector: 'AI & Tech', type: 'RSS', region: 'Austin, TX', url: 'https://newsletter.semianalysis.com/feed' },
  { name: 'arXiv cs.AI Preprints', sector: 'Research', type: 'RSS', region: 'Ithaca, NY', url: 'https://info.arxiv.org/help/rss.html' },
  { name: 'Hacker News (Algolia)', sector: 'AI & Tech', type: 'API', region: 'Silicon Valley', url: 'https://news.ycombinator.com/' },
  { name: 'Habr AI Hub', sector: 'AI & Tech', type: 'RSS', region: 'CIS / RU', url: 'https://habr.com/ru/hubs/artificial_intelligence/articles/' },
  { name: 'Habr Startups', sector: 'Startups', type: 'RSS', region: 'CIS / RU', url: 'https://habr.com/ru/hubs/startuprise/articles/' },
  { name: 'TechCrunch', sector: 'Startups', type: 'RSS', region: 'San Francisco', url: 'https://techcrunch.com/' },
  { name: 'Crunchbase News', sector: 'Startups', type: 'RSS', region: 'San Francisco', url: 'https://news.crunchbase.com/' },
  { name: 'The Information', sector: 'Startups', type: 'RSS', region: 'San Francisco', url: 'https://www.theinformation.com/' },
  { name: 'Launch YC', sector: 'Startups', type: 'PORTAL', region: 'San Francisco', url: 'https://www.ycombinator.com/launches' },
  { name: 'YC Early Decision', sector: 'Opportunities', type: 'PORTAL', region: 'San Francisco', url: 'https://www.ycombinator.com/early-decision' },
  { name: '1517 Fund Medici ($1K)', sector: 'Opportunities', type: 'GRANT', region: 'Global', url: 'https://www.1517fund.com/medici' },
  { name: 'Emergent Ventures', sector: 'Opportunities', type: 'GRANT', region: 'Global', url: 'https://www.mercatus.org/emergent-ventures' },
  { name: 'Devpost Hackathons', sector: 'Opportunities', type: 'API', region: 'Online', url: 'https://devpost.com/hackathons' },
  { name: 'MLH 2027 Season', sector: 'College', type: 'PORTAL', region: 'Global', url: 'https://www.mlh.com/events/prizes' },
  { name: 'Kaggle Competitions', sector: 'Research', type: 'API', region: 'Global', url: 'https://www.kaggle.com/competitions' },
  { name: 'GitHub Student Pack', sector: 'College', type: 'PORTAL', region: 'Global', url: 'https://education.github.com/pack' },
  { name: 'Astana Hub Programs', sector: 'Kazakhstan', type: 'PORTAL', region: 'Astana, KZ', url: 'https://astanahub.com/en/startup/' },
  { name: 'Digital Business KZ', sector: 'Kazakhstan', type: 'MEDIA', region: 'Almaty, KZ', url: 'https://digitalbusiness.kz/' },
  { name: 'Bluescreen.kz', sector: 'Kazakhstan', type: 'MEDIA', region: 'Almaty, KZ', url: 'https://bluescreen.kz/' },
  { name: 'MOST Ventures', sector: 'Kazakhstan', type: 'VC', region: 'Almaty, KZ', url: 'https://mostfund.vc/' },
  { name: 'nFactorial School', sector: 'Kazakhstan', type: 'EDU', region: 'Almaty, KZ', url: 'https://www.nfactorial.school/' },
  { name: 'Product Hunt', sector: 'Startups', type: 'RSS', region: 'San Francisco', url: 'https://www.producthunt.com/' },
  // EXTRA VERIFIED DEC 2026 SIGNALS (AI, OPPORTUNITIES, RESEARCH, NEWS, STARTUPS)
  {
    id: 'ai-04',
    topicId: 'ai-tech',
    title: 'Google Releases Gemini 4 Neon & Amazon Ships Open-Weights Ergo',
    tagline: 'Major December frontier drops push inference speed to 2,200 tok/s and slash debugging costs',
    category: 'MODEL RELEASE',
    status: 'VERIFIED',
    location: 'Mountain View / Seattle',
    date: 'DEC 2026',
    metrics: { gemini: '4 NEON', amazon: 'ERGO OPEN', speed: '2,200 TOK/S' },
    summary: 'Google launched Gemini 4 Neon alongside Amazon open-weights Ergo, with real-world debugging benchmarks showing Gemini 4 Neon leading accuracy while Ergo undercuts Qwen by 6.5x on cost.',
    source: 'VentureBeat',
    url: 'https://venturebeat.com/technology/we-tested-9-frontier-ai-models-on-real-world-debugging-gemini-4-neon-leads-amazon-ergo-undercuts-qwen-by-6-5x-and-every-model-missed-the-same-trap'
  },
  {
    id: 'ai-05',
    topicId: 'ai-tech',
    title: 'AI Models Shipped This Week: Qwen4, Amazon Ergo & Gemini 4 Live',
    tagline: 'Weekly model frontier rollup covering open-weight and multimodal releases',
    category: 'FRONTIER ROLLUP',
    status: 'LIVE',
    location: 'Global AI Labs',
    date: 'DEC 6, 2026',
    metrics: { models: 'QWEN4 / ERGO', live: 'GEMINI 4', cadence: 'WEEKLY' },
    summary: 'Consolidated release tracking for Qwen4, Amazon Ergo, and Gemini 4 Live — direct signal on model capabilities without social media hype.',
    source: 'MLQ.ai Newsroom',
    url: 'https://mlq.ai/news/ai-models-shipped-this-week-qwen4-amazon-ergo-and-gemini-4-live/'
  },
  {
    id: 'ai-06',
    topicId: 'ai-tech',
    title: 'Anthropic Tests Opus Next & Sonnet Next Checkpoints',
    tagline: 'Next-generation Claude pretraining timeline shifts toward January 2027 window',
    category: 'LAB INTELLIGENCE',
    status: 'WATCH',
    location: 'San Francisco, California',
    date: 'DEC 6, 2026',
    metrics: { models: 'OPUS / SONNET NEXT', window: 'JAN 2027', lab: 'ANTHROPIC' },
    summary: 'Reports indicate Anthropic is evaluating Opus Next and Sonnet Next internal checkpoints while adjusting next-frontier pretraining schedules into January.',
    source: 'Tremor Wire',
    url: 'https://tremorwire.com/s/anthropic-tests-opus-next-sonnet-next-checkpoints-report-say-fdf0ba'
  },
  {
    id: 'opp-07',
    topicId: 'opportunities',
    title: 'HackOut! 2027: Free Global Hackathon for High School Students',
    tagline: '$3,000 prize pool dedicated specifically to high school builders worldwide',
    category: 'HIGH SCHOOL HACKATHON',
    status: 'OPEN NOW',
    location: 'Online (Global)',
    date: 'DEC 2026 - 2027',
    metrics: { prizes: '$3,000 USD', eligibility: 'HIGH SCHOOL', entry: 'FREE' },
    summary: 'International online hackathon built specifically for high school developers and designers, open to solo builders and teams globally.',
    source: 'OpportunityLab',
    url: 'https://opportunitylab.net/hackout-2027-hackathon-high-school-students/'
  },
  {
    id: 'opp-08',
    topicId: 'opportunities',
    title: 'IncuVersity 2027: AI Entrepreneurship Programme With Anthropic',
    tagline: 'Structured student AI founder track backed by Anthropic ecosystem tools',
    category: 'AI INCUBATOR',
    status: 'OPEN NOW',
    location: 'Global / Remote',
    date: '2027 COHORT',
    metrics: { partner: 'ANTHROPIC', track: 'AI FOUNDERS', level: 'STUDENTS' },
    summary: 'IncuVersity 2027 pairs student builders with Anthropic AI entrepreneurship mentorship to turn prototypes into shipped startups.',
    source: 'OpportunityLab',
    url: 'https://opportunitylab.net/incuversity-2027-ai-entrepreneurship-anthropic/'
  },
  {
    id: 'opp-09',
    topicId: 'opportunities',
    title: 'ChangemakerXchange Responsible Tech & AI Fellowship (€1,200)',
    tagline: 'Online fellowship with €1,200 stipend for young innovators across Asia-Pacific & Europe',
    category: 'FELLOWSHIP',
    status: 'OPEN NOW',
    location: 'Asia-Pacific / Europe',
    date: 'DEC 2026',
    metrics: { stipend: '€1,200', format: 'ONLINE', focus: 'RESPONSIBLE AI' },
    summary: 'Paid online fellowship supporting young technologists building socially impactful and responsible AI projects across Asia-Pacific, Europe, and MENA.',
    source: 'Youth Works Hub',
    url: 'https://youthworkshub.org/37190'
  },
  {
    id: 'opp-10',
    topicId: 'opportunities',
    title: 'Wave Winter Research Fellowship 2026-2027 (Free Online STEM)',
    tagline: 'Zero-cost mentored online STEM & AI research fellowship for students',
    category: 'RESEARCH FELLOWSHIP',
    status: 'OPEN NOW',
    location: 'Online (Global)',
    date: 'WINTER 2026-2027',
    metrics: { cost: '$0 FREE', field: 'STEM / AI', format: 'MENTORED' },
    summary: 'Free remote STEM research fellowship pairing high school and undergraduate students with mentors to publish independent technical projects.',
    source: 'Fully Funded Scholarships',
    url: 'https://fully-fundedscholarships.com/2026/11/18/wave-winter-research-fellowship-2026-2027-free-online-stem-research-for-students/'
  },
  {
    id: 'col-04',
    topicId: 'college',
    title: 'AskSia AI Literacy Scholarship: Two $1,500 Student Awards',
    tagline: 'Merit awards for students building and applying AI tools responsibly',
    category: 'SCHOLARSHIP',
    status: 'OPEN',
    location: 'Global Students',
    date: '2026-2027',
    metrics: { award: '2X $1,500', focus: 'AI LITERACY', level: 'HS / UNDERGRAD' },
    summary: 'Scholarship awards supporting high school and college students demonstrating practical AI literacy and real-world project building.',
    source: 'ScholarGem',
    url: 'https://scholargem.org/asksia-ai-literacy-scholarship/'
  },
  {
    id: 'col-05',
    topicId: 'college',
    title: 'ILF FutureLab 2027: High School AI & Entrepreneurship Program',
    tagline: 'Selective youth AI leadership and venture-building cohort for high schoolers',
    category: 'YOUTH PROGRAM',
    status: 'OPEN',
    location: 'Global / Virtual',
    date: '2027 COHORT',
    metrics: { audience: 'HIGH SCHOOL', focus: 'AI + STARTUPS', issuer: 'ILF' },
    summary: 'International Leadership Foundation program helping high school students design, validate, and pitch applied AI ventures.',
    source: 'VisibleTogether',
    url: 'https://visibletogether.com/ilf-futurelab-2027-high-school-ai-entrepreneurship-program/'
  },
  {
    id: 'news-04',
    topicId: 'news',
    title: 'US Ignites Data Center Supply Shock Across Asia',
    tagline: 'New compute export dynamics reshape Asian cloud and energy buildouts',
    category: 'MACRO & COMPUTE',
    status: 'ACTIVE',
    location: 'Asia-Pacific / Washington',
    date: 'DEC 1, 2026',
    metrics: { region: 'ASIA-PACIFIC', sector: 'DATA CENTERS', impact: 'HIGH' },
    summary: 'Shifting US semiconductor and cloud rules are triggering immediate capital reallocation across Asian sovereign data center hubs.',
    source: 'POLITICO Surge',
    url: 'https://www.politico.com/newsletters/politico-surge/2026/12/01/us-ignites-data-center-shock-in-asia-01185813'
  },
  {
    id: 'startups-05',
    topicId: 'startups',
    title: 'India Leads Soket $27M Sovereign AI Model Round',
    tagline: 'Domestic capital steps in to fund regional foundation model training',
    category: 'VENTURE RECORD',
    status: 'FUNDED',
    location: 'Bengaluru, India',
    date: 'DEC 1, 2026',
    metrics: { round: '$27M', focus: 'SOVEREIGN AI', region: 'ASIA' },
    summary: 'Soket closed $27M led by regional backers to train sovereign multilingual foundation models after traditional Western VCs hesitated.',
    source: 'TechCrunch',
    url: 'https://techcrunch.com/2026/12/01/india-leads-sokets-27m-round-after-vcs-doubted-its-ai-model-ambitions/'
  }

];

export function getItemsForTopic(topicId) {
  if (!topicId || topicId === 'all') return CONTENT_DB;
  return CONTENT_DB.filter((item) => item.topicId === topicId);
}

export function getItemById(id) {
  return CONTENT_DB.find((item) => item.id === id) || null;
}

export const SOURCES_DIRECTORY = [
  {
    "id": "anthropic-claude-corps",
    "name": "Anthropic Claude Corps & AI Safety Fellows",
    "connector": "exa-html",
    "url": "https://www.anthropic.com/claude-corps/fellow",
    "category": "opportunities",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 360,
    "trust_weight": 0.99,
    "enabled": true
  },
  {
    "id": "openai-news-rss",
    "name": "OpenAI News & Fellowships",
    "connector": "rss",
    "url": "https://openai.com/news/rss.xml",
    "category": "ai-tech",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 60,
    "trust_weight": 0.99,
    "enabled": true
  },
  {
    "id": "openai-foundation",
    "name": "OpenAI Foundation Frontier for All",
    "connector": "exa-html",
    "url": "https://openaifoundation.org/news/introducing-frontier-for-all",
    "category": "opportunities",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 360,
    "trust_weight": 0.98,
    "enabled": true
  },
  {
    "id": "deepmind-blog-rss",
    "name": "Google DeepMind Blog",
    "connector": "rss",
    "url": "https://deepmind.google/blog/rss.xml",
    "category": "research",
    "coords": [
      51.51,
      -0.13
    ],
    "cadence_minutes": 60,
    "trust_weight": 0.99,
    "enabled": true
  },
  {
    "id": "deepmind-education",
    "name": "Google DeepMind Education & Scholarships",
    "connector": "exa-html",
    "url": "https://deepmind.google/education/",
    "category": "college",
    "coords": [
      51.51,
      -0.13
    ],
    "cadence_minutes": 720,
    "trust_weight": 0.97,
    "enabled": true
  },
  {
    "id": "anthropic-newsroom",
    "name": "Anthropic Newsroom",
    "connector": "exa-html",
    "url": "https://www.anthropic.com/news",
    "category": "ai-tech",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 180,
    "trust_weight": 0.99,
    "enabled": true
  },
  {
    "id": "nvidia-blog-rss",
    "name": "NVIDIA Blog (GPU / CUDA / Jensen Huang)",
    "connector": "rss",
    "url": "https://blogs.nvidia.com/feed/",
    "category": "ai-tech",
    "coords": [
      37.35,
      -121.96
    ],
    "cadence_minutes": 60,
    "trust_weight": 0.97,
    "enabled": true
  },
  {
    "id": "huggingface-blog-rss",
    "name": "Hugging Face Blog",
    "connector": "rss",
    "url": "https://huggingface.co/blog/feed.xml",
    "category": "ai-tech",
    "coords": [
      48.86,
      2.35
    ],
    "cadence_minutes": 60,
    "trust_weight": 0.96,
    "enabled": true
  },
  {
    "id": "meta-ai-blog",
    "name": "Meta AI Blog",
    "connector": "exa-html",
    "url": "https://ai.meta.com/blog/",
    "category": "ai-tech",
    "coords": [
      37.45,
      -122.18
    ],
    "cadence_minutes": 240,
    "trust_weight": 0.96,
    "enabled": true
  },
  {
    "id": "semianalysis-rss",
    "name": "SemiAnalysis (Silicon & Data Centers)",
    "connector": "rss",
    "url": "https://newsletter.semianalysis.com/feed",
    "category": "ai-tech",
    "coords": [
      30.27,
      -97.74
    ],
    "cadence_minutes": 180,
    "trust_weight": 0.98,
    "enabled": true
  },
  {
    "id": "arxiv-cs-ai",
    "name": "arXiv cs.AI Preprints",
    "connector": "rss",
    "url": "https://rss.arxiv.org/rss/cs.AI",
    "category": "research",
    "coords": [
      42.44,
      -76.5
    ],
    "cadence_minutes": 360,
    "trust_weight": 0.95,
    "enabled": true
  },
  {
    "id": "hackernews-algolia",
    "name": "Hacker News (Points > 30)",
    "connector": "json-api",
    "url": "https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points>30",
    "category": "ai-tech",
    "coords": [
      37.39,
      -122.08
    ],
    "cadence_minutes": 60,
    "trust_weight": 0.92,
    "enabled": true
  },
  {
    "id": "habr-ai-rss",
    "name": "Habr AI Hub",
    "connector": "rss",
    "url": "https://habr.com/ru/rss/hubs/artificial_intelligence/articles/?fl=ru",
    "category": "ai-tech",
    "coords": [
      55.75,
      37.62
    ],
    "cadence_minutes": 120,
    "trust_weight": 0.88,
    "enabled": true
  },
  {
    "id": "habr-startups-rss",
    "name": "Habr Startups Hub",
    "connector": "rss",
    "url": "https://habr.com/ru/rss/hubs/startuprise/articles/all/?fl=ru",
    "category": "startups",
    "coords": [
      55.75,
      37.62
    ],
    "cadence_minutes": 180,
    "trust_weight": 0.86,
    "enabled": true
  },
  {
    "id": "techcrunch-rss",
    "name": "TechCrunch",
    "connector": "rss",
    "url": "https://techcrunch.com/feed/",
    "category": "startups",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 60,
    "trust_weight": 0.93,
    "enabled": true
  },
  {
    "id": "crunchbase-news-rss",
    "name": "Crunchbase News",
    "connector": "rss",
    "url": "https://news.crunchbase.com/feed/",
    "category": "startups",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 120,
    "trust_weight": 0.94,
    "enabled": true
  },
  {
    "id": "the-information-rss",
    "name": "The Information",
    "connector": "rss",
    "url": "https://www.theinformation.com/feed",
    "category": "startups",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 120,
    "trust_weight": 0.95,
    "enabled": true
  },
  {
    "id": "producthunt-rss",
    "name": "Product Hunt",
    "connector": "rss",
    "url": "https://www.producthunt.com/feed",
    "category": "startups",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 180,
    "trust_weight": 0.87,
    "enabled": true
  },
  {
    "id": "launch-yc",
    "name": "Launch YC",
    "connector": "exa-html",
    "url": "https://www.ycombinator.com/launches",
    "category": "startups",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 240,
    "trust_weight": 0.95,
    "enabled": true
  },
  {
    "id": "yc-early-decision",
    "name": "Y Combinator Early Decision",
    "connector": "exa-html",
    "url": "https://www.ycombinator.com/early-decision",
    "category": "opportunities",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 720,
    "trust_weight": 0.98,
    "enabled": true
  },
  {
    "id": "1517-medici",
    "name": "1517 Fund Medici Project",
    "connector": "exa-html",
    "url": "https://www.1517fund.com/medici",
    "category": "opportunities",
    "coords": [
      32.72,
      -117.16
    ],
    "cadence_minutes": 720,
    "trust_weight": 0.96,
    "enabled": true
  },
  {
    "id": "emergent-ventures",
    "name": "Emergent Ventures (Mercatus)",
    "connector": "exa-html",
    "url": "https://www.mercatus.org/emergent-ventures",
    "category": "opportunities",
    "coords": [
      38.88,
      -77.1
    ],
    "cadence_minutes": 720,
    "trust_weight": 0.96,
    "enabled": true
  },
  {
    "id": "devpost-hackathons",
    "name": "Devpost Open Hackathons",
    "connector": "json-api",
    "url": "https://devpost.com/api/hackathons?status[]=open&status[]=upcoming&order_by=recently-added",
    "category": "opportunities",
    "coords": [
      40.71,
      -74.01
    ],
    "cadence_minutes": 180,
    "trust_weight": 0.93,
    "enabled": true
  },
  {
    "id": "mlh-events",
    "name": "Major League Hacking (MLH)",
    "connector": "exa-html",
    "url": "https://www.mlh.com/events/prizes",
    "category": "college",
    "coords": [
      40.71,
      -74.01
    ],
    "cadence_minutes": 360,
    "trust_weight": 0.93,
    "enabled": true
  },
  {
    "id": "kaggle-competitions",
    "name": "Kaggle Competitions API",
    "connector": "json-api",
    "url": "https://www.kaggle.com/api/v1/competitions/list",
    "category": "research",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 360,
    "trust_weight": 0.95,
    "enabled": true
  },
  {
    "id": "github-education",
    "name": "GitHub Education Student Pack",
    "connector": "exa-html",
    "url": "https://education.github.com/pack",
    "category": "college",
    "coords": [
      37.77,
      -122.42
    ],
    "cadence_minutes": 1440,
    "trust_weight": 0.96,
    "enabled": true
  },
  {
    "id": "astana-hub",
    "name": "Astana Hub Programs & Hackathons",
    "connector": "exa-html",
    "url": "https://astanahub.com/en/startup/",
    "category": "kazakhstan",
    "coords": [
      51.16,
      71.47
    ],
    "cadence_minutes": 180,
    "trust_weight": 0.98,
    "enabled": true
  },
  {
    "id": "digitalbusiness-kz",
    "name": "Digital Business KZ",
    "connector": "exa-html",
    "url": "https://digitalbusiness.kz/",
    "category": "kazakhstan",
    "coords": [
      43.24,
      76.89
    ],
    "cadence_minutes": 120,
    "trust_weight": 0.94,
    "enabled": true
  },
  {
    "id": "bluescreen-kz",
    "name": "Bluescreen.kz",
    "connector": "exa-html",
    "url": "https://bluescreen.kz/",
    "category": "kazakhstan",
    "coords": [
      43.24,
      76.89
    ],
    "cadence_minutes": 180,
    "trust_weight": 0.9,
    "enabled": true
  },
  {
    "id": "most-ventures",
    "name": "MOST Ventures & Incubator",
    "connector": "exa-html",
    "url": "https://mostfund.vc/",
    "category": "kazakhstan",
    "coords": [
      43.24,
      76.89
    ],
    "cadence_minutes": 360,
    "trust_weight": 0.92,
    "enabled": true
  }
];

export function getAllItems() { return CONTENT_DB; }
