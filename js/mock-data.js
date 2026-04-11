// ═══════════════════════════════════════════
// ScholarSync — Mock Data
// ═══════════════════════════════════════════

export const CURRENT_USER_ID = 'usr_001';

// ── Users ──
export const users = [
  { id: 'usr_001', name: 'Alex Chen', initials: 'AC', color: '#a855f7', streak: 12, duels_won: 8, concepts_mastered: 47, sessions_completed: 34, scanned_emails: 15, online: true },
  { id: 'usr_002', name: 'Maya Patel', initials: 'MP', color: '#06b6d4', streak: 18, duels_won: 12, concepts_mastered: 62, sessions_completed: 45, scanned_emails: 22, online: true },
  { id: 'usr_003', name: 'Jordan Kim', initials: 'JK', color: '#f59e0b', streak: 7, duels_won: 15, concepts_mastered: 55, sessions_completed: 50, scanned_emails: 18, online: false },
  { id: 'usr_004', name: 'Sam Rivera', initials: 'SR', color: '#ef4444', streak: 3, duels_won: 5, concepts_mastered: 30, sessions_completed: 20, scanned_emails: 10, online: true },
  { id: 'usr_005', name: 'Priya Sharma', initials: 'PS', color: '#10b981', streak: 22, duels_won: 11, concepts_mastered: 58, sessions_completed: 42, scanned_emails: 25, online: false },
  { id: 'usr_006', name: 'Leo Zhang', initials: 'LZ', color: '#8b5cf6', streak: 9, duels_won: 7, concepts_mastered: 40, sessions_completed: 28, scanned_emails: 12, online: true },
  { id: 'usr_007', name: 'Emma Wilson', initials: 'EW', color: '#ec4899', streak: 5, duels_won: 3, concepts_mastered: 25, sessions_completed: 15, scanned_emails: 8, online: false },
  { id: 'usr_008', name: 'Noah Davis', initials: 'ND', color: '#14b8a6', streak: 15, duels_won: 9, concepts_mastered: 48, sessions_completed: 36, scanned_emails: 20, online: true },
  { id: 'usr_009', name: 'Zara Ahmed', initials: 'ZA', color: '#f97316', streak: 2, duels_won: 6, concepts_mastered: 35, sessions_completed: 22, scanned_emails: 14, online: false },
  { id: 'usr_010', name: 'Kai Tanaka', initials: 'KT', color: '#6366f1', streak: 11, duels_won: 10, concepts_mastered: 52, sessions_completed: 38, scanned_emails: 19, online: true },
];

// ── Subject Tag Colors ──
export const subjectColors = {
  'Machine Learning': { bg: '#F4F3FF', color: '#6941C6', class: 'tag--ml', node: '#7F56D9' },
  'Organic Chemistry': { bg: '#FFFAEB', color: '#B54708', class: 'tag--chemistry', node: '#F79009' },
  'Linear Algebra': { bg: '#F0FDF9', color: '#107569', class: 'tag--math', node: '#15B79E' },
  'World History': { bg: '#FDF2FA', color: '#C11574', class: 'tag--history', node: '#EE46BC' },
};

