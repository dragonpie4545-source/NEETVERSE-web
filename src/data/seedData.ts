import type {
  BacklogItem,
  BookResource,
  Flashcard,
  MockAttempt,
  QuizQuestion,
  RevisionNote,
  StudySessionLog,
  StudyTask,
  SubscriptionPlan,
  SyllabusChapter,
  TimetableSlot,
  WorkspaceExtras,
} from '../types';

export const MOTIVATIONAL_QUOTES: Array<{ text: string; author: string }> = [
  { text: 'Consistency beats intensity. One revised NCERT page daily builds a 680+ foundation.', author: 'NEETVERSE Daily Focus' },
  { text: 'Treat every negative mark in mocks as a gift — it reveals a trap before exam Sunday.', author: 'NEET Strategy Desk' },
  { text: 'Your white coat is earned in quiet 50-minute focus blocks when no one is watching.', author: 'NEETVERSE Discipline' },
  { text: 'Master the basics in Physics, trust mechanisms in Chemistry, memorize every word of NCERT Biology.', author: 'AIIMS Ranker Note' },
];

export const UPCOMING_TESTS = [
  { id: 'ut1', title: 'NEETVERSE Grand Mock #09 (Full 180 Q)', date: 'This Sunday · 2:00 PM', duration: '180 min', subject: 'Full Syllabus' as const },
  { id: 'ut2', title: 'Botany NCERT Line Drill: Genetics & Cell', date: 'Wednesday · 6:00 PM', duration: '45 min', subject: 'Botany' as const },
  { id: 'ut3', title: 'Physics High-Yield: Electrostatics & Optics', date: 'Friday · 5:30 PM', duration: '60 min', subject: 'Physics' as const },
];

export const NCERT_IMPORTANT_LINES = [
  { id: 'nl1', subject: 'Botany' as const, chapter: 'Cell: The Unit of Life', line: 'Mitochondria, chloroplast, and peroxisomes are not considered part of the endomembrane system because their functions are not coordinated with it.' },
  { id: 'nl2', subject: 'Botany' as const, chapter: 'Molecular Basis of Inheritance', line: 'A promoter and terminator flank the structural gene in a transcription unit; the promoter is located towards the 5′ end of the coding strand.' },
  { id: 'nl3', subject: 'Zoology' as const, chapter: 'Human Reproduction', line: 'The corpus luteum secretes large amounts of progesterone which is essential for maintenance of the endometrium.' },
  { id: 'nl4', subject: 'Zoology' as const, chapter: 'Breathing and Exchange of Gases', line: 'Every 100 mL of oxygenated blood can deliver around 5 mL of O₂ to the tissues under normal physiological conditions.' },
  { id: 'nl5', subject: 'Chemistry' as const, chapter: 'Equilibrium', line: 'A buffer solution resists change in pH upon dilution or addition of small amounts of acid or alkali.' },
  { id: 'nl6', subject: 'Physics' as const, chapter: 'Ray Optics', line: 'Total internal reflection occurs when light travels from a denser medium to a rarer medium at an angle of incidence greater than the critical angle.' },
];

export const HELP_CENTRE_FAQS = [
  {
    q: 'How is my NEETVERSE subscription verified?',
    a: 'Paid plans (Plus ₹49/mo and Pro ₹99/mo) are activated exclusively after our server verifies the payment signature from Razorpay or a configured payment provider. Scanning a QR code alone never unlocks Premium.',
  },
  {
    q: 'Are my notes, highlights, and flashcards available offline?',
    a: 'Yes. Saved syllabus progress, revision notes, flashcards, highlights, and bookmarks are cached locally in your browser storage and automatically sync to your authenticated account when you are online.',
  },
  {
    q: 'How are Verified PYQs separated from AI-Generated questions?',
    a: 'Every question in the Question Bank carries an explicit source tag: Verified PYQ (with exam year), NCERT Practice, or AI-Generated. Generated practice questions are never labeled as previous-year exam questions.',
  },
  {
    q: 'Why does AI Tutor sometimes show a setup message?',
    a: 'AI Tutor calls the Gemini API securely through the backend server without exposing API keys in the browser. If the server environment variable GEMINI_API_KEY is missing, it shows a setup notice instead of fake replies.',
  },
  {
    q: 'Can I read my own NCERT PDF files inside Smart Book Pass?',
    a: 'Yes! Open any study guide in Smart Book Pass or click "Open Local PDF" to load a legally downloaded NCERT PDF directly from your device inside the reader without uploading commercial copyrighted books to our server.',
  },
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Free',
    monthlyPriceInr: 0,
    yearlyPriceInr: 0,
    tagline: 'Essential NEET prep always free',
    description: 'Build strong daily discipline with syllabus tracking, NCERT practice, study timer, and core revision tools.',
    ctaLabel: 'Current Free Tier',
    highlights: [
      'Complete Class 11 & 12 syllabus tracker',
      'Basic AI Tutor queries & NCERT help',
      'Study stopwatch, Pomodoro & daily timetable',
      'Essential Question Bank & Mistake Notebook',
      'Core flashcards, notes & free NCERT study guides',
    ],
    limits: {
      syllabusTracker: 'Full Access',
      aiTutor: 'Limited Daily',
      questionBank: 'Core + PYQs',
      mockTests: 'Chapter Drills',
      bookPass: 'Free Guides + Local PDF',
      analytics: 'Core Summary',
      backlogScheduler: 'Manual Backlog',
    },
  },
  {
    id: 'plus',
    name: 'NEETVERSE Plus',
    badge: 'Most Popular',
    monthlyPriceInr: 49,
    yearlyPriceInr: 499,
    tagline: 'Complete daily coaching toolkit',
    description: 'Unlock higher AI Tutor limits, spaced-repetition mastery, full-length mocks, deep analytics, and Smart Book Pass.',
    ctaLabel: 'Upgrade to Plus',
    highlighted: true,
    highlights: [
      'Everything in Free tier included',
      'Expanded AI Tutor (Hinglish & English + Image)',
      'Advanced spaced-repetition flashcards',
      'Full 180-minute NEET mock test centre',
      'Auto-distribute backlog scheduler',
      'Detailed study & accuracy analytics',
      'Smart Book Pass Plus library access',
    ],
    limits: {
      syllabusTracker: 'Full Access',
      aiTutor: 'Expanded Queries',
      questionBank: 'Full Bank + Bookmarks',
      mockTests: 'Full 180m Mocks',
      bookPass: 'Plus Library Included',
      analytics: 'Subject & Trend Deep-Dive',
      backlogScheduler: 'Auto-Distributor',
    },
  },
  {
    id: 'pro',
    name: 'NEETVERSE Pro',
    badge: 'Ranker Edge',
    monthlyPriceInr: 99,
    yearlyPriceInr: 999,
    tagline: 'Maximum AI power & exam simulation',
    description: 'Priority Gemini tutoring, on-demand NEET-level question generation, advanced mock analytics, and full Book Pass.',
    ctaLabel: 'Upgrade to Pro',
    highlights: [
      'Everything in NEETVERSE Plus included',
      'Priority AI Tutor & NCERT Line Scanner',
      'On-demand AI MCQ & Flashcard generator',
      'Advanced mock test weakness breakdown',
      'Smart backlog & missed-slot rescheduler',
      'Full Smart Book Pass Pro library unlocked',
    ],
    limits: {
      syllabusTracker: 'Full Access',
      aiTutor: 'Priority + Voice & Modes',
      questionBank: 'Unlimited AI Question Gen',
      mockTests: 'Advanced Analysis',
      bookPass: 'Full Pro Library',
      analytics: 'Weak Concept Finder',
      backlogScheduler: 'Smart AI Rescheduling',
    },
  },
];

