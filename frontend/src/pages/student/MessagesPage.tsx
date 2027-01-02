import {useEffect, useRef, useState, type FormEvent} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  ArrowLeft,
  Ban,
  CheckCheck,
  Flag,
  Handshake,
  MessageSquare,
  Phone,
  Send,
} from 'lucide-react';
import {Modal} from '@/src/components/ui/Modal';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import {getSocket} from '@/src/services/socketClient';
import type {ApiConversation, ApiMessage} from '@/src/types/api';
import {formatInr, formatRelativeDate} from '@/src/utils/format';

export function MessagesPage() {
  useDocumentTitle('Messages — Santheza');
  const {conversationId} = useParams();
  const navigate = useNavigate();
  const {user} = useAuth();
  const {catalogVersion, refreshAll, showToast, submitReport} =
    useMarketplace();

  const [conversations, setConversations] = useState<ApiConversation[]>([]);
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Abusive or suspicious user');
  const [reportDetails, setReportDetails] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    apiRequest<{conversations: ApiConversation[]}>('/api/messages/conversations')
      .then((res) => setConversations(res.conversations))
      .catch(() => setConversations([]));
  }, [user, catalogVersion]);

  const activeConv = conversationId
    ? conversations.find((c) => c.id === conversationId) ?? null
    : null;

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    apiRequest<{messages: ApiMessage[]}>(
      `/api/messages/conversations/${conversationId}/messages`
    )
      .then((res) => setMessages(res.messages))
      .catch(() => setMessages([]));

    apiRequest(`/api/messages/conversations/${conversationId}/read`, {
      method: 'POST',
    })
      .then(() => refreshAll())
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onMessageNew = (payload: {
      conversationId: string;
      message: ApiMessage;
    }) => {
      if (payload.conversationId === conversationId) {
        setMessages((prev) =>
          prev.some((m) => m.id === payload.message.id)
            ? prev
            : [...prev, payload.message]
        );
        void apiRequest(`/api/messages/conversations/${conversationId}/read`, {
          method: 'POST',
        });
      }
      refreshAll();
    };

    socket.on('message:new', onMessageNew);
    return () => {
      socket.off('message:new', onMessageNew);
    };
  }, [conversationId, refreshAll]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages.length]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draft.trim() || activeConv.peer?.isBlocked) return;
    try {
      const res = await apiRequest<{message: ApiMessage}>(
        `/api/messages/conversations/${activeConv.id}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({text: draft.trim()}),
        }
      );
      setMessages((prev) => [...prev, res.message]);
      setDraft('');
      refreshAll();
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Failed to send message.'
      );
    }
  };

  const handleToggleBlock = async () => {
    if (!activeConv?.peer) return;
    try {
      const res = await apiRequest<{blocked: boolean}>(
        `/api/messages/block/${activeConv.peer.id}`,
        {method: 'POST'}
      );
      refreshAll();
      showToast(
        res.blocked
          ? `${activeConv.peer.name} blocked.`
          : `${activeConv.peer.name} unblocked.`
      );
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Block failed.');
    }
  };

  const handleReportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeConv?.peer) return;
    const ok = await submitReport({
      targetType: 'user',
      targetId: activeConv.peer.id,
      targetLabel: `User: ${activeConv.peer.name}`,
      reason: reportReason,
      details: reportDetails.trim() || 'Reported from conversation view.',
    });
    if (ok) {
      setReportDetails('');
      setReportOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Messages
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Real-time campus messaging. Your phone number stays private unless
          you opt in from Profile & Privacy.
        </p>
      </div>

      <div className="grid min-h-[540px] overflow-hidden rounded-3xl border border-[#0b1812]/10 bg-white lg:grid-cols-12">
        <aside
          className={`border-b border-[#0b1812]/10 lg:col-span-4 lg:border-b-0 lg:border-r ${
            activeConv ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="border-b border-[#0b1812]/8 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5b6e64]">
              Conversations ({conversations.length})
            </p>
          </div>
          <div className="divide-y divide-[#0b1812]/6">
            {conversations.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-[#9cb0a5]" />
                <p className="mt-3 text-sm font-semibold text-[#0b1812]">
                  No conversations yet
                </p>
                <p className="mt-1 text-xs text-[#63786d]">
                  Open any listing or wanted request to start chatting.
                </p>
              </div>
            ) : (
              conversations.map((conv) => {
                const isSelected = conv.id === activeConv?.id;
                const contextTitle =
                  conv.listing?.title ??
                  conv.request?.title ??
                  'Campus Conversation';
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => navigate(`/dashboard/messages/${conv.id}`)}
                    className={`flex w-full items-start gap-3 px-5 py-4 text-left transition cursor-pointer ${
                      isSelected ? 'bg-[#eef5e8]' : 'hover:bg-[#f7faf5]'
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0b1812] text-xs font-bold text-[#a3e635]">
                      {conv.peer?.name
                        .split(' ')
                        .slice(0, 2)
                        .map((n) => n[0])
                        .join('') || 'S'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[#0b1812]">
                          {conv.peer?.name ?? 'GCEM Student'}
                        </p>
                        <span className="shrink-0 text-[10px] text-[#6b7d73]">
                          {formatRelativeDate(conv.lastMessageAt)}
                        </span>
                      </div>
                      <p className="truncate text-xs font-medium text-[#2d5942]">
                        {contextTitle}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-[#63786d]">
                          {conv.lastMessagePreview}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#0b1812] px-1.5 text-[10px] font-bold text-[#a3e635]">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <section
          className={`flex flex-col lg:col-span-8 ${
            activeConv ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {!activeConv ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef4ea] text-[#0b1812]">
                <MessageSquare className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-lg font-bold text-[#0b1812]">
                Select a conversation
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#5b6e64]">
                Choose a thread on the left to read replies and plan a safe
                campus handover.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0b1812]/8 bg-[#fafcfa] px-5 py-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      to="/dashboard/messages"
                      className="inline-flex min-h-11 items-center gap-1 rounded-lg pr-2 text-xs font-semibold text-[#0c3b2e] lg:hidden"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Back
                    </Link>
                    <Link
                      to={activeConv.peer ? `/seller/${activeConv.peer.id}` : '#'}
                      className="truncate font-display text-sm font-bold text-[#0b1812] hover:underline"
                    >
                      {activeConv.peer?.name ?? 'GCEM Student'}
                    </Link>
                    {activeConv.peer?.phone && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#eef4ea] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#14533c]">
                        <Phone className="h-2.5 w-2.5" />
                        {activeConv.peer.phone}
                      </span>
                    )}
                  </div>
                  {activeConv.listing ? (
                    <Link
                      to={`/product/${activeConv.listing.id}`}
                      className="mt-0.5 block truncate text-xs text-[#54685d] hover:underline"
                    >
                      {activeConv.listing.title} ·{' '}
                      <span className="font-mono font-semibold">
                        {activeConv.listing.isFree
                          ? 'FREE'
                          : formatInr(activeConv.listing.priceInr)}
                      </span>
                    </Link>
                  ) : activeConv.request ? (
                    <p className="mt-0.5 truncate text-xs text-[#54685d]">
                      Request: {activeConv.request.title}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to="/dashboard/payments"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1812] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#19382a]"
                  >
                    <Handshake className="h-3.5 w-3.5 text-[#a3e635]" />
                    Offers
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleToggleBlock()}
                    className="rounded-full border border-[#0b1812]/15 p-1.5 text-[#4c5e54] hover:bg-[#f2f6ef] cursor-pointer"
                    title={
                      activeConv.peer?.isBlocked ? 'Unblock user' : 'Block user'
                    }
                  >
                    <Ban
                      className={`h-3.5 w-3.5 ${
                        activeConv.peer?.isBlocked ? 'text-rose-600' : ''
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="rounded-full border border-[#0b1812]/15 p-1.5 text-[#4c5e54] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    title="Report user"
                  >
                    <Flag className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-[#f6f8f4] p-5">
                {messages.map((msg) => {
                  const mine = msg.senderId === user?.id;
                  const readByPeer = activeConv.peer
                    ? msg.readBy.includes(activeConv.peer.id)
                    : false;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                          mine
                            ? 'rounded-br-sm bg-[#0b1812] text-white'
                            : 'rounded-bl-sm border border-[#0b1812]/8 bg-white text-[#0b1812]'
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                            mine ? 'text-[#a3bba9]' : 'text-[#6c7f75]'
                          }`}
                        >
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString(
                              'en-IN',
                              {hour: '2-digit', minute: '2-digit'}
                            )}
                          </span>
                          {mine && (
                            <CheckCheck
                              className={`h-3 w-3 ${
                                readByPeer ? 'text-[#a3e635]' : 'text-[#738d7e]'
                              }`}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {activeConv.peer?.isBlocked ? (
                <div className="border-t border-[#0b1812]/10 bg-rose-50 px-5 py-3 text-center text-xs font-medium text-rose-800">
                  You blocked this user. Unblock from the header icon to resume
                  messaging.
                </div>
              ) : (
                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2.5 border-t border-[#0b1812]/10 bg-white p-4"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message (pickup spot, time, condition check...)"
                    className="flex-1 rounded-full border border-[#0b1812]/15 bg-[#f7faf5] px-4 py-2.5 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#a3e635] text-[#07110d] transition hover:bg-[#b5ee55] disabled:opacity-40 cursor-pointer"
                    aria-label="Send message"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              )}
            </>
          )}
        </section>
      </div>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title={`Report ${activeConv?.peer?.name ?? 'User'}`}
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Reason
            </label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            >
              <option value="Abusive or suspicious user">
                Abusive or suspicious user
              </option>
              <option value="Suspected scam or duplicate">
                Suspected scam or duplicate
              </option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Details
            </label>
            <textarea
              rows={3}
              required
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Briefly explain what happened..."
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="rounded-full border border-[#0b1812]/15 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