// ── Knowledge Graph Nodes ──
export const graphNodes = [
  // Machine Learning
  { id: 'n01', label: 'Neural Networks', subject: 'Machine Learning', strength: 0.85, last_reviewed: '2026-04-10T14:00:00Z', definition: 'Computing systems inspired by biological neural networks that learn to perform tasks by considering examples.' },
  { id: 'n02', label: 'Gradient Descent', subject: 'Machine Learning', strength: 0.72, last_reviewed: '2026-04-09T10:00:00Z', definition: 'An optimization algorithm that iteratively adjusts parameters to minimize a loss function.' },
  { id: 'n03', label: 'Backpropagation', subject: 'Machine Learning', strength: 0.65, last_reviewed: '2026-04-08T16:00:00Z', definition: 'Algorithm for training neural networks by computing gradients of the loss with respect to weights.' },
  { id: 'n04', label: 'Overfitting', subject: 'Machine Learning', strength: 0.90, last_reviewed: '2026-04-11T09:00:00Z', definition: 'When a model learns training data noise instead of the underlying pattern, leading to poor generalization.' },
  { id: 'n05', label: 'Regularization', subject: 'Machine Learning', strength: 0.55, last_reviewed: '2026-04-07T11:00:00Z', definition: 'Techniques to prevent overfitting by adding a penalty term to the loss function.' },
  { id: 'n06', label: 'Convolutional Networks', subject: 'Machine Learning', strength: 0.45, last_reviewed: '2026-04-05T15:00:00Z', definition: 'Neural networks using convolutional layers, specialized for processing grid-like data such as images.' },
  { id: 'n07', label: 'Transfer Learning', subject: 'Machine Learning', strength: 0.35, last_reviewed: '2026-04-03T10:00:00Z', definition: 'Reusing a pre-trained model on a new problem to leverage learned features and reduce training time.' },
  { id: 'n08', label: 'Attention Mechanism', subject: 'Machine Learning', strength: 0.28, last_reviewed: '2026-04-01T14:00:00Z', definition: 'A mechanism allowing models to focus on relevant parts of the input when producing output.' },

  // Organic Chemistry
  { id: 'n09', label: 'Functional Groups', subject: 'Organic Chemistry', strength: 0.78, last_reviewed: '2026-04-10T09:00:00Z', definition: 'Specific groupings of atoms within molecules that determine the chemical reactivity of that molecule.' },
  { id: 'n10', label: 'SN2 Reactions', subject: 'Organic Chemistry', strength: 0.62, last_reviewed: '2026-04-08T13:00:00Z', definition: 'Bimolecular nucleophilic substitution where bond making and breaking occur simultaneously.' },
  { id: 'n11', label: 'Chirality', subject: 'Organic Chemistry', strength: 0.48, last_reviewed: '2026-04-06T11:00:00Z', definition: 'Property of a molecule that is non-superimposable on its mirror image, like left and right hands.' },
  { id: 'n12', label: 'Resonance Structures', subject: 'Organic Chemistry', strength: 0.70, last_reviewed: '2026-04-09T15:00:00Z', definition: 'Multiple Lewis structures representing the delocalization of electrons within a molecule.' },
  { id: 'n13', label: 'Stereoisomers', subject: 'Organic Chemistry', strength: 0.38, last_reviewed: '2026-04-04T10:00:00Z', definition: 'Molecules with the same molecular formula and bond connectivity but different spatial arrangements.' },
  { id: 'n14', label: 'Electrophilic Addition', subject: 'Organic Chemistry', strength: 0.55, last_reviewed: '2026-04-07T14:00:00Z', definition: 'Reaction where an electrophile bonds to a carbon-carbon double bond, breaking the pi bond.' },
  { id: 'n15', label: 'Catalytic Hydrogenation', subject: 'Organic Chemistry', strength: 0.32, last_reviewed: '2026-04-02T09:00:00Z', definition: 'Addition of hydrogen across a double bond using a metal catalyst like palladium or platinum.' },

  // Linear Algebra
  { id: 'n16', label: 'Eigenvalues', subject: 'Linear Algebra', strength: 0.82, last_reviewed: '2026-04-10T11:00:00Z', definition: 'Scalars λ such that Av = λv for a square matrix A and non-zero vector v.' },
  { id: 'n17', label: 'Matrix Decomposition', subject: 'Linear Algebra', strength: 0.58, last_reviewed: '2026-04-07T16:00:00Z', definition: 'Factoring a matrix into a product of simpler matrices to simplify computations.' },
  { id: 'n18', label: 'Vector Spaces', subject: 'Linear Algebra', strength: 0.75, last_reviewed: '2026-04-09T12:00:00Z', definition: 'A set of vectors closed under addition and scalar multiplication, following specific axioms.' },
  { id: 'n19', label: 'Linear Transformations', subject: 'Linear Algebra', strength: 0.68, last_reviewed: '2026-04-08T10:00:00Z', definition: 'Functions between vector spaces that preserve vector addition and scalar multiplication.' },
  { id: 'n20', label: 'Singular Value Decomposition', subject: 'Linear Algebra', strength: 0.42, last_reviewed: '2026-04-05T13:00:00Z', definition: 'Factorization of a matrix into three matrices UΣV*, generalizing eigendecomposition.' },
  { id: 'n21', label: 'Orthogonality', subject: 'Linear Algebra', strength: 0.60, last_reviewed: '2026-04-06T09:00:00Z', definition: 'Generalization of perpendicularity; two vectors are orthogonal if their dot product is zero.' },
  { id: 'n22', label: 'Determinants', subject: 'Linear Algebra', strength: 0.88, last_reviewed: '2026-04-11T08:00:00Z', definition: 'A scalar value computed from a square matrix that encodes properties like invertibility and volume scaling.' },

  // World History
  { id: 'n23', label: 'Industrial Revolution', subject: 'World History', strength: 0.80, last_reviewed: '2026-04-10T10:00:00Z', definition: 'Transition from agrarian to industrial economies in the 18th-19th centuries, starting in Britain.' },
  { id: 'n24', label: 'Cold War', subject: 'World History', strength: 0.72, last_reviewed: '2026-04-09T14:00:00Z', definition: 'Geopolitical tension between the US and USSR from 1947-1991, involving ideological and proxy conflicts.' },
  { id: 'n25', label: 'Renaissance', subject: 'World History', strength: 0.65, last_reviewed: '2026-04-08T11:00:00Z', definition: 'European cultural movement (14th-17th century) emphasizing classical learning, art, and humanism.' },
  { id: 'n26', label: 'French Revolution', subject: 'World History', strength: 0.50, last_reviewed: '2026-04-06T15:00:00Z', definition: 'Political upheaval in France (1789-1799) overthrowing the monarchy and establishing republican ideals.' },
  { id: 'n27', label: 'Silk Road', subject: 'World History', strength: 0.40, last_reviewed: '2026-04-04T12:00:00Z', definition: 'Ancient network of trade routes connecting East Asia with the Mediterranean, facilitating cultural exchange.' },
  { id: 'n28', label: 'Colonialism', subject: 'World History', strength: 0.58, last_reviewed: '2026-04-07T10:00:00Z', definition: 'Practice of establishing political control over other territories, exploiting resources and indigenous peoples.' },
  { id: 'n29', label: 'Decolonization', subject: 'World History', strength: 0.35, last_reviewed: '2026-04-03T11:00:00Z', definition: 'Process by which colonies gained independence from imperial powers, predominantly in the 20th century.' },
  { id: 'n30', label: 'Globalization', subject: 'World History', strength: 0.70, last_reviewed: '2026-04-09T09:00:00Z', definition: 'Increasing interconnectedness of world economies, cultures, and populations through trade and technology.' },
];