export const NEET_SYLLABUS: SyllabusChapter[] = [
  // PHYSICS - Class 11
  { id: 'phy-11-1', classLevel: 11, subject: 'Physics', unit: 'Kinematics & Laws', chapter: 'Units and Measurements', totalLectures: 4, weightage: 'Medium', importantTopics: ['Dimensional analysis', 'Significant figures', 'Errors in measurement'], formulas: ['ΔZ/Z = ΔA/A + ΔB/B', 'Least count = Pitch / CSD'], ncertChecklistLabels: ['Read NCERT theory', 'Solve solved examples', 'Review dimensional table'] },
  { id: 'phy-11-2', classLevel: 11, subject: 'Physics', unit: 'Kinematics & Laws', chapter: 'Motion in a Straight Line & Plane', totalLectures: 7, weightage: 'High', importantTopics: ['Relative velocity', 'Projectile motion', 'v-t & x-t graphs'], formulas: ['v = u + at', 'R = u²sin2θ / g', 'H = u²sin²θ / 2g'], ncertChecklistLabels: ['Read graphs section', 'Practice projectile numericals', 'Revise vector addition'] },
  { id: 'phy-11-3', classLevel: 11, subject: 'Physics', unit: 'Kinematics & Laws', chapter: 'Laws of Motion & Friction', totalLectures: 6, weightage: 'High', importantTopics: ['FBD & tension', 'Static vs kinetic friction', 'Circular banking'], formulas: ['F_net = ma', 'f_max = μN', 'tanθ = v²/rg'], ncertChecklistLabels: ['Solve pulley systems', 'Verify friction cases', 'Complete NCERT exercises'] },
  { id: 'phy-11-4', classLevel: 11, subject: 'Physics', unit: 'Mechanics', chapter: 'Work, Energy and Power', totalLectures: 5, weightage: 'High', importantTopics: ['Work-energy theorem', 'Vertical circular motion', 'Elastic collisions'], formulas: ['W = ΔK', 'P = F·v', 'e = (v₂-v₁)/(u₁-u₂)'], ncertChecklistLabels: ['Revise conservative forces', 'Solve collision PYQs', 'Highlight NCERT points'] },
  { id: 'phy-11-5', classLevel: 11, subject: 'Physics', unit: 'Mechanics', chapter: 'System of Particles & Rotational Motion', totalLectures: 8, weightage: 'High', importantTopics: ['Moment of inertia', 'Torque & rolling', 'Angular momentum conservation'], formulas: ['τ = Iα', 'L = Iω', 'K = ½Iω² + ½mv²'], ncertChecklistLabels: ['Memorize MOI table', 'Solve rolling on incline', 'Revise parallel axis theorem'] },
  { id: 'phy-11-6', classLevel: 11, subject: 'Physics', unit: 'Mechanics', chapter: 'Gravitation', totalLectures: 4, weightage: 'Medium', importantTopics: ['Variation of g', 'Orbital & escape velocity', 'Kepler laws'], formulas: ['g = GM/R²', 'v_e = √(2gR)', 'T² ∝ r³'], ncertChecklistLabels: ['Read satellite energy', 'Check g vs depth graph', 'Complete NCERT summary'] },
  { id: 'phy-11-7', classLevel: 11, subject: 'Physics', unit: 'Properties & Thermal', chapter: 'Mechanical Properties of Solids & Fluids', totalLectures: 6, weightage: 'Medium', importantTopics: ['Young modulus', 'Bernoulli equation', 'Viscosity & surface tension'], formulas: ['Y = FL/(AΔL)', 'P + ½ρv² + ρgh = const', 'ΔP = 2T/R'], ncertChecklistLabels: ['Read stress-strain curve', 'Solve tube rise numericals', 'Revise Stokes law'] },
  { id: 'phy-11-8', classLevel: 11, subject: 'Physics', unit: 'Properties & Thermal', chapter: 'Thermodynamics & KTG', totalLectures: 7, weightage: 'High', importantTopics: ['First law & processes', 'Carnot efficiency', 'RMS speed & degrees of freedom'], formulas: ['ΔQ = ΔU + ΔW', 'η = 1 - T₂/T₁', 'v_rms = √(3RT/M)'], ncertChecklistLabels: ['Master PV diagrams', 'Check adiabatic relations', 'Memorize Cp/Cv ratio'] },
  { id: 'phy-11-9', classLevel: 11, subject: 'Physics', unit: 'Oscillations & Waves', chapter: 'Oscillations and Waves', totalLectures: 6, weightage: 'High', importantTopics: ['SHM phase & energy', 'Standing waves in pipes', 'Beats'], formulas: ['T = 2π√(l/g)', 'ω = √(k/m)', 'v = fλ'], ncertChecklistLabels: ['Verify spring combinations', 'Solve organ pipe harmonics', 'Revise phase difference'] },
  // PHYSICS - Class 12
  { id: 'phy-12-1', classLevel: 12, subject: 'Physics', unit: 'Electromagnetism', chapter: 'Electrostatics & Capacitance', totalLectures: 8, weightage: 'High', importantTopics: ['Gauss law', 'Electric dipole', 'Series/parallel capacitors with dielectric'], formulas: ['E = kq/r²', 'Φ = q_in/ε₀', 'U = ½CV²'], ncertChecklistLabels: ['Derive dipole fields', 'Solve capacitor sharing', 'Review equipotential rules'] },
  { id: 'phy-12-2', classLevel: 12, subject: 'Physics', unit: 'Electromagnetism', chapter: 'Current Electricity', totalLectures: 7, weightage: 'High', importantTopics: ['Drift velocity', 'Kirchhoff laws', 'Meter bridge & cells'], formulas: ['I = nAe v_d', 'R = ρL/A', 'ε = V + Ir'], ncertChecklistLabels: ['Master Wheatstone bridge', 'Solve bulb rating problems', 'Check color/temperature coeff'] },
  { id: 'phy-12-3', classLevel: 12, subject: 'Physics', unit: 'Electromagnetism', chapter: 'Moving Charges, Magnetism & EMI', totalLectures: 8, weightage: 'High', importantTopics: ['Biot-Savart & Ampere law', 'Faraday & Lenz law', 'Inductance & LCR resonance'], formulas: ['F = qvB sinθ', 'ε = -dΦ/dt', 'Z = √(R² + (X_L - X_C)²)'], ncertChecklistLabels: ['Review cyclotron/toroid', 'Master phasor diagram', 'Revise transformer loss'] },
  { id: 'phy-12-4', classLevel: 12, subject: 'Physics', unit: 'Optics & Modern', chapter: 'Ray Optics & Wave Optics', totalLectures: 8, weightage: 'High', importantTopics: ['Lens maker formula', 'Prism deviation', 'YDSE fringe width & diffraction'], formulas: ['1/f = (μ-1)(1/R₁ - 1/R₂)', 'β = λD/d'], ncertChecklistLabels: ['Practice optical instruments', 'Solve thin film / YDSE', 'Check sign convention'] },
  { id: 'phy-12-5', classLevel: 12, subject: 'Physics', unit: 'Optics & Modern', chapter: 'Dual Nature, Atoms & Nuclei', totalLectures: 6, weightage: 'High', importantTopics: ['Photoelectric effect', 'Bohr hydrogen spectrum', 'Binding energy & fission'], formulas: ['K_max = hν - φ₀', 'E_n = -13.6/n² eV', 'λ = h/mv'], ncertChecklistLabels: ['Check threshold graphs', 'Memorize spectral series', 'Revise mass defect'] },
  { id: 'phy-12-6', classLevel: 12, subject: 'Physics', unit: 'Optics & Modern', chapter: 'Semiconductor Electronics', totalLectures: 5, weightage: 'High', importantTopics: ['PN junction diode', 'Zener & rectifiers', 'Logic gates (AND/OR/NAND/NOR)'], formulas: ['I = I₀(e^(qV/kT) - 1)', 'NAND + NAND = AND'], ncertChecklistLabels: ['Memorize truth tables', 'Revise diode bias graphs', 'Solve rectifier ripple notes'] },

  // CHEMISTRY - Class 11
  { id: 'che-11-1', classLevel: 11, subject: 'Chemistry', unit: 'Physical Chemistry', chapter: 'Some Basic Concepts & Structure of Atom', totalLectures: 6, weightage: 'High', importantTopics: ['Mole concept & stoichiometry', 'Limiting reagent', 'Quantum numbers & Aufbau'], formulas: ['n = m/M', 'E = -13.6 Z²/n² eV', 'Δx·Δp ≥ h/4π'], ncertChecklistLabels: ['Solve molarity/molality', 'Verify quantum exceptions', 'Check Cr/Cu configs'] },
  { id: 'che-11-2', classLevel: 11, subject: 'Chemistry', unit: 'Inorganic Chemistry', chapter: 'Periodicity & Chemical Bonding', totalLectures: 7, weightage: 'High', importantTopics: ['VSEPR geometry', 'Hybridisation', 'MOT bond order'], formulas: ['BO = ½(N_b - N_a)', 'Formal charge = V - L - ½S'], ncertChecklistLabels: ['Master ionization trends', 'Draw VSEPR exceptions', 'Verify O₂/N₂ MOT'] },
  { id: 'che-11-3', classLevel: 11, subject: 'Chemistry', unit: 'Physical Chemistry', chapter: 'Thermodynamics & Equilibrium', totalLectures: 8, weightage: 'High', importantTopics: ['Hess law & Gibbs energy', 'Le Chatelier principle', 'pH, buffers & Ksp'], formulas: ['ΔG = ΔH - TΔS', 'pH = pKa + log([Salt]/[Acid])'], ncertChecklistLabels: ['Check ΔG spontaneity table', 'Solve Ksp common ion', 'Practice pH salts'] },
  { id: 'che-11-4', classLevel: 11, subject: 'Chemistry', unit: 'Organic Chemistry', chapter: 'GOC & Hydrocarbons', totalLectures: 9, weightage: 'High', importantTopics: ['Inductive, resonance & hyperconjugation', 'Carbocation stability', 'Markovnikov & ozonolysis'], formulas: ['4n+2 π electrons (Hückel rule)'], ncertChecklistLabels: ['Master acidic/basic order', 'Practice aromatic tests', 'Revise stereoisomerism'] },
  // CHEMISTRY - Class 12
  { id: 'che-12-1', classLevel: 12, subject: 'Chemistry', unit: 'Physical Chemistry', chapter: 'Solutions & Electrochemistry', totalLectures: 7, weightage: 'High', importantTopics: ['Raoult law & azeotropes', 'van’t Hoff factor', 'Nernst equation & Kohlrausch law'], formulas: ['ΔT_b = i K_b m', 'E = E° - (0.059/n)logQ'], ncertChecklistLabels: ['Solve abnormal molar mass', 'Practice Faraday laws', 'Revise fuel cell reactions'] },
  { id: 'che-12-2', classLevel: 12, subject: 'Chemistry', unit: 'Physical Chemistry', chapter: 'Chemical Kinetics', totalLectures: 5, weightage: 'High', importantTopics: ['Order vs molecularity', 'First-order half life', 'Arrhenius equation'], formulas: ['k = (2.303/t)log(a/(a-x))', 't½ = 0.693/k'], ncertChecklistLabels: ['Verify slope graphs', 'Check pseudo 1st order', 'Solve Ea problems'] },
  { id: 'che-12-3', classLevel: 12, subject: 'Chemistry', unit: 'Inorganic Chemistry', chapter: 'd- & f-Block and Coordination Compounds', totalLectures: 7, weightage: 'High', importantTopics: ['KMnO₄ / K₂Cr₂O₇', 'Lanthanoid contraction', 'CFT & isomerism'], formulas: ['μ = √(n(n+2)) BM'], ncertChecklistLabels: ['Memorize spectrochemical series', 'Practice IUPAC ligands', 'Check color/magnetic exceptions'] },
  { id: 'che-12-4', classLevel: 12, subject: 'Chemistry', unit: 'Organic Chemistry', chapter: 'Haloalkanes, Alcohols, Carbonyls & Amines', totalLectures: 10, weightage: 'High', importantTopics: ['SN1 vs SN2', 'Reimer-Tiemann, Aldol & Cannizzaro', 'Gabriel & Hofmann bromamide'], formulas: ['Tollens / Fehling / Iodoform test cues'], ncertChecklistLabels: ['Write all name reactions', 'Revise NCERT reagent chart', 'Compare amine basicity'] },
  { id: 'che-12-5', classLevel: 12, subject: 'Chemistry', unit: 'Organic Chemistry', chapter: 'Biomolecules', totalLectures: 4, weightage: 'Medium', importantTopics: ['Glucose reactions', 'Protein structures', 'DNA/RNA bases & vitamins'], formulas: ['Reducing vs non-reducing sugars'], ncertChecklistLabels: ['Memorize essential amino acids', 'Check vitamin deficiency table', 'Verify glycosidic linkages'] },

  // BOTANY - Class 11
  { id: 'bot-11-1', classLevel: 11, subject: 'Botany', unit: 'Diversity', chapter: 'The Living World & Biological Classification', totalLectures: 5, weightage: 'Medium', importantTopics: ['Five kingdom system', 'Archaebacteria & viruses', 'Fungi classes'], formulas: ['Taxonomic hierarchy: K-P-C-O-F-G-S'], ncertChecklistLabels: ['Read Fungi examples', 'Compare viroids & prions', 'Check NCERT tables'] },
  { id: 'bot-11-2', classLevel: 11, subject: 'Botany', unit: 'Diversity', chapter: 'Plant Kingdom', totalLectures: 5, weightage: 'High', importantTopics: ['Algae pigment & storage', 'Bryophytes vs Pteridophytes', 'Gymnosperms'], formulas: ['Chlorophyceae/Phaeophyceae/Rhodophyceae'], ncertChecklistLabels: ['Memorize NCERT Table 3.1', 'Compare life cycles', 'Verify heterospory examples'] },
  { id: 'bot-11-3', classLevel: 11, subject: 'Botany', unit: 'Structural Org', chapter: 'Morphology & Anatomy of Flowering Plants', totalLectures: 7, weightage: 'High', importantTopics: ['Placentation & aestivation', 'Floral families', 'Dicot vs Monocot stem/root'], formulas: ['Floral formulas (Solanaceae/Fabaceae/Liliaceae)'], ncertChecklistLabels: ['Highlight root/stem mods', 'Revise vascular bundles', 'Check stomatal types'] },
  { id: 'bot-11-4', classLevel: 11, subject: 'Botany', unit: 'Cell Biology', chapter: 'Cell: The Unit of Life & Cell Division', totalLectures: 6, weightage: 'High', importantTopics: ['Endomembrane system', 'Mitochondria & chloroplast', 'Mitosis vs Meiosis I'], formulas: ['Chromatid count in G1/S/G2/M'], ncertChecklistLabels: ['Read NCERT Prophase I stages', 'Check organelle membranes', 'Compare metaphase plates'] },
  { id: 'bot-11-5', classLevel: 11, subject: 'Botany', unit: 'Plant Physiology', chapter: 'Photosynthesis, Respiration & PGRs', totalLectures: 8, weightage: 'High', importantTopics: ['C3 vs C4 cycle', 'Krebs cycle & ETS', 'Auxin, GA, Cytokinin, ABA, Ethylene'], formulas: ['C4 uses 30 ATP for 1 glucose'], ncertChecklistLabels: ['Master ATP/NADPH count', 'Compare cyclic/non-cyclic', 'Memorize PGR functions'] },
  // BOTANY - Class 12
  { id: 'bot-12-1', classLevel: 12, subject: 'Botany', unit: 'Reproduction', chapter: 'Sexual Reproduction in Flowering Plants', totalLectures: 5, weightage: 'High', importantTopics: ['Double fertilization', 'Embryo sac 7-celled 8-nucleate', 'Apomixis & polyembryony'], formulas: ['Endosperm = 3n in angiosperms'], ncertChecklistLabels: ['Check pollen wall layers', 'Revise pollination agents', 'Highlight seed examples'] },
  { id: 'bot-12-2', classLevel: 12, subject: 'Botany', unit: 'Genetics & Biotech', chapter: 'Principles of Inheritance & Molecular Basis', totalLectures: 9, weightage: 'High', importantTopics: ['Mendelian ratios & linkage', 'Lac operon', 'DNA replication & transcription'], formulas: ['Dihybrid ratio = 9:3:3:1', 'A=T, G=C (Chargaff)'], ncertChecklistLabels: ['Revise pedigree symbols', 'Memorize genetic code table', 'Check Hershey-Chase proof'] },
  { id: 'bot-12-3', classLevel: 12, subject: 'Botany', unit: 'Ecology', chapter: 'Ecosystem & Biodiversity Conservation', totalLectures: 5, weightage: 'High', importantTopics: ['10% energy law', 'Ecological pyramids', 'In-situ vs Ex-situ conservation'], formulas: ['log S = log C + Z log A'], ncertChecklistLabels: ['Check Z slope values', 'Read biodiversity hotspots', 'Highlight inverted pyramids'] },

  // ZOOLOGY - Class 11
  { id: 'zoo-11-1', classLevel: 11, subject: 'Zoology', unit: 'Diversity', chapter: 'Animal Kingdom', totalLectures: 6, weightage: 'High', importantTopics: ['Symmetry, coelom & segmentation', 'Non-chordate phyla', 'Chordata classes'], formulas: ['Notochord, dorsal hollow nerve cord'], ncertChecklistLabels: ['Memorize Table 4.2 features', 'Verify example names', 'Compare warm/cold blooded'] },
  { id: 'zoo-11-2', classLevel: 11, subject: 'Zoology', unit: 'Structural Org', chapter: 'Biomolecules & Animal Tissues', totalLectures: 5, weightage: 'High', importantTopics: ['Enzyme kinetics & inhibition', 'Secondary metabolites', 'Epithelial & connective tissue'], formulas: ['Km value inversely relates to affinity'], ncertChecklistLabels: ['Revise enzyme classes', 'Check competitive inhibition', 'Verify junction types'] },
  { id: 'zoo-11-3', classLevel: 11, subject: 'Zoology', unit: 'Human Physiology', chapter: 'Breathing, Circulation & Excretion', totalLectures: 8, weightage: 'High', importantTopics: ['O₂ dissociation curve', 'Cardiac cycle & ECG', 'Counter-current mechanism'], formulas: ['Cardiac Output = SV × HR (≈5 L/min)'], ncertChecklistLabels: ['Check P-QRS-T waves', 'Master nephron reabsorption', 'Read lung volumes'] },
  { id: 'zoo-11-4', classLevel: 11, subject: 'Zoology', unit: 'Human Physiology', chapter: 'Locomotion, Neural Control & Endocrine', totalLectures: 7, weightage: 'High', importantTopics: ['Sarcomere sliding filament', 'Action potential & synapse', 'Pituitary, thyroid & adrenal hormones'], formulas: ['A-band constant during contraction'], ncertChecklistLabels: ['Memorize vertebral/rib counts', 'Revise hormone disorders', 'Check neuron ion channels'] },
  // ZOOLOGY - Class 12
  { id: 'zoo-12-1', classLevel: 12, subject: 'Zoology', unit: 'Reproduction', chapter: 'Human Reproduction & Reproductive Health', totalLectures: 6, weightage: 'High', importantTopics: ['Menstrual cycle hormones', 'Spermatogenesis & oogenesis', 'ART & contraception'], formulas: ['LH surge triggers ovulation (Day 14)'], ncertChecklistLabels: ['Check hormone peak graph', 'Verify ploidy of germ cells', 'Read IVF/GIFT/ICSI'] },
  { id: 'zoo-12-2', classLevel: 12, subject: 'Zoology', unit: 'Biology & Welfare', chapter: 'Human Health, Disease & Evolution', totalLectures: 7, weightage: 'High', importantTopics: ['Immunity & antibodies', 'Plasmodium life cycle', 'Hardy-Weinberg equilibrium'], formulas: ['p² + 2pq + q² = 1'], ncertChecklistLabels: ['Compare active/passive immunity', 'Revise cancer/HIV cues', 'Check analogous vs homologous'] },
  { id: 'zoo-12-3', classLevel: 12, subject: 'Zoology', unit: 'Biotechnology', chapter: 'Biotechnology: Principles & Applications', totalLectures: 6, weightage: 'High', importantTopics: ['PCR steps & pBR322 vector', 'Restriction enzymes', 'Bt cotton & RNAi / gene therapy'], formulas: ['Ori, Rop, selectable markers (amp^R, tet^R)'], ncertChecklistLabels: ['Trace gel electrophoresis', 'Revise EcoRI palindrome', 'Memorize ADA deficiency'] },
];

