import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare, Send } from 'lucide-react';
import { useDb } from '@/store/db';
import { useT } from '@/context/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { socialService } from '@/services';
import { Avatar, Button, Card, EmptyState, Input } from '@/components/common';
import { formatRelative, formatTime } from '@/utils/format';
import { cn } from '@/utils/cn';

export function MessagesView() {
  const { t, lang } = useT();
  const { user } = useAuth();
  const [params] = useSearchParams();
  const conversations = useDb((s) => s.conversations);

  const myConversations = useMemo(
    () =>
      user
        ? conversations
            .filter((c) => c.userId === user.id)
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        : [],
    [conversations, user],
  );

  const [selectedId, setSelectedId] = useState<string>(params.get('c') || myConversations[0]?.id || '');
  const [text, setText] = useState('');

  const active = useMemo(
    () => myConversations.find((c) => c.id === selectedId) ?? myConversations[0],
    [myConversations, selectedId],
  );

  useEffect(() => {
    if (active && active.messages.some((m) => m.from === 'them' && !m.read)) {
      socialService.markConversationRead(active.id);
    }
  }, [active]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !text.trim()) return;
    await socialService.sendMessage(active.id, text);
    setText('');
  };

  if (myConversations.length === 0) {
    return <EmptyState icon={<MessageSquare className="h-6 w-6" />} title={t('dashboard.messages.noConversations')} />;
  }

  return (
    <Card className="grid md:grid-cols-3 h-[68vh] min-h-[460px] overflow-hidden">
      {/* Conversation list */}
      <div className="border-e border-white/10 overflow-y-auto scrollbar-thin divide-y divide-white/5">
        {myConversations.map((c) => {
          const unread = c.messages.filter((m) => m.from === 'them' && !m.read).length;
          const last = c.messages[c.messages.length - 1];
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={cn(
                'w-full flex items-center gap-3 p-4 text-start transition-colors cursor-pointer',
                active?.id === c.id ? 'bg-primary/10' : 'hover:bg-white/5',
              )}
            >
              <Avatar src={c.contactAvatar} name={c.contactName} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-white truncate">{c.contactName}</p>
                  <span className="text-[10px] text-muted shrink-0">{formatRelative(c.updatedAt, lang)}</span>
                </div>
                <p className="text-xs text-muted truncate mt-0.5">{last?.text || c.contactRole}</p>
              </div>
              {unread > 0 && (
                <span className="h-5 min-w-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center px-1.5">
                  {unread}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active chat */}
      <div className="md:col-span-2 flex flex-col min-h-0">
        {active ? (
          <>
            <div className="p-4 border-b border-white/10 flex items-center gap-3 bg-surface-2/60">
              <Avatar src={active.contactAvatar} name={active.contactName} size="sm" />
              <div>
                <p className="text-sm font-bold text-white">{active.contactName}</p>
                {active.contactRole && <p className="text-xs text-muted">{active.contactRole}</p>}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
              {active.messages.map((m) => (
                <div key={m.id} className={cn('flex', m.from === 'me' ? 'justify-end' : 'justify-start')}>
                  <div
                    className={cn(
                      'max-w-[78%] rounded-2xl px-4 py-2.5 text-sm',
                      m.from === 'me'
                        ? 'bg-primary text-primary-foreground rounded-ee-sm'
                        : 'bg-surface-2 text-white border border-white/10 rounded-es-sm',
                    )}
                  >
                    <p>{m.text}</p>
                    <p className={cn('text-[10px] mt-1', m.from === 'me' ? 'text-primary-foreground/70' : 'text-muted')}>
                      {formatTime(m.createdAt, lang)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="p-3 border-t border-white/10 flex gap-2 bg-surface-2/40">
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t('dashboard.messages.placeholder')}
              />
              <Button type="submit" size="icon" aria-label={t('common.actions.send')}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted text-sm">
            {t('dashboard.messages.selectConversation')}
          </div>
        )}
      </div>
    </Card>
  );
}
