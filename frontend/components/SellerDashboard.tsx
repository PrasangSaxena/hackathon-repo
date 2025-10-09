import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from 'sonner';
import { ArrowLeft, Upload, Store, Bell, Plus, Calendar, MapPin, IndianRupee, Package, Info, Trash2, Settings, Edit, TrendingUp, BarChart3, ShoppingCart } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { NotificationDropdown } from './NotificationDropdown';
import { SURPLUS_MATERIALS, getAllWasteItemNames, getComponentMaterials, getWasteItemCategory } from '../utils/materialTypes';
import { generateQualityReasons, formatQualityReasons } from '../utils/qualityReasons';

interface SellerDashboardProps {
  user: any;
  accessToken: string;
  onBack: () => void;
}

interface Listing {
  id: string;
  listingType: 'waste' | 'surplus';
  wasteType: string;
  surplusItem?: string;
  componentMaterials?: string[];
  quantity: number;
  remainingQuantity?: number;
  price: number;
  location: string;
  city?: string;
  quality: string;
  qualityReason?: string;
  ageInDays?: number;
  imageUrl: string;
  status: string;
  sellerId?: string;
  sellerEmail?: string;
  createdAt: string;
  manufacturingDate?: string;
  deletedAt?: string;
}

interface Notification {
  id: string;
  message: string;
  createdAt: string;
  read: boolean;
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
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

export function SellerDashboard({ user, accessToken, onBack }: SellerDashboardProps) {
  const [activeTab, setActiveTab] = useState('create');
  const [listings, setListings] = useState<Listing[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  // Form state
  const [listingType, setListingType] = useState<'waste' | 'surplus'>('waste');
  const [formData, setFormData] = useState({
    listingType: 'waste' as 'waste' | 'surplus',
    wasteType: '',
    surplusItem: '',
    quantity: '',
    price: '',
    sellerName: user.user_metadata?.name || '',
    location: '',
    city: '',
    dateOfPurchase: '',
    manufacturingDate: '',
    description: ''
  });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [editingStock, setEditingStock] = useState<{ id: string; quantity: number } | null>(null);
  const [componentMaterials, setComponentMaterials] = useState<string[]>([]);

  useEffect(() => {
    if (activeTab === 'listings') {
      fetchListings();
    } else if (activeTab === 'notifications') {
      fetchNotifications();
    }
  }, [activeTab]);

  // Update component materials when waste item changes (now furniture/fixtures have extractable materials)
  useEffect(() => {
    if (formData.listingType === 'waste' && formData.wasteType) {
      const materials = getComponentMaterials(formData.wasteType);
      setComponentMaterials(materials);
    } else {
      setComponentMaterials([]);
    }
  }, [formData.wasteType, formData.listingType]);

  const fetchListings = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/seller-listings`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setListings(data.listings);
      } else {
        console.error('Failed to fetch seller listings:', response.status);
        toast.error('Unable to load your listings');
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
      console.error(`Server URL: https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/seller-listings`);
      toast.error('Failed to connect to server', { duration: 3000 });
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/notifications`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications);
      } else {
        console.error('Failed to fetch notifications:', response.status);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Silent fail for notifications - not critical
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedImage) {
      toast.error('Please select an image');
      return;
    }

    if (formData.listingType === 'waste' && !formData.wasteType) {
      toast.error('Please select a waste material type');
      return;
    }

    if (formData.listingType === 'surplus' && !formData.surplusItem) {
      toast.error('Please select a surplus item');
      return;
    }

