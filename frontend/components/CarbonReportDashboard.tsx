import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { ArrowLeft, Leaf, TrendingDown, Award, Download, Package, TreePine, Sparkles } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { toast } from 'sonner';

interface CarbonReportDashboardProps {
  user: any;
  accessToken: string;
  onBack: () => void;
}

interface CarbonData {
  totalMaterialsKg: number;
  totalCarbonSaved: number;
  materialBreakdown: Array<{
    material: string;
    totalKg: number;
    carbonPerKg: number;
    carbonSaved: number;
  }>;
}

// Carbon emission factors per kg (kg CO₂e per kg of material)
const CARBON_EMISSION_FACTORS: { [key: string]: number } = {
  // Cement & Concrete
  'Portland Cement': 0.90,
  'Blended Cement': 0.45,
  'Fly-Ash Cement': 0.45,
  'Ready-Mix Concrete': 0.12,
  'Concrete': 0.12,
  'Precast Concrete Block': 0.15,
  'Concrete Block': 0.15,
  
  // Steel & Metals
  'Recycled Reinforcing Steel': 1.80,
  'Reinforcing Steel': 1.80,
  'Steel': 1.85,
  'Structural Steel': 1.85,
  'Stainless Steel': 6.15,
  'Aluminum': 10.00,
  'Primary Aluminum': 10.00,
  'Recycled Aluminum': 0.70,
  'Copper': 4.00,
  
  // Wood & Timber
  'Softwood Timber': 0.35,
  'Wood': 0.35,
  'Timber': 0.35,
  'Hardwood Timber': 0.50,
  'Plywood': 0.70,
  'Laminated Timber': 0.60,
  'Engineered Timber': 0.60,
  
  // Masonry & Bricks
  'Fired Clay Brick': 0.27,
  'Bricks': 0.27,
  'Clay Brick': 0.27,
  'Concrete Brick': 0.15,
  'Stone': 0.09,
  'Quarried Stone': 0.09,
  
  // Glass & Ceramics
  'Float Glass': 1.80,
  'Window Glass': 1.80,
  'Glass': 1.80,
  'Tempered Glass': 2.10,
  'Ceramic Tile': 0.40,
  'Porcelain Tile': 0.55,
  'Tiles': 0.40,
  
  // Plastics & Polymers
  'PVC': 2.50,
  'Poly-Vinyl Chloride': 2.50,
  'HDPE': 1.80,
  'High-Density Polyethylene': 1.80,
  'Polypropylene': 2.00,
  'Acrylic': 6.00,
  'PMMA': 6.00,
  
  // Insulation & Roofing
  'Mineral Wool': 1.50,
  'Glass Wool': 1.30,
  'Polystyrene': 3.50,
  'EPS': 3.50,
  'XPS': 3.50,
  'Asphalt': 2.80,
  'Bitumen': 2.80,
  'Clay Roof Tile': 0.25,
  'Roof Tiles': 0.25,
  
  // Paints, Coatings & Finishes
  'Water-Based Paint': 2.50,
  'Paint': 2.50,
  'Oil-Based Paint': 5.00,
  'Varnish': 4.50,
  'Resin Coating': 4.50,
  'Gypsum Plaster': 0.18,
  
  // Miscellaneous & Others
  'Gypsum Board': 0.20,
  'Drywall': 0.20,
  'Cement Plaster': 0.14,
  'Plaster': 0.14,
  'Asphalt Paving Mix': 2.90,
  'Fiberglass': 1.60,
  
  // Default fallback
  'Other': 1.00,
};

// Function to match material type to emission factor
const getEmissionFactor = (materialType: string): number => {
  // Try exact match first
  if (CARBON_EMISSION_FACTORS[materialType]) {
    return CARBON_EMISSION_FACTORS[materialType];
  }
  
  // Try case-insensitive partial match
  const lowerMaterial = materialType.toLowerCase();
  for (const [key, value] of Object.entries(CARBON_EMISSION_FACTORS)) {
    if (lowerMaterial.includes(key.toLowerCase()) || key.toLowerCase().includes(lowerMaterial)) {
      return value;
    }
  }
  
  // Default fallback
  return CARBON_EMISSION_FACTORS['Other'];
};

