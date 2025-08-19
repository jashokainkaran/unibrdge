// Mock data for UniBridge platform

export const mockUsers = {
  student: {
    id: 'stu001',
    name: 'Alex Johnson',
    email: 'alex.johnson@university.edu',
    role: 'student',
    batch: 'CS-2024-A',
    year: '3rd Year',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    studentId: 'CS2024001',
    attendance: 85,
    warnings: [
      {
        id: 'w001',
        message: 'Low attendance in Database Systems (75%)',
        type: 'attendance',
        date: '2024-07-20',
        severity: 'warning'
      }
    ]
  },
  lecturer: {
    id: 'lec001',
    name: 'Dr. Sarah Martinez',
    email: 'sarah.martinez@university.edu',
    role: 'lecturer',
    department: 'Computer Science',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
    subjects: ['Database Systems', 'Web Development', 'Software Engineering']
  },
  admin: {
    id: 'adm001',
    name: 'Michael Chen',
    email: 'michael.chen@university.edu',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    department: 'Academic Affairs'
  }
};

export const mockTimetable = [
  {
    id: 'tt001',
    subject: 'Database Systems',
    lecturer: 'Dr. Sarah Martinez',
    time: '09:00 AM - 10:30 AM',
    room: 'CS-101',
    date: '2024-07-25',
    type: 'lecture',
    batch: 'CS-2024-A',
    notes: 'SQL Queries and Optimization'
  },
  {
    id: 'tt002',
    subject: 'Web Development',
    lecturer: 'Prof. John Smith',
    time: '11:00 AM - 12:30 PM',
    room: 'CS-102',
    date: '2024-07-25',
    type: 'practical',
    batch: 'CS-2024-A',
    notes: 'React.js Components'
  },
  {
    id: 'tt003',
    subject: 'Software Engineering',
    lecturer: 'Dr. Sarah Martinez',
    time: '02:00 PM - 03:30 PM',
    room: 'CS-103',
    date: '2024-07-25',
    type: 'lecture',
    batch: 'CS-2024-A',
    notes: 'Agile Methodologies'
  }
];

export const mockAnnouncements = [
  {
    id: 'ann001',
    title: 'Mid-term Examination Schedule Released',
    content: 'The mid-term examination schedule for all subjects has been published. Please check your individual timetables.',
    author: 'Academic Office',
    date: '2024-07-24',
    type: 'institution',
    priority: 'high',
    targetBatch: 'all'
  },
  {
    id: 'ann002',
    title: 'Database Systems - Assignment Deadline Extended',
    content: 'The deadline for Database Systems Assignment 3 has been extended to July 30th due to technical difficulties.',
    author: 'Dr. Sarah Martinez',
    date: '2024-07-23',
    type: 'subject',
    priority: 'medium',
    targetBatch: 'CS-2024-A',
    subject: 'Database Systems'
  },
  {
    id: 'ann003',
    title: 'Library Maintenance Notice',
    content: 'The university library will be closed for maintenance on July 27th from 6 PM to 10 PM.',
    author: 'Library Administration',
    date: '2024-07-22',
    type: 'institution',
    priority: 'low',
    targetBatch: 'all'
  }
];

export const mockTickets = [
  {
    id: 'tick001',
    title: 'Cannot access course materials for Database Systems',
    description: 'I am unable to download the lecture slides from the resource center. Getting a 404 error.',
    studentId: 'stu001',
    studentName: 'Alex Johnson',
    subject: 'Database Systems',
    priority: 'medium',
    status: 'open',
    category: 'technical',
    createdDate: '2024-07-24',
    lastUpdated: '2024-07-24',
    assignedTo: 'Dr. Sarah Martinez',
    responses: []
  },
  {
    id: 'tick002',
    title: 'Grade dispute for Web Development Quiz 2',
    description: 'I believe there was an error in grading my quiz. Question 5 was marked incorrect but my answer matches the provided solution.',
    studentId: 'stu001',
    studentName: 'Alex Johnson',
    subject: 'Web Development',
    priority: 'low',
    status: 'in-progress',
    category: 'academic',
    createdDate: '2024-07-23',
    lastUpdated: '2024-07-24',
    assignedTo: 'Prof. John Smith',
    responses: [
      {
        id: 'resp001',
        author: 'Prof. John Smith',
        message: 'I will review your quiz and get back to you by tomorrow.',
        date: '2024-07-24',
        isStaff: true
      }
    ]
  }
];

