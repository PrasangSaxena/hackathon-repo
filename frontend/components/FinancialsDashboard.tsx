import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  ArrowLeft, TrendingDown, Package, Truck, IndianRupee, 
  Leaf, BarChart3, PieChart, Download, Calendar,
  DollarSign, ShoppingCart, Recycle, TrendingUp, RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { projectId } from '../utils/supabase/info';
import { calculateSavings, getMaterialPricing } from '../utils/materialPricing';
import { supabase } from '../utils/supabase/client';
import {
  LineChart, Line, BarChart, Bar, PieChart as RechartsPie, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  Legend, ResponsiveContainer
} from 'recharts';

interface FinancialsDashboardProps {
  user: any;
  accessToken: string;
  onBack: () => void;
}

interface OrderItem {
  listingType: string;
  wasteType: string;
  surplusItem: string;
  componentMaterials?: string[];
  quantity: number;
  price: number;
  sellerName: string;
}

interface Order {
  id: string;
  orderId?: string; // Unique order ID
  sellerName?: string; // Name of seller
  items: OrderItem[];
  totalAmount: number;
  subtotal: number;
  commissionFee: number;
  carbonSaved: number;
  buyerCity?: string;
  buyerState?: string;
  sellerCity?: string;
  sellerState?: string;
  createdAt: string;
}

interface FinancialStats {
  totalMoneySpent: number;
  totalMoneySaved: number;
  totalMaterialsReused: number;
  totalNewMaterialCost: number;
  totalTransportSavings: number;
  totalCarbonSaved: number;
  totalOrders: number;
  averageOrderValue: number;
  totalWeightReused: number;
}

interface ChartData {
  savingsOverTime: Array<{ date: string; savings: number; cumulative: number }>;
  spendingComparison: Array<{ category: string; spent: number; newCost: number; saved: number }>;
  materialCategories: Array<{ name: string; value: number; savings: number }>;
  carbonTrend: Array<{ date: string; carbon: number; cumulative: number }>;
  topMaterials: Array<{ material: string; savings: number; quantity: number }>;
  materialComparison: Array<{ material: string; amountSpent: number; marketPrice: number }>;
}

const TRANSPORT_COST_PER_KM = 15; // ₹15 per km estimate
const AVERAGE_TRANSPORT_DISTANCE_SAVED = 50; // km (by sourcing locally)

const CHART_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

const MATERIAL_CATEGORY_MAP: { [key: string]: string } = {
  // Construction Materials
  'Portland Cement': 'Construction',
  'Blended Cement': 'Construction',
  'Concrete': 'Construction',
  'Steel': 'Metal',
  'Reinforcing Steel': 'Metal',
  'Aluminum': 'Metal',
  'Copper': 'Metal',
  'Brass': 'Metal',
  'Timber': 'Wood',
  'Plywood': 'Wood',
  'MDF': 'Wood',
  'Bricks': 'Construction',
  'Bricks (Fired Clay)': 'Construction',
  'Glass': 'Glass & Windows',
  'Float Glass': 'Glass & Windows',
  'Tempered Glass': 'Glass & Windows',
  'PVC': 'Pipes & Plumbing',
  'HDPE': 'Pipes & Plumbing',
  // Furniture
  'Wooden Dining Table': 'Furniture',
  'Bed Frame': 'Furniture',
  'Cabinet/Wardrobe': 'Furniture',
  'Office Desk': 'Furniture',
  'Bookshelf': 'Furniture',
  'Steel Chair': 'Furniture',
  'Aluminum Table': 'Furniture',
  'Filing Cabinet': 'Furniture',
  // Plumbing
  'Bathroom Sink': 'Plumbing Fixtures',
  'Kitchen Sink': 'Plumbing Fixtures',
  'Standard Toilet': 'Plumbing Fixtures',
  'PVC Water Supply Pipe': 'Pipes & Plumbing',
  'Copper Pipe': 'Pipes & Plumbing',
  // Flooring
  'Ceramic Floor Tile': 'Flooring & Tiles',
  'Porcelain Wall Tile': 'Flooring & Tiles',
  'Oak Floor Plank': 'Flooring & Tiles',
  'Teak Flooring': 'Flooring & Tiles',
};