// ── Knowledge Graph Edges ──
export const graphEdges = [
  { source: 'n01', target: 'n02', label: 'optimized by' },
  { source: 'n01', target: 'n03', label: 'trained via' },
  { source: 'n01', target: 'n04', label: 'susceptible to' },
  { source: 'n04', target: 'n05', label: 'prevented by' },
  { source: 'n01', target: 'n06', label: 'variant' },
  { source: 'n06', target: 'n07', label: 'enables' },
  { source: 'n01', target: 'n08', label: 'enhanced by' },
  { source: 'n02', target: 'n03', label: 'computes via' },
  { source: 'n07', target: 'n08', label: 'often uses' },

  { source: 'n09', target: 'n10', label: 'determines' },
  { source: 'n11', target: 'n13', label: 'type of' },
  { source: 'n09', target: 'n12', label: 'exhibits' },
  { source: 'n09', target: 'n14', label: 'undergoes' },
  { source: 'n14', target: 'n15', label: 'special case' },
  { source: 'n10', target: 'n11', label: 'affected by' },

  { source: 'n16', target: 'n17', label: 'used in' },
  { source: 'n18', target: 'n19', label: 'mapped by' },
  { source: 'n17', target: 'n20', label: 'includes' },
  { source: 'n18', target: 'n21', label: 'property of' },
  { source: 'n16', target: 'n22', label: 'computed from' },
  { source: 'n19', target: 'n22', label: 'characterized by' },

  { source: 'n23', target: 'n28', label: 'fueled' },
  { source: 'n28', target: 'n29', label: 'led to' },
  { source: 'n25', target: 'n26', label: 'influenced' },
  { source: 'n24', target: 'n29', label: 'accelerated' },
  { source: 'n23', target: 'n30', label: 'precursor to' },
  { source: 'n27', target: 'n30', label: 'early form of' },

  // Cross-subject links
  { source: 'n16', target: 'n01', label: 'mathematical basis' },
  { source: 'n20', target: 'n02', label: 'applied in' },
];

