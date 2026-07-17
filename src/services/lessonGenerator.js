// Personalized Lesson Generator based on pre-screening results

// Available lesson modules
const LESSON_MODULES = {
  alphabets: {
    id: 'alphabets',
    name: 'Alphabet Learning',
    difficulty: 'beginner',
    skills: ['alphabet', 'writing'],
    duration: '15-20 min',
    description: 'Learn letter recognition and tracing'
  },
  numbers: {
    id: 'numbers',
    name: 'Number Learning',
    difficulty: 'beginner',
    skills: ['numbers'],
    duration: '10-15 min',
    description: 'Learn number recognition and counting'
  },
  phonics: {
    id: 'phonics',
    name: 'Phonics Basics',
    difficulty: 'beginner',
    skills: ['phonics'],
    duration: '15-20 min',
    description: 'Learn letter-sound associations'
  },
  simplewords: {
    id: 'simplewords',
    name: 'Simple Words',
    difficulty: 'intermediate',
    skills: ['reading', 'phonics'],
    duration: '20-25 min',
    description: 'Learn to read simple 3-letter words'
  },
  sightwords: {
    id: 'sightwords',
    name: 'Sight Words',
    difficulty: 'intermediate',
    skills: ['reading', 'memory'],
    duration: '15-20 min',
    description: 'Master common sight words'
  },
  wordbuilding: {
    id: 'wordbuilding',
    name: 'Word Building',
    difficulty: 'intermediate',
    skills: ['reading', 'writing'],
    duration: '20-25 min',
    description: 'Learn to build words from letters'
  },
  sentence: {
    id: 'sentence',
    name: 'Sentence Formation',
    difficulty: 'advanced',
    skills: ['reading', 'writing'],
    duration: '25-30 min',
    description: 'Learn to form simple sentences'
  },
  reading: {
    id: 'reading',
    name: 'Reading Practice',
    difficulty: 'advanced',
    skills: ['reading', 'comprehension'],
    duration: '25-30 min',
    description: 'Practice reading short stories'
  },
  listening: {
    id: 'listening',
    name: 'Listening & Matching',
    difficulty: 'intermediate',
    skills: ['phonics', 'memory', 'listening'],
    duration: '15-20 min',
    description: 'Match sounds to letters and words'
  }
};

/**
 * Generate personalized lesson plan based on screening results
 * @param {Object} screeningResults - Results from pre-screening test
 * @returns {Array} - Ordered list of recommended lesson IDs
 */
export function generatePersonalizedLessons(screeningResults) {
  const { scores, riskLevel } = screeningResults;
  const recommendedLessons = [];
  
  // Priority mapping based on skill weaknesses
  const skillPriority = {
    alphabet: ['alphabets', 'phonics'],
    phonics: ['phonics', 'simplewords', 'listening'],
    reading: ['simplewords', 'sightwords', 'wordbuilding'],
    numbers: ['numbers'],
    writing: ['alphabets', 'wordbuilding'],
    memory: ['listening', 'sightwords', 'simplewords']
  };

  // Calculate skill weaknesses (scores below 70%)
  const weaknesses = Object.entries(scores)
    .filter(([_, score]) => score < 70)
    .sort((a, b) => a[1] - b[1]); // Sort by lowest scores first

  // If no significant weaknesses, provide balanced curriculum
  if (weaknesses.length === 0) {
    return ['phonics', 'simplewords', 'numbers', 'alphabets', 'listening', 'sightwords'];
  }

  // Add lessons for each weakness
  weaknesses.forEach(([skill, score]) => {
    const lessonsForSkill = skillPriority[skill] || [];
    lessonsForSkill.forEach(lessonId => {
      if (!recommendedLessons.includes(lessonId)) {
        recommendedLessons.push(lessonId);
      }
    });
  });

  // Add foundational lessons if risk level is high
  if (riskLevel === 'High') {
    if (!recommendedLessons.includes('alphabets')) {
      recommendedLessons.unshift('alphabets');
    }
    if (!recommendedLessons.includes('phonics')) {
      recommendedLessons.splice(1, 0, 'phonics');
    }
  }

  // Ensure core lessons are included
  const coreLessons = ['alphabets', 'phonics', 'simplewords', 'numbers'];
  coreLessons.forEach(lesson => {
    if (!recommendedLessons.includes(lesson)) {
      recommendedLessons.push(lesson);
    }
  });

  // Add advanced lessons only if basic skills are strong
  if (scores.reading >= 70 && scores.phonics >= 70) {
    if (!recommendedLessons.includes('sentence')) {
      recommendedLessons.push('sentence');
    }
    if (!recommendedLessons.includes('reading')) {
      recommendedLessons.push('reading');
    }
  }

  // Remove duplicates while preserving order
  return [...new Set(recommendedLessons)];
}

