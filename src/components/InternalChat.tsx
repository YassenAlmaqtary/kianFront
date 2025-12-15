import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Users, X, Paperclip, Smile, Search, MoreVertical, Phone, Video, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_role: string;
  content: string;
  timestamp: string;
  read: boolean;
  type: 'text' | 'image' | 'file';
}

interface ChatUser {
  id: string;
  name: string;
  role: string;
  online: boolean;
  unread: number;
  lastMessage?: string;
  avatar: string;
}

interface InternalChatProps {
  onClose: () => void;
}

export function InternalChat({ onClose }: InternalChatProps) {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadUsers();
    const interval = setInterval(loadUsers, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedUser) {
      loadMessages(selectedUser.id);
      const interval = setInterval(() => loadMessages(selectedUser.id), 3000);
      return () => clearInterval(interval);
    }
  }, [selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadUsers = async () => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', user?.id);

      if (data) {
        const chatUsers: ChatUser[] = data.map(u => ({
          id: u.id,
          name: u.full_name || 'مستخدم',
          role: u.role || 'موظف',
          online: Math.random() > 0.3,
          unread: Math.floor(Math.random() * 3),
          lastMessage: 'آخر رسالة...',
          avatar: u.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.full_name || 'User')}&background=random`
        }));
        setUsers(chatUsers);
      }
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const loadMessages = async (userId: string) => {
    const mockMessages: Message[] = [
      {
        id: '1',
        sender_id: userId,
        sender_name: selectedUser?.name || 'مستخدم',
        sender_role: selectedUser?.role || 'موظف',
        content: 'مرحباً! كيف يمكنني مساعدتك؟',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        read: true,
        type: 'text'
      },
      {
        id: '2',
        sender_id: user?.id || '',
        sender_name: profile?.full_name || 'أنت',
        sender_role: profile?.role || 'admin',
        content: 'هل يمكنك مراجعة التقرير المالي؟',
        timestamp: new Date(Date.now() - 3000000).toISOString(),
        read: true,
        type: 'text'
      },
      {
        id: '3',
        sender_id: userId,
        sender_name: selectedUser?.name || 'مستخدم',
        sender_role: selectedUser?.role || 'موظف',
        content: 'بالتأكيد، سأراجعه الآن وأرسل لك الملاحظات',
        timestamp: new Date(Date.now() - 2400000).toISOString(),
        read: true,
        type: 'text'
      },
      {
        id: '4',
        sender_id: user?.id || '',
        sender_name: profile?.full_name || 'أنت',
        sender_role: profile?.role || 'admin',
        content: 'شكراً جزيلاً! في انتظار ردك',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        read: true,
        type: 'text'
      }
    ];
    setMessages(mockMessages);
  };

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedUser) return;

    const message: Message = {
      id: Date.now().toString(),
      sender_id: user?.id || '',
      sender_name: profile?.full_name || 'أنت',
      sender_role: profile?.role || 'admin',
      content: newMessage,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'text'
    };

    setMessages([...messages, message]);
    setNewMessage('');

    setTimeout(() => {
      const reply: Message = {
        id: (Date.now() + 1).toString(),
        sender_id: selectedUser.id,
        sender_name: selectedUser.name,
        sender_role: selectedUser.role,
        content: 'تم استلام رسالتك، سأرد عليك قريباً',
        timestamp: new Date().toISOString(),
        read: false,
        type: 'text'
      };
      setMessages(prev => [...prev, reply]);
    }, 2000);
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: 'bg-purple-100 text-purple-800',
      accountant: 'bg-blue-100 text-blue-800',
      cashier: 'bg-green-100 text-green-800',
      salesperson: 'bg-orange-100 text-orange-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      admin: 'مدير',
      accountant: 'محاسب',
      cashier: 'أمين صندوق',
      salesperson: 'موظف مبيعات'
    };
    return labels[role] || 'موظف';
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-6xl h-[600px] bg-white rounded-2xl shadow-2xl border-2 border-gray-200 flex overflow-hidden" onClick={(e) => e.stopPropagation()}>
      {/* Users List */}
      <div className="w-80 border-l border-gray-200 flex flex-col">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Users className="w-5 h-5" />
              المراسلات الداخلية
            </h3>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/60" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="بحث..."
              className="w-full pr-10 pl-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredUsers.map(u => (
            <div
              key={u.id}
              onClick={() => setSelectedUser(u)}
              className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                selectedUser?.id === u.id ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={u.avatar}
                    alt={u.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {u.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-gray-900 truncate">{u.name}</h4>
                    {u.unread > 0 && (
                      <span className="w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center flex-shrink-0">
                        {u.unread}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getRoleColor(u.role)}`}>
                      {getRoleLabel(u.role)}
                    </span>
                    <span className="text-xs text-gray-500 truncate">{u.lastMessage}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={selectedUser.avatar}
                      alt={selectedUser.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    {selectedUser.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{selectedUser.name}</h4>
                    <p className="text-xs text-gray-500">
                      {selectedUser.online ? 'متصل الآن' : 'غير متصل'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Phone className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Video className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <MoreVertical className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((msg, idx) => {
                const isOwn = msg.sender_id === user?.id;
                return (
                  <div key={idx} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] ${isOwn ? 'order-2' : 'order-1'}`}>
                      {!isOwn && (
                        <div className="text-xs text-gray-500 mb-1 flex items-center gap-2">
                          <span className="font-medium">{msg.sender_name}</span>
                          <span className={`px-2 py-0.5 rounded-full ${getRoleColor(msg.sender_role)}`}>
                            {getRoleLabel(msg.sender_role)}
                          </span>
                        </div>
                      )}
                      <div
                        className={`rounded-2xl px-4 py-3 ${
                          isOwn
                            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-br-none'
                            : 'bg-white text-gray-900 rounded-bl-none shadow-md'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                      </div>
                      <div className={`text-xs text-gray-400 mt-1 ${isOwn ? 'text-left' : 'text-right'}`}>
                        {formatTime(msg.timestamp)}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="bg-white border-t border-gray-200 p-4">
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Paperclip className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <ImageIcon className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Smile className="w-5 h-5 text-gray-600" />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="اكتب رسالتك..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">اختر محادثة للبدء</p>
            </div>
          </div>
        )}
      </div>
    </div>
    </div>
  );
}
