import React, { useState, useEffect, useRef } from 'react';
import { 
  PaperAirplaneIcon,
  MagnifyingGlassIcon,
  UserIcon,
  PhoneIcon,
  VideoCameraIcon,
  PlusIcon,
  XMarkIcon,
  TrashIcon,
  EllipsisVerticalIcon
} from '@heroicons/react/24/outline';
import { api, subscriptions } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';

const StudentMessages = () => {
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [lecturers, setLecturers] = useState([]);
  const [showLecturerSearch, setShowLecturerSearch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const [showConversationMenu, setShowConversationMenu] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (user?.id) {
      const subscription = subscriptions.subscribeToMessages(user.id, (payload) => {
        console.log('New message received:', payload);
        if (payload.eventType === 'INSERT') {
          const newMsg = payload.new;
          setMessages(prev => {
            const updatedMessages = [...prev, newMsg];
            return updatedMessages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
          });
          // Update conversations to reflect new message
          loadConversations();
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [user]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showConversationMenu && !event.target.closest('.conversation-menu')) {
        setShowConversationMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showConversationMenu]);

  const loadData = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      setError('');
      
      console.log('Loading conversations and lecturers...');
      const [conversationsData, lecturersData] = await Promise.all([
        api.getConversations(user.id),
        api.getLecturers()
      ]);
      
      console.log('Loaded conversations:', conversationsData);
      console.log('Loaded lecturers:', lecturersData);
      
      setConversations(conversationsData);
      setLecturers(lecturersData);
      
      // Select first conversation if available
      if (conversationsData.length > 0 && !selectedConversation) {
        setSelectedConversation(conversationsData[0]);
      }
    } catch (err) {
      console.error('Error loading messages data:', err);
      setError('Failed to load messages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadConversations = async () => {
    if (!user?.id) return;
    
    try {
      const conversationsData = await api.getConversations(user.id);
      setConversations(conversationsData);
    } catch (err) {
      console.error('Error loading conversations:', err);
    }
  };

  const loadMessages = async (recipientId) => {
    if (!user?.id) return;
    
    try {
      const messagesData = await api.getMessages(user.id);
      // Filter messages for this specific conversation
      const conversationMessages = messagesData.filter(msg => 
        (msg.sender_id === user.id && msg.recipient_id === recipientId) ||
        (msg.sender_id === recipientId && msg.recipient_id === user.id)
      );
      // Sort messages by creation time to ensure chronological order
      const sortedMessages = conversationMessages.sort((a, b) => 
        new Date(a.created_at) - new Date(b.created_at)
      );
      setMessages(sortedMessages);
    } catch (err) {
      console.error('Error loading messages:', err);
      setError('Failed to load messages.');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user?.id || sendingMessage) {
      console.log('Cannot send message:', {
        hasMessage: !!newMessage.trim(),
        hasConversation: !!selectedConversation,
        hasUser: !!user?.id,
        isSending: sendingMessage
      });
      return;
    }

    try {
      setSendingMessage(true);
      setError('');
      
      // Get the recipient ID from the selected conversation
      const recipientId = selectedConversation.user?.id;
      
      if (!recipientId) {
        throw new Error('No recipient ID found in selected conversation');
      }
      
      console.log('Sending message:', {
        senderId: user.id,
        recipientId: recipientId,
        content: newMessage.trim(),
        selectedConversation: selectedConversation
      });
      
      const messageData = await api.sendMessage(
        user.id,
        recipientId,
        newMessage.trim()
      );
      
      console.log('Message sent successfully:', messageData);
      
      // Add the new message to the current messages and sort them
      setMessages(prev => {
        const updatedMessages = [...prev, messageData];
        return updatedMessages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      });
      
      setNewMessage('');
      
      // Update conversations to reflect new message
      loadConversations();
    } catch (err) {
      console.error('Error sending message:', err);
      setError(`Failed to send message: ${err.message}`);
    } finally {
      setSendingMessage(false);
    }
  };

  const startNewConversation = async (lecturer) => {
    try {
      setError('');
      
      // Check if conversation already exists
      const existingConversation = conversations.find(conv => conv.id === lecturer.id);
      
      if (existingConversation) {
        setSelectedConversation(existingConversation);
      } else {
        // Create new conversation object
        const newConversation = {
          id: lecturer.id,
          user: {
            id: lecturer.id,
            full_name: lecturer.full_name,
            avatar_url: lecturer.avatar_url || null,
            role: 'lecturer'
          },
          lastMessage: null,
          unreadCount: 0,
          messages: []
        };
        
        setConversations(prev => [newConversation, ...prev]);
        setSelectedConversation(newConversation);
        setMessages([]);
      }
      
      setShowLecturerSearch(false);
    } catch (err) {
      console.error('Error starting conversation:', err);
      setError('Failed to start conversation.');
    }
  };

  // Delete individual message
  const deleteMessage = async (messageId) => {
    try {
      await api.deleteMessage(messageId);
      
      // Reload messages and conversations
      if (selectedConversation) {
        await loadMessages(selectedConversation.id);
      }
      await loadConversations();
    } catch (error) {
      console.error('Error deleting message:', error);
      setError('Failed to delete message');
    }
  };

  // Delete entire conversation
  const deleteConversation = async (userId1, userId2) => {
    try {
      await api.deleteConversation(userId1, userId2);
      
      // Clear selected conversation if it was deleted
      if (selectedConversation?.id === userId2) {
        setSelectedConversation(null);
        setMessages([]);
      }
      
      // Reload conversations
      await loadConversations();
      setShowDeleteConfirm(null);
      setShowConversationMenu(null);
    } catch (error) {
      console.error('Error deleting conversation:', error);
      setError('Failed to delete conversation');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredConversations = conversations.filter(conv =>
    conv.user.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLecturers = lecturers.filter(lecturer =>
    lecturer.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-container py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-11rem)]">
        {/* Conversations Sidebar */}
        <div className="lg:col-span-4 hidden lg:flex chat-sidebar-glass">
          {/* Search */}
          <div className="px-5 py-4 border-b border-white/30">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full rounded-xl bg-white/60 backdrop-blur-md border border-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm"
                />
              </div>
              <button
                onClick={() => setShowLecturerSearch(true)}
                className="p-2 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md hover:shadow-lg hover:scale-105 transition-all"
                title="New"
              >
                <PlusIcon className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mx-4 mt-2 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto space-y-0.5 pb-4">
            {filteredConversations.length === 0 ? (
              <div className="px-6 py-10 text-center text-slate-500">
                <UserIcon className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                <p className="text-sm font-medium">No conversations yet</p>
                <p className="text-xs mt-1">Use the + button to start</p>
              </div>
            ) : (
              filteredConversations.map(conversation => {
                const active = selectedConversation?.id === conversation.id;
                return (
                  <div key={conversation.id} className={`conversation-item ${active ? 'conversation-item-active' : 'conversation-item-hover'}`}> 
                    <div onClick={() => setSelectedConversation(conversation)} className="conversation-item-inner">
                      <div className="relative">
                        {conversation.user.avatar_url ? (
                          <img src={conversation.user.avatar_url} alt="Profile" className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white/50 shadow-md" />
                        ) : (
                          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold shadow-md">{conversation.user.full_name.charAt(0)}</div>
                        )}
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-400 ring-2 ring-white shadow-sm" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-800 truncate">{conversation.user.full_name}</h3>
                          {conversation.lastMessage && (
                            <span className="text-[10px] font-medium text-slate-500">{format(new Date(conversation.lastMessage.created_at),'HH:mm')}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-slate-500 truncate flex-1">{conversation.lastMessage ? conversation.lastMessage.content : 'Start a conversation...'}</p>
                          {conversation.unreadCount > 0 && (
                            <span className="inline-flex items-center justify-center rounded-full bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 shadow">{conversation.unreadCount}</span>
                          )}
                        </div>
                      </div>
                      <div className="relative conversation-menu">
                        <button
                          onClick={(e) => { e.stopPropagation(); setShowConversationMenu(showConversationMenu === conversation.id ? null : conversation.id); }}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/50"
                        >
                          <EllipsisVerticalIcon className="h-4 w-4" />
                        </button>
                        {showConversationMenu === conversation.id && (
                          <div className="absolute right-0 top-7 bg-white/90 backdrop-blur-xl border border-white/40 shadow-lg rounded-xl py-1 z-20 min-w-[140px]">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowDeleteConfirm({
                                  type:'conversation', id:conversation.id, name:conversation.user?.full_name || 'this conversation', userId1:user.id, userId2:conversation.user?.id
                                });
                                setShowConversationMenu(null);
                              }}
                              className="w-full px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50/60 flex items-center gap-2"
                            >
                              <TrashIcon className="h-4 w-4" /> Delete Conversation
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-8 chat-shell">
          <div className="chat-panel-glass">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="chat-header-glass">
                <div className="flex items-center gap-3">
                  {selectedConversation.user.avatar_url ? (
                    <img src={selectedConversation.user.avatar_url} alt="Profile" className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white/50 shadow" />
                  ) : (
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold shadow">{selectedConversation.user.full_name.charAt(0)}</div>
                  )}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">{selectedConversation.user.full_name}</h3>
                    <p className="text-[11px] font-medium text-slate-500 capitalize">{selectedConversation.user.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-white/50 transition">
                    <PhoneIcon className="h-5 w-5" />
                  </button>
                  <button className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-white/50 transition">
                    <VideoCameraIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="chat-messages-surface">
                {messages.length === 0 ? (
                  <div className="text-center text-slate-500 mt-8">
                    <UserIcon className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                    <p className="text-sm font-medium">No messages yet</p>
                    <p className="text-xs mt-1">Send a message to begin</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.sender_id === user?.id ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div className="group relative max-w-[75%]">
                        {message.sender_id === user?.id ? (
                          <div className="bubble-sent">
                            <span className="bubble-sent-inner">{message.content}</span>
                            <span className="bubble-sent-meta">{format(new Date(message.created_at),'HH:mm')}</span>
                          </div>
                        ) : (
                          <div className="bubble-received">
                            <span className="bubble-received-inner">{message.content}</span>
                            <span className="bubble-received-meta">{format(new Date(message.created_at),'HH:mm')}</span>
                          </div>
                        )}
                        
                        {/* Delete button for individual messages */}
                        <button
                          onClick={() => setShowDeleteConfirm({
                            type: 'message',
                            id: message.id,
                            content: message.content.length > 50 ? message.content.substring(0, 50) + '...' : message.content
                          })}
                          className={`absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded ${
                            message.sender_id === user?.id 
                              ? '-left-7 text-red-500 hover:text-red-600' 
                              : '-right-7 text-red-500 hover:text-red-600'
                          }`}
                          title="Delete message"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="chat-input-bar">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  className="chat-textarea"
                  rows="2"
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim() || sendingMessage}
                  className="chat-send-btn"
                >
                  {sendingMessage ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/40 border-t-white"></div>
                  ) : (
                    <PaperAirplaneIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
            </>
          ) : (
            /* No Chat Selected */
            <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-white/40 to-transparent rounded-2xl border border-white/40 backdrop-blur-xl m-3">
              <div className="text-center text-slate-500">
                <UserIcon className="h-16 w-16 mx-auto mb-4 text-slate-300" />
                <h3 className="text-lg font-semibold mb-2 text-slate-700">Select a conversation</h3>
                <p className="text-sm">Choose a conversation to start messaging</p>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Lecturer Search Modal */}
      {showLecturerSearch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={()=>setShowLecturerSearch(false)} />
          <div className="relative w-full max-w-md glass-surface p-0 overflow-hidden">
            <div className="flex items-center justify-between px-6 h-16 border-b border-white/30">
              <h3 className="text-sm font-semibold text-slate-800 tracking-wide">Start Conversation</h3>
              <button onClick={()=>setShowLecturerSearch(false)} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/50">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 pt-5 space-y-4">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input type="text" placeholder="Search lecturers..." value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 w-full rounded-xl bg-white/70 backdrop-blur-md border border-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/40 text-sm" />
              </div>
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {filteredLecturers.length === 0 ? (
                  <div className="text-center text-slate-500 py-10 text-sm">No lecturers found</div>
                ) : filteredLecturers.map(lecturer => (
                  <button key={lecturer.id} onClick={()=>startNewConversation(lecturer)} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/60 transition text-left group">
                    {lecturer.avatar_url ? (
                      <img src={lecturer.avatar_url} alt="Profile" className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/50 shadow" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold shadow">{lecturer.full_name.charAt(0)}</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{lecturer.full_name}</p>
                      <p className="text-[11px] text-slate-500">{lecturer.email}</p>
                    </div>
                    <span className="opacity-0 group-hover:opacity-100 text-[11px] font-medium text-blue-600 transition">Start</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {showDeleteConfirm.type === 'conversation' ? 'Delete Conversation' : 'Delete Message'}
                </h3>
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-6">
                <p className="text-gray-600">
                  {showDeleteConfirm.type === 'conversation' 
                    ? `Are you sure you want to delete your conversation with ${showDeleteConfirm.name}? This will permanently delete all messages in this conversation.`
                    : `Are you sure you want to delete this message: "${showDeleteConfirm.content}"?`
                  }
                </p>
                <p className="text-sm text-red-600 mt-2">This action cannot be undone.</p>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (showDeleteConfirm.type === 'conversation') {
                      deleteConversation(showDeleteConfirm.userId1, showDeleteConfirm.userId2);
                    } else {
                      deleteMessage(showDeleteConfirm.id);
                    }
                    setShowDeleteConfirm(null);
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentMessages;
