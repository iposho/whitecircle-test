import { google } from '@ai-sdk/google';
import { streamText, generateText, convertToModelMessages } from 'ai';
import { SYSTEM_PROMPT } from '@/lib/ai/prompts';
import { supabase } from '@/lib/supabase';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

/** Extract plain text from AI SDK message (supports both legacy content and parts format). */
function getMessageText(msg: { content?: string; parts?: Array<{ type: string; text?: string }> } | undefined): string {
  if (!msg) return '';
  if (typeof msg.content === 'string') return msg.content;
  if (Array.isArray(msg.parts)) {
    return msg.parts
      .filter((p): p is { type: string; text: string } => p.type === 'text' && typeof p.text === 'string')
      .map((p) => p.text)
      .join('');
  }
  return '';
}

const TITLE_PROMPT = `Generate a very short chat title (3–6 words) based on the user's first message. Reply with only the title, no quotes or punctuation.`;

/** Generate a short title via LLM and update the chat row. Runs in background. */
async function generateChatTitle(chatId: string, firstMessage: string): Promise<void> {
  const { text } = await generateText({
    model: google('gemini-flash-latest'),
    system: TITLE_PROMPT,
    prompt: firstMessage.slice(0, 500),
    maxOutputTokens: 30,
  });
  const title = (text || 'New chat').trim().slice(0, 100);
  const { error } = await supabase.from('chat').update({ title }).eq('id', chatId).select();
  if (error) console.error('[chat] update title:', error);
}

export async function POST(req: Request) {
  const { messages, chatId } = await req.json();

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: 'messages required' }), { status: 400 });
  }

  const latestMessage = messages[messages.length - 1];
  const latestText = getMessageText(latestMessage);

  // If this is the first message, create a new chat session (placeholder title; LLM title set in background)
  if (messages.length === 1 && chatId && latestText) {
    const { error: chatError } = await supabase.from('chat').insert({ id: chatId, title: 'New chat' }).select().single();
    if (chatError) {
      console.error('[chat] insert chat:', chatError);
    } else {
      // Generate short title via LLM in background (do not block the stream)
      generateChatTitle(chatId, latestText).catch((e) => console.error('[chat] generate title:', e));
    }
  }

  // Insert the user's message (let DB generate id — client ids may not be valid UUIDs)
  if (chatId && latestText) {
    const { error: msgError } = await supabase.from('message').insert({
      chat_id: chatId,
      role: 'user',
      content: latestText,
    });
    if (msgError) console.error('[chat] insert user message:', msgError);
  }

  const result = streamText({
    model: google('gemini-2.5-flash'),
    messages: await convertToModelMessages(messages),
    system: SYSTEM_PROMPT,
    async onFinish(event) {
      console.log('Stream finished. Total token usage:', event.usage);
      if (chatId && event.text) {
        const { error } = await supabase.from('message').insert({
          chat_id: chatId,
          role: 'assistant',
          content: event.text,
        });
        if (error) console.error('[chat] insert assistant message:', error);
      }
    }
  });
  
  return result.toUIMessageStreamResponse();
}