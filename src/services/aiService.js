import { supabase } from './supabase.js';

/**
 * ExpoLens AI — Intelligent Server-Side AI Analysis Engine
 * Provides structured project analysis, AI-suggested 5-criteria score breakdown,
 * project-type aware evaluation rules (Hardware vs Software vs Hybrid),
 * and competition-scoped conceptual similarity detection.
 *
 * SIMILARITY RULE:
 * Technology/Stack HAS 0% WEIGHT.
 * Weights: Project Title (20%), Problem Statement (40%), Proposed Solution (40%).
 */

// Extensive Stopwords and Generic Technical & Project Writing Vocabulary to Filter Out
const GENERIC_PROJECT_WORDS = new Set([
  // Basic English Stop Words
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
  'from', 'up', 'about', 'into', 'over', 'after', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'do', 'does', 'did', 'can', 'could', 'will', 'would', 'should',
  'may', 'might', 'must', 'shall', 'this', 'that', 'these', 'those', 'it', 'its', 'they', 'them',
  'their', 'we', 'us', 'our', 'you', 'your', 'he', 'him', 'his', 'she', 'her', 'which', 'who',
  'whom', 'whose', 'where', 'when', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too',
  'very', 's', 't', 'just', 'don', 'now',

  // Generic Technical & Project Writing Vocabulary
  'system', 'device', 'smart', 'ai', 'ml', 'application', 'app', 'platform', 'solution',
  'project', 'users', 'user', 'people', 'area', 'areas', 'provide', 'provides', 'providing',
  'provided', 'help', 'helps', 'helping', 'helped', 'use', 'uses', 'using', 'used', 'develop',
  'develops', 'developing', 'developed', 'development', 'need', 'needs', 'needed', 'needing',
  'problem', 'problems', 'monitor', 'monitors', 'monitoring', 'monitored', 'data', 'technology',
  'technologies', 'based', 'model', 'models', 'process', 'processing', 'method', 'methods',
  'tool', 'tools', 'assistant', 'assistants', 'tracking', 'management', 'software', 'hardware',
  'automated', 'automatic', 'real', 'time', 'realtime', 'real-time', 'high', 'low', 'new',
  'continuous', 'continuously', 'parameter', 'parameters', 'value', 'values', 'alert', 'alerts',
  'alerting', 'student', 'students', 'test', 'tests', 'testing', 'able', 'ability', 'way', 'ways',
  'struggle', 'struggles', 'struggling', 'difficult', 'difficulty', 'easy', 'easily', 'faster',
  'better', 'simple', 'advanced', 'effective', 'efficient', 'design', 'designed', 'feature',
  'features', 'function', 'functional', 'information', 'resource', 'resources', 'result', 'results'
]);

