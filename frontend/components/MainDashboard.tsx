import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { 
  Store, ShoppingCart, Leaf, Users, BarChart3, 
  ArrowRight, RefreshCw, Package, TreePine, TrendingUp, Recycle,
  Sparkles
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface MainDashboardProps {
  user: any;
  onRoleSelect: (role: 'seller' | 'buyer' | 'carbon-report') => void;
  onSignOut?: () => void;
}

interface Statistics {
  co2Saved: number;
  activeUsers: number;
  materialsRecycled: number;
  lastUpdated: string;
}

export function MainDashboard({ user, onRoleSelect, onSignOut }: MainDashboardProps) {
  const [statistics, setStatistics] = useState<Statistics>({
    co2Saved: 0,
    activeUsers: 0,
    materialsRecycled: 0,
    lastUpdated: new Date().toISOString()
  });
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/environmental-impact`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStatistics({
          co2Saved: data.totalCO2Saved || 0,
          activeUsers: data.activeUsersCount || 0,
          materialsRecycled: data.totalMaterialsRecycled || 0,
          lastUpdated: data.lastUpdated || new Date().toISOString()
        });
        setLastRefresh(new Date());
      } else {
        console.error('Failed to fetch statistics:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('Response:', errorText);
        // Set default values on error
        setStatistics({
          co2Saved: 0,
          activeUsers: 0,
          materialsRecycled: 0,
          lastUpdated: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
      console.error('Server URL:', `https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/environmental-impact`);
      // Set default values on error
      setStatistics({
        co2Saved: 0,
        activeUsers: 0,
        materialsRecycled: 0,
        lastUpdated: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
    
    // Refresh statistics every 30 seconds
    const interval = setInterval(fetchStatistics, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`;
    }
    return num.toString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      {/* Subtle decorative elements */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-100/30 to-purple-100/20 rounded-full blur-3xl -z-10"></div>
      <div className="fixed bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-green-100/20 to-cyan-100/20 rounded-full blur-3xl -z-10"></div>
      
      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        {/* Top Navigation */}
        <div className="mb-12">
          <div className="flex items-center gap-2 text-slate-700">
            <BarChart3 className="h-5 w-5" />
            <span className="text-lg font-medium">Dashboard</span>
          </div>
        </div>

        {/* Welcome Section */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-slate-500">Welcome back</span>
          </div>
          <h1 className="text-5xl font-semibold text-slate-900 mb-4">
            {user.user_metadata?.name || 'User'}
          </h1>
          <p className="text-lg text-slate-600 max-w-xl">
            Choose your role to continue your journey
          </p>
        </div>

        {/* Role Selection - Redesigned Middle Section */}
        <div className="mb-16 space-y-6">
          {/* Seller Card */}
          <div 
            onClick={() => onRoleSelect('seller')}
            className="group relative bg-white border border-slate-200 rounded-3xl overflow-hidden cursor-pointer hover:shadow-xl hover:border-emerald-300 transition-all duration-500"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <div className="relative p-8 flex items-center gap-8">
              {/* Icon */}
              <div className="flex-shrink-0">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <Store className="h-12 w-12 text-white" />
                </div>
              </div>
              
              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl font-semibold text-slate-900">I'm a Seller</h2>
                  <div className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-sm">
                    Marketplace
                  </div>
                </div>
                <p className="text-slate-600 mb-6">
                  List your construction materials and connect with verified buyers
                </p>
                
                {/* Features */}
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="w-1 h-1 rounded-full bg-emerald-400"></div>
                    <span>AI Quality Assessment</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="w-1 h-1 rounded-full bg-emerald-400"></div>
                    <span>Instant Upload</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="w-1 h-1 rounded-full bg-emerald-400"></div>
                    <span>Real-time Tracking</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="w-1 h-1 rounded-full bg-emerald-400"></div>
                    <span>Smart Analytics</span>
                  </div>
                </div>
              </div>
              
              {/* Action */}
              <div className="flex-shrink-0">
                <div className="flex items-center gap-2 text-slate-400 group-hover:text-emerald-600 transition-colors duration-300">
                  <span className="text-sm font-medium">Get Started</span>
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-2 transition-transform duration-300" />
                </div>
              </div>
            </div>
          </div>

          {/* Buyer Card */}
          <div 
            onClick={() => onRoleSelect('buyer')}
            className="group relative bg-white border border-slate-200 rounded-3xl overflow-hidden cursor-pointer hover:shadow-xl hover:border-blue-300 transition-all duration-500"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <div className="relative p-8 flex items-center gap-8">
              {/* Icon */}
              <div className="flex-shrink-0">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <ShoppingCart className="h-12 w-12 text-white" />
                </div>
              </div>
              
              {/* Content */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl font-semibold text-slate-900">I'm a Buyer</h2>
                  <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm">
                    Marketplace
                  </div>
                </div>
                <p className="text-slate-600 mb-6">
                  Discover quality construction materials at competitive prices
                </p>
                
                {/* Features */}
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="w-1 h-1 rounded-full bg-blue-400"></div>
                    <span>Location-based Search</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="w-1 h-1 rounded-full bg-blue-400"></div>
                    <span>Quality Verified</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="w-1 h-1 rounded-full bg-blue-400"></div>
                    <span>Smart Cart</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="w-1 h-1 rounded-full bg-blue-400"></div>
                    <span>Carbon Tracking</span>
                  </div>
                </div>
              </div>
              
              {/* Action */}
              <div className="flex-shrink-0">
                <div className="flex items-center gap-2 text-slate-400 group-hover:text-blue-600 transition-colors duration-300">
                  <span className="text-sm font-medium">Get Started</span>
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-2 transition-transform duration-300" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Carbon Report - Different Design */}
        <div className="mb-16">
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 rounded-3xl p-10 cursor-pointer hover:shadow-2xl transition-all duration-500 group"
               onClick={() => onRoleSelect('carbon-report')}>
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/5 rounded-full translate-y-48 -translate-x-48"></div>
            
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Sparkles className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h2 className="text-4xl font-semibold text-white">Environmental Impact Report</h2>
                    </div>
                    <p className="text-white/90 text-lg">
                      Track your carbon footprint and sustainability achievements
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-white group-hover:translate-x-2 transition-transform duration-300">
                  <span className="font-medium">View Details</span>
                  <ArrowRight className="h-5 w-5" />
                </div>
              </div>
              
              {/* Mini Stats */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20">
                  <TreePine className="h-6 w-6 text-white/80 mb-2" />
                  <p className="text-2xl font-semibold text-white mb-1">
                    {statistics.co2Saved.toFixed(0)} kg
                  </p>
                  <p className="text-sm text-white/70">CO₂ Reduced</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20">
                  <Package className="h-6 w-6 text-white/80 mb-2" />
                  <p className="text-2xl font-semibold text-white mb-1">
                    {formatNumber(statistics.materialsRecycled)}
                  </p>
                  <p className="text-sm text-white/70">Materials Reused</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20">
                  <Recycle className="h-6 w-6 text-white/80 mb-2" />
                  <p className="text-2xl font-semibold text-white mb-1">100%</p>
                  <p className="text-sm text-white/70">Circular</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20">
                  <TrendingUp className="h-6 w-6 text-white/80 mb-2" />
                  <p className="text-2xl font-semibold text-white mb-1">
                    {statistics.co2Saved > 100 ? 'High' : statistics.co2Saved > 10 ? 'Medium' : 'Growing'}
                  </p>
                  <p className="text-sm text-white/70">Impact Level</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Statistics */}
        <div className="bg-white border border-slate-200 rounded-3xl p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-semibold text-slate-900 mb-2">Platform Impact</h3>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-slate-500">
                  Live • Updated {lastRefresh.toLocaleTimeString()}
                </span>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchStatistics}
              disabled={loading}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {/* CO2 Saved */}
            <div className="relative overflow-hidden bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-6 group hover:shadow-lg transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-200/20 rounded-full -translate-y-10 translate-x-10"></div>
              <div className="relative">
                <Leaf className="h-8 w-8 text-green-600 mb-4" />
                <div className="mb-1">
                  {loading ? (
                    <div className="animate-pulse bg-green-200/50 h-9 w-24 rounded"></div>
                  ) : (
                    <p className="text-3xl font-semibold text-green-700">
                      {statistics.co2Saved.toFixed(1)} kg
                    </p>
                  )}
                </div>
                <p className="text-sm text-slate-600">Total CO₂ Saved</p>
                {!loading && statistics.co2Saved > 0 && (
                  <p className="text-xs text-green-600 mt-2">
                    ≈ {(statistics.co2Saved / 1000).toFixed(2)} tons
                  </p>
                )}
              </div>
            </div>
            
            {/* Active Users */}
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 group hover:shadow-lg transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-blue-200/20 rounded-full -translate-y-10 translate-x-10"></div>
              <div className="relative">
                <Users className="h-8 w-8 text-blue-600 mb-4" />
                <div className="mb-1">
                  {loading ? (
                    <div className="animate-pulse bg-blue-200/50 h-9 w-20 rounded"></div>
                  ) : (
                    <p className="text-3xl font-semibold text-blue-700">
                      {formatNumber(statistics.activeUsers)}
                    </p>
                  )}
                </div>
                <p className="text-sm text-slate-600">Active Users</p>
                {!loading && statistics.activeUsers > 0 && (
                  <p className="text-xs text-blue-600 mt-2">
                    Buyers & Sellers
                  </p>
                )}
              </div>
            </div>
            
            {/* Materials Recycled */}
            <div className="relative overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-2xl p-6 group hover:shadow-lg transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-purple-200/20 rounded-full -translate-y-10 translate-x-10"></div>
              <div className="relative">
                <Package className="h-8 w-8 text-purple-600 mb-4" />
                <div className="mb-1">
                  {loading ? (
                    <div className="animate-pulse bg-purple-200/50 h-9 w-20 rounded"></div>
                  ) : (
                    <p className="text-3xl font-semibold text-purple-700">
                      {formatNumber(statistics.materialsRecycled)}
                    </p>
                  )}
                </div>
                <p className="text-sm text-slate-600">Materials Recycled</p>
                {!loading && statistics.materialsRecycled > 0 && (
                  <p className="text-xs text-purple-600 mt-2">
                    Items Reused
                  </p>
                )}
              </div>
            </div>
          </div>
          
          {!loading && (statistics.co2Saved === 0 && statistics.activeUsers === 0 && statistics.materialsRecycled === 0) && (
            <div className="text-center mt-8 p-6 bg-slate-50 border border-slate-100 rounded-xl">
              <p className="text-slate-600">
                Start your sustainability journey today! Buy or sell materials to see real impact.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
