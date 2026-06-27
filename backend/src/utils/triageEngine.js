/**
 * AI-Powered Medical Triage Engine
 * 
 * Uses NLP techniques (keyword extraction, TF-IDF-style scoring,
 * symptom co-occurrence analysis) to predict medical specialties
 * and urgency levels from free-text symptom descriptions.
 * 
 * Inspired by BioBERT medical text classification approaches,
 * implemented as a rule-based engine for Node.js deployment.
 */

// ─── Medical Ontology: Specialty → Symptom Keywords with Weights ───
const SPECIALTY_ONTOLOGY = {
  Cardiology: {
    keywords: {
      'chest pain': 3.0, 'heart': 2.5, 'palpitations': 2.8, 'cardiac': 3.0,
      'arrhythmia': 3.0, 'tachycardia': 2.8, 'bradycardia': 2.8,
      'shortness of breath': 2.0, 'angina': 3.0, 'hypertension': 2.5,
      'blood pressure': 2.2, 'high blood pressure': 2.5, 'irregular heartbeat': 3.0,
      'heart attack': 3.5, 'myocardial': 3.0, 'coronary': 3.0, 'aorta': 2.8,
      'left arm pain': 2.5, 'jaw pain': 1.5, 'sweating': 1.0,
      'dizziness': 1.2, 'fainting': 1.8, 'edema': 1.5, 'swelling legs': 1.8,
      'murmur': 2.5, 'valve': 2.0, 'stent': 2.5, 'bypass': 2.5,
    },
    coOccurrence: [
      { symptoms: ['chest pain', 'left arm pain'], boost: 2.0 },
      { symptoms: ['chest pain', 'sweating'], boost: 1.5 },
      { symptoms: ['shortness of breath', 'swelling legs'], boost: 1.8 },
      { symptoms: ['palpitations', 'dizziness'], boost: 1.3 },
    ],
    description: 'Heart and cardiovascular system',
  },

  Neurology: {
    keywords: {
      'headache': 2.0, 'migraine': 2.8, 'seizure': 3.0, 'epilepsy': 3.0,
      'numbness': 2.0, 'tingling': 1.8, 'paralysis': 3.0, 'stroke': 3.5,
      'brain': 2.5, 'nerve': 2.0, 'tremor': 2.5, 'confusion': 1.8,
      'memory loss': 2.2, 'dementia': 2.5, 'alzheimer': 3.0,
      'multiple sclerosis': 3.0, 'neuropathy': 2.8, 'vertigo': 2.0,
      'balance': 1.5, 'coordination': 1.5, 'speech difficulty': 2.5,
      'slurred speech': 2.8, 'vision loss': 2.0, 'facial drooping': 3.0,
      'weakness one side': 3.0, 'concussion': 2.5, 'meningitis': 3.0,
    },
    coOccurrence: [
      { symptoms: ['facial drooping', 'slurred speech'], boost: 3.0 },
      { symptoms: ['headache', 'vision loss'], boost: 1.5 },
      { symptoms: ['numbness', 'weakness one side'], boost: 2.5 },
      { symptoms: ['tremor', 'balance'], boost: 1.5 },
    ],
    description: 'Brain, spinal cord, and nervous system',
  },

  Pulmonology: {
    keywords: {
      'cough': 2.0, 'breathing': 2.2, 'breathlessness': 2.5, 'wheeze': 2.5,
      'wheezing': 2.5, 'asthma': 3.0, 'bronchitis': 2.8, 'pneumonia': 3.0,
      'lung': 2.5, 'respiratory': 2.5, 'oxygen': 2.0, 'tuberculosis': 3.0,
      'copd': 3.0, 'sleep apnea': 2.5, 'snoring': 1.5, 'chest tightness': 2.0,
      'sputum': 2.0, 'hemoptysis': 3.0, 'coughing blood': 3.0,
      'shortness of breath': 2.5, 'difficulty breathing': 2.5,
      'pulmonary': 2.8, 'inhaler': 2.0, 'pleurisy': 2.8,
    },
    coOccurrence: [
      { symptoms: ['cough', 'fever'], boost: 1.3 },
      { symptoms: ['wheezing', 'chest tightness'], boost: 1.5 },
      { symptoms: ['coughing blood', 'chest pain'], boost: 2.0 },
    ],
    description: 'Lungs and respiratory system',
  },

  Gastroenterology: {
    keywords: {
      'stomach': 2.0, 'abdominal pain': 2.5, 'nausea': 1.8, 'vomiting': 2.0,
      'diarrhea': 2.0, 'constipation': 1.8, 'bloating': 1.5, 'heartburn': 2.0,
      'acid reflux': 2.5, 'gerd': 2.5, 'ulcer': 2.5, 'ibs': 2.5,
      'liver': 2.5, 'jaundice': 2.8, 'hepatitis': 3.0, 'gallbladder': 2.5,
      'pancreatitis': 3.0, 'crohn': 3.0, 'colitis': 2.8, 'celiac': 2.5,
      'blood in stool': 2.8, 'rectal bleeding': 2.8, 'indigestion': 1.8,
      'dysphagia': 2.5, 'swallowing difficulty': 2.5, 'appetite loss': 1.5,
    },
    coOccurrence: [
      { symptoms: ['abdominal pain', 'jaundice'], boost: 2.0 },
      { symptoms: ['nausea', 'vomiting'], boost: 1.2 },
      { symptoms: ['blood in stool', 'abdominal pain'], boost: 1.8 },
    ],
    description: 'Digestive system and gastrointestinal tract',
  },

  Orthopedics: {
    keywords: {
      'bone': 2.0, 'fracture': 3.0, 'joint pain': 2.5, 'arthritis': 2.8,
      'back pain': 2.2, 'spine': 2.5, 'spinal': 2.5, 'knee': 2.0,
      'hip': 2.0, 'shoulder': 2.0, 'elbow': 1.8, 'wrist': 1.8,
      'ligament': 2.5, 'tendon': 2.5, 'muscle pain': 1.8, 'stiffness': 1.5,
      'osteoporosis': 2.8, 'scoliosis': 2.5, 'disc': 2.2, 'herniated': 2.5,
      'sciatica': 2.5, 'carpal tunnel': 2.5, 'sports injury': 2.0,
      'swollen joint': 2.2, 'limited mobility': 2.0, 'cracking': 1.0,
    },
    coOccurrence: [
      { symptoms: ['back pain', 'numbness'], boost: 1.5 },
      { symptoms: ['joint pain', 'stiffness'], boost: 1.3 },
      { symptoms: ['knee', 'swollen joint'], boost: 1.5 },
    ],
    description: 'Bones, joints, and musculoskeletal system',
  },

  Dermatology: {
    keywords: {
      'rash': 2.5, 'skin': 2.0, 'itching': 2.0, 'eczema': 2.8,
      'psoriasis': 2.8, 'acne': 2.0, 'hives': 2.5, 'mole': 2.0,
      'melanoma': 3.0, 'lesion': 2.2, 'blister': 2.0, 'burn': 2.0,
      'fungal infection': 2.5, 'ringworm': 2.5, 'dermatitis': 2.8,
      'hair loss': 2.0, 'alopecia': 2.5, 'wart': 1.8, 'boil': 2.0,
      'skin discoloration': 2.0, 'dry skin': 1.5, 'peeling': 1.5,
    },
    coOccurrence: [
      { symptoms: ['rash', 'itching'], boost: 1.3 },
      { symptoms: ['mole', 'skin discoloration'], boost: 1.5 },
    ],
    description: 'Skin, hair, and nails',
  },

  Endocrinology: {
    keywords: {
      'diabetes': 3.0, 'thyroid': 2.8, 'hormonal': 2.5, 'hormone': 2.5,
      'insulin': 2.8, 'blood sugar': 2.5, 'weight gain': 1.8,
      'weight loss unexplained': 2.2, 'fatigue': 1.5, 'excessive thirst': 2.5,
      'frequent urination': 2.2, 'metabolism': 2.0, 'adrenal': 2.5,
      'pituitary': 2.5, 'goiter': 2.8, 'cushing': 2.8, 'addison': 2.8,
      'hyperthyroidism': 3.0, 'hypothyroidism': 3.0, 'pcos': 2.5,
    },
    coOccurrence: [
      { symptoms: ['excessive thirst', 'frequent urination'], boost: 2.0 },
      { symptoms: ['fatigue', 'weight gain'], boost: 1.3 },
      { symptoms: ['thyroid', 'fatigue'], boost: 1.5 },
    ],
    description: 'Hormonal and metabolic disorders',
  },

  Psychiatry: {
    keywords: {
      'depression': 2.8, 'anxiety': 2.5, 'panic attack': 2.8, 'insomnia': 2.0,
      'sleep': 1.5, 'stress': 1.8, 'mood swings': 2.2, 'bipolar': 3.0,
      'schizophrenia': 3.0, 'hallucination': 3.0, 'suicidal': 3.5,
      'self harm': 3.5, 'obsessive': 2.5, 'ocd': 2.8, 'ptsd': 2.8,
      'trauma': 2.0, 'eating disorder': 2.5, 'anorexia': 2.5,
      'bulimia': 2.5, 'addiction': 2.5, 'substance abuse': 2.5,
      'mental health': 2.0, 'crying': 1.5, 'hopeless': 2.5,
    },
    coOccurrence: [
      { symptoms: ['insomnia', 'anxiety'], boost: 1.3 },
      { symptoms: ['depression', 'suicidal'], boost: 2.5 },
      { symptoms: ['mood swings', 'insomnia'], boost: 1.3 },
    ],
    description: 'Mental health and behavioral disorders',
  },

  Nephrology: {
    keywords: {
      'kidney': 2.8, 'renal': 2.8, 'kidney stone': 3.0, 'urinary': 2.0,
      'blood in urine': 2.8, 'dialysis': 3.0, 'creatinine': 2.5,
      'protein in urine': 2.5, 'kidney failure': 3.0, 'flank pain': 2.5,
      'kidney infection': 2.8, 'uti': 2.0, 'bladder': 2.0,
      'painful urination': 2.2, 'swelling face': 2.0,
    },
    coOccurrence: [
      { symptoms: ['flank pain', 'blood in urine'], boost: 2.0 },
      { symptoms: ['swelling face', 'protein in urine'], boost: 1.8 },
    ],
    description: 'Kidneys and urinary system',
  },

  Ophthalmology: {
    keywords: {
      'eye': 2.0, 'vision': 2.2, 'blurry vision': 2.5, 'eye pain': 2.5,
      'red eye': 2.0, 'dry eyes': 2.0, 'glaucoma': 3.0, 'cataract': 3.0,
      'retina': 2.8, 'macular degeneration': 3.0, 'double vision': 2.5,
      'floaters': 2.0, 'blind spot': 2.5, 'conjunctivitis': 2.5,
      'eye discharge': 2.0, 'light sensitivity': 2.0, 'night blindness': 2.5,
    },
    coOccurrence: [
      { symptoms: ['eye pain', 'blurry vision'], boost: 1.5 },
      { symptoms: ['floaters', 'blind spot'], boost: 1.8 },
    ],
    description: 'Eyes and vision',
  },

  ENT: {
    keywords: {
      'ear': 2.0, 'nose': 1.8, 'throat': 2.0, 'sore throat': 2.2,
      'ear pain': 2.5, 'hearing loss': 2.8, 'tinnitus': 2.5, 'ringing ear': 2.5,
      'sinus': 2.5, 'sinusitis': 2.8, 'nasal congestion': 2.0,
      'nosebleed': 2.0, 'runny nose': 1.5, 'sneezing': 1.2,
      'tonsillitis': 2.8, 'hoarseness': 2.0, 'voice change': 2.0,
      'difficulty swallowing': 2.0, 'ear infection': 2.5, 'vertigo': 2.0,
    },
    coOccurrence: [
      { symptoms: ['sore throat', 'difficulty swallowing'], boost: 1.3 },
      { symptoms: ['ear pain', 'hearing loss'], boost: 1.5 },
      { symptoms: ['nasal congestion', 'sinus'], boost: 1.3 },
    ],
    description: 'Ear, nose, and throat',
  },

  'Emergency Medicine': {
    keywords: {
      'unconscious': 3.5, 'not breathing': 3.5, 'severe bleeding': 3.5,
      'poisoning': 3.0, 'overdose': 3.5, 'choking': 3.0, 'burn severe': 3.0,
      'anaphylaxis': 3.5, 'allergic reaction severe': 3.0, 'trauma': 2.5,
      'car accident': 3.0, 'fall': 2.0, 'head injury': 3.0,
      'broken bone': 2.8, 'dislocated': 2.5, 'wound': 2.0,
      'deep cut': 2.5, 'animal bite': 2.5, 'drowning': 3.5,
    },
    coOccurrence: [
      { symptoms: ['unconscious', 'not breathing'], boost: 3.0 },
      { symptoms: ['severe bleeding', 'trauma'], boost: 2.0 },
    ],
    description: 'Acute emergencies and critical injuries',
  },
};

