import { Hono } from "npm:hono@4";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Material Quality Assessment Rules (age in days)
const MATERIAL_QUALITY_RULES = {
  'cement': {
    name: 'Cement & Concrete',
    good: { max: 15, reason: 'Fresh cement retains optimal binding properties' },
    moderate: { max: 30, reason: 'Cement quality degrades moderately; check for moisture exposure' },
    poor: { reason: 'Cement loses significant strength after 30 days; high risk of poor bonding' }
  },
  'concrete': {
    name: 'Concrete',
    good: { max: 15, reason: 'Fresh concrete with optimal strength characteristics' },
    moderate: { max: 30, reason: 'Moderate aging; inspect for cracks and structural integrity' },
    poor: { reason: 'Extended aging may have caused structural weakening' }
  },
  'wood': {
    name: 'Wood/Timber',
    good: { max: 90, reason: 'Well-preserved wood suitable for structural use' },
    moderate: { max: 180, reason: 'Aging wood; check for termite damage, warping, or moisture' },
    poor: { reason: 'Old wood may have rot, pest damage, or structural weakness' }
  },
  'timber': {
    name: 'Wood/Timber',
    good: { max: 90, reason: 'Well-preserved timber suitable for structural use' },
    moderate: { max: 180, reason: 'Aging timber; check for termite damage, warping, or moisture' },
    poor: { reason: 'Old timber may have rot, pest damage, or structural weakness' }
  },
  'brick': {
    name: 'Bricks',
    good: { max: 365, reason: 'Bricks are durable; minimal degradation over time' },
    moderate: { max: 730, reason: 'Stable material; inspect for chips, cracks, or efflorescence' },
    poor: { reason: 'Very old bricks; check for structural integrity and weathering' }
  },
  'bricks': {
    name: 'Bricks',
    good: { max: 365, reason: 'Bricks are durable; minimal degradation over time' },
    moderate: { max: 730, reason: 'Stable material; inspect for chips, cracks, or efflorescence' },
    poor: { reason: 'Very old bricks; check for structural integrity and weathering' }
  },
  'glass': {
    name: 'Glass',
    good: { max: 180, reason: 'Glass maintains quality well; check for scratches and chips' },
    moderate: { max: 365, reason: 'Older glass; inspect edges for damage and clarity' },
    poor: { reason: 'Extended storage may have caused edge damage or surface degradation' }
  },
  'ceramic': {
    name: 'Ceramic/Tiles',
    good: { max: 365, reason: 'Ceramics are stable; quality remains consistent' },
    moderate: { max: 730, reason: 'Check for glaze cracks, chips, or color fading' },
    poor: { reason: 'Old tiles may have moisture damage or adhesion issues' }
  },
  'tiles': {
    name: 'Ceramic/Tiles',
    good: { max: 365, reason: 'Tiles are stable; quality remains consistent' },
    moderate: { max: 730, reason: 'Check for glaze cracks, chips, or color fading' },
    poor: { reason: 'Old tiles may have moisture damage or adhesion issues' }
  },
  'plastic': {
    name: 'Plastic/PVC',
    good: { max: 60, reason: 'Recent plastic with minimal UV degradation' },
    moderate: { max: 180, reason: 'Plastic may show UV damage, brittleness, or discoloration' },
    poor: { reason: 'Extended exposure causes brittleness and loss of structural integrity' }
  },
  'pvc': {
    name: 'Plastic/PVC',
    good: { max: 60, reason: 'Recent PVC with minimal UV degradation' },
    moderate: { max: 180, reason: 'PVC may show UV damage, brittleness, or discoloration' },
    poor: { reason: 'Extended exposure causes brittleness and loss of flexibility' }
  },
  'steel': {
    name: 'Steel/Metal',
    good: { max: 180, reason: 'Well-maintained steel with minimal oxidation' },
    moderate: { max: 365, reason: 'Check for rust, corrosion, or surface degradation' },
    poor: { reason: 'Old steel may have significant rust compromising structural strength' }
  },
  'metal': {
    name: 'Steel/Metal',
    good: { max: 180, reason: 'Well-maintained metal with minimal oxidation' },
    moderate: { max: 365, reason: 'Check for rust, corrosion, or surface degradation' },
    poor: { reason: 'Old metal may have significant rust compromising structural strength' }
  },
  'iron': {
    name: 'Iron/Rebar',
    good: { max: 120, reason: 'Fresh iron with minimal rust formation' },
    moderate: { max: 240, reason: 'Some oxidation expected; check for heavy rust or flaking' },
    poor: { reason: 'Extensive rust may have reduced load-bearing capacity' }
  },
  'sand': {
    name: 'Sand/Aggregates',
    good: { max: 365, reason: 'Sand quality stable; check for moisture and contamination' },
    moderate: { max: 730, reason: 'Inspect for clay content, silt, or organic matter' },
    poor: { reason: 'Long storage may have caused contamination or moisture issues' }
  },
  'gravel': {
    name: 'Gravel/Aggregates',
    good: { max: 365, reason: 'Gravel maintains quality well over time' },
    moderate: { max: 730, reason: 'Check for silt buildup or contamination' },
    poor: { reason: 'Old aggregates may have excessive dust or impurities' }
  },
  'aggregates': {
    name: 'Aggregates',
    good: { max: 365, reason: 'Aggregates maintain quality well over time' },
    moderate: { max: 730, reason: 'Check for silt buildup or contamination' },
    poor: { reason: 'Old aggregates may have excessive dust or impurities' }
  },
  'paint': {
    name: 'Paint/Coatings',
    good: { max: 30, reason: 'Fresh paint with optimal consistency and coverage' },
    moderate: { max: 90, reason: 'Paint may have thickened; check for separation or skinning' },
    poor: { reason: 'Old paint likely has poor consistency, color shift, or has dried out' }
  },
  'insulation': {
    name: 'Insulation Materials',
    good: { max: 180, reason: 'Recent insulation with full thermal efficiency' },
    moderate: { max: 365, reason: 'Check for moisture damage, compression, or pest damage' },
    poor: { reason: 'Old insulation may have lost R-value or sustained damage' }
  },
  'aluminum': {
    name: 'Aluminum',
    good: { max: 365, reason: 'Aluminum resists corrosion well; minimal degradation' },
    moderate: { max: 730, reason: 'Check for oxidation (white powder) or surface pitting' },
    poor: { reason: 'Extended exposure may have caused corrosion or weakening' }
  },
  'roofing': {
    name: 'Roofing Materials',
    good: { max: 180, reason: 'Recent roofing materials in good condition' },
    moderate: { max: 365, reason: 'Inspect for weathering, cracks, or UV damage' },
    poor: { reason: 'Old roofing materials may have lost waterproofing properties' }
  }
};

