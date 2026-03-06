import { Chat } from '@/components/chat';
import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    // Fetch initial messages for this chat on the server
    const { data: messages, error } = await supabase
        .from('message')
        .select('*')
        .eq('chat_id', id)
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Failed to load chat messages:', error);
        // Not found could be appropriate if the chat UUID doesn't exist,
        // but here we just pass empty array if error
    }

    // Map Supabase messages to AI SDK UIMessage format (parts-based). Include only user/assistant.
    const initialMessages = (messages ?? [])
        .filter((m: { role: string }) => m.role === 'user' || m.role === 'assistant')
        .map((m: { id: string; role: string; content: string }) => ({
            id: m.id,
            role: (m.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
            parts: [{ type: 'text' as const, text: m.content ?? '' }],
        }));

    return <Chat key={id} id={id} initialMessages={initialMessages} />;
}