export function CarbonReportDashboard({ user, accessToken, onBack }: CarbonReportDashboardProps) {
  const [carbonData, setCarbonData] = useState<CarbonData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCarbonReport();
  }, []);

  const fetchCarbonReport = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/carbon-report`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCarbonData(data);
      } else {
        toast.error('Failed to load carbon report');
      }
    } catch (error) {
      console.error('Error fetching carbon report:', error);
      toast.error('Failed to load carbon report');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!carbonData) return;

    const reportText = `
SafaiSaathi Carbon Emission Report
==================================

Dear ${user.user_metadata?.full_name || user.email},

You've taken an incredible step toward a greener future by buying and selling waste materials that can be reutilized instead of discarded.
Your actions are helping reduce landfill waste, conserve resources, and cut down on harmful greenhouse gas emissions. 🌎

Here's your sustainability summary:

Total Materials Reutilized: ${carbonData.totalMaterialsKg.toFixed(2)} kg
Total Carbon Emission Reduced: ${carbonData.totalCarbonSaved.toFixed(2)} kg CO₂e

Material Breakdown:
${carbonData.materialBreakdown.map(item => 
  `- ${item.material}: ${item.totalKg.toFixed(2)} kg (${item.carbonSaved.toFixed(2)} kg CO₂e saved)`
).join('\n')}

Every kilogram of material you helped reuse is a kilogram kept out of the atmosphere — and a major win for the planet.

Thank you for being part of the change and proving that smart choices make a real difference.
Keep reusing, recycling, and reimagining waste — because sustainability starts with you! 💚