// Helper function to assess material quality based on rules
function assessMaterialQuality(wasteType: string, purchaseDate: string): { quality: string; reason: string; ageInDays: number } {
  // Calculate age in days
  const purchase = new Date(purchaseDate);
  const now = new Date();
  const ageInDays = Math.floor((now.getTime() - purchase.getTime()) / (1000 * 60 * 60 * 24));
  
  // Normalize waste type to lowercase and find matching rule
  const normalizedType = wasteType.toLowerCase().trim();
  
  // Try to find exact match or partial match
  let rule = MATERIAL_QUALITY_RULES[normalizedType];
  
  if (!rule) {
    // Try partial matching
    for (const [key, value] of Object.entries(MATERIAL_QUALITY_RULES)) {
      if (normalizedType.includes(key) || key.includes(normalizedType)) {
        rule = value;
        break;
      }
    }
  }
  
  // If no rule found, use default assessment
  if (!rule) {
    if (ageInDays <= 30) {
      return {
        quality: 'good',
        reason: `Material is ${ageInDays} days old. Recent materials generally maintain good quality.`,
        ageInDays
      };
    } else if (ageInDays <= 90) {
      return {
        quality: 'moderate',
        reason: `Material is ${ageInDays} days old. Inspect for any degradation or damage.`,
        ageInDays
      };
    } else {
      return {
        quality: 'poor',
        reason: `Material is ${ageInDays} days old. Older materials require thorough inspection for safety and usability.`,
        ageInDays
      };
    }
  }
  
  // Apply rule-based assessment
  if (ageInDays <= rule.good.max) {
    return {
      quality: 'good',
      reason: `${rule.name}: ${ageInDays} days old. ${rule.good.reason}`,
      ageInDays
    };
  } else if (rule.moderate && ageInDays <= rule.moderate.max) {
    return {
      quality: 'moderate',
      reason: `${rule.name}: ${ageInDays} days old. ${rule.moderate.reason}`,
      ageInDays
    };
  } else {
    return {
      quality: 'poor',
      reason: `${rule.name}: ${ageInDays} days old. ${rule.poor.reason}`,
      ageInDays
    };
  }
}

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Create storage bucket on startup
const initializeStorage = async () => {
  try {
    const bucketName = 'make-b9b02172-waste-images';
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      const { error } = await supabase.storage.createBucket(bucketName, {
        public: false,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
        fileSizeLimit: 10485760, // 10MB
      });
      
      if (error) {
        console.log(`Failed to create storage bucket: ${error.message}`);
      } else {
        console.log('Storage bucket created successfully');
      }
    }
  } catch (error) {
    console.log(`Storage initialization error: ${error}`);
  }
};

// Initialize storage on startup
initializeStorage();

// Setup CORS and logging
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));
app.use('*', logger(console.log));

// Helper function to authenticate user
const authenticateUser = async (request: Request) => {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    
    const accessToken = authHeader.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return null;
    }
    return user;
  } catch (error) {
    console.log(`Authentication error: ${error}`);
    return null;
  }
};

