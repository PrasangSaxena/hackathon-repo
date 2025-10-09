import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { toast } from 'sonner';
import { ArrowLeft, Mail, Calendar, User, MapPin, Phone, Building } from 'lucide-react';

interface ProfileProps {
  user: any;
  onBack: () => void;
}

export function Profile({ user, onBack }: ProfileProps) {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    city: '',
    company: ''
  });

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      // Check if profiles table doesn't exist (PGRST205) or profile not found (PGRST116)
      if (error && (error.code === 'PGRST205' || error.code === 'PGRST116')) {
        // Table doesn't exist or profile not found - use metadata instead
        console.log('Profiles table not found or profile missing, using user metadata');
        const nameFromMetadata = user?.user_metadata?.name || user?.email?.split('@')[0] || 'User';
        
        // Create a virtual profile from user metadata (don't try to insert)
        const virtualProfile = {
          id: user.id,
          full_name: nameFromMetadata,
          email: user.email,
          phone: '',
          city: '',
          company: '',
          created_at: user.created_at
        };
        
        setProfile(virtualProfile);
        setFormData({
          full_name: virtualProfile.full_name,
          phone: virtualProfile.phone,
          city: virtualProfile.city,
          company: virtualProfile.company
        });
      } else if (error) {
        throw error;
      } else {
        setProfile(data);
        setFormData({
          full_name: data?.full_name || '',
          phone: data?.phone || '',
          city: data?.city || '',
          company: data?.company || ''
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      // Don't show error toast if table doesn't exist - gracefully fallback
      const nameFromMetadata = user?.user_metadata?.name || user?.email?.split('@')[0] || 'User';
      const virtualProfile = {
        id: user.id,
        full_name: nameFromMetadata,
        email: user.email,
        phone: '',
        city: '',
        company: '',
        created_at: user.created_at
      };
      setProfile(virtualProfile);
      setFormData({
        full_name: virtualProfile.full_name,
        phone: virtualProfile.phone,
        city: virtualProfile.city,
        company: virtualProfile.company
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update(formData)
        .eq('id', user.id);

      // If table doesn't exist, show informative message
      if (error && error.code === 'PGRST205') {
        toast.error('Profile table not configured. Please contact administrator to set up database.');
        return;
      }

      if (error) throw error;

      toast.success('Profile updated successfully');
      setEditing(false);
      fetchProfile();
    } catch (error: any) {
      console.error('Error updating profile:', error);
      if (error?.code === 'PGRST205') {
        toast.error('Profile table not configured. Please contact administrator.');
      } else {
        toast.error('Failed to update profile');
      }
    }
  };

  const getUserInitials = () => {
    if (profile?.full_name) {
      const names = profile.full_name.split(' ');
      if (names.length >= 2) {
        return (names[0][0] + names[1][0]).toUpperCase();
      }
      return profile.full_name.slice(0, 2).toUpperCase();
    }
    return user?.email?.slice(0, 2).toUpperCase() || 'US';
  };

  if (loading) {
    return (
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-4xl mx-auto flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4 -ml-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-4xl mb-2">My Profile</h1>
          <p className="text-gray-600">View and manage your personal information</p>
        </div>

        {/* Profile Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={user?.user_metadata?.avatar_url} />
                  <AvatarFallback className="bg-indigo-100 text-indigo-700 text-2xl">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-2xl">{profile?.full_name || 'User'}</CardTitle>
                  <CardDescription className="flex items-center mt-1">
                    <Mail className="h-4 w-4 mr-1" />
                    {user.email}
                  </CardDescription>
                </div>
              </div>
              <div>
                {!editing ? (
                  <Button onClick={() => setEditing(true)}>Edit Profile</Button>
                ) : (
                  <div className="space-x-2">
                    <Button variant="outline" onClick={() => setEditing(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                  </div>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Separator className="mb-6" />
            
            {editing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name</Label>
                    <Input
                      id="full_name"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Enter your phone number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="Enter your city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company">Company</Label>
                    <Input
                      id="company"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="Enter your company name"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm text-gray-500 flex items-center mb-1">
                      <User className="h-4 w-4 mr-1" />
                      Full Name
                    </Label>
                    <p className="text-lg">{profile?.full_name || 'Not provided'}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500 flex items-center mb-1">
                      <Phone className="h-4 w-4 mr-1" />
                      Phone Number
                    </Label>
                    <p className="text-lg">{profile?.phone || 'Not provided'}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm text-gray-500 flex items-center mb-1">
                      <MapPin className="h-4 w-4 mr-1" />
                      City
                    </Label>
                    <p className="text-lg">{profile?.city || 'Not provided'}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-gray-500 flex items-center mb-1">
                      <Building className="h-4 w-4 mr-1" />
                      Company
                    </Label>
                    <p className="text-lg">{profile?.company || 'Not provided'}</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Details about your SafaiSaathi account</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-sm text-gray-500 flex items-center mb-1">
                  <Calendar className="h-4 w-4 mr-1" />
                  Account Created
                </Label>
                <p className="text-lg">{new Date(user.created_at).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
              </div>
              <div>
                <Label className="text-sm text-gray-500 flex items-center mb-1">
                  <Calendar className="h-4 w-4 mr-1" />
                  Last Sign In
                </Label>
                <p className="text-lg">{new Date(user.last_sign_in_at).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
              </div>
            </div>
            <div className="mt-6">
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                ✅ Account Verified
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}