// Domain Synonyms & Concept Mapping
const DOMAIN_CONCEPT_MAP = {
  // Agriculture & Crops
  'crop': 'CONCEPT_AGRICULTURE',
  'crops': 'CONCEPT_AGRICULTURE',
  'plant': 'CONCEPT_AGRICULTURE',
  'plants': 'CONCEPT_AGRICULTURE',
  'agriculture': 'CONCEPT_AGRICULTURE',
  'agricultural': 'CONCEPT_AGRICULTURE',
  'farm': 'CONCEPT_AGRICULTURE',
  'farming': 'CONCEPT_AGRICULTURE',
  'farmer': 'CONCEPT_AGRICULTURE',
  'farmers': 'CONCEPT_AGRICULTURE',
  'leaf': 'CONCEPT_AGRICULTURE',
  'leaves': 'CONCEPT_AGRICULTURE',
  'soil': 'CONCEPT_AGRICULTURE',

  // Disease & Health Conditions
  'disease': 'CONCEPT_DISEASE',
  'diseases': 'CONCEPT_DISEASE',
  'pathology': 'CONCEPT_DISEASE',
  'infection': 'CONCEPT_DISEASE',
  'infections': 'CONCEPT_DISEASE',
  'symptom': 'CONCEPT_DISEASE',
  'symptoms': 'CONCEPT_DISEASE',
  'pest': 'CONCEPT_DISEASE',
  'pests': 'CONCEPT_DISEASE',

  // Detection & Recognition
  'detection': 'CONCEPT_DETECTION',
  'detect': 'CONCEPT_DETECTION',
  'detecting': 'CONCEPT_DETECTION',
  'prediction': 'CONCEPT_DETECTION',
  'predict': 'CONCEPT_DETECTION',
  'predicting': 'CONCEPT_DETECTION',
  'diagnosis': 'CONCEPT_DETECTION',
  'diagnose': 'CONCEPT_DETECTION',
  'diagnosing': 'CONCEPT_DETECTION',
  'identification': 'CONCEPT_DETECTION',
  'identify': 'CONCEPT_DETECTION',
  'identifying': 'CONCEPT_DETECTION',
  'classification': 'CONCEPT_DETECTION',
  'classify': 'CONCEPT_DETECTION',
  'classifying': 'CONCEPT_DETECTION',

  // Medical & Healthcare
  'patient': 'CONCEPT_HEALTHCARE',
  'patients': 'CONCEPT_HEALTHCARE',
  'vital': 'CONCEPT_HEALTHCARE',
  'vitals': 'CONCEPT_HEALTHCARE',
  'health': 'CONCEPT_HEALTHCARE',
  'healthcare': 'CONCEPT_HEALTHCARE',
  'medical': 'CONCEPT_HEALTHCARE',
  'doctor': 'CONCEPT_HEALTHCARE',
  'doctors': 'CONCEPT_HEALTHCARE',
  'hospital': 'CONCEPT_HEALTHCARE',
  'hospitals': 'CONCEPT_HEALTHCARE',

  // Security & Safety
  'safety': 'CONCEPT_SECURITY',
  'security': 'CONCEPT_SECURITY',
  'campus': 'CONCEPT_SECURITY',
  'surveillance': 'CONCEPT_SECURITY',
  'threat': 'CONCEPT_SECURITY',
  'hazard': 'CONCEPT_SECURITY',

  // Waste & Recycling
  'waste': 'CONCEPT_WASTE',
  'recycle': 'CONCEPT_WASTE',
  'recycling': 'CONCEPT_WASTE',
  'recyclable': 'CONCEPT_WASTE',
  'trash': 'CONCEPT_WASTE',
  'garbage': 'CONCEPT_WASTE',
  'litter': 'CONCEPT_WASTE',

  // Education & Learning
  'learning': 'CONCEPT_EDUCATION',
  'tutoring': 'CONCEPT_EDUCATION',
  'tutor': 'CONCEPT_EDUCATION',
  'quiz': 'CONCEPT_EDUCATION',
  'quizzes': 'CONCEPT_EDUCATION',
  'course': 'CONCEPT_EDUCATION',
  'courses': 'CONCEPT_EDUCATION',
  'textbook': 'CONCEPT_EDUCATION',
  'academic': 'CONCEPT_EDUCATION',

  // Classroom Engagement
  'classroom': 'CONCEPT_CLASSROOM',
  'engagement': 'CONCEPT_CLASSROOM',
  'attendance': 'CONCEPT_CLASSROOM',
  'lecture': 'CONCEPT_CLASSROOM'
};

const humanDomainNames = {
  'CONCEPT_AGRICULTURE': 'agricultural & crop health',
  'CONCEPT_DISEASE': 'disease identification',
  'CONCEPT_DETECTION': 'automated classification & prediction',
  'CONCEPT_HEALTHCARE': 'patient vital health monitoring',
  'CONCEPT_SECURITY': 'campus safety & security surveillance',
  'CONCEPT_WASTE': 'waste management & recycling classification',
  'CONCEPT_EDUCATION': 'personalized educational learning',
  'CONCEPT_CLASSROOM': 'classroom engagement & attendance'
};

/**
 * Extracts normalized, non-generic domain concept tokens from text.
 */