// ── Mock Emails ──
export const emails = [
  {
    id: 'em_001',
    from: 'Prof. Sarah Mitchell',
    email: 's.mitchell@university.edu',
    subject: 'ML Lecture 12 — Attention & Transformers Notes',
    date: '2026-04-11T08:30:00Z',
    keywords: ['notes', 'lecture'],
    attachment: { name: 'lecture12_attention.pdf', type: 'PDF', size: '2.4 MB' },
    scanned: false,
    snippet: 'Please find attached the notes from today\'s lecture on attention mechanisms and transformer architectures...',
  },
  {
    id: 'em_002',
    from: 'Prof. James Liu',
    email: 'j.liu@university.edu',
    subject: 'Organic Chem — Chapter 8 Reading: Stereochemistry',
    date: '2026-04-10T14:15:00Z',
    keywords: ['reading', 'chapter'],
    attachment: { name: 'ch8_stereochemistry.pdf', type: 'PDF', size: '1.8 MB' },
    scanned: false,
    snippet: 'Attached is the supplementary reading material for Chapter 8 on stereochemistry and chirality...',
  },
  {
    id: 'em_003',
    from: 'TA — Anika Gupta',
    email: 'a.gupta@university.edu',
    subject: 'Linear Algebra Study Guide — Midterm Review',
    date: '2026-04-10T09:00:00Z',
    keywords: ['study', 'notes'],
    attachment: { name: 'LA_midterm_review.docx', type: 'DOCX', size: '980 KB' },
    scanned: true,
    snippet: 'Hi everyone, here\'s the study guide for the upcoming midterm. Focus on eigenvalues and SVD...',
  },
  {
    id: 'em_004',
    from: 'Prof. Elena Vasquez',
    email: 'e.vasquez@university.edu',
    subject: 'World History — Lecture Slides: Age of Revolutions',
    date: '2026-04-09T16:45:00Z',
    keywords: ['slides', 'lecture'],
    attachment: { name: 'age_of_revolutions.pdf', type: 'PDF', size: '3.1 MB' },
    scanned: false,
    snippet: 'Please review the attached slides covering the French Revolution, American Revolution, and their lasting impacts...',
  },
  {
    id: 'em_005',
    from: 'Prof. Sarah Mitchell',
    email: 's.mitchell@university.edu',
    subject: 'Assignment 4 — Neural Network Implementation',
    date: '2026-04-09T10:30:00Z',
    keywords: ['assignment'],
    attachment: { name: 'assignment4_nn.pdf', type: 'PDF', size: '450 KB' },
    scanned: true,
    snippet: 'Assignment 4 is due April 18th. You will implement a simple feedforward neural network from scratch...',
  },
  {
    id: 'em_006',
    from: 'TA — Marcus Brown',
    email: 'm.brown@university.edu',
    subject: 'Organic Chemistry Lab Handout — Distillation',
    date: '2026-04-08T11:00:00Z',
    keywords: ['handout'],
    attachment: { name: 'lab5_distillation.pdf', type: 'PDF', size: '1.2 MB' },
    scanned: false,
    snippet: 'Attached is the pre-lab handout for Lab 5. Please complete the pre-lab questions before Thursday...',
  },
  {
    id: 'em_007',
    from: 'Prof. James Liu',
    email: 'j.liu@university.edu',
    subject: 'Updated Syllabus — Organic Chemistry Spring 2026',
    date: '2026-04-07T08:15:00Z',
    keywords: ['syllabus'],
    attachment: { name: 'ochem_syllabus_v2.pdf', type: 'PDF', size: '320 KB' },
    scanned: false,
    snippet: 'Due to the snow day, I\'ve updated the syllabus. Exam 2 is now moved to April 24th...',
  },
  {
    id: 'em_008',
    from: 'Study Group — ML Gang',
    email: 'ml-study@groups.university.edu',
    subject: 'Shared Notes: CNN Architectures Comparison',
    date: '2026-04-06T20:30:00Z',
    keywords: ['notes', 'study'],
    attachment: { name: 'cnn_comparison_notes.docx', type: 'DOCX', size: '1.5 MB' },
    scanned: false,
    snippet: 'Hey team, I compiled everyone\'s notes on CNN architectures — VGG, ResNet, EfficientNet...',
  },
];

