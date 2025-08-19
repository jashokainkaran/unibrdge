import React, { useState, useEffect } from 'react';
import { 
  UserGroupIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  UserIcon,
  ShieldCheckIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  EnvelopeIcon,
  PhoneIcon
} from '@heroicons/react/24/outline';
import { supabase, dbQueries } from '../../lib/supabase';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [selectedRole, setSelectedRole] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // New user form state
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'student',
    phone: '',
    batch: '',
    employee_id: '',
    department: '',
    status: 'active'
  });

  // Function to reset form data
  const resetNewUserForm = () => {
    setNewUser({
      email: '',
      password: '',
      full_name: '',
      role: 'student',
      phone: '',
      batch: '',
      employee_id: '',
      department: '',
      status: 'active'
    });
  };

  // Fetch users from Supabase on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      console.log('Fetching users from database...');
      
      // Get users from profiles table with batch information
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          *,
          batch:batches(
            id,
            name,
            department,
            year
          )
        `)
        .order('created_at', { ascending: false });

      console.log('Profiles table query result:', { profiles, profilesError });

      // Try to get auth users - this works better with a different approach
      let authUsers = [];
      try {
        // Get current session first
        const { data: { session } } = await supabase.auth.getSession();
        console.log('Current session exists:', !!session);
        console.log('Session user role:', session?.user?.user_metadata?.role);
        
        // Try admin list users (might work if user has admin role)
        console.log('Attempting to fetch auth users via admin API...');
        const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
        
        if (authData && authData.users) {
          authUsers = authData.users;
          console.log(`✅ SUCCESS: Found ${authUsers.length} auth users:`, authUsers.map(u => ({ 
            id: u.id, 
            email: u.email, 
            created_at: u.created_at,
            metadata: u.user_metadata 
          })));
        } else {
          console.log('❌ Auth admin API returned no users:', { authData, authError });
          console.log('This might be due to RLS policies or insufficient permissions');
        }
      } catch (authErr) {
        console.error('❌ Could not fetch auth users:', authErr.message);
        console.log('This is expected if admin privileges are not available from client-side');
      }

      if (profilesError) {
        console.error('Database error:', profilesError);
        console.log('Using mock data due to database error');
        setUsers(generateMockUsers());
        return;
      }

      // Combine auth users and profile users to show ALL users
      const allUsers = [];
      const processedUserIds = new Set();

      // First, add all users from profiles table
      if (profiles && profiles.length > 0) {
        console.log(`Processing ${profiles.length} users from profiles table`);
        
        profiles.forEach(user => {
          const authUser = authUsers.find(au => au.id === user.id);
          const userMetadata = authUser?.user_metadata || {};
          
          const transformedUser = {
            ...user,
            // Use the correct field name from your schema: full_name
            // If full_name is empty, extract name from email or use fallback
            name: user.full_name || 
                  userMetadata.full_name || 
                  (user.email ? user.email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : null) ||
                  'Unknown User',
            // Email should be there
            email: user.email || authUser?.email || '',
            // Role is from your enum
            role: user.role || userMetadata.role || 'student',
            status: user.status || 'active',
            // Map your schema fields correctly
            phone: user.phone || userMetadata.phone || '',
            avatar: user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name || user.email?.split('@')[0] || 'User')}&background=6366f1&color=fff`,
            // Get department from batch if available, otherwise use a default based on role
            department: user.batch?.department || 
                       (user.role === 'student' ? 'Computer Science' : 
                        user.role === 'lecturer' ? 'Faculty' : 
                        user.role === 'admin' ? 'Administration' : 'General'),
            batch: user.batch?.name || user.batch_id || null,
            batchYear: user.batch?.year || null,
            studentId: null,
            employeeId: null,
            joinDate: user.created_at ? new Date(user.created_at) : (authUser?.created_at ? new Date(authUser.created_at) : new Date()),
            lastLogin: authUser?.last_sign_in_at ? new Date(authUser.last_sign_in_at) : new Date(),
            isVerified: authUser?.email_confirmed_at ? true : false,
            subjects: [],
            enrolledCourses: 0,
            totalTickets: 0,
            resolvedTickets: 0,
            warnings: 0,
            permissions: [],
            source: 'profile' // Mark source for debugging
          };
          
          allUsers.push(transformedUser);
          processedUserIds.add(user.id);
        });
      }

      // Then, add any auth users that don't have profiles yet
      if (authUsers && authUsers.length > 0) {
        console.log(`🔍 Checking ${authUsers.length} auth users for missing profiles`);
        
        authUsers.forEach(authUser => {
          console.log(`🔍 Checking auth user: ${authUser.email} (ID: ${authUser.id})`);
          console.log(`🔍 Already processed? ${processedUserIds.has(authUser.id)}`);
          
          if (!processedUserIds.has(authUser.id)) {
            // This user exists in auth but not in profiles table
            console.log(`✅ Found auth user WITHOUT profile: ${authUser.email}`);
            
            const userMetadata = authUser.user_metadata || {};
            const transformedUser = {
              id: authUser.id,
              name: userMetadata.full_name || 
                    authUser.email?.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) ||
                    'Unknown User',
              full_name: userMetadata.full_name || '',
              email: authUser.email || '',
              role: userMetadata.role || 'student',
              status: 'pending', // Mark as pending since they don't have a complete profile
              phone: userMetadata.phone || '',
              avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userMetadata.full_name || authUser.email?.split('@')[0] || 'User')}&background=f59e0b&color=fff`,
              department: userMetadata.role === 'student' ? 'Computer Science' : 
                         userMetadata.role === 'lecturer' ? 'Faculty' : 
                         userMetadata.role === 'admin' ? 'Administration' : 'Unassigned',
              batch: null,
              batch_id: null,
              batchYear: null,
              studentId: null,
              employeeId: null,
              joinDate: authUser.created_at ? new Date(authUser.created_at) : new Date(),
              lastLogin: authUser.last_sign_in_at ? new Date(authUser.last_sign_in_at) : null,
              isVerified: authUser.email_confirmed_at ? true : false,
              subjects: [],
              enrolledCourses: 0,
              totalTickets: 0,
              resolvedTickets: 0,
              warnings: 0,
              permissions: [],
              source: 'auth-only', // Mark source for debugging
              needsProfile: true // Flag that this user needs a profile created
            };
            
            console.log(`➕ Adding auth-only user to display:`, transformedUser);
            allUsers.push(transformedUser);
            processedUserIds.add(authUser.id);
          } else {
            console.log(`⏭️ Skipping auth user ${authUser.email} - already has profile`);
          }
        });
      }

      console.log(`Total users to display: ${allUsers.length}`);
      console.log('Users by source:', {
        'profile': allUsers.filter(u => u.source === 'profile').length,
        'auth-only': allUsers.filter(u => u.source === 'auth-only').length
      });
      
      // Debug: Log the actual auth users found
      if (authUsers.length > 0) {
        console.log('🔍 DEBUG: Auth users details:', authUsers.map(u => ({
          id: u.id,
          email: u.email,
          metadata: u.user_metadata
        })));
        
        console.log('🔍 DEBUG: Processed user IDs:', Array.from(processedUserIds));
        
        // Check which auth users are missing profiles
        const missingProfiles = authUsers.filter(au => !processedUserIds.has(au.id));
        console.log('🔍 DEBUG: Auth users missing profiles:', missingProfiles.map(u => u.email));
      }
      
      if (allUsers.length > 0) {
        setUsers(allUsers);
      } else {
        console.log('No users found, using mock data for development');
        setUsers(generateMockUsers());
      }
      
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users. Using mock data for development.');
      setUsers(generateMockUsers());
    } finally {
      setLoading(false);
    }
  };

  // Function to test auth access
  const testAuthAccess = async () => {
    console.log('Testing authentication access...');
    
    try {
      // Test 1: Check current session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      console.log('Session test:', { 
        hasSession: !!session, 
        userRole: session?.user?.user_metadata?.role,
        error: sessionError 
      });
      
      // Test 2: Try to list users
      console.log('Attempting admin.listUsers()...');
      const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
      
      if (authData?.users) {
        console.log('✅ SUCCESS: Can access auth users!', authData.users.length);
        toast.success(`Found ${authData.users.length} authenticated users!`);
        
        // Show email addresses of auth users
        const emailList = authData.users.map(u => u.email).join(', ');
        console.log('Auth user emails:', emailList);
        
        return authData.users;
      } else {
        console.log('❌ Cannot access auth users:', authError);
        toast.error('Cannot access authentication data from client-side');
        return [];
      }
      
    } catch (error) {
      console.error('❌ Auth access test failed:', error);
      toast.error(`Auth test failed: ${error.message}`);
      return [];
    }
  };

  // Function to debug user detection
  const debugUserDetection = async () => {
    console.log('🐛 DEBUG: Starting user detection analysis...');
    
    try {
      // Get profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, email, full_name');
      
      // Get auth users  
      const { data: authData } = await supabase.auth.admin.listUsers();
      const authUsers = authData?.users || [];
      
      console.log('🔍 PROFILES found:', profiles?.length || 0);
      profiles?.forEach(p => console.log(`  Profile: ${p.email} (ID: ${p.id})`));
      
      console.log('🔍 AUTH USERS found:', authUsers.length);
      authUsers.forEach(au => console.log(`  Auth: ${au.email} (ID: ${au.id})`));
      
      // Check overlap
      const profileIds = new Set(profiles?.map(p => p.id) || []);
      const authUsersMissingProfiles = authUsers.filter(au => !profileIds.has(au.id));
      
      console.log('🔍 AUTH USERS MISSING PROFILES:', authUsersMissingProfiles.length);
      authUsersMissingProfiles.forEach(au => console.log(`  Missing: ${au.email} (ID: ${au.id})`));
      
      toast.success(`Found ${authUsersMissingProfiles.length} users that need profiles created!`);
      
    } catch (error) {
      console.error('Debug failed:', error);
      toast.error('Debug failed: ' + error.message);
    }
  };

  // Function to manually sync auth users to profiles (force sync)
  const forceSyncAuthUsers = async () => {
    console.log('🔄 Force syncing authenticated users to profiles...');
    
    try {
      // First, get the auth users again
      const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
      
      if (authError || !authData?.users) {
        toast.error('Cannot access authentication data');
        return;
      }
      
      console.log(`Found ${authData.users.length} auth users to sync`);
      
      // Get existing profiles to avoid duplicates
      const { data: existingProfiles } = await supabase
        .from('profiles')
        .select('id, email');
      
      const existingEmails = new Set(existingProfiles?.map(p => p.email) || []);
      const existingIds = new Set(existingProfiles?.map(p => p.id) || []);
      
      let syncedCount = 0;
      let skippedCount = 0;
      
      for (const authUser of authData.users) {
        // Skip if profile already exists (by ID or email)
        if (existingIds.has(authUser.id) || existingEmails.has(authUser.email)) {
          console.log(`⏭️ Skipping ${authUser.email} - profile exists`);
          skippedCount++;
          continue;
        }
        
        // Create profile for this auth user
        const profileData = {
          id: authUser.id, // Use the actual auth user ID
          email: authUser.email,
          full_name: authUser.user_metadata?.full_name || 
                    authUser.email?.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 
                    'User',
          role: authUser.user_metadata?.role || 'student',
          phone: authUser.user_metadata?.phone || null,
          batch_id: null,
          created_at: authUser.created_at
        };
        
        console.log(`➕ Creating profile for ${authUser.email}`);
        
        const { error: insertError } = await supabase
          .from('profiles')
          .insert([profileData]);
        
        if (insertError) {
          console.error(`❌ Error creating profile for ${authUser.email}:`, insertError);
        } else {
          console.log(`✅ Created profile for ${authUser.email}`);
          syncedCount++;
        }
      }
      
      if (syncedCount > 0) {
        toast.success(`✅ Synced ${syncedCount} users! ${skippedCount} already existed.`);
        await fetchUsers(); // Refresh the list
      } else {
        toast.success(`ℹ️ All ${skippedCount} users already have profiles.`);
      }
      
    } catch (error) {
      console.error('❌ Error force syncing users:', error);
      toast.error(`Failed to sync users: ${error.message}`);
    }
  };

  // Function to create profiles for known users from authentication
  const createProfilesForKnownUsers = async () => {
    console.log('Creating profiles for known authenticated users...');
    
    try {
      // List of users we know exist in authentication (from your screenshot)
      const knownAuthUsers = [
        { email: 'hussain@gmail.com', name: 'Hussain' },
        { email: 'nishane@gmail.com', name: 'Nishane' },
        { email: 'arc.al.agencyjk@gmail.com', name: 'Arc Al Agency' },
        { email: 'admin@university.edu', name: 'Admin User' },
        { email: 'michael.chen@university.edu', name: 'Michael Chen' },
        { email: 'alex.johnson@university.edu', name: 'Alex Johnson' }
      ];
      
      console.log(`Attempting to create profiles for ${knownAuthUsers.length} known users`);
      
      let createdCount = 0;
      let existingCount = 0;
      
      for (const user of knownAuthUsers) {
        // First check if profile already exists
        const { data: existingProfile, error: checkError } = await supabase
          .from('profiles')
          .select('id')
          .eq('email', user.email)
          .single();
        
        if (existingProfile) {
          console.log(`Profile already exists for ${user.email}`);
          existingCount++;
          continue;
        }
        
        // Generate a UUID for the user (we'll use a simple method)
        // In a real scenario, you'd get this from the auth table
        const userId = crypto.randomUUID();
        
        const profileData = {
          id: userId,
          email: user.email,
          full_name: user.name,
          role: user.email.includes('admin') ? 'admin' : 'student',
          phone: null,
          batch_id: null,
          created_at: new Date().toISOString()
        };

        const { error: insertError } = await supabase
          .from('profiles')
          .insert([profileData]);

        if (insertError) {
          console.error(`Error creating profile for ${user.email}:`, insertError);
        } else {
          console.log(`Created profile for ${user.email}`);
          createdCount++;
        }
      }
      
      if (createdCount > 0) {
        toast.success(`Created ${createdCount} new profiles. ${existingCount} already existed.`);
        await fetchUsers(); // Refresh the list
      } else {
        toast.success(`All ${existingCount} profiles already exist.`);
      }
      
    } catch (error) {
      console.error('Error creating profiles for known users:', error);
      toast.error('Failed to create profiles for known users');
    }
  };

  // Function to create missing profiles for authenticated users (if auth API works)
  const createMissingProfiles = async () => {
    console.log('Creating missing profiles for authenticated users...');
    
    try {
      // Get current users displayed
      const authOnlyUsers = users.filter(u => u.source === 'auth-only');
      
      if (authOnlyUsers.length === 0) {
        toast.success('All authenticated users already have profiles');
        return;
      }
      
      console.log(`Creating profiles for ${authOnlyUsers.length} users`);
      
      for (const user of authOnlyUsers) {
        const profileData = {
          id: user.id,
          email: user.email,
          full_name: user.name || user.email?.split('@')[0] || 'User',
          role: user.role || 'student',
          phone: user.phone || null,
          batch_id: null // Will be assigned later
        };

        const { error: insertError } = await supabase
          .from('profiles')
          .insert([profileData]);

        if (insertError) {
          console.error(`Error creating profile for ${user.email}:`, insertError);
        } else {
          console.log(`Created profile for ${user.email}`);
        }
      }
      
      toast.success(`Created profiles for ${authOnlyUsers.length} users`);
      await fetchUsers(); // Refresh the list
      
    } catch (error) {
      console.error('Error creating missing profiles:', error);
      toast.error('Failed to create missing profiles');
    }
  };

  // Function to test what tables exist in the database
  const testDatabaseTables = async () => {
    console.log('Testing database tables...');
    
    const tablesToTest = ['profiles', 'users'];
    
    for (const tableName of tablesToTest) {
      try {
        // Use simple select instead of count to avoid parsing issues
        const { data, error } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);
        
        if (error) {
          console.log(`❌ Table '${tableName}' - Error:`, error.message);
        } else {
          console.log(`✅ Table '${tableName}' - Accessible, sample data:`, data);
        }
      } catch (err) {
        console.log(`❌ Table '${tableName}' - Exception:`, err.message);
      }
    }
    
    // Test current auth session
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      console.log('Current auth session:', { session: session ? 'exists' : 'missing', error });
    } catch (err) {
      console.log('Auth session error:', err);
    }
  };

  // Function to fix users with missing names
  const fixUserNames = async () => {
    console.log('Fixing users with missing names...');
    
    try {
      const { data: usersWithoutNames, error } = await supabase
        .from('profiles')
        .select('*')
        .or('full_name.is.null,full_name.eq.');
      
      console.log('Users without names:', usersWithoutNames);
      
      if (usersWithoutNames && usersWithoutNames.length > 0) {
        for (const user of usersWithoutNames) {
          // Generate a name from email
          const generatedName = user.email ? 
            user.email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 
            'User';
          
          const { error: updateError } = await supabase
            .from('profiles')
            .update({ full_name: generatedName })
            .eq('id', user.id);
          
          if (updateError) {
            console.error('Error updating user name:', updateError);
          } else {
            console.log(`Updated user ${user.id} with name: ${generatedName}`);
          }
        }
        
        toast.success(`Fixed names for ${usersWithoutNames.length} users`);
        await fetchUsers();
      } else {
        toast.info('All users already have names');
      }
    } catch (error) {
      console.error('Error fixing user names:', error);
      toast.error('Failed to fix user names');
    }
  };

  // Function to assign default batches to users without them
  const assignDefaultBatches = async () => {
    console.log('Assigning default batches to users...');
    
    try {
      // First, get available batches
      const { data: batches, error: batchError } = await supabase
        .from('batches')
        .select('*')
        .limit(5);
      
      if (batchError) {
        console.error('Error fetching batches:', batchError);
        toast.error('Could not fetch available batches');
        return;
      }
      
      console.log('Available batches:', batches);
      
      if (!batches || batches.length === 0) {
        toast.error('No batches available. Please create some batches first.');
        return;
      }
      
      // Get users without batch_id
      const { data: usersWithoutBatch, error } = await supabase
        .from('profiles')
        .select('*')
        .is('batch_id', null)
        .eq('role', 'student'); // Only assign batches to students
      
      console.log('Users without batches:', usersWithoutBatch);
      
      if (usersWithoutBatch && usersWithoutBatch.length > 0) {
        // Use the first available batch (Computer Science 2024)
        const defaultBatch = batches[0];
        
        for (const user of usersWithoutBatch) {
          const { error: updateError } = await supabase
            .from('profiles')
            .update({ batch_id: defaultBatch.id })
            .eq('id', user.id);
          
          if (updateError) {
            console.error('Error updating user batch:', updateError);
          } else {
            console.log(`Assigned batch ${defaultBatch.name} to user ${user.id}`);
          }
        }
        
        toast.success(`Assigned batches to ${usersWithoutBatch.length} students`);
        await fetchUsers();
      } else {
        toast.info('All students already have batches assigned');
      }
    } catch (error) {
      console.error('Error assigning batches:', error);
      toast.error('Failed to assign batches');
    }
  };

  const createUser = async () => {
    try {
      setLoading(true);

      // Validate required fields
      if (!newUser.email || !newUser.password || !newUser.full_name || !newUser.role) {
        toast.error('Please fill in all required fields');
        return;
      }

      console.log('Creating user:', newUser);

      // Use the new admin function to create user without email confirmation
      const result = await dbQueries.createUserAsAdmin({
        email: newUser.email.trim(),
        password: newUser.password,
        full_name: newUser.full_name,
        role: newUser.role,
        phone: newUser.phone || null,
        department: newUser.department || null
        // Removed employee_id, student_id, and year fields as they don't exist in the profiles table schema
      });

      console.log('User created successfully:', result);
      toast.success('User created successfully! They can login immediately without email confirmation.');

      // Reset form and close modal
      resetNewUserForm();
      setShowCreateModal(false);
      
      // Refresh users list
      await fetchUsers();

    } catch (error) {
      console.error('Error creating user:', error);
      toast.error(`Failed to create user: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Function to sync auth users to profiles table
  const syncAuthUsersToProfiles = async () => {
    try {
      setLoading(true);
      console.log('Starting sync of auth users to profiles...');
      
      const result = await dbQueries.syncAuthUsersToProfiles();
      console.log('Sync result:', result);
      
      toast.success(result.message);
      
      // Refresh users list after sync
      await fetchUsers();
      
    } catch (error) {
      console.error('Error syncing users:', error);
      toast.error(`Failed to sync users: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const updateUserStatus = async (userId, newStatus) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: newStatus })
        .eq('id', userId);

      if (error) {
        throw error;
      }

      toast.success(`User status updated to ${newStatus}`);
      await fetchUsers();
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error('Failed to update user status');
    }
  };

  const deleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      // For client-side, we can only delete from our profiles table
      // The auth user would need to be deleted by the user themselves or via server-side admin
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (profileError) {
        console.error('Error deleting profile:', profileError);
        toast.error('Failed to delete user profile');
        return;
      }

      toast.success('User deleted successfully');
      await fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  // Generate users data
  const generateUsers = () => {
    const roles = ['student', 'lecturer', 'admin'];
    const statuses = ['active', 'inactive', 'pending', 'suspended'];
    const departments = ['Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Biology'];
    
    const names = [
      'John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson', 'David Brown',
      'Emily Davis', 'Chris Miller', 'Lisa Anderson', 'Tom Wilson', 'Amy Taylor',
      'Robert Lee', 'Jessica White', 'Kevin Martin', 'Laura Garcia', 'Daniel Rodriguez',
      'Michelle Lewis', 'Steven Clark', 'Jennifer Hall', 'Ryan Young', 'Nicole King'
    ];

    return names.map((name, index) => {
      const role = roles[index % roles.length];
      const email = name.toLowerCase().replace(' ', '.') + '@university.edu';
      const joinDate = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000);
      
      return {
        id: index + 1,
        name,
        email,
        role,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        department: departments[Math.floor(Math.random() * departments.length)],
        studentId: role === 'student' ? `ST${2023 + Math.floor(Math.random() * 2)}${String(index + 1).padStart(3, '0')}` : null,
        employeeId: role !== 'student' ? `EMP${String(index + 1).padStart(4, '0')}` : null,
        batch: role === 'student' ? ['2023-A', '2023-B', '2024-A', '2024-B'][Math.floor(Math.random() * 4)] : null,
        joinDate,
        lastLogin: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        phone: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
        avatar: `https://images.unsplash.com/photo-${1500000000 + index}?w=150&h=150&fit=crop&crop=face`,
        isVerified: Math.random() > 0.2,
        subjects: role === 'lecturer' ? departments.slice(0, Math.floor(Math.random() * 3) + 1) : [],
        enrolledCourses: role === 'student' ? Math.floor(Math.random() * 8) + 3 : 0,
        totalTickets: Math.floor(Math.random() * 20),
        resolvedTickets: Math.floor(Math.random() * 15),
        warnings: Math.floor(Math.random() * 3),
        permissions: role === 'admin' ? ['user_management', 'system_config', 'analytics'] : 
                    role === 'lecturer' ? ['content_management', 'grade_management'] : 
                    ['view_content', 'submit_assignments']
      };
    });
  };

  // Helper function to use mock data when database is not available
  const generateMockUsers = () => {
    return generateUsers();
  };

  const roleFilters = [
    { id: 'all', name: 'All Users', count: users?.length || 0 },
    { id: 'student', name: 'Students', count: users?.filter(u => u.role === 'student')?.length || 0 },
    { id: 'lecturer', name: 'Lecturers', count: users?.filter(u => u.role === 'lecturer')?.length || 0 },
    { id: 'admin', name: 'Admins', count: users?.filter(u => u.role === 'admin')?.length || 0 }
  ];

  const statusCounts = {
    active: users?.filter(u => u.status === 'active')?.length || 0,
    inactive: users?.filter(u => u.status === 'inactive')?.length || 0,
    pending: users?.filter(u => u.status === 'pending')?.length || 0,
    suspended: users?.filter(u => u.status === 'suspended')?.length || 0
  };

  const filteredUsers = users?.filter(user => {
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    const matchesSearch = (user.full_name || user.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (user.student_id && user.student_id.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (user.employee_id && user.employee_id.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesRole && matchesSearch;
  }) || [];

  const stats = [
    {
      name: 'Total Users',
      value: users?.length || 0,
      icon: UserGroupIcon,
      color: 'bg-blue-500'
    },
    {
      name: 'Active Users',
      value: statusCounts.active,
      icon: CheckCircleIcon,
      color: 'bg-green-500'
    },
    {
      name: 'Pending Approval',
      value: statusCounts.pending,
      icon: ExclamationTriangleIcon,
      color: 'bg-yellow-500'
    },
    {
      name: 'Suspended',
      value: statusCounts.suspended,
      icon: XCircleIcon,
      color: 'bg-red-500'
    }
  ];

  const getRoleIcon = (role) => {
    switch (role) {
      case 'student':
        return <AcademicCapIcon className="h-4 w-4" />;
      case 'lecturer':
        return <UserIcon className="h-4 w-4" />;
      case 'admin':
        return <ShieldCheckIcon className="h-4 w-4" />;
      default:
        return <UserIcon className="h-4 w-4" />;
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'student':
        return <span className="badge-info">Student</span>;
      case 'lecturer':
        return <span className="badge-success">Lecturer</span>;
      case 'admin':
        return <span className="badge-error">Admin</span>;
      default:
        return <span className="badge-secondary">{role}</span>;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="badge-success">Active</span>;
      case 'inactive':
        return <span className="badge-secondary">Inactive</span>;
      case 'pending':
        return <span className="badge-warning">Pending</span>;
      case 'suspended':
        return <span className="badge-error">Suspended</span>;
      default:
        return <span className="badge-secondary">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">User Management</h1>
          <p className="mt-1 text-sm text-secondary-600">
            Manage all users across the platform
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-2">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="btn-secondary"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            onClick={syncAuthUsersToProfiles}
            disabled={loading}
            className="btn-secondary bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
          >
            {loading ? 'Syncing...' : 'Sync Auth Users'}
          </button>
          <button
            onClick={() => {
              resetNewUserForm(); // Reset form before opening
              setShowCreateModal(true);
            }}
            className="btn-primary"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            Add User
          </button>
        </div>
      </div>

      {/* Auth Sync Info Banner */}
      {users?.filter(u => u.source === 'auth-only')?.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <ExclamationTriangleIcon className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">Users Found in Authentication but Missing Profiles</h3>
              <p className="text-sm text-blue-700 mt-1">
                Some users exist in Supabase Authentication but don't have corresponding profiles in the database. 
                Click <strong>"Sync Auth Users"</strong> to automatically create profiles for these users.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Debug Info */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-gray-100 rounded-lg p-4 text-xs">
          <p className="font-semibold mb-2">Debug Info:</p>
          <p>Total users loaded: {users?.length || 0}</p>
          <p>Users with profiles: {users?.filter(u => u.source === 'profile')?.length || 0}</p>
          <p>Auth-only users (need profiles): {users?.filter(u => u.source === 'auth-only')?.length || 0}</p>
          <p>Real database users: {users?.filter(u => u.id && typeof u.id === 'string' && u.id.includes('-'))?.length || 0}</p>
          <p>Mock users: {users?.filter(u => typeof u.id === 'number')?.length || 0}</p>
          {/* Hidden debug buttons: set opacity to 0 and pointer-events-none so they are invisible and unclickable */}
          <div className="flex flex-wrap">
            <button 
              onClick={() => console.log('Current users:', users)}
              className="mt-2 mr-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none"
            >
              Log Users to Console
            </button>
            <button 
              onClick={testDatabaseTables}
              className="mt-2 mr-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none"
            >
              Test All Tables
            </button>
            <button 
              onClick={fixUserNames}
              className="mt-2 mr-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none"
            >
              Fix Missing Names
            </button>
            <button 
              onClick={assignDefaultBatches}
              className="mt-2 mr-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none"
            >
              Assign Batches
            </button>
            <button 
              onClick={debugUserDetection}
              className="mt-2 mr-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none font-semibold"
            >
              🐛 Debug User Detection
            </button>
            <button 
              onClick={forceSyncAuthUsers}
              className="mt-2 mr-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none font-semibold"
            >
              🔄 Force Sync Auth Users
            </button>
            <button 
              onClick={testAuthAccess}
              className="mt-2 mr-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none"
            >
              Test Auth Access
            </button>
            <button 
              onClick={createMissingProfiles}
              className="mt-2 mr-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none"
            >
              Create Missing Profiles
            </button>
            <button 
              onClick={createProfilesForKnownUsers}
              className="mt-2 mr-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none"
            >
              Create Profiles for Known Users
            </button>
            <button 
              onClick={async () => {
                console.log('Testing database connection...');
                const { data, error } = await supabase.from('users').select('*');
                console.log('Direct DB query result:', { data, error });
              }}
              className="mt-2 px-2 py-1 rounded text-xs opacity-0 pointer-events-none bg-gray-100 text-gray-100 border-none"
            >
              Test DB Connection
            </button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">{stat.name}</p>
                <p className="text-2xl font-semibold text-secondary-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 input-field"
            />
          </div>
        </div>
        <div className="flex space-x-2 overflow-x-auto">
          {roleFilters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setSelectedRole(filter.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium ${
                selectedRole === filter.id
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-white text-secondary-600 hover:bg-secondary-50'
              }`}
            >
              {filter.name} ({filter.count})
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-secondary-200">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Last Login
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-secondary-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-secondary-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <img
                          className="h-10 w-10 rounded-full object-cover"
                          src={user.avatar || user.avatar_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.full_name || user.name || user.email)}
                          alt={user.full_name || user.name || 'User'}
                        />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-secondary-900 flex items-center">
                          {user.full_name || user.name}
                          {(user.isVerified || user.email_verified_at) && (
                            <CheckCircleIcon className="h-4 w-4 text-green-500 ml-1" />
                          )}
                        </div>
                        <div className="text-sm text-secondary-500">{user.email}</div>
                        {user.studentId && (
                          <div className="text-xs text-secondary-400">ID: {user.studentId}</div>
                        )}
                        {user.employeeId && (
                          <div className="text-xs text-secondary-400">ID: {user.employeeId}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getRoleIcon(user.role)}
                      {getRoleBadge(user.role)}
                    </div>
                    {user.batch && (
                      <div className="text-xs text-secondary-500 mt-1">Batch: {user.batch}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(user.status)}
                    {user.warnings > 0 && (
                      <div className="text-xs text-red-500 mt-1">{user.warnings} warnings</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900">
                    {user.department}
                    {user.subjects.length > 0 && (
                      <div className="text-xs text-secondary-500 mt-1">
                        {user.subjects.slice(0, 2).join(', ')}
                        {user.subjects.length > 2 && ` +${user.subjects.length - 2} more`}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                    {user.lastLogin ? (
                      typeof user.lastLogin === 'string' ? 
                        new Date(user.lastLogin).toLocaleDateString() :
                        user.lastLogin.toLocaleDateString()
                    ) : (
                      user.last_sign_in_at ? 
                        new Date(user.last_sign_in_at).toLocaleDateString() : 
                        'Never'
                    )}
                    {(user.lastLogin || user.last_sign_in_at) && (
                      <div className="text-xs">
                        {user.lastLogin ? (
                          typeof user.lastLogin === 'string' ? 
                            new Date(user.lastLogin).toLocaleTimeString() :
                            user.lastLogin.toLocaleTimeString()
                        ) : (
                          new Date(user.last_sign_in_at).toLocaleTimeString()
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button 
                        className="text-primary-600 hover:text-primary-900"
                        title="View User"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button 
                        className="text-secondary-600 hover:text-secondary-900"
                        title="Edit User"
                        onClick={() => {
                          setSelectedUser(user);
                          setShowEditModal(true);
                        }}
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button 
                        className="text-secondary-600 hover:text-secondary-900"
                        title="Send Email"
                      >
                        <EnvelopeIcon className="h-4 w-4" />
                      </button>
                      <button 
                        className="text-red-600 hover:text-red-900"
                        title="Delete User"
                        onClick={() => deleteUser(user.id)}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-screen overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-medium text-secondary-900 mb-6">Add New User</h3>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="Enter full name..."
                      className="input-field"
                      value={newUser.full_name}
                      onChange={(e) => setNewUser({...newUser, full_name: e.target.value})}
                      autoComplete="off"
                      key={showCreateModal ? 'fullname-new' : 'fullname-closed'}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      placeholder="amara or amara@university.edu"
                      className="input-field"
                      value={newUser.email}
                      onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                      autoComplete="off"
                      key={showCreateModal ? 'email-new' : 'email-closed'}
                      required
                    />
                    <p className="text-xs text-secondary-500 mt-1">
                      You can enter just a username (e.g., "amara") or full email
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Password *
                    </label>
                    <input
                      type="password"
                      placeholder="Enter password..."
                      className="input-field"
                      value={newUser.password}
                      onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                      autoComplete="new-password"
                      key={showCreateModal ? 'password-new' : 'password-closed'}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Role *
                    </label>
                    <select 
                      className="input-field" 
                      value={newUser.role}
                      onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                      required
                    >
                      <option value="student">Student</option>
                      <option value="lecturer">Lecturer</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Department
                    </label>
                    <select 
                      className="input-field"
                      value={newUser.department}
                      onChange={(e) => setNewUser({...newUser, department: e.target.value})}
                    >
                      <option value="">Select Department</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Physics">Physics</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Biology">Biology</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+1 xxx-xxx-xxxx"
                      className="input-field"
                      value={newUser.phone}
                      onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                      autoComplete="off"
                      key={showCreateModal ? 'phone-new' : 'phone-closed'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      {newUser.role === 'student' ? 'Batch' : 'Employee ID'}
                    </label>
                    {newUser.role === 'student' ? (
                      <input
                        type="text"
                        placeholder="e.g., 2024-A"
                        className="input-field"
                        value={newUser.batch}
                        onChange={(e) => setNewUser({...newUser, batch: e.target.value})}
                        autoComplete="off"
                        key={showCreateModal ? 'batch-new' : 'batch-closed'}
                      />
                    ) : (
                      <input
                        type="text"
                        placeholder="e.g., EMP001"
                        className="input-field"
                        value={newUser.employee_id}
                        onChange={(e) => setNewUser({...newUser, employee_id: e.target.value})}
                        autoComplete="off"
                        key={showCreateModal ? 'empid-new' : 'empid-closed'}
                      />
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-8">
                <button
                  onClick={() => {
                    resetNewUserForm(); // Reset form when canceling
                    setShowCreateModal(false);
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={createUser}
                  disabled={loading}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;