// ─── Urgency Keywords ───
const URGENCY_INDICATORS = {
  critical: {
    keywords: [
      'severe', 'sudden', 'worst', 'unbearable', 'excruciating', 'intense',
      'can\'t breathe', 'cannot breathe', 'unconscious', 'collapsed', 'emergency',
      'blood', 'bleeding', 'heart attack', 'stroke', 'suicidal', 'overdose',
      'not breathing', 'choking', 'anaphylaxis', 'seizure',
    ],
    weight: 3,
  },
  high: {
    keywords: [
      'sharp', 'persistent', 'worsening', 'getting worse', 'spreading',
      'high fever', 'chest pain', 'difficulty breathing', 'vomiting blood',
      'blood in stool', 'coughing blood', 'confusion', 'facial drooping',
      'slurred speech', 'weakness one side', 'numbness', 'paralysis',
    ],
    weight: 2,
  },
  moderate: {
    keywords: [
      'constant', 'frequent', 'recurring', 'chronic', 'moderate',
      'painful', 'uncomfortable', 'aching', 'throbbing', 'swollen',
      'tender', 'sore', 'stiff', 'fever', 'chills',
    ],
    weight: 1,
  },
  low: {
    keywords: [
      'mild', 'slight', 'occasional', 'minor', 'intermittent',
      'sometimes', 'little', 'small', 'tiny',
    ],
    weight: 0,
  },
};

