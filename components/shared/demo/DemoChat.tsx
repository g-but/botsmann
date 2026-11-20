'use client';

import type { FC } from 'react';
import type { ChatMessage, DemoOutputConfig } from '@/lib/demo/types';
import { EmbeddedChat, type EmbeddedChatMessage } from '@/components/chat/EmbeddedChat';
import { DemoDisclaimer } from './DemoMessage';

interface DemoChatProps {
  messages: ChatMessage[];
  onSendMessage: (content: string) => Promise<void>;
  isLoading: boolean;
  starterQuestions: string[];
  botIcon: string;
  outputConfig: DemoOutputConfig;
}

export const DemoChat: FC<DemoChatProps> = ({
  messages,
  onSendMessage,
  isLoading,
  starterQuestions,
  outputConfig,
}) => {
  const turns: EmbeddedChatMessage[] = messages
    .filter((m) => !m.isStreaming)
    .map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      failed: m.failed,
      sources: outputConfig.showSources
        ? m.sources?.map((source) => ({
            label: source.title,
            detail: source.relevance
              ? `${Math.round(source.relevance * 100)}% relevant`
              : undefined,
          }))
        : undefined,
    }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <EmbeddedChat
        className="h-[560px]"
        messages={turns}
        onSend={(text) => {
          if (!isLoading) void onSendMessage(text);
        }}
        sending={isLoading}
        placeholder="Type your message..."
        starters={starterQuestions}
        note={outputConfig.showDisclaimer ? <DemoDisclaimer config={outputConfig} /> : null}
      />
    </div>
  );
};
