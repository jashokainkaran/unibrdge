// Clean, working version matching StudentMessages.jsx but with green/emerald theme and lecturer logic
import React, { useState, useEffect, useRef } from 'react';
import {
  PaperAirplaneIcon,
  MagnifyingGlassIcon,
  UserIcon,
  PlusIcon,
  XMarkIcon,
  TrashIcon,
  EllipsisVerticalIcon
} from '@heroicons/react/24/outline';
import { dbQueries, supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

const LecturerMessages = () => {
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState([]);
  const [showStudentSearch, setShowStudentSearch] = useState(false);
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
      const [conversationsData, studentsData] = await Promise.all([
        dbQueries.getConversations(user.id),
        dbQueries.getStudents()
      ]);
      setConversations(conversationsData || []);
      setStudents(studentsData || []);
      if (conversationsData.length > 0 && !selectedConversation) {
        setSelectedConversation(conversationsData[0]);
      }
    } catch (err) {
      setError('Failed to load messages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (recipientId) => {
    if (!user?.id) return;
    try {
      const messagesData = await dbQueries.getMessages(user.id);
      const conversationMessages = messagesData.filter(msg =>
        (msg.sender_id === user.id && msg.recipient_id === recipientId) ||
        (msg.sender_id === recipientId && msg.recipient_id === user.id)
      );
      const sortedMessages = conversationMessages.sort((a, b) =>
        new Date(a.created_at) - new Date(b.created_at)
      );
      setMessages(sortedMessages);
    } catch (err) {
      setError('Failed to load messages.');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user?.id || sendingMessage) return;
    try {
      setSendingMessage(true);
      setError('');
      const recipientId = selectedConversation.user?.id;
      if (!recipientId) throw new Error('No recipient ID found in selected conversation');
      const messageData = await dbQueries.sendMessage(
        user.id,
        recipientId,
        newMessage.trim()
      );
      setMessages(prev => {
        const updatedMessages = [...prev, messageData];
        return updatedMessages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      });
      setNewMessage('');
      loadConversations();
    } catch (err) {
      setError(`Failed to send message: ${err.message}`);
    } finally {
      setSendingMessage(false);
    }
  };

  const loadConversations = async () => {
    if (!user?.id) return;
    try {
      const conversationsData = await dbQueries.getConversations(user.id);
      setConversations(conversationsData);
    } catch (err) {}
  };

  const startNewConversation = async (student) => {
    try {
      setError('');
      const existingConversation = conversations.find(conv => conv.id === student.id);
      if (existingConversation) {
        setSelectedConversation(existingConversation);
      } else {
        const newConversation = {
          id: student.id,
          user: {
            id: student.id,
            full_name: student.full_name,
            avatar_url: student.avatar_url || null,
            role: 'student',
            email: student.email
          },
          lastMessage: null,
          unreadCount: 0,
          messages: []
        };
        setConversations(prev => [newConversation, ...prev]);
        setSelectedConversation(newConversation);
        setMessages([]);
      }
      setShowStudentSearch(false);
    } catch (err) {
      setError('Failed to start conversation.');
    }
  };

  const deleteMessage = async (messageId) => {
    try {
      await dbQueries.deleteMessage(messageId);
      if (selectedConversation) {
        await loadMessages(selectedConversation.id);
      }
      await loadConversations();
    } catch (error) {
      setError('Failed to delete message');
    }
  };

  const deleteConversation = async (userId1, userId2) => {
    try {
      await dbQueries.deleteConversation(userId1, userId2);
      if (selectedConversation?.id === userId2) {
        setSelectedConversation(null);
        setMessages([]);
      }
      await loadConversations();
      setShowDeleteConfirm(null);
      setShowConversationMenu(null);
    } catch (error) {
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
    conv.user.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredStudents = students.filter(student =>
    student.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-container py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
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
                  className="pl-10 pr-4 py-2 w-full rounded-xl bg-white/60 backdrop-blur-md border border-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 text-sm"
                />
              </div>
              <button
                onClick={() => setShowStudentSearch(true)}
                className="p-2 rounded-xl bg-gradient-to-br from-emerald-600 to-green-600 text-white shadow-md hover:shadow-lg hover:scale-105 transition-all"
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
                  <div key={conversation.id} className={`conversation-item ${active ? 'conversation-item-active ring-1 ring-emerald-500/40' : 'conversation-item-hover'}`}>
                    <div onClick={() => setSelectedConversation(conversation)} className="conversation-item-inner">
                      <div className="relative">
                        {conversation.user.avatar_url ? (
                          <img src={conversation.user.avatar_url} alt="Profile" className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white/50 shadow-md" />
                        ) : (
                          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white font-semibold shadow-md">{conversation.user.full_name.charAt(0)}</div>
                        )}
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-400 ring-2 ring-white shadow-sm" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-800 truncate">{conversation.user.full_name}</h3>
                          {conversation.lastMessage && (
                            <span className="text-[10px] font-medium text-slate-500">{new Date(conversation.lastMessage.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-slate-500 truncate flex-1">{conversation.lastMessage ? conversation.lastMessage.content : 'Start a conversation...'}</p>
                          {conversation.unreadCount > 0 && (
                            <span className="inline-flex items-center justify-center rounded-full bg-emerald-600 text-white text-[10px] font-semibold px-2 py-0.5 shadow">{conversation.unreadCount}</span>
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
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white font-semibold shadow">{selectedConversation.user.full_name.charAt(0)}</div>
                  )}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">{selectedConversation.user.full_name}</h3>
                    <p className="text-[11px] font-medium text-slate-500 capitalize">{selectedConversation.user.role}</p>
                  </div>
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
                          <div className="bubble-sent-emerald">
                            <span className="bubble-sent-emerald-inner">{message.content}</span>
                            <span className="bubble-sent-emerald-meta">{new Date(message.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
                          </div>
                        ) : (
                          <div className="bubble-received">
                            <span className="bubble-received-inner">{message.content}</span>
                            <span className="bubble-received-meta">{new Date(message.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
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
                  className="chat-send-btn-emerald"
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

      {/* Student Search Modal */}
      {showStudentSearch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={()=>setShowStudentSearch(false)} />
          <div className="relative w-full max-w-md glass-surface p-0 overflow-hidden">
            <div className="flex items-center justify-between px-6 h-16 border-b border-white/30">
              <h3 className="text-sm font-semibold text-slate-800 tracking-wide">Start Conversation</h3>
              <button onClick={()=>setShowStudentSearch(false)} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/50">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 pt-5 space-y-4">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input type="text" placeholder="Search students..." value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 w-full rounded-xl bg-white/70 backdrop-blur-md border border-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 text-sm" />
              </div>
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {filteredStudents.length === 0 ? (
                  <div className="text-center text-slate-500 py-10 text-sm">No students found</div>
                ) : filteredStudents.map(student => (
                  <button key={student.id} onClick={()=>startNewConversation(student)} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/60 transition text-left group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white font-semibold shadow">{student.full_name.charAt(0)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{student.full_name}</p>
                      <p className="text-[11px] text-slate-500">{student.email}</p>
                    </div>
                    <span className="opacity-0 group-hover:opacity-100 text-[11px] font-medium text-emerald-600 transition">Start</span>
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

export default LecturerMessages;
