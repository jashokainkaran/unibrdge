import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://dfgcsjnpvpjdvkgseqln.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM2MTcyMzEsImV4cCI6MjA2OTE5MzIzMX0.USqK0-DB_JC8iNhXgiRkCpibj0PuSZ7H6quS8xQTeE4'

// Service role key for admin operations (you need to get this from Supabase dashboard)
// Go to: Project Settings > API > service_role key
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRmZ2Nzam5wdnBqZHZrZ3NlcWxuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzYxNzIzMSwiZXhwIjoyMDY5MTkzMjMxfQ.2bchXVbhb8G7-If8EUovoj95LIyE02hpMs7oADq8iAA'

// Create singleton instances to avoid multiple GoTrueClient warnings
let supabaseInstance = null;
let supabaseAdminInstance = null;

// Regular Supabase client (singleton)
if (!supabaseInstance) {
  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storageKey: 'unibridge-auth'  // Unique storage key
    },
    db: {
      schema: 'public'
    },
    global: {
      headers: {
        'X-Client-Info': 'unibridge-app'
      }
    },
    realtime: {
      params: {
        eventsPerSecond: 10
      }
    }
  });
}

// Admin client with service role for admin operations (singleton)
if (!supabaseAdminInstance) {
  supabaseAdminInstance = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      storageKey: 'unibridge-admin-auth'  // Unique storage key for admin
    }
  });
}

export const supabase = supabaseInstance;
export const supabaseAdmin = supabaseAdminInstance;

// Test admin client on load
console.log('Service role key configured:', supabaseServiceKey !== 'YOUR_SERVICE_ROLE_KEY_HERE');
console.log('Admin client created:', !!supabaseAdmin);

