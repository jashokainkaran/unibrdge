import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, dbQueries } from '../lib/supabase';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    // Initialize authentication immediately
    const initializeAuth = () => {
      console.log('Initializing authentication...');
      
      // Check for demo user first - this should be instant
      const demoUser = localStorage.getItem('unibridge_demo_user');
      if (demoUser) {
        try {
          const parsedDemoUser = JSON.parse(demoUser);
          console.log('Found demo user, restoring session immediately:', parsedDemoUser.email);
          setUser(parsedDemoUser);
          setIsLoading(false);
          return;
        } catch (error) {
          console.log('Invalid demo user data, clearing');
          localStorage.removeItem('unibridge_demo_user');
        }
      }

      // Only check Supabase if no demo user
      checkSupabaseSession();
    };

    const checkSupabaseSession = async () => {
      try {
        console.log('Checking for Supabase session...');
        
        const sessionPromise = supabase.auth.getSession();
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Session timeout')), 2000)
        );
        
        const { data: { session }, error } = await Promise.race([sessionPromise, timeoutPromise]);
        
        if (error || !session?.user) {
          console.log('No Supabase session found');
          setUser(null);
          setIsLoading(false);
          return;
        }
        
        console.log('Found Supabase session, loading profile');
        await loadUserProfile(session.user);
        setSession(session);
      } catch (error) {
        console.log('Session check failed:', error);
        setUser(null);
        setIsLoading(false);
      }
    };

    // Start initialization
    initializeAuth();

    // Auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state change:', event);
      
      // Don't interfere if demo user is active
      const demoUser = localStorage.getItem('unibridge_demo_user');
      if (demoUser && event !== 'SIGNED_OUT') {
        console.log('Demo user active, ignoring auth state change');
        return;
      }
      
      setSession(session);
      
      // Only auto-load profile for session restoration, not for new logins
      // New logins will be handled by the login function with role validation
      if (session?.user && event === 'TOKEN_REFRESHED') {
        console.log('Token refreshed, reloading profile');
        localStorage.removeItem('unibridge_demo_user');
        await loadUserProfile(session.user);
      } else if (event === 'SIGNED_OUT' && !demoUser) {
        console.log('Signed out, clearing user');
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (authUser) => {
    try {
      console.log('Loading user profile for:', authUser.email);
      
      const profilePromise = dbQueries.getUser(authUser.id);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Profile timeout')), 2000)
      );
      
      const profile = await Promise.race([profilePromise, timeoutPromise]);
      
      const userProfile = {
        id: authUser.id,
        email: authUser.email,
        ...profile
      };
      setUser(userProfile);
      console.log('Loaded user profile:', userProfile);
    } catch (error) {
      console.error('Error loading profile, using basic profile:', error);
      
      const basicProfile = {
        id: authUser.id,
        email: authUser.email,
        full_name: authUser.user_metadata?.full_name || authUser.email.split('@')[0],
        role: authUser.user_metadata?.role || 'student',
        avatar_url: authUser.user_metadata?.avatar_url || null,
        created_at: authUser.created_at
      };
      
      setUser(basicProfile);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password, selectedRole = null) => {
    setIsLoading(true);
    
    try {
      console.log('Attempting login for:', email);
      
      // Check for demo credentials
      const demoCredentials = {
        'alex.johnson@university.edu': 'student',
        'sarah.martinez@university.edu': 'lecturer', 
        'michael.chen@university.edu': 'admin'
      };
      
      if (demoCredentials[email] && password === 'demo123') {
        const actualRole = demoCredentials[email];
        
        if (selectedRole && selectedRole !== actualRole) {
          const errorMessage = `Role mismatch! This account is a ${actualRole}, but you selected ${selectedRole}.`;
          toast.error(errorMessage);
          return { success: false, error: errorMessage };
        }
        
        return await demoLogin(actualRole);
      }
      
      // Regular Supabase login
      const loginPromise = supabase.auth.signInWithPassword({ email, password });
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Login timeout')), 10000)
      );
      
      const { data, error } = await Promise.race([loginPromise, timeoutPromise]);

      if (error) {
        console.error('Login error:', error);
        if (error.message.includes('Invalid login credentials')) {
          toast.error('Invalid email or password. Try demo accounts.');
        } else {
          toast.error(error.message);
        }
        throw error;
      }

      if (data.user) {
        console.log('Login successful, checking role...');
        let userProfile;
        try {
          userProfile = await dbQueries.getUser(data.user.id);
        } catch (profileError) {
          userProfile = {
            role: data.user.user_metadata?.role || 'student',
            full_name: data.user.user_metadata?.full_name || data.user.email.split('@')[0],
            email: data.user.email
          };
        }
        
        // Validate role BEFORE setting user state
        if (selectedRole && selectedRole !== userProfile.role) {
          const errorMessage = `Role mismatch! This account is a ${userProfile.role}, but you selected ${selectedRole}.`;
          console.log('Role validation failed, signing out...');
          toast.error(errorMessage);
          await supabase.auth.signOut();
          return { success: false, error: errorMessage };
        }
        
        // Only load user profile if role validation passes
        console.log('Role validation passed, setting user...');
        await loadUserProfile(data.user);
      }
      
      toast.success('Successfully logged in!');
      return { success: true, user: data.user };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email, password, userData) => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData,
          emailRedirectTo: window.location.origin
        }
      });

      if (error) throw error;

      if (data.user) {
        try {
          await supabase
            .from('profiles')
            .insert([{
              id: data.user.id,
              email: data.user.email,
              ...userData,
              created_at: new Date().toISOString()
            }]);
        } catch (dbError) {
          console.warn('Could not create profile:', dbError);
        }
      }

      toast.success('Account created successfully! You can now login.');
      return { success: true, user: data.user, requiresConfirmation: false };
    } catch (error) {
      console.error('Sign up error:', error);
      toast.error(error.message || 'Sign up failed');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const demoLogin = async (role) => {
    setIsLoading(true);
    
    try {
      const demoUsers = {
        student: {
          id: 'demo-student-001',
          email: 'alex.johnson@university.edu',
          full_name: 'Alex Johnson',
          role: 'student',
          department: 'Computer Science',
          year: '2024',
          student_id: 'CS2024001',
          avatar_url: null,
          created_at: new Date().toISOString()
        },
        lecturer: {
          id: 'demo-lecturer-001',
          email: 'sarah.martinez@university.edu',
          full_name: 'Sarah Martinez',
          role: 'lecturer',
          department: 'Computer Science',
          employee_id: 'EMPLECTURER001',
          avatar_url: null,
          created_at: new Date().toISOString()
        },
        admin: {
          id: 'demo-admin-001',
          email: 'michael.chen@university.edu',
          full_name: 'Michael Chen',
          role: 'admin',
          department: 'Administration',
          employee_id: 'EMPADMIN001',
          avatar_url: null,
          created_at: new Date().toISOString()
        }
      };

      const demoUser = demoUsers[role];
      setUser(demoUser);
      
      localStorage.setItem('unibridge_demo_user', JSON.stringify(demoUser));
      
      toast.success(`Demo ${role} login successful!`);
      return { success: true, user: demoUser };
    } catch (error) {
      console.error('Demo login error:', error);
      toast.error('Demo login failed');
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      
      console.log('Logging out...');
      
      const demoUser = localStorage.getItem('unibridge_demo_user');
      if (demoUser) {
        localStorage.removeItem('unibridge_demo_user');
        setUser(null);
        setSession(null);
        toast.success('Successfully logged out!');
        return;
      }

      localStorage.removeItem('unibridge_demo_user');
      
      const logoutPromise = supabase.auth.signOut();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Logout timeout')), 5000)
      );
      
      const { error } = await Promise.race([logoutPromise, timeoutPromise]);
      
      if (error && !error.message.includes('timeout')) {
        throw error;
      }
      
      setSession(null);
      setUser(null);
      
      toast.success('Successfully logged out!');
    } catch (error) {
      console.error('Logout error:', error);
      setSession(null);
      setUser(null);
      localStorage.clear();
      toast.success('Logged out (forced clear)');
    } finally {
      setIsLoading(false);
    }
  };

  const clearAllCacheAndReload = async () => {
    try {
      console.log('Clearing all cache and reloading...');
      
      localStorage.clear();
      sessionStorage.clear();
      
      await supabase.auth.signOut();
      
      setUser(null);
      setSession(null);
      setIsLoading(false);
      
      toast.success('Cache cleared! Reloading page...');
      
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (error) {
      console.error('Cache clear error:', error);
      toast.error('Error clearing cache, but trying to reload...');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  const value = {
    user,
    session,
    login,
    signUp,
    demoLogin,
    logout,
    clearAllCacheAndReload,
    isLoading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