// ── Extraction Results (pre-computed for demo) ──
export const extractionResults = {
  'em_001': {
    title: 'Attention & Transformer Architectures',
    subject_tag: 'Machine Learning',
    concepts: ['Self-Attention', 'Multi-Head Attention', 'Positional Encoding', 'Transformer', 'Query-Key-Value', 'Layer Normalization', 'Feed-Forward Networks', 'BERT', 'GPT', 'Encoder-Decoder'],
    definitions: {
      'Self-Attention': 'Mechanism where each element in a sequence computes attention weights relative to all other elements.',
      'Multi-Head Attention': 'Extension of attention using multiple parallel attention heads to capture different relationship types.',
      'Positional Encoding': 'Injecting position information into token embeddings since transformers lack inherent sequence ordering.',
      'Transformer': 'Architecture based entirely on attention mechanisms, replacing recurrence and convolutions.',
      'Query-Key-Value': 'Three projections of input used in attention: queries match against keys to weight values.',
      'Layer Normalization': 'Normalizing across features within a single training example to stabilize training.',
      'Feed-Forward Networks': 'Position-wise fully connected layers applied after attention in each transformer block.',
      'BERT': 'Bidirectional transformer pre-trained on masked language modeling and next sentence prediction.',
      'GPT': 'Autoregressive transformer pre-trained to predict the next token in a sequence.',
      'Encoder-Decoder': 'Architecture where encoder processes input and decoder generates output, connected via cross-attention.',
    },
    quiz_questions: [
      { q: 'What is the primary advantage of self-attention over RNNs?', options: ['Lower memory usage', 'Parallel computation of all positions', 'Requires less training data', 'Better at short sequences'], answer: 'B' },
      { q: 'In the attention formula, what does softmax(QK^T/√d) represent?', options: ['The output values', 'Attention weights', 'Positional encoding', 'Loss gradient'], answer: 'B' },
      { q: 'What does BERT stand for?', options: ['Basic Encoder Representations from Text', 'Bidirectional Encoder Representations from Transformers', 'Binary Encoded Recurrent Transformer', 'Batch Evaluated Representation Training'], answer: 'B' },
    ],
    summary: 'This lecture covers the transformer architecture, which replaced RNNs by using self-attention to process all positions simultaneously. Multi-head attention allows capturing diverse relationships, while positional encoding preserves sequence order. Key applications include BERT for bidirectional understanding and GPT for text generation.',
    source_email_id: 'em_001',
  },
  'em_002': {
    title: 'Stereochemistry & Molecular Chirality',
    subject_tag: 'Organic Chemistry',
    concepts: ['Chirality', 'Enantiomers', 'Diastereomers', 'R/S Configuration', 'Optical Activity', 'Meso Compounds', 'Fischer Projections', 'Racemic Mixtures', 'Specific Rotation'],
    definitions: {
      'Chirality': 'Property where a molecule cannot be superimposed on its mirror image.',
      'Enantiomers': 'Stereoisomers that are non-superimposable mirror images of each other.',
      'Diastereomers': 'Stereoisomers that are not mirror images, differing at some but not all stereocenters.',
      'R/S Configuration': 'System for assigning absolute configuration using Cahn-Ingold-Prelog priority rules.',
      'Optical Activity': 'Ability of chiral molecules to rotate plane-polarized light.',
      'Meso Compounds': 'Molecules with stereocenters but an internal mirror plane, making them achiral overall.',
      'Fischer Projections': 'Two-dimensional representation of 3D organic molecules, especially sugars.',
      'Racemic Mixtures': 'Equal mixture of both enantiomers, resulting in zero net optical rotation.',
      'Specific Rotation': 'Characteristic optical rotation of a pure compound under standard conditions.',
    },
    quiz_questions: [
      { q: 'A molecule with two stereocenters can have at most how many stereoisomers?', options: ['2', '3', '4', '8'], answer: 'C' },
      { q: 'What makes a meso compound achiral despite having stereocenters?', options: ['It has an even number of carbons', 'It has an internal mirror plane', 'It lacks functional groups', 'It is always linear'], answer: 'B' },
      { q: 'Enantiomers have identical physical properties except:', options: ['Melting point', 'Boiling point', 'Optical rotation direction', 'Solubility'], answer: 'C' },
    ],
    summary: 'Chapter 8 explores stereochemistry, focusing on chirality and how molecules with the same connectivity can differ in spatial arrangement. Students learn to assign R/S configurations using CIP rules and understand optical activity. Key distinctions between enantiomers, diastereomers, and meso compounds are covered.',
    source_email_id: 'em_002',
  },
  'em_004': {
    title: 'Age of Revolutions Overview',
    subject_tag: 'World History',
    concepts: ['French Revolution', 'Estates-General', 'Declaration of Rights', 'Reign of Terror', 'Napoleon Bonaparte', 'American Revolution', 'Enlightenment Ideas', 'Social Contract', 'Jacobins', 'Constitutional Monarchy'],
    definitions: {
      'French Revolution': 'Political upheaval in France (1789-1799) that overthrew the absolute monarchy.',
      'Estates-General': 'Legislative assembly representing three estates: clergy, nobility, and commoners.',
      'Declaration of Rights': 'The Declaration of the Rights of Man and Citizen, asserting individual liberty and equality.',
      'Reign of Terror': 'Period (1793-94) of mass executions led by the Committee of Public Safety.',
      'Napoleon Bonaparte': 'Military leader who rose to power after the Revolution, becoming Emperor of France.',
      'American Revolution': 'Colonial revolt (1775-1783) establishing the United States as an independent nation.',
      'Enlightenment Ideas': 'Philosophical movement emphasizing reason, individual rights, and questioning authority.',
      'Social Contract': 'Theory that government derives legitimacy from consent of the governed.',
      'Jacobins': 'Radical political club that played a major role in the French Revolution\'s radical phase.',
      'Constitutional Monarchy': 'System where the monarch\'s power is limited by a constitution and legislature.',
    },
    quiz_questions: [
      { q: 'What event is considered the symbolic start of the French Revolution?', options: ['Execution of Louis XVI', 'Storming of the Bastille', 'Meeting of Estates-General', 'Reign of Terror'], answer: 'B' },
      { q: 'Which Enlightenment thinker is most closely associated with the social contract?', options: ['Voltaire', 'Rousseau', 'Montesquieu', 'Locke'], answer: 'B' },
      { q: 'The Reign of Terror was primarily led by:', options: ['Napoleon', 'Louis XVI', 'Robespierre', 'Lafayette'], answer: 'C' },
    ],
    summary: 'This lecture examines the wave of revolutions in the late 18th century, particularly the French and American Revolutions. Enlightenment ideals of liberty, equality, and popular sovereignty provided intellectual fuel. The French Revolution\'s radical phases, including the Reign of Terror, illustrate the complexities of revolutionary change.',
    source_email_id: 'em_004',
  },
};