// ─── Text Preprocessing ───
function preprocessText(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s'-]/g, ' ')   // Keep apostrophes and hyphens
    .replace(/\s+/g, ' ')
    .trim();
}

// ─── Extract n-grams from text ───
function extractNgrams(text, maxN = 4) {
  const words = text.split(' ');
  const ngrams = [];
  for (let n = 1; n <= maxN; n++) {
    for (let i = 0; i <= words.length - n; i++) {
      ngrams.push(words.slice(i, i + n).join(' '));
    }
  }
  return ngrams;
}

// ─── Main Triage Function ───
export function analyzeSymptoms(symptomText) {
  if (!symptomText || symptomText.trim().length < 3) {
    return {
      error: 'Please provide a more detailed description of your symptoms.',
    };
  }

  const processedText = preprocessText(symptomText);
  const ngrams = extractNgrams(processedText);

  // ─── Score each specialty ───
  const specialtyScores = {};

  for (const [specialty, data] of Object.entries(SPECIALTY_ONTOLOGY)) {
    let score = 0;
    const matchedKeywords = [];

    // Keyword matching with weights
    for (const [keyword, weight] of Object.entries(data.keywords)) {
      if (processedText.includes(keyword)) {
        score += weight;
        matchedKeywords.push({ keyword, weight });
      }
    }

    // Co-occurrence boosting
    if (data.coOccurrence) {
      for (const rule of data.coOccurrence) {
        const allPresent = rule.symptoms.every(s => processedText.includes(s));
        if (allPresent) {
          score *= rule.boost;
          matchedKeywords.push({
            keyword: `[Co-occurrence: ${rule.symptoms.join(' + ')}]`,
            weight: rule.boost,
          });
        }
      }
    }

    if (score > 0) {
      specialtyScores[specialty] = {
        score: Math.round(score * 100) / 100,
        matchedKeywords,
        description: data.description,
      };
    }
  }

  // ─── Determine urgency ───
  let urgencyScore = 0;
  const urgencyMatches = [];

  for (const [level, data] of Object.entries(URGENCY_INDICATORS)) {
    for (const keyword of data.keywords) {
      if (processedText.includes(keyword)) {
        urgencyScore += data.weight;
        urgencyMatches.push({ keyword, level });
      }
    }
  }

  let urgency;
  if (urgencyScore >= 6) {
    urgency = { level: 'Critical', color: '#ef4444', action: 'Seek immediate emergency care (call 911)' };
  } else if (urgencyScore >= 3) {
    urgency = { level: 'High', color: '#f59e0b', action: 'Visit urgent care or ER within hours' };
  } else if (urgencyScore >= 1) {
    urgency = { level: 'Moderate', color: '#3b82f6', action: 'Schedule an appointment within 1-2 days' };
  } else {
    urgency = { level: 'Low', color: '#22c55e', action: 'Schedule a routine appointment' };
  }

  // ─── Sort specialties by score ───
  const sortedSpecialties = Object.entries(specialtyScores)
    .sort(([, a], [, b]) => b.score - a.score)
    .map(([name, data], index) => ({
      rank: index + 1,
      specialty: name,
      confidence: Math.min(Math.round((data.score / 10) * 100), 99), // Cap at 99%
      score: data.score,
      description: data.description,
      matchedSymptoms: data.matchedKeywords.map(k => k.keyword),
    }));

  // If no specialties matched, suggest General Medicine
  if (sortedSpecialties.length === 0) {
    sortedSpecialties.push({
      rank: 1,
      specialty: 'General Medicine',
      confidence: 40,
      score: 0,
      description: 'General medical consultation',
      matchedSymptoms: [],
    });
  }

  // ─── Generate recommendation text ───
  const topSpecialty = sortedSpecialties[0];
  const recommendation = generateRecommendation(topSpecialty, urgency, sortedSpecialties);

  return {
    input: symptomText,
    processedInput: processedText,
    primarySpecialty: topSpecialty,
    allSpecialties: sortedSpecialties.slice(0, 5), // Top 5
    urgency,
    urgencyMatches,
    recommendation,
    timestamp: new Date().toISOString(),
    disclaimer: 'This AI-powered triage is for informational purposes only and does not replace professional medical advice. Always consult a healthcare provider for medical concerns.',
  };
}