// Health check endpoint
app.get("/make-server-b9b02172/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

// User signup
app.post("/make-server-b9b02172/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.log(`Signup error: ${error}`);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

// Helper function to assess image quality using Gemini API
async function assessImageQualityWithGemini(
  imageBuffer: ArrayBuffer,
  materialType: string,
  manufacturingDate?: string
): Promise<{ quality: string; reason: string; confidence: number }> {
  try {
    const apiKey = Deno.env.get('GOOGLE_AI_API_KEY');
    
    if (!apiKey) {
      console.log('GOOGLE_AI_API_KEY not found, skipping AI assessment');
      return { quality: 'moderate', reason: 'AI assessment unavailable', confidence: 0 };
    }

    // Convert image to base64
    const base64Image = btoa(
      new Uint8Array(imageBuffer).reduce(
        (data, byte) => data + String.fromCharCode(byte),
        ''
      )
    );

    // Calculate material age if manufacturing date provided
    let ageContext = '';
    if (manufacturingDate) {
      const mfgDate = new Date(manufacturingDate);
      const now = new Date();
      const ageInDays = Math.floor((now.getTime() - mfgDate.getTime()) / (1000 * 60 * 60 * 24));
      const ageInYears = (ageInDays / 365).toFixed(1);
      ageContext = `\n\nMaterial Age Context:\n- Manufacturing Date: ${manufacturingDate}\n- Material Age: ${ageInDays} days (${ageInYears} years)\n- Consider typical material lifespan and age-related degradation in your assessment`;
    }

    const prompt = `You are an expert construction material quality assessor with deep knowledge of material science and structural engineering. Analyze this image of ${materialType} and assess its condition.${ageContext}

CRITICAL EVALUATION CRITERIA:
1. **Visual Inspection**:
   - Surface condition (cracks, chips, rust, corrosion, discoloration)
   - Wear patterns and degradation signs
   - Structural integrity indicators
   
2. **Material-Specific Assessment**:
   - For metals: Check for rust, corrosion, oxidation, dents, warping
   - For wood: Check for rot, termite damage, warping, splitting, moisture damage
   - For concrete/cement: Check for cracks, spalling, efflorescence, structural damage
   - For plastics: Check for UV degradation, brittleness, discoloration, cracks
   - For ceramics/tiles: Check for chips, cracks, glaze damage
   
3. **Age-Related Deterioration**:
   - Consider material lifespan and expected degradation
   - Factor in environmental exposure and storage conditions
   
4. **Safety & Usability**:
   - Assess if material is safe for construction use
   - Determine if it meets structural/quality standards

Respond ONLY with a JSON object in this exact format:
{
  "quality": "good" | "moderate" | "poor",
  "reason": "Detailed technical explanation (max 150 characters)",
  "confidence": 0.0-1.0
}

**Quality Classification Guidelines:**

- **"good"** (Score 8-10/10): 
  * Material appears in excellent condition with minimal to no visible defects
  * No structural damage, cracks, or significant wear
  * Surface integrity maintained, clean appearance
  * Ready for immediate construction use without repairs
  * Age-appropriate condition with proper storage signs
  
- **"moderate"** (Score 5-7/10):
  * Material shows some age-related wear but remains structurally sound
  * Minor surface issues (light scratches, slight discoloration, minor oxidation)
  * May require minimal cleaning or minor surface treatment
  * Still suitable for most construction applications with proper handling
  * Some degradation visible but within acceptable limits
  
- **"poor"** (Score 0-4/10):
  * Significant visible damage, defects, or deterioration
  * Structural concerns (major cracks, heavy rust, severe warping, rot)
  * Safety risks or compromised load-bearing capacity
  * Heavy wear, extensive corrosion, or material breakdown
  * Unsuitable for primary structural use without major repairs
  * Age-related degradation beyond acceptable standards

**IMPORTANT**: Be thorough and strict in your assessment. When in doubt between two categories, choose the lower quality rating to prioritize safety. Consider both visual condition AND material age in your final assessment.`;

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
            temperature: 0.4,
            topK: 32,
            topP: 1,
            maxOutputTokens: 256,
          }
        })
      }
    );

    if (!response.ok) {
      console.log(`Gemini API error: ${response.status}`);
      return { quality: 'moderate', reason: 'AI assessment failed', confidence: 0 };
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!responseText) {
      return { quality: 'moderate', reason: 'No AI response', confidence: 0 };
    }

    // Parse JSON response
    const cleanedResponse = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const assessment = JSON.parse(cleanedResponse);

    const validQualities = ['good', 'moderate', 'poor'];
    if (!validQualities.includes(assessment.quality)) {
      assessment.quality = 'moderate';
    }

    return {
      quality: assessment.quality,
      reason: assessment.reason || 'AI assessment completed',
      confidence: assessment.confidence || 0.5
    };

  } catch (error) {
    console.log(`Gemini assessment error: ${error}`);
    return { quality: 'moderate', reason: 'AI assessment error', confidence: 0 };
  }
}

// Helper function to combine AI and age-based assessments
function combineAssessments(
  imageAssessment: { quality: string; reason: string; confidence: number },
  ageAssessment: { quality: string; reason: string; ageInDays: number }
): { quality: string; reason: string; ageInDays: number } {
  const qualityRanking = { 'poor': 3, 'moderate': 2, 'good': 1 };
  
  const imageRank = qualityRanking[imageAssessment.quality as keyof typeof qualityRanking] || 2;
  const ageRank = qualityRanking[ageAssessment.quality.toLowerCase() as keyof typeof qualityRanking] || 2;
  
  const finalRank = Math.max(imageRank, ageRank);
  const finalQuality = Object.keys(qualityRanking).find(
    key => qualityRanking[key as keyof typeof qualityRanking] === finalRank
  ) || 'moderate';
  
  let finalReason = '';
  if (imageRank > 1 || ageRank > 1) {
    const reasons = [];
    if (imageRank > 1 && imageAssessment.confidence > 0.3) {
      reasons.push(`Visual: ${imageAssessment.reason}`);
    }
    if (ageRank > 1) {
      reasons.push(`Age: ${ageAssessment.reason}`);
    }
    finalReason = reasons.join(' | ');
  } else {
    finalReason = 'Excellent condition - both visual and age assessments positive';
  }
  
  return {
    quality: finalQuality,
    reason: finalReason || ageAssessment.reason,
    ageInDays: ageAssessment.ageInDays
  };
}

