import React, { useState, useEffect } from 'react';
import { supabase } from './utils/supabase/client';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { MainDashboard } from './components/MainDashboard';
import { SellerDashboard } from './components/SellerDashboard';
import { BuyerDashboard } from './components/BuyerDashboard';
import { CarbonReportDashboard } from './components/CarbonReportDashboard';
import { UserSettings } from './components/UserSettings';
import { AboutUs } from './components/AboutUs';
import { Profile } from './components/Profile';
import { Sidebar } from './components/Sidebar';
import { RightSidebar } from './components/RightSidebar';
import { FinancialsDashboard } from './components/FinancialsDashboard';
import { StoredAccount } from './components/AccountSwitcher';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import { LogOut } from 'lucide-react';
import { Button } from './components/ui/button';

type UserRole = 'seller' | 'buyer' | null;
type ViewType = 'dashboard' | 'seller' | 'buyer' | 'carbon-report' | 'settings' | 'about' | 'profile' | 'financials' | 'home';
type LandingView = 'landing' | 'login';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [landingView, setLandingView] = useState<LandingView>('landing');

  useEffect(() => {
    // Check if we're returning from adding an account
    const addingAccount = sessionStorage.getItem('adding_account');
    if (addingAccount) {
      setIsAddingAccount(true);
      sessionStorage.removeItem('adding_account');
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && isAddingAccount) {
        // New account logged in - save it
        saveNewAccount(session);
        setIsAddingAccount(false);
        toast.success('New account added successfully!');
      }
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      // If user signs out, redirect to landing page
      if (!session && _event === 'SIGNED_OUT') {
        setLandingView('landing');
      }
    });

    return () => subscription.unsubscribe();
  }, [isAddingAccount]);

  const saveNewAccount = (newSession: any) => {
    try {
      const stored = localStorage.getItem('safai_saathi_accounts');
      const accounts: StoredAccount[] = stored ? JSON.parse(stored) : [];
      
      // Check if account already exists
      const existingAccount = accounts.find(
        acc => acc.userId === newSession.user.id
      );

      if (!existingAccount) {
        const newAccount: StoredAccount = {
          userId: newSession.user.id,
          email: newSession.user.email || '',
          name: newSession.user.user_metadata?.name || newSession.user.email?.split('@')[0] || 'User',
          session: newSession,
          addedAt: new Date().toISOString(),
        };
        accounts.push(newAccount);
        localStorage.setItem('safai_saathi_accounts', JSON.stringify(accounts));
      }
    } catch (error) {
      console.error('Error saving new account:', error);
    }
  };

  const handleSwitchAccount = async (account: StoredAccount) => {
    try {
      setLoading(true);
      
      // Sign out current user
      await supabase.auth.signOut();
      
      // Set the new session
      const { data, error } = await supabase.auth.setSession({
        access_token: account.session.access_token,
        refresh_token: account.session.refresh_token,
      });

      if (error) {
        console.error('Error switching account:', error);
        toast.error('Failed to switch account. Please try logging in again.');
        
        // Remove invalid account
        removeStoredAccount(account.userId);
        
        // Reload to get a fresh session
        window.location.reload();
      } else {
        setSession(data.session);
        setCurrentView('dashboard');
        setUserRole(null);
        toast.success(`Switched to ${account.name}'s account`);
      }
    } catch (error) {
      console.error('Error switching account:', error);
      toast.error('Failed to switch account');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAccount = async () => {
    try {
      // Mark that we're adding an account
      sessionStorage.setItem('adding_account', 'true');
      
      // Sign out current user
      await supabase.auth.signOut();
      
      toast.info('Please log in with another account');
    } catch (error) {
      console.error('Error adding account:', error);
      toast.error('Failed to add account');
      sessionStorage.removeItem('adding_account');
    }
  };

  const removeStoredAccount = (userId: string) => {
    try {
      const stored = localStorage.getItem('safai_saathi_accounts');
      if (stored) {
        const accounts: StoredAccount[] = JSON.parse(stored);
        const updatedAccounts = accounts.filter(acc => acc.userId !== userId);
        localStorage.setItem('safai_saathi_accounts', JSON.stringify(updatedAccounts));
      }
    } catch (error) {
      console.error('Error removing account:', error);
    }
  };

  const handleRoleSelection = (role: UserRole | 'carbon-report') => {
    if (role === 'carbon-report') {
      setCurrentView('carbon-report');
      setUserRole(null);
    } else {
      setUserRole(role);
      setCurrentView(role === 'seller' ? 'seller' : 'buyer');
    }
  };

  const handleNavigate = (view: ViewType) => {
    if (view === 'home') {
      // Return to landing page (keeping user logged in)
      setLandingView('landing');
      return;
    }
    
    setCurrentView(view);
    if (view === 'seller') {
      setUserRole('seller');
    } else if (view === 'buyer') {
      setUserRole('buyer');
    } else {
      setUserRole(null);
    }
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setUserRole(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  const handleLandingNavigate = (section: 'home' | 'dashboard' | 'about' | 'carbon-report' | 'account') => {
    if (section === 'home') {
      setLandingView('landing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (section === 'about') {
      // Handled by smooth scroll in LandingPage component
      return;
    } else if (section === 'dashboard') {
      // If user is logged in, go directly to dashboard
      if (session) {
        setCurrentView('dashboard');
        // Clear landing view to show the app
        setLandingView('login'); // Use 'login' as non-landing state
      } else {
        setLandingView('login');
        toast.info('Please log in to access the dashboard');
      }
    } else if (section === 'carbon-report') {
      // If user is logged in, go directly to carbon report
      if (session) {
        setCurrentView('carbon-report');
        // Clear landing view to show the app
        setLandingView('login'); // Use 'login' as non-landing state
      } else {
        setLandingView('login');
        toast.info('Please log in to access carbon emission reports');
      }
    } else if (section === 'account') {
      // If already logged in, go to dashboard, otherwise show login
      if (session) {
        setCurrentView('dashboard');
        // Clear landing view to show the app
        setLandingView('login'); // Use 'login' as non-landing state
      } else {
        setLandingView('login');
      }
    }
  };

  // Show landing page or login page when user is not in the app
  if (landingView === 'landing' || !session) {
    return (
      <div className="min-h-screen bg-white">
        {landingView === 'landing' ? (
          <LandingPage 
            onNavigate={handleLandingNavigate}
            session={session}
            user={session?.user}
          />
        ) : (
          <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
            <LoginPage 
              supabase={supabase}
              onBackToLanding={() => setLandingView('landing')}
            />
          </div>
        )}
        <Toaster />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-green-50 to-blue-50 overflow-hidden">
      <Sidebar 
        user={session.user}
        currentView={currentView}
        onNavigate={handleNavigate}
        onAddAccount={handleAddAccount}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Main content area */}
        <div className="flex-1 overflow-auto">
          {currentView === 'dashboard' && (
            <MainDashboard 
              user={session.user} 
              onRoleSelect={handleRoleSelection}
              onSignOut={() => supabase.auth.signOut()}
            />
          )}
          
          {currentView === 'seller' && (
            <SellerDashboard 
              user={session.user}
              accessToken={session.access_token}
              onBack={handleBackToDashboard}
            />
          )}
          
          {currentView === 'buyer' && (
            <BuyerDashboard 
              user={session.user}
              accessToken={session.access_token}
              onBack={handleBackToDashboard}
            />
          )}

          {currentView === 'carbon-report' && (
            <CarbonReportDashboard 
              user={session.user}
              accessToken={session.access_token}
              onBack={handleBackToDashboard}
            />
          )}

          {currentView === 'settings' && (
            <UserSettings 
              user={session.user}
              onBack={handleBackToDashboard}
            />
          )}

          {currentView === 'about' && (
            <AboutUs user={session.user} />
          )}

          {currentView === 'profile' && (
            <Profile 
              user={session.user}
              onBack={handleBackToDashboard}
            />
          )}

          {currentView === 'financials' && (
            <FinancialsDashboard 
              user={session.user}
              accessToken={session.access_token}
              onBack={handleBackToDashboard}
            />
          )}
        </div>
      </div>

      <RightSidebar 
        user={session.user}
        session={session}
        onNavigateToProfile={() => handleNavigate('profile')}
        onNavigateToFinancials={() => handleNavigate('financials')}
        onSwitchAccount={handleSwitchAccount}
        onAddAccount={handleAddAccount}
        onRemoveAccount={removeStoredAccount}
      />
      
      <Toaster />
    </div>
  );
}