export const mockForumPosts = [
  {
    id: 'post001',
    title: 'Help with SQL JOIN operations',
    content: 'Can someone explain the difference between INNER JOIN and LEFT JOIN with examples?',
    author: 'Alex Johnson',
    authorId: 'stu001',
    batch: 'CS-2024-A',
    subject: 'Database Systems',
    date: '2024-07-24',
    replies: [
      {
        id: 'reply001',
        content: 'INNER JOIN returns only matching records from both tables, while LEFT JOIN returns all records from the left table and matching ones from the right.',
        author: 'Dr. Sarah Martinez',
        authorId: 'lec001',
        date: '2024-07-24',
        isStaff: true,
        isPinned: true
      },
      {
        id: 'reply002',
        content: 'Thanks Dr. Martinez! That clarifies it. Could you also provide a practical example?',
        author: 'Mike Wilson',
        authorId: 'stu002',
        date: '2024-07-24',
        isStaff: false
      }
    ],
    tags: ['sql', 'joins', 'database'],
    upvotes: 5,
    isResolved: true
  },
  {
    id: 'post002',
    title: 'React useState hook not updating state immediately',
    content: 'I am updating state with useState but when I console.log immediately after, it shows the old value. Why is this happening?',
    author: 'Emma Davis',
    authorId: 'stu003',
    batch: 'CS-2024-A',
    subject: 'Web Development',
    date: '2024-07-23',
    replies: [
      {
        id: 'reply003',
        content: 'This is because state updates are asynchronous. Use useEffect to see the updated value or access it in the next render.',
        author: 'Prof. John Smith',
        authorId: 'lec002',
        date: '2024-07-23',
        isStaff: true
      }
    ],
    tags: ['react', 'hooks', 'state'],
    upvotes: 8,
    isResolved: false
  }
];

export const mockChats = [
  {
    id: 'chat001',
    participants: ['stu001', 'lec001'],
    lastMessage: {
      id: 'msg005',
      sender: 'lec001',
      senderName: 'Dr. Sarah Martinez',
      content: 'Your assignment submission looks good. Well done!',
      timestamp: '2024-07-24T15:30:00Z',
      type: 'text'
    },
    unreadCount: 0,
    messages: [
      {
        id: 'msg001',
        sender: 'stu001',
        senderName: 'Alex Johnson',
        content: 'Hi Dr. Martinez, I have a question about the database assignment.',
        timestamp: '2024-07-24T10:00:00Z',
        type: 'text'
      },
      {
        id: 'msg002',
        sender: 'lec001',
        senderName: 'Dr. Sarah Martinez',
        content: 'Sure! What would you like to know?',
        timestamp: '2024-07-24T10:05:00Z',
        type: 'text'
      },
      {
        id: 'msg003',
        sender: 'stu001',
        senderName: 'Alex Johnson',
        content: 'Should I use normalization for the customer table?',
        timestamp: '2024-07-24T10:07:00Z',
        type: 'text'
      },
      {
        id: 'msg004',
        sender: 'lec001',
        senderName: 'Dr. Sarah Martinez',
        content: 'Yes, definitely. Make sure to apply 3NF for optimal design.',
        timestamp: '2024-07-24T10:10:00Z',
        type: 'text'
      },
      {
        id: 'msg005',
        sender: 'lec001',
        senderName: 'Dr. Sarah Martinez',
        content: 'Your assignment submission looks good. Well done!',
        timestamp: '2024-07-24T15:30:00Z',
        type: 'text'
      }
    ]
  }
];