// Create listing
app.post("/make-server-b9b02172/listings", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const formData = await c.req.formData();
    const image = formData.get('image') as File;
    const listingData = JSON.parse(formData.get('data') as string);

    // Upload image to storage and get AI assessment
    let imageUrl = '';
    let imageAssessment = { quality: 'moderate', reason: 'No image provided', confidence: 0 };
    
    if (image) {
      try {
        // Read image buffer for AI assessment
        const imageBuffer = await image.arrayBuffer();
        const materialType = listingData.listingType === 'surplus' ? listingData.surplusItem : listingData.wasteType;
        
        // Perform AI quality assessment with manufacturing date context
        imageAssessment = await assessImageQualityWithGemini(
          imageBuffer, 
          materialType,
          listingData.manufacturingDate || listingData.dateOfPurchase
        );
        console.log(`AI Assessment - Material: ${materialType}, Quality: ${imageAssessment.quality}, Reason: ${imageAssessment.reason}, Confidence: ${imageAssessment.confidence}`);
        
        // Upload to storage
        const fileName = `${user.id}/${Date.now()}-${image.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('make-b9b02172-waste-images')
          .upload(fileName, imageBuffer);

        if (uploadError) {
          console.log(`Image upload error: ${uploadError.message}`);
        } else {
          // Get signed URL
          const { data: signedData } = await supabase.storage
            .from('make-b9b02172-waste-images')
            .createSignedUrl(fileName, 60 * 60 * 24 * 365); // 1 year

          imageUrl = signedData?.signedUrl || '';
        }
      } catch (uploadError) {
        console.log(`Image upload error: ${uploadError}`);
      }
    }

    // Determine material type for quality assessment
    const materialType = listingData.listingType === 'surplus' ? listingData.surplusItem : listingData.wasteType;
    
    // Rule-based quality assessment
    const ageAssessment = assessMaterialQuality(materialType, listingData.dateOfPurchase);
    
    // Combine AI and age-based assessments
    const finalAssessment = combineAssessments(imageAssessment, ageAssessment);
    const quality = finalAssessment.quality;
    const qualityReason = finalAssessment.reason;
    
    console.log(`Final Quality Assessment - Material: ${materialType}, Type: ${listingData.listingType || 'waste'}, Age: ${finalAssessment.ageInDays} days, Quality: ${quality}, Reason: ${qualityReason}`);

    // Create listing
    const listing = {
      id: `listing_${Date.now()}_${user.id}`,
      sellerId: user.id,
      sellerName: listingData.sellerName,
      sellerEmail: user.email,
      listingType: listingData.listingType || 'waste',
      wasteType: listingData.wasteType || '',
      surplusItem: listingData.surplusItem || '',
      componentMaterials: listingData.componentMaterials || [],
      quantity: parseFloat(listingData.quantity),
      price: parseFloat(listingData.price),
      location: listingData.location,
      city: listingData.city || '',
      dateOfPurchase: listingData.dateOfPurchase,
      manufacturingDate: listingData.manufacturingDate || '',
      description: listingData.description || '',
      quality,
      qualityReason,
      ageInDays: finalAssessment.ageInDays,
      imageUrl,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    await kv.set(`listing:${listing.id}`, listing);
    
    // Add to seller's listings
    const sellerListings = await kv.get(`seller_listings:${user.id}`) || [];
    sellerListings.push(listing.id);
    await kv.set(`seller_listings:${user.id}`, sellerListings);

    return c.json({ listing });
  } catch (error) {
    console.log(`Create listing error: ${error}`);
    return c.json({ error: 'Failed to create listing' }, 500);
  }
});

// Get all active listings
app.get("/make-server-b9b02172/listings", async (c) => {
  try {
    const location = c.req.query('location');
    const useCase = c.req.query('useCase');
    
    const allListings = await kv.getByPrefix('listing:');
    let filteredListings = allListings.filter((listing: any) => 
      listing && listing.status === 'active'
    );

    if (location) {
      filteredListings = filteredListings.filter((listing: any) => 
        listing.location === location
      );
    }

    return c.json({ listings: filteredListings });
  } catch (error) {
    console.log(`Get listings error: ${error}`);
    return c.json({ error: 'Failed to get listings' }, 500);
  }
});

// Get seller's listings
app.get("/make-server-b9b02172/seller-listings", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const sellerListingIds = await kv.get(`seller_listings:${user.id}`) || [];
    const listings = [];
    
    for (const listingId of sellerListingIds) {
      const listing = await kv.get(`listing:${listingId}`);
      if (listing) {
        listings.push(listing);
      }
    }

    return c.json({ listings });
  } catch (error) {
    console.log(`Get seller listings error: ${error}`);
    return c.json({ error: 'Failed to get seller listings' }, 500);
  }
});

// Delete listing endpoint (soft delete - marks as deleted)
app.delete("/make-server-b9b02172/listings/:id", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const listingId = c.req.param('id');
    const listing = await kv.get(`listing:${listingId}`);
    
    if (!listing) {
      return c.json({ error: 'Listing not found' }, 404);
    }

    // Check if user owns this listing
    if (listing.sellerId !== user.id) {
      return c.json({ error: 'Unauthorized to delete this listing' }, 403);
    }

    // Soft delete - mark as deleted instead of removing
    listing.status = 'deleted';
    listing.deletedAt = new Date().toISOString();
    await kv.set(`listing:${listingId}`, listing);

    return c.json({ success: true, message: 'Listing deleted successfully' });
  } catch (error) {
    console.log(`Delete listing error: ${error}`);
    return c.json({ error: 'Failed to delete listing' }, 500);
  }
});

// Update listing stock endpoint
app.patch("/make-server-b9b02172/listings/:id/stock", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const listingId = c.req.param('id');
    const { quantity } = await c.req.json();
    
    const listing = await kv.get(`listing:${listingId}`);
    
    if (!listing) {
      return c.json({ error: 'Listing not found' }, 404);
    }

    // Check if user owns this listing
    if (listing.sellerId !== user.id) {
      return c.json({ error: 'Unauthorized to update this listing' }, 403);
    }

    // Validate quantity - must be non-negative and not exceed original quantity
    if (typeof quantity !== 'number' || quantity < 0 || quantity > listing.quantity) {
      return c.json({ error: 'Invalid quantity. Must be between 0 and original quantity.' }, 400);
    }

    // Update the remaining quantity
    listing.remainingQuantity = quantity;
    
    // Update status if out of stock
    if (quantity === 0) {
      listing.status = 'sold';
    } else if (listing.status === 'sold') {
      listing.status = 'active';
    }
    
    await kv.set(`listing:${listingId}`, listing);

    return c.json({ success: true, listing });
  } catch (error) {
    console.log(`Update stock error: ${error}`);
    return c.json({ error: 'Failed to update stock' }, 500);
  }
});

// Purchase endpoint
app.post("/make-server-b9b02172/purchase", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { items, totalAmount, carbonSaved } = await c.req.json();
    
    // Calculate commission (8% of total)
    const COMMISSION_RATE = 0.08;
    const subtotal = totalAmount;
    const commissionFee = subtotal * COMMISSION_RATE;
    const totalWithCommission = subtotal + commissionFee;
    
    // Validate all items and enrich with seller information
    const enrichedItems = [];
    for (const item of items) {
      if (item.quantity <= 0) {
        return c.json({ error: 'Invalid quantity: all quantities must be positive' }, 400);
      }
      
      const listing = await kv.get(`listing:${item.listingId}`);
      if (!listing) {
        return c.json({ error: `Listing ${item.listingId} not found` }, 404);
      }
      
      const availableQuantity = listing.remainingQuantity !== undefined ? listing.remainingQuantity : listing.quantity;
      const itemName = listing.listingType === 'surplus' ? listing.surplusItem : listing.wasteType;
      if (item.quantity > availableQuantity) {
        return c.json({ error: `Insufficient quantity for ${itemName}` }, 400);
      }
      
      // Enrich item with seller and material information
      enrichedItems.push({
        ...item,
        sellerId: listing.sellerId,
        sellerName: listing.sellerName,
        sellerEmail: listing.sellerEmail,
        materialName: itemName,
        listingType: listing.listingType
      });
    }
    
    const order = {
      id: `order_${Date.now()}_${user.id}`,
      buyerId: user.id,
      items: enrichedItems,
      subtotal,
      commissionFee,
      totalAmount: totalWithCommission,
      carbonSaved,
      status: 'completed',
      createdAt: new Date().toISOString()
    };

    await kv.set(`order:${order.id}`, order);
    
    // Add to user's orders
    const userOrders = await kv.get(`user_orders:${user.id}`) || [];
    userOrders.push(order.id);
    await kv.set(`user_orders:${user.id}`, userOrders);

    // Update listing quantities and validate, and create notifications
    const sellerIds = new Set<string>();
    for (const item of enrichedItems) {
      // Validate item quantity is positive
      if (!item.quantity || item.quantity <= 0) {
        return c.json({ error: 'Invalid item quantity. Must be positive.' }, 400);
      }
      
      const listing = await kv.get(`listing:${item.listingId}`);
      if (listing) {
        const availableQty = listing.remainingQuantity !== undefined ? listing.remainingQuantity : listing.quantity;
        
        // Prevent negative quantities
        const itemName = listing.listingType === 'surplus' ? listing.surplusItem : listing.wasteType;
        if (item.quantity > availableQty) {
          return c.json({ error: `Insufficient stock for ${itemName}` }, 400);
        }
        
        const newQuantity = Math.max(0, availableQty - item.quantity);
        listing.remainingQuantity = newQuantity;
        
        if (newQuantity === 0) {
          listing.status = 'sold';
        }
        await kv.set(`listing:${item.listingId}`, listing);
        
        // Collect seller IDs for notifications
        if (listing.sellerId) {
          sellerIds.add(listing.sellerId);
        }
      }
    }

    // Create notification for buyer
    const buyerNotifications = await kv.get(`notifications:${user.id}`) || [];
    const itemCount = enrichedItems.length;
    const itemsList = enrichedItems.map((item: any) => item.materialName).slice(0, 3).join(', ');
    const itemsText = enrichedItems.length > 3 ? `${itemsList} and ${enrichedItems.length - 3} more` : itemsList;
    
    buyerNotifications.unshift({
      id: `notif_${Date.now()}_buyer`,
      message: `Purchase successful! You bought ${itemsText} for ₹${totalWithCommission.toFixed(2)}`,
      type: 'purchase',
      read: false,
      createdAt: new Date().toISOString(),
      orderId: order.id
    });
    
    // Keep only the 50 most recent notifications
    if (buyerNotifications.length > 50) {
      buyerNotifications.splice(50);
    }
    await kv.set(`notifications:${user.id}`, buyerNotifications);

    // Create notifications for sellers
    for (const sellerId of sellerIds) {
      const sellerNotifications = await kv.get(`notifications:${sellerId}`) || [];
      const sellerItems = enrichedItems.filter((item: any) => item.sellerId === sellerId);
      const sellerRevenue = sellerItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const sellerItemsList = sellerItems.map((item: any) => item.materialName).slice(0, 3).join(', ');
      const sellerItemsText = sellerItems.length > 3 ? `${sellerItemsList} and ${sellerItems.length - 3} more` : sellerItemsList;
      
      sellerNotifications.unshift({
        id: `notif_${Date.now()}_seller_${sellerId}`,
        message: `New sale! You sold ${sellerItemsText} for ₹${sellerRevenue.toFixed(2)}`,
        type: 'purchase',
        read: false,
        createdAt: new Date().toISOString(),
        orderId: order.id
      });
      
      // Keep only the 50 most recent notifications
      if (sellerNotifications.length > 50) {
        sellerNotifications.splice(50);
      }
      await kv.set(`notifications:${sellerId}`, sellerNotifications);
    }

    return c.json({ order });
  } catch (error) {
    console.log(`Purchase error: ${error}`);
    return c.json({ error: 'Failed to process purchase' }, 500);
  }
});

// Get purchase history
app.get("/make-server-b9b02172/purchase-history", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userOrderIds = await kv.get(`user_orders:${user.id}`) || [];
    const orders = [];
    
    for (const orderId of userOrderIds) {
      const order = await kv.get(`order:${orderId}`);
      if (order) {
        orders.push(order);
      }
    }

    return c.json({ orders: orders.reverse() });
  } catch (error) {
    console.log(`Get purchase history error: ${error}`);
    return c.json({ error: 'Failed to get purchase history' }, 500);
  }
});

// Get orders (alias for purchase-history for Financials Dashboard)
app.get("/make-server-b9b02172/orders", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userOrderIds = await kv.get(`user_orders:${user.id}`) || [];
    const orders = [];
    
    for (const orderId of userOrderIds) {
      const order = await kv.get(`order:${orderId}`);
      if (order) {
        orders.push(order);
      }
    }

    return c.json({ orders: orders.reverse() });
  } catch (error) {
    console.log(`Get orders error: ${error}`);
    return c.json({ error: 'Failed to get orders' }, 500);
  }
});

// Notifications endpoint
app.get("/make-server-b9b02172/notifications", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const notifications = await kv.get(`notifications:${user.id}`) || [];
    return c.json({ notifications });
  } catch (error) {
    console.log(`Get notifications error: ${error}`);
    return c.json({ error: 'Failed to get notifications' }, 500);
  }
});

// Mark notification as read
app.patch("/make-server-b9b02172/notifications/:id/read", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const notificationId = c.req.param('id');
    const notifications = await kv.get(`notifications:${user.id}`) || [];
    
    const updatedNotifications = notifications.map((notif: any) => {
      if (notif.id === notificationId) {
        return { ...notif, read: true };
      }
      return notif;
    });

    await kv.set(`notifications:${user.id}`, updatedNotifications);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Mark notification as read error: ${error}`);
    return c.json({ error: 'Failed to mark notification as read' }, 500);
  }
});

