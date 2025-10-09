/**
 * Gemini AI Quality Assessment Utility
 * Uses Google Generative AI (Gemini) to analyze material images and assess quality
 * Updated with two-step validation: construction material check + detailed assessment
 */

interface QualityAssessmentResult {
  quality: 'good' | 'moderate' | 'poor';
  reason: string;
  confidence: number;
  is_construction_material?: boolean;
  identified_material?: string;
  material_type?: 'Surplus' | 'Waste';
  message?: string;
}

/**
 * Analyzes a material image using Gemini API to assess quality
 * STEP 1: Validates if image is construction material
 * STEP 2: If yes, performs detailed quality assessment
 * 
 * @param imageData - Base64 encoded image data or File object
 * @param materialType - Type of material being assessed (optional, for context)
 * @param apiKey - Google AI Studio API key
 * @returns Quality assessment result with construction material validation
 */
export async function assessImageQuality(
  imageData: string | ArrayBuffer,
  materialType: string,
  apiKey: string
): Promise<QualityAssessmentResult> {
  try {
    // Convert image to base64 if it's an ArrayBuffer
    let base64Image: string;
    if (typeof imageData === 'string') {
      // Remove data URL prefix if present
      base64Image = imageData.replace(/^data:image\/[a-z]+;base64,/, '');
    } else {
      // Convert ArrayBuffer to base64
      const bytes = new Uint8Array(imageData);
      base64Image = btoa(String.fromCharCode(...bytes));
    }

    // NEW PROMPT: Two-step validation with focus on image analysis
    // NEW PROMPT: Strict visual-first material validation and quality classification
const prompt = `
You are an expert construction material inspector working for the CarbonLoop platform. 
Your job is to analyze a construction material image accurately using *visual inspection only*.

STAGE 1: MATERIAL VALIDATION
- Look at the uploaded image carefully.
- If the image does NOT clearly show a construction material (e.g., brick, cement, steel, gravel, sand, concrete, tiles, timber, etc.), 
  respond ONLY with:
  {
    "message": "Please upload a construction material image.",
    "is_construction_material": false
  }

If the image is blurry or unclear, respond with:
{
  "message": "Image quality too low. Please upload a clearer image.",
  "is_construction_material": false
}

STAGE 2: MATERIAL IDENTIFICATION & CLASSIFICATION
If the image *is* a construction material:
- Identify the specific material (e.g., “red clay bricks”, “reinforcement steel rods”, “cement bag”).
- Determine if it appears **Surplus** or **Waste**:
  - “Surplus” = clean, reusable, undamaged, or slightly weathered.
  - “Waste” = broken, rusted, cracked, heavily dirty, or deformed.

STAGE 3: QUALITY ASSESSMENT (VISUAL PRIORITY)
Classify quality using the 6 visual parameters below. 
IGNORE manufacturing date or age completely unless explicitly visible in the image.

1️⃣ Physical Condition (40%) — visible cracks, corrosion, breaks, deformation
2️⃣ Compliance with Standards (20%) — shape, size, uniformity, build consistency
3️⃣ Strength & Durability (15%) — signs of brittleness or instability
4️⃣ Cleanliness & Contamination (10%) — dirt, oil, debris, mold
5️⃣ Past Usage & Leftover Quality (10%) — unused, slightly used, or damaged
6️⃣ Shelf Life & Age (5%) — visible aging only (fading, wear marks); otherwise ignore

DO NOT mention or use metadata like “manufacture date,” “shelf life,” or “age tags.” 
You may only use what is visible in the photo.

STAGE 4: CLASSIFICATION RULES
- If image shows heavy damage, rust, breakage, or contamination → classify as “Poor” immediately.
- If clean and intact with uniform shape → “Good”.
- If minor wear or rust but structurally usable → “Moderate”.

Respond ONLY in strict JSON as shown below:

{
  "is_construction_material": true,
  "identified_material": "string",
  "material_type": "Surplus" or "Waste",
  "final_quality": "Good" or "Moderate" or "Poor",
  "reasoning": "short visual-based explanation",
  "confidence": 0-100
}

Examples:

• Cleanly stacked bricks, no damage →
{
  "is_construction_material": true,
  "identified_material": "red clay bricks",
  "material_type": "Surplus",
  "final_quality": "Good",
  "reasoning": "Bricks are clean, intact, and properly stacked with no cracks.",
  "confidence": 95
}

• Rusted bent steel rods →
{
  "is_construction_material": true,
  "identified_material": "steel rebar rods",
  "material_type": "Waste",
  "final_quality": "Poor",
  "reasoning": "Visible corrosion and bending indicate unusable scrap.",
  "confidence": 93
}

• Image of furniture →
{
  "message": "Please upload a construction material image.",
  "is_construction_material": false
}
`;


    // Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                },
                {
                  inline_data: {
                    mime_type: 'image/jpeg',
                    data: base64Image
                  }
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.3,
            topK: 32,
            topP: 1,
            maxOutputTokens: 512,
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    // Extract the response text
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!responseText) {
      throw new Error('No response from Gemini API');
    }

    // Parse JSON response
    // Remove markdown code blocks if present
    const cleanedResponse = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const assessment = JSON.parse(cleanedResponse);

    // Check if material validation failed
    if (assessment.is_construction_material === false) {
      return {
        quality: 'poor',
        reason: assessment.message || 'Not a construction material',
        confidence: 0,
        is_construction_material: false,
        message: assessment.message
      };
    }

    // Validate detailed assessment response structure
    if (!assessment.final_quality || !assessment.reasoning) {
  console.warn('Gemini response incomplete, applying fallback classification.');
  return {
    quality: 'moderate',
    reason: assessment.message || 'Incomplete AI response, fallback to moderate',
    confidence: 0.5,
    is_construction_material: assessment.is_construction_material ?? true,
    identified_material: assessment.identified_material ?? 'unknown',
    material_type: assessment.material_type ?? 'Surplus'
  };
}

    // Map final_quality to lowercase for consistency with existing code
    const qualityMap: { [key: string]: 'good' | 'moderate' | 'poor' } = {
      'Good': 'good',
      'Moderate': 'moderate',
      'Poor': 'poor'
    };

    return {
      quality: qualityMap[assessment.final_quality] || 'moderate',
      reason: assessment.reasoning,
      confidence: Math.min(1, Math.max(0, (assessment.confidence ?? 80) / 100)),
      is_construction_material: true,
      identified_material: assessment.identified_material,
      material_type: assessment.material_type
    };

  } catch (error) {
    console.error('Gemini quality assessment error:', error);
    
    // Return a fallback assessment
    return {
      quality: 'moderate',
      reason: 'Unable to assess image quality automatically',
      confidence: 0
    };
  }
}

