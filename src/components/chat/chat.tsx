'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat, type UIMessage } from '@ai-sdk/react';
import { Send, User, Bot, Loader2, RefreshCw, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AssistantMessageContent } from './assistant-message-content';
import { MessageContent } from './message-content';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

export function Chat({
    id,
    initialMessages = []
}: {
    id?: string;
    initialMessages?: UIMessage[];
}) {
    const [newChatUuid] = useState(() => uuidv4());
    const chatId = id ?? newChatUuid;

    // TODO: разобраться с типом
    const { messages, sendMessage, status, stop } = useChat({
        id: chatId,
        messages: initialMessages,
    });

    const [input, setInput] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);

    const isLoading = status === 'submitted' || status === 'streaming';

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const messageText = input;
        setInput('');

        // If this is the first message and we are on the home page, update URL
        if (messages.length === 0 && !id) {
            window.history.replaceState(null, '', `/chat/${chatId}`);
            setTimeout(() => window.dispatchEvent(new CustomEvent('chat-created')), 500);
        }

        await sendMessage({ text: messageText }, { body: { chatId } });
    };

    const getMessageContent = (m: UIMessage) => {
        const parts = (m as { parts?: Array<{ type: string; text?: string }> }).parts;
        if (parts && Array.isArray(parts)) {
            return parts
                .filter(part => part.type === 'text')
                .map(part => part.text || '')
                .join('');
        }
        return (m as { content?: string }).content ?? '';
    };

    return (
        <div className="flex flex-col h-screen bg-black text-white selection:bg-zinc-500 selection:text-white">
            {/* Header */}
            <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center shadow-inner">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <div>
                        <h1 className="text-sm font-medium text-zinc-100">AI Assistant</h1>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                            GPT-4o mini • Streaming
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {messages.length > 0 && !isLoading && (
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => { window.location.reload(); }}
                            className="text-zinc-500 hover:text-white"
                        >
                            <RefreshCw className="size-4" />
                        </Button>
                    )}
                    {isLoading && (
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => stop()}
                            className="text-zinc-500 hover:text-red-400"
                            title="Stop generating"
                        >
                            <Square className="size-4 fill-current" />
                        </Button>
                    )}
                    <div className="px-2 py-1 rounded bg-zinc-900/50 border border-zinc-800/50 flex items-center gap-2">
                        <span className={cn(
                            "h-1.5 w-1.5 rounded-full transition-colors",
                            status === 'ready' ? 'bg-emerald-500' : 'bg-amber-500'
                        )} />
                        <span className="text-[10px] font-mono text-zinc-400 capitalize">
                            {status}
                        </span>
                    </div>
                </div>
            </header>

            {/* Main Chat Area */}
            <ScrollArea className="flex-1 px-4 md:px-0 select-text selection:bg-zinc-500 selection:text-white" style={{ userSelect: 'text' }}>
                <div className="max-w-3xl mx-auto py-10 flex flex-col gap-8 select-text selection:bg-zinc-500 selection:text-white" style={{ userSelect: 'text' }}>
                    {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                            <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 inline-block shadow-2xl">
                                <Bot className="size-8 text-zinc-400" />
                            </div>
                            <div className="space-y-1">
                                <h2 className="text-xl font-medium text-zinc-200">Hello, I&apos;m your AI</h2>
                                <p className="text-sm text-zinc-500 max-w-xs mx-auto">
                                    Ask me anything. I can help with code, questions, or just chat.
                                </p>
                            </div>
                        </div>
                    ) : (
                        messages.map((m) => {
                            const content = getMessageContent(m);
                            return (
                                <div
                                    key={m.id}
                                    className={cn(
                                        "flex gap-4 group",
                                        m.role === 'user' ? "flex-row-reverse" : "flex-row"
                                    )}
                                >
                                    <div className={cn(
                                        "shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border transition-all",
                                        m.role === 'user'
                                            ? "bg-zinc-100 border-white text-black"
                                            : "bg-zinc-900 border-zinc-800 text-zinc-400"
                                    )}>
                                        {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                    </div>

                                    <div className={cn(
                                        "flex flex-col max-w-[85%] gap-2",
                                        m.role === 'user' ? "items-end" : "items-start"
                                    )}>
                                        <div
                                            className={cn(
                                                "px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm transition-all whitespace-pre-wrap select-text selection:bg-zinc-500 selection:text-white",
                                                m.role === 'user'
                                                    ? "bg-zinc-800 text-zinc-100 rounded-tr-none border border-zinc-700/50"
                                                    : "bg-zinc-900/50 text-zinc-300 rounded-tl-none border border-zinc-800"
                                            )}
                                            style={{ userSelect: 'text' }}
                                        >
                                            {content
                                                ? m.role === 'assistant'
                                                    ? <AssistantMessageContent messageId={m.id} content={content} />
                                                    : <MessageContent content={content} ranges={[]} plain />
                                                : <Skeleton className="h-4 w-12 rounded bg-zinc-800" />
                                            }
                                        </div>
                                        <span className="text-[10px] text-zinc-600 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {m.role === 'user' ? 'Sent' : 'Digital Assistant'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}

                    {(status === 'submitted' || status === 'streaming') && (
                        <div className="flex gap-4 items-start">
                            <div className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-zinc-900 border border-zinc-800 text-zinc-400">
                                <Loader2 size={16} className="animate-spin" />
                            </div>
                            <div className="flex flex-col gap-2 max-w-[85%]">
                                <div
                                    className="px-4 py-3 rounded-2xl rounded-tl-none border border-zinc-800 flex items-center gap-2 bg-zinc-900/40 text-zinc-500"
                                    aria-live="polite"
                                    aria-busy="true"
                                >
                                    <span className="italic text-sm shrink-0">
                                        {status === 'submitted' ? 'Connecting...' : 'Thinking...'}
                                    </span>
                                    <Skeleton className="h-4 w-24 rounded bg-zinc-800" />
                                    <Skeleton className="h-4 w-16 rounded bg-zinc-800/80" />
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={scrollRef} className="h-4" />
                </div>
            </ScrollArea>

            {/* Footer / Input Area */}
            <footer className="w-full border-t border-zinc-800 bg-black/80 backdrop-blur-xl p-4 md:p-6">
                <div className="max-w-3xl mx-auto relative group">
                    <form onSubmit={handleSubmit} className="relative">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type a message..."
                            className="w-full bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 focus:border-zinc-500 h-14 pl-5 pr-14 rounded-2xl text-base transition-all shadow-inner"
                            disabled={isLoading}
                        />
                        {isLoading ? (
                            <Button
                                type="button"
                                size="icon"
                                onClick={() => stop()}
                                className="absolute right-2 top-2 h-10 w-10 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 hover:text-red-300"
                                title="Stop generating"
                            >
                                <Square size={18} className="fill-current" />
                            </Button>
                        ) : (
                            <Button
                                type="submit"
                                size="icon"
                                className={cn(
                                    "absolute right-2 top-2 h-10 w-10 rounded-xl transition-all",
                                    input.trim() ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-800 text-zinc-500"
                                )}
                                disabled={!input.trim()}
                            >
                                <Send size={18} />
                            </Button>
                        )}
                    </form>
                    <div className="mt-2 text-center">
                        <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-medium">
                            Powered by AI SDK 6.0 • Dark Mode Interface
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
