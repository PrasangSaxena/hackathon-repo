import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Slider } from './ui/slider';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { toast } from 'sonner';
import { 
  ArrowLeft, ShoppingCart, Search, Filter, MapPin, IndianRupee, 
  Package, Calendar, Leaf, Download, History, Plus, Minus, X, Info, Lock, RotateCcw
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';
import { NotificationDropdown } from './NotificationDropdown';
import { DeliveryRouteMap } from './DeliveryRouteMap';
import { isMaterialRelevantForProject } from '../utils/projectMaterialMapping';
import { generateQualityReasons, formatQualityReasons } from '../utils/qualityReasons';

interface BuyerDashboardProps {
  user: any;
  accessToken: string;
  onBack: () => void;
}

interface Listing {
  id: string;
  wasteType: string;
  surplusItem?: string;
  listingType?: string;
  componentMaterials?: string[];
  quantity: number;
  remainingQuantity?: number;
  price: number;
  location: string;
  city?: string;
  quality: string;
  qualityReason?: string;
  qualityReasons?: string[];
  ageInDays?: number;
  imageUrl: string;
  sellerName: string;
  sellerEmail: string;
  status: string;
  createdAt: string;
  manufacturingDate?: string;
}

interface CartItem {
  listing: Listing;
  quantity: number;
}

interface Order {
  id: string;
  items: any[];
  totalAmount: number;
  carbonSaved: number;
  createdAt: string;
  subtotal?: number;
  commissionFee?: number;
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

const USE_CASES = [
  'House Construction',
  'Road Construction', 
  'Construction Site',
  'Renovation Project',
  'Infrastructure Development',
  'Landscaping',
  'Other'
];

const getQualityColor = (quality: string) => {
  switch (quality.toLowerCase()) {
    case 'good': return 'bg-green-100 text-green-800';
    case 'moderate': return 'bg-orange-100 text-orange-800';
    case 'poor': return 'bg-red-100 text-red-800';
    case 'average': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export function BuyerDashboard({ user, accessToken, onBack }: BuyerDashboardProps) {
  const [activeTab, setActiveTab] = useState('browse');
  const [listings, setListings] = useState<Listing[]>([]);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  // Filter state
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedUseCase, setSelectedUseCase] = useState('');
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [searchTerm, setSearchTerm] = useState('');

  // Checkout information
  const [buyerCity, setBuyerCity] = useState('');
  const [buyerState, setBuyerState] = useState('');
  const [showCheckoutDialog, setShowCheckoutDialog] = useState(false);

  // Delivery route map state
  const [showDeliveryRoute, setShowDeliveryRoute] = useState(false);
  const [deliveryRouteData, setDeliveryRouteData] = useState<{
    sellerAddress: string;
    buyerAddress: string;
  } | null>(null);

  useEffect(() => {
    if (activeTab === 'browse') {
      fetchListings();
    } else if (activeTab === 'history') {
      fetchOrderHistory();
    }
  }, [activeTab]);

  useEffect(() => {
    applyFilters();
  }, [listings, selectedLocation, selectedUseCase, searchTerm, priceRange]);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedLocation) params.append('location', selectedLocation);
      if (selectedUseCase) params.append('useCase', selectedUseCase);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/listings?${params}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        // Filter out deleted listings
        const activeListings = data.listings.filter((listing: Listing & { status?: string }) => 
          listing.status !== 'deleted'
        );
        setListings(activeListings);
      } else {
        console.error('Failed to fetch listings:', response.status, response.statusText);
        toast.error('Unable to load listings. Please check if the server is running.');
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
      console.error('Make sure the Supabase Edge Function is deployed and running');
      console.error(`Trying to fetch from: https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/listings`);
      toast.error('Failed to connect to server. Please ensure Edge Functions are deployed.', {
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderHistory = async () => {
    try {
      // Fetch orders from server (KV store)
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
      
      // Transform the data to match our Order interface
      const transformedOrders: Order[] = (data.orders || []).map((order: any) => ({
        id: order.id,
        totalAmount: order.totalAmount,
        carbonSaved: order.carbonSaved || 0,
        createdAt: order.createdAt,
        items: order.items || []
      }));

      setOrders(transformedOrders);
    } catch (error: any) {
      console.error('Error fetching order history:', error);
      toast.error(`Unable to load order history: ${error.message}`);
    }
  };

  const applyFilters = () => {
    // Filter out deleted listings - buyers should not see them
    let filtered = listings.filter(listing => listing.status !== 'deleted');

    if (searchTerm) {
      filtered = filtered.filter(listing =>
        listing.wasteType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.sellerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedLocation) {
      filtered = filtered.filter(listing => listing.location === selectedLocation);
    }

    // Filter by project type/use case
    if (selectedUseCase) {
      filtered = filtered.filter(listing =>
        isMaterialRelevantForProject(
          selectedUseCase,
          listing.wasteType,
          listing.componentMaterials
        )
      );
    }

    filtered = filtered.filter(listing =>
      listing.price >= priceRange[0] && listing.price <= priceRange[1]
    );

    setFilteredListings(filtered);
  };

  const clearAllFilters = () => {
    setSelectedLocation('');
    setSelectedUseCase('');
    setPriceRange([0, 100000]);
    setSearchTerm('');
    toast.success('All filters cleared');
  };

  const addToCart = (listing: Listing, quantity: number) => {
    // Check if user is trying to buy their own listing
    if (listing.sellerEmail === user.email) {
      toast.error('You cannot buy your own listing');
      return;
    }

    // Validate quantity is positive
    if (quantity <= 0) {
      toast.error('Quantity must be a positive number');
      return;
    }

    // Check if enough stock is available
    const availableQuantity = listing.remainingQuantity ?? listing.quantity;
    if (quantity > availableQuantity) {
      toast.error(`Only ${availableQuantity} units available`);
      return;
    }

    const existingItem = cart.find(item => item.listing.id === listing.id);
    
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > availableQuantity) {
        toast.error(`Cannot add more than ${availableQuantity} units`);
        return;
      }
      setCart(cart.map(item =>
        item.listing.id === listing.id
          ? { ...item, quantity: newQuantity }
          : item
      ));
    } else {
      setCart([...cart, { listing, quantity }]);
    }
    
    toast.success('Added to cart!');
  };

  const updateCartQuantity = (listingId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(listingId);
      return;
    }
    
    // Validate against available quantity
    const cartItem = cart.find(item => item.listing.id === listingId);
    if (cartItem) {
      const availableQuantity = cartItem.listing.remainingQuantity ?? cartItem.listing.quantity;
      if (newQuantity > availableQuantity) {
        toast.error(`Only ${availableQuantity} units available`);
        return;
      }
    }
    
    setCart(cart.map(item =>
      item.listing.id === listingId
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const removeFromCart = (listingId: string) => {
    setCart(cart.filter(item => item.listing.id !== listingId));
    toast.success('Removed from cart');
  };

  const calculateCarbonSavings = (items: CartItem[]) => {
    // Carbon savings calculation based on waste type and quality
    const baseFactors: { [key: string]: number } = {
      'Bricks': 0.8,
      'Concrete Blocks': 1.2,
      'Steel Rods': 2.5,
      'Cement Bags': 0.9,
      'Tiles': 0.6,
      'Wood Planks': 1.8,
      'PVC Pipes': 1.1,
      'Electrical Wires': 1.4,
      'Glass Panels': 0.7,
      'Roofing Sheets': 1.3
    };

    const qualityMultipliers: { [key: string]: number } = {
      'good': 1.0,
      'average': 0.8,
      'moderate': 0.6,
      'poor': 0.4
    };

    return items.reduce((total, item) => {
      const materialType = item.listing.listingType === 'surplus' ? item.listing.surplusItem : item.listing.wasteType;
      const safeMaterialType = typeof materialType === 'string' ? materialType : '';
      const baseFactor = baseFactors[safeMaterialType] || 1.0;
      const qualityMultiplier = qualityMultipliers[item.listing.quality] || 0.8;
      return total + (item.quantity * baseFactor * qualityMultiplier);
    }, 0);
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.listing.price * item.quantity), 0);
  };

  const calculateCommission = (subtotal: number) => {
    const COMMISSION_RATE = 0.08; // 8% commission
    return subtotal * COMMISSION_RATE;
  };

  const calculateGrandTotal = () => {
    const subtotal = calculateTotal();
    const commission = calculateCommission(subtotal);
    return subtotal + commission;
  };

  const initiateCheckout = () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    // Validate all cart quantities are positive
    const hasInvalidQuantity = cart.some(item => item.quantity <= 0);
    if (hasInvalidQuantity) {
      toast.error('Invalid quantity in cart. Please update or remove items.');
      return;
    }

    setShowCheckoutDialog(true);
  };

  const handleCheckout = async () => {
    if (!buyerCity || !buyerState) {
      toast.error('Please enter your city and state');
      return;
    }

    setLoading(true);
    
    try {
      const totalAmount = calculateTotal();
      const carbonSaved = calculateCarbonSavings(cart);
      
      const items = cart.map(item => ({
        listingId: item.listing.id,
        listingType: item.listing.listingType || 'waste',
        wasteType: item.listing.wasteType || '',
        surplusItem: item.listing.surplusItem || '',
        componentMaterials: item.listing.componentMaterials || [],
        quantity: item.quantity,
        price: item.listing.price,
        sellerName: item.listing.sellerName
      }));

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/purchase`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            items,
            totalAmount,
            carbonSaved,
            buyerCity,
            buyerState
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const order = data.order;
        
        // Show success message with stock info
        toast.success('Purchase successful!', {
          description: `Order #${order.id} completed. Check email for stock updates.`,
          duration: 5000,
        });
        
        // Get seller address from the first item in cart
        // In a real app, this would come from seller profile or listing details
        const firstItem = cart[0];
        const sellerAddress = firstItem.listing.city 
          ? `${firstItem.listing.city}, ${firstItem.listing.location}, India`
          : `${firstItem.listing.location}, India`;
        
        const buyerAddressFormatted = `${buyerCity}, ${buyerState}, India`;
        
        // Show delivery route map
        setDeliveryRouteData({
          sellerAddress: sellerAddress,
          buyerAddress: buyerAddressFormatted
        });
        setShowDeliveryRoute(true);
        
        setCart([]);
        setShowCheckoutDialog(false);
        generateInvoice(data.order);
        setActiveTab('history');
        
        // Keep buyer address for next potential purchase
        // Reset after showing the map
        setTimeout(() => {
          setBuyerCity('');
          setBuyerState('');
        }, 1000);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to complete purchase');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const generateInvoice = (order: any) => {
    const subtotal = order.subtotal || order.totalAmount;
    const commissionFee = order.commissionFee || 0;
    const total = order.totalAmount;
    
    const invoiceContent = `
🧾 SAFAISAATHI INVOICE
====================

📋 Order Details:
Order ID: ${order.id}
Date: ${new Date(order.createdAt).toLocaleDateString()}
Customer: ${user.user_metadata?.name || user.email}
Email: ${user.email}
Delivery Location: ${buyerCity}, ${buyerState}

📦 Items Purchased:
${order.items.map((item: any, index: number) => 
  `${index + 1}. ${item.listingType === 'surplus' ? item.surplusItem : item.wasteType}${item.componentMaterials && item.componentMaterials.length > 0 ? `\n   Components: ${item.componentMaterials.join(', ')}` : ''}
   Quantity: ${item.quantity} units
   Price per unit: ₹${item.price}
   Subtotal: ₹${(item.quantity * item.price).toFixed(2)}
   Seller: ${item.sellerName || 'N/A'}`
).join('\n\n')}

💰 Payment Summary:
Materials Subtotal: ₹${subtotal.toFixed(2)}
Transaction & Logistics Fee (8%): ₹${commissionFee.toFixed(2)}
───────────────────────────────���
Total Amount Paid: ₹${total.toFixed(2)}

🌱 Environmental Impact:
Carbon Emissions Reduced: ${order.carbonSaved.toFixed(2)} kg CO2
Equivalent to: ${(order.carbonSaved * 2.3).toFixed(1)} km of car driving saved

🏢 SafaiSaathi - Sustainable Construction Materials
📧 support@safaisaathi.com | 🌐 www.safaisaathi.com
💚 Thank you for choosing sustainable construction!

Note: The 8% fee covers platform services including transaction processing,
logistics coordination, quality assurance, and environmental impact tracking.

Generated on: ${new Date().toLocaleString()}
    `;

    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SafaiSaathi-Invoice-${order.id}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getQualityColor = (quality: string) => {
    switch (quality.toLowerCase()) {
      case 'good': return 'bg-green-100 text-green-800';
      case 'average': return 'bg-yellow-100 text-yellow-800';
      case 'moderate': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate stats
  const totalOrders = orders.length;
  const totalSpent = orders.reduce((sum, order) => sum + order.totalAmount, 0);
  const totalCarbonSaved = orders.reduce((sum, order) => sum + (order.carbonSaved || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <Button 
                variant="ghost" 
                onClick={onBack} 
                className="hover:bg-blue-50 transition-colors p-2 rounded-lg"
              >
                <ArrowLeft className="h-5 w-5 text-gray-600 hover:text-blue-600 transition-colors" />
              </Button>
              <div>
                <h1 className="text-3xl text-gray-900 tracking-tight">
                  Buyer Dashboard
                </h1>
                <p className="text-sm text-gray-500 mt-1">Browse and purchase sustainable construction materials</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationDropdown accessToken={accessToken} />
              <div className="flex items-center space-x-3 bg-gradient-to-br from-blue-500 to-blue-600 px-4 py-2 rounded-lg shadow-md">
                <ShoppingCart className="h-5 w-5 text-white" />
                <span className="text-white">{user.user_metadata?.name || user.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Total Orders</p>
                  <p className="text-white text-3xl mt-1">{totalOrders}</p>
                </div>
                <div className="bg-white/20 rounded-full p-3">
                  <ShoppingCart className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Total Spent</p>
                  <p className="text-white text-3xl mt-1">₹{totalSpent.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-white/20 rounded-full p-3">
                  <IndianRupee className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Carbon Saved</p>
                  <p className="text-white text-3xl mt-1">{totalCarbonSaved.toFixed(1)} kg</p>
                </div>
                <div className="bg-white/20 rounded-full p-3">
                  <Leaf className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white shadow-sm p-1 rounded-xl border border-gray-200">
            <TabsTrigger 
              value="browse" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white rounded-lg transition-all"
            >
              <Search className="h-4 w-4 mr-2" />
              Browse Materials
            </TabsTrigger>
            <TabsTrigger 
              value="cart"
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white rounded-lg transition-all"
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Cart ({cart.length})
            </TabsTrigger>
            <TabsTrigger 
              value="history"
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white rounded-lg transition-all"
            >
              <History className="h-4 w-4 mr-2" />
              Purchase History
            </TabsTrigger>
            <TabsTrigger 
              value="calculator"
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500 data-[state=active]:to-blue-600 data-[state=active]:text-white rounded-lg transition-all"
            >
              <Leaf className="h-4 w-4 mr-2" />
              Carbon Calculator
            </TabsTrigger>
          </TabsList>

          {/* Browse Materials Tab */}
          <TabsContent value="browse">
            <div className="grid lg:grid-cols-4 gap-6">
              {/* Filters */}
              <Card className="lg:col-span-1 border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Filter className="h-5 w-5 text-blue-600" />
                      <CardTitle>Filters</CardTitle>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearAllFilters}
                      className="text-xs hover:bg-blue-100 transition-colors"
                      title="Reset all filters and show all listings"
                    >
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Clear All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base">Location</Label>
                      {selectedLocation && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedLocation('')}
                          className="h-auto p-0 text-xs text-blue-600 hover:text-blue-800"
                        >
                          Clear
                        </Button>
                      )}
                    </div>
                    <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                      <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 transition-colors">
                        <SelectValue placeholder="All States" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDIAN_STATES.map((state) => (
                          <SelectItem key={state} value={state}>
                            {state}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-base">Use Case</Label>
                      {selectedUseCase && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedUseCase('')}
                          className="h-auto p-0 text-xs text-blue-600 hover:text-blue-800"
                        >
                          Clear
                        </Button>
                      )}
                    </div>
                    <Select value={selectedUseCase} onValueChange={setSelectedUseCase}>
                      <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 transition-colors">
                        <SelectValue placeholder="Select use case" />
                      </SelectTrigger>
                      <SelectContent>
                        {USE_CASES.map((useCase) => (
                          <SelectItem key={useCase} value={useCase}>
                            {useCase}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-base">Search</Label>
                    <Input
                      placeholder="Search materials..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-12 border-2 border-gray-200 focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-base">Price Range (₹{priceRange[0]} - ₹{priceRange[1]})</Label>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      max={100000}
                      step={500}
                      className="w-full"
                    />
                  </div>

                  <Button onClick={fetchListings} className="w-full h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all">
                    <Search className="h-4 w-4 mr-2" />
                    Apply Filters
                  </Button>
                </CardContent>
              </Card>

              {/* Listings */}
              <div className="lg:col-span-3">
                {/* Active Filter Indicator */}
                {selectedUseCase && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <Filter className="h-4 w-4 inline mr-1" />
                      Showing materials for: <span className="font-semibold">{selectedUseCase}</span>
                    </p>
                  </div>
                )}
                
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading materials...</p>
                  </div>
                ) : filteredListings.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600">No materials found matching your filters.</p>
                    {selectedUseCase && (
                      <p className="text-sm text-gray-500 mt-2">
                        No materials available for "{selectedUseCase}". Try selecting a different use case or clearing filters.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredListings.map((listing) => (
                      <Card key={listing.id} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
                        {listing.imageUrl && (
                          <div className="h-48 bg-gray-200">
                            <img
                              src={listing.imageUrl}
                              alt={listing.listingType === 'surplus' ? listing.surplusItem : listing.wasteType}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-lg">
                                  {listing.listingType === 'surplus' ? listing.surplusItem : listing.wasteType}
                                </h3>
                                <Badge 
                                  variant="outline" 
                                  className={
                                    listing.listingType === 'surplus' 
                                      ? 'bg-blue-50 text-blue-700 border-blue-300' 
                                      : 'bg-orange-50 text-orange-700 border-orange-300'
                                  }
                                >
                                  {listing.listingType === 'surplus' ? 'Surplus Material' : 'Waste Material'}
                                </Badge>
                              </div>
                              {listing.listingType === 'surplus' && listing.componentMaterials && listing.componentMaterials.length > 0 && (
                                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
                                  <p className="text-xs text-green-700 mb-1 flex items-center gap-1">
                                    <Leaf className="h-3 w-3" />
                                    Extractable Materials:
                                  </p>
                                  <div className="flex flex-wrap gap-1">
                                    {listing.componentMaterials.map((material: string, idx: number) => (
                                      <Badge key={idx} variant="outline" className="text-xs bg-white border-green-300 text-green-800">
                                        {material}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                            <Badge className={getQualityColor(listing.quality)}>
                              {listing.quality}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">by {listing.sellerName}</p>
                          
                          {/* Quality Assessment Reasons - Always Show */}
                          <div className="mb-4 p-3 bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Info className="h-4 w-4 text-blue-600" />
                              <span className="text-xs text-blue-900">Quality Assessment</span>
                            </div>
                            {(() => {
                              // Use manufacturing date if available, otherwise use creation date or fallback
                              const dateToUse = listing.manufacturingDate || listing.createdAt || new Date().toISOString();
                              const assessment = generateQualityReasons(dateToUse, listing.quality);
                              return (
                                <div className="space-y-2 text-xs text-gray-700">
                                  <div className="flex gap-2">
                                    <span className="text-blue-600 shrink-0">1.</span>
                                    <span>{assessment.reasons[0]}</span>
                                  </div>
                                  <div className="flex gap-2">
                                    <span className="text-blue-600 shrink-0">2.</span>
                                    <span>{assessment.reasons[1]}</span>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                          
                          <div className="space-y-2 text-sm text-gray-600 mb-4">
                            <div className="flex items-center space-x-2">
                              <Package className="h-4 w-4" />
                              <span>
                                {listing.remainingQuantity !== undefined ? 
                                  `${listing.remainingQuantity} units available` :
                                  `${listing.quantity} units available`
                                }
                              </span>
                            </div>
                            
                            {(listing.remainingQuantity ?? listing.quantity) === 0 && (
                              <Badge variant="destructive" className="text-xs">
                                Out of Stock
                              </Badge>
                            )}
                            
                            <div className="flex items-center space-x-2">
                              <IndianRupee className="h-4 w-4" />
                              <span>₹{listing.price} per unit</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4" />
                              <span>{listing.city ? `${listing.city}, ${listing.location}` : listing.location}</span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            {listing.sellerEmail === user.email ? (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div className="flex items-center space-x-2 w-full">
                                      <Button
                                        disabled
                                        className="flex-1 bg-gray-300 text-gray-500 cursor-not-allowed"
                                      >
                                        <Lock className="h-4 w-4 mr-2" />
                                        Your Listing
                                      </Button>
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>You cannot buy your own listing</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            ) : (listing.remainingQuantity ?? listing.quantity) === 0 ? (
                              <Button disabled className="flex-1">
                                Out of Stock
                              </Button>
                            ) : (
                              <>
                                <Input
                                  type="number"
                                  min="1"
                                  max={listing.remainingQuantity ?? listing.quantity}
                                  defaultValue="1"
                                  className="w-20"
                                  id={`quantity-${listing.id}`}
                                />
                                <Button
                                  onClick={() => {
                                    const quantityInput = document.getElementById(`quantity-${listing.id}`) as HTMLInputElement;
                                    const quantity = parseInt(quantityInput.value) || 1;
                                    addToCart(listing, quantity);
                                  }}
                                  className="flex-1"
                                >
                                  Add to Cart
                                </Button>
                              </>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Cart Tab */}
          <TabsContent value="cart">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-100">
                <CardTitle className="flex items-center space-x-2 text-2xl">
                  <ShoppingCart className="h-6 w-6 text-blue-600" />
                  <span>Shopping Cart</span>
                </CardTitle>
                <CardDescription className="text-base">
                  Review your selected materials before checkout
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                {cart.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600">Your cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {cart.map((item) => (
                      <div key={item.listing.id} className="flex items-center space-x-4 p-6 border-2 border-gray-200 rounded-xl hover:border-blue-300 transition-colors shadow-sm hover:shadow-md">
                        {item.listing.imageUrl && (
                          <img
                            src={item.listing.imageUrl}
                            alt={item.listing.wasteType}
                            className="w-20 h-20 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-lg">
                              {item.listing.listingType === 'surplus' ? item.listing.surplusItem : item.listing.wasteType}
                            </h4>
                            <Badge 
                              variant="outline" 
                              className={
                                item.listing.listingType === 'surplus' 
                                  ? 'bg-blue-50 text-blue-700 border-blue-300 text-xs' 
                                  : 'bg-orange-50 text-orange-700 border-orange-300 text-xs'
                              }
                            >
                              {item.listing.listingType === 'surplus' ? 'Surplus' : 'Waste'}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">by {item.listing.sellerName}</p>
                          <p className="text-sm text-gray-600">{item.listing.city ? `${item.listing.city}, ${item.listing.location}` : item.listing.location}</p>
                          {item.listing.listingType === 'surplus' && item.listing.componentMaterials && item.listing.componentMaterials.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.listing.componentMaterials.slice(0, 3).map((material: string, idx: number) => (
                                <Badge key={idx} variant="outline" className="text-xs bg-green-50 border-green-300 text-green-800">
                                  {material}
                                </Badge>
                              ))}
                              {item.listing.componentMaterials.length > 3 && (
                                <Badge variant="outline" className="text-xs bg-green-50 border-green-300 text-green-800">
                                  +{item.listing.componentMaterials.length - 3} more
                                </Badge>
                              )}
                            </div>
                          )}
                          <Badge className={getQualityColor(item.listing.quality)}>
                            {item.listing.quality}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartQuantity(item.listing.id, item.quantity - 1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartQuantity(item.listing.id, item.quantity + 1)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="text-lg">₹{(item.listing.price * item.quantity).toFixed(2)}</p>
                          <p className="text-sm text-gray-600">₹{item.listing.price}/unit</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFromCart(item.listing.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    
                    <div className="border-t-2 border-gray-200 pt-6 mt-6">
                      <div className="space-y-4 mb-6 bg-gradient-to-br from-gray-50 to-blue-50 p-6 rounded-xl">
                        <div className="flex justify-between text-gray-700 text-lg">
                          <span>Subtotal</span>
                          <span>₹{calculateTotal().toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-700">
                          <div className="flex items-center space-x-2">
                            <span>Transaction & Logistics Fee (8%)</span>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  <Info className="h-4 w-4 text-gray-400" />
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p className="max-w-xs">Platform commission covers transaction processing, logistics coordination, and quality assurance services</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                          <span>₹{calculateCommission(calculateTotal()).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center pt-4 border-t-2 border-gray-300">
                          <div>
                            <p className="text-2xl">Total Amount</p>
                            <p className="text-sm text-green-600 flex items-center mt-1">
                              <Leaf className="h-4 w-4 mr-1" />
                              Carbon Saved: {calculateCarbonSavings(cart).toFixed(2)} kg CO2
                            </p>
                          </div>
                          <p className="text-3xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">₹{calculateGrandTotal().toFixed(2)}</p>
                        </div>
                        <div className="flex justify-end pt-4">
                          <Button 
                            onClick={initiateCheckout} 
                            disabled={loading} 
                            className="px-10 h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all text-lg"
                          >
                            {loading ? 'Processing...' : 'Proceed to Checkout'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Purchase History Tab */}
          <TabsContent value="history">
            {/* Delivery Route Map - Shows after successful order */}
            {showDeliveryRoute && deliveryRouteData && (
              <DeliveryRouteMap
                sellerAddress={deliveryRouteData.sellerAddress}
                buyerAddress={deliveryRouteData.buyerAddress}
                onClose={() => setShowDeliveryRoute(false)}
              />
            )}
            
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-100">
                <CardTitle className="flex items-center space-x-2 text-2xl">
                  <History className="h-6 w-6 text-blue-600" />
                  <span>Purchase History</span>
                </CardTitle>
                <CardDescription className="text-base">
                  View your past purchases and environmental impact
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                {orders.length === 0 ? (
                  <div className="text-center py-8">
                    <History className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-600">No purchases yet</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map((order) => (
                      <Card key={order.id} className="p-6 border-2 border-gray-200 shadow-md hover:shadow-lg transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="text-sm text-gray-600">Order #ORD-{order.id.split('_')[1] || Date.now()}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => generateInvoice(order)}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Invoice
                          </Button>
                        </div>
                        <div className="space-y-2">
                          {order.items.map((item: any, index: number) => (
                            <div key={index} className="flex justify-between text-sm">
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span>{item.listingType === 'surplus' ? item.surplusItem : item.wasteType} x {item.quantity}</span>
                                  <Badge 
                                    variant="outline" 
                                    className={
                                      item.listingType === 'surplus' 
                                        ? 'bg-blue-50 text-blue-700 border-blue-300 text-xs' 
                                        : 'bg-orange-50 text-orange-700 border-orange-300 text-xs'
                                    }
                                  >
                                    {item.listingType === 'surplus' ? 'Surplus' : 'Waste'}
                                  </Badge>
                                </div>
                                {item.listingType === 'surplus' && item.componentMaterials && item.componentMaterials.length > 0 && (
                                  <div className="mt-1 flex flex-wrap gap-1">
                                    {item.componentMaterials.slice(0, 2).map((material: string, idx: number) => (
                                      <Badge key={idx} variant="outline" className="text-xs bg-green-50 border-green-300 text-green-800">
                                        {material}
                                      </Badge>
                                    ))}
                                    {item.componentMaterials.length > 2 && (
                                      <span className="text-xs text-gray-500">+{item.componentMaterials.length - 2} more</span>
                                    )}
                                  </div>
                                )}
                              </div>
                              <span className="ml-2">₹{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="border-t pt-2 mt-2">
                          <div className="space-y-1">
                            {order.subtotal && order.commissionFee && (
                              <>
                                <div className="flex justify-between text-sm text-gray-600">
                                  <span>Subtotal:</span>
                                  <span>₹{order.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-600">
                                  <span>Platform Fee (8%):</span>
                                  <span>₹{order.commissionFee.toFixed(2)}</span>
                                </div>
                              </>
                            )}
                            <div className="flex justify-between items-center pt-1 border-t">
                              <div>
                                <p className="font-medium">Total: ₹{order.totalAmount.toFixed(2)}</p>
                                <p className="text-sm text-green-600 flex items-center">
                                  <Leaf className="h-4 w-4 mr-1" />
                                  Carbon Saved: {order.carbonSaved.toFixed(2)} kg CO2
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Carbon Calculator Tab */}
          <TabsContent value="calculator">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50 border-b border-gray-100">
                <CardTitle className="flex items-center space-x-2 text-2xl">
                  <Leaf className="h-6 w-6 text-green-600" />
                  <span>Carbon Savings Calculator</span>
                </CardTitle>
                <CardDescription className="text-base">
                  Estimate your environmental impact
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="text-xl mb-6">Current Cart Impact</h4>
                    {cart.length > 0 ? (
                      <div className="space-y-6">
                        <div className="bg-gradient-to-br from-green-100 to-green-200 p-6 rounded-xl shadow-md border-2 border-green-300">
                          <p className="text-4xl text-green-800">
                            {calculateCarbonSavings(cart).toFixed(2)} kg
                          </p>
                          <p className="text-base text-green-700 mt-2">CO2 Emissions Reduced</p>
                        </div>
                        <div className="space-y-3 bg-gradient-to-br from-gray-50 to-blue-50 p-4 rounded-xl">
                          {cart.map((item) => (
                            <div key={item.listing.id} className="flex justify-between text-sm bg-white p-3 rounded-lg shadow-sm">
                              <span>{item.listing.listingType === 'surplus' ? item.listing.surplusItem : item.listing.wasteType} x {item.quantity}</span>
                              <span className="text-green-600">{(item.quantity * 1.2).toFixed(1)} kg CO2</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 p-6 rounded-xl border-2 border-dashed border-gray-300">
                        <p className="text-gray-600 text-center">Add items to cart to see impact</p>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="text-xl mb-6">Why Recycling Matters</h4>
                    <div className="space-y-4 bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-xl border-2 border-blue-200">
                      <div className="flex items-start space-x-3">
                        <div className="bg-green-500 rounded-full p-2 mt-1">
                          <Leaf className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <p className="text-gray-800">Reduces landfill waste</p>
                          <p className="text-sm text-gray-600">Diverts materials from landfills</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="bg-blue-500 rounded-full p-2 mt-1">
                          <Package className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <p className="text-gray-800">Conserves natural resources</p>
                          <p className="text-sm text-gray-600">Reduces extraction needs</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="bg-purple-500 rounded-full p-2 mt-1">
                          <RotateCcw className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <p className="text-gray-800">Supports circular economy</p>
                          <p className="text-sm text-gray-600">Materials stay in use longer</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="bg-green-600 rounded-full p-2 mt-1">
                          <Leaf className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <p className="text-gray-800">Fights climate change</p>
                          <p className="text-sm text-gray-600">Reduces carbon footprint</p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <div className="bg-indigo-500 rounded-full p-2 mt-1">
                          <IndianRupee className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <p className="text-gray-800">Cost-effective construction</p>
                          <p className="text-sm text-gray-600">Save money on materials</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Checkout Dialog */}
      <Dialog open={showCheckoutDialog} onOpenChange={setShowCheckoutDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center space-x-2">
              <MapPin className="h-6 w-6 text-blue-600" />
              <span>Delivery Information</span>
            </DialogTitle>
            <DialogDescription className="text-base">
              Please provide your delivery location to complete the purchase
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <Label htmlFor="buyerState" className="text-base">State</Label>
              <Select value={buyerState} onValueChange={setBuyerState}>
                <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-blue-500 transition-colors">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {INDIAN_STATES.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label htmlFor="buyerCity" className="text-base">City</Label>
              <Input
                id="buyerCity"
                value={buyerCity}
                onChange={(e) => setBuyerCity(e.target.value)}
                placeholder="Enter your city"
                className="h-12 border-2 border-gray-200 focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-xl space-y-3 border-2 border-blue-200">
              <h4 className="font-medium mb-3">Order Summary</h4>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Materials Subtotal:</span>
                <span>₹{calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <div className="flex items-center space-x-1">
                  <span className="text-gray-600">Transaction & Logistics Fee (8%):</span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs text-xs">Covers platform services, logistics, and quality assurance</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <span>₹{calculateCommission(calculateTotal()).toFixed(2)}</span>
              </div>
              <div className="border-t border-blue-200 pt-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Amount:</span>
                  <span className="text-xl font-semibold">₹{calculateGrandTotal().toFixed(2)}</span>
                </div>
              </div>
              <div className="flex items-center text-sm text-green-600 pt-2 border-t border-blue-200">
                <Leaf className="h-4 w-4 mr-1" />
                <span>Carbon Saved: {calculateCarbonSavings(cart).toFixed(2)} kg CO2</span>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-3">
            <Button 
              variant="outline" 
              onClick={() => setShowCheckoutDialog(false)} 
              disabled={loading}
              className="h-12 px-6 border-2"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleCheckout} 
              disabled={loading || !buyerCity || !buyerState}
              className="h-12 px-8 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all"
            >
              {loading ? 'Processing...' : 'Complete Purchase'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}