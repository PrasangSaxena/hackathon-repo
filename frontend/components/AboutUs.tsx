import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { 
  Recycle, 
  Leaf, 
  Target, 
  Users, 
  Heart,
  Building2,
  TrendingDown,
  Globe,
  Brain,
  Package,
  MapPin,
  DollarSign,
  FileText,
  Shield,
  Zap,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface AboutUsProps {
  user: any;
}

export function AboutUs({ user }: AboutUsProps) {
  return (
    <div className="p-8 max-w-6xl mx-auto">
        {/* Hero Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl mb-4 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">About SafaiSaathi</h1>
          <p className="text-2xl text-gray-700 mb-2">
            Building a Sustainable Future, One Material at a Time
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-green-500 to-blue-500 mx-auto mt-6"></div>
        </div>

        {/* Introduction */}
        <Card className="mb-8 border-2 border-green-200 bg-gradient-to-br from-green-50 to-blue-50">
          <CardContent className="pt-6">
            <p className="text-lg text-gray-800 leading-relaxed mb-4">
              <strong>SafaiSaathi</strong> is India's first AI-driven marketplace for surplus and waste construction materials.
              We bridge the gap between construction sites that have excess or unused materials and builders or contractors who need them — creating a smarter, more sustainable circular economy for the construction industry.
            </p>
            <div className="mt-6 bg-white rounded-lg p-6 border border-green-200">
              <h3 className="mb-4 text-green-700">Our mission is simple:</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 p-2 rounded-full">
                    <TrendingDown className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-gray-700">Reduce construction waste</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-2 rounded-full">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                  </div>
                  <span className="text-gray-700">Lower material costs</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="bg-purple-100 p-2 rounded-full">
                    <Leaf className="h-4 w-4 text-purple-600" />
                  </div>
                  <span className="text-gray-700">Cut carbon emissions</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* How It Works */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-gradient-to-r from-green-500 to-blue-500 p-3 rounded-lg">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-3xl">How It Works</h2>
          </div>
          
          <Card className="mb-6">
            <CardContent className="pt-6">
              <p className="text-gray-700 leading-relaxed mb-6">
                Every day, thousands of tons of reusable construction materials are thrown away.
                We use AI and automation to ensure these materials find a new home instead of ending up as landfill.
              </p>
              
              <p className="text-gray-800 mb-4">
                When a seller uploads a photo of a material — bricks, steel, wood, tiles, or cement — our <strong>Gemini-powered AI</strong> automatically:
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3 bg-gradient-to-r from-green-50 to-transparent p-4 rounded-lg">
                  <div className="bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span>1</span>
                  </div>
                  <div>
                    <p className="text-gray-800">Verifies if it's a construction material</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 bg-gradient-to-r from-blue-50 to-transparent p-4 rounded-lg">
                  <div className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span>2</span>
                  </div>
                  <div>
                    <p className="text-gray-800">Identifies the material type</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 bg-gradient-to-r from-purple-50 to-transparent p-4 rounded-lg">
                  <div className="bg-purple-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span>3</span>
                  </div>
                  <div>
                    <p className="text-gray-800">Classifies it as <strong>Surplus</strong> (reusable) or <strong>Waste</strong> (unusable)</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 bg-gradient-to-r from-orange-50 to-transparent p-4 rounded-lg">
                  <div className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span>4</span>
                  </div>
                  <div>
                    <p className="text-gray-800">Evaluates its quality as <strong>Good</strong>, <strong>Moderate</strong>, or <strong>Poor</strong>, based purely on visual inspection</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 bg-gradient-to-r from-green-50 to-transparent p-4 rounded-lg">
                  <div className="bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span>5</span>
                  </div>
                  <div>
                    <p className="text-gray-800">Estimates carbon savings when reused</p>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-700 mt-6 italic">
                All this happens in seconds — helping both sellers and buyers make informed, transparent, and sustainable decisions.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Core Features */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-3 rounded-lg">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-3xl">Core Features</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-2 border-purple-100 hover:border-purple-300 transition-colors">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg">
                    <Brain className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-lg">AI-Powered Quality Assessment</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Gemini AI inspects uploaded images, detects defects, and classifies material quality — ensuring reliable, objective grading.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-100 hover:border-blue-300 transition-colors">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-2 rounded-lg">
                    <Package className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-lg">Real-Time Inventory Management</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Sellers can list and update available surplus materials instantly, while buyers can view stock in real-time.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-2 rounded-lg">
                    <MapPin className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-lg">Location-Based Material Discovery</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  The platform intelligently sorts listings based on proximity, helping buyers find nearby materials and reducing transport emissions.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-orange-100 hover:border-orange-300 transition-colors">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-r from-orange-500 to-amber-500 p-2 rounded-lg">
                    <DollarSign className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-lg">Transparent Pricing (8% Commission)</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Every transaction is transparent. Sellers earn more, buyers pay less, and the platform sustains itself through a small 8% service fee.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-emerald-100 hover:border-emerald-300 transition-colors">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-2 rounded-lg">
                    <Leaf className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-lg">Carbon Emission Tracking</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Each transaction shows the estimated CO₂ reduction achieved by reusing materials instead of producing new ones.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-100 hover:border-blue-300 transition-colors">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-2 rounded-lg">
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-lg">Secure Payments & Digital Invoicing</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Seamless in-platform payments with auto-generated invoices for accountability and trust.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Why It Matters */}
        <Card className="mb-8 bg-gradient-to-br from-green-100 via-blue-100 to-purple-100 border-2 border-green-300">
          <CardHeader>
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-gradient-to-r from-green-600 to-blue-600 p-3 rounded-lg">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl">Why It Matters</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-800 mb-4 leading-relaxed">
              Construction waste is one of India's biggest sustainability challenges.
              By enabling reuse and recycling through AI, SafaiSaathi empowers builders and contractors to save money and protect the planet.
            </p>
            <p className="text-gray-800 mb-4">
              Every transaction on our platform contributes to:
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 bg-white/60 p-4 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                <span className="text-gray-800">Fewer landfills</span>
              </div>
              <div className="flex items-center space-x-3 bg-white/60 p-4 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-blue-600 flex-shrink-0" />
                <span className="text-gray-800">Lower material waste</span>
              </div>
              <div className="flex items-center space-x-3 bg-white/60 p-4 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-purple-600 flex-shrink-0" />
                <span className="text-gray-800">Reduced carbon emissions</span>
              </div>
              <div className="flex items-center space-x-3 bg-white/60 p-4 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
                <span className="text-gray-800">A more sustainable construction ecosystem</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vision */}
        <Card className="mb-8 border-2 border-blue-200">
          <CardHeader>
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-3 rounded-lg">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl">Our Vision</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <blockquote className="text-xl text-center italic text-gray-800 py-4 px-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-l-4 border-blue-500">
              "To make sustainability effortless for India's construction industry — turning waste into value, and materials into impact."
            </blockquote>
            <p className="text-gray-700 text-center mt-6">
              SafaiSaathi is not just a marketplace — it's the start of a sustainable construction movement.
            </p>
          </CardContent>
        </Card>

        {/* Join the Loop */}
        <Card className="bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 text-white">
          <CardHeader>
            <div className="flex items-center space-x-3 mb-2">
              <Recycle className="h-8 w-8" />
              <CardTitle className="text-white text-3xl">Join the Loop</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-lg text-white leading-relaxed">
              Together, we can build cleaner cities, smarter construction ecosystems, and a sustainable India.
              Be part of the movement —
            </p>
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-lg text-center">
                <p className="text-white">Sell smarter</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-lg text-center">
                <p className="text-white">Buy greener</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-lg text-center">
                <p className="text-white">Build responsibly</p>
              </div>
            </div>
          </CardContent>
        </Card>
    </div>
  );
}