export const QUESTION_BANK: QuizQuestion[] = [
  // Verified PYQs (canonical well-known NEET questions — never fabricated)
  {
    id: 'pyq-bot-2023-1',
    subject: 'Botany',
    chapter: 'Cell: The Unit of Life & Cell Division',
    difficulty: 'Moderate',
    source: 'Verified PYQ',
    examYear: 2023,
    questionType: 'Single Correct',
    prompt: 'During meiosis I, in which substage of Prophase I does the process of crossing over occur with the help of the enzyme recombinase?',
    options: ['Zygotene', 'Pachytene', 'Diplotene', 'Diakinesis'],
    correctIndex: 1,
    explanation: 'Crossing over (exchange of genetic material between non-sister chromatids of homologous chromosomes) takes place during Pachytene and is mediated by recombinase.',
  },
  {
    id: 'pyq-bot-2022-2',
    subject: 'Botany',
    chapter: 'Photosynthesis, Respiration & PGRs',
    difficulty: 'Moderate',
    source: 'Verified PYQ',
    examYear: 2022,
    questionType: 'Single Correct',
    prompt: 'Which of the following is NOT observed during apoplastic movement of water in roots?',
    options: [
      'Movement occurs exclusively through intercellular spaces and walls',
      'Movement is aided by cytoplasmic streaming',
      'Movement does not involve crossing the cell membrane',
      'Movement faces barrier at Casparian strip in endodermis',
    ],
    correctIndex: 1,
    explanation: 'Cytoplasmic streaming aids symplastic movement (through plasmodesmata), not the apoplastic pathway.',
  },
  {
    id: 'pyq-zoo-2023-1',
    subject: 'Zoology',
    chapter: 'Breathing, Circulation & Excretion',
    difficulty: 'Easy',
    source: 'Verified PYQ',
    examYear: 2023,
    questionType: 'Single Correct',
    prompt: 'Which of the following statements is correct regarding the normal human ECG?',
    options: [
      'P-wave represents ventricular repolarisation',
      'QRS complex represents depolarisation of ventricles',
      'T-wave represents atrial depolarisation',
      'End of T-wave marks the start of atrial systole',
    ],
    correctIndex: 1,
    explanation: 'The QRS complex corresponds to ventricular depolarisation, initiating ventricular contraction. P-wave is atrial depolarisation and T-wave is ventricular repolarisation.',
  },
  {
    id: 'pyq-zoo-2021-2',
    subject: 'Zoology',
    chapter: 'Biotechnology: Principles & Applications',
    difficulty: 'Moderate',
    source: 'Verified PYQ',
    examYear: 2021,
    questionType: 'Single Correct',
    prompt: 'During the purification process for recombinant DNA technology, addition of chilled ethanol precipitates out:',
    options: ['RNA', 'DNA', 'Histones', 'Polysaccharides'],
    correctIndex: 1,
    explanation: 'After enzymatic removal of RNA, proteins, and polysaccharides, chilled ethanol causes purified DNA to precipitate as fine threads for spooling.',
  },
  {
    id: 'pyq-phy-2023-1',
    subject: 'Physics',
    chapter: 'Semiconductor Electronics',
    difficulty: 'Easy',
    source: 'Verified PYQ',
    examYear: 2023,
    questionType: 'Single Correct',
    prompt: 'In a full-wave rectifier circuit operating from a 50 Hz AC mains supply, the fundamental ripple frequency of the output is:',
    options: ['25 Hz', '50 Hz', '100 Hz', '200 Hz'],
    correctIndex: 2,
    explanation: 'A full-wave rectifier flips both positive and negative half-cycles to the same polarity, doubling the ripple frequency to 2 × 50 Hz = 100 Hz.',
  },
  {
    id: 'pyq-che-2022-1',
    subject: 'Chemistry',
    chapter: 'Periodicity & Chemical Bonding',
    difficulty: 'Moderate',
    source: 'Verified PYQ',
    examYear: 2022,
    questionType: 'Single Correct',
    prompt: 'Amongst the following species, which one has the shortest bond length according to Molecular Orbital Theory?',
    options: ['O₂', 'O₂⁺', 'O₂⁻', 'O₂²⁻'],
    correctIndex: 1,
    explanation: 'Bond orders are O₂⁺ (2.5), O₂ (2.0), O₂⁻ (1.5), and O₂²⁻ (1.0). Higher bond order corresponds to shorter bond length.',
  },
  // NCERT Practice (Single Correct, Assertion-Reason, Statement-Based, Match the Following)
  {
    id: 'ncert-phy-1',
    subject: 'Physics',
    chapter: 'Electrostatics & Capacitance',
    difficulty: 'Moderate',
    source: 'NCERT Practice',
    questionType: 'Single Correct',
    prompt: 'A parallel plate capacitor of capacitance C is charged to potential V and disconnected from the battery. If a dielectric slab of constant K is inserted between the plates, the stored energy becomes:',
    options: ['K · U', 'U / K', 'U / K²', 'K² · U'],
    correctIndex: 1,
    explanation: 'With battery disconnected, charge Q remains constant. C increases to KC, so U = Q²/(2C) reduces by factor K to U/K.',
  },
  {
    id: 'ncert-phy-2',
    subject: 'Physics',
    chapter: 'Dual Nature, Atoms & Nuclei',
    difficulty: 'Easy',
    source: 'NCERT Practice',
    questionType: 'Assertion-Reason',
    prompt: 'Assertion (A): In photoelectric effect, increasing intensity of incident light (above threshold frequency) increases photoelectric current.\nReason (R): Higher intensity corresponds to more photons per second striking the metal surface.',
    options: [
      'Both A and R are true and R is the correct explanation of A',
      'Both A and R are true but R is NOT the correct explanation of A',
      'A is true but R is false',
      'A is false but R is true',
    ],
    correctIndex: 0,
    explanation: 'In the photon picture, intensity scales with photon flux. More photons eject more photoelectrons per second, increasing current linearly while K_max stays unchanged.',
  },
  {
    id: 'ncert-phy-3',
    subject: 'Physics',
    chapter: 'System of Particles & Rotational Motion',
    difficulty: 'Hard',
    source: 'NCERT Practice',
    questionType: 'Single Correct',
    prompt: 'A solid sphere rolls without slipping down an inclined plane of angle θ. What is its linear acceleration?',
    options: ['(5/7) g sinθ', '(2/3) g sinθ', '(1/2) g sinθ', 'g sinθ'],
    correctIndex: 0,
    explanation: 'Using a = g sinθ / (1 + I/(mR²)), for a solid sphere I/(mR²) = 2/5, giving a = g sinθ / (7/5) = (5/7) g sinθ.',
  },
  {
    id: 'ncert-phy-4',
    subject: 'Physics',
    chapter: 'Ray Optics & Wave Optics',
    difficulty: 'Moderate',
    source: 'NCERT Practice',
    questionType: 'Statement-Based',
    prompt: 'Statement I: Fringe width in Young’s double slit experiment increases if the entire setup is immersed in water.\nStatement II: Wavelength of light decreases when moving from air into water.',
    options: [
      'Both Statement I and II are correct',
      'Both Statement I and II are incorrect',
      'Statement I is correct but II is incorrect',
      'Statement I is incorrect but II is correct',
    ],
    correctIndex: 3,
    explanation: 'Fringe width β = λD/d. In water, wavelength λ decreases (λ/μ), so fringe width decreases rather than increases.',
  },
  {
    id: 'ncert-che-1',
    subject: 'Chemistry',
    chapter: 'Chemical Kinetics',
    difficulty: 'Easy',
    source: 'NCERT Practice',
    questionType: 'Single Correct',
    prompt: 'For a first-order reaction, the half-life period (t₁/₂) is:',
    options: [
      'Directly proportional to initial concentration',
      'Inversely proportional to initial concentration',
      'Independent of initial concentration',
      'Proportional to the square of initial concentration',
    ],
    correctIndex: 2,
    explanation: 'For a first-order reaction, t₁/₂ = 0.693 / k, which depends only on the rate constant k and is independent of initial concentration.',
  },
  {
    id: 'ncert-che-2',
    subject: 'Chemistry',
    chapter: 'd- & f-Block and Coordination Compounds',
    difficulty: 'Hard',
    source: 'NCERT Practice',
    questionType: 'Single Correct',
    prompt: 'Which complex ion exhibits the maximum number of unpaired electrons (CN⁻ is strong field, F⁻ is weak field)?',
    options: ['[Fe(CN)₆]³⁻', '[Fe(CN)₆]⁴⁻', '[FeF₆]³⁻', '[Co(NH₃)₆]³⁺'],
    correctIndex: 2,
    explanation: 'Fe³⁺ is d⁵. With weak-field F⁻ ligands, [FeF₆]³⁻ stays high-spin with 5 unpaired electrons (t₂g³ e_g²), giving maximum magnetic moment.',
  },
  {
    id: 'ncert-che-3',
    subject: 'Chemistry',
    chapter: 'Thermodynamics & Equilibrium',
    difficulty: 'Moderate',
    source: 'NCERT Practice',
    questionType: 'Assertion-Reason',
    prompt: 'Assertion (A): An exothermic reaction with negative entropy change (ΔH < 0, ΔS < 0) is spontaneous at low temperatures.\nReason (R): At low T, the term TΔS is smaller in magnitude than ΔH, making ΔG = ΔH - TΔS negative.',
    options: [
      'Both A and R are true and R is the correct explanation of A',
      'Both A and R are true but R is NOT the correct explanation of A',
      'A is true but R is false',
      'A is false but R is true',
    ],
    correctIndex: 0,
    explanation: 'When both ΔH and ΔS are negative, -TΔS is positive. At sufficiently low temperatures, |ΔH| > |TΔS|, so ΔG < 0 (spontaneous).',
  },
  {
    id: 'ncert-bot-1',
    subject: 'Botany',
    chapter: 'Cell: The Unit of Life & Cell Division',
    difficulty: 'Moderate',
    source: 'NCERT Practice',
    questionType: 'Statement-Based',
    prompt: 'Statement I: Mitochondria, chloroplast, and peroxisomes are included in the endomembrane system.\nStatement II: The endomembrane system comprises ER, Golgi complex, lysosomes, and vacuoles.',
    options: [
      'Both Statement I and II are correct',
      'Both Statement I and II are incorrect',
      'Statement I is correct but II is incorrect',
      'Statement I is incorrect but II is correct',
    ],
    correctIndex: 3,
    explanation: 'As stated explicitly in NCERT, mitochondria, chloroplasts, and peroxisomes are NOT part of the endomembrane system because their functions are not coordinated with those organelles.',
  },
  {
    id: 'ncert-bot-2',
    subject: 'Botany',
    chapter: 'Principles of Inheritance & Molecular Basis',
    difficulty: 'Moderate',
    source: 'NCERT Practice',
    questionType: 'Match the Following',
    prompt: 'Match column pairs:\n(A) Lac z → (i) Permease\n(B) Lac y → (ii) β-galactosidase\n(C) Lac a → (iii) Transacetylase',
    options: [
      'A-ii, B-i, C-iii',
      'A-i, B-ii, C-iii',
      'A-ii, B-iii, C-i',
      'A-iii, B-i, C-ii',
    ],
    correctIndex: 0,
    explanation: 'In the lac operon, lac z encodes β-galactosidase, lac y encodes permease, and lac a encodes transacetylase.',
  },
  {
    id: 'ncert-zoo-1',
    subject: 'Zoology',
    chapter: 'Human Reproduction & Reproductive Health',
    difficulty: 'Easy',
    source: 'NCERT Practice',
    questionType: 'Assertion-Reason',
    prompt: 'Assertion (A): The surge in LH during mid-cycle causes rupture of Graafian follicle.\nReason (R): Ovulation occurs on approximately the 14th day of a standard 28-day menstrual cycle.',
    options: [
      'Both A and R are true and R is the correct explanation of A',
      'Both A and R are true but R is NOT the correct explanation of A',
      'A is true but R is false',
      'A is false but R is true',
    ],
    correctIndex: 1,
    explanation: 'Both statements are true, but timing (day 14) describes when ovulation happens rather than explaining the biological mechanism of LH surge causing follicular rupture.',
  },
  {
    id: 'ncert-zoo-2',
    subject: 'Zoology',
    chapter: 'Human Health, Disease & Evolution',
    difficulty: 'Moderate',
    source: 'NCERT Practice',
    questionType: 'Single Correct',
    prompt: 'Which antibody class is abundant in colostrum and provides passive immunity to the newborn?',
    options: ['IgG', 'IgA', 'IgM', 'IgE'],
    correctIndex: 1,
    explanation: 'Yellowish colostrum secreted during initial days of lactation is rich in IgA antibodies essential to protect the infant against mucosal infections.',
  },
  {
    id: 'ncert-zoo-3',
    subject: 'Zoology',
    chapter: 'Locomotion, Neural Control & Endocrine',
    difficulty: 'Hard',
    source: 'NCERT Practice',
    questionType: 'Statement-Based',
    prompt: 'Statement I: During skeletal muscle contraction, the width of the A-band decreases.\nStatement II: Thin actin filaments slide over thick myosin filaments reducing the H-zone.',
    options: [
      'Both Statement I and II are correct',
      'Both Statement I and II are incorrect',
      'Statement I is correct but II is incorrect',
      'Statement I is incorrect but II is correct',
    ],
    correctIndex: 3,
    explanation: 'During muscle contraction, the A-band (length of myosin filament) remains constant while the I-band and H-zone shorten.',
  },
];