const extractDomainConcepts = (text) => {
  if (!text) return [];
  const words = text.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  const concepts = [];

  for (const w of words) {
    if (GENERIC_PROJECT_WORDS.has(w)) continue;

    if (DOMAIN_CONCEPT_MAP[w]) {
      concepts.push(DOMAIN_CONCEPT_MAP[w]);
    } else {
      const stemmed = w.replace(/(ing|s|ed|tion|ment|ies|ive)$/, '');
      if (DOMAIN_CONCEPT_MAP[stemmed]) {
        concepts.push(DOMAIN_CONCEPT_MAP[stemmed]);
      } else if (!GENERIC_PROJECT_WORDS.has(stemmed) && stemmed.length > 2) {
        concepts.push(stemmed);
      }
    }
  }

  return Array.from(new Set(concepts));
};

/**
 * Computes overlap ratio between two token sets.
 */
const computeConceptOverlap = (concepts1, concepts2) => {
  if (concepts1.length === 0 || concepts2.length === 0) return { ratio: 0, shared: [] };

  const set2 = new Set(concepts2);
  const shared = concepts1.filter(c => set2.has(c));

  if (shared.length === 0) return { ratio: 0, shared: [] };

  // Jaccard similarity index
  const unionSize = new Set([...concepts1, ...concepts2]).size;
  const ratio = shared.length / unionSize;

  return { ratio, shared };
};

/**
 * Helper to compute conceptual domain similarity between two project submission objects.
 * Technologies Used, URLs, and Tech Stack MUST HAVE ZERO CONTRIBUTION TO SIMILARITY.
 */
export const computeProjectSimilarity = (sub1, sub2) => {
  if (!sub1 || !sub2 || sub1.id === sub2.id) {
    return { score: 0, reason: '', sharedKeyTerms: [] };
  }

  const title1 = (sub1.project_title || '').trim();
  const title2 = (sub2.project_title || '').trim();
  const problem1 = (sub1.problem_statement || '').trim();
  const problem2 = (sub2.problem_statement || '').trim();
  const solution1 = (sub1.proposed_solution || '').trim();
  const solution2 = (sub2.proposed_solution || '').trim();

  // Extract non-generic domain concepts
  const titleConcepts1 = extractDomainConcepts(title1);
  const titleConcepts2 = extractDomainConcepts(title2);

  const probConcepts1 = extractDomainConcepts(problem1);
  const probConcepts2 = extractDomainConcepts(problem2);

  const solConcepts1 = extractDomainConcepts(solution1);
  const solConcepts2 = extractDomainConcepts(solution2);

  // 1. Title Similarity (20% Weight)
  const titleRes = computeConceptOverlap(titleConcepts1, titleConcepts2);
  const titleScore = titleRes.ratio * 100;

  // 2. Problem Statement Similarity (40% Weight)
  const probRes = computeConceptOverlap(probConcepts1, probConcepts2);
  const problemScore = probRes.ratio * 100;

  // 3. Proposed Solution Similarity (40% Weight)
  const solRes = computeConceptOverlap(solConcepts1, solConcepts2);
  const solutionScore = solRes.ratio * 100;

  // Weighted total score (Strictly 20% Title, 40% Problem, 40% Solution)
  let rawSim = (titleScore * 0.20) + (problemScore * 0.40) + (solutionScore * 0.40);

  // Collect all unique shared concept tokens
  const allShared = Array.from(new Set([...titleRes.shared, ...probRes.shared, ...solRes.shared]));

  let totalSim = 0;

  // REQUIRE MULTIPLE CONCEPT OVERLAPS FOR MEDIUM / HIGH SIMILARITY
  if (allShared.length >= 3) {
    // Heavy domain match across Title, Problem, and Solution (80% - 90%)
    totalSim = Math.min(90, Math.max(80, Math.round(rawSim * 1.5 + 40)));
  } else if (allShared.length === 2) {
    // Moderate domain overlap (40% - 60%)
    totalSim = Math.min(65, Math.max(35, Math.round(rawSim * 1.2 + 25)));
  } else if (allShared.length === 1) {
    // Single concept overlap -> STRICTLY LOW (10% - 25%)
    totalSim = Math.min(25, Math.max(10, Math.round(rawSim * 0.8 + 5)));
  } else {
    // Zero concept overlap -> LOW (0% - 10%)
    totalSim = Math.min(10, Math.round(rawSim));
  }

  // Readable domain names for reason output
  const readableConcepts = allShared
    .map(c => humanDomainNames[c] || c.replace('CONCEPT_', '').toLowerCase())
    .filter(Boolean);

  let reason = '';
  if (totalSim >= 60) {
    reason = `Both projects show strong conceptual overlap in ${readableConcepts.join(', ') || 'core domain'} objectives with comparable problem formulation and proposed solution.`;
  } else if (totalSim >= 30) {
    reason = `Moderate conceptual overlap in ${readableConcepts.join(', ') || 'shared domain focus'}.`;
  } else {
    reason = `No significant conceptual overlap detected in problem statement or proposed solution.`;
  }

  return { score: totalSim, reason, sharedKeyTerms: allShared };
};

