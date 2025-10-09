import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { 
  Recycle, 
  TrendingDown, 
  Leaf, 
  DollarSign, 
  Building2, 
  ArrowRight,
  CheckCircle2,
  BarChart3,
  Sparkles,
  Menu,
  X,
  User as UserIcon
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface LandingPageProps {
  onNavigate: (section: 'home' | 'dashboard' | 'about' | 'carbon-report' | 'account') => void;
  session?: any;
  user?: any;
}

export function LandingPage({ onNavigate, session, user }: LandingPageProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [stats, setStats] = useState([
    { value: '0', label: 'Tons Recycled' },
    { value: '₹0', label: 'Cost Savings' },
    { value: '0', label: 'CO₂ Reduced (kg)' },
    { value: '0', label: 'Active Users' }
  ]);
  const [loading, setLoading] = useState(true);

  // Fetch real-time statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/environmental-impact`,
          {
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
            },
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          console.log('Environmental impact data:', data);
          
          // Add default values to prevent undefined errors
          const totalMaterialsRecycled = data.totalMaterialsRecycled || 0;
          const totalCostSavings = data.totalCostSavings || 0;
          const totalCO2Saved = data.totalCO2Saved || 0;
          const activeUsersCount = data.activeUsersCount || 0;
          
          // Format the statistics
          const formatNumber = (num: number) => {
            if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
            if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
            if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
            return `₹${num.toFixed(0)}`;
          };
          
          const formatWeight = (kg: number) => {
            if (kg >= 1000) {
              return `${(kg / 1000).toFixed(1)}`;
            }
            return kg.toFixed(0);
          };
          
          setStats([
            { 
              value: formatWeight(totalMaterialsRecycled) + (totalMaterialsRecycled >= 1000 ? ' tons' : ' kg'),
              label: 'Materials Recycled' 
            },
            { 
              value: formatNumber(totalCostSavings),
              label: 'Cost Savings' 
            },
            { 
              value: formatNumber(totalCO2Saved),
              label: 'CO₂ Reduced (kg)' 
            },
            { 
              value: activeUsersCount.toString() + (activeUsersCount > 0 ? '+' : ''),
              label: 'Active Users' 
            }
          ]);
        } else {
          console.error('Failed to fetch statistics:', response.status);
          const errorText = await response.text();
          console.error('Error response:', errorText);
        }
      } catch (error) {
        console.error('Failed to fetch statistics:', error);
        console.error('API URL:', `https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/environmental-impact`);
        // Keep default values on error
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
    
    // Refresh statistics every 30 seconds
    const statsInterval = setInterval(fetchStats, 30000);
    
    return () => clearInterval(statsInterval);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: Recycle,
      title: 'Reduce Waste',
      description: 'Transform construction waste into valuable resources, reducing landfill impact by up to 70%.'
    },
    {
      icon: DollarSign,
      title: 'Save Costs',
      description: 'Cut material expenses by 30-50% through our marketplace of surplus construction materials.'
    },
    {
      icon: Leaf,
      title: 'Lower Emissions',
      description: 'Reduce carbon footprint with our AI-powered carbon tracking and emission reports.'
    },
    {
      icon: BarChart3,
      title: 'Smart Analytics',
      description: 'Make data-driven decisions with comprehensive financial and environmental insights.'
    }
  ];

  const benefits = [
    'AI-powered quality assessment',
    'Real-time inventory management',
    'Location-based material discovery',
    'Transparent pricing with 8% commission',
    'Carbon emission tracking',
    'Secure payments & invoicing'
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-white shadow-md' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl w-12 h-12 flex items-center justify-center shadow-lg">
                <span className="text-white text-2xl">S</span>
              </div>
              <span className="text-2xl text-gray-900">SafaiSaathi</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => onNavigate('home')}
                className="text-gray-700 hover:text-green-600 transition-colors"
              >
                Home
              </button>
              <button 
                onClick={() => onNavigate('dashboard')}
                className="text-gray-700 hover:text-green-600 transition-colors"
              >
                Dashboard
              </button>
              <button 
                onClick={() => {
                  const aboutSection = document.getElementById('about-section');
                  aboutSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-gray-700 hover:text-green-600 transition-colors"
              >
                About Us
              </button>
              <button 
                onClick={() => onNavigate('carbon-report')}
                className="text-gray-700 hover:text-green-600 transition-colors"
              >
                Carbon Emission Report
              </button>
              {session ? (
                <Button 
                  onClick={() => onNavigate('dashboard')}
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6"
                >
                  <UserIcon className="h-4 w-4 mr-2" />
                  {user?.user_metadata?.name || user?.email?.split('@')[0] || 'Profile'}
                </Button>
              ) : (
                <Button 
                  onClick={() => onNavigate('account')}
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6"
                >
                  Login
                </Button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden py-4 space-y-4 bg-white border-t border-gray-100">
              <button 
                onClick={() => { onNavigate('home'); setIsMenuOpen(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50"
              >
                Home
              </button>
              <button 
                onClick={() => { onNavigate('dashboard'); setIsMenuOpen(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50"
              >
                Dashboard
              </button>
              <button 
                onClick={() => {
                  const aboutSection = document.getElementById('about-section');
                  aboutSection?.scrollIntoView({ behavior: 'smooth' });
                  setIsMenuOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50"
              >
                About Us
              </button>
              <button 
                onClick={() => { onNavigate('carbon-report'); setIsMenuOpen(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50"
              >
                Carbon Emission Report
              </button>
              {session ? (
                <Button 
                  onClick={() => { onNavigate('dashboard'); setIsMenuOpen(false); }}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                >
                  <UserIcon className="h-4 w-4 mr-2" />
                  {user?.user_metadata?.name || user?.email?.split('@')[0] || 'Profile'}
                </Button>
              ) : (
                <Button 
                  onClick={() => { onNavigate('account'); setIsMenuOpen(false); }}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white"
                >
                  Login
                </Button>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-blue-50 to-white -z-10" />
        
        {/* Decorative Elements */}
        <div className="absolute top-40 right-10 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute top-60 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />

        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="inline-flex items-center space-x-2 bg-green-100 text-green-700 px-4 py-2 rounded-full">
                <Sparkles className="h-4 w-4" />
                <span className="text-sm">AI-Powered Marketplace</span>
              </div>

              <h1 className="text-5xl lg:text-6xl text-gray-900 leading-tight">
                Turning Construction Waste into a{' '}
                <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  Second Chance
                </span>
              </h1>

              <p className="text-xl text-gray-600 leading-relaxed">
                An AI-powered marketplace connecting construction sites with surplus materials 
                to those that need them — reducing waste, saving costs, and building sustainably.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => onNavigate(session ? 'dashboard' : 'account')}
                  size="lg"
                  className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-8 py-6 text-lg shadow-lg hover:shadow-xl transition-all"
                >
                  {session ? 'Go to Dashboard' : 'Get Started'}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  onClick={() => {
                    const aboutSection = document.getElementById('about-section');
                    aboutSection?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  size="lg"
                  variant="outline"
                  className="px-8 py-6 text-lg border-2 border-gray-300 hover:border-green-500 hover:text-green-600"
                >
                  Learn More
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className={`text-2xl text-gray-900 ${loading ? 'animate-pulse' : ''}`}>
                      {loading ? (
                        <div className="h-8 bg-gray-200 rounded w-20 mx-auto"></div>
                      ) : (
                        stat.value
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Image */}
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1718715391199-5fc33b8cf78b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjBzaXRlJTIwd29ya2Vyc3xlbnwxfHx8fDE3NTk4OTcyNjd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                  alt="Construction workers"
                  className="w-full h-[500px] object-cover"
                />
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>

              {/* Floating Card */}
              <Card className="absolute -bottom-6 -left-6 bg-white shadow-xl p-6 max-w-xs">
                <div className="flex items-center space-x-4">
                  <div className="bg-green-100 rounded-lg p-3">
                    <Leaf className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-2xl text-gray-900">
                      {loading ? '...' : stats[2]?.value || '0'}
                    </div>
                    <div className="text-sm text-gray-600">CO₂ Emissions Saved</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl text-gray-900 mb-4">
              Why Choose SafaiSaathi?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Revolutionizing construction waste management with cutting-edge technology
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index}
                className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <CardContent className="p-6 space-y-4">
                  <div className="bg-gradient-to-br from-green-100 to-blue-100 rounded-lg p-3 w-fit">
                    <feature.icon className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="text-xl text-gray-900">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about-section" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left - Content */}
            <div className="space-y-6">
              <h2 className="text-4xl text-gray-900">
                Building a Sustainable Future, One Material at a Time
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                SafaiSaathi is India's first AI-powered marketplace for construction waste materials. 
                We connect construction sites that have surplus materials with builders and contractors 
                who need them, creating a circular economy that benefits everyone.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                Our platform uses advanced AI to assess material quality, calculate carbon savings, 
                and provide transparent pricing. With every transaction, we're reducing construction 
                waste, lowering costs, and helping India build more sustainably.
              </p>

              <div className="space-y-3 pt-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>

              <Button 
                onClick={() => onNavigate(session ? 'dashboard' : 'account')}
                size="lg"
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white mt-6"
              >
                {session ? 'Go to Dashboard' : 'Join Our Community'}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>

            {/* Right - Images */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-xl overflow-hidden shadow-lg">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1709229538991-b8aee3bebdde?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXN0YWluYWJsZSUyMGJ1aWxkaW5nJTIwbWF0ZXJpYWxzfGVufDF8fHx8MTc1OTk5MTM3MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt="Sustainable materials"
                    className="w-full h-64 object-cover"
                  />
                </div>
                <div className="rounded-xl overflow-hidden shadow-lg">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1623859438791-1f0a35af9b10?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZWN5Y2xpbmclMjBjb25zdHJ1Y3Rpb24lMjB3YXN0ZXxlbnwxfHx8fDE3NTk5OTEzNzF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt="Recycling construction"
                    className="w-full h-48 object-cover"
                  />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="rounded-xl overflow-hidden shadow-lg">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1634007517395-b0a7ff41b11a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmVlbiUyMGJ1aWxkaW5nJTIwdGVjaG5vbG9neXxlbnwxfHx8fDE3NTk5OTEzNzF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                    alt="Green building"
                    className="w-full h-48 object-cover"
                  />
                </div>
                <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 shadow-lg">
                  <div className="space-y-2">
                    <Building2 className="h-8 w-8" />
                    <div className="text-3xl">
                      {loading ? '...' : stats[3]?.value || '0'}
                    </div>
                    <div className="text-sm opacity-90">Active Users</div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-green-600 to-blue-600">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl lg:text-5xl text-white">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-white/90">
            Join thousands of builders, contractors, and sustainability champions 
            transforming construction waste into opportunity.
          </p>
          <Button 
            onClick={() => onNavigate(session ? 'dashboard' : 'account')}
            size="lg"
            className="bg-white text-green-600 hover:bg-gray-100 px-8 py-6 text-lg shadow-xl"
          >
            {session ? 'Go to Dashboard' : 'Get Started Today'}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg w-10 h-10 flex items-center justify-center">
                  <span className="text-white text-xl">S</span>
                </div>
                <span className="text-xl">SafaiSaathi</span>
              </div>
              <p className="text-gray-400 text-sm">
                Building a sustainable future through smart material reuse.
              </p>
            </div>

            <div>
              <h4 className="mb-4">Product</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div>Marketplace</div>
                <div>Carbon Tracking</div>
                <div>Analytics</div>
                <div>Pricing</div>
              </div>
            </div>

            <div>
              <h4 className="mb-4">Company</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div>About Us</div>
                <div>Contact</div>
                <div>Careers</div>
                <div>Blog</div>
              </div>
            </div>

            <div>
              <h4 className="mb-4">Legal</h4>
              <div className="space-y-2 text-sm text-gray-400">
                <div>Privacy Policy</div>
                <div>Terms of Service</div>
                <div>Cookie Policy</div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-sm text-gray-400">
            © 2025 SafaiSaathi. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