// Original NCERT-aligned study guides (legally authored original summaries — NO copyrighted commercial books)
export const SMART_BOOK_LIBRARY: BookResource[] = [
  {
    id: 'bk-bio-cell',
    title: 'NCERT Companion: Cell Cycle & Division',
    subject: 'Botany',
    category: 'Cell Biology',
    classLevel: 11,
    tier: 'free',
    licenseNote: 'Original NEETVERSE Study Guide (aligned to public NEET syllabus)',
    description: 'High-yield visual study guide comparing mitosis, meiosis I/II, checkpoints, and chromosome/DNA ploidy tracking.',
    pages: [
      {
        pageNumber: 1,
        chapter: 'Interphase & Checkpoints',
        heading: 'Cell Cycle Foundations (G1 → S → G2 → M)',
        paragraphs: [
          'The eukaryotic cell cycle divides cleanly into Interphase (roughly 95% of duration) and M-Phase. During G1 phase, the cell grows metabolically active without replicating nuclear DNA.',
          'In the S (Synthesis) phase, nuclear DNA content doubles from 2C to 4C, yet the chromosome number (2n) remains unchanged. In animal cells, the centriole also duplicates in the cytoplasm during S phase.',
          'Cells that stop dividing exit G1 into an inactive quiescent stage (G0), staying metabolically active unless signalled to re-enter.',
        ],
        keyLines: [
          'DNA doubles in S phase (2C → 4C), chromosome number stays constant (2n).',
          'Quiescent stage (G0) example: adult human heart muscle cells.',
        ],
        formulaBox: 'Check rule: Before S = (2n, 2C)  |  After S = (2n, 4C)  |  After Mitosis = (2n, 2C)',
      },
      {
        pageNumber: 2,
        chapter: 'Meiosis I Prophase Substages',
        heading: 'L-Z-P-D-D: The Five Exam-Critical Substages',
        paragraphs: [
          'Leptotene starts visible chromosome compaction. Zygotene introduces synapsis — pairing of homologous chromosomes via the synaptonemal complex to form bivalents (tetrads).',
          'Pachytene is the signature crossing-over stage mediated by recombinase enzyme between non-sister chromatids of homologous chromosomes.',
          'Diplotene marks dissolution of the synaptonemal complex revealing X-shaped chiasmata. Diakinesis completes terminalisation of chiasmata before nuclear envelope breakdown.',
        ],
        keyLines: [
          'Crossing over occurs in Pachytene (recombinase enzyme).',
          'Chiasmata are clearly visible during Diplotene.',
        ],
        formulaBox: 'Mnemonic: Lazy Zebra Passed Down Dairy → Leptotene, Zygotene, Pachytene, Diplotene, Diakinesis',
      },
      {
        pageNumber: 3,
        chapter: 'Mitosis vs Meiosis Comparison',
        heading: 'Side-by-Side Rapid Recall Table',
        paragraphs: [
          'Mitosis (equational division) produces two genetically identical diploid daughter cells (2n) essential for growth, repair, and tissue renewal.',
          'Meiosis (reductional division) executes one DNA replication followed by two sequential nuclear divisions to generate four haploid gametes (n) with genetic variation.',
        ],
        keyLines: [
          'Mitosis: 1 division, 2 identical cells, no crossing over.',
          'Meiosis: 2 divisions, 4 haploid cells, crossing over in Meiosis I.',
        ],
      },
    ],
  },
  {
    id: 'bk-zoo-human',
    title: 'Human Physiology Rapid Atlas',
    subject: 'Zoology',
    category: 'Human Physiology',
    classLevel: 11,
    tier: 'plus',
    licenseNote: 'Original NEETVERSE Study Guide (Plus Member Library)',
    description: 'Concise revision notes covering breathing volumes, cardiac cycle, ECG waves, and nephron counter-current concentration.',
    pages: [
      {
        pageNumber: 1,
        chapter: 'Breathing & Gas Exchange',
        heading: 'Partial Pressures & Oxygen Dissociation',
        paragraphs: [
          'Oxygen binding with haemoglobin is a sigmoidal curve driven by partial pressure of O₂. In the alveoli, high pO₂, low pCO₂, low H⁺ concentration, and lower temperature favour oxyhaemoglobin formation.',
          'At metabolically active tissues, high pCO₂, high H⁺ (low pH), and elevated temperature shift the curve right (Bohr effect), promoting oxygen unloading.',
        ],
        keyLines: [
          '100 mL oxygenated blood delivers ≈ 5 mL O₂ to tissues normally.',
          '100 mL deoxygenated blood delivers ≈ 4 mL CO₂ to alveoli.',
        ],
        formulaBox: 'Vital Capacity (VC) = ERV + TV + IRV',
      },
      {
        pageNumber: 2,
        chapter: 'Body Fluids & Circulation',
        heading: 'Cardiac Cycle (0.8 s) & ECG Waves',
        paragraphs: [
          'At 72 beats per minute, one complete cardiac cycle lasts 0.8 seconds: joint diastole (0.4 s), atrial systole (0.1 s), and ventricular systole (0.3 s).',
          'Lub (first heart sound) comes from closure of tricuspid and bicuspid valves; Dub (second heart sound) follows closure of semilunar valves.',
        ],
        keyLines: [
          'P-wave = atrial depolarisation | QRS = ventricular depolarisation | T-wave = ventricular repolarisation.',
        ],
        formulaBox: 'Cardiac Output = Stroke Volume (70 mL) × Heart Rate (72/min) ≈ 5040 mL/min',
      },
    ],
  },
  {
    id: 'bk-phy-elec',
    title: 'Physics Formula & Concept Compendium: Electrostatics',
    subject: 'Physics',
    category: 'Electricity & Magnetism',
    classLevel: 12,
    tier: 'plus',
    licenseNote: 'Original NEETVERSE Study Guide (Plus Member Library)',
    description: 'Essential formulas, symmetry shortcuts, Gauss law surfaces, and capacitor dielectric cases built for fast numerical solving.',
    pages: [
      {
        pageNumber: 1,
        chapter: 'Gauss Law & Flux',
        heading: 'Symmetry Shortcuts for Electric Field',
        paragraphs: [
          'Total electric flux exiting any closed Gaussian surface depends strictly on the enclosed net charge, independent of surface shape or size.',
          'For an infinite uniform line charge, field falls as 1/r; for an infinite plane sheet, field σ/(2ε₀) stays independent of distance.',
        ],
        keyLines: [
          'Inside a hollow charged conductor in electrostatic equilibrium, E = 0 and V is constant.',
        ],
        formulaBox: 'Φ = ∮ E · dA = q_enclosed / ε₀  |  ε₀ = 8.85 × 10⁻¹² C²/N·m²',
      },
      {
        pageNumber: 2,
        chapter: 'Capacitors & Dielectrics',
        heading: 'Battery Connected vs Disconnected Rules',
        paragraphs: [
          'Always check first whether the battery remains connected (V constant) or was disconnected (Q constant) before inserting a dielectric slab of constant K.',
          'Disconnecting first leaves Q fixed, cuts V to V/K, and drops stored energy to U/K. Keeping the battery connected holds V fixed, boosts Q to KQ, and raises energy to KU.',
        ],
        keyLines: [
          'Battery disconnected: Q constant, U drops to U/K.',
          'Battery connected: V constant, U rises to K·U.',
        ],
        formulaBox: 'C = K ε₀ A / d  |  U = ½ CV² = Q² / 2C',
      },
    ],
  },
  {
    id: 'bk-che-org',
    title: 'Organic Reaction Mechanisms Masterbook',
    subject: 'Chemistry',
    category: 'Organic Chemistry',
    classLevel: 12,
    tier: 'pro',
    licenseNote: 'Original NEETVERSE Study Guide (Pro Member Library)',
    description: 'High-yield reagent map, SN1 vs SN2 selectivity cues, Aldol vs Cannizzaro conditions, and classic NEET distinction tests.',
    pages: [
      {
        pageNumber: 1,
        chapter: 'GOC & Substitution',
        heading: 'SN1 vs SN2 Decision Matrix',
        paragraphs: [
          'SN1 is a two-step unimolecular pathway proceeding via a planar carbocation intermediate, favoring 3° > 2° > 1° halides, polar protic solvents, and producing racemic mixtures.',
          'SN2 occurs in one concerted backside-attack step via a pentacoordinate transition state, favoring methyl > 1° > 2° > 3° halides, polar aprotic solvents (DMSO/acetone), and causing Walden inversion.',
        ],
        keyLines: [
          'Rearrangement is possible ONLY in SN1 (carbocation intermediate).',
          'SN2 always produces complete stereochemical inversion.',
        ],
        formulaBox: 'Rate(SN1) = k[R-X]   |   Rate(SN2) = k[R-X][Nu⁻]',
      },
      {
        pageNumber: 2,
        chapter: 'Carbonyl Distinction Tests',
        heading: 'Aldol vs Cannizzaro & Reagent Cues',
        paragraphs: [
          'Aldehydes and ketones carrying at least one α-hydrogen undergo Aldol condensation with dilute NaOH to form β-hydroxy carbonyl compounds, which dehydrate on heating to α,β-unsaturated carbonyls.',
          'Aldehydes lacking α-hydrogen (HCHO, benzaldehyde) undergo Cannizzaro disproportionation with concentrated NaOH to yield one alcohol and one carboxylic acid salt.',
        ],
        keyLines: [
          'Tollens test gives silver mirror with aldehydes (including formic acid), not ordinary ketones.',
          'Iodoform test is positive for CH₃CO- and CH₃CH(OH)- groups.',
        ],
      },
    ],
  },
];

