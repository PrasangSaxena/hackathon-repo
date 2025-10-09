import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabase/client';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Bell, ArrowDownLeft, ArrowUpRight, User, ChevronRight, ChevronLeft } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';


interface Transaction {
  id: string;
  orderNumber: string;
  type: 'purchase' | 'sale';
  title: string;
  source: string;
  amount: number;
  itemCount?: number;
  quantity?: number;
  createdAt: string;
  direction: 'in' | 'out';
}

interface Notification {
  id: string;
  message: string;
  type: 'purchase' | 'stock' | 'system';
  read: boolean;
  createdAt: string;
}

interface RightSidebarProps {
  user: any;
  session?: any;
  onNavigateToProfile: () => void;
  onNavigateToFinancials: () => void;
  onSwitchAccount?: (account: any) => void;
  onAddAccount?: () => void;
  onRemoveAccount?: (userId: string) => void;
}

export function RightSidebar({ 
  user, 
  session,
  onNavigateToProfile, 
  onNavigateToFinancials,
  onSwitchAccount,
  onAddAccount,
  onRemoveAccount
}: RightSidebarProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [userId, setUserId] = useState('');
  const [userName, setUserName] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [accessToken, setAccessToken] = useState<string>('');

  useEffect(() => {
    // Get access token from session
    const getAccessToken = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        setAccessToken(session.access_token);
      }
    };
    getAccessToken();

    // Generate a display user ID from the actual user ID
    const generateDisplayId = (id: string) => {
      // Create a numeric ID from the UUID for display purposes
      const numericPart = id.replace(/[^0-9]/g, '').slice(0, 9);
      return `ID ${numericPart.slice(0, 3)} ${numericPart.slice(3, 6)} ${numericPart.slice(6, 9)}`;
    };

    if (user?.id) {
      setUserId(generateDisplayId(user.id));
      // Fetch user profile to get the full name
      fetchUserProfile();
    }

    // Fetch notifications
    fetchNotifications();

    // Poll for updates every 30 seconds instead of real-time subscriptions
    // (since orders are stored in KV store, not in a database table)
    const intervalId = setInterval(() => {
      if (accessToken) {
        fetchTransactions();
      }
      fetchNotifications();
    }, 30000); // 30 seconds

    // Cleanup interval on unmount
    return () => {
      clearInterval(intervalId);
    };
  }, [user]);

  // Refetch transactions when access token becomes available
  useEffect(() => {
    if (accessToken) {
      fetchTransactions();
    }
  }, [accessToken]);

  const fetchUserProfile = async () => {
    try {
      console.log('Fetching profile for user ID:', user.id);
      
      // First try to get name from user_metadata
      if (user?.user_metadata?.name) {
        console.log('Using name from user_metadata:', user.user_metadata.name);
        setUserName(user.user_metadata.name);
        return;
      }

      // Then try profiles table
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

      console.log('Profile data:', data);
      console.log('Profile error:', error);

      if (data && data.full_name) {
        console.log('Setting username to:', data.full_name);
        setUserName(data.full_name);
      } else {
        // Final fallback to email username
        const fallbackName = user?.email?.split('@')[0] || 'User';
        console.log('Using fallback username:', fallbackName);
        setUserName(fallbackName);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      // Always fallback to metadata or email
      setUserName(user?.user_metadata?.name || user?.email?.split('@')[0] || 'User');
    }
  };

  const fetchNotifications = async () => {
    try {
      if (!accessToken) {
        console.log('Access token not available for fetching notifications');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/notifications`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const notifications = data.notifications || [];
        
        // Add a welcome notification if no other notifications
        if (notifications.length === 0) {
          notifications.push({
            id: 'welcome',
            message: 'Welcome to SafaiSaathi! Start buying or selling construction materials.',
            type: 'system',
            read: true,
            createdAt: new Date().toISOString()
          });
        }

        // Keep only the 10 most recent notifications
        const recentNotifications = notifications.slice(0, 10);
        setNotifications(recentNotifications);
        setUnreadCount(recentNotifications.filter((n: Notification) => !n.read).length);
      } else {
        console.error('Failed to fetch notifications:', response.status);
        // Show welcome notification on error
        setNotifications([{
          id: 'welcome',
          message: 'Welcome to SafaiSaathi! Start buying or selling construction materials.',
          type: 'system',
          read: true,
          createdAt: new Date().toISOString()
        }]);
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Show welcome notification on error
      setNotifications([{
        id: 'welcome',
        message: 'Welcome to SafaiSaathi! Start buying or selling construction materials.',
        type: 'system',
        read: true,
        createdAt: new Date().toISOString()
      }]);
      setUnreadCount(0);
    }
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const fetchTransactions = async () => {
    try {
      console.log('Fetching transactions for user:', user.id);
      
      // Wait for access token to be available
      if (!accessToken) {
        console.log('Access token not yet available, skipping transactions fetch');
        return;
      }
      
      // Fetch all transactions (both purchases and sales)
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b9b02172/transactions`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        console.error('Failed to fetch transactions');
        setTransactions([]);
        return;
      }

      const data = await response.json();
      console.log('Transactions data:', data);

      if (data.transactions && data.transactions.length > 0) {
        // Take only the most recent 6 transactions
        setTransactions(data.transactions.slice(0, 6));
      } else {
        // No transactions found - show empty state
        console.log('No transactions found');
        setTransactions([]);
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      // Show empty state on error
      setTransactions([]);
    }
  };



  return (
    <div className={`bg-white border-l border-gray-200 flex flex-col h-full transition-all duration-300 relative ${
      isCollapsed ? 'w-12' : 'w-80'
    }`}>
      {/* Collapse/Expand Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -left-3 top-6 z-10 bg-white border border-gray-200 rounded-full p-1 shadow-md hover:shadow-lg hover:bg-gray-50 transition-all"
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {isCollapsed ? (
          <ChevronLeft className="h-4 w-4 text-gray-600" />
        ) : (
          <ChevronRight className="h-4 w-4 text-gray-600" />
        )}
      </button>

      {!isCollapsed && (
        <>
      {/* User Profile Section */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onNavigateToProfile}
            className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
          >
            <Avatar className="h-10 w-10">
              <AvatarImage src={user?.user_metadata?.avatar_url} />
              <AvatarFallback className="bg-indigo-100 text-indigo-700">
                <User className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <span className="text-indigo-700">{userName || 'Loading...'}</span>
          </button>

          {/* Notification Bell */}
          <button 
            onClick={() => setNotificationOpen(!notificationOpen)}
            className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Bell className="h-5 w-5 text-gray-600" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>
        </div>

        {/* Notification Dropdown - Pushes content down */}
        {notificationOpen && (
          <div className="mb-4 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h4 className="text-sm text-gray-900">Notifications</h4>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-6 text-center">
                  <Bell className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-xs text-gray-400">No notifications</p>
                </div>
              ) : (
                <div>
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${
                        !notification.read ? 'bg-blue-50/30' : ''
                      }`}
                      onClick={() => !notification.read && markAsRead(notification.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                          !notification.read ? 'bg-blue-500' : 'bg-gray-300'
                        }`}></div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-700">{notification.message}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(notification.createdAt).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* User ID Card */}
        <div className="relative rounded-2xl p-5 bg-gradient-to-br from-pink-400 via-purple-400 to-blue-400 text-white overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute top-4 right-4 w-16 h-16 bg-white/20 rounded-full"></div>
          <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-white/10 rounded-full"></div>
          
          <div className="relative z-10">
            <p className="text-white/90 text-sm">User ID</p>
            <p className="text-xl mt-2">{userId}</p>
          </div>
        </div>
      </div>

      {/* Transactions Section */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="px-6 py-4 flex items-center justify-between">
          <h3 className="text-indigo-900">Last Transaction</h3>
          <Button 
            variant="ghost" 
            className="text-orange-500 hover:text-orange-600 hover:bg-orange-50 px-2 h-auto"
            onClick={onNavigateToFinancials}
          >
            See All
          </Button>
        </div>

        <ScrollArea className="flex-1 px-6">
          <div className="space-y-3 pb-6">
            {transactions.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <ArrowDownLeft className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500 text-sm mb-1">No transactions yet</p>
                <p className="text-gray-400 text-xs">Your transactions will appear here</p>
              </div>
            ) : (
              transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  {/* Icon */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      transaction.direction === 'in'
                        ? 'bg-green-500'
                        : 'bg-pink-500'
                    }`}
                  >
                    {transaction.direction === 'in' ? (
                      <ArrowDownLeft className="h-5 w-5 text-white" />
                    ) : (
                      <ArrowUpRight className="h-5 w-5 text-white" />
                    )}
                  </div>

                  {/* Transaction Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-indigo-900 truncate">{transaction.title}</p>
                    <p className="text-gray-400 text-sm truncate">{transaction.orderNumber}</p>
                  </div>

                  {/* Amount and Date */}
                  <div className="text-right">
                    <p className={`${
                      transaction.direction === 'in' 
                        ? 'text-green-600' 
                        : 'text-pink-600'
                    }`}>
                      {transaction.direction === 'in' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                    </p>
                    <p className="text-gray-400 text-xs">
                      {new Date(transaction.createdAt).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'short'
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
        </>
      )}
    </div>
  );
}