Warm regards,
Team SafaiSaathi
Working today to make a better tomorrow :)
    `.trim();

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SafaiSaathi-Carbon-Report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Report downloaded successfully!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center justify-center py-32">
            <div className="animate-spin rounded-full h-12 w-12 border-3 border-green-200 border-t-green-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="border-b border-green-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Button 
              onClick={onBack} 
              variant="ghost" 
              className="text-gray-700 hover:text-green-700 hover:bg-green-50"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            
            <Button 
              onClick={downloadReport} 
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Download className="h-4 w-4 mr-2" />
              Download Report
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="mb-12">
          {/* Celebration Badge */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-full shadow-lg">
              <Sparkles className="h-5 w-5" />
              <span>Sustainability Champion</span>
              <Sparkles className="h-5 w-5" />
            </div>
          </div>

          <div className="text-center mb-8">
            <h1 className="text-gray-900 mb-3">
              Environmental Impact Report
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Congratulations, {user.user_metadata?.full_name || user.email?.split('@')[0]}! 🎉 
              Your contribution to sustainable construction through material reuse
            </p>
          </div>

          {/* Key Metrics */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Materials Reutilized */}
            <div className="bg-white border-2 border-green-200 rounded-xl p-8 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mr-4 shadow-md">
                  <Package className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Materials</p>
                  <p className="text-sm text-gray-600">Reutilized</p>
                </div>
              </div>
              <div className="flex items-baseline">
                <span className="text-5xl text-blue-600">
                  {carbonData?.totalMaterialsKg.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </span>
                <span className="ml-2 text-xl text-gray-500">kg</span>
              </div>
              <div className="mt-4 pt-4 border-t border-blue-100">
                <p className="text-sm text-blue-600">♻️ Diverted from landfills</p>
              </div>
            </div>

            {/* Carbon Reduced */}
            <div className="bg-white border-2 border-green-200 rounded-xl p-8 shadow-lg hover:shadow-xl transition-all">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mr-4 shadow-md">
                  <TrendingDown className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Carbon Emissions</p>
                  <p className="text-sm text-gray-600">Reduced</p>
                </div>
              </div>
              <div className="flex items-baseline">
                <span className="text-5xl text-green-600">
                  {carbonData?.totalCarbonSaved.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </span>
                <span className="ml-2 text-xl text-gray-500">kg CO₂e</span>
              </div>
              <div className="mt-4 pt-4 border-t border-green-100">
                <p className="text-sm text-green-600">🌍 Making the planet healthier</p>
              </div>
            </div>
          </div>

          {/* Impact Statement */}
          <div className="bg-gradient-to-r from-green-100 via-emerald-100 to-teal-100 border-2 border-green-300 rounded-xl p-8 shadow-md">
            <div className="flex items-start">
              <div className="w-12 h-12 rounded-full bg-white border-2 border-green-500 flex items-center justify-center mr-5 flex-shrink-0 shadow-sm">
                <TreePine className="h-6 w-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-gray-900 mb-3">Your Environmental Impact</h3>
                <p className="text-gray-700 leading-relaxed mb-4">
                  By reusing construction materials, you've helped reduce landfill waste and avoided 
                  <span className="text-green-700 mx-1">{carbonData?.totalCarbonSaved.toFixed(0)} kg</span> 
                  of CO₂ emissions. This is equivalent to:
                </p>
                <div className="grid md:grid-cols-3 gap-4 mt-4">
                  <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-green-200">
                    <div className="text-2xl mb-1">🌳</div>
                    <p className="text-green-700">{Math.round((carbonData?.totalCarbonSaved || 0) / 21.77)} trees</p>
                    <p className="text-xs text-gray-600">planted</p>
                  </div>
                  <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-green-200">
                    <div className="text-2xl mb-1">🚗</div>
                    <p className="text-green-700">{Math.round((carbonData?.totalCarbonSaved || 0) * 2.3)} km</p>
                    <p className="text-xs text-gray-600">car driving avoided</p>
                  </div>
                  <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-green-200">
                    <div className="text-2xl mb-1">💡</div>
                    <p className="text-green-700">{Math.round((carbonData?.totalCarbonSaved || 0) * 0.12)} kWh</p>
                    <p className="text-xs text-gray-600">energy saved</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Material Breakdown */}
        {carbonData && carbonData.materialBreakdown.length > 0 && (
          <div className="mb-12">
            <div className="mb-6 text-center">
              <h2 className="text-gray-900 mb-2">
                Material Details
              </h2>
              <p className="text-gray-600">
                Detailed breakdown of your sustainable choices
              </p>
            </div>

            <div className="bg-white border-2 border-green-200 rounded-xl overflow-hidden shadow-lg">
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4">
                <div className="grid grid-cols-4 gap-4 text-white">
                  <div>
                    <h4>Material</h4>
                  </div>
                  <div className="text-right">
                    <h4>Quantity</h4>
                  </div>
                  <div className="text-right">
                    <h4>Emission Factor</h4>
                  </div>
                  <div className="text-right">
                    <h4>CO₂ Reduced</h4>
                  </div>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {carbonData.materialBreakdown.map((item, index) => (
                  <div 
                    key={index} 
                    className="grid grid-cols-4 gap-4 px-6 py-4 hover:bg-green-50 transition-colors"
                  >
                    <div className="flex items-center">
                      <div className="w-2 h-2 rounded-full bg-green-500 mr-3"></div>
                      <span className="text-gray-900">{item.material}</span>
                    </div>
                    <div className="text-right text-gray-700">
                      {item.totalKg.toFixed(2)} kg
                    </div>
                    <div className="text-right text-gray-600">
                      {item.carbonPerKg.toFixed(2)} kg CO₂e/kg
                    </div>
                    <div className="text-right">
                      <span className="text-green-600">{item.carbonSaved.toFixed(2)} kg CO₂e</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Acknowledgment */}
        <div className="bg-white rounded-xl border-2 border-green-200 p-8 shadow-md">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Award className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-gray-900 mb-4">
              Thank You for Making a Difference
            </h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Every kilogram of material you helped reuse represents a tangible reduction in environmental impact. 
              Your choices demonstrate how practical decisions in construction can drive meaningful sustainability outcomes.
            </p>
            <p className="text-gray-700 leading-relaxed mb-6">
              Thank you for participating in the circular economy and contributing to a more sustainable built environment. 
              Together, we're building a greener future! 💚
            </p>
            <div className="pt-6 border-t border-green-200">
              <p className="text-gray-900">SafaiSaathi Team</p>
              <p className="text-green-600 mt-1">Building a sustainable future, one material at a time</p>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {carbonData && carbonData.totalMaterialsKg === 0 && (
          <div className="bg-white rounded-xl border-2 border-gray-200 p-16 text-center shadow-md">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center mx-auto mb-6">
              <Leaf className="h-10 w-10 text-green-500" />
            </div>
            <h3 className="text-gray-900 mb-2">No Transactions Yet</h3>
            <p className="text-gray-600 mb-6">Start buying or selling materials to see your environmental impact</p>
            <Button onClick={onBack} className="bg-green-600 hover:bg-green-700 text-white">
              Get Started
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
