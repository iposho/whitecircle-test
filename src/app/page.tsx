'use client';

import { useState } from 'react';
import { useChat } from '@ai-sdk/react';

export default function Home() {
  const { messages, sendMessage, status } = useChat();
  const [input, setInput] = useState('');

  const isLoading = status === 'submitted' || status === 'streaming';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const messageText = input;
    setInput('');
    // For AI SDK 6.x, sendMessage is the way to trigger a response
    await sendMessage({ text: messageText });
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Header */}
      <header className="sticky top-0 z-10 w-full border-b bg-white/80 backdrop-blur-md dark:bg-zinc-900/80 dark:border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            AI Assistant Boilerplate
          </h1>
          <div className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${status === 'ready' || status === undefined ? 'bg-emerald-500' : status === 'error' ? 'bg-red-500' : 'bg-amber-500 animate-pulse'}`} />
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              {status === 'streaming' ? 'Thinking...' : status === 'submitted' ? 'Connecting...' : status === 'error' ? 'Error' : 'Ready'}
            </span>
          </div>
        </div>
      </header>

      {/* Chat Messages */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-6 overflow-y-auto pb-32">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center space-y-4">
            <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-900">
              <svg className="w-8 h-8 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">How can I help you?</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Your conversation will appear here.</p>
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-4 py-3 rounded-2xl shadow-sm ${
                m.role === 'user'
                  ? 'bg-zinc-900 text-zinc-50 dark:bg-zinc-50 dark:text-zinc-950'
                  : 'bg-white border border-zinc-200 text-zinc-900 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-50'
              }`}
            >
              <div className="text-sm font-medium mb-1 opacity-70 uppercase tracking-tighter text-[10px]">
                {m.role}
              </div>
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {m.parts?.map((part, i) => {
                  if (part.type === 'text') {
                    return <span key={i}>{part.text}</span>;
                  }
                  if (part.type === 'reasoning') {
                    return (
                      <div key={i} className="text-zinc-500 text-xs italic border-l-2 border-zinc-200 pl-2 my-2">
                        {part.text}
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          </div>
        ))}
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-zinc-50 via-zinc-50 to-transparent dark:from-zinc-950 dark:via-zinc-950 p-4">
        <div className="max-w-4xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="relative flex items-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-lg focus-within:ring-2 focus-within:ring-zinc-900 dark:focus-within:ring-zinc-50 transition-all overflow-hidden"
          >
            <input
              className="flex-1 h-14 px-6 bg-transparent border-none outline-none text-sm text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
              value={input}
              placeholder="Ask me anything..."
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="mr-2 flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-zinc-50 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </button>
          </form>
          <p className="mt-3 text-center text-[10px] text-zinc-400 dark:text-zinc-500">
            Powered by Vercel AI SDK & Google Gemini
          </p>
        </div>
      </div>
    </div>
  );
}
