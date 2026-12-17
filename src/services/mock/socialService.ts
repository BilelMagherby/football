import { db } from '@/store/db';
import type { ChatMessage, Conversation, ServiceResult } from '@/types';
import { uid } from '@/utils/cn';
import { fail, nowIso, ok, replaceById, requireUser } from './helpers';

export const socialService = {
  async sendMessage(conversationId: string, text: string): Promise<ServiceResult<ChatMessage>> {
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const clean = text.trim();
    if (!clean) return fail('errors.generic');
    const msg: ChatMessage = { id: uid('cm'), from: 'me', text: clean, createdAt: nowIso(), read: true };
    db.set((s) => ({
      conversations: replaceById(s.conversations, conversationId, (c) => ({
        ...c,
        messages: [...c.messages, msg],
        updatedAt: msg.createdAt,
      })),
    }));
    return ok(msg);
  },

  async startConversation(contact: { name: string; avatar: string; role?: string; playerId?: string }): Promise<ServiceResult<Conversation>> {
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    const existing = db.get().conversations.find(
      (c) => c.userId === me.id && (contact.playerId ? c.contactPlayerId === contact.playerId : c.contactName === contact.name),
    );
    if (existing) return ok(existing);
    const conv: Conversation = {
      id: uid('cv'),
      userId: me.id,
      contactName: contact.name,
      contactAvatar: contact.avatar,
      contactRole: contact.role,
      contactPlayerId: contact.playerId,
      messages: [],
      updatedAt: nowIso(),
    };
    db.set((s) => ({ conversations: [conv, ...s.conversations] }));
    return ok(conv);
  },

  async markConversationRead(conversationId: string): Promise<ServiceResult> {
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    db.set((s) => ({
      conversations: replaceById(s.conversations, conversationId, (c) => ({
        ...c,
        messages: c.messages.map((m) => ({ ...m, read: true })),
      })),
    }));
    return ok(undefined);
  },

  async markNotificationRead(id: string): Promise<ServiceResult> {
    db.set((s) => ({ notifications: replaceById(s.notifications, id, { read: true }) }));
    return ok(undefined);
  },

  async markAllNotificationsRead(): Promise<ServiceResult> {
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    db.set((s) => ({ notifications: s.notifications.map((n) => (n.userId === me.id ? { ...n, read: true } : n)) }));
    return ok(undefined);
  },

  async clearNotifications(): Promise<ServiceResult> {
    const me = requireUser();
    if (!me) return fail('errors.notAuthenticated');
    db.set((s) => ({ notifications: s.notifications.filter((n) => n.userId !== me.id) }));
    return ok(undefined);
  },
};