export function FinancialsDashboard({ user, accessToken, onBack }: FinancialsDashboardProps) {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<FinancialStats>({
    totalMoneySpent: 0,
    totalMoneySaved: 0,
    totalMaterialsReused: 0,
    totalNewMaterialCost: 0,
    totalTransportSavings: 0,
    totalCarbonSaved: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    totalWeightReused: 0
  });
  const [chartData, setChartData] = useState<ChartData>({
    savingsOverTime: [],
    spendingComparison: [],
    materialCategories: [],
    carbonTrend: [],
    topMaterials: [],
    materialComparison: []
  });

  useEffect(() => {
    fetchOrders();
    
    // Note: Real-time updates are handled via polling since we use KV store
    // Set up periodic refresh every 30 seconds when component is active
    const refreshInterval = setInterval(() => {
      fetchOrders();
    }, 30000); // 30 seconds

    // Cleanup interval on unmount
    return () => {
      clearInterval(refreshInterval);
    };
  }, [user.email]);

  useEffect(() => {
    if (orders.length > 0) {
      calculateFinancialStats();
      generateChartData();
    }
  }, [orders]);

  const generateOrderId = (orderId: string, createdAt: string): string => {
    // Generate a unique readable order ID like "ORD-2024-001"
    const date = new Date(createdAt);
    const year = date.getFullYear();
    const orderNumber = orderId.slice(0, 8).toUpperCase();
    return `ORD-${year}-${orderNumber}`;
  };

  const fetchOrders = async (showRefreshToast = false) => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/purchase-history`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch order history');
      }

      const data = await response.json();
      
      const ordersWithMetadata = (data.orders || []).map((order: any) => {
        const orderId = generateOrderId(order.id, order.createdAt);
        
        const items: OrderItem[] = (order.items || []).map((item: any) => ({
          listingType: item.listingType,
          wasteType: item.wasteType,
          surplusItem: item.surplusItem,
          componentMaterials: item.componentMaterials || [],
          quantity: item.quantity,
          price: item.price,
          sellerName: item.sellerName || 'Seller'
        }));
        
        return {
          id: order.id,
          orderId: orderId,
          sellerName: items[0]?.sellerName || 'Seller',
          items: items,
          totalAmount: order.totalAmount,
          subtotal: order.subtotal || order.totalAmount,
          commissionFee: order.commissionFee || 0,
          carbonSaved: order.carbonSaved || 0,
          buyerCity: order.buyerCity || '',
          buyerState: order.buyerState || '',
          sellerCity: order.sellerCity || '',
          sellerState: order.sellerState || '',
          createdAt: order.createdAt
        };
      });
      
      setOrders(ordersWithMetadata);
      setLastUpdated(new Date());
      if (showRefreshToast) {
        toast.success('Financial data refreshed!');
      }
    } catch (error: any) {
      console.error('Fetch orders error:', error);
      toast.error(`Unable to load financial data: ${error.message}`, {
        duration: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchOrders(true);
    setRefreshing(false);
  };

  const calculateFinancialStats = () => {
    let totalMoneySpent = 0;
    let totalMoneySaved = 0;
    let totalMaterialsReused = 0;
    let totalNewMaterialCost = 0;
    let totalTransportSavings = 0;
    let totalCarbonSaved = 0;
    let totalWeightReused = 0;

    orders.forEach(order => {
      // Total spent (what buyer paid)
      totalMoneySpent += order.totalAmount;

      // Carbon saved
      totalCarbonSaved += order.carbonSaved || 0;

      // Count materials reused
      totalMaterialsReused += order.items.length;

      // Calculate savings for each item
      order.items.forEach(item => {
        const materialName = item.listingType === 'surplus' ? item.surplusItem : item.wasteType;
        const quantity = item.quantity;
        const reusedPrice = item.price;

        // Calculate what it would cost to buy new
        const savingsData = calculateSavings(materialName, quantity, reusedPrice);
        totalNewMaterialCost += savingsData.newCost;
        totalMoneySaved += savingsData.savings;

        // Add to total weight (assuming quantity is in kg for most items)
        totalWeightReused += quantity;
      });

      // Estimate transport savings (if buyer/seller locations are different states)
      // Each order saves transport from distant suppliers
      totalTransportSavings += TRANSPORT_COST_PER_KM * AVERAGE_TRANSPORT_DISTANCE_SAVED;
    });

    setStats({
      totalMoneySpent,
      totalMoneySaved,
      totalMaterialsReused,
      totalNewMaterialCost,
      totalTransportSavings,
      totalCarbonSaved,
      totalOrders: orders.length,
      averageOrderValue: orders.length > 0 ? totalMoneySpent / orders.length : 0,
      totalWeightReused
    });
  };

  const getCategoryForMaterial = (materialName: string): string => {
    // Direct lookup
    if (MATERIAL_CATEGORY_MAP[materialName]) {
      return MATERIAL_CATEGORY_MAP[materialName];
    }
    
    // Fuzzy matching based on keywords
    const name = materialName.toLowerCase();
    if (name.includes('cement') || name.includes('concrete') || name.includes('brick')) return 'Construction';
    if (name.includes('steel') || name.includes('aluminum') || name.includes('copper') || name.includes('brass') || name.includes('iron')) return 'Metal';
    if (name.includes('timber') || name.includes('wood') || name.includes('plywood') || name.includes('mdf')) return 'Wood';
    if (name.includes('table') || name.includes('chair') || name.includes('desk') || name.includes('cabinet')) return 'Furniture';
    if (name.includes('sink') || name.includes('toilet') || name.includes('tap') || name.includes('faucet')) return 'Plumbing Fixtures';
    if (name.includes('pipe')) return 'Pipes & Plumbing';
    if (name.includes('tile') || name.includes('flooring') || name.includes('carpet')) return 'Flooring & Tiles';
    if (name.includes('glass') || name.includes('window')) return 'Glass & Windows';
    if (name.includes('paint')) return 'Paint & Coatings';
    if (name.includes('insulation')) return 'Insulation';
    
    return 'Other';
  };

  const generateChartData = () => {
    // Sort orders by date
    const sortedOrders = [...orders].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    // 1. Savings Over Time
    let cumulativeSavings = 0;
    const savingsOverTime = sortedOrders.map(order => {
      const orderSavings = order.items.reduce((total, item) => {
        const materialName = item.listingType === 'surplus' ? item.surplusItem : item.wasteType;
        const savingsData = calculateSavings(materialName, item.quantity, item.price);
        return total + savingsData.savings;
      }, 0);
      
      cumulativeSavings += orderSavings;
      
      return {
        date: new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        savings: Math.round(orderSavings),
        cumulative: Math.round(cumulativeSavings)
      };
    });

    // 2. Carbon Trend
    let cumulativeCarbon = 0;
    const carbonTrend = sortedOrders.map(order => {
      cumulativeCarbon += order.carbonSaved || 0;
      
      return {
        date: new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        carbon: Math.round(order.carbonSaved || 0),
        cumulative: Math.round(cumulativeCarbon)
      };
    });

    // 3. Material Categories Distribution
    const categoryMap = new Map<string, { value: number; savings: number }>();
    orders.forEach(order => {
      order.items.forEach(item => {
        const materialName = item.listingType === 'surplus' ? item.surplusItem : item.wasteType;
        const category = getCategoryForMaterial(materialName);
        const savingsData = calculateSavings(materialName, item.quantity, item.price);
        
        const existing = categoryMap.get(category) || { value: 0, savings: 0 };
        categoryMap.set(category, {
          value: existing.value + 1,
          savings: existing.savings + savingsData.savings
        });
      });
    });

    const materialCategories = Array.from(categoryMap.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.savings - a.savings)
      .slice(0, 7); // Top 7 categories

    // 4. Spending Comparison by Category
    const spendingByCategory = new Map<string, { spent: number; newCost: number }>();
    orders.forEach(order => {
      order.items.forEach(item => {
        const materialName = item.listingType === 'surplus' ? item.surplusItem : item.wasteType;
        const category = getCategoryForMaterial(materialName);
        const savingsData = calculateSavings(materialName, item.quantity, item.price);
        const spent = item.price * item.quantity;
        
        const existing = spendingByCategory.get(category) || { spent: 0, newCost: 0 };
        spendingByCategory.set(category, {
          spent: existing.spent + spent,
          newCost: existing.newCost + savingsData.newCost
        });
      });
    });

    const spendingComparison = Array.from(spendingByCategory.entries())
      .map(([category, data]) => ({
        category,
        spent: Math.round(data.spent),
        newCost: Math.round(data.newCost),
        saved: Math.round(data.newCost - data.spent)
      }))
      .sort((a, b) => b.saved - a.saved)
      .slice(0, 6);

    // 5. Top Materials by Savings
    const materialSavings = new Map<string, { savings: number; quantity: number }>();
    orders.forEach(order => {
      order.items.forEach(item => {
        const materialName = item.listingType === 'surplus' ? item.surplusItem : item.wasteType;
        const savingsData = calculateSavings(materialName, item.quantity, item.price);
        
        const existing = materialSavings.get(materialName) || { savings: 0, quantity: 0 };
        materialSavings.set(materialName, {
          savings: existing.savings + savingsData.savings,
          quantity: existing.quantity + item.quantity
        });
      });
    });

    const topMaterials = Array.from(materialSavings.entries())
      .map(([material, data]) => ({
        material: material.length > 20 ? material.substring(0, 20) + '...' : material,
        savings: Math.round(data.savings),
        quantity: Math.round(data.quantity)
      }))
      .sort((a, b) => b.savings - a.savings)
      .slice(0, 8);

    // 6. Material-specific comparison: Amount Spent vs Market Price
    const materialSpending = new Map<string, { amountSpent: number; marketPrice: number }>();
    orders.forEach(order => {
      order.items.forEach(item => {
        const materialName = item.listingType === 'surplus' ? item.surplusItem : item.wasteType;
        const amountSpent = item.price * item.quantity;
        const savingsData = calculateSavings(materialName, item.quantity, item.price);
        const marketPrice = savingsData.newCost;
        
        const existing = materialSpending.get(materialName) || { amountSpent: 0, marketPrice: 0 };
        materialSpending.set(materialName, {
          amountSpent: existing.amountSpent + amountSpent,
          marketPrice: existing.marketPrice + marketPrice
        });
      });
    });

    const materialComparison = Array.from(materialSpending.entries())
      .map(([material, data]) => ({
        material: material.length > 25 ? material.substring(0, 25) + '...' : material,
        amountSpent: Math.round(data.amountSpent),
        marketPrice: Math.round(data.marketPrice)
      }))
      .sort((a, b) => (b.marketPrice - b.amountSpent) - (a.marketPrice - a.amountSpent)) // Sort by savings
      .slice(0, 10); // Top 10 materials

    setChartData({
      savingsOverTime,
      spendingComparison,
      materialCategories,
      carbonTrend,
      topMaterials,
      materialComparison
    });
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)}L`;
    } else if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}K`;
    }
    return `₹${amount.toFixed(0)}`;
  };

  const formatWeight = (weight: number) => {
    if (weight >= 1000) {
      return `${(weight / 1000).toFixed(2)} tons`;
    }
    return `${weight.toFixed(0)} kg`;
  };

  const generateFinancialReport = () => {
    const reportContent = `