    if (parseFloat(formData.quantity) <= 0 || parseFloat(formData.price) <= 0) {
      toast.error('Quantity and price must be positive numbers');
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('image', selectedImage);
      
      // Prepare data with component materials for surplus items
      const dataToSubmit = {
        ...formData,
        componentMaterials: formData.listingType === 'surplus' ? componentMaterials : []
      };
      
      formDataToSend.append('data', JSON.stringify(dataToSubmit));

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/listings`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formDataToSend,
      });

      if (response.ok) {
        const data = await response.json();
        const listing = data.listing;
        
        // Show quality assessment result
        toast.success(
          `Listing created successfully! Quality: ${listing.quality.toUpperCase()}`,
          {
            description: listing.qualityReason,
            duration: 8000,
          }
        );
        
        // Reset form
        setFormData({
          listingType: 'waste',
          wasteType: '',
          surplusItem: '',
          quantity: '',
          price: '',
          sellerName: user.user_metadata?.name || '',
          location: '',
          city: '',
          dateOfPurchase: '',
          manufacturingDate: '',
          description: ''
        });
        setSelectedImage(null);
        setComponentMaterials([]);
        
        // Switch to listings tab
        setActiveTab('listings');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create listing');
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteListing = async (listingId: string) => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/listings/${listingId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        toast.success('Listing removed successfully');
        fetchListings(); // Refresh the listings
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete listing');
      }
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const updateStock = async (listingId: string, newQuantity: number) => {
    try {
      // Validate quantity is non-negative
      if (newQuantity < 0) {
        toast.error('Quantity cannot be negative');
        return;
      }

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/listings/${listingId}/stock`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      if (response.ok) {
        toast.success('Stock updated successfully');
        setEditingStock(null);
        fetchListings(); // Refresh the listings
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update stock');
      }
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality.toLowerCase()) {
      case 'good': return 'bg-green-100 text-green-800';
      case 'moderate': return 'bg-orange-100 text-orange-800';
      case 'poor': return 'bg-red-100 text-red-800';
      case 'average': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate stats
  const activeListings = listings.filter(l => l.status === 'active').length;
  const totalRevenue = listings
    .filter(l => l.status === 'active')
    .reduce((sum, l) => sum + (l.price * ((l.quantity - (l.remainingQuantity || l.quantity)))), 0);
  const totalStock = listings
    .filter(l => l.status === 'active')
    .reduce((sum, l) => sum + (l.remainingQuantity || l.quantity), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50">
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
                  Seller Dashboard
                </h1>
                <p className="text-sm text-gray-500 mt-1">Manage your construction materials marketplace</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationDropdown accessToken={accessToken} />
              <div className="flex items-center space-x-3 bg-gradient-to-br from-green-500 to-green-600 px-4 py-2 rounded-lg shadow-md">
                <Store className="h-5 w-5 text-white" />
                <span className="text-white">{user.user_metadata?.name || user.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">Active Listings</p>
                  <p className="text-white text-3xl mt-1">{activeListings}</p>
                </div>
                <div className="bg-white/20 rounded-full p-3">
                  <Package className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Total Revenue</p>
                  <p className="text-white text-3xl mt-1">₹{totalRevenue.toLocaleString('en-IN')}</p>
                </div>
                <div className="bg-white/20 rounded-full p-3">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Total Stock</p>
                  <p className="text-white text-3xl mt-1">{totalStock}</p>
                </div>
                <div className="bg-white/20 rounded-full p-3">
                  <BarChart3 className="h-8 w-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white shadow-sm p-1 rounded-xl border border-gray-200">
            <TabsTrigger 
              value="create" 
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-green-500 data-[state=active]:to-green-600 data-[state=active]:text-white rounded-lg transition-all"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Listing
            </TabsTrigger>
            <TabsTrigger 
              value="listings"
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-green-500 data-[state=active]:to-green-600 data-[state=active]:text-white rounded-lg transition-all"
            >
              <Package className="h-4 w-4 mr-2" />
              My Listings
            </TabsTrigger>
            <TabsTrigger 
              value="notifications"
              className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-green-500 data-[state=active]:to-green-600 data-[state=active]:text-white rounded-lg transition-all"
            >
              <Bell className="h-4 w-4 mr-2" />
              Notifications
            </TabsTrigger>
          </TabsList>

          {/* Create Listing Tab */}
          <TabsContent value="create">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-green-50 to-blue-50 border-b border-gray-100">
                <CardTitle className="flex items-center space-x-2 text-2xl">
                  <Plus className="h-6 w-6 text-green-600" />
                  <span>Create New Listing</span>
                </CardTitle>
                <CardDescription className="text-base">
                  List your construction waste materials with AI-powered quality assessment
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* Listing Type Selector */}
                  <div className="space-y-3">
                    <Label htmlFor="listingType" className="text-base">What are you listing?</Label>
                    <Select 
                      value={formData.listingType} 
                      onValueChange={(value: 'waste' | 'surplus') => {
                        setFormData(prev => ({
                          ...prev,
                          listingType: value,
                          wasteType: '',
                          surplusItem: ''
                        }));
                      }}
                    >
                      <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors">
                        <SelectValue placeholder="Select listing type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="waste">Waste Materials (Discarded items like furniture, fixtures)</SelectItem>
                        <SelectItem value="surplus">Surplus Materials (Leftover construction materials like cement, steel, bricks)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Conditional field based on listing type */}
                    {formData.listingType === 'waste' ? (
                      <div className="space-y-3">
                        <Label htmlFor="wasteType" className="text-base">Waste Material Type</Label>
                        <Select value={formData.wasteType} onValueChange={(value) => handleInputChange('wasteType', value)}>
                          <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors">
                            <SelectValue placeholder="Select waste material" />
                          </SelectTrigger>
                          <SelectContent>
                            {getAllWasteItemNames().map((item) => (
                              <SelectItem key={item} value={item}>
                                {item}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Label htmlFor="surplusItem" className="text-base">Surplus Item</Label>
                        <Select value={formData.surplusItem} onValueChange={(value) => handleInputChange('surplusItem', value)}>
                          <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors">
                            <SelectValue placeholder="Select surplus item" />
                          </SelectTrigger>
                          <SelectContent>
                            {SURPLUS_MATERIALS.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {componentMaterials.length > 0 && (
                          <div className="mt-3 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200">
                            <p className="text-sm mb-2">
                              <strong>Component Materials:</strong>
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {componentMaterials.map((material, idx) => (
                                <Badge key={idx} variant="secondary" className="bg-blue-500 text-white">
                                  {material}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="space-y-3">
                      <Label htmlFor="sellerName" className="text-base">Seller Name</Label>
                      <Input
                        id="sellerName"
                        value={formData.sellerName}
                        onChange={(e) => handleInputChange('sellerName', e.target.value)}
                        className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors"
                        required
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="quantity" className="text-base">Quantity (units/kg)</Label>
                      <Input
                        id="quantity"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={formData.quantity}
                        onChange={(e) => handleInputChange('quantity', e.target.value)}
                        className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors"
                        required
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Label htmlFor="manufacturingDate" className="text-base">Date of Manufacturing</Label>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-4 w-4 text-gray-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              <p className="text-sm">Used by AI to assess quality — newer manufacturing with poor image quality may get downgraded.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                      <Input
                        id="manufacturingDate"
                        type="date"
                        value={formData.manufacturingDate}
                        onChange={(e) => handleInputChange('manufacturingDate', e.target.value)}
                        className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors"
                        required
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="price" className="text-base">Price (₹)</Label>
                      <Input
                        id="price"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => handleInputChange('price', e.target.value)}
                        className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors"
                        required
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="location" className="text-base">Location (State)</Label>
                      <Select value={formData.location} onValueChange={(value) => handleInputChange('location', value)}>
                        <SelectTrigger className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors">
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
                      <Label htmlFor="city" className="text-base">City</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        placeholder="Enter city"
                        className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors"
                        required
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="dateOfPurchase" className="text-base">Date of Purchase</Label>
                      <Input
                        id="dateOfPurchase"
                        type="date"
                        value={formData.dateOfPurchase}
                        onChange={(e) => handleInputChange('dateOfPurchase', e.target.value)}
                        className="h-12 border-2 border-gray-200 focus:border-green-500 transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="description" className="text-base">Description (Optional)</Label>
                    <Textarea
                      id="description"
                      placeholder="Add any additional details about the materials..."
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      className="min-h-[100px] border-2 border-gray-200 focus:border-green-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="image" className="text-base">Upload Image</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center hover:border-green-500 transition-colors bg-gradient-to-br from-gray-50 to-green-50">
                      <input
                        id="image"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <label htmlFor="image" className="cursor-pointer">
                        <div className="bg-green-100 w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center">
                          <Upload className="h-8 w-8 text-green-600" />
                        </div>
                        <p className="text-gray-700">
                          {selectedImage ? selectedImage.name : 'Click to upload an image'}
                        </p>
                        <p className="text-sm text-green-600 mt-2">
                          💡 Tip: Clear, well-lit images improve AI quality score
                        </p>
                      </label>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border-2 border-blue-200">
                      <p className="text-sm text-blue-900 mb-2">
                        <strong>🤖 AI Quality Assessment:</strong> Your image will be analyzed by Google Gemini AI to assess material condition.
                      </p>
                      <p className="text-sm text-blue-800">
                        The AI evaluates: visual wear, surface damage, structural integrity, and cleanliness. Combined with age-based rules for accurate quality scoring.
                      </p>
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={loading} 
                    className="w-full h-14 text-base bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all"
                  >
                    {loading ? 'Creating Listing...' : 'Create Listing'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Listings Tab */}
          <TabsContent value="listings">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-100">
                <CardTitle className="text-2xl">My Listings</CardTitle>
                <CardDescription className="text-base">
                  Manage your construction waste listings and inventory
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                {listings.filter(l => l.status === 'active' || l.status === 'deleted').length === 0 ? (
                  <div className="text-center py-16">
                    <div className="bg-gray-100 w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center">
                      <Package className="h-12 w-12 text-gray-400" />
                    </div>
                    <p className="text-gray-600 text-lg">No listings yet</p>
                    <p className="text-gray-500 mt-2">Create your first listing to get started!</p>
                    <Button 
                      onClick={() => setActiveTab('create')}
                      className="mt-6 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create Listing
                    </Button>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {listings.filter(l => l.status === 'active' || l.status === 'deleted').map((listing) => (
                      <Card 
                        key={listing.id} 
                        className={`overflow-hidden hover:shadow-xl transition-all border-2 ${
                          listing.status === 'deleted' 
                            ? 'opacity-60 bg-gray-50 border-gray-300' 
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                      >
                        <div className="relative">
                          {listing.imageUrl && (
                            <div className="h-56 bg-gray-200 overflow-hidden">
                              <img
                                src={listing.imageUrl}
                                alt={listing.listingType === 'surplus' ? listing.surplusItem : listing.wasteType}
                                className={`w-full h-full object-cover hover:scale-105 transition-transform ${listing.status === 'deleted' ? 'grayscale' : ''}`}
                              />
                            </div>
                          )}
                          {/* Delete button - only show for active listings */}
                          {listing.status === 'active' && (
                            <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="destructive"
                                size="sm"
                                className="absolute top-3 right-3 h-10 w-10 p-0 shadow-lg hover:scale-110 transition-transform"
                              >
                                <Trash2 className="h-5 w-5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Listing</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this listing? It will be hidden from buyers.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteListing(listing.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                          )}
                        </div>
                        
                        <CardContent className="p-5">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <h3 className="text-xl text-gray-900">
                                {listing.listingType === 'surplus' ? listing.surplusItem : listing.wasteType}
                              </h3>
                              {listing.listingType === 'surplus' && listing.componentMaterials && listing.componentMaterials.length > 0 && (
                                <div className="mt-3 p-3 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg">
                                  <p className="text-xs text-blue-700 mb-2 flex items-center gap-1">
                                    <Package className="h-3 w-3" />
                                    Contains Materials:
                                  </p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {listing.componentMaterials.map((material: string, idx: number) => (
                                      <Badge key={idx} variant="outline" className="text-xs bg-blue-500 text-white border-blue-600">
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
                          
                          {/* Quality Assessment Reasons - Always Show */}
                          <div className="mb-4 p-3 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Info className="h-4 w-4 text-green-600" />
                              <span className="text-xs text-green-900">Quality Assessment</span>
                            </div>
                            {(() => {
                              // Use manufacturing date if available, otherwise use creation date or fallback
                              const dateToUse = listing.manufacturingDate || listing.createdAt || new Date().toISOString();
                              const assessment = generateQualityReasons(dateToUse, listing.quality);
                              return (
                                <div className="space-y-2 text-xs text-gray-700">
                                  <div className="flex gap-2">
                                    <span className="text-green-600 shrink-0">1.</span>
                                    <span>{assessment.reasons[0]}</span>
                                  </div>
                                  <div className="flex gap-2">
                                    <span className="text-green-600 shrink-0">2.</span>
                                    <span>{assessment.reasons[1]}</span>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                          
                          <div className="space-y-3 text-sm text-gray-600 mb-4">
                            <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                              <div className="flex items-center space-x-2">
                                <Package className="h-5 w-5 text-green-600" />
                                <span>
                                  {listing.remainingQuantity !== undefined ? 
                                    `${listing.remainingQuantity}/${listing.quantity} units remaining` :
                                    `${listing.quantity} units`
                                  }
                                </span>
                              </div>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 text-xs hover:bg-green-100">
                                    <Edit className="h-3 w-3 mr-1" />
                                    Update
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Update Stock</DialogTitle>
                                    <DialogDescription>
                                      Update the remaining quantity for {listing.listingType === 'surplus' ? listing.surplusItem : listing.wasteType}
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="py-4">
                                    <Label htmlFor="new-quantity">New Quantity</Label>
                                    <Input
                                      id="new-quantity"
                                      type="number"
                                      min="0"
                                      max={listing.quantity}
                                      defaultValue={listing.remainingQuantity || listing.quantity}
                                      onChange={(e) => setEditingStock({
                                        id: listing.id,
                                        quantity: parseInt(e.target.value)
                                      })}
                                    />
                                  </div>
                                  <DialogFooter>
                                    <Button
                                      onClick={() => {
                                        if (editingStock) {
                                          updateStock(editingStock.id, editingStock.quantity);
                                        }
                                      }}
                                      className="bg-gradient-to-r from-green-500 to-green-600"
                                    >
                                      Update Stock
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            </div>
                            
                            {listing.remainingQuantity === 0 && (
                              <Badge variant="destructive" className="text-xs w-full justify-center py-1">
                                Out of Stock
                              </Badge>
                            )}
                            
                            <div className="flex items-center space-x-2 bg-green-50 p-3 rounded-lg">
                              <IndianRupee className="h-5 w-5 text-green-600" />
                              <span>₹{listing.price}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4" />
                              <span>{listing.city ? `${listing.city}, ${listing.location}` : listing.location}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="h-4 w-4" />
                              <span>{new Date(listing.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                            <Badge 
                              variant={listing.status === 'active' ? 'default' : 'secondary'}
                              className={listing.status === 'active' ? 'bg-green-500' : ''}
                            >
                              {listing.status}
                            </Badge>
                            {listing.status === 'deleted' && (
                              <Badge variant="destructive" className="bg-red-600">
                                DELETED
                              </Badge>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card className="border-0 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-gray-100">
                <CardTitle className="flex items-center space-x-2 text-2xl">
                  <Bell className="h-6 w-6 text-purple-600" />
                  <span>Notifications</span>
                </CardTitle>
                <CardDescription className="text-base">
                  Stay updated on your sales and activities
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                {notifications.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="bg-purple-100 w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center">
                      <Bell className="h-12 w-12 text-purple-400" />
                    </div>
                    <p className="text-gray-600 text-lg">No notifications yet</p>
                    <p className="text-gray-500 mt-2">You'll see updates about your sales here</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-5 rounded-xl border-2 transition-all hover:shadow-md ${
                          notification.read 
                            ? 'bg-gray-50 border-gray-200' 
                            : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-300 shadow-sm'
                        }`}
                      >
                        <p className="text-sm text-gray-800">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