/**
 * Combines AI-based image assessment with age-based assessment
 * NEW LOGIC: 90% weight on image analysis, 10% weight on age (only as tiebreaker)
 * 
 * @param imageAssessment - AI assessment from image (primary factor)
 * @param ageAssessment - Rule-based assessment from age (minor tiebreaker)
 * @returns Final combined assessment
 */
export function combineAssessments(
  imageAssessment: QualityAssessmentResult,
  ageAssessment: { quality: string; reason: string; ageInDays: number }
): { quality: string; reason: string; ageInDays: number } {
  // Quality hierarchy: poor > moderate > good
  const qualityRanking = { 'poor': 3, 'moderate': 2, 'good': 1 };
  
  const imageRank = qualityRanking[imageAssessment.quality] || 2;
  const ageRank = qualityRanking[ageAssessment.quality.toLowerCase() as keyof typeof qualityRanking] || 2;
  
  // NEW LOGIC: Image assessment dominates (90% weight)
  // Age only affects final quality if image confidence is high AND they differ by 1 level
  let finalQuality = imageAssessment.quality;
  let finalReason = imageAssessment.reason;
  
  // Only consider age as a tiebreaker in very specific cases:
  // 1. Image confidence is high (>0.7)
  // 2. Qualities differ by exactly 1 level (e.g., good vs moderate, or moderate vs poor)
  // 3. Age suggests worse quality
  if (
    imageAssessment.confidence > 0.7 &&
    ageRank > imageRank &&
    ageRank - imageRank === 1
  ) {
    // Age slightly degrades the quality (10% influence)
    // But only if image was borderline
    finalQuality = Object.keys(qualityRanking).find(
      key => qualityRanking[key as keyof typeof qualityRanking] === ageRank
    ) as 'good' | 'moderate' | 'poor' || 'moderate';
    
    finalReason = `${imageAssessment.reason} | Age consideration: ${ageAssessment.reason}`;
  }
  
  // Special case: If image shows heavy damage (Poor), ignore age completely
  if (imageRank === 3) {
    finalQuality = 'poor';
    finalReason = imageAssessment.reason;
  }
  
  return {
    quality: finalQuality,
    reason: finalReason,
    ageInDays: ageAssessment.ageInDays
  };
}