export const INITIAL_TASKS: StudyTask[] = [
  { id: 't1', ownerId: 'local', title: 'Revise Meiosis I Prophase substages & NCERT diagram', subject: 'Botany', chapter: 'Cell Division', durationMinutes: 45, priority: 'High', completed: true, createdAt: '2026-12-19T06:00:00Z', updatedAt: '2026-12-19T07:00:00Z' },
  { id: 't2', ownerId: 'local', title: 'Solve 25 Capacitor dielectric PYQs', subject: 'Physics', chapter: 'Electrostatics', durationMinutes: 60, priority: 'High', completed: false, createdAt: '2026-12-19T06:00:00Z', updatedAt: '2026-12-19T06:00:00Z' },
  { id: 't3', ownerId: 'local', title: 'Practice First-Order Kinetics numericals', subject: 'Chemistry', chapter: 'Chemical Kinetics', durationMinutes: 40, priority: 'Medium', completed: false, createdAt: '2026-12-19T06:00:00Z', updatedAt: '2026-12-19T06:00:00Z' },
  { id: 't4', ownerId: 'local', title: 'NCERT active recall: Cardiac cycle & ECG waves', subject: 'Zoology', chapter: 'Body Fluids', durationMinutes: 35, priority: 'Medium', completed: false, createdAt: '2026-12-19T06:00:00Z', updatedAt: '2026-12-19T06:00:00Z' },
];

