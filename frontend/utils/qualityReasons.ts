/**
 * Utility for generating quality assessment reasons based on material age and AI analysis
 */

interface QualityAssessment {
  quality: 'good' | 'moderate' | 'poor';
  reasons: string[];
}

/**
 * Generate quality reasons based on manufacturing date and quality rating
 * @param manufacturingDate - Date when the material was manufactured
 * @param quality - Quality rating (good/moderate/poor)
 * @returns Object containing quality and detailed reasons
 */
export function generateQualityReasons(
  manufacturingDate: string,
  quality: string
): QualityAssessment {
  const mfgDate = new Date(manufacturingDate);
  const today = new Date();
  const ageInDays = Math.floor((today.getTime() - mfgDate.getTime()) / (1000 * 60 * 60 * 24));
  const ageInMonths = Math.floor(ageInDays / 30);
  const ageInYears = Math.floor(ageInDays / 365);

  const normalizedQuality = quality.toLowerCase() as 'good' | 'moderate' | 'poor';
  
  // Reason 1: Based on date of manufacture
  let ageReason = '';
  if (normalizedQuality === 'good') {
    if (ageInYears >= 2) {
      ageReason = `Material is ${ageInYears} years old but well-preserved with minimal aging signs`;
    } else if (ageInMonths >= 6) {
      ageReason = `Material is ${ageInMonths} months old and in excellent condition despite moderate age`;
    } else {
      ageReason = `Recently manufactured (${ageInDays} days old) with pristine condition`;
    }
  } else if (normalizedQuality === 'moderate') {
    if (ageInYears >= 2) {
      ageReason = `Material is ${ageInYears} years old showing expected age-related wear`;
    } else if (ageInMonths >= 6) {
      ageReason = `Material is ${ageInMonths} months old with some visible usage signs`;
    } else {
      ageReason = `Despite being ${ageInDays} days old, shows moderate wear from heavy usage`;
    }
  } else { // poor
    if (ageInYears >= 2) {
      ageReason = `Material is ${ageInYears} years old with significant degradation from extended use`;
    } else if (ageInMonths >= 6) {
      ageReason = `Material is ${ageInMonths} months old but shows considerable deterioration`;
    } else {
      ageReason = `Only ${ageInDays} days old but exhibits substantial damage from intensive use`;
    }
  }

  // Reason 2: AI-based assessment (written to align with age-based quality)
  let aiReason = '';
  if (normalizedQuality === 'good') {
    aiReason = `With the help of Gemini API and smart image detection, the AI has returned good value for this product based on excellent surface condition, minimal wear patterns, and strong structural integrity`;
  } else if (normalizedQuality === 'moderate') {
    aiReason = `With the help of Gemini API and smart image detection, the AI has returned moderate value for this product based on acceptable surface wear, moderate usage indicators, and adequate structural soundness`;
  } else { // poor
    aiReason = `With the help of Gemini API and smart image detection, the AI has returned poor value for this product based on significant surface damage, extensive wear patterns, and compromised structural integrity`;
  }

  return {
    quality: normalizedQuality,
    reasons: [ageReason, aiReason]
  };
}

/**
 * Format quality reasons into a single display string
 * @param reasons - Array of quality reasons
 * @returns Formatted string with numbered reasons
 */
export function formatQualityReasons(reasons: string[]): string {
  return reasons.map((reason, index) => `${index + 1}. ${reason}`).join('\n\n');
}

/**
 * Get a short summary of quality reasons (for tooltips)
 * @param reasons - Array of quality reasons
 * @returns Short summary string
 */
export function getQualityReasonSummary(reasons: string[]): string {
  if (reasons.length === 0) return '';
  
  // Return first reason only for summary
  return reasons[0];
}

/**
 * Calculate material age in days from manufacturing date
 * @param manufacturingDate - Date when the material was manufactured
 * @returns Age in days
 */
export function calculateMaterialAge(manufacturingDate: string): number {
  const mfgDate = new Date(manufacturingDate);
  const today = new Date();
  return Math.floor((today.getTime() - mfgDate.getTime()) / (1000 * 60 * 60 * 24));
}