// ── Active Duels ──
const now = new Date();
export const duels = [
  {
    id: 'duel_001',
    user_a: 'usr_001',
    user_b: 'usr_002',
    topic: 'Transformer Architecture Deep-Dive',
    deadline: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    stake_description: 'Loser buys winner coffee for a week ☕',
    stake_amount: null,
    status: 'active',
    progress_a: 65,
    progress_b: 72,
    created: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    checkins: [
      new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString(),
    ],
  },
  {
    id: 'duel_002',
    user_a: 'usr_001',
    user_b: 'usr_004',
    topic: 'Organic Chemistry Stereoisomers',
    deadline: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    stake_description: 'Loser presents the study group summary 📝',
    stake_amount: null,
    status: 'active',
    progress_a: 40,
    progress_b: 35,
    created: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    checkins: [
      new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    ],
  },
  {
    id: 'duel_003',
    user_a: 'usr_001',
    user_b: 'usr_006',
    topic: 'Linear Algebra Eigenvalue Proofs',
    deadline: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    stake_description: 'Loser does 50 pushups on video 💪',
    stake_amount: null,
    status: 'completed',
    progress_a: 100,
    progress_b: 85,
    created: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    winner: 'usr_001',
    checkins: [],
  },
  {
    id: 'duel_004',
    user_a: 'usr_003',
    user_b: 'usr_005',
    topic: 'Cold War Foreign Policy Analysis',
    deadline: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    stake_description: 'Loser writes a 500-word essay on the topic 📖',
    stake_amount: null,
    status: 'active',
    progress_a: 55,
    progress_b: 60,
    created: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    checkins: [
      new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    ],
  },
  {
    id: 'duel_005',
    user_a: 'usr_001',
    user_b: 'usr_010',
    topic: 'CNN Architecture Comparison Report',
    deadline: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    stake_description: 'Loser brings donuts to study group 🍩',
    stake_amount: null,
    status: 'failed',
    progress_a: 80,
    progress_b: 45,
    created: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    winner: 'usr_001',
    checkins: [],
  },
];