export const INITIAL_MOCK_ATTEMPTS: MockAttempt[] = [
  { id: 'm-1', ownerId: 'local', title: 'Grand Mock #08 (Full 180 Q)', subject: 'Full Syllabus', totalQuestions: 180, correct: 158, incorrect: 14, skipped: 8, score: 618, maxScore: 720, durationSeconds: 10200, completedAt: '2026-12-17T11:30:00Z' },
  { id: 'm-2', ownerId: 'local', title: 'Grand Mock #07 (Full 180 Q)', subject: 'Full Syllabus', totalQuestions: 180, correct: 152, incorrect: 18, skipped: 10, score: 590, maxScore: 720, durationSeconds: 10450, completedAt: '2026-12-10T11:30:00Z' },
  { id: 'm-3', ownerId: 'local', title: 'Grand Mock #06 (Full 180 Q)', subject: 'Full Syllabus', totalQuestions: 180, correct: 147, incorrect: 20, skipped: 13, score: 568, maxScore: 720, durationSeconds: 10580, completedAt: '2026-12-03T11:30:00Z' },
];

export const INITIAL_FLASHCARDS: Flashcard[] = [
  { id: 'fc1', ownerId: 'local', subject: 'Botany', topic: 'Cell Division', front: 'In which substage of Prophase I does crossing over occur and which enzyme catalyzes it?', back: 'Pachytene substage, catalyzed by recombinase enzyme between non-sister chromatids of homologous chromosomes.', mastery: 'learning', reviewCount: 2, intervalDays: 2, createdAt: '2026-12-18T10:00:00Z', updatedAt: '2026-12-18T10:00:00Z' },
  { id: 'fc2', ownerId: 'local', subject: 'Zoology', topic: 'Circulation', front: 'What does the QRS complex in a standard ECG signify?', back: 'Depolarisation of ventricles, which initiates ventricular contraction (systole).', mastery: 'mastered', reviewCount: 4, intervalDays: 6, createdAt: '2026-12-17T10:00:00Z', updatedAt: '2026-12-18T10:00:00Z' },
  { id: 'fc3', ownerId: 'local', subject: 'Physics', topic: 'Electrostatics', front: 'If a dielectric slab K is inserted into a disconnected charged capacitor, how does stored energy U change?', back: 'Charge Q stays fixed, C becomes KC, so U = Q²/(2C) reduces to U/K.', mastery: 'new', reviewCount: 0, intervalDays: 1, createdAt: '2026-12-19T08:00:00Z', updatedAt: '2026-12-19T08:00:00Z' },
  { id: 'fc4', ownerId: 'local', subject: 'Chemistry', topic: 'Kinetics', front: 'Formula for half-life (t₁/₂) of a first-order reaction and its relation to [R]₀?', back: 't₁/₂ = 0.693 / k. Completely independent of initial reactant concentration [R]₀.', mastery: 'learning', reviewCount: 1, intervalDays: 1, createdAt: '2026-12-18T08:00:00Z', updatedAt: '2026-12-18T08:00:00Z' },
];