🏢 SAFAISAATHI FINANCIAL REPORT
=================================

📊 Financial Summary for ${user.user_metadata?.name || user.email}
Generated on: ${new Date().toLocaleDateString('en-IN', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
})}

💰 SAVINGS OVERVIEW
────────────���───────────────────
💸 Money Saved from Reusing Materials: ${formatCurrency(stats.totalMoneySaved)}
   • Total spent on reused materials: ${formatCurrency(stats.totalMoneySpent)}
   • Cost if purchased new: ${formatCurrency(stats.totalNewMaterialCost)}
   • Savings: ${formatCurrency(stats.totalMoneySaved)} (${((stats.totalMoneySaved / stats.totalNewMaterialCost) * 100).toFixed(1)}%)

📦 Materials Reused: ${stats.totalMaterialsReused} listings
   • Total weight reused: ${formatWeight(stats.totalWeightReused)}
   • Equivalent new purchase cost: ${formatCurrency(stats.totalNewMaterialCost)}
   • Total orders placed: ${stats.totalOrders}

🏗️ Transportation Cost Reduction: ${formatCurrency(stats.totalTransportSavings)}
   • By sourcing materials from nearby sites
   • Average distance saved per order: ~${AVERAGE_TRANSPORT_DISTANCE_SAVED} km
   • Reduced fuel consumption and emissions

