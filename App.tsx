
import React, { useState, useEffect, useRef } from 'react';
import { Button } from './components/Button';
import { sendMessageToAI, startTaxChat } from './services/gemini';
import { FAQ_DATA } from './constants';
import { Message } from './types';

const COAT_OF_ARMS_URL = "https://upload.wikimedia.org/wikipedia/commons/b/bc/Coat_of_arms_of_Nigeria.svg";

const SendIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatSession, setChatSession] = useState<any>(null);
  const [hasStarted, setHasStarted] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    setChatSession(startTaxChat());
  }, []);

  useEffect(() => {
    if (hasStarted) {
      scrollToBottom();
    }
  }, [messages, hasStarted]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    if (!hasStarted) setHasStarted(true);
    
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const responseText = await sendMessageToAI(chatSession, userMessage);
      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "I encountered an error. Please try asking again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const askFAQ = (question: string) => {
    setInput(question);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // Landing Page View
  if (!hasStarted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-white relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-2 bg-[#008751]"></div>
        <div className="absolute bottom-0 left-0 w-full h-2 bg-[#008751]"></div>
        
        <div className="w-full max-w-3xl text-center space-y-8 animate-in fade-in duration-700 slide-in-from-bottom-4 z-10">
          <div className="flex flex-col items-center space-y-6">
            <img 
              src={COAT_OF_ARMS_URL} 
              alt="Coat of Arms of Nigeria" 
              className="w-32 md:w-40 drop-shadow-md"
            />
            <div className="space-y-3">
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
                Nigeria's New Tax Law <span className="text-[#008751]">Q&A Bot</span>
              </h1>
              <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl mx-auto">
                Answers are based on the official tax reform document and Nigerian Constitution
              </p>
            </div>
          </div>

          <div className="relative group">
            <div className="w-full bg-white border-2 border-slate-100 rounded-[28px] p-2 focus-within:border-[#008751] focus-within:ring-4 focus-within:ring-green-50 transition-all shadow-xl shadow-slate-200/50">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about the 2025 Tax Act..."
                rows={1}
                className="w-full bg-transparent border-none resize-none text-lg px-5 py-4 focus:ring-0 outline-none text-slate-800 placeholder-slate-400 min-h-[60px] scrollbar-hide"
              />
              
              <div className="flex items-center justify-end px-2 pb-2">
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="h-10 w-10 flex items-center justify-center rounded-full bg-[#008751] text-white hover:bg-green-700 shadow-lg shadow-green-200 disabled:opacity-30 transition-all"
                    aria-label="Send message"
                  >
                    <SendIcon />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-4">
            {FAQ_DATA.map((faq, idx) => (
              <button
                key={idx}
                onClick={() => askFAQ(faq.question)}
                className="px-4 py-2 rounded-full border border-slate-200 bg-white text-slate-600 text-sm font-semibold hover:border-[#008751] hover:text-[#008751] transition-all flex items-center gap-2 shadow-sm"
              >
                {faq.question}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Chat View
  return (
    <div className="flex flex-col h-screen max-h-screen bg-slate-50 overflow-hidden text-slate-900">
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.location.reload()}>
          <img 
            src={COAT_OF_ARMS_URL} 
            alt="Nigeria Logo" 
            className="w-10 h-10"
          />
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">Naija Tax Guide</h1>
            <p className="text-[10px] font-bold text-[#008751] uppercase tracking-widest mt-1">Official Reform Expert</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-widest hidden sm:block">FGN Digital Services</span>
          <button onClick={() => window.location.reload()} className="p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide px-4 md:px-0">
        <div className="max-w-3xl mx-auto py-8 space-y-10">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[90%] md:max-w-[85%] rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-[#008751] text-white px-5 py-4 rounded-tr-none shadow-lg shadow-green-100' 
                  : 'bg-white border border-slate-200 text-slate-800 px-5 py-4 rounded-tl-none shadow-sm'
              }`}>
                {msg.role === 'model' && (
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="w-6 h-6 bg-green-50 rounded-full flex items-center justify-center border border-green-100">
                      <svg className="w-3.5 h-3.5 text-[#008751]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Naija Tax AI Assistant</span>
                  </div>
                )}
                <p className={`text-base md:text-lg leading-relaxed whitespace-pre-wrap font-medium`}>
                  {msg.text}
                </p>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex justify-start items-center space-x-3">
              <div className="w-6 h-6 bg-[#008751]/10 rounded-full flex items-center justify-center animate-pulse border border-green-50">
                 <div className="w-2 h-2 bg-[#008751] rounded-full"></div>
              </div>
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-.3s]"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-.5s]"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-20" />
        </div>
      </main>

      <div className="p-4 md:p-6 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto relative group">
          <div className="bg-slate-50 border border-slate-200 rounded-[24px] focus-within:border-[#008751] focus-within:bg-white transition-all p-2 focus-within:ring-4 focus-within:ring-green-50 shadow-inner">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a follow-up tax question..."
              rows={1}
              className="w-full bg-transparent border-none resize-none text-base px-4 py-3 focus:ring-0 outline-none text-slate-800 placeholder-slate-400 max-h-[200px] scrollbar-hide font-medium"
              disabled={loading}
            />
            <div className="flex items-center justify-end px-2 pb-1">
              <button 
                type="submit"
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-full bg-[#008751] text-white hover:bg-green-700 shadow-md shadow-green-100 disabled:opacity-20 transition-all"
                aria-label="Send message"
              >
                <SendIcon />
              </button>
            </div>
          </div>
        </form>
        <p className="text-center text-[10px] text-slate-400 mt-4 font-bold uppercase tracking-[0.2em]">Constitutionally Grounded & Act-Aligned Intelligence</p>
      </div>
    </div>
  );
};

export default App;