// Mark all notifications as read
app.patch("/make-server-b9b02172/notifications/mark-all-read", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const notifications = await kv.get(`notifications:${user.id}`) || [];
    const updatedNotifications = notifications.map((notif: any) => ({ ...notif, read: true }));
    
    await kv.set(`notifications:${user.id}`, updatedNotifications);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Mark all notifications as read error: ${error}`);
    return c.json({ error: 'Failed to mark all notifications as read' }, 500);
  }
});

// Environmental impact tracking endpoint (public - no authentication required)
app.get("/make-server-b9b02172/environmental-impact", async (c) => {
  try {
    // This endpoint is public - anyone can view environmental impact statistics
    // Get all completed orders to calculate real environmental impact
    const allOrders = await kv.getByPrefix('order:');
    const completedOrders = allOrders.filter((order: any) => order && order.status === 'completed');
    
    // Calculate total CO2 saved from all completed orders
    const totalCO2Saved = completedOrders.reduce((total: number, order: any) => {
      return total + (order.carbonSaved || 0);
    }, 0);
    
    // Count unique active users (anyone who has made an order)
    const uniqueUsers = new Set(completedOrders.map((order: any) => order.buyerId));
    const activeUsersCount = uniqueUsers.size;
    
    // Calculate total materials recycled (sum of all item quantities in completed orders)
    const totalMaterialsRecycled = completedOrders.reduce((total: number, order: any) => {
      const orderMaterials = order.items.reduce((orderTotal: number, item: any) => {
        return orderTotal + (item.quantity || 0);
      }, 0);
      return total + orderMaterials;
    }, 0);
    
    // Calculate total cost savings (sum of all subtotals - this represents money saved by buying recycled materials)
    const totalCostSavings = completedOrders.reduce((total: number, order: any) => {
      return total + (order.subtotal || 0);
    }, 0);
    
    return c.json({
      totalCO2Saved: Math.round(totalCO2Saved * 100) / 100, // Round to 2 decimal places
      activeUsersCount,
      totalMaterialsRecycled: Math.round(totalMaterialsRecycled),
      totalCostSavings: Math.round(totalCostSavings * 100) / 100, // Round to 2 decimal places
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.log(`Environmental impact tracking error: ${error}`);
    return c.json({ error: 'Failed to get environmental impact data' }, 500);
  }
});

// Transactions endpoint - returns formatted transaction history
app.get("/make-server-b9b02172/transactions", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const transactions = [];

    // Get all orders where user is the buyer (purchases)
    const userOrderIds = await kv.get(`user_orders:${user.id}`) || [];
    for (const orderId of userOrderIds) {
      const order = await kv.get(`order:${orderId}`);
      if (order && order.status === 'completed' && order.items && order.items.length > 0) {
        // Use enriched item data that's now stored in the order
        const sellerName = order.items[0]?.sellerName || order.items[0]?.sellerEmail?.split('@')[0] || 'Unknown Seller';
        const materialsList = order.items.map((item: any) => item.materialName || item.wasteType || item.surplusItem || 'Material');

        transactions.push({
          id: order.id,
          orderNumber: `#${order.id.slice(-8).toUpperCase()}`,
          type: 'purchase',
          title: materialsList.slice(0, 2).join(', ') + (materialsList.length > 2 ? ` +${materialsList.length - 2}` : ''),
          source: `From ${sellerName}`,
          amount: order.totalAmount || 0,
          itemCount: order.items.length,
          quantity: order.items.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0),
          createdAt: order.createdAt,
          direction: 'out'
        });
      }
    }

    // Get all orders where user is the seller (sales)
    const allOrders = await kv.getByPrefix('order:');
    for (const order of allOrders) {
      if (order && order.status === 'completed' && order.items && order.items.length > 0) {
        // Check if user sold any items in this order using enriched item data
        const userSoldItems = order.items.filter((item: any) => item.sellerId === user.id);

        // If user sold items in this order, add a sale transaction
        if (userSoldItems.length > 0) {
          // Calculate seller's revenue (subtotal for their items, excluding commission)
          const sellerRevenue = userSoldItems.reduce((sum: number, item: any) => sum + ((item.price || 0) * (item.quantity || 0)), 0);
          
          // Get buyer information
          let buyerName = 'Unknown Buyer';
          try {
            const { data } = await supabase.auth.admin.getUserById(order.buyerId);
            if (data?.user) {
              buyerName = data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'Unknown Buyer';
            }
          } catch (error) {
            console.log(`Error fetching buyer info: ${error}`);
          }

          const materialsList = userSoldItems.map((item: any) => item.materialName || item.wasteType || item.surplusItem || 'Material');

          transactions.push({
            id: order.id + '_sale',
            orderNumber: `#${order.id.slice(-8).toUpperCase()}`,
            type: 'sale',
            title: materialsList.slice(0, 2).join(', ') + (materialsList.length > 2 ? ` +${materialsList.length - 2}` : ''),
            source: `To ${buyerName}`,
            amount: sellerRevenue,
            itemCount: userSoldItems.length,
            quantity: userSoldItems.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0),
            createdAt: order.createdAt,
            direction: 'in'
          });
        }
      }
    }

    // Sort by date, most recent first
    transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return c.json({ transactions });
  } catch (error) {
    console.log(`Get transactions error: ${error}`);
    return c.json({ error: 'Failed to get transactions' }, 500);
  }
});

