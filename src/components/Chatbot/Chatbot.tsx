import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User as UserIcon } from 'lucide-react';
import { generateRAGResponse } from '../../services/chatService';
import { ChatMessage } from '../../types';

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hello! I am the MICACO Assistant. Ask me about our cooperative, membership, or projects.',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Draggable State
  const [position, setPosition] = useState({ x: 24, y: typeof window !== 'undefined' ? window.innerHeight - 90 : 600 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const hasMovedRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  // Handle Window Resize
  useEffect(() => {
      const handleResize = () => {
          setPosition(prev => ({
              x: Math.min(prev.x, window.innerWidth - 70),
              y: Math.min(prev.y, window.innerHeight - 70)
          }));
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
  }, []);

  // -- Drag Handlers --
  const onDragStart = (e: React.MouseEvent | React.TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      
      isDraggingRef.current = true;
      hasMovedRef.current = false;
      dragStartRef.current = { x: clientX - position.x, y: clientY - position.y };
      
      document.body.style.userSelect = 'none';
  };

  const onDragMove = (e: any) => {
      if (!isDraggingRef.current) return;
      
      let clientX, clientY;
      if (e.type === 'touchmove') {
          clientX = e.touches[0].clientX;
          clientY = e.touches[0].clientY;
      } else {
          clientX = e.clientX;
          clientY = e.clientY;
      }

      const newX = clientX - dragStartRef.current.x;
      const newY = clientY - dragStartRef.current.y;

      if (Math.abs(newX - position.x) > 2 || Math.abs(newY - position.y) > 2) {
          hasMovedRef.current = true;
      }

      const maxX = window.innerWidth - 70;
      const maxY = window.innerHeight - 70;

      setPosition({
          x: Math.min(Math.max(10, newX), maxX),
          y: Math.min(Math.max(10, newY), maxY)
      });
  };

  const onDragEnd = () => {
      isDraggingRef.current = false;
      document.body.style.userSelect = '';
  };

  useEffect(() => {
      if (typeof window !== 'undefined') {
          window.addEventListener('mousemove', onDragMove);
          window.addEventListener('mouseup', onDragEnd);
          window.addEventListener('touchmove', onDragMove);
          window.addEventListener('touchend', onDragEnd);
      }
      return () => {
          if (typeof window !== 'undefined') {
              window.removeEventListener('mousemove', onDragMove);
              window.removeEventListener('mouseup', onDragEnd);
              window.removeEventListener('touchmove', onDragMove);
              window.removeEventListener('touchend', onDragEnd);
          }
      }
  }, [position]);

  const handleClick = () => {
    if (!hasMovedRef.current) {
        setIsOpen(!isOpen);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const responseText = await generateRAGResponse(messages, userMsg.text);

    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, botMsg]);
    setIsLoading(false);
  };

  const windowStyle: React.CSSProperties = {
      position: 'fixed',
      zIndex: 60,
      ...(position.y > window.innerHeight / 2 
          ? { bottom: window.innerHeight - position.y + 10, maxHeight: Math.min(500, position.y - 20) } 
          : { top: position.y + 70, maxHeight: Math.min(500, window.innerHeight - position.y - 90) }
      ),
      ...(position.x > window.innerWidth / 2 
          ? { right: window.innerWidth - position.x - 60 } 
          : { left: position.x }
      )
  };

  return (
    <>
      <div
        style={{ top: position.y, left: position.x, touchAction: 'none' }}
        onMouseDown={onDragStart}
        onTouchStart={onDragStart}
        onClick={handleClick}
        className="fixed z-50 cursor-move group"
      >
        <button
            className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-colors flex items-center justify-center relative active:scale-95"
        >
            {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
        </button>
      </div>

      {isOpen && (
        <div 
            style={windowStyle}
            className="w-80 md:w-96 bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
        >
          <div className="bg-primary p-4 text-white flex items-center justify-between cursor-default">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1 rounded-full">
                <Bot size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm">MICACO Assistant</h3>
                <p className="text-xs text-green-100">Powered by AI</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
                <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 h-80 min-h-[300px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 mb-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                  {msg.role === 'user' ? <UserIcon size={14} /> : <Bot size={14} />}
                </div>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white border border-gray-200 text-gray-700 rounded-tl-none shadow-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
               <div className="flex gap-2 mb-4">
                 <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                   <Bot size={14} />
                 </div>
                 <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1">
                   <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                   <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                   <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                 </div>
               </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about projects, contact..."
              className="flex-1 bg-white border border-gray-200 rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="p-2 bg-primary text-white rounded-full hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