/**
 * Get detailed lesson plan with metadata
 * @param {Array} lessonIds - List of lesson IDs
 * @returns {Array} - Lesson objects with metadata
 */
export function getLessonPlanDetails(lessonIds) {
  return lessonIds.map(id => ({
    ...LESSON_MODULES[id],
    order: lessonIds.indexOf(id)
  }));
}

/**
 * Generate comprehensive pre-screening report
 * @param {Object} screeningResults - Results from pre-screening test
 * @param {string} studentName - Name of the student
 * @returns {Object} - Complete report object
 */
export function generateScreeningReport(screeningResults, studentName = 'Student') {
  const { scores, overallScore, riskLevel, recommendations, totalQuestions, correctAnswers } = screeningResults;
  
  // Generate skill analysis
  const skillAnalysis = Object.entries(scores).map(([skill, score]) => {
    let status = 'Strong';
    let feedback = '';
    
    if (score >= 80) {
      status = 'Excellent';
      feedback = `Shows strong understanding of ${skill} concepts.`;
    } else if (score >= 60) {
      status = 'Good';
      feedback = `Has a solid foundation in ${skill}, with room for improvement.`;
    } else if (score >= 40) {
      status = 'Developing';
      feedback = `Needs focused practice in ${skill} skills.`;
    } else {
      status = 'Needs Support';
      feedback = `Requires significant support and intervention for ${skill}.`;
    }
    
    return {
      skill: skill.charAt(0).toUpperCase() + skill.slice(1),
      score,
      status,
      feedback
    };
  });

  // Generate risk assessment
  let riskAssessment = '';
  if (riskLevel === 'Low') {
    riskAssessment = 'Student demonstrates good foundational skills. Continue with regular learning activities.';
  } else if (riskLevel === 'Moderate') {
    riskAssessment = 'Student shows some areas that need attention. Focused practice recommended.';
  } else {
    riskAssessment = 'Student may benefit from additional support and intervention. Consider specialized learning strategies.';
  }

  // Generate parent recommendations
  const parentRecommendations = [];
  
  if (scores.alphabet < 70) {
    parentRecommendations.push('Practice letter recognition daily using flashcards or alphabet games');
  }
  if (scores.phonics < 70) {
    parentRecommendations.push('Focus on letter-sound associations through phonics activities');
  }
  if (scores.reading < 70) {
    parentRecommendations.push('Encourage reading simple books and practice sight words');
  }
  if (scores.writing < 70) {
    parentRecommendations.push('Practice letter tracing and writing activities');
  }
  if (scores.memory < 70) {
    parentRecommendations.push('Include memory games and matching activities in daily routine');
  }
  
  if (parentRecommendations.length === 0) {
    parentRecommendations.push('Continue supporting your child\'s learning journey with regular practice');
  }

  return {
    studentName,
    date: new Date().toISOString(),
    overallScore,
    riskLevel,
    riskAssessment,
    totalQuestions,
    correctAnswers,
    skillAnalysis,
    recommendedLessons: generatePersonalizedLessons(screeningResults),
    lessonPlanDetails: getLessonPlanDetails(generatePersonalizedLessons(screeningResults)),
    parentRecommendations,
    nextReviewDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
  };
}