export const INITIAL_NOTES: RevisionNote[] = [
  { id: 'n1', ownerId: 'local', subject: 'Physics', title: 'Rolling Without Slipping Acceleration', formula: 'a = g sinθ / (1 + I / mR²)', content: 'Solid sphere = 5/7 g sinθ · Solid cylinder = 2/3 g sinθ · Hollow sphere = 3/5 g sinθ · Ring = 1/2 g sinθ.', chapter: 'Rotational Motion', createdAt: '2026-12-18T09:00:00Z', updatedAt: '2026-12-18T09:00:00Z' },
  { id: 'n2', ownerId: 'local', subject: 'Chemistry', title: 'SN1 vs SN2 Quick Check', formula: 'SN1: 3°>2°>1° (Protic) | SN2: 1°>2°>3° (Aprotic)', content: 'Remember: Rearrangement occurs ONLY in SN1 via carbocation intermediate. SN2 produces inversion.', chapter: 'Haloalkanes', createdAt: '2026-12-17T09:00:00Z', updatedAt: '2026-12-17T09:00:00Z' },
  { id: 'n3', ownerId: 'local', subject: 'Botany', title: 'Endomembrane System Exception', content: 'ER, Golgi, Lysosomes, and Vacuoles coordinate together. Mitochondria, chloroplasts, and peroxisomes are excluded.', chapter: 'Cell: The Unit of Life', createdAt: '2026-12-16T09:00:00Z', updatedAt: '2026-12-16T09:00:00Z' },
];