// ── Study Sessions (Calendar Events) ──
export const studySessions = [
  { id: 'ss_001', title: '📚 ScholarSync: Attention Mechanisms — Session 1', topic: 'Attention Mechanisms', concepts: ['Self-Attention', 'Multi-Head Attention', 'Query-Key-Value'], date: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0).toISOString(), duration: 90, completed: false, duel_id: 'duel_001', type: 'study' },
  { id: 'ss_002', title: '📚 ScholarSync: Attention Mechanisms — Session 2', topic: 'Attention Mechanisms', concepts: ['Transformer', 'Positional Encoding', 'Layer Normalization'], date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 18, 0).toISOString(), duration: 60, completed: false, duel_id: 'duel_001', type: 'study' },
  { id: 'ss_003', title: '📚 ScholarSync: Stereochemistry — Session 1', topic: 'Stereochemistry', concepts: ['Chirality', 'Enantiomers', 'R/S Configuration'], date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 9, 0).toISOString(), duration: 90, completed: false, duel_id: 'duel_002', type: 'study' },
  { id: 'ss_004', title: '📚 ScholarSync: Eigenvalue Review — Session 1', topic: 'Eigenvalue Review', concepts: ['Eigenvalues', 'Determinants', 'Matrix Decomposition'], date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 10, 0).toISOString(), duration: 60, completed: true, type: 'study' },
  { id: 'ss_005', title: '📚 ScholarSync: Attention Mechanisms — Session 3', topic: 'Attention Mechanisms', concepts: ['BERT', 'GPT', 'Encoder-Decoder'], date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 8, 0).toISOString(), duration: 90, completed: false, duel_id: 'duel_001', type: 'study' },
  { id: 'ss_006', title: '📚 ScholarSync: Stereochemistry — Session 2', topic: 'Stereochemistry', concepts: ['Diastereomers', 'Meso Compounds', 'Optical Activity'], date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 18, 0).toISOString(), duration: 60, completed: false, duel_id: 'duel_002', type: 'study' },
  { id: 'ss_007', title: '📚 ScholarSync: French Revolution — Session 1', topic: 'French Revolution', concepts: ['Estates-General', 'Declaration of Rights', 'Enlightenment Ideas'], date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 17, 0).toISOString(), duration: 60, completed: false, type: 'study' },
  { id: 'ss_008', title: '🔴 Missed deadline check-in', topic: 'CNN Comparison', concepts: [], date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2, 14, 0).toISOString(), duration: 30, completed: false, duel_id: 'duel_005', type: 'checkin' },
  { id: 'ss_009', title: '📚 ScholarSync: Regularization Techniques — Session 1', topic: 'Regularization Techniques', concepts: ['Regularization', 'Overfitting', 'Transfer Learning'], date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 4, 9, 0).toISOString(), duration: 90, completed: false, type: 'study' },
  { id: 'ss_010', title: '📚 ScholarSync: Stereochemistry — Session 3', topic: 'Stereochemistry', concepts: ['Fischer Projections', 'Racemic Mixtures', 'Specific Rotation'], date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5, 18, 0).toISOString(), duration: 60, completed: false, duel_id: 'duel_002', type: 'study' },
];

