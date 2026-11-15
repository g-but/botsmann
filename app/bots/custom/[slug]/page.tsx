'use client';

/**
 * Custom Bot Chat Page
 *
 * Display and interact with a custom bot
 */

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import type { CustomBot } from '@/types/custom-bot';
import { PageLoading } from '@/components/shared/LoadingSpinner';
import { COLOR_CLASSES, type AccentColor } from '@/lib/config/colors';
import { EmbeddedChat } from '@/components/chat/EmbeddedChat';
import { useChatTurns, type AskFn } from '@/hooks/useChatTurns';

export default function CustomBotPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [bot, setBot] = useState<CustomBot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch bot data
  useEffect(() => {
    async function fetchBot() {
      try {
        // First try to get by slug from user's bots
        const response = await fetch(`/api/custom-bots?slug=${slug}`);

        if (!response.ok) {
          throw new Error('Bot not found');
        }

        const data = await response.json();

        if (data.data?.bots?.length > 0) {
          setBot(data.data.bots[0]);
        } else {
          throw new Error('Bot not found');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load bot');
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchBot();
    }
  }, [slug]);

  const ask = useCallback<AskFn>(
    async (message, _history, signal) => {
      if (!bot) throw new Error('Bot not loaded');
      const response = await fetch(`/api/custom-bots/${bot.id}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
        signal,
      });
      if (!response.ok) throw new Error('Failed to get response');
      const data = await response.json();
      const suggestions = data.data?.suggestions;
      return {
        content:
          data.data?.content || data.data?.response || 'Sorry, I could not generate a response.',
        replies: Array.isArray(suggestions) ? suggestions : undefined,
      };
    },
    [bot],
  );

  const chat = useChatTurns(ask, {
    failedText: 'Sorry, there was an error processing your message. Please try again.',
  });

  if (loading) {
    return <PageLoading />;
  }

  if (error || !bot) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Bot Not Found</h1>
          <p className="text-gray-600 mb-4">{error || 'The requested bot does not exist.'}</p>
          <button
            onClick={() => router.push('/bots')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Bots
          </button>
        </div>
      </div>
    );
  }

  const colors = COLOR_CLASSES[bot.accent_color as AccentColor] || COLOR_CLASSES.blue;

  return (
    <div className="h-dvh bg-gray-50 flex flex-col">
      {/* Header */}
      <header className={`${colors.bg} text-white py-4 px-6 shadow-md`}>
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Go back"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <span className="text-3xl">{bot.emoji}</span>
          <div>
            <h1 className="text-xl font-semibold">{bot.title}</h1>
            {bot.description && (
              <p className="text-sm opacity-90 line-clamp-1">{bot.description}</p>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 min-h-0 w-full max-w-4xl mx-auto flex flex-col bg-white">
        <EmbeddedChat
          className="flex-1"
          messages={chat.messages}
          onSend={chat.send}
          onRetry={chat.retry}
          onStop={chat.stop}
          sending={chat.sending}
          placeholder={`Message ${bot.title}...`}
          empty={
            <div className="text-center py-12">
              <span className="text-6xl block mb-4">{bot.emoji}</span>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Start chatting with {bot.title}
              </h2>
              <p className="text-gray-500 max-w-md mx-auto">
                {bot.description || 'Type a message to begin the conversation.'}
              </p>
            </div>
          }
        />
      </div>
    </div>
  );
}