export const mockAppointments = [
  {
    id: 'app001',
    title: 'Office Hours - Database Query Help',
    lecturerName: 'Dr. Sarah Martinez',
    lecturerId: 'lec001',
    studentName: 'Alex Johnson',
    studentId: 'stu001',
    date: '2024-07-26',
    time: '02:00 PM - 02:30 PM',
    type: 'in-person',
    location: 'Office CS-205',
    status: 'confirmed',
    description: 'Help with complex SQL queries for assignment',
    zoomLink: null
  },
  {
    id: 'app002',
    title: 'Project Discussion',
    lecturerName: 'Prof. John Smith',
    lecturerId: 'lec002',
    studentName: 'Alex Johnson',
    studentId: 'stu001',
    date: '2024-07-27',
    time: '10:00 AM - 10:30 AM',
    type: 'zoom',
    location: 'Online',
    status: 'pending',
    description: 'Discuss final project requirements and timeline',
    zoomLink: 'https://zoom.us/j/123456789'
  }
];

export const mockResources = [
  {
    id: 'res001',
    title: 'Database Design Fundamentals - Lecture Slides',
    subject: 'Database Systems',
    type: 'slides',
    uploadDate: '2024-07-20',
    uploadedBy: 'Dr. Sarah Martinez',
    fileSize: '2.5 MB',
    fileType: 'pdf',
    batch: 'CS-2024-A',
    downloadCount: 45,
    tags: ['database', 'design', 'fundamentals']
  },
  {
    id: 'res002',
    title: 'React Components Best Practices',
    subject: 'Web Development',
    type: 'notes',
    uploadDate: '2024-07-22',
    uploadedBy: 'Prof. John Smith',
    fileSize: '1.8 MB',
    fileType: 'pdf',
    batch: 'CS-2024-A',
    downloadCount: 32,
    tags: ['react', 'components', 'best-practices']
  },
  {
    id: 'res003',
    title: 'SQL Practice Exercises',
    subject: 'Database Systems',
    type: 'exercises',
    uploadDate: '2024-07-21',
    uploadedBy: 'Dr. Sarah Martinez',
    fileSize: '856 KB',
    fileType: 'pdf',
    batch: 'CS-2024-A',
    downloadCount: 67,
    tags: ['sql', 'practice', 'exercises']
  }
];

export const mockBatches = [
  {
    id: 'batch001',
    name: 'CS-2024-A',
    year: '3rd Year',
    department: 'Computer Science',
    studentCount: 45,
    subjects: ['Database Systems', 'Web Development', 'Software Engineering'],
    classRepresentative: 'Alex Johnson'
  },
  {
    id: 'batch002',
    name: 'CS-2024-B',
    year: '3rd Year',
    department: 'Computer Science',
    studentCount: 42,
    subjects: ['Database Systems', 'Web Development', 'Software Engineering'],
    classRepresentative: 'Sarah Connor'
  },
  {
    id: 'batch003',
    name: 'IT-2023-A',
    year: '4th Year',
    department: 'Information Technology',
    studentCount: 38,
    subjects: ['Advanced Algorithms', 'System Design', 'Project Management'],
    classRepresentative: 'John Doe'
  }
];

export const mockNotifications = [
  {
    id: 'notif001',
    title: 'New assignment posted',
    message: 'Database Systems Assignment 4 has been posted',
    type: 'academic',
    read: false,
    date: '2024-07-24T14:30:00Z',
    actionUrl: '/student/resources'
  },
  {
    id: 'notif002',
    title: 'Appointment confirmed',
    message: 'Your appointment with Dr. Sarah Martinez has been confirmed',
    type: 'appointment',
    read: false,
    date: '2024-07-24T12:00:00Z',
    actionUrl: '/student/appointments'
  },
  {
    id: 'notif003',
    title: 'New forum reply',
    message: 'Dr. Martinez replied to your SQL question',
    type: 'forum',
    read: true,
    date: '2024-07-24T09:15:00Z',
    actionUrl: '/student/forum'
  }
];
