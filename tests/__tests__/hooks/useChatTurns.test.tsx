import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { useChatTurns, type AskFn } from '@/hooks/useChatTurns';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(ask: AskFn) {
  const state: { current?: ReturnType<typeof useChatTurns> } = {};
  const Probe = () => {
    state.current = useChatTurns(ask, {
      initial: [{ id: 'welcome', role: 'assistant', content: 'Hi' }],
      failedText: 'Failed',
    });
    return null;
  };
  act(() => createRoot(document.createElement('div')).render(<Probe />));
  return state as { current: ReturnType<typeof useChatTurns> };
}

describe('useChatTurns', () => {
  it('sends history without the welcome message and appends the answer', async () => {
    const ask = vi.fn<AskFn>(async (text) => ({ content: `echo ${text}`, replies: ['More'] }));
    const chat = mount(ask);
    await act(async () => chat.current.send('one'));
    await act(async () => chat.current.send('two'));
    expect(ask.mock.calls[0][1]).toEqual([]);
    expect(ask.mock.calls[1][1]).toEqual([
      { role: 'user', content: 'one' },
      { role: 'assistant', content: 'echo one' },
    ]);
    expect(chat.current.messages.at(-1)).toMatchObject({ content: 'echo two', replies: ['More'] });
  });

  it('marks a failed turn and retries the same question', async () => {
    const ask = vi
      .fn<AskFn>()
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce({ content: 'ok' });
    const chat = mount(ask);
    await act(async () => chat.current.send('q'));
    expect(chat.current.messages.at(-1)).toMatchObject({ failed: true, content: 'Failed' });
    await act(async () => chat.current.retry());
    expect(chat.current.messages.map((m) => m.content)).toEqual(['Hi', 'q', 'ok']);
    expect(ask).toHaveBeenLastCalledWith('q', [], expect.any(AbortSignal));
  });
});
