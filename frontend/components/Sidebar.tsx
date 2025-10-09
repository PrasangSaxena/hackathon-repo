import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Store, 
  ShoppingCart, 
  Leaf, 
  Settings, 
  Info,
  User,
  ChevronUp,
  UserPlus,
  LogOut,
  DollarSign,
  Home,
  Recycle
} from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { supabase } from '../utils/supabase/client';

interface SidebarProps {
  user: any;
  currentView: 'dashboard' | 'seller' | 'buyer' | 'carbon-report' | 'settings' | 'about' | 'financials' | 'home';
  onNavigate: (view: 'dashboard' | 'seller' | 'buyer' | 'carbon-report' | 'settings' | 'about' | 'financials' | 'home') => void;
  onAddAccount: () => void;
}

export function Sidebar({ user, currentView, onNavigate, onAddAccount }: SidebarProps) {
  const [userName, setUserName] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'seller', label: 'Sell', icon: Store },
    { id: 'buyer', label: 'Buy', icon: ShoppingCart },
    { id: 'carbon-report', label: 'Carbon Emission Report', icon: Leaf },
    { id: 'financials', label: 'Financials', icon: DollarSign },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'about', label: 'About us', icon: Info },
  ];

  useEffect(() => {
    fetchUserName();
  }, [user]);

  const fetchUserName = async () => {
    // First try to get name from user_metadata
    if (user?.user_metadata?.name) {
      setUserName(user.user_metadata.name);
      return;
    }

    // Then try profiles table
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

      if (data && data.full_name) {
        setUserName(data.full_name);
      } else {
        // Final fallback to email username
        setUserName(user?.email?.split('@')[0] || 'User');
      }
    } catch (error) {
      // Fallback to email username
      setUserName(user?.email?.split('@')[0] || 'User');
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const userEmail = user?.email || '';

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo Section */}
      <div className="p-6 flex items-center space-x-3">
        <div className="bg-green-500 rounded-lg w-10 h-10 flex items-center justify-center">
          <Recycle className="text-white h-6 w-6" />
        </div>
        <span className="text-xl text-gray-900">SafaiSaathi</span>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id as any)}
              className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200
                ${isActive 
                  ? 'bg-green-50 text-green-600' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <Icon className="h-5 w-5" />
              <span className="text-sm">{item.label}</span>
              {isActive && (
                <div className="ml-auto w-2 h-2 bg-green-600 rounded-full"></div>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Profile Section */}
      <div className="p-4 border-t border-gray-200">
        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <button className="w-full flex items-center space-x-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <Avatar className="h-10 w-10 bg-green-500">
                <AvatarFallback className="bg-green-500 text-white">
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 text-left">
                <p className="text-sm text-gray-900 truncate">Welcome,</p>
                <p className="text-xs text-gray-600 truncate">{userName || 'Loading...'}</p>
              </div>
              <ChevronUp className="h-4 w-4 text-gray-600" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={onAddAccount}>
              <UserPlus className="mr-2 h-4 w-4" />
              <span>Add Account</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="text-red-600 focus:text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