export const INITIAL_BACKLOG: BacklogItem[] = [
  { id: 'bl1', title: 'Rotational Motion Lecture 6–8 (Rolling + Angular Momentum)', subject: 'Physics', chapter: 'Rotational Motion', type: 'Lecture', estimatedMinutes: 90, priority: 'High', completed: false, createdAt: '2026-12-17T00:00:00Z' },
  { id: 'bl2', title: 'Coordination Compounds CFT Diagrams', subject: 'Chemistry', chapter: 'Coordination Compounds', type: 'Chapter', estimatedMinutes: 60, priority: 'Medium', completed: false, createdAt: '2026-12-18T00:00:00Z' },
  { id: 'bl3', title: 'Photosynthesis C3 vs C4 ATP Tally Practice', subject: 'Botany', chapter: 'Photosynthesis', type: 'Practice', estimatedMinutes: 45, priority: 'High', completed: false, createdAt: '2026-12-18T00:00:00Z' },
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: 'tt1', day: 'Mon', startTime: '06:00', endTime: '07:30', title: 'NCERT Botany Active Reading', category: 'Self-Study', subject: 'Botany', status: 'Completed' },
  { id: 'tt2', day: 'Mon', startTime: '08:30', endTime: '13:30', title: 'School / Classes', category: 'School', status: 'Completed' },
  { id: 'tt3', day: 'Mon', startTime: '15:30', endTime: '18:30', title: 'NEET Coaching (Physics + Chemistry)', category: 'Coaching', subject: 'Physics', status: 'Pending' },
  { id: 'tt4', day: 'Mon', startTime: '19:30', endTime: '20:30', title: 'Homework & PYQ Numericals', category: 'Homework', subject: 'Physics', status: 'Missed' },
  { id: 'tt5', day: 'Mon', startTime: '21:00', endTime: '22:00', title: 'Zoology Flashcard & Note Revision', category: 'Revision', subject: 'Zoology', status: 'Pending' },
  { id: 'tt6', day: 'Tue', startTime: '06:00', endTime: '07:30', title: 'Organic Mechanism Recall', category: 'Self-Study', subject: 'Chemistry', status: 'Pending' },
];

function isoDayOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export const INITIAL_STUDY_LOGS: StudySessionLog[] = [
  { id: 'sl1', ownerId: 'local', subject: 'Physics', mode: 'Self-Study', durationMinutes: 90, completedAt: new Date().toISOString(), dateKey: isoDayOffset(0) },
  { id: 'sl2', ownerId: 'local', subject: 'Botany', mode: 'Lecture', durationMinutes: 60, completedAt: new Date().toISOString(), dateKey: isoDayOffset(0) },
  { id: 'sl3', ownerId: 'local', subject: 'Chemistry', mode: 'Self-Study', durationMinutes: 75, completedAt: new Date(Date.now() - 86400_000).toISOString(), dateKey: isoDayOffset(1) },
  { id: 'sl4', ownerId: 'local', subject: 'Zoology', mode: 'Self-Study', durationMinutes: 110, completedAt: new Date(Date.now() - 2 * 86400_000).toISOString(), dateKey: isoDayOffset(2) },
  { id: 'sl5', ownerId: 'local', subject: 'Physics', mode: 'Lecture', durationMinutes: 120, completedAt: new Date(Date.now() - 3 * 86400_000).toISOString(), dateKey: isoDayOffset(3) },
  { id: 'sl6', ownerId: 'local', subject: 'Botany', mode: 'Self-Study', durationMinutes: 95, completedAt: new Date(Date.now() - 4 * 86400_000).toISOString(), dateKey: isoDayOffset(4) },
  { id: 'sl7', ownerId: 'local', subject: 'Chemistry', mode: 'Lecture', durationMinutes: 85, completedAt: new Date(Date.now() - 5 * 86400_000).toISOString(), dateKey: isoDayOffset(5) },
];

export const INITIAL_EXTRAS: WorkspaceExtras = {
  chapterProgress: {
    'bot-11-4': { lecturesCompleted: 5, ncertChecked: [true, true, false], notes: 'Remember Pachytene crossing over + chiasmata visible in Diplotene.', pyqsDone: true, mcqsDone: false },
    'zoo-11-3': { lecturesCompleted: 6, ncertChecked: [true, true, true], notes: 'ECG: P=atrial depol, QRS=ventricular depol, T=ventricular repol.', pyqsDone: true, mcqsDone: true },
    'phy-12-1': { lecturesCompleted: 4, ncertChecked: [true, false, false], notes: 'Battery disconnected keeps Q fixed; connected keeps V fixed.', pyqsDone: false, mcqsDone: false },
    'che-12-2': { lecturesCompleted: 4, ncertChecked: [true, true, false], notes: '1st order half-life independent of initial conc.', pyqsDone: true, mcqsDone: false },
  },
  bookmarks: ['pyq-bot-2023-1', 'ncert-phy-1'],
  mistakeIds: ['ncert-phy-4'],
  questionHistory: [
    { questionId: 'pyq-bot-2023-1', subject: 'Botany', chapter: 'Cell: The Unit of Life & Cell Division', selectedIndex: 1, isCorrect: true, source: 'Verified PYQ', answeredAt: '2026-12-19T06:40:00Z' },
    { questionId: 'ncert-phy-4', subject: 'Physics', chapter: 'Ray Optics & Wave Optics', selectedIndex: 0, isCorrect: false, source: 'NCERT Practice', answeredAt: '2026-12-18T19:15:00Z' },
  ],
  aiGeneratedQuestions: [],
  backlog: INITIAL_BACKLOG,
  timetable: INITIAL_TIMETABLE,
  studyLogs: INITIAL_STUDY_LOGS,
  doubtHistory: [],
  bookBookmarks: { 'bk-bio-cell': [2] },
  bookLastPage: { 'bk-bio-cell': 1 },
  bookAnnotations: [
    {
      id: 'ann-1',
      bookId: 'bk-bio-cell',
      bookTitle: 'NCERT Companion: Cell Cycle & Division',
      subject: 'Botany',
      pageNumber: 2,
      selectedText: 'Pachytene is the signature crossing-over stage mediated by recombinase enzyme.',
      color: 'yellow',
      style: 'highlight',
      note: 'Asked directly multiple times — distinguish Pachytene from Diplotene.',
      createdAt: '2026-12-18T15:00:00Z',
    },
  ],
  bookDrawings: {},
  readingMinutes: 84,
  ncertLinesChecked: ['nl1', 'nl3'],
};

export const WEEKLY_STUDY_HOURS = [
  { label: 'Mon', hours: 5.5, goal: 6.5 },
  { label: 'Tue', hours: 6.2, goal: 6.5 },
  { label: 'Wed', hours: 4.8, goal: 6.5 },
  { label: 'Thu', hours: 7.0, goal: 6.5 },
  { label: 'Fri', hours: 6.4, goal: 6.5 },
  { label: 'Sat', hours: 7.8, goal: 6.5 },
  { label: 'Sun', hours: 6.1, goal: 6.5 },
];
