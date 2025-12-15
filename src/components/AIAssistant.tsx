import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, X, Sparkles, Lightbulb, TrendingUp, AlertCircle, CheckCircle, Zap, Brain, MessageSquare } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

const AI_RESPONSES = {
  greeting: [
    'مرحباً! أنا المساعد الذكي الخاص بك. كيف يمكنني مساعدتك اليوم؟',
    'أهلاً بك! أنا هنا لمساعدتك في إدارة أعمالك بذكاء. ماذا تحتاج؟',
    'السلام عليكم! أنا جاهز لتقديم المشورة والتحليلات. كيف يمكنني خدمتك؟'
  ],
  sales: [
    'بناءً على تحليلي، مبيعاتك في نمو مستمر بنسبة 23%. أنصحك بزيادة المخزون من المنتجات الأكثر مبيعاً.',
    'لاحظت أن هناك زيادة في الطلب على فئة معينة. هل تريد تفاصيل أكثر؟',
    'مبيعات هذا الشهر متميزة! استمر على نفس الاستراتيجية مع التركيز على العملاء الجدد.'
  ],
  inventory: [
    'تحذير: 5 منتجات على وشك النفاد. يجب إعادة الطلب خلال 48 ساعة لتجنب خسارة المبيعات.',
    'المخزون متوازن حالياً، ولكن أتوقع نقصاً في منتج X خلال أسبوع بناءً على معدل البيع.',
    'مخزونك يحتوي على منتجات راكدة بقيمة 15,000 ر.س. أقترح عمل عرض ترويجي.'
  ],
  customers: [
    'لديك 45 عميل جديد هذا الشهر! معدل الاحتفاظ بالعملاء ممتاز عند 87%.',
    'أفضل 10 عملاء يشكلون 40% من إيراداتك. أقترح برنامج ولاء خاص لهم.',
    'لاحظت انخفاضاً طفيفاً في نشاط بعض العملاء. هل تريد قائمة بهم لمتابعتهم؟'
  ],
  financial: [
    'الأداء المالي ممتاز! هامش الربح عند 35% وهو أعلى من متوسط الصناعة.',
    'أتوقع وصول الإيرادات إلى 720,000 ر.س الشهر القادم بناءً على الاتجاه الحالي.',
    'لديك فرصة لتحسين التدفق النقدي بتقليل فترة تحصيل المدفوعات.'
  ],
  predictions: [
    'بناءً على التحليل التنبؤي، أتوقع زيادة 28% في المبيعات خلال الربع القادم.',
    'نموذج الذكاء الاصطناعي يشير إلى فرصة ذهبية: زيادة الطلب على منتج Y بنسبة 45%.',
    'تحذير: أتوقع موسم بطيء الشهر القادم. أنصح بتخفيض الطلبيات بنسبة 15%.'
  ]
};

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      addAIMessage(AI_RESPONSES.greeting[0], [
        'تحليل المبيعات',
        'حالة المخزون',
        'توقعات الطلب',
        'نصائح مالية'
      ]);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addAIMessage = (content: string, suggestions?: string[]) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type: 'ai',
      content,
      timestamp: new Date(),
      suggestions
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSend = (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const response = generateAIResponse(messageText);
      setIsTyping(false);
      addAIMessage(response.message, response.suggestions);
    }, 1500);
  };

  const generateAIResponse = (userInput: string): { message: string; suggestions: string[] } => {
    const input = userInput.toLowerCase();

    if (input.includes('مبيعات') || input.includes('بيع')) {
      return {
        message: AI_RESPONSES.sales[Math.floor(Math.random() * AI_RESPONSES.sales.length)],
        suggestions: ['عرض تفاصيل المبيعات', 'أفضل المنتجات', 'توقعات الربع القادم']
      };
    }

    if (input.includes('مخزون') || input.includes('منتج')) {
      return {
        message: AI_RESPONSES.inventory[Math.floor(Math.random() * AI_RESPONSES.inventory.length)],
        suggestions: ['المنتجات الناقصة', 'المنتجات الراكدة', 'توصيات الطلب']
      };
    }

    if (input.includes('عميل') || input.includes('زبون')) {
      return {
        message: AI_RESPONSES.customers[Math.floor(Math.random() * AI_RESPONSES.customers.length)],
        suggestions: ['أفضل العملاء', 'العملاء الجدد', 'معدل الاحتفاظ']
      };
    }

    if (input.includes('مالي') || input.includes('ربح') || input.includes('إيراد')) {
      return {
        message: AI_RESPONSES.financial[Math.floor(Math.random() * AI_RESPONSES.financial.length)],
        suggestions: ['التقرير المالي', 'هامش الربح', 'التدفق النقدي']
      };
    }

    if (input.includes('توقع') || input.includes('مستقبل')) {
      return {
        message: AI_RESPONSES.predictions[Math.floor(Math.random() * AI_RESPONSES.predictions.length)],
        suggestions: ['توقعات المبيعات', 'تحليل الاتجاهات', 'فرص النمو']
      };
    }

    const allResponses = [
      ...AI_RESPONSES.sales,
      ...AI_RESPONSES.inventory,
      ...AI_RESPONSES.customers,
      ...AI_RESPONSES.financial,
      ...AI_RESPONSES.predictions
    ];

    return {
      message: allResponses[Math.floor(Math.random() * allResponses.length)],
      suggestions: ['تحليل شامل', 'نصائح ذكية', 'تقرير تفصيلي']
    };
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 left-6 z-50 group"
      >
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur-xl opacity-75 group-hover:opacity-100 animate-pulse"></div>
          <div className="relative bg-gradient-to-r from-purple-600 to-pink-600 text-white p-5 rounded-full shadow-2xl hover:scale-110 transition-transform">
            <Bot className="w-8 h-8" />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-ping"></div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
        </div>
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
          المساعد الذكي 🤖
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
        </div>
      </button>
    );
  }

  return (
    <div className="fixed bottom-24 left-6 z-50 w-[450px] h-[650px] bg-white rounded-3xl shadow-2xl border-2 border-gray-200 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 animate-gradient"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
        <div className="relative p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-white/30 rounded-full blur-md"></div>
                <div className="relative p-3 bg-white/20 backdrop-blur-sm rounded-full">
                  <Brain className="w-6 h-6 text-white animate-pulse" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-ping"></div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h3 className="font-black text-white text-lg flex items-center gap-2">
                  المساعد الذكي
                  <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '3s' }} />
                </h3>
                <p className="text-sm text-white/90 font-medium">مدعوم بالذكاء الاصطناعي</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-gray-50 to-white">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] ${msg.type === 'user' ? 'order-2' : 'order-1'}`}>
              {msg.type === 'ai' && (
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs font-bold text-gray-600">AI Assistant</span>
                </div>
              )}
              <div
                className={`rounded-2xl px-5 py-3 ${
                  msg.type === 'user'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-br-none shadow-lg'
                    : 'bg-white text-gray-900 rounded-bl-none shadow-lg border-2 border-gray-100'
                }`}
              >
                <p className="text-sm leading-relaxed">{msg.content}</p>
              </div>
              <div className={`text-xs text-gray-400 mt-1 ${msg.type === 'user' ? 'text-left' : 'text-right'}`}>
                {msg.timestamp.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
              </div>

              {/* Suggestions */}
              {msg.suggestions && msg.suggestions.length > 0 && (
                <div className="mt-3 space-y-2">
                  {msg.suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(suggestion)}
                      className="w-full text-left px-4 py-2 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 border-2 border-purple-200 rounded-xl text-sm font-medium text-gray-700 transition-all hover:scale-102 hover:shadow-md"
                    >
                      💡 {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-white rounded-2xl px-5 py-3 shadow-lg border-2 border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-pink-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t-2 border-gray-100 p-4 bg-white">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="اسألني أي شيء..."
            className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="p-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center justify-center gap-2 mt-3">
          {[
            { icon: Lightbulb, label: 'نصيحة' },
            { icon: TrendingUp, label: 'توقع' },
            { icon: AlertCircle, label: 'تنبيه' }
          ].map((btn, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(btn.label)}
              className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-700 transition-all"
            >
              <btn.icon className="w-3 h-3" />
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