// ─── Generate human-readable recommendation ───
function generateRecommendation(topSpecialty, urgency, allSpecialties) {
  let text = `Based on your symptoms, we recommend consulting a **${topSpecialty.specialty}** specialist`;

  if (topSpecialty.confidence >= 70) {
    text += ` (high confidence: ${topSpecialty.confidence}%).`;
  } else if (topSpecialty.confidence >= 40) {
    text += ` (moderate confidence: ${topSpecialty.confidence}%).`;
  } else {
    text += `. The symptoms are general, so a primary care physician is also recommended.`;
  }

  if (urgency.level === 'Critical') {
    text += ' ⚠️ **Your symptoms suggest a potential emergency. Please seek immediate medical attention or call emergency services (911).**';
  } else if (urgency.level === 'High') {
    text += ' Your symptoms warrant prompt medical attention. Consider visiting an urgent care facility.';
  }

  if (allSpecialties.length > 1) {
    const others = allSpecialties.slice(1, 3).map(s => s.specialty).join(' or ');
    text += ` You might also consider ${others}.`;
  }

  return text;
}

// ─── Follow-Up Question Definitions ───
const FOLLOW_UP_RULES = {
  fever: {
    triggers: ['fever', 'temperature', 'hot', 'chills', 'shivering'],
    questions: [
      {
        id: 'fever_duration',
        text: 'How long have you had a fever?',
        options: ['Less than 24 hours', '1-3 days', '4-7 days', 'More than 7 days'],
      },
      {
        id: 'fever_severity',
        text: 'How high is your fever?',
        options: ['Mild (99-100°F)', 'Moderate (100-102°F)', 'High (above 102°F)', 'Not sure'],
      },
    ],
  },
  pain: {
    triggers: ['pain', 'ache', 'hurts', 'sore', 'burning', 'sharp', 'throbbing'],
    questions: [
      {
        id: 'pain_duration',
        text: 'When did the pain start?',
        options: ['Just now', 'Today', 'Few days ago', 'More than a week ago', 'Chronic/recurring'],
      },
      {
        id: 'pain_severity',
        text: 'Rate your pain level:',
        options: ['Mild (1-3)', 'Moderate (4-6)', 'Severe (7-9)', 'Unbearable (10)'],
      },
    ],
  },
  respiratory: {
    triggers: ['cough', 'breathing', 'breath', 'wheeze', 'wheezing', 'chest tightness', 'congestion'],
    questions: [
      {
        id: 'breathing_difficulty',
        text: 'Do you have difficulty breathing?',
        options: ['Yes, at rest', 'Yes, with activity', 'Occasionally', 'No'],
      },
      {
        id: 'cough_type',
        text: 'What type of cough do you have?',
        options: ['Dry cough', 'Productive (with mucus)', 'Coughing blood', 'No cough'],
      },
    ],
  },
  gastrointestinal: {
    triggers: ['stomach', 'nausea', 'vomiting', 'diarrhea', 'constipation', 'abdominal', 'belly'],
    questions: [
      {
        id: 'gi_appetite',
        text: 'How is your appetite?',
        options: ['Normal', 'Reduced', 'No appetite', 'Cannot keep food down'],
      },
      {
        id: 'gi_blood',
        text: 'Have you noticed blood in your stool or vomit?',
        options: ['Yes', 'No', 'Not sure'],
      },
    ],
  },
  neurological: {
    triggers: ['headache', 'dizzy', 'dizziness', 'vision', 'numbness', 'confusion', 'seizure'],
    questions: [
      {
        id: 'neuro_onset',
        text: 'Was the onset sudden or gradual?',
        options: ['Sudden (seconds/minutes)', 'Gradual (hours/days)', 'Comes and goes'],
      },
      {
        id: 'neuro_consciousness',
        text: 'Have you lost consciousness?',
        options: ['Yes', 'Almost/felt faint', 'No'],
      },
    ],
  },
  general: {
    triggers: [], // Always included as a fallback
    questions: [
      {
        id: 'general_medications',
        text: 'Are you currently taking any medications?',
        options: ['Yes', 'No'],
      },
      {
        id: 'general_history',
        text: 'Have you experienced these symptoms before?',
        options: ['First time', 'Happened before', 'Recurring/chronic'],
      },
    ],
  },
};

/**
 * Generate dynamic follow-up questions based on detected symptoms.
 * Returns a deduplicated list of relevant questions.
 */
export function getFollowUpQuestions(symptomText) {
  if (!symptomText || symptomText.trim().length < 3) {
    return { questions: FOLLOW_UP_RULES.general.questions };
  }

  const text = symptomText.toLowerCase();
  const questions = [];
  const addedIds = new Set();

  // Match symptom categories
  for (const [category, rule] of Object.entries(FOLLOW_UP_RULES)) {
    if (category === 'general') continue; // Add general last

    const matched = rule.triggers.some(trigger => text.includes(trigger));
    if (matched) {
      for (const q of rule.questions) {
        if (!addedIds.has(q.id)) {
          questions.push(q);
          addedIds.add(q.id);
        }
      }
    }
  }

  // Always add general questions
  for (const q of FOLLOW_UP_RULES.general.questions) {
    if (!addedIds.has(q.id)) {
      questions.push(q);
      addedIds.add(q.id);
    }
  }

  // Cap at 6 questions to avoid fatigue
  return { questions: questions.slice(0, 6) };
}