// ── Recent Activity Feed ──
export const activityFeed = [
  { icon: '🧠', text: '<strong>Neural Networks</strong> strength increased to 85% after quiz', time: '2 hours ago', type: 'graph' },
  { icon: '📬', text: 'Scanned <strong>ML Lecture 12</strong> — 10 concepts extracted', time: '3 hours ago', type: 'inbox' },
  { icon: '⚔️', text: 'Duel check-in: <strong>Transformer Architecture</strong> — you\'re at 65%', time: '5 hours ago', type: 'duel' },
  { icon: '📚', text: 'Completed study session: <strong>Eigenvalue Review</strong>', time: '1 day ago', type: 'schedule' },
  { icon: '🏆', text: 'Won duel against <strong>Leo Zhang</strong> — Eigenvalue Proofs', time: '1 day ago', type: 'duel' },
  { icon: '🧠', text: '<strong>Overfitting</strong> strength reached 90% — mastered!', time: '1 day ago', type: 'graph' },
  { icon: '📬', text: 'Scanned <strong>LA Study Guide</strong> — shared by TA Anika Gupta', time: '2 days ago', type: 'inbox' },
  { icon: '⚔️', text: 'New duel created with <strong>Sam Rivera</strong> — Stereoisomers', time: '2 days ago', type: 'duel' },
  { icon: '📚', text: 'Scheduled 3 sessions for <strong>Attention Mechanisms</strong>', time: '3 days ago', type: 'schedule' },
  { icon: '🔥', text: 'Study streak reached <strong>12 days</strong>! Keep it up!', time: '3 days ago', type: 'streak' },
];

// ── AI Chat Responses ──
export const aiChatResponses = [
  { trigger: /scan|inbox|email/i, response: { action: 'note_extraction', ui_message: '📬 Found 5 unscanned emails with study materials. Extracting now — this\'ll take a sec.' }},
  { trigger: /graph|concept|knowledge/i, response: { action: 'graph_update', ui_message: '🧠 Your knowledge graph has 30 nodes across 4 subjects. 5 concepts need review (strength < 0.4).' }},
  { trigger: /duel|challenge|bet/i, response: { action: 'duel_created', ui_message: '⚔️ You have 2 active duels. Transformer deep-dive deadline in 3 days — don\'t slack!' }},
  { trigger: /schedule|calendar|study/i, response: { action: 'schedule_created', ui_message: '📚 You have 8 upcoming study sessions. Next one: Attention Mechanisms tomorrow at 8 AM.' }},
  { trigger: /score|rank|leaderboard|fame/i, response: { action: 'leaderboard', ui_message: 'You\'re rank #4 with 1,445 points. Priya is only 80 points ahead — you got this! 💪' }},
  { trigger: /weak|review|forgot/i, response: { action: 'graph_update', ui_message: '5 weak concepts found: Attention Mechanism (0.28), Catalytic Hydrogenation (0.32), Transfer Learning (0.35), Decolonization (0.35), Stereoisomers (0.38). Want me to schedule review sessions?' }},
  { trigger: /hello|hi|hey|sup/i, response: { action: 'chat_response', ui_message: 'Hey! 👋 12-day streak and counting. What do you want to crush today?' }},
  { trigger: /help|what can/i, response: { action: 'chat_response', ui_message: 'I can scan your inbox for notes, manage your knowledge graph, create study schedules, set up duels with friends, or check the leaderboard. What\'s it gonna be?' }},
];
