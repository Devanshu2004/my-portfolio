export type SceneKey = "f1" | "stocks" | "patient" | "gambling" | "face" | "interview" | "flaw";
export type MiniKey = "medallion" | "chain" | "survey" | "circuit" | "baseball" | "funnel" | "interview";

export type Num = { value: number; label: string; prefix?: string; suffix?: string; decimals?: number };

export type Project = {
  slug: string;
  title: string;
  short: string;
  org: string;
  role: string;
  period: string;
  featured: boolean;
  scene?: SceneKey;
  mini?: MiniKey;
  accent: string;
  summary: string;
  metrics: { value: string; label: string }[];
  tags: string[];
  glance: { what: string; who: string; changed: string; role: string };
  problem: string[];
  architecture: { title: string; steps: { label: string; detail: string }[] };
  numbers: Num[];
  decisions?: { chosen: string; rejected: string; why: string }[];
  tech: string[];
  links?: { label: string; href: string }[];
  videos?: { id: string; title: string }[];
  images?: { src: string; alt: string; caption: string; shot?: boolean; wide?: boolean }[];
  privateNote?: string[];
  extras?: "f1";
};

export const projects: Project[] = [
  // ───────────────────────── FEATURED ─────────────────────────
  {
    slug: "f1-driver-behaviour-research",
    title: "Learning Driver Behaviour in Real Time",
    short: "Forecasting every Formula 1 car’s next 30 seconds, live, from the public timing feed.",
    org: "Boston University · Faculty of Computing & Data Sciences",
    role: "Graduate Research Assistant · solo research with my faculty advisor",
    period: "Jun 2026 – Present",
    featured: true,
    scene: "f1",
    accent: "#C8553D",
    summary:
      "One model per driver, all running together: every car’s next 30 seconds of path, speed, throttle, braking and gear, forecast live from the public timing feed. At the Qatar Grand Prix the forecasts landed within 12.6 m at 5 s and 52 m at 30 s, 31× closer than projecting each car’s current speed.",
    metrics: [
      { value: "12.6 m", label: "median miss @ 5 s" },
      { value: "31×", label: "vs. constant velocity @ 30 s" },
      { value: "16 / 24", label: "overtakes called early" },
    ],
    tags: ["PyTorch", "Cross-agent attention", "Azure MLOps", "Real-time inference"],
    glance: {
      what: "A real-time forecasting system for the entire Formula 1 field: where every car will be, and how it will drive, over the next 30 seconds.",
      who: "Race strategy and broadcast teams, and anyone who needs to anticipate many interacting agents at once.",
      changed: "From the public timing feed alone, forecasts beyond 5 seconds are 16–31× closer than a constant-velocity projection, and the system runs live during races.",
      role: "I design, train and deploy the model and the live system, as solo research with my faculty advisor.",
    },
    problem: [
      "A car’s next 30 seconds depend on more than its own telemetry. Drivers react to the cars around them: they defend, attack, follow a tow, back off in traffic. A model that treats each driver in isolation misses exactly the moments that matter.",
      "The only data available live is the public timing feed, and it is noisy: about 15% of position updates repeat the previous one, the field had 1,387 gaps longer than a second at Qatar, and 45% of updates disagree with the car’s own speed. The system has to forecast through all of that, every cycle, for every car still running.",
    ],
    architecture: {
      title: "From timing feed to forecast",
      steps: [
        { label: "Public timing feed", detail: "Positions and telemetry for every car, streamed live" },
        { label: "Azure Event Hubs", detail: "Event-driven ingestion at a 0.1 s tick" },
        { label: "Data Factory + Databricks", detail: "Cleaning, circuit map, per-driver features" },
        { label: "Cross-agent model", detail: "Per-driver encoder-decoder; each driver watches up to 5 nearest cars within 150 m" },
        { label: "Docker inference", detail: "30 s forecasts of path, speed, throttle, braking and gear" },
        { label: "Pit Wall app", detail: "Forecast lines, influence links, crash flags" },
      ],
    },
    numbers: [
      { value: 12.6, decimals: 1, suffix: " m", label: "median miss 5 s ahead (Qatar)" },
      { value: 52.4, decimals: 1, suffix: " m", label: "median miss 30 s ahead (Qatar)" },
      { value: 31, suffix: "×", label: "closer than constant velocity at 30 s" },
      { value: 16, suffix: " / 24", label: "on-track overtakes called before they happened" },
      { value: 3, suffix: " / 3", label: "retirements flagged “crash?”, no false flags" },
      { value: 8, label: "live 2026 Grands Prix" },
    ],
    decisions: [
      {
        chosen: "Let the driver models influence one another: each driver attends to up to 5 nearest cars within 150 m and learns how strongly each one affects him.",
        rejected: "One isolated model per driver (the original approach).",
        why: "Interaction is the point. In Qatar the model drew 4,540 influence links with a median strength of 0.64, and cars that were merely nearby but not racing received close to zero weight.",
      },
      {
        chosen: "Forecast position directly as distance along the lap and offset from the centre line, with a map of each circuit built into the model (v2.1).",
        rejected: "Forecast freely in x/y, then lay the result onto a circuit map afterwards (v2.0).",
        why: "Forecasts stay on the circuit. Qatar’s 30 s miss was 52.4 m against 170.6 m at São Paulo, though model, training, track and feed all changed between the two races.",
      },
      {
        chosen: "Score accuracy by replaying the public feed through the same live system after the race.",
        rejected: "Quoting only what happened to reach the screen live.",
        why: "The live run had gaps; the replay is honest and repeatable: 7,876 forecasts scored across 21 cars at Qatar.",
      },
    ],
    tech: ["PyTorch", "Python", "Azure Event Hubs", "Azure Data Factory", "Databricks", "Docker", "BU GPU cluster", "Netlify"],
    links: [{ label: "Pit Wall: the live app", href: "https://pit-wall-f1.netlify.app/" }],
    privateNote: ["The full race reports and the model code stay private. Reports are available on request."],
    extras: "f1",
  },
  {
    slug: "patient-safety-data",
    title: "Patient Safety Explorer",
    short: "State hospital adverse-event records, obtained, cleaned and mapped down to the facility.",
    org: "MuckRock Foundation",
    role: "Data Science Intern",
    period: "May 2026 – Sept 2026",
    featured: true,
    scene: "patient",
    accent: "#3E7C74",
    summary:
      "Every state requires hospitals to report serious adverse events, but in fifty formats and often not publicly. I architected the initiative, mapped reporting rules across all 50 states and owned the ETL that turns records-request files into facility-level data on a map. California, Colorado, Michigan and Washington are live so far.",
    metrics: [
      { value: "4", label: "states mapped to the facility" },
      { value: "188K", label: "rows in Washington’s file alone" },
      { value: "+26%", label: "Colorado incidents in one year" },
    ],
    tags: ["ETL", "Public records", "Geospatial", "Statistical analysis"],
    glance: {
      what: "The Patient Safety Explorer: hospital and facility adverse-event records from state agencies, standardized and mapped to the facility they happened at.",
      who: "Accountability journalists, public-health researchers and the volunteers who file records requests in their own states.",
      changed: "Records that sat unexamined in state files can now be compared side by side, and the comparison showed that “adverse event” means very different things from state to state.",
      role: "I architected the initiative, mapped the 50 state reporting frameworks and owned the end-to-end ETL and analysis.",
    },
    problem: [
      "Every state requires hospitals to report when something goes seriously wrong: a fall, a surgical error, abuse, neglect. On paper it is public information. In practice it is fifty different databases in fifty formats, and in many states it is not public at all.",
      "The files that do come back are messy. Washington’s runs to about 188,000 rows, of which only around 3,000 contain a real, reportable event. Finding those is most of the job.",
      "Once cleaned, the states told very different stories. In California about two-thirds of reports fall under “Care Management”, led by pressure ulcers. In Colorado almost two-thirds are physical abuse, neglect or missing persons, with more than 6,000 abuse reports in two years.",
    ],
    architecture: {
      title: "From a records request to a pin on the map",
      steps: [
        { label: "Request", detail: "Public-records requests to state health agencies; rules mapped for all 50 states" },
        { label: "Extract", detail: "Each state’s file, in whatever format it arrives" },
        { label: "Clean", detail: "Filter to real, reportable events (Washington: ~188K rows → ~3K)" },
        { label: "Standardize", detail: "One schema for event types and facilities across states" },
        { label: "Map", detail: "Every record placed at the hospital or facility where it happened" },
      ],
    },
    numbers: [
      { value: 4, label: "states live: CA, CO, MI, WA" },
      { value: 188, suffix: "K", label: "rows in Washington’s file" },
      { value: 3, prefix: "~", suffix: "K", label: "usable events in that file" },
      { value: 6, suffix: "K+", label: "Colorado abuse reports in two years" },
      { value: 26, prefix: "+", suffix: "%", label: "Colorado’s reported incidents in one year" },
      { value: 50, label: "state reporting frameworks mapped" },
    ],
    decisions: [
      {
        chosen: "Keep each state’s own event categories alongside a shared schema",
        rejected: "Forcing every record into one national taxonomy",
        why: "California’s “Care Management” and Colorado’s abuse-heavy reporting aren’t the same thing; flattening them would hide the very differences worth reporting.",
      },
      {
        chosen: "Report Colorado’s 26% jump as an open question",
        rejected: "Calling it a rise in harm",
        why: "It could mean more is going wrong, or that facilities finally started reporting properly. The data alone can’t say which.",
      },
      {
        chosen: "A repeatable pipeline built to keep running for years",
        rejected: "A one-off scrape",
        why: "New states and new years of data should drop into the same process, so the project grows instead of going stale.",
      },
    ],
    tech: ["Python", "SQL", "Pandas", "ETL", "Geospatial mapping", "Statistical analysis"],
    privateNote: [
      "The full investigation, including which hospitals and facilities stand out, is still being written and isn’t shown here before publication.",
    ],
  },
  {
    slug: "military-gambling-investigation",
    title: "US Military Gambling Investigation",
    short: "Hundreds of unstructured PDFs turned into the data behind a $70.9M story.",
    org: "MuckRock Foundation",
    role: "Data Science Consultant · led a team of five",
    period: "Sep 2025 – May 2026",
    featured: true,
    scene: "gambling",
    accent: "#A87B22",
    summary:
      "I led a five-member team that built a pipeline from OCR through SQL and Claude Code analysis, turning hundreds of unstructured PDFs into structured data. It exposed a $70.9M U.S. military gambling program across 37 locations, with revenue concentrated at top-performing bases and clustered across East Asia.",
    metrics: [
      { value: "$70.9M", label: "program exposed" },
      { value: "37", label: "locations" },
      { value: "$179M+", label: "revenue concentration" },
    ],
    tags: ["OCR", "SQL", "Claude Code", "Time-series analysis"],
    glance: {
      what: "A document-to-data pipeline and analysis of the U.S. military’s gambling business.",
      who: "Investigative journalists and the public, via MuckRock’s published reporting.",
      changed: "Records locked in hundreds of PDFs became structured datasets exposing a $70.9M program across 37 locations.",
      role: "I led the five-member team and the analysis.",
    },
    problem: [
      "The records existed, but as hundreds of unstructured PDFs: scanned pages, inconsistent tables, no common format. Nothing could be summed, compared or mapped until it was turned into data.",
    ],
    architecture: {
      title: "From scanned pages to findings",
      steps: [
        { label: "PDF records", detail: "Hundreds of unstructured documents" },
        { label: "OCR", detail: "Extract text and tables from every page" },
        { label: "SQL", detail: "Structured tables, one row per location and period" },
        { label: "Claude Code analysis", detail: "Cleaning, joins and checks at scale" },
        { label: "Time-series + geography", detail: "Revenue concentration and East Asia clustering" },
        { label: "Publication", detail: "Findings supporting MuckRock’s reporting" },
      ],
    },
    numbers: [
      { value: 70.9, decimals: 1, prefix: "$", suffix: "M", label: "gambling program exposed" },
      { value: 37, label: "locations" },
      { value: 179, prefix: "$", suffix: "M+", label: "revenue concentration at top bases" },
      { value: 5, label: "team members led" },
    ],
    tech: ["OCR", "SQL", "Python", "Claude Code", "Time-series analysis"],
    links: [
      {
        label: "Read: How to dig into the money behind the US military’s gambling business (MuckRock, Jun 24 2026)",
        href: "https://www.muckrock.com/news/archives/2026/jun/24/how-to-dig-into-the-money-behind-the-us-militarys-gambling-business/",
      },
    ],
  },
  {
    slug: "dummy-stocks",
    title: "Dummy Stocks",
    short: "Trade real US stocks with imaginary money, and test price predictions fairly against the market.",
    org: "Personal project",
    role: "Designed and built by me, with the help of Claude Code",
    period: "Dec 2026 – Present",
    featured: true,
    scene: "stocks",
    accent: "#3E7C74",
    summary:
      "A stock market simulator that gives you $100,000 of imaginary money to buy and sell real US stocks and ETFs. Its research lab, in progress, takes price predictions from machine-learning models before the market moves, then draws the real price over them and scores every model.",
    metrics: [
      { value: "$100K", label: "imaginary starting money" },
      { value: "24/7", label: "demo market, no sign-up" },
      { value: "92", label: "automated tests" },
    ],
    tags: ["React", "TypeScript", "Python", "PostgreSQL", "REST API", "Machine Learning", "Finance"],
    glance: {
      what: "A trading simulator for real US stocks and ETFs, with a research lab for testing price-prediction models against the market.",
      who: "Anyone who wants to learn investing without risking money, and me, as a fair test bench for my own time-series models.",
      changed: "The trading simulator is live. The research lab is built and tested locally on simulated prices, and is not switched on in the live site yet.",
      role: "I designed and built the simulator, the research API and the Python client, with the help of Claude Code.",
    },
    problem: [
      "I wanted to learn how investing works without risking money. In Dummy Stocks you search stocks and ETFs, read line and candlestick charts from one day to five years, and buy or sell in dollars or fractional shares. Orders placed while the market is closed fill at the next opening price.",
      "I also needed a fair way to test my own time-series models, including one that studies how other models’ predictions influence its own. A backtest can quietly look into the future, so the research lab accepts a live prediction only for price bars that have not opened yet.",
      "It runs entirely on free services. A demo market of made-up companies is open around the clock with no sign-up, and real prices come through the visitor’s own free Alpaca key.",
    ],
    architecture: {
      title: "From a prediction to a score",
      steps: [
        { label: "Read", detail: "Models read prices through a REST API or the Python client" },
        { label: "Predict", detail: "Live predictions are accepted only for bars that have not opened" },
        { label: "Lock", detail: "Predictions can’t be edited; backtests are scored separately" },
        { label: "Compare", detail: "The real price is drawn over each prediction as the bars arrive" },
        { label: "Score", detail: "Average error, RMSE, direction accuracy and range coverage, against a “price will not change” baseline" },
      ],
    },
    numbers: [
      { value: 92, label: "automated tests" },
      { value: 121, label: "browser checks of wrong inputs" },
      { value: 5, label: "years of chart history, down to one day" },
    ],
    decisions: [
      {
        chosen: "An append-only ledger, in whole cents and millionths of a share",
        rejected: "Storing a running balance",
        why: "The portfolio is always calculated from what actually happened, splits and dividends included, and rounding never drifts.",
      },
      {
        chosen: "No accounts: the portfolio and Alpaca key stay in the browser",
        rejected: "Sign-ups and tracking",
        why: "The key is sent only to Alpaca, and only to read prices. No real orders are ever placed.",
      },
      {
        chosen: "A “price will not change” baseline beside every model",
        rejected: "Showing a model’s error on its own",
        why: "An error means little until it is compared with the simplest possible guess.",
      },
      {
        chosen: "One NYSE calendar, with holidays and half days",
        rejected: "Assuming every weekday is a trading day",
        why: "Orders, charts and scoring all have to agree on when the market is open.",
      },
    ],
    images: [
      { src: "/photos/dummy-stocks-novalt.webp", alt: "Dummy Stocks page for the made-up company Novalight Chips: a one-day price chart, a watchlist and a buy and sell panel", caption: "A stock page: price chart, watchlist and order panel", shot: true, wide: true },
      { src: "/photos/dummy-stocks-portfolio.webp", alt: "Dummy Stocks home page showing a new imaginary portfolio of $100,000 in cash", caption: "Portfolio home, at the start with $100,000", shot: true },
      { src: "/photos/dummy-stocks-markets.webp", alt: "Dummy Stocks markets page listing demo funds, biggest risers, biggest fallers and most traded", caption: "Markets. All screens show the demo: made-up companies, simulated prices", shot: true },
    ],
    tech: ["React 19", "TypeScript", "Vite", "React Router", "TradingView Lightweight Charts", "Netlify Functions", "PostgreSQL (Neon)", "Python", "Vitest", "Playwright", "Alpaca Market Data API"],
    links: [{ label: "GitHub: dummy-stocks", href: "https://github.com/Devanshu2004/dummy-stocks" }],
  },
  {
    slug: "ai-face-generator",
    title: "AI Face Generator",
    short: "Text in, a talking AI interviewer out.",
    org: "AQe Digital",
    role: "Data Science Intern · AI/ML Engineer",
    period: "Jan 2025 – Apr 2025",
    featured: true,
    scene: "face",
    accent: "#C8553D",
    summary:
      "The AI Interview System’s video round needed an interviewer that was itself AI-generated. I co-designed a 1.9M-parameter Attention U-Net that turns text into a speaking face, with 468 facial landmarks aligned to phonetic translations. It reached 87% accuracy and was production-deployed for Zoom-based interviews.",
    metrics: [
      { value: "1.9M", label: "parameters" },
      { value: "87%", label: "accuracy" },
      { value: "468", label: "facial landmarks" },
    ],
    tags: ["Computer vision", "Attention U-Net", "Generative video"],
    glance: {
      what: "A model that takes text and generates video of an AI face speaking it.",
      who: "The video interview round of AQe Digital’s AI Interview System.",
      changed: "The interviewer in the video round could be fully AI-generated; the model was production-deployed for Zoom-based hiring interviews.",
      role: "I co-designed the Attention U-Net; the phase-1 backend demo is on my GitHub.",
    },
    problem: [
      "The AI Interview System was designed to automate the whole hiring process, including a video call between interviewer and candidate. To automate that round, the interviewer had to be AI-generated too, and convincing enough to hold a real conversation.",
      "This was both a personal project and a sub-project of my internship. The network was trained for 1,000 epochs with 468 facial landmark points aligned to different phonetic translations.",
    ],
    architecture: {
      title: "From text to a speaking face",
      steps: [
        { label: "Text", detail: "What the interviewer should say" },
        { label: "Phonetic translation", detail: "Text broken into speech sounds" },
        { label: "Landmark motion", detail: "468 facial landmarks aligned to each sound" },
        { label: "Attention U-Net", detail: "1.9M parameters generate the face frames" },
        { label: "Video call", detail: "Streamed into the Zoom-based interview" },
      ],
    },
    numbers: [
      { value: 1.9, decimals: 1, suffix: "M", label: "model parameters" },
      { value: 87, suffix: "%", label: "accuracy" },
      { value: 468, label: "facial landmarks" },
      { value: 1000, label: "training epochs" },
    ],
    tech: ["Python", "Computer vision", "Attention U-Net", "Facial landmarks", "Neural networks"],
    videos: [{ id: "YgNQQnXV6bI", title: "AI Face Generator demo" }],
    links: [{ label: "GitHub: Face-Animator (phase-1 backend demo)", href: "https://github.com/Devanshu2004/Face-Animator" }],
  },
  {
    slug: "machine-part-flaw-detection",
    title: "Detection of Flaws in Machine Parts",
    short: "A $90 ultrasonic scanner that finds deformations the eye can’t see.",
    org: "VVP Engineering College · government-funded research",
    role: "Researcher & builder",
    period: "Undergraduate research",
    featured: true,
    scene: "flaw",
    accent: "#A87B22",
    summary:
      "Machine parts were arriving deformed in ways invisible to the naked eye. With a government grant of just $90, I built a prototype that scans an object level by level with an ultrasonic sensor, builds a 3D point cloud, compares it with a reference and pinpoints the defect.",
    metrics: [
      { value: "$90", label: "total budget" },
      { value: "360°", label: "sweep per level" },
      { value: "3D", label: "point-cloud diff" },
    ],
    tags: ["Point clouds", "Arduino", "Python", "OpenCV"],
    glance: {
      what: "A low-cost prototype that detects deformation defects in machine parts using 3D point clouds.",
      who: "Manufacturers and buyers checking parts damaged in transport.",
      changed: "A cost-effective alternative to expensive inspection, built for under $90.",
      role: "I came up with the idea, won the grant and built the prototype.",
    },
    problem: [
      "The idea came from a client meeting while I was a WordPress developer at Growmore. The CEO of Innovative Engineering Products described a recurring problem: machine parts arriving with deformations, some not visible to the naked eye.",
      "My professor suggested applying for a government grant. I planned to use computer vision, but that needed about $600, and the grant was $90. So I switched to an ultrasonic sensor: slower to process, but it met the goal of a cost-effective solution. After many failed attempts and guidance from faculty, the prototype worked.",
    ],
    architecture: {
      title: "How a scan works",
      steps: [
        { label: "Reference cloud", detail: "A 3D point cloud of the ideal part" },
        { label: "Turntable", detail: "The test object rotates 360°" },
        { label: "Ultrasonic sweep", detail: "One level of points per rotation" },
        { label: "Climb one tick", detail: "Repeat until the whole object is captured" },
        { label: "Compare", detail: "Test cloud vs reference" },
        { label: "Locate", detail: "The exact position of the defect, highlighted" },
      ],
    },
    numbers: [
      { value: 90, prefix: "$", label: "grant-funded budget" },
      { value: 600, prefix: "$", label: "computer-vision estimate it replaced" },
      { value: 360, suffix: "°", label: "sweep per level" },
    ],
    decisions: [
      {
        chosen: "An ultrasonic distance sensor on a rotating platform.",
        rejected: "Computer vision (about $600 of hardware).",
        why: "The grant was $90. The sensor raised processing time but kept the solution cost-effective, which was the goal.",
      },
    ],
    tech: ["Python", "OpenCV", "NumPy", "Arduino", "Ultrasonic sensor"],
    images: [
      { src: "/photos/dfmp-rig.jpg", alt: "The flaw-detection prototype: ultrasonic sensor on brass rails above a turntable, wired to an Arduino", caption: "The prototype" },
      { src: "/photos/dfmp-ideal.png", alt: "Blue point cloud of the ideal object", caption: "Ideal object: the reference point cloud" },
      { src: "/photos/dfmp-test.png", alt: "Red point cloud of the test object", caption: "Test object: a toy figure damaged at the top" },
      { src: "/photos/dfmp-error.png", alt: "Point cloud highlighting the defect in red", caption: "Error plot: the defect, highlighted in red" },
    ],
    links: [{ label: "GitHub: DFMP", href: "https://github.com/Devanshu2004/DFMP" }],
  },

  // ───────────────────────── MORE PROJECTS ─────────────────────────
  {
    slug: "f1-miami-gp-big-data",
    title: "F1 Race Analytics Platform: Miami GP",
    short: "Telemetry, team radio and social sentiment in one Azure big-data platform.",
    org: "Boston University · DS591 Engineering Big Data Workloads",
    role: "Team Lead",
    period: "Spring 2026",
    featured: false,
    mini: "medallion",
    accent: "#C8553D",
    summary:
      "I led a team building a full-stack F1 analytics platform on Azure that analyzed the 2026 Miami Grand Prix. It combines historical telemetry, team-radio communications and social-media sentiment in a medallion architecture feeding a race-position model, with a live streaming path to Power BI.",
    metrics: [
      { value: "4", label: "medallion layers" },
      { value: "12", label: "radio event types" },
      { value: "Live", label: "race streaming" },
    ],
    tags: ["Azure", "Medallion architecture", "Bi-LSTM", "Power BI"],
    glance: {
      what: "A big-data platform that predicts race position from telemetry, radio and sentiment, historically and live.",
      who: "F1 analysts; built for DS591, Engineering Big Data Workloads.",
      changed: "Four parallel pipelines feed one predictive model, and a live path streams the race into Power BI.",
      role: "I led the team.",
    },
    problem: [
      "Race outcomes depend on telemetry, strategy calls and even driver mood. The goal was to bring all of it into one scalable platform that works on historical seasons and on a live race.",
    ],
    architecture: {
      title: "Medallion architecture",
      steps: [
        { label: "Bronze", detail: "Raw FastF1/OpenF1 telemetry, laps, weather, radio MP3s, social posts" },
        { label: "Silver", detail: "Cleaned and aligned; radio transcribed with Whisper and classified into 12 event types" },
        { label: "Gold", detail: "Per-driver features: driver ahead and behind, gaps, radio and social signals" },
        { label: "Platinum", detail: "Bi-LSTM per driver (30 s windows, 300 steps) + Random Forest aggregator" },
        { label: "Live", detail: "F1 timing → Event Hub → Stream Analytics → Power BI" },
      ],
    },
    numbers: [
      { value: 4, label: "medallion layers" },
      { value: 12, label: "team-radio event types" },
      { value: 300, label: "telemetry steps per 30 s window" },
    ],
    tech: ["Azure Functions", "ADLS Gen2", "Event Hub", "Stream Analytics", "Power BI", "Whisper", "TextBlob", "Bi-LSTM", "Random Forest", "FastF1", "OpenF1"],
    links: [{ label: "GitHub: ds591-Formula-1-Project", href: "https://github.com/Devanshu2004/ds591-Formula-1-Project" }],
  },
  {
    slug: "chaingrant-blockchain",
    title: "ChainGrant: On-Chain Federal Grant Certificates",
    short: "Tamper-proof federal grant records as NFTs, with Merkle proofs and anomaly attestations.",
    org: "Boston University · CS595 Blockchains and Their Applications",
    role: "Team member · team of 4",
    period: "Spring 2026",
    featured: false,
    mini: "chain",
    accent: "#3E7C74",
    summary:
      "A grant-allocation tracker on Ethereum: every federal grant becomes an ERC-721 certificate with a lifecycle state machine and two-role approval, batches are anchored with Merkle roots, and statistical anomalies are attested on-chain. Includes a Flask/Web3.py backend and a React explorer.",
    metrics: [
      { value: "3", label: "smart contracts" },
      { value: "5", label: "lifecycle states" },
      { value: "Sepolia", label: "testnet deploy" },
    ],
    tags: ["Solidity", "ERC-721", "Merkle proofs", "Web3.py"],
    glance: {
      what: "An NFT-based, tamper-proof tracker for federal grant allocations.",
      who: "Auditors and the public, who need to verify grant records independently.",
      changed: "Any grant record can be verified against its on-chain hash or Merkle proof, and anomalies are permanently attested.",
      role: "Team member on a four-person team for CS595.",
    },
    problem: [
      "Public grant data can change quietly after the fact. ChainGrant anchors each record on-chain so that any later change is detectable, and flags statistically unusual awards in a way no one can erase.",
    ],
    architecture: {
      title: "Data to chain to explorer",
      steps: [
        { label: "Grant data", detail: "Massachusetts federal awards (USASpending-style export)" },
        { label: "Flask API + Postgres", detail: "SHA-256 record hashes, Merkle batches, proofs" },
        { label: "GrantCertificate", detail: "ERC-721 + lifecycle + reviewer/auditor approval" },
        { label: "MerkleAnchor", detail: "Batch roots and inclusion proofs" },
        { label: "AnomalyOracle", detail: "scipy statistics attested on-chain" },
        { label: "React explorer", detail: "Browse, verify and watch the anomaly log" },
      ],
    },
    numbers: [
      { value: 3, label: "Solidity contracts on Sepolia" },
      { value: 5, label: "lifecycle states, Awarded → Completed / Revoked" },
      { value: 2, label: "approval roles before minting" },
    ],
    tech: ["Solidity", "Hardhat", "OpenZeppelin", "Flask", "Web3.py", "PostgreSQL", "React", "Vite", "Docker", "SciPy", "Slither"],
    links: [
      { label: "GitHub: grant-allocation-tracker", href: "https://github.com/Devanshu2004/grant-allocation-tracker" },
      { label: "GrantCertificate on Sepolia Etherscan", href: "https://sepolia.etherscan.io/address/0xF5AD495eBdfF1069d98C293f0414BA8F1F84fC49" },
    ],
  },
  {
    slug: "bartaco-people-analytics",
    title: "Bartaco: Improving Employee Feedback",
    short: "Redesigning a restaurant chain’s post-shift survey so it says something.",
    org: "Boston University · People Management",
    role: "Team Lead · team of 5",
    period: "Spring 2026",
    featured: false,
    mini: "survey",
    accent: "#A87B22",
    summary:
      "Bartaco asked every employee one question at clock-out, rate your shift from 1 to 5, and every store averaged 4.7–4.8. After interviewing the Chief People Officer, my team proposed a redesign that captures honest, actionable feedback.",
    metrics: [
      { value: "4.7", label: "stuck average (of 5)" },
      { value: "1–7", label: "proposed scale" },
      { value: "5 min", label: "paid survey window" },
    ],
    tags: ["People analytics", "Survey design", "Qualtrics XM"],
    glance: {
      what: "A people-analytics study and redesign of Bartaco’s end-of-shift employee survey.",
      who: "Bartaco’s People Team and restaurant managers.",
      changed: "A practical plan to turn a habit-driven 1–5 score into honest quantitative and qualitative feedback.",
      role: "I led the five-person team.",
    },
    problem: [
      "Employees could skip the rating or tap 5 out of habit or perceived pressure, so the scores barely moved and told managers nothing about staffing, workload or support.",
    ],
    architecture: {
      title: "The proposed redesign",
      steps: [
        { label: "1–7 scale", detail: "Moderate answers feel less extreme" },
        { label: "Emoji slider", detail: "A more engaging way to answer" },
        { label: "Open-ended why", detail: "One or two short questions explaining the rating" },
        { label: "Qualtrics XM", detail: "Confidential collection, with AI theme detection if available" },
        { label: "Analysis", detail: "Descriptives, cross-tabs, thematic coding" },
        { label: "Feedback loop", detail: "Monthly changes shared back; pilot, then roll out" },
      ],
    },
    numbers: [
      { value: 4.7, decimals: 1, label: "typical store average on a 1–5 scale" },
      { value: 7, label: "points on the proposed scale" },
      { value: 5, label: "extra paid minutes to answer" },
    ],
    decisions: [
      {
        chosen: "Keep the survey short but widen it to 1–7, add an emoji slider and open-ended questions.",
        rejected: "Keeping the single 1–5 question.",
        why: "Averages of 4.7–4.8 that never change suggest habit or pressure, not real sentiment; the scale and open questions capture both quantity and the reasons behind it.",
      },
    ],
    tech: ["Qualtrics XM", "Survey design", "Mixed methods", "Thematic coding", "People analytics"],
  },
  {
    slug: "ai-interview-system",
    title: "AI Interview System",
    short: "An end-to-end automated hiring pipeline, from job description to HR dashboard.",
    org: "AQe Digital",
    role: "Data Science Intern · AI/ML Engineer",
    period: "Jan 2025 – Apr 2025",
    featured: false,
    scene: "interview",
    mini: "interview",
    accent: "#3E7C74",
    summary:
      "A product that automates hiring end to end: it writes the job description, shortlists candidates from their résumés, generates three interview rounds tailored to each candidate, conducts them with an AI interviewer, and watches for cheating with real-time gaze tracking backed by a vector database on Google Cloud.",
    metrics: [
      { value: "3", label: "tailored rounds" },
      { value: "Real-time", label: "gaze tracking" },
      { value: "End-to-end", label: "hiring pipeline" },
    ],
    tags: ["NLP", "Vector database", "Gaze tracking", "OpenAI API"],
    glance: {
      what: "An AI system that runs the hiring process from job description to final report.",
      who: "Companies that receive large volumes of applications and run mass hiring.",
      changed: "Shortlisting, interviewing and first-pass evaluation happen automatically, saving significant time for hiring teams.",
      role: "I built the gaze-tracking vector database and the AI video interviewer (see AI Face Generator).",
    },
    problem: [
      "Companies receive far more applications than they can interview. The AI Interview System automates the whole funnel while keeping the assessment fair, including detecting when a candidate is distracted or cheating.",
    ],
    architecture: {
      title: "The hiring pipeline",
      steps: [
        { label: "Job description", detail: "Generated with the OpenAI API" },
        { label: "Résumé shortlisting", detail: "NLTK keyword vectors checked against the JD" },
        { label: "3 tailored rounds", detail: "Questions generated for each candidate" },
        { label: "AI video interview", detail: "Deep-neural-network interviewer" },
        { label: "Gaze tracking", detail: "Face calibration + Google Cloud vector database" },
        { label: "HR dashboard", detail: "Results emailed to HR; data stored in MySQL" },
      ],
    },
    numbers: [
      { value: 3, label: "interview rounds tailored to each candidate" },
      { value: 87, suffix: "%", label: "accuracy of the AI interviewer’s face model" },
    ],
    tech: ["Python", "OpenAI API", "NLTK", "MySQL", "Google Cloud", "Vector database", "Deep neural networks"],
    videos: [{ id: "TWEC973jaQw", title: "AI Interview System demo" }],
    privateNote: [
      "I wasn’t permitted to share the product’s URL or code, which is why I made the demo video. It is also on LinkedIn, as a repost on my account and as a post by my team lead.",
    ],
  },
  {
    slug: "homerunhub-baseball",
    title: "HomerunHub: Baseball Analytics",
    short: "Predictive models and a live dashboard for 868 baseball players.",
    org: "AQe Digital",
    role: "Data Science Intern",
    period: "Jan 2025 – Apr 2025",
    featured: false,
    mini: "baseball",
    accent: "#C8553D",
    summary:
      "A full-stack analytics platform built from zero: data ingestion, predictive models of player reliability for 868 baseball players, and an interactive Dash/Plotly/ReactJS dashboard deployed for stakeholder decisions.",
    metrics: [
      { value: "868", label: "players modeled" },
      { value: "Live", label: "production site" },
      { value: "Full-stack", label: "from zero" },
    ],
    tags: ["Predictive modeling", "Dash", "Plotly", "ReactJS"],
    glance: {
      what: "An analytics platform that predicts baseball players’ reliability.",
      who: "Stakeholders making team and player decisions.",
      changed: "Predictions and insights in an interactive dashboard on a live production website.",
      role: "I built the platform end to end during my internship.",
    },
    problem: ["Turning raw baseball statistics into something decision-makers can use: predictions of player reliability, explained visually."],
    architecture: {
      title: "End to end",
      steps: [
        { label: "Ingest", detail: "Player and game statistics" },
        { label: "Model", detail: "Predict reliability for 868 players" },
        { label: "Dashboard", detail: "Dash / Plotly / ReactJS" },
        { label: "Deploy", detail: "Live site for stakeholders" },
      ],
    },
    numbers: [{ value: 868, label: "players modeled" }],
    tech: ["Python", "Dash", "Plotly", "ReactJS", "Predictive modeling"],
    links: [{ label: "GitHub: AQe-Digital (HomerunHub)", href: "https://github.com/Devanshu2004/AQe-Digital" }],
  },
  {
    slug: "flutura-churn-ab-testing",
    title: "Flutura: Churn & A/B Testing",
    short: "A churn classifier, validated by A/B test, that lifted sales 30%.",
    org: "Flutura Decision Sciences & Analytics",
    role: "Team Lead · team of 5",
    period: "May 2023 – Jul 2023",
    featured: false,
    mini: "funnel",
    accent: "#3E7C74",
    summary:
      "I led a five-member team analyzing 18 user KPIs for an e-commerce platform. We delivered a churn-classification pipeline validated by A/B hypothesis testing that drove a 30% sales uplift at 90% confidence, plus a Tableau dashboard and a faster client-facing frontend.",
    metrics: [
      { value: "18", label: "user KPIs" },
      { value: "+30%", label: "sales uplift" },
      { value: "90%", label: "confidence" },
    ],
    tags: ["Classification", "A/B testing", "Tableau"],
    glance: {
      what: "Churn prediction and A/B-tested interventions for an e-commerce platform.",
      who: "The platform’s product and marketing teams.",
      changed: "A validated 30% sales uplift at 90% confidence.",
      role: "I led the five-member team.",
    },
    problem: [
      "The platform was losing users without knowing who would leave or what would keep them. We needed a model that predicts churn, and proof that acting on it works.",
      "During the same engagement I also built a model suggesting which product notification to send, and a loan-sanction model with 91.987% accuracy.",
    ],
    architecture: {
      title: "From KPIs to a validated uplift",
      steps: [
        { label: "18 KPIs", detail: "User behaviour on the platform" },
        { label: "Churn classifier", detail: "Predict who is likely to leave" },
        { label: "A/B test", detail: "Intervention vs control" },
        { label: "Result", detail: "+30% sales at 90% confidence" },
        { label: "Tableau", detail: "Dashboard of key metrics" },
      ],
    },
    numbers: [
      { value: 18, label: "user KPIs analyzed" },
      { value: 30, suffix: "%", label: "sales uplift" },
      { value: 90, suffix: "%", label: "confidence" },
    ],
    tech: ["Python", "Scikit-Learn", "Classification", "Hypothesis testing", "Tableau"],
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const moreProjects = projects.filter((p) => !p.featured);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug)!;

// From the Qatar report's claims table (median miss in metres, model vs constant velocity).
export const f1Accuracy = {
  horizons: [0.5, 1, 2, 5, 10, 15, 20, 30],
  qatar: { model: [7.0, 8.0, 8.9, 12.6, 18.7, 28.1, 35.4, 52.4], cv: [7.7, 17.7, 46.7, 195.5, 523.2, 810.1, 1027.8, 1620.9] },
  saoPaulo: { model: [4.1, 6.7, 11.5, 31.9, 91.0, 123.5, 135.6, 170.6], cv: [6.0, 14.3, 39.7, 174.3, 469.4, 791.7, 1121.2, 1661.4] },
};

export const f1Overtakes = [
  { lap: 2, pass: "LIN › PER", ahead: 29, timingErr: 2.2, agree: "3/3", strength: "–" },
  { lap: 6, pass: "LIN › BOT", ahead: 22, timingErr: 6.3, agree: "2/2", strength: "0.68" },
  { lap: 9, pass: "LIN › ALB", ahead: 20, timingErr: 1.0, agree: "1/1", strength: "0.69" },
  { lap: 15, pass: "HAD › ALB", ahead: 23, timingErr: 3.4, agree: "2/2", strength: "0.86" },
  { lap: 16, pass: "NOR › COL", ahead: 24, timingErr: 8.0, agree: "2/2", strength: "0.70" },
];