🌱 ENVIRONMENTAL IMPACT
────────────────────────────────
Carbon Emissions Reduced: ${stats.totalCarbonSaved.toFixed(2)} kg CO2
Equivalent to: ${(stats.totalCarbonSaved * 2.3).toFixed(1)} km of car driving avoided

📈 TRANSACTION DETAILS
────────────────────────────────
Total Orders: ${stats.totalOrders}
Average Order Value: ${formatCurrency(stats.averageOrderValue)}
Total Invested: ${formatCurrency(stats.totalMoneySpent)}

🎯 KEY HIGHLIGHTS
────────────────────────────────
✓ ${stats.totalMaterialsReused} different materials reused
✓ ${formatCurrency(stats.totalMoneySaved)} saved compared to new materials
✓ ${formatCurrency(stats.totalTransportSavings)} saved on transportation
✓ ${stats.totalCarbonSaved.toFixed(0)} kg CO2 emissions avoided
✓ Supporting circular economy in construction

💚 SafaiSaathi - Building a Sustainable Future
────────────────────────────────
📧 support@safaisaathi.com
🌐 www.safaisaathi.com

Thank you for choosing sustainable construction practices!
    `;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SafaiSaathi-Financial-Report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('Financial report downloaded!');
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* Header */}
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Button 
                variant="ghost" 
                onClick={onBack} 
                className="hover:bg-green-50 transition-colors p-2 rounded-lg"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600 hover:text-green-600 transition-colors" />
              </Button>
              <div>
                <h1 className="text-3xl text-gray-900 tracking-tight">
                  Financial Dashboard
                </h1>
                <p className="text-sm text-gray-500 mt-1">Track your savings and environmental impact</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={handleManualRefresh} 
                variant="outline" 
                size="sm"
                disabled={refreshing}
                title="Refresh financial data"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </Button>
              <Button onClick={generateFinancialReport} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download Report
              </Button>
              <div className="flex items-center space-x-3 bg-gradient-to-br from-green-500 to-green-600 px-4 py-2 rounded-lg shadow-md">
                <BarChart3 className="h-5 w-5 text-white" />
                <span className="text-white">{user.user_metadata?.name || user.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl mb-2">No Transactions Yet</h3>
                <p className="text-gray-600">Start purchasing reused materials to see your financial impact!</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {lastUpdated && (
              <div className="text-center text-sm text-gray-500">
                Last updated: {lastUpdated.toLocaleTimeString('en-IN', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  second: '2-digit' 
                })} on {lastUpdated.toLocaleDateString('en-IN')}
              </div>
            )}
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4 bg-gradient-to-r from-green-100 via-blue-100 to-purple-100 p-1">
                <TabsTrigger 
                  value="overview"
                  className="data-[state=active]:bg-white data-[state=active]:text-green-700 data-[state=active]:shadow-md transition-all"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger 
                  value="analytics"
                  className="data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-md transition-all"
                >
                  Analytics
                </TabsTrigger>
                <TabsTrigger 
                  value="savings"
                  className="data-[state=active]:bg-white data-[state=active]:text-purple-700 data-[state=active]:shadow-md transition-all"
                >
                  Savings Details
                </TabsTrigger>
                <TabsTrigger 
                  value="transactions"
                  className="data-[state=active]:bg-white data-[state=active]:text-orange-700 data-[state=active]:shadow-md transition-all"
                >
                  Transactions
                </TabsTrigger>
              </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Key Stats Cards */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* Money Saved Card */}
                <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">💸 Money Saved</CardTitle>
                      <TrendingDown className="h-5 w-5 text-green-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-3xl text-green-600">{formatCurrency(stats.totalMoneySaved)}</p>
                      <p className="text-sm text-gray-600">
                        saved by reusing {formatWeight(stats.totalWeightReused)} of surplus materials
                      </p>
                      <div className="pt-2 border-t border-green-100">
                        <p className="text-xs text-gray-500">
                          vs. ₹{stats.totalNewMaterialCost.toLocaleString('en-IN')} new cost
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Materials Reused Card */}
                <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">📦 Materials Reused</CardTitle>
                      <Package className="h-5 w-5 text-blue-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-3xl text-blue-600">{stats.totalMaterialsReused} listings</p>
                      <p className="text-sm text-gray-600">
                        worth {formatCurrency(stats.totalNewMaterialCost)} in new purchase cost
                      </p>
                      <div className="pt-2 border-t border-blue-100">
                        <p className="text-xs text-gray-500">
                          Across {stats.totalOrders} orders
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Transportation Savings Card */}
                <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-white">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">🏗️ Transport Saved</CardTitle>
                      <Truck className="h-5 w-5 text-orange-600" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-3xl text-orange-600">{formatCurrency(stats.totalTransportSavings)}</p>
                      <p className="text-sm text-gray-600">
                        by matching nearby sites, saving fuel and emissions
                      </p>
                      <div className="pt-2 border-t border-orange-100">
                        <p className="text-xs text-gray-500">
                          ~{AVERAGE_TRANSPORT_DISTANCE_SAVED}km saved per order
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Environmental Impact */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Leaf className="h-5 w-5 text-green-600" />
                    <span>Environmental Impact</span>
                  </CardTitle>
                  <CardDescription>Your contribution to sustainability</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-green-50 p-6 rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium">Carbon Emissions Reduced</h4>
                        <Recycle className="h-6 w-6 text-green-600" />
                      </div>
                      <p className="text-3xl text-green-600 mb-2">
                        {stats.totalCarbonSaved.toFixed(0)} kg CO₂
                      </p>
                      <p className="text-sm text-gray-600">
                        Equivalent to {(stats.totalCarbonSaved * 2.3).toFixed(0)} km of car driving avoided
                      </p>
                    </div>
                    
                    <div className="bg-blue-50 p-6 rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium">Circular Economy</h4>
                        <Package className="h-6 w-6 text-blue-600" />
                      </div>
                      <p className="text-3xl text-blue-600 mb-2">
                        {formatWeight(stats.totalWeightReused)}
                      </p>
                      <p className="text-sm text-gray-600">
                        of materials saved from landfills
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Spending Overview */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <DollarSign className="h-5 w-5 text-blue-600" />
                      <span>Spending Overview</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b">
                        <span className="text-gray-600">Total Invested</span>
                        <span className="font-medium">{formatCurrency(stats.totalMoneySpent)}</span>
                      </div>
                      <div className="flex justify-between items-center pb-2 border-b">
                        <span className="text-gray-600">Average Order</span>
                        <span className="font-medium">{formatCurrency(stats.averageOrderValue)}</span>
                      </div>
                      <div className="flex justify-between items-center pb-2 border-b">
                        <span className="text-gray-600">Total Orders</span>
                        <span className="font-medium">{stats.totalOrders}</span>
                      </div>
                      <div className="flex justify-between items-center text-green-600">
                        <span>Net Savings</span>
                        <span className="font-medium">{formatCurrency(stats.totalMoneySaved + stats.totalTransportSavings)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <PieChart className="h-5 w-5 text-purple-600" />
                      <span>Savings Breakdown</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b">
                        <span className="text-gray-600">Material Cost Savings</span>
                        <span className="font-medium text-green-600">{formatCurrency(stats.totalMoneySaved)}</span>
                      </div>
                      <div className="flex justify-between items-center pb-2 border-b">
                        <span className="text-gray-600">Transport Savings</span>
                        <span className="font-medium text-green-600">{formatCurrency(stats.totalTransportSavings)}</span>
                      </div>
                      <div className="flex justify-between items-center pb-2 border-b">
                        <span className="text-gray-600">Savings Rate</span>
                        <span className="font-medium text-green-600">
                          {((stats.totalMoneySaved / stats.totalNewMaterialCost) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-lg">
                        <span>Total Savings</span>
                        <span className="font-medium text-green-600">
                          {formatCurrency(stats.totalMoneySaved + stats.totalTransportSavings)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Analytics Tab with Charts */}
            <TabsContent value="analytics" className="space-y-6">
              {/* Material-Specific Comparison Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                    <span>Individual Materials: Spending vs Market Price</span>
                  </CardTitle>
                  <CardDescription>Compare actual spending vs market price for each material purchased</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={chartData.materialComparison}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="material" 
                        angle={-45} 
                        textAnchor="end" 
                        height={120}
                        interval={0}
                        style={{ fontSize: '12px' }}
                      />
                      <YAxis 
                        label={{ value: 'Amount (₹)', angle: -90, position: 'insideLeft' }}
                      />
                      <RechartsTooltip 
                        formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc', borderRadius: '8px' }}
                      />
                      <Legend />
                      <Bar dataKey="amountSpent" fill="#10b981" name="Amount Spent (SafaiSaathi)" />
                      <Bar dataKey="marketPrice" fill="#ef4444" name="Market Price (New)" />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="mt-4 p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-gray-700">
                      💡 <span className="font-medium">Insight:</span> The green bars show what you actually paid for reused materials, 
                      while the red bars show what you would have paid at market prices for new materials. 
                      The difference represents your savings!
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Material Categories & Top Materials */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Material Categories Pie Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <PieChart className="h-5 w-5 text-purple-600" />
                      <span>Materials by Category</span>
                    </CardTitle>
                    <CardDescription>Distribution of purchased materials</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={280}>
                      <RechartsPie>
                        <Pie
                          data={chartData.materialCategories}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {chartData.materialCategories.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          formatter={(value: number, name: string, props: any) => {
                            return [
                              `${value} items (₹${props.payload.savings.toLocaleString('en-IN')} saved)`,
                              name
                            ];
                          }}
                        />
                      </RechartsPie>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Top Materials Bar Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <TrendingDown className="h-5 w-5 text-orange-600" />
                      <span>Top Materials by Savings</span>
                    </CardTitle>
                    <CardDescription>Materials that saved you the most money</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={chartData.topMaterials} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis type="category" dataKey="material" width={100} />
                        <RechartsTooltip 
                          formatter={(value: number, name: string, props: any) => {
                            if (name === 'savings') {
                              return [`₹${value.toLocaleString('en-IN')} saved`, 'Savings'];
                            }
                            return [value, name];
                          }}
                        />
                        <Bar dataKey="savings" fill="#f59e0b" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Carbon Savings Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Leaf className="h-5 w-5 text-green-600" />
                    <span>Carbon Emissions Reduced Over Time</span>
                  </CardTitle>
                  <CardDescription>Your environmental impact with each purchase</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={chartData.carbonTrend}>
                      <defs>
                        <linearGradient id="colorCarbon" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <RechartsTooltip 
                        formatter={(value: number) => `${value} kg CO₂`}
                      />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="cumulative" 
                        stroke="#10b981" 
                        fillOpacity={1} 
                        fill="url(#colorCarbon)"
                        name="Cumulative Carbon Saved"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="carbon" 
                        stroke="#059669" 
                        fill="#86efac"
                        name="Per Order Carbon Saved"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Savings Details Tab */}
            <TabsContent value="savings" className="space-y-6">
              {/* Total Savings Summary Card */}
              <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 via-white to-emerald-50">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <TrendingDown className="h-6 w-6 text-green-600" />
                      <span className="text-green-900">Total Savings Summary</span>
                    </span>
                    <Badge className="bg-green-600 text-white text-lg px-4 py-2">
                      {formatCurrency(stats.totalMoneySaved + stats.totalTransportSavings)}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-green-100">
                      <p className="text-sm text-gray-600 mb-1">Material Cost Savings</p>
                      <p className="text-2xl text-green-600">{formatCurrency(stats.totalMoneySaved)}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {((stats.totalMoneySaved / stats.totalNewMaterialCost) * 100).toFixed(1)}% saved
                      </p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-blue-100">
                      <p className="text-sm text-gray-600 mb-1">Transport Savings</p>
                      <p className="text-2xl text-blue-600">{formatCurrency(stats.totalTransportSavings)}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        From local sourcing
                      </p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-purple-100">
                      <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                      <p className="text-2xl text-purple-600">{stats.totalOrders}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Avg: {formatCurrency(stats.averageOrderValue)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Detailed Savings Analysis</CardTitle>
                  <CardDescription>
                    Breakdown of savings from each purchase
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {orders.map((order) => {
                      const orderSavings = order.items.reduce((total, item) => {
                        const materialName = item.listingType === 'surplus' ? item.surplusItem : item.wasteType;
                        const savingsData = calculateSavings(materialName, item.quantity, item.price);
                        return total + savingsData.savings;
                      }, 0);

                      return (
                        <div key={order.id} className="border rounded-lg p-4 hover:bg-gray-50">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-medium">{order.orderId || `Order #${order.id.slice(0, 8)}`}</p>
                              <p className="text-sm text-gray-600">
                                {new Date(order.createdAt).toLocaleDateString('en-IN')}
                              </p>
                            </div>
                            <Badge className="bg-green-100 text-green-800">
                              Saved {formatCurrency(orderSavings)}
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            {order.items.map((item, idx) => {
                              const materialName = item.listingType === 'surplus' ? item.surplusItem : item.wasteType;
                              const savingsData = calculateSavings(materialName, item.quantity, item.price);
                              const pricingInfo = getMaterialPricing(materialName);
                              
                              return (
                                <div key={idx} className="text-sm bg-white p-3 rounded border">
                                  <div className="flex justify-between items-start mb-1">
                                    <span className="font-medium">{materialName}</span>
                                    <span className="text-green-600">↓ {savingsData.savingsPercent.toFixed(0)}%</span>
                                  </div>
                                  <div className="text-xs text-gray-600 space-y-1">
                                    <p>Quantity: {item.quantity} {pricingInfo?.unit || 'units'}</p>
                                    <p>Paid: ₹{(item.price * item.quantity).toFixed(0)} @ ₹{item.price}/{pricingInfo?.unit || 'unit'}</p>
                                    <p>New cost: ₹{savingsData.newCost.toFixed(0)}</p>
                                    <p className="text-green-600 font-medium">Saved: ₹{savingsData.savings.toFixed(0)}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Transactions Tab */}
            <TabsContent value="transactions" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Transaction History</CardTitle>
                  <CardDescription>
                    Complete list of all your purchases with seller details and environmental impact
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div key={order.id} className="border-2 rounded-lg p-5 hover:bg-gradient-to-r hover:from-green-50 hover:to-blue-50 transition-all duration-200">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-start space-x-3">
                            <div className="bg-gradient-to-br from-green-400 to-blue-500 p-2 rounded-lg">
                              <ShoppingCart className="h-5 w-5 text-white" />
                            </div>
                            <div>
                              <p className="font-medium text-lg">{order.orderId || `Order #${order.id.slice(0, 8)}`}</p>
                              <p className="text-sm text-gray-600">
                                Transaction with: <span className="font-medium text-blue-600">{order.sellerName || 'Seller'}</span>
                              </p>
                              <div className="flex items-center space-x-2 mt-1">
                                <Calendar className="h-3 w-3 text-gray-400" />
                                <p className="text-xs text-gray-500">
                                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })} at {new Date(order.createdAt).toLocaleTimeString('en-IN', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-xl text-green-600">₹{order.totalAmount.toFixed(2)}</p>
                            <p className="text-xs text-gray-600">{order.items.length} items</p>
                          </div>
                        </div>
                        
                        {/* Environmental Impact Section */}
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3 mt-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Leaf className="h-4 w-4 text-green-600" />
                              <span className="text-sm font-medium text-green-900">Environmental Impact</span>
                            </div>
                            <Badge className="bg-green-600 text-white">
                              {order.carbonSaved.toFixed(1)} kg CO₂ Reduced
                            </Badge>
                          </div>
                          <div className="mt-2 text-xs text-green-700">
                            <p>💚 Equivalent to {(order.carbonSaved * 2.3).toFixed(1)} km of car driving avoided</p>
                            <p className="mt-1">🌱 Materials diverted from landfill</p>
                          </div>
                        </div>

                        {/* Location Info if available */}
                        {order.buyerCity && (
                          <div className="mt-3 flex items-center space-x-2 text-sm text-gray-600">
                            <Truck className="h-4 w-4" />
                            <span>Delivered to {order.buyerCity}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}