// Database helper functions
export const dbQueries = {
  // Initialize database tables
  async initializeTables() {
    try {
      console.log('Initializing database tables...');
      
      // Check if batches table exists by trying a simple query
      const { error: testError } = await supabase
        .from('batches')
        .select('id')
        .limit(1);
      
      if (testError && (testError.code === 'PGRST116' || testError.message.includes('does not exist'))) {
        console.log('Batches table does not exist, creating it...');
        
        // Try to create the table using a stored procedure or function
        // Note: This requires the SQL to be run manually in Supabase dashboard
        throw new Error('Batches table does not exist. Please run the SQL setup script in your Supabase dashboard.');
      }
      
      console.log('Database tables initialized successfully');
      return true;
    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  },

  // Users
  async getUser(id) {
    try {
      // Try to get from profiles table first (the actual table being used)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) {
        console.log('Profile not found in profiles table, trying users table:', error);
        
        // Fallback to users table if profiles doesn't work
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('*')
          .eq('id', id)
          .single()
        
        if (userError) {
          console.log('User not found in users table either:', userError);
          throw userError;
        }
        
        return userData;
      }
      
      return data;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  },

  async updateUser(id, updates) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  // Messages
  async getMessages(userId, chatId = null) {
    let query = supabaseAdmin
      .from('messages')
      .select(`
        *,
        sender:sender_id (
          id,
          full_name,
          avatar_url,
          role
        ),
        recipient:recipient_id (
          id,
          full_name,
          avatar_url,
          role
        )
      `)
      .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
      .order('created_at', { ascending: true })

    if (chatId) {
      query = query.eq('chat_id', chatId)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  async sendMessage(senderId, recipientId, content, chatId = null) {
    console.log('Sending message:', { senderId, recipientId, content });
    
    try {
      // Check if we're using demo lecturers (fixed UUIDs starting with f47ac10b)
      const isDemoRecipient = recipientId.startsWith('f47ac10b-58cc-4372-a567');
      const isDemoSender = senderId.startsWith('demo-') || senderId.startsWith('f47ac10b-58cc-4372-a567');
      
      if (isDemoRecipient || isDemoSender) {
        console.log('Demo messaging mode - creating local message');
        
        // For demo messaging, create a local message object that mimics database structure
        const demoMessage = {
          id: crypto.randomUUID(),
          sender_id: senderId,
          recipient_id: recipientId,
          content,
          created_at: new Date().toISOString(),
          sender: {
            id: senderId,
            full_name: senderId.includes('demo-student') ? 'Student User' : 'Demo User',
            avatar_url: null,
            role: senderId.includes('demo-student') ? 'student' : 'user'
          },
          recipient: {
            id: recipientId,
            full_name: recipientId === 'f47ac10b-58cc-4372-a567-0e02b2c3d479' ? 'Logith' : 
                      recipientId === 'f47ac10b-58cc-4372-a567-0e02b2c3d480' ? 'Jacob' : 'Dr. Sarah Martinez',
            avatar_url: null,
            role: 'lecturer'
          }
        };
        
        console.log('Demo message created:', demoMessage);
        return demoMessage;
      }
      
      // For real database users, validate they exist in profiles table first
      console.log('Real database messaging - validating users exist in profiles table...');
      
      // Check if sender exists in profiles table
      const { data: sender, error: senderError } = await supabaseAdmin
        .from('profiles')
        .select('id, full_name, email')
        .eq('id', senderId)
        .single();
        
      if (senderError || !sender) {
        console.log('Sender not found in profiles table, creating sender profile...');
        // Try to create sender profile
        const { data: newSender, error: createSenderError } = await supabaseAdmin
          .from('profiles')
          .insert([{
            id: senderId,
            full_name: 'Student User',
            email: 'student@university.edu',
            role: 'student',
            created_at: new Date().toISOString()
          }])
          .select()
          .single();
          
        if (createSenderError) {
          console.error('Could not create sender profile:', createSenderError);
          throw new Error('Sender profile could not be created in database');
        }
        console.log('Created sender profile:', newSender);
      } else {
        console.log('Sender exists:', sender);
      }
      
      // Check if recipient exists in profiles table
      const { data: recipient, error: recipientError } = await supabaseAdmin
        .from('profiles')
        .select('id, full_name, email')
        .eq('id', recipientId)
        .single();
        
      if (recipientError || !recipient) {
        console.error('Recipient not found in profiles table:', recipientError);
        throw new Error('Selected lecturer does not exist in database. Please refresh and try again.');
      } else {
        console.log('Recipient exists:', recipient);
      }
      
      // Now send the message to the database
      const messageData = {
        sender_id: senderId,
        recipient_id: recipientId,
        content,
        created_at: new Date().toISOString()
      };
      
      // Only add chat_id if it's provided and the column exists
      if (chatId) {
        messageData.chat_id = chatId;
      }
      
      const { data, error } = await supabaseAdmin
        .from('messages')
        .insert([messageData])
        .select(`
          *,
          sender:sender_id (
            id,
            full_name,
            avatar_url,
            role
          ),
          recipient:recipient_id (
            id,
            full_name,
            avatar_url,
            role
          )
        `)
        .single()

      if (error) {
        console.error('Error inserting message:', error);
        throw error;
      }
      
      console.log('Message inserted successfully:', data);
      return data;
      
    } catch (error) {
      console.error('SendMessage error:', error);
      throw error;
    }
  },

  async getConversations(userId) {
    try {
      const { data, error } = await supabaseAdmin
        .from('messages')
        .select(`
          *,
          sender:sender_id (
            id,
            full_name,
            avatar_url,
            role
          ),
          recipient:recipient_id (
            id,
            full_name,
            avatar_url,
            role
          )
        `)
        .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
        .order('created_at', { ascending: false })

      if (error) throw error

      // Group messages by conversation
      const conversations = new Map()
      
      data.forEach(message => {
        const otherId = message.sender_id === userId ? message.recipient_id : message.sender_id
        const otherUser = message.sender_id === userId ? message.recipient : message.sender
        
        if (!conversations.has(otherId)) {
          conversations.set(otherId, {
            id: otherId,
            user: otherUser,
            lastMessage: message,
            unreadCount: 0,
            messages: []
          })
        }
        
        const conversation = conversations.get(otherId)
        conversation.messages.push(message)
        
        // Update last message if this one is more recent
        if (new Date(message.created_at) > new Date(conversation.lastMessage.created_at)) {
          conversation.lastMessage = message
        }
      })

      return Array.from(conversations.values())
    } catch (error) {
      console.error('Error fetching conversations:', error)
      return []
    }
  },

  // Forum
  async getForumPosts(limit = 20, offset = 0) {
    const { data, error } = await supabase
      .from('forum_posts')
      .select(`
        *,
        author:author_id (
          id,
          full_name,
          avatar_url,
          role
        ),
        replies:forum_replies (
          id,
          content,
          created_at,
          author:author_id (
            id,
            full_name,
            avatar_url,
            role
          )
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    
    // Calculate replies_count from actual replies array
    const postsWithReplyCount = data?.map(post => ({
      ...post,
      replies_count: post.replies?.length || 0
    })) || []
    
    return postsWithReplyCount
  },

  async createForumPost(authorId, title, content, tags = []) {
    const { data, error } = await supabase
      .from('forum_posts')
      .insert([
        {
          author_id: authorId,
          title,
          content,
          tags,
          created_at: new Date().toISOString()
        }
      ])
      .select()
      .single()

    if (error) throw error
    return data
  },

  async createForumReply(postId, authorId, content) {
    const { data, error } = await supabase
      .from('forum_replies')
      .insert([
        {
          post_id: postId,
          author_id: authorId,
          content,
          created_at: new Date().toISOString()
        }
      ])
      .select(`
        *,
        author:author_id (
          id,
          full_name,
          avatar_url,
          role
        )
      `)
      .single()

    if (error) throw error

    // Get current replies count for this post
    const { data: postData, error: postError } = await supabase
      .from('forum_posts')
      .select('replies_count')
      .eq('id', postId)
      .single()

    if (!postError && postData) {
      // Update the replies_count in the forum_posts table
      const { error: updateError } = await supabase
        .from('forum_posts')
        .update({ 
          replies_count: (postData.replies_count || 0) + 1,
          last_reply_at: new Date().toISOString()
        })
        .eq('id', postId)

      if (updateError) {
        console.warn('Failed to update replies_count:', updateError)
      }
    }

    return data
  },

  // Tickets
  async getTickets(userId, userRole) {
    let query = supabase
      .from('tickets')
      .select(`
        *,
        student:student_id (
          id,
          full_name,
          avatar_url
        ),
        assigned_to:assigned_to_id (
          id,
          full_name,
          avatar_url
        )
      `)
      .order('created_at', { ascending: false })

    if (userRole === 'student') {
      query = query.eq('student_id', userId)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  async createTicket(studentId, title, description, priority = 'medium', category) {
    const { data, error } = await supabase
      .from('tickets')
      .insert([
        {
          student_id: studentId,
          title,
          description,
          priority,
          category,
          status: 'open',
          created_at: new Date().toISOString()
        }
      ])
      .select()
      .single()

    if (error) throw error
    return data
  },

  // Appointments
  async getAppointments(userId, userRole) {
    try {
      console.log('Fetching appointments for user:', userId, 'role:', userRole);
      
      // First check if appointments table exists by doing a simple query
      const { data: tableCheck, error: tableError } = await supabase
        .from('appointments')
        .select('id')
        .limit(1);
        
      if (tableError) {
        console.log('Appointments table does not exist or is not accessible:', tableError.message);
        return [];
      }
      
      // Build query with proper field names matching database schema
      let query = supabase
        .from('appointments')
        .select('*')
        .order('start_time', { ascending: true });

      if (userRole === 'student') {
        query = query.eq('student_id', userId);
      } else if (userRole === 'lecturer') {
        query = query.eq('lecturer_id', userId);
      }

      const { data, error } = await query;
      
      if (error) {
        console.error('Database error fetching appointments:', error);
        console.error('Appointments fetch error details:', JSON.stringify(error, null, 2));
        return [];
      }
      
      console.log('Successfully fetched appointments:', data?.length || 0);
      
      // Enrich with lecturer/student info if needed
      if (data && data.length > 0) {
        const enrichedData = await Promise.all(data.map(async (appointment) => {
          try {
            // Fetch lecturer info
            if (appointment.lecturer_id) {
              const { data: lecturerData } = await supabase
                .from('profiles')
                .select('full_name, avatar_url')
                .eq('id', appointment.lecturer_id)
                .single();
              
              if (lecturerData) {
                appointment.lecturer = { 
                  name: lecturerData.full_name,
                  avatar_url: lecturerData.avatar_url 
                };
              }
            }
            
            // Fetch student info
            if (appointment.student_id) {
              const { data: studentData } = await supabase
                .from('profiles')
                .select('full_name, avatar_url')
                .eq('id', appointment.student_id)
                .single();
              
              if (studentData) {
                appointment.student = { 
                  name: studentData.full_name,
                  avatar_url: studentData.avatar_url 
                };
              }
            }
            
            // Map database fields to expected format
            return {
              ...appointment,
              appointment_date: appointment.scheduled_at ? new Date(appointment.scheduled_at).toISOString().split('T')[0] : '',
              appointment_time: appointment.scheduled_at ? new Date(appointment.scheduled_at).toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
              }) : '',
              meeting_type: appointment.zoom_meeting_id ? 'online' : 'physical',
              zoom_link: appointment.zoom_join_url,
              zoom_meeting_id: appointment.zoom_meeting_id,
              zoom_password: appointment.zoom_password,
              duration: appointment.duration_minutes
            };
          } catch (enrichError) {
            console.error('Error enriching appointment data:', enrichError);
            return appointment;
          }
        }));
        
        return enrichedData;
      }
      
      return data || [];
      
    } catch (error) {
      console.error('Error in getAppointments:', error);
      return [];
    }
  },

  // Helper function to send appointment messages
  async sendAppointmentMessage(appointmentData, createdAppointment, bookedBy, dbMeetingType, startTime) {
    try {
      let messageContent, senderId, recipientId;
      
      if (bookedBy === 'student') {
        // Student booked appointment - notify lecturer
        const { data: lecturerData } = await supabase
          .from('users')
          .select('full_name')
          .eq('id', appointmentData.lecturer_id)
          .single();
        
        const lecturerName = lecturerData?.full_name || 'Lecturer';
        
        messageContent = dbMeetingType === 'virtual' 
          ? `📅 New Appointment Request!\n\nA student has booked an online meeting with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: Online Meeting\nDescription: ${appointmentData.description || 'No description provided'}\n\n.`
          : `📅 New Appointment Request!\n\nA student has booked an in-person meeting with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: In-person Meeting\nDescription: ${appointmentData.description || 'No description provided'}\n\n`;
        
        senderId = appointmentData.student_id;
        recipientId = appointmentData.lecturer_id;
      } else {
        // Lecturer booked appointment - notify student
        const { data: studentData } = await supabase
          .from('users')
          .select('full_name')
          .eq('id', appointmentData.student_id)
          .single();
        
        const studentName = studentData?.full_name || 'Student';
        
        messageContent = dbMeetingType === 'virtual' 
          ? `📅 Appointment scheduled by your lecturer:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: Online Meeting\nDescription: ${appointmentData.description || 'No description provided'}\n\nPlease check your appointments for meeting details.`
          : `📅 Appointment scheduled by your lecturer:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: In-person Meeting\nLocation: Lecturer's Office\nDescription: ${appointmentData.description || 'No description provided'}\n\nPlease be on time for your appointment.`;
        
        senderId = appointmentData.lecturer_id;
        recipientId = appointmentData.student_id;
      }
      
      await this.sendMessage(senderId, recipientId, messageContent);
      
      console.log(`Appointment notification sent to ${bookedBy === 'student' ? 'lecturer' : 'student'}`);
    } catch (messageError) {
      console.error('Failed to send appointment notification:', messageError);
      // Don't throw error here - appointment was created successfully
    }
  },

  async createAppointment(appointmentData, bookedBy = 'lecturer') {
    try {
      console.log('Creating appointment:', appointmentData, 'booked by:', bookedBy);
      
      // Convert the appointment data to match your database schema
      const appointmentDateTime = `${appointmentData.appointment_date}T${this.convertTo24Hour(appointmentData.appointment_time)}`;
      const startTime = new Date(appointmentDateTime);
      const endTime = new Date(startTime.getTime() + (appointmentData.duration || 30) * 60000);
      
      // Map meeting_type to match your database enum values
      const dbMeetingType = appointmentData.meeting_type === 'online' ? 'virtual' : 'physical';
      
      const dbAppointment = {
        student_id: appointmentData.student_id,
        lecturer_id: appointmentData.lecturer_id,
        title: appointmentData.title,
        description: appointmentData.description,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        meeting_type: dbMeetingType,
        status: appointmentData.status || 'pending'  // Use 'pending' as default to match form
      };

      // Temporarily use admin client to bypass RLS for testing
      console.log('TESTING: Using admin client to bypass RLS');
      console.log('Data being inserted:', JSON.stringify(dbAppointment, null, 2));
      
      const { data, error } = await supabaseAdmin
        .from('appointments')
        .insert([dbAppointment])
        .select()
        .single();

      // If status enum error, try different status values with admin client
      if (error && error.code === '22P02' && error.message.includes('appointment_status')) {
        console.log('Status "confirmed" not accepted, trying "completed" with admin client...');
        dbAppointment.status = 'completed';
        
        const { data: data2, error: error2 } = await supabaseAdmin
          .from('appointments')
          .insert([dbAppointment])
          .select()
          .single();
          
        if (error2 && error2.code === '22P02' && error2.message.includes('appointment_status')) {
          console.log('Status "completed" not accepted, trying "cancelled" with admin client...');
          dbAppointment.status = 'cancelled';
          
          const { data: data3, error: error3 } = await supabaseAdmin
            .from('appointments')
            .insert([dbAppointment])
            .select()
            .single();
            
          if (error3) {
            console.error('All status attempts failed. Error:', error3);
            console.error('Appointment data being inserted:', dbAppointment);
            console.error('Error details:', JSON.stringify(error3, null, 2));
            throw error3;
          }
          
          console.log('Successfully created appointment:', data3);
          
          // Send appropriate message based on who booked the appointment
          await this.sendAppointmentMessage(appointmentData, data3, bookedBy, dbMeetingType, startTime);
          
          return data3;
        } else if (error2) {
          console.error('Database error creating appointment:', error2);
          console.error('Appointment data being inserted:', dbAppointment);
          console.error('Error details:', JSON.stringify(error2, null, 2));
          throw error2;
        } else {
          console.log('Successfully created appointment:', data2);
          
          // Send appropriate message based on who booked the appointment
          await this.sendAppointmentMessage(appointmentData, data2, bookedBy, dbMeetingType, startTime);
          
          return data2;
        }
      } else if (error) {
        console.error('Database error creating appointment:', error);
        console.error('Appointment data being inserted:', dbAppointment);
        console.error('Error details:', JSON.stringify(error, null, 2));
        throw error;
      }
      
      console.log('Successfully created appointment:', data);
      
      // Send appropriate message based on who booked the appointment
      await this.sendAppointmentMessage(appointmentData, data, bookedBy, dbMeetingType, startTime);
      
      return data;
      
    } catch (error) {
      console.error('Error in createAppointment:', error);
      throw error;
    }
  },

  // Helper function to convert 12-hour time to 24-hour format
  convertTo24Hour(time12h) {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
      hours = '00';
    }
    
    if (modifier === 'PM') {
      hours = parseInt(hours, 10) + 12;
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes}:00`;
  },

  // Enhanced appointment creation with Zoom integration
  async createAppointmentWithZoom(appointmentData, bookedBy = 'lecturer') {
    try {
      console.log('Creating appointment with Zoom integration:', appointmentData, 'booked by:', bookedBy);
      
      const { 
        student_id, 
        lecturer_id, 
        title, 
        description, 
        appointment_date,
        appointment_time,
        meeting_type,
        duration = 30 
      } = appointmentData;

      let zoomData = null;
      
      // If it's an online meeting, create Zoom meeting
      if (meeting_type === 'online') {
        const scheduledDateTime = new Date(`${appointment_date}T${this.convertTo24Hour(appointment_time)}`);
        
        zoomData = await this.createZoomMeeting({
          topic: title,
          start_time: scheduledDateTime.toISOString(),
          duration: duration,
          agenda: description || 'Online meeting with lecturer'
        });
      }

      // Create appointment in database with correct schema mapping
      const startTime = new Date(`${appointment_date}T${this.convertTo24Hour(appointment_time)}`);
      const endTime = new Date(startTime.getTime() + duration * 60000); // Add duration in milliseconds
      
      // Map meeting_type to match your database enum values
      const dbMeetingType = meeting_type === 'online' ? 'virtual' : 'physical';
      
      // Try different status values that might be accepted by your enum
      let appointmentStatus = 'confirmed';  // First try 'confirmed'
      
      const dbAppointment = {
        student_id,
        lecturer_id,
        title,
        description,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        meeting_type: dbMeetingType,
        status: appointmentStatus
      };

      let data;
      
      // Temporarily use admin client to bypass RLS for testing
      console.log('TESTING: Using admin client to bypass RLS for Zoom appointment');
      console.log('Data being inserted:', JSON.stringify(dbAppointment, null, 2));
      
      const { data: initialData, error } = await supabaseAdmin
        .from('appointments')
        .insert([dbAppointment])
        .select()
        .single();

      // If status enum error, try different status values
      if (error && error.code === '22P02' && error.message.includes('appointment_status')) {
        console.log('Status "scheduled" not accepted, trying "confirmed"...');
        dbAppointment.status = 'confirmed';
        
        const { data: data2, error: error2 } = await supabase
          .from('appointments')
          .insert([dbAppointment])
          .select()
          .single();
          
        if (error2 && error2.code === '22P02' && error2.message.includes('appointment_status')) {
        console.log('Status "confirmed" not accepted, trying "completed"...');
        dbAppointment.status = 'completed';          const { data: data3, error: error3 } = await supabase
            .from('appointments')
            .insert([dbAppointment])
            .select()
            .single();
            
          if (error3) {
            console.error('All status attempts failed. Error:', error3);
            console.error('Appointment data being inserted:', dbAppointment);
            console.error('Error details:', JSON.stringify(error3, null, 2));
            throw error3;
          }
          
          data = data3;
        } else if (error2) {
          console.error('Database error creating appointment with Zoom:', error2);
          console.error('Appointment data being inserted:', dbAppointment);
          console.error('Error details:', JSON.stringify(error2, null, 2));
          throw error2;
        } else {
          data = data2;
        }
      } else if (error) {
        console.error('Database error creating appointment with Zoom:', error);
        console.error('Appointment data being inserted:', dbAppointment);
        console.error('Error details:', JSON.stringify(error, null, 2));
        throw error;
      } else {
        data = initialData;
      }

      console.log('Successfully created appointment with Zoom:', data);

      // Send Zoom link via message based on who booked the appointment
      if (zoomData && zoomData.join_url) {
        try {
          let messageContent, senderId, recipientId;
          
          if (bookedBy === 'student') {
            // Student booked - only send Zoom details to lecturer (no message to student)
            // Student will get confirmation via toast notification in the frontend
            
            // Send Zoom details to lecturer (who will host the meeting)
            const lecturerMessage = `📅 New Online Appointment Request!\n\n` +
              `A student has booked an online meeting with you:\n\n` +
              `📋 Title: ${title}\n` +
              `🗓️ Date: ${appointment_date}\n` +
              `🕐 Time: ${appointment_time}\n` +
              `⏰ Duration: ${duration} minutes\n\n` +
              `📝 Description: ${description || 'No description provided'}\n\n` +
              `🔗 Zoom Link: ${zoomData.join_url}\n` +
              `🔑 Meeting ID: ${zoomData.id}\n` +
              `🔒 Password: ${zoomData.password || 'No password required'}\n\n` +
              `Please use this link to host the meeting at the scheduled time.`;
            
            await this.sendMessage(student_id, lecturer_id, lecturerMessage); +
              `🔒 Password: ${zoomData.password || 'No password required'}\n\n` +
              `Please use this link to host the meeting at the scheduled time.`;
            
            await this.sendMessage(student_id, lecturer_id, lecturerMessage);
            console.log('Zoom appointment notifications sent to both student and lecturer');
          } else {
            // Lecturer booked - send to student
            messageContent = `🎥 Online Appointment Scheduled!\n\n` +
              `📅 Your lecturer has scheduled an online meeting:\n\n` +
              `📋 Title: ${title}\n` +
              `🗓️ Date: ${appointment_date}\n` +
              `🕐 Time: ${appointment_time}\n` +
              `⏰ Duration: ${duration} minutes\n\n` +
              `📝 Description: ${description || 'No description provided'}\n\n` +
              `🔗 Zoom Link: ${zoomData.join_url}\n` +
              `🔑 Meeting ID: ${zoomData.id}\n` +
              `🔒 Password: ${zoomData.password || 'No password required'}\n\n` +
              `Please join the meeting at the scheduled time. Your lecturer is looking forward to the discussion!`;

            await this.sendMessage(lecturer_id, student_id, messageContent);
            console.log('Zoom link sent to student via message');
          }
        } catch (messageError) {
          console.error('Failed to send Zoom link message:', messageError);
          // Don't throw here as the appointment was created successfully
        }
      }

      // Send notification email if configured
      try {
        await this.sendAppointmentNotification({
          ...data,
          zoom_data: zoomData,
          meeting_type
        });
      } catch (emailError) {
        console.error('Failed to send notification email:', emailError);
        // Don't throw here as the appointment was created successfully
      }

      return {
        ...data,
        zoom_link: data.meeting_url, // Use meeting_url field from your database
        meeting_url: data.meeting_url
      };
      
    } catch (error) {
      console.error('Error in createAppointmentWithZoom:', error);
      throw error;
    }
  },

  // Zoom Integration Functions
  async getZoomAccessToken() {
    try {
      // For development, use mock credentials
      // In production, these should be in environment variables on the server
      const clientId = import.meta.env.VITE_ZOOM_CLIENT_ID || 'mock_zoom_client_id';
      const clientSecret = import.meta.env.VITE_ZOOM_CLIENT_SECRET || 'mock_zoom_client_secret';
      
      // For development, we'll use a mock token
      // In production, implement proper OAuth flow on the server
      return 'mock_zoom_access_token';
    } catch (error) {
      console.error('Error getting Zoom access token:', error);
      throw error;
    }
  },

  async createZoomMeeting(meetingData) {
    try {
      const accessToken = await this.getZoomAccessToken();
      
      // Mock Zoom meeting creation for development
      // In production, replace with actual Zoom API call
      const mockZoomMeeting = {
        id: `zoom_${Date.now()}`,
        uuid: `uuid_${Date.now()}`,
        host_id: 'host_id',
        topic: meetingData.topic,
        type: 2, // Scheduled meeting
        start_time: meetingData.start_time,
        duration: meetingData.duration,
        timezone: 'UTC',
        agenda: meetingData.agenda,
        created_at: new Date().toISOString(),
        join_url: `https://zoom.us/j/${Math.floor(Math.random() * 1000000000)}`,
        start_url: `https://zoom.us/s/${Math.floor(Math.random() * 1000000000)}`,
        password: this.generateMeetingPassword(),
        h323_password: Math.floor(Math.random() * 1000000).toString(),
        pstn_password: Math.floor(Math.random() * 1000000).toString(),
        encrypted_password: 'encrypted_password_here',
        settings: {
          host_video: true,
          participant_video: true,
          cn_meeting: false,
          in_meeting: false,
          join_before_host: false,
          mute_upon_entry: true,
          watermark: false,
          use_pmi: false,
          approval_type: 0,
          audio: 'both',
          auto_recording: 'none',
          enforce_login: false,
          enforce_login_domains: '',
          alternative_hosts: '',
          close_registration: false,
          show_share_button: false,
          allow_multiple_devices: false,
          registrants_confirmation_email: true,
          waiting_room: true,
          request_permission_to_unmute_participants: false,
          registrants_email_notification: true,
          meeting_authentication: false,
          encryption_type: 'enhanced_encryption',
          approved_or_denied_countries_or_regions: {
            enable: false
          },
          breakout_room: {
            enable: false
          },
          internal_meeting: false,
          continuous_meeting_chat: {
            enable: false,
            auto_add_invited_external_users: false
          }
        }
      };

      console.log('Mock Zoom meeting created:', mockZoomMeeting);
      return mockZoomMeeting;

      // Production Zoom API call would look like this:
      /*
      const response = await fetch('https://api.zoom.us/v2/users/me/meetings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          topic: meetingData.topic,
          type: 2, // Scheduled meeting
          start_time: meetingData.start_time,
          duration: meetingData.duration,
          timezone: 'UTC',
          agenda: meetingData.agenda,
          settings: {
            host_video: true,
            participant_video: true,
            join_before_host: false,
            mute_upon_entry: true,
            waiting_room: true,
            auto_recording: 'none'
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Zoom API error: ${response.status}`);
      }

      return await response.json();
      */
    } catch (error) {
      console.error('Error creating Zoom meeting:', error);
      throw error;
    }
  },

  generateMeetingPassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 6; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  },

  async sendAppointmentNotification(appointment) {
    try {
      // Mock email sending - implement with your preferred email service
      console.log('Sending appointment notification emails...');
      console.log('Student email:', appointment.student?.email);
      console.log('Lecturer email:', appointment.lecturer?.email);
      console.log('Meeting details:', {
        title: appointment.title,
        scheduledAt: appointment.scheduled_at,
        meetingType: appointment.meeting_type,
        zoomJoinUrl: appointment.zoom_join_url
      });
      
      // In production, implement actual email sending here
      return true;
    } catch (error) {
      console.error('Error sending notification:', error);
      return false;
    }
  },

  async updateAppointmentStatus(appointmentId, status, notes = null) {
    try {
      const updateData = {
        status,
        updated_at: new Date().toISOString()
      };
      
      if (notes) {
        updateData.notes = notes;
      }

      const { data, error } = await supabase
        .from('appointments')
        .update(updateData)
        .eq('id', appointmentId)
        .select(`
          *,
          student:student_id (
            id,
            full_name,
            email,
            avatar_url
          ),
          lecturer:lecturer_id (
            id,
            full_name,
            email,
            avatar_url
          )
        `)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating appointment status:', error);
      throw error;
    }
  },

  // Announcements
  async getAnnouncements(userRole, userId = null) {
    let query = supabase
      .from('announcements')
      .select(`
        *,
        author:author_id (
          id,
          full_name,
          avatar_url,
          role
        )
      `)
      .order('created_at', { ascending: false })

    // Filter based on target audience
    if (userRole === 'student') {
      query = query.in('target_audience', ['all', 'students'])
    } else if (userRole === 'lecturer') {
      query = query.in('target_audience', ['all', 'lecturers'])
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  // Timetable
  async getTimetable(userId, userRole) {
    let query = supabase
      .from('timetable_entries')
      .select(`
        *,
        lecturer:lecturer_id (
          id,
          full_name
        ),
        batch:batch_id (
          id,
          name,
          department
        )
      `)
      .order('start_time', { ascending: true })

    if (userRole === 'student') {
      // Get student's batch timetable
      const { data: userBatch } = await supabase
        .from('users')
        .select('batch_id')
        .eq('id', userId)
        .single()
      
      if (userBatch?.batch_id) {
        query = query.eq('batch_id', userBatch.batch_id)
      }
    } else if (userRole === 'lecturer') {
      query = query.eq('lecturer_id', userId)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  async getAllTimetableEntries() {
    try {
      console.log('Fetching all timetable entries...');
      const { data, error } = await supabaseAdmin
        .from('timetables')
        .select(`
          *,
          subject:subjects!timetables_subject_id_fkey(
            id,
            name,
            code,
            batch:batches!subjects_batch_id_fkey(id, name, year, department),
            lecturer:profiles!subjects_lecturer_id_fkey(id, full_name, email)
          )
        `)
        .order('day_of_week', { ascending: true })
        .order('start_time', { ascending: true })

      if (error) {
        console.error('Error fetching timetable entries:', error);
        throw error;
      }
      
      console.log('Fetched timetable entries:', data);
      return data || [];
    } catch (error) {
      console.error('Database error in getAllTimetableEntries:', error);
      return [];
    }
  },

  async createTimetableEntry(entryData) {
    try {
      console.log('Creating timetable entry with data:', entryData);
      
      const entryToInsert = {
        subject_id: entryData.subject_id,
        day_of_week: entryData.day_of_week,
        start_time: entryData.start_time,
        end_time: entryData.end_time,
        room: entryData.room,
        notes: entryData.notes || null
      };

      console.log('Data to insert:', entryToInsert);
      
      const { data, error } = await supabaseAdmin
        .from('timetables')
        .insert([entryToInsert])
        .select(`
          *,
          subject:subjects!timetables_subject_id_fkey(
            id,
            name,
            code,
            batch:batches!subjects_batch_id_fkey(id, name, year, department),
            lecturer:profiles!subjects_lecturer_id_fkey(id, full_name, email)
          )
        `)
        .single()

      if (error) {
        console.error('Supabase error:', error);
        if (error.code === '23505') {
          throw new Error('Time slot conflict. Please choose a different time or room.');
        } else if (error.code === '23503') {
          throw new Error('Invalid subject selected. Please check your selection.');
        } else {
          throw new Error(`Database error: ${error.message}`);
        }
      }
      
      console.log('Timetable entry created successfully:', data);
      return data;
    } catch (error) {
      console.error('Error in createTimetableEntry:', error);
      throw error;
    }
  },

  async updateTimetableEntry(id, updates) {
    try {
      const { data, error } = await supabaseAdmin
        .from('timetables')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          subject:subjects!timetables_subject_id_fkey(
            id,
            name,
            code,
            batch:batches!subjects_batch_id_fkey(id, name, year, department),
            lecturer:profiles!subjects_lecturer_id_fkey(id, full_name, email)
          )
        `)
        .single()

      if (error) throw error
      return data;
    } catch (error) {
      console.error('Error updating timetable entry:', error);
      throw error;
    }
  },

  async deleteTimetableEntry(id) {
    try {
      const { data, error } = await supabaseAdmin
        .from('timetables')
        .delete()
        .eq('id', id)

      if (error) throw error
      return data;
    } catch (error) {
      console.error('Error deleting timetable entry:', error);
      throw error;
    }
  },

  async getLecturers() {
    console.log('=== GETTING LECTURERS FROM DATABASE ===');
    
    try {
      // Get all users from profiles table (without department column that doesn't exist)
      console.log('Step 1: Checking all users in profiles table...');
      const { data: allUsers, error: allError } = await supabase
        .from('profiles')
        .select('id, full_name, email, avatar_url, role');

      if (allError) {
        console.error('Error accessing profiles table:', allError);
        // Try with admin client
        console.log('Trying with admin client...');
        const { data: adminUsers, error: adminError } = await supabaseAdmin
          .from('profiles')
          .select('id, full_name, email, avatar_url, role');
        
        if (adminError) {
          console.error('Admin client also failed:', adminError);
          return [];
        }
        
        console.log('Admin client worked. All users:', adminUsers);
        const lecturers = adminUsers?.filter(user => user.role === 'lecturer') || [];
        console.log('Found lecturers via admin:', lecturers);
        
        return this.formatLecturersSimple(lecturers);
      }

      console.log('Regular client worked. All users found:', allUsers?.length || 0);
      console.log('All users:', allUsers?.map(u => ({ email: u.email, role: u.role, name: u.full_name })));

      // Filter for lecturers
      const lecturers = allUsers?.filter(user => user.role === 'lecturer') || [];
      console.log('Lecturers found:', lecturers.length);
      console.log('Lecturer details:', lecturers);

      if (lecturers.length === 0) {
        console.log('No lecturers found. User roles:', allUsers?.map(u => ({ email: u.email, role: u.role })));
        return [];
      }

      return this.formatLecturersSimple(lecturers);

    } catch (error) {
      console.error('Exception in getLecturers:', error);
      return [];
    }
  },

  formatLecturersSimple(lecturers) {
    console.log('Formatting lecturers simply:', lecturers);
    return lecturers.map(lecturer => {
      let displayName = lecturer.full_name || lecturer.email?.split('@')[0] || 'Lecturer';
      
      // Improve display names for better presentation
      if (lecturer.email === 'jacob@gmail.com' && displayName === 'jacob@gmail.com') {
        displayName = 'Prof. Jacob';
      } else if (lecturer.email === 'shafeen@gmail.com' && displayName === 'shafeen') {
        displayName = 'Prof. Shafeen';
      } else if (lecturer.email === 'lecturer@gmail.com' && displayName === 'lecturer') {
        displayName = 'Prof. Lecturer';
      }
      
      return {
        id: lecturer.id,
        name: displayName,
        full_name: displayName,
        email: lecturer.email,
        avatar_url: lecturer.avatar_url,
        department: 'General',
        subject: 'General Studies',
        role: lecturer.role
      };
    });
  },

  // Helper function for fallback lecturers
  getFallbackLecturers() {
    console.log('Using fallback lecturers');
    const demoLecturers = [
      {
        id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
        name: 'Dr. Logith Silva',
        full_name: 'Dr. Logith Silva',
        email: 'logith@university.edu',
        role: 'lecturer',
        avatar_url: null,
        department: 'Computer Science',
        subject: 'Software Engineering'
      },
      {
        id: 'f47ac10b-58cc-4372-a567-0e02b2c3d480',
        name: 'Prof. Jacob Fernando',
        full_name: 'Prof. Jacob Fernando',
        email: 'jacob@university.edu',
        role: 'lecturer',
        avatar_url: null,
        department: 'Information Technology',
        subject: 'Database Management'
      }
    ];
    
    return demoLecturers;
  },

  // Helper function to format lecturers for dropdown
  formatLecturersForDropdown(lecturers) {
    console.log('Formatting lecturers for dropdown:', lecturers);
    
    const formattedLecturers = lecturers.map(lecturer => {
      console.log('Processing lecturer:', lecturer);
      
      // Create a proper display name from the actual data
      let displayName = lecturer.full_name || lecturer.email?.split('@')[0] || 'Lecturer';
      
      // Handle specific cases from your database
      if (lecturer.email === 'logith@gmail.com' && lecturer.full_name === 'Prof. Logan Smith') {
        displayName = 'Prof. Logan Smith';
      } else if (lecturer.email === 'jacob@gmail.com') {
        displayName = lecturer.full_name || 'Prof. Jacob';
      } else if (lecturer.email === 'shafeen@gmail.com') {
        displayName = lecturer.full_name || 'Prof. Shafeen';
      } else if (lecturer.email === 'lecturer@gmail.com') {
        displayName = lecturer.full_name || 'Prof. Lecturer';
      } else if (displayName && !displayName.toLowerCase().includes('prof') && !displayName.toLowerCase().includes('dr')) {
        // Add title if not already present
        displayName = `Prof. ${displayName}`;
      }
      
      // Determine subject/department based on email and available data
      let subject = 'General Studies';
      if (lecturer.department) {
        subject = lecturer.department;
      } else if (lecturer.email) {
        // Infer subject from email patterns
        const emailPrefix = lecturer.email.split('@')[0].toLowerCase();
        if (emailPrefix.includes('logith') || emailPrefix.includes('cs') || emailPrefix.includes('computer')) {
          subject = 'Computer Science';
        } else if (emailPrefix.includes('jacob') || emailPrefix.includes('it') || emailPrefix.includes('info')) {
          subject = 'Information Technology';
        } else if (emailPrefix.includes('shafeen') || emailPrefix.includes('math')) {
          subject = 'Mathematics';
        } else if (emailPrefix.includes('lecturer')) {
          subject = 'General Education';
        }
      }

      const formatted = {
        id: lecturer.id,
        name: displayName,
        full_name: displayName,
        email: lecturer.email,
        avatar_url: lecturer.avatar_url,
        department: lecturer.department || subject,
        subject: subject,
        role: lecturer.role
      };
      
      console.log('Formatted lecturer:', formatted);
      return formatted;
    });
    
    console.log('All formatted lecturers:', formattedLecturers);
    return formattedLecturers;
  },

  // Remove the old complex logic and just keep the essentials
  async getLecturersOld() {
    try {
      console.log('Attempting to fetch lecturers from profiles table...');
      
      // Try to get users from profiles table with subject information
      const { data: allUsers, error: allUsersError } = await supabaseAdmin
        .from('profiles')
        .select(`
          id, 
          full_name, 
          email, 
          avatar_url, 
          role,
          department,
          subjects!lecturer_id(id, name, code)
        `)
        .order('full_name', { ascending: true });

      if (allUsersError) {
        console.log('Profiles table query error:', allUsersError);
        
        // If profiles table doesn't work, fall back to demo lecturers
        const demoLecturers = [
          {
            id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
            name: 'Dr. Logith Silva',
            full_name: 'Dr. Logith Silva',
            email: 'logith@university.edu',
            role: 'lecturer',
            avatar_url: null,
            department: 'Computer Science',
            subject: 'Software Engineering'
          },
          {
            id: 'f47ac10b-58cc-4372-a567-0e02b2c3d480',
            name: 'Prof. Jacob Fernando',
            full_name: 'Prof. Jacob Fernando',
            email: 'jacob@university.edu',
            role: 'lecturer',
            avatar_url: null,
            department: 'Information Technology',
            subject: 'Database Management'
          }
        ];
        
        return demoLecturers;
      }
      
      console.log('All users in profiles table:', allUsers);
      
      if (!allUsers || allUsers.length === 0) {
        console.log('No users found in profiles table');
        return [];
      }
      
      // Look for existing lecturers first
      let lecturers = allUsers.filter(user => user.role === 'lecturer');
      console.log('Users with lecturer role:', lecturers);
      
      // If no lecturers found, look for specific users that should be lecturers
      if (lecturers.length === 0) {
        console.log('No lecturers found, searching for users to convert...');
        
        const potentialLecturers = allUsers.filter(user => 
          user.full_name?.toLowerCase().includes('logith') ||
          user.full_name?.toLowerCase().includes('jacob') ||
          user.email?.toLowerCase().includes('logith') ||
          user.email?.toLowerCase().includes('jacob')
        );
        
        if (potentialLecturers.length > 0) {
          console.log('Found potential lecturers:', potentialLecturers);
          
          // Update their role to lecturer
          for (const user of potentialLecturers) {
            try {
              await supabaseAdmin
                .from('profiles')
                .update({ role: 'lecturer' })
                .eq('id', user.id);
              user.role = 'lecturer';
              lecturers.push(user);
            } catch (updateError) {
              console.warn('Could not update user role:', updateError);
            }
          }
        }
      }
      
      // If still no lecturers, convert some existing users to lecturers
      if (lecturers.length === 0 && allUsers.length > 0) {
        console.log('Converting some existing users to lecturers...');
        
        const usersToConvert = allUsers.slice(0, 2); // Take first 2 users
        for (const user of usersToConvert) {
          try {
            await supabaseAdmin
              .from('profiles')
              .update({ 
                role: 'lecturer',
                full_name: user.full_name || `Lecturer ${user.email?.split('@')[0] || 'User'}`
              })
              .eq('id', user.id);
            user.role = 'lecturer';
            lecturers.push(user);
          } catch (updateError) {
            console.warn('Could not convert user to lecturer:', updateError);
          }
        }
      }
      
      console.log('Final lecturers list:', lecturers);
      
      // Format lecturers for dropdown display
      const formattedLecturers = lecturers.map(lecturer => ({
        id: lecturer.id,
        name: lecturer.full_name,
        full_name: lecturer.full_name,
        email: lecturer.email,
        avatar_url: lecturer.avatar_url,
        department: lecturer.department || 'General',
        subject: lecturer.subjects?.[0]?.name || lecturer.department || 'General Studies',
        role: lecturer.role
      }));
      
      console.log('Formatted lecturers for dropdown:', formattedLecturers);
      return formattedLecturers;
      
    } catch (error) {
      console.error('Error in getLecturers function:', error);
      
      // Fall back to demo lecturers with fixed UUIDs
      console.log('Returning demo lecturers as final fallback');
      const fallbackLecturers = [
        {
          id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
          full_name: 'Logith',
          email: 'logith@university.edu',
          role: 'lecturer',
          avatar_url: null
        },
        {
          id: 'f47ac10b-58cc-4372-a567-0e02b2c3d480',
          full_name: 'Jacob',
          email: 'jacob@university.edu',
          role: 'lecturer',
          avatar_url: null
        }
      ];
      return fallbackLecturers;
    }
  },

  async getStudents() {
    try {
      console.log('Attempting to fetch students from profiles table...');
      
      // Try to get users from profiles table
      const { data: allUsers, error: allUsersError } = await supabaseAdmin
        .from('profiles')
        .select('id, full_name, email, avatar_url, role')
        .order('full_name', { ascending: true });

      if (allUsersError) {
        console.log('Profiles table query error:', allUsersError);
        
        // If profiles table doesn't work, fall back to demo students
        const demoStudents = [
          {
            id: 'demo-student-001',
            full_name: 'Alex Johnson',
            email: 'alex.johnson@university.edu',
            role: 'student',
            student_id: 'CS2024001',
            year: '2024',
            avatar_url: null
          },
          {
            id: 'demo-student-002',
            full_name: 'Sarah Chen',
            email: 'sarah.chen@university.edu',
            role: 'student',
            student_id: 'CS2024002',
            year: '2024',
            avatar_url: null
          }
        ];
        
        return demoStudents;
      }
      
      console.log('All users in profiles table:', allUsers);
      
      if (!allUsers || allUsers.length === 0) {
        console.log('No users found in profiles table');
        return [];
      }
      
      // Filter for students
      let students = allUsers.filter(user => user.role === 'student');
      console.log('Users with student role:', students);
      
      return students;
      
    } catch (error) {
      console.error('Error in getStudents function:', error);
      
      // Fall back to demo students
      console.log('Returning demo students as final fallback');
      const fallbackStudents = [
        {
          id: 'demo-student-001',
          full_name: 'Alex Johnson',
          email: 'alex.johnson@university.edu',
          role: 'student',
          student_id: 'CS2024001',
          year: '2024',
          avatar_url: null
        },
        {
          id: 'demo-student-002',
          full_name: 'Sarah Chen',
          email: 'sarah.chen@university.edu',
          role: 'student',
          student_id: 'CS2024002',
          year: '2024',
          avatar_url: null
        }
      ];
      return fallbackStudents;
    }
  },

  async getSubjects() {
    try {
      const { data, error } = await supabaseAdmin
        .from('subjects')
        .select(`
          *,
          batch:batches!subjects_batch_id_fkey(id, name, year, department),
          lecturer:profiles!subjects_lecturer_id_fkey(id, full_name, email)
        `)
        .order('name', { ascending: true })

      if (error) throw error
      console.log('Raw subjects data:', data);
      return data || [];
    } catch (error) {
      console.error('Error fetching subjects:', error);
      return [];
    }
  },

  // Resources
  async getResources(batchId = null) {
    let query = supabase
      .from('resources')
      .select(`
        *,
        uploader:uploader_id (
          id,
          full_name,
          role
        )
      `)
      .order('created_at', { ascending: false })

    if (batchId) {
      query = query.or(`batch_id.eq.${batchId},batch_id.is.null`)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  // Batches
  async getBatches() {
    try {
      console.log('Fetching batches...');
      const { data, error } = await supabase
        .from('batches')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching batches:', error);
        if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
          console.warn('Batches table does not exist. Please create it first.');
          return [];
        }
        throw error;
      }
      
      console.log('Fetched batches:', data);
      return data || [];
    } catch (error) {
      console.error('Database error in getBatches:', error);
      return [];
    }
  },

  async createBatch(batchData) {
    try {
      console.log('Creating batch with data:', batchData);
      
      // Map the form data to match the actual database schema
      const batchToInsert = {
        name: batchData.name,
        department: batchData.department,
        year: batchData.year || new Date().getFullYear(),
        capacity: batchData.capacity ? parseInt(batchData.capacity) : 50,
        fees: batchData.fees ? parseFloat(batchData.fees) : 0,
        enrolled: batchData.enrolled || 0,
        status: batchData.status || 'upcoming'
        // Note: start_date, end_date, coordinator_email, program, prerequisites, description 
        // are not in the current database schema
      };

      console.log('Data to insert (matching database schema):', batchToInsert);
      
      const { data, error } = await supabaseAdmin
        .from('batches')
        .insert([batchToInsert])
        .select()
        .single()

      if (error) {
        console.error('Supabase error:', error);
        if (error.code === '42703') {
          const missingColumn = error.message.match(/'([^']+)'/)?.[1] || 'unknown';
          throw new Error(`Column '${missingColumn}' does not exist in your batches table. Please update your database schema or refresh your connection.`);
        } else if (error.code === '23505') {
          throw new Error('Batch already exists. Please use different values.');
        } else if (error.message.includes('schema cache')) {
          throw new Error('Database schema cache issue. Please refresh your page and try again.');
        } else {
          throw new Error(`Database error: ${error.message}`);
        }
      }
      
      console.log('Batch created successfully:', data);
      return data;
    } catch (error) {
      console.error('Error in createBatch:', error);
      throw error;
    }
  },

  async updateBatch(id, updates) {
    const { data, error } = await supabaseAdmin
      .from('batches')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async deleteBatch(id) {
    const { data, error } = await supabaseAdmin
      .from('batches')
      .delete()
      .eq('id', id)

    if (error) throw error
    return data
  },

  // Admin function to create users without email confirmation
  async createUserAsAdmin(userData) {
    try {
      console.log('Creating user as admin:', userData);

      // Create user with admin client (bypasses email confirmation)
      const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: userData.email,
        password: userData.password || 'TempPassword123!', // Generate a temp password if not provided
        email_confirm: true, // Automatically confirm email
        user_metadata: {
          full_name: userData.full_name,
          role: userData.role
        }
      });

      if (authError) {
        console.error('Error creating auth user:', authError);
        throw authError;
      }

      console.log('Auth user created:', authUser);

      // Create user profile in profiles table
      const profileData = {
        id: authUser.user.id,
        email: userData.email,
        full_name: userData.full_name,
        role: userData.role,
        avatar_url: userData.avatar_url || null,
        phone: userData.phone || null,
        created_at: new Date().toISOString()
        // Note: Removed student_id, year, and employee_id fields 
        // as they don't exist in the current profiles table schema
      };

      console.log('Creating profile with data:', profileData);

      const { data: profile, error: profileError } = await supabaseAdmin
        .from('profiles')
        .insert([profileData])
        .select()
        .single();

      if (profileError) {
        console.error('Error creating user profile:', profileError);
        // If profile creation fails, we should clean up the auth user
        try {
          await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
          console.log('Cleaned up auth user due to profile creation failure');
        } catch (cleanupError) {
          console.error('Failed to cleanup auth user:', cleanupError);
        }
        throw new Error(`Profile creation failed: ${profileError.message}`);
      }

      console.log('User created successfully:', { authUser: authUser.user, profile });
      
      return { 
        success: true, 
        user: authUser.user, 
        profile,
        message: 'User created successfully and can login immediately'
      };

    } catch (error) {
      console.error('Admin user creation error:', error);
      throw error;
    }
  },

  // Function to sync existing auth users to profiles table
  async syncAuthUsersToProfiles() {
    try {
      console.log('Syncing auth users to profiles table...');
      
      // Get all auth users
      const { data: authUsers, error: authError } = await supabaseAdmin.auth.admin.listUsers();
      
      if (authError) {
        console.error('Error fetching auth users:', authError);
        throw authError;
      }

      console.log('Found auth users:', authUsers.users.length);

      // Get existing profiles
      const { data: existingProfiles, error: profilesError } = await supabaseAdmin
        .from('profiles')
        .select('id, email');

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        throw profilesError;
      }

      const existingProfileIds = new Set(existingProfiles.map(p => p.id));
      console.log('Existing profiles:', existingProfileIds.size);

      // Find auth users that don't have profiles
      const usersWithoutProfiles = authUsers.users.filter(user => !existingProfileIds.has(user.id));
      console.log('Users without profiles:', usersWithoutProfiles.length);

      if (usersWithoutProfiles.length === 0) {
        return { message: 'All auth users already have profiles', synced: 0 };
      }

      // Create profiles for users that don't have them
      const profilesToCreate = usersWithoutProfiles.map(user => ({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.email.split('@')[0],
        role: user.user_metadata?.role || 'student',
        phone: user.user_metadata?.phone || null,
        avatar_url: null,
        created_at: user.created_at
      }));

      console.log('Creating profiles for users:', profilesToCreate);

      const { data: createdProfiles, error: createError } = await supabaseAdmin
        .from('profiles')
        .insert(profilesToCreate)
        .select();

      if (createError) {
        console.error('Error creating profiles:', createError);
        throw createError;
      }

      console.log('Successfully synced users to profiles:', createdProfiles.length);
      
      return { 
        message: `Successfully synced ${createdProfiles.length} users to profiles table`,
        synced: createdProfiles.length,
        profiles: createdProfiles
      };

    } catch (error) {
      console.error('Error syncing auth users to profiles:', error);
      throw error;
    }
  },

  // Delete individual message
  async deleteMessage(messageId) {
    try {
      console.log('Deleting message:', messageId);
      
      const { error } = await supabaseAdmin
        .from('messages')
        .delete()
        .eq('id', messageId);
        
      if (error) {
        console.error('Error deleting message:', error);
        throw error;
      }
      
      console.log('Message deleted successfully');
      return { success: true };
    } catch (error) {
      console.error('Error in deleteMessage:', error);
      throw error;
    }
  },

  // Delete entire conversation (all messages between two users)
  async deleteConversation(userId1, userId2) {
    try {
      console.log('Deleting conversation between users:', userId1, userId2);
      
      const { error } = await supabaseAdmin
        .from('messages')
        .delete()
        .or(`and(sender_id.eq.${userId1},recipient_id.eq.${userId2}),and(sender_id.eq.${userId2},recipient_id.eq.${userId1})`);
        
      if (error) {
        console.error('Error deleting conversation:', error);
        throw error;
      }
      
      console.log('Conversation deleted successfully');
      return { success: true };
    } catch (error) {
      console.error('Error in deleteConversation:', error);
      throw error;
    }
  }
}

// Export dbQueries as api for convenience
export const api = dbQueries

// Real-time subscriptions
export const subscriptions = {
  subscribeToMessages(userId, callback) {
    return supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `recipient_id=eq.${userId}`
        },
        callback
      )
      .subscribe()
  },

  subscribeToTickets(userId, userRole, callback) {
    const filter = userRole === 'student' 
      ? `student_id=eq.${userId}`
      : 'assigned_to_id=is.null'

    return supabase
      .channel('tickets')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tickets',
          filter
        },
        callback
      )
      .subscribe()
  },

  subscribeToAnnouncements(callback) {
    return supabase
      .channel('announcements')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'announcements'
        },
        callback
      )
      .subscribe()
  },

  // Lecturer creates appointment and sends message to student
  async createAppointmentAsLecturer(appointmentData) {
    try {
      console.log('Lecturer creating appointment:', appointmentData);
      
      // Convert the appointment data to match your database schema
      const appointmentDateTime = `${appointmentData.appointment_date}T${this.convertTo24Hour(appointmentData.appointment_time)}`;
      const startTime = new Date(appointmentDateTime);
      const endTime = new Date(startTime.getTime() + (appointmentData.duration || 30) * 60000);
      
      // Map meeting_type to match your database enum values
      const dbMeetingType = appointmentData.meeting_type === 'online' ? 'virtual' : 'physical';
      
      const dbAppointment = {
        student_id: appointmentData.student_id,
        lecturer_id: appointmentData.lecturer_id,
        title: appointmentData.title,
        description: appointmentData.description,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        meeting_type: dbMeetingType,
        status: appointmentData.status || 'confirmed'  // Use 'confirmed' as default
      };

      const { data, error } = await supabase
        .from('appointments')
        .insert([dbAppointment])
        .select()
        .single();

      // If status enum error, try different status values
      if (error && error.code === '22P02' && error.message.includes('appointment_status')) {
        console.log('Status "confirmed" not accepted, trying "completed"...');
        dbAppointment.status = 'completed';
        
        const { data: data2, error: error2 } = await supabase
          .from('appointments')
          .insert([dbAppointment])
          .select()
          .single();
          
        if (error2 && error2.code === '22P02' && error2.message.includes('appointment_status')) {
          console.log('Status "completed" not accepted, trying "cancelled"...');
          dbAppointment.status = 'cancelled';
          
          const { data: data3, error: error3 } = await supabase
            .from('appointments')
            .insert([dbAppointment])
            .select()
            .single();
            
          if (error3) {
            console.error('All status attempts failed. Error:', error3);
            console.error('Appointment data being inserted:', dbAppointment);
            console.error('Error details:', JSON.stringify(error3, null, 2));
            throw error3;
          }
          
          console.log('Successfully created appointment:', data3);
          
          // Send message to student about the appointment (lecturer creating appointment)
          try {
            const { data: studentData } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', appointmentData.student_id)
              .single();
            
            const studentName = studentData?.full_name || 'Student';
            
            const messageContent = dbMeetingType === 'virtual' 
              ? `Your lecturer has scheduled an appointment with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: Online Meeting\nDescription: ${appointmentData.description || 'No description provided'}`
              : `Your lecturer has scheduled an appointment with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: In-person Meeting\nDescription: ${appointmentData.description || 'No description provided'}`;
            
            await this.sendMessage({
              senderId: appointmentData.lecturer_id,
              recipientId: appointmentData.student_id,
              content: messageContent,
              subject: `Appointment Scheduled: ${appointmentData.title}`
            });
            
            console.log('Appointment notification sent to student');
          } catch (messageError) {
            console.error('Failed to send appointment notification:', messageError);
            // Don't throw error here - appointment was created successfully
          }
          
          return data3;
        } else if (error2) {
          console.error('Database error creating appointment:', error2);
          console.error('Appointment data being inserted:', dbAppointment);
          console.error('Error details:', JSON.stringify(error2, null, 2));
          throw error2;
        } else {
          console.log('Successfully created appointment:', data2);
          
          // Send message to student about the appointment (lecturer creating appointment)
          try {
            const { data: studentData } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', appointmentData.student_id)
              .single();
            
            const studentName = studentData?.full_name || 'Student';
            
            const messageContent = dbMeetingType === 'virtual' 
              ? `Your lecturer has scheduled an appointment with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: Online Meeting\nDescription: ${appointmentData.description || 'No description provided'}`
              : `Your lecturer has scheduled an appointment with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: In-person Meeting\nDescription: ${appointmentData.description || 'No description provided'}`;
            
            await this.sendMessage({
              senderId: appointmentData.lecturer_id,
              recipientId: appointmentData.student_id,
              content: messageContent,
              subject: `Appointment Scheduled: ${appointmentData.title}`
            });
            
            console.log('Appointment notification sent to student');
          } catch (messageError) {
            console.error('Failed to send appointment notification:', messageError);
            // Don't throw error here - appointment was created successfully
          }
          
          return data2;
        }
      } else if (error) {
        console.error('Database error creating appointment:', error);
        console.error('Appointment data being inserted:', dbAppointment);
        console.error('Error details:', JSON.stringify(error, null, 2));
        throw error;
      }
      
      console.log('Successfully created appointment:', data);
      
      // Send message to student about the appointment (lecturer creating appointment)
      try {
        const { data: studentData } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', appointmentData.student_id)
          .single();
        
        const studentName = studentData?.full_name || 'Student';
        
        const messageContent = dbMeetingType === 'virtual' 
          ? `Your lecturer has scheduled an appointment with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: Online Meeting\nDescription: ${appointmentData.description || 'No description provided'}`
          : `Your lecturer has scheduled an appointment with you:\n\nTitle: ${appointmentData.title}\nDate: ${new Date(startTime).toLocaleDateString()}\nTime: ${new Date(startTime).toLocaleTimeString()}\nType: In-person Meeting\nDescription: ${appointmentData.description || 'No description provided'}`;
        
        await this.sendMessage({
          senderId: appointmentData.lecturer_id,
          recipientId: appointmentData.student_id,
          content: messageContent,
          subject: `Appointment Scheduled: ${appointmentData.title}`
        });
        
        console.log('Appointment notification sent to student');
      } catch (messageError) {
        console.error('Failed to send appointment notification:', messageError);
        // Don't throw error here - appointment was created successfully
      }
      
      return data;
      
    } catch (error) {
      console.error('Error in createAppointmentAsLecturer:', error);
      throw error;
    }
  },

  // Lecturer creates appointment with Zoom and sends message to student
  async createAppointmentWithZoomAsLecturer(appointmentData) {
    try {
      console.log('Lecturer creating appointment with Zoom integration:', appointmentData);
      
      const {
        student_id,
        lecturer_id,
        title,
        description,
        appointment_date,
        appointment_time,
        meeting_type,
        duration = 30
      } = appointmentData;

      if (meeting_type === 'online') {
        // Mock Zoom meeting creation since we don't have actual Zoom API integration
        const mockZoomMeeting = {
          id: `zoom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          join_url: `https://zoom.us/j/${Math.floor(Math.random() * 1000000000)}?pwd=${Math.random().toString(36).substr(2, 10)}`,
          password: Math.random().toString(36).substr(2, 8),
          meeting_id: Math.floor(Math.random() * 1000000000).toString()
        };

        console.log('Mock Zoom meeting created:', mockZoomMeeting);

        // Create appointment with Zoom details (but don't store zoom fields in DB due to schema)
        const appointmentDateTime = `${appointment_date}T${this.convertTo24Hour(appointment_time)}`;
        const startTime = new Date(appointmentDateTime);
        const endTime = new Date(startTime.getTime() + duration * 60000);

        const dbMeetingType = meeting_type === 'online' ? 'virtual' : 'physical';

        let appointmentStatus = 'confirmed';

        const dbAppointment = {
          student_id,
          lecturer_id,
          title,
          description,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          meeting_type: dbMeetingType,
          status: appointmentStatus
        };

        let data;
        let finalError;

        // Try different status values
        const statusesToTry = ['confirmed', 'completed', 'cancelled'];
        
        for (const status of statusesToTry) {
          dbAppointment.status = status;
          console.log(`Trying status: ${status}`);
          
          const { data: insertData, error: insertError } = await supabase
            .from('appointments')
            .insert([dbAppointment])
            .select()
            .single();

          if (!insertError) {
            data = insertData;
            console.log(`Successfully created appointment with status: ${status}`);
            break;
          } else if (insertError.code === '22P02' && insertError.message.includes('appointment_status')) {
            console.log(`Status "${status}" not accepted, trying next...`);
            finalError = insertError;
            continue;
          } else {
            // Different error, throw immediately
            finalError = insertError;
            break;
          }
        }

        if (!data) {
          console.error('All status attempts failed. Final error:', finalError);
          throw finalError;
        }

        console.log('Successfully created appointment with Zoom:', data);

        // Send Zoom link to student via message
        try {
          const zoomMessage = `Zoom Meeting Details for: ${title}

Meeting ID: ${mockZoomMeeting.meeting_id}
Join URL: ${mockZoomMeeting.join_url}
Password: ${mockZoomMeeting.password}

Date: ${new Date(startTime).toLocaleDateString()}
Time: ${new Date(startTime).toLocaleTimeString()}

Please join the meeting at the scheduled time.`;

          await this.sendMessage({
            senderId: lecturer_id,
            recipientId: student_id,
            content: zoomMessage,
            subject: `Zoom Meeting Scheduled: ${title}`
          });

          console.log('Zoom link sent to student via message');
        } catch (messageError) {
          console.error('Failed to send Zoom link message:', messageError);
          // Don't throw - appointment was created successfully
        }

        // Send appointment notification emails (if email service was configured)
        try {
          console.log('Sending appointment notification emails...');
          console.log('Student email: undefined'); // Would need to get from profile
          console.log('Lecturer email: undefined'); // Would need to get from profile
          console.log('Meeting details:', mockZoomMeeting);
        } catch (emailError) {
          console.error('Failed to send notification emails:', emailError);
          // Don't throw - appointment was created successfully
        }

        return data;
      } else {
        // For non-online appointments, just create regular appointment
        return await this.createAppointmentAsLecturer(appointmentData);
      }
    } catch (error) {
      console.error('Error in createAppointmentWithZoomAsLecturer:', error);
      throw error;
    }
  }
}