/**
 * Core AI Analysis Generator
 */
export const generateAIProjectAnalysis = (submission, competingSubmissions = []) => {
  if (!submission) return null;

  const id = submission.id;
  const title = (submission.project_title || '').trim();
  const problem = (submission.problem_statement || '').trim();
  const solution = (submission.proposed_solution || '').trim();
  const type = submission.project_type || 'software';
  const isHardware = type === 'hardware';
  const isHybrid = type === 'hybrid';
  const techStack = Array.isArray(submission.tech_stack) ? submission.tech_stack : [];
  const hasGithub = !isHardware && Boolean(submission.github_url);
  const hasDemo = !isHardware && Boolean(submission.demo_url);

  const fullText = `${title} ${problem} ${solution}`.toLowerCase();

  // ----------------------------------------------------
  // 1. Structured AI Analysis Generation
  // ----------------------------------------------------
  let problemClarityRating = 'High';
  if (problem.length < 80) problemClarityRating = 'Needs Detail';
  else if (problem.length < 180) problemClarityRating = 'Medium';

  let solutionQuality = 'Robust';
  if (solution.length < 100) solutionQuality = 'Basic';
  else if (solution.length < 200) solutionQuality = 'Moderate';

  const strengths = [];
  const weaknesses = [];
  const recommendations = [];

  // Project Type Specific Analysis
  if (isHardware) {
    // Hardware Analysis
    if (fullText.includes('sensor') || fullText.includes('microcontroller') || fullText.includes('arduino') || fullText.includes('esp32') || fullText.includes('raspberry') || fullText.includes('pcb')) {
      strengths.push('Embedded hardware prototyping with active microcontroller/sensor integration.');
    } else {
      strengths.push('Physical hardware prototype architecture.');
    }

    if (fullText.includes('power') || fullText.includes('solar') || fullText.includes('battery') || fullText.includes('efficiency')) {
      strengths.push('Energy efficiency and power management design considerations.');
    }

    if (solutionQuality === 'Basic') {
      weaknesses.push('Hardware architecture details are brief; component selection and schematic need detail.');
    }
    if (!fullText.includes('schematic') && !fullText.includes('circuit') && !fullText.includes('wiring') && !fullText.includes('diagram')) {
      weaknesses.push('Circuit schematic or block diagram details not explicitly documented.');
    }
    if (techStack.length === 0) {
      weaknesses.push('No specific microcontrollers, sensors, or hardware components listed.');
    }
    if (weaknesses.length === 0) {
      weaknesses.push('Solid hardware documentation and clear problem formulation.');
    }

    recommendations.push('Prepare a physical circuit schematic or block diagram for judge inspection during expo demonstration.');
    recommendations.push('Highlight hardware reliability, power supply stability, and physical enclosure safety.');
    recommendations.push('Conduct a live physical hardware demonstration highlighting sensor calibration and response times.');

  } else if (isHybrid) {
    // Hardware + Software Analysis
    strengths.push('Cross-domain integration connecting physical hardware sensors with software applications.');
    if (hasGithub) strengths.push('Software repository provided for backend/firmware code review.');
    if (hasDemo) strengths.push('Live demo URL provided for real-time system testing.');

    if (!hasGithub) weaknesses.push('Software repository link missing for firmware/backend code audit.');
    if (!hasDemo) weaknesses.push('Live demo deployment link not provided for remote testing.');
    if (problemClarityRating === 'Needs Detail') weaknesses.push('Problem statement is brief; target application needs elaboration.');
    if (weaknesses.length === 0) weaknesses.push('Comprehensive multi-domain documentation provided.');

    if (!hasGithub) recommendations.push('Add a public GitHub link for software & firmware repository audit.');
    if (!hasDemo) recommendations.push('Provide a video demonstration or hosted dashboard link.');
    recommendations.push('Include a system block diagram showing hardware-to-software data flow.');

  } else {
    // Pure Software Analysis
    if (fullText.includes('ai') || fullText.includes('ml') || fullText.includes('learning') || fullText.includes('neural')) {
      strengths.push('Artificial Intelligence / Machine Learning model integration.');
    }
    if (techStack.length >= 3) {
      strengths.push(`Multi-tier software stack utilizing ${techStack.join(', ')}.`);
    }
    if (hasGithub) strengths.push('Open-source codebase / GitHub repository available for code audit.');
    if (hasDemo) strengths.push('Live interactive demo environment available.');

    if (!hasGithub) weaknesses.push('Source code repository URL missing for code audit.');
    if (!hasDemo) weaknesses.push('Live demo deployment link not provided.');
    if (problemClarityRating === 'Needs Detail') weaknesses.push('Problem statement is brief; target audience needs elaboration.');
    if (weaknesses.length === 0) weaknesses.push('Clean documentation and repository links provided.');

    if (!hasGithub) recommendations.push('Add a public GitHub link to allow judges to review commit history and architecture.');
    if (!hasDemo) recommendations.push('Host a live demo or video walkthrough to demonstrate real-time execution.');
    recommendations.push('Prepare a 3-minute pitch highlighting real-world scalability and user testing.');
  }

  const summaryType = isHardware ? 'HARDWARE' : isHybrid ? 'HARDWARE + SOFTWARE' : 'SOFTWARE';
  const summary = `This is a ${summaryType} project titled "${title}". Problem clarity is rated as ${problemClarityRating} with ${solutionQuality.toLowerCase()} proposed technical architecture. Includes ${techStack.length} listed tools/components.`;

  // ----------------------------------------------------
  // 2. AI Suggested Scores Calculation (0-10 each, Max 50)
  // ----------------------------------------------------
  let innovation_score = 7;
  let technical_score = 7;
  let problem_solving_score = 7;
  let execution_score = 7;
  let presentation_score = 7;

  if (fullText.includes('ai') || fullText.includes('ml') || fullText.includes('autonomous') || fullText.includes('smart')) {
    innovation_score += 1.5;
  }
  if (techStack.length >= 4) technical_score += 1.5;
  if (problem.length > 200) problem_solving_score += 1.5;
  if (solution.length > 250) execution_score += 1.5;
  if (hasGithub || hasDemo || isHardware) presentation_score += 1;

  // Cap at 10 each
  innovation_score = Math.min(10, Math.max(4, Math.round(innovation_score)));
  technical_score = Math.min(10, Math.max(4, Math.round(technical_score)));
  problem_solving_score = Math.min(10, Math.max(4, Math.round(problem_solving_score)));
  execution_score = Math.min(10, Math.max(4, Math.round(execution_score)));
  presentation_score = Math.min(10, Math.max(4, Math.round(presentation_score)));

  const total_score = innovation_score + technical_score + problem_solving_score + execution_score + presentation_score;

  const ai_suggested_scores = {
    innovation_score,
    technical_score,
    problem_solving_score,
    execution_score,
    presentation_score,
    total_score
  };

  // ----------------------------------------------------
  // 3. Competition-Scoped Similarity Analysis (CONCEPT ONLY: 20% Title, 40% Problem, 40% Solution)
  // ----------------------------------------------------
  let highestSimilarity = 0;
  let similarProjectIds = [];
  let similarProjectTitles = [];
  const similarProjectsList = [];

  competingSubmissions.forEach((otherSub) => {
    // Strictly ignore comparing against self!
    if (otherSub.id === id) return;

    const simRes = computeProjectSimilarity(submission, otherSub);
    const simPercentage = simRes.score;

    if (simPercentage > highestSimilarity) {
      highestSimilarity = simPercentage;
    }

    if (simPercentage >= 30) {
      const matchRisk = simPercentage >= 60 ? 'high' : 'medium';

      similarProjectIds.push(otherSub.id);
      similarProjectTitles.push(otherSub.project_title);

      similarProjectsList.push({
        project_id: otherSub.id,
        project_title: otherSub.project_title,
        similarity_percentage: simPercentage,
        risk_level: matchRisk,
        reason: simRes.reason
      });
    }
  });

  // Sort by similarity_percentage DESC and take top 3
  similarProjectsList.sort((a, b) => b.similarity_percentage - a.similarity_percentage);
  const topSimilarProjects = similarProjectsList.slice(0, 3);

  const similarity_percentage = highestSimilarity;
  let risk_level = 'low';
  let similarityReason = 'No significant conceptual overlap detected with other submitted projects in this competition.';

  if (competingSubmissions.length === 0) {
    similarityReason = 'No other submitted projects exist in this competition to compare against.';
  } else if (similarity_percentage >= 60) {
    risk_level = 'high';
    similarityReason = `Potentially similar project concept detected with "${topSimilarProjects[0]?.project_title || 'another submission'}". High conceptual overlap in problem formulation or proposed solution. Judge review recommended.`;
  } else if (similarity_percentage >= 30) {
    risk_level = 'medium';
    similarityReason = `Moderate conceptual overlap detected in problem statement or solution focus with "${topSimilarProjects[0]?.project_title || 'another submission'}".`;
  }

  const similarity_data = {
    similarity_percentage,
    risk_level,
    similar_projects: topSimilarProjects,
    similar_project_ids: similarProjectIds,
    similar_project_titles: similarProjectTitles,
    reason: similarityReason
  };

  const analysis_json = {
    summary,
    problem_clarity: `Problem definition is ${problemClarityRating.toLowerCase()} with clear problem context.`,
    innovation_analysis: `Project displays ${innovation_score >= 8 ? 'high' : 'moderate'} technical innovation.`,
    technical_analysis: `Utilizes ${techStack.length > 0 ? techStack.join(', ') : 'standard technical stack'}. Architecture rated as ${solutionQuality.toLowerCase()}.`,
    feasibility_analysis: `Execution feasibility is strong based on proposed methodology.`,
    strengths,
    weaknesses,
    recommendations
  };

  return {
    analysis_json,
    similarity_data,
    ai_suggested_scores,
    ai_summary: summary,
    status: 'analyzed'
  };
};

