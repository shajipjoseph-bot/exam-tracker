/**
 * Eligibility Checker - Determines if a student is eligible for a college
 * based on exam rank and college cutoffs
 */

/**
 * Check eligibility for a single college
 *
 * @param {number} studentRank - Student's exam rank
 * @param {object} collegeCutoffs - College's cutoff data
 * @param {string} category - Admission category (general, dasa, ciwg, etc.)
 * @param {string} examType - Type of exam (jee_main, bitsat, etc.)
 * @param {number} year - Cutoff year (default: 2024)
 *
 * @returns {object} { eligible: boolean, margin: number, message: string }
 */

export function checkEligibility(
  studentRank,
  collegeCutoffs,
  category = 'general',
  examType = 'jee_main',
  year = 2024
) {
  if (!studentRank || studentRank <= 0) {
    return {
      eligible: false,
      margin: null,
      message: 'Invalid rank provided',
      status: 'invalid'
    };
  }

  // Get the cutoff for the specific exam type and category
  const examCutoffs = collegeCutoffs?.[examType];
  if (!examCutoffs) {
    return {
      eligible: null,
      margin: null,
      message: 'No cutoff data available for this exam',
      status: 'unknown'
    };
  }

  const yearCutoff = examCutoffs[year];
  if (!yearCutoff) {
    return {
      eligible: null,
      margin: null,
      message: `No cutoff data available for ${year}`,
      status: 'unknown'
    };
  }

  const categoryKey = mapCategoryToCutoffKey(category);
  const cutoffRank = yearCutoff[categoryKey];

  if (cutoffRank === null || cutoffRank === undefined) {
    return {
      eligible: null,
      margin: null,
      message: `No cutoff data for ${category} category`,
      status: 'unknown'
    };
  }

  const isEligible = studentRank <= cutoffRank;
  const margin = cutoffRank - studentRank;

  return {
    eligible: isEligible,
    margin: margin,
    message: isEligible
      ? `You are eligible! Margin: ${margin} ranks`
      : `Cutoff: ${cutoffRank}, Your rank: ${studentRank}, Gap: ${Math.abs(margin)} ranks`,
    status: isEligible ? 'eligible' : 'not_eligible',
    cutoffRank,
    studentRank
  };
}

/**
 * Check eligibility across multiple colleges
 *
 * @param {number} studentRank - Student's exam rank
 * @param {array} colleges - Array of college objects with cutoffs
 * @param {string} category - Admission category
 * @param {string} examType - Type of exam
 * @returns {array} Sorted by eligibility and margin
 */

export function checkEligibilityMultiple(
  studentRank,
  colleges,
  category = 'general',
  examType = 'jee_main'
) {
  const results = colleges.map(college => ({
    collegeId: college.id,
    collegeName: college.name,
    state: college.state,
    type: college.type,
    nirf: college.nirf,
    ...checkEligibility(studentRank, college.cutoffs, category, examType)
  }));

  // Sort by:
  // 1. Eligible first
  // 2. Highest margin (best chance)
  // 3. By NIRF ranking
  return results.sort((a, b) => {
    if (a.status === 'eligible' && b.status !== 'eligible') return -1;
    if (a.status !== 'eligible' && b.status === 'eligible') return 1;

    if (a.status === 'eligible' && b.status === 'eligible') {
      if (a.margin !== b.margin) return b.margin - a.margin;
    }

    if (a.nirf && b.nirf) return a.nirf - b.nirf;
    return 0;
  });
}

/**
 * Get eligibility summary statistics
 *
 * @param {array} results - Results from checkEligibilityMultiple
 * @returns {object} Summary stats
 */

export function getEligibilitySummary(results) {
  const eligible = results.filter(r => r.status === 'eligible');
  const waitlist = results.filter(r => r.status === 'waitlist');
  const notEligible = results.filter(r => r.status === 'not_eligible');
  const unknown = results.filter(r => r.status === 'unknown');

  return {
    total: results.length,
    eligible: eligible.length,
    waitlist: waitlist.length,
    notEligible: notEligible.length,
    unknown: unknown.length,
    successRate: ((eligible.length / results.length) * 100).toFixed(1),
    topChoice: eligible.length > 0 ? eligible[0] : null,
    bestAlternative: eligible.length > 1 ? eligible[1] : null
  };
}

/**
 * Map user-friendly category names to Firestore field names
 */

function mapCategoryToCutoffKey(category) {
  const mapping = {
    'general': 'general',
    'General': 'general',
    'kerala': 'keralaDomicile',
    'Kerala': 'keralaDomicile',
    'dasa': 'dasa',
    'DASA': 'dasa',
    'ciwg': 'ciwg',
    'CIWG': 'ciwg',
    'nri-quota': 'nriQuota',
    'nri_quota': 'nriQuota',
    'NRI Quota': 'nriQuota',
    'nri-direct': 'nriDirect',
    'nri_direct': 'nriDirect',
    'NRI Direct': 'nriDirect',
  };

  return mapping[category] || 'general';
}

/**
 * Predict cutoff trend
 *
 * @param {object} cutoffData - College's cutoff data
 * @param {string} examType - Type of exam
 * @returns {object} Prediction
 */

export function predictCutoffTrend(cutoffData, examType = 'jee_main') {
  const examCutoffs = cutoffData?.[examType];
  if (!examCutoffs) return null;

  const years = Object.keys(examCutoffs).map(Number).sort();
  if (years.length < 2) return null;

  const cutoffs = years.map(year => ({
    year,
    cutoff: examCutoffs[year]?.general || null
  })).filter(c => c.cutoff !== null);

  if (cutoffs.length < 2) return null;

  const latest = cutoffs[cutoffs.length - 1];
  const previous = cutoffs[cutoffs.length - 2];

  const trend = latest.cutoff - previous.cutoff;
  const percentChange = ((trend / previous.cutoff) * 100).toFixed(1);

  return {
    trend: trend > 0 ? 'increasing' : trend < 0 ? 'decreasing' : 'stable',
    change: trend,
    percentChange,
    message:
      trend > 0
        ? `Cutoff is getting stricter (increased by ${Math.abs(trend)} ranks)`
        : trend < 0
        ? `Cutoff is getting easier (decreased by ${Math.abs(trend)} ranks)`
        : 'Cutoff is stable'
  };
}

/**
 * Get colleges within margin (safe, moderate, risky)
 */

export function categorizeProbability(results) {
  const safe = results.filter(r =>
    r.status === 'eligible' && r.margin > 5000
  ); // Very high chance

  const moderate = results.filter(r =>
    r.status === 'eligible' && r.margin >= 0 && r.margin <= 5000
  ); // Good chance

  const risky = results.filter(r =>
    r.status === 'not_eligible' && r.margin > -2000
  ); // Outside but close

  return {
    safe: safe.sort((a, b) => b.nirf - a.nirf), // Sort by NIRF rank
    moderate: moderate.sort((a, b) => b.nirf - a.nirf),
    risky: risky.sort((a, b) => b.margin - a.margin),
    count: { safe: safe.length, moderate: moderate.length, risky: risky.length }
  };
}