// Carbon emission report endpoint
app.get("/make-server-b9b02172/carbon-report", async (c) => {
  try {
    const user = await authenticateUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Carbon emission factors per kg (kg CO₂e per kg of material)
    const CARBON_EMISSION_FACTORS: { [key: string]: number } = {
      // Cement & Concrete
      'Portland Cement': 0.90, 'Blended Cement': 0.45, 'Fly-Ash Cement': 0.45,
      'Ready-Mix Concrete': 0.12, 'Concrete': 0.12, 'Precast Concrete Block': 0.15, 'Concrete Block': 0.15,
      // Steel & Metals
      'Recycled Reinforcing Steel': 1.80, 'Reinforcing Steel': 1.80, 'Steel': 1.85,
      'Structural Steel': 1.85, 'Stainless Steel': 6.15, 'Aluminum': 10.00,
      'Primary Aluminum': 10.00, 'Recycled Aluminum': 0.70, 'Copper': 4.00,
      // Wood & Timber
      'Softwood Timber': 0.35, 'Wood': 0.35, 'Timber': 0.35,
      'Hardwood Timber': 0.50, 'Plywood': 0.70, 'Laminated Timber': 0.60, 'Engineered Timber': 0.60,
      // Masonry & Bricks
      'Fired Clay Brick': 0.27, 'Bricks': 0.27, 'Clay Brick': 0.27,
      'Concrete Brick': 0.15, 'Stone': 0.09, 'Quarried Stone': 0.09,
      // Glass & Ceramics
      'Float Glass': 1.80, 'Window Glass': 1.80, 'Glass': 1.80,
      'Tempered Glass': 2.10, 'Ceramic Tile': 0.40, 'Porcelain Tile': 0.55, 'Tiles': 0.40,
      // Plastics & Polymers
      'PVC': 2.50, 'Poly-Vinyl Chloride': 2.50, 'HDPE': 1.80,
      'High-Density Polyethylene': 1.80, 'Polypropylene': 2.00, 'Acrylic': 6.00, 'PMMA': 6.00,
      // Insulation & Roofing
      'Mineral Wool': 1.50, 'Glass Wool': 1.30, 'Polystyrene': 3.50,
      'EPS': 3.50, 'XPS': 3.50, 'Asphalt': 2.80, 'Bitumen': 2.80,
      'Clay Roof Tile': 0.25, 'Roof Tiles': 0.25,
      // Paints, Coatings & Finishes
      'Water-Based Paint': 2.50, 'Paint': 2.50, 'Oil-Based Paint': 5.00,
      'Varnish': 4.50, 'Resin Coating': 4.50, 'Gypsum Plaster': 0.18,
      // Miscellaneous
      'Gypsum Board': 0.20, 'Drywall': 0.20, 'Cement Plaster': 0.14,
      'Plaster': 0.14, 'Asphalt Paving Mix': 2.90, 'Fiberglass': 1.60,
      'Other': 1.00
    };

    const getEmissionFactor = (materialType: string): number => {
      if (CARBON_EMISSION_FACTORS[materialType]) {
        return CARBON_EMISSION_FACTORS[materialType];
      }
      const lowerMaterial = materialType.toLowerCase();
      for (const [key, value] of Object.entries(CARBON_EMISSION_FACTORS)) {
        if (lowerMaterial.includes(key.toLowerCase()) || key.toLowerCase().includes(lowerMaterial)) {
          return value;
        }
      }
      return CARBON_EMISSION_FACTORS['Other'];
    };

    // Get user's purchase history (as buyer)
    const buyerOrders = await kv.get(`user_orders:${user.id}`) || [];
    const buyerMaterials: { [key: string]: number } = {};
    
    for (const orderId of buyerOrders) {
      const order = await kv.get(`order:${orderId}`);
      if (order && order.items) {
        for (const item of order.items) {
          const material = item.listingType === 'surplus' ? item.surplusItem : item.wasteType;
          const materialName = material || 'Other';
          buyerMaterials[materialName] = (buyerMaterials[materialName] || 0) + (item.quantity || 0);
        }
      }
    }

    // Get user's sold materials (as seller)
    const sellerListings = await kv.get(`seller_listings:${user.id}`) || [];
    const sellerMaterials: { [key: string]: number } = {};
    
    for (const listingId of sellerListings) {
      const listing = await kv.get(`listing:${listingId}`);
      if (listing) {
        const material = listing.listingType === 'surplus' ? listing.surplusItem : listing.wasteType;
        const materialName = material || 'Other';
        const soldQuantity = listing.quantity - (listing.remainingQuantity ?? listing.quantity);
        if (soldQuantity > 0) {
          sellerMaterials[materialName] = (sellerMaterials[materialName] || 0) + soldQuantity;
        }
      }
    }

    // Combine buyer and seller materials
    const allMaterials: { [key: string]: number } = { ...buyerMaterials };
    for (const [material, quantity] of Object.entries(sellerMaterials)) {
      allMaterials[material] = (allMaterials[material] || 0) + quantity;
    }

    // Calculate carbon savings
    const materialBreakdown = [];
    let totalMaterialsKg = 0;
    let totalCarbonSaved = 0;

    for (const [material, quantity] of Object.entries(allMaterials)) {
      const carbonPerKg = getEmissionFactor(material);
      const carbonSaved = quantity * carbonPerKg;
      
      materialBreakdown.push({
        material,
        totalKg: quantity,
        carbonPerKg,
        carbonSaved
      });
      
      totalMaterialsKg += quantity;
      totalCarbonSaved += carbonSaved;
    }

    // Sort by carbon saved (descending)
    materialBreakdown.sort((a, b) => b.carbonSaved - a.carbonSaved);

    return c.json({
      totalMaterialsKg,
      totalCarbonSaved,
      materialBreakdown
    });
  } catch (error) {
    console.log(`Carbon report error: ${error}`);
    return c.json({ error: 'Failed to generate carbon report' }, 500);
  }
});

Deno.serve(app.fetch);
