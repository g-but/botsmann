'use client';

import { useCallback, useState, type FC } from 'react';
import Link from 'next/link';
import { EmbeddedChat } from '@/components/chat/EmbeddedChat';
import { useChatTurns, type AskFn } from '@/hooks/useChatTurns';

interface ChatResponse {
  success: boolean;
  response: string;
  sources?: Array<{ title: string; relevance?: number }>;
  llmEnabled?: boolean;
  error?: string;
}

const suggestedQuestions = [
  'What is Botsmann?',
  'What AI assistants do you offer?',
  'How do I get started?',
  'How do you handle privacy?',
  'Tell me about Heidi',
  'What consulting services do you offer?',
];

const DemoPage: FC = () => {
  const [llmEnabled, setLlmEnabled] = useState<boolean | null>(null);

  const ask = useCallback<AskFn>(async (message, _history, signal) => {
    const response = await fetch('/api/demo/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
      signal,
    });
    const body = await response.json();
    // The route answers { success, data: { response, sources, llmEnabled } }.
    const data: ChatResponse = { ...body, ...(body.data ?? {}) };
    // Track if LLM is enabled
    if (data.llmEnabled !== undefined) {
      setLlmEnabled(data.llmEnabled);
    }
    if (!data.success) throw new Error(data.error || 'Sorry, something went wrong.');
    return {
      content: data.response,
      sources: data.sources?.map((source) => ({ label: source.title })),
    };
  }, []);

  const chat = useChatTurns(ask, {
    initial: [
      {
        id: 'welcome',
        role: 'assistant',
        content:
          "Hello! 👋 I'm the Botsmann AI Assistant. I can answer questions about our platform, AI assistants (Heidi, Lex, Imhotep, and more), consulting services, and how to get started. Ask me anything!",
      },
    ],
    failedText: "Sorry, I couldn't connect to the server. Please try again.",
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-action-tint to-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🤖</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Botsmann AI Assistant</h1>
              <p className="text-sm text-gray-500">RAG Demo • Private AI Knowledge Base</p>
            </div>
          </div>
          <Link
            href="/"
            className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      {/* Info Banner */}
      <div className="bg-action-tint border-b border-edge">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <p className="text-sm text-action">
            <strong>How it works:</strong> This assistant uses RAG (Retrieval Augmented Generation)
            to search our knowledge base and generate helpful responses.
            {llmEnabled === true && " Powered by Groq's free LLM tier."}
            {llmEnabled === false && ' Running in knowledge-base-only mode.'}
          </p>
        </div>
      </div>

      {/* Chat Container */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <EmbeddedChat
            className="h-[600px]"
            messages={chat.messages}
            onSend={chat.send}
            onRetry={chat.retry}
            onStop={chat.stop}
            sending={chat.sending}
            placeholder="Ask about Botsmann..."
            starters={suggestedQuestions}
          />
        </div>

        {/* Technical Details */}
        <div className="mt-8 bg-gray-50 rounded-xl p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">🔧 How This Demo Works</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">RAG Architecture</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>
                  • <strong>Retrieval:</strong> Keyword-based search finds relevant knowledge
                </li>
                <li>
                  • <strong>Augmentation:</strong> Retrieved context enhances the prompt
                </li>
                <li>
                  • <strong>Generation:</strong> LLM creates a natural response
                </li>
                <li>• 23 knowledge chunks about Botsmann</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Technology Stack</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>
                  • <strong>LLM:</strong> Groq (Llama 3.1) - free tier, no cost
                </li>
                <li>
                  • <strong>Search:</strong> TF-IDF-like keyword scoring
                </li>
                <li>
                  • <strong>Backend:</strong> Next.js API routes
                </li>
                <li>
                  • <strong>Deployment:</strong> Self-hosted (Hetzner + Caddy)
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              <strong>Want this for your business?</strong> This is a simplified demo. For
              production, we use vector embeddings for semantic search, and can deploy locally on
              your infrastructure for maximum privacy.{' '}
              <Link href="/contact" className="text-action hover:underline">
                Book a consultation →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoPage;