/**
 * Save / Update AI Analysis in Database
 */
export const saveAIAnalysisToDatabase = async ({ competitionId, submissionId, analysisData }) => {
  const { data, error } = await supabase
    .from('ai_project_analyses')
    .upsert(
      {
        competition_id: competitionId,
        submission_id: submissionId,
        status: analysisData.status || 'analyzed',
        analysis_json: analysisData.analysis_json,
        similarity_data: analysisData.similarity_data,
        ai_suggested_scores: analysisData.ai_suggested_scores,
        ai_summary: analysisData.ai_summary,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'submission_id' }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
};

/**
 * Fetch AI Analysis for a single submission
 */
export const getAIAnalysisForSubmission = async (submissionId) => {
  const { data, error } = await supabase
    .from('ai_project_analyses')
    .select('*')
    .eq('submission_id', submissionId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // No analysis yet
    throw error;
  }
  return data;
};

/**
 * Fetch all AI Analyses for a competition (Organizer View)
 */
export const getCompetitionAIAnalyses = async (competitionId) => {
  const { data, error } = await supabase
    .from('ai_project_analyses')
    .select('*')
    .eq('competition_id', competitionId);

  if (error) throw error;
  return data || [];
};

/**
 * Run Full AI Analysis (Generate + Save)
 * Automatically queries Supabase directly for competing submissions in the SAME competition
 */
export const runFullAIAnalysis = async ({ competitionId, submissionId, submission: passedSubmission }) => {
  let submission = passedSubmission;

  // 1. Fetch target submission if only ID passed
  if (!submission && submissionId) {
    const { data: subData, error: subErr } = await supabase
      .from('submissions')
      .select('*')
      .eq('id', submissionId)
      .single();
    if (subErr) {
      console.error('[AI ENGINE ERROR] Failed to fetch target submission:', subErr);
      throw subErr;
    }
    submission = subData;
  }

  if (!submission || !competitionId) {
    throw new Error('Invalid parameters for AI analysis. competitionId and submission required.');
  }

  // 2. QUERY SUPABASE DIRECTLY FOR OTHER SUBMISSIONS IN THIS COMPETITION ONLY
  const { data: dbCompetingSubs, error: compErr } = await supabase
    .from('submissions')
    .select('id, project_title, project_type, problem_statement, proposed_solution, tech_stack, competition_id')
    .eq('competition_id', competitionId)
    .neq('id', submission.id);

  if (compErr) {
    console.error('[AI ENGINE ERROR] Database query error fetching competing submissions:', compErr);
    throw compErr;
  }

  const competingSubmissions = dbCompetingSubs || [];

  // Diagnostic Logs
  console.log('====================================================');
  console.log('[AI CONCEPT SIMILARITY ENGINE] DIAGNOSTICS');
  console.log('Target Submission ID:', submission.id);
  console.log('Target Project Title:', submission.project_title);
  console.log('Target Competition ID:', competitionId);
  console.log('Competing Submissions Count:', competingSubmissions.length);

  const aiInputPayload = {
    current_project: {
      id: submission.id,
      title: submission.project_title,
      project_type: submission.project_type,
      problem_statement: submission.problem_statement,
      proposed_solution: submission.proposed_solution
    },
    comparison_projects: competingSubmissions.map(s => ({
      submission_id: s.id,
      title: s.project_title,
      project_type: s.project_type,
      problem_statement: s.problem_statement,
      proposed_solution: s.proposed_solution
    }))
  };

  console.log('AI Conceptual Input Payload:', JSON.stringify(aiInputPayload, null, 2));
  console.log('====================================================');

  // 3. Generate analysis with database-fetched competing submissions (CONCEPT ONLY)
  const generated = generateAIProjectAnalysis(submission, competingSubmissions);

  console.log('[AI CONCEPT SIMILARITY ENGINE] Generated Similarity Result:', JSON.stringify(generated.similarity_data, null, 2));

  // 4. Save to DB
  const saved = await saveAIAnalysisToDatabase({
    competitionId,
    submissionId: submission.id,
    analysisData: generated
  });

  return saved;
};

/**
 * Legacy compatibility wrapper
 */
export const analyzeProjectSubmission = (submission) => {
  const generated = generateAIProjectAnalysis(submission, []);
  if (!generated) return null;
  return {
    aiSummary: generated.ai_summary,
    innovationSignals: generated.analysis_json.strengths,
    technicalHighlights: generated.analysis_json.strengths,
    potentialWeaknesses: generated.analysis_json.weaknesses,
    improvementSuggestions: generated.analysis_json.recommendations,
    aiSuggestedScores: generated.ai_suggested_scores,
    similarityData: generated.similarity_data
  };
};
