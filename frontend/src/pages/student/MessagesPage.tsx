import {useEffect, useMemo, useRef, useState, type FormEvent} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  Ban,
  CheckCheck,
  CreditCard,
  Flag,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {authService} from '@/src/services/authService';
import {messagingService} from '@/src/services/messagingService';
import {notificationService} from '@/src/services/notificationService';
import {Modal} from '@/src/components/ui/Modal';
import type {ReportReason} from '@/src/types/marketplace';
import {formatInr, formatRelativeDate} from '@/src/utils/format';

export function MessagesPage() {
  useDocumentTitle('Messages — Santheza');
  const {conversationId} = useParams();
  const navigate = useNavigate();
  const {user} = useAuth();
  const {catalogVersion, refreshAll, showToast, submitReport} =
    useMarketplace();

  const [draft, setDraft] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>(
    'Abusive or suspicious user'
  );
  const [reportDetails, setReportDetails] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const conversations = useMemo(() => {
    if (!user) return [];
    return messagingService.getConversationsForUser(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, catalogVersion]);

  const activeConv = useMemo(() => {
    if (conversationId) {
      return conversations.find((c) => c.id === conversationId) ?? null;
    }
    return null;
  }, [conversations, conversationId]);

  const otherUserId = activeConv?.participantIds.find((id) => id !== user?.id);
  const otherUser = otherUserId
    ? authService.getUserById(otherUserId)
    : undefined;

  const isBlocked =
    user && otherUserId ? messagingService.isBlocked(user.id, otherUserId) : false;

  const messages = useMemo(() => {
    if (!activeConv) return [];
    return messagingService.getMessages(activeConv.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConv?.id, catalogVersion]);

  useEffect(() => {
    if (!user || !activeConv) return;
    if ((activeConv.unreadBy[user.id] ?? 0) > 0) {
      messagingService.markConversationRead(activeConv.id, user.id);
      refreshAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConv?.id, user?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages.length]);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!user || !activeConv || !draft.trim() || isBlocked) return;
    const sent = messagingService.sendMessage(activeConv.id, user.id, draft);
    if (sent && otherUserId) {
      notificationService.pushNotification({
        userId: otherUserId,
        type: 'message',
        title: `New message from ${user.name}`,
        body: draft.trim().slice(0, 90),
        link: `/dashboard/messages/${activeConv.id}`,
      });
    }
    setDraft('');
    refreshAll();
  };

  const handleToggleBlock = () => {
    if (!user || !otherUserId || !otherUser) return;
    const nowBlocked = messagingService.toggleBlockUser(user.id, otherUserId);
    refreshAll();
    showToast(
      nowBlocked
        ? `${otherUser.name} has been blocked locally.`
        : `${otherUser.name} unblocked.`
    );
  };

  const handleReportSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeConv || !otherUser) return;
    submitReport({
      targetType: 'user',
      reportedUserId: otherUser.id,
      productId: activeConv.productId,
      productTitle: `User: ${otherUser.name} (${activeConv.productTitle})`,
      reason: reportReason,
      details: reportDetails.trim() || 'Reported from conversation view.',
    });
    setReportDetails('');
    setReportOpen(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
          Messages
        </h1>
        <p className="mt-1 text-sm text-[#5b6e64]">
          Coordinate campus inspections, handover points, and payments directly
          with verified GCEM students.
        </p>
      </div>

      <div className="grid min-h-[540px] overflow-hidden rounded-3xl border border-[#0b1812]/10 bg-white lg:grid-cols-12">
        {/* Conversation List */}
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
                  Open any listing and click Contact Seller to start chatting.
                </p>
              </div>
            ) : (
              conversations.map((conv) => {
                const peerId = conv.participantIds.find((id) => id !== user?.id);
                const peer = peerId ? authService.getUserById(peerId) : undefined;
                const unread = user ? conv.unreadBy[user.id] ?? 0 : 0;
                const isSelected = conv.id === activeConv?.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => navigate(`/dashboard/messages/${conv.id}`)}
                    className={`flex w-full items-start gap-3 px-5 py-4 text-left transition ${
                      isSelected ? 'bg-[#eef5e8]' : 'hover:bg-[#f7faf5]'
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0b1812] text-xs font-bold text-[#a3e635]">
                      {peer?.name
                        .split(' ')
                        .slice(0, 2)
                        .map((n) => n[0])
                        .join('') || 'S'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[#0b1812]">
                          {peer?.name ?? 'Student'}
                        </p>
                        <span className="shrink-0 text-[10px] text-[#6b7d73]">
                          {formatRelativeDate(conv.lastMessageAt)}
                        </span>
                      </div>
                      <p className="truncate text-xs font-medium text-[#2d5942]">
                        {conv.productTitle}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-[#63786d]">
                          {conv.lastMessagePreview}
                        </p>
                        {unread > 0 && (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#0b1812] px-1.5 text-[10px] font-bold text-[#a3e635]">
                            {unread}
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

        {/* Active Conversation Thread */}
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
                Choose a thread on the left to read replies and arrange a campus
                handover.
              </p>
            </div>
          ) : (
            <>
              {/* Thread header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0b1812]/8 bg-[#fafcfa] px-5 py-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      to="/dashboard/messages"
                      className="text-xs font-semibold text-[#1b4d37] lg:hidden"
                    >
                      ← Back
                    </Link>
                    <Link
                      to={otherUser ? `/seller/${otherUser.id}` : '#'}
                      className="truncate font-display text-sm font-bold text-[#0b1812] hover:underline"
                    >
                      {otherUser?.name ?? 'GCEM Student'}
                    </Link>
                    {otherUser?.verificationStatus === 'verified' && (
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1b6343]" />
                    )}
                  </div>
                  <Link
                    to={`/product/${activeConv.productId}`}
                    className="mt-0.5 block truncate text-xs text-[#54685d] hover:underline"
                  >
                    {activeConv.productTitle} ·{' '}
                    <span className="font-mono font-semibold">
                      {formatInr(activeConv.productPriceInr)}
                    </span>
                  </Link>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/dashboard/payments?product=${encodeURIComponent(activeConv.productId)}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1812] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#19382a]"
                  >
                    <CreditCard className="h-3.5 w-3.5 text-[#a3e635]" />
                    Payment
                  </Link>
                  <button
                    type="button"
                    onClick={handleToggleBlock}
                    className="rounded-full border border-[#0b1812]/15 p-1.5 text-[#4c5e54] hover:bg-[#f2f6ef]"
                    title={isBlocked ? 'Unblock user' : 'Block user'}
                    aria-label={isBlocked ? 'Unblock user' : 'Block user'}
                  >
                    <Ban className={`h-3.5 w-3.5 ${isBlocked ? 'text-rose-600' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="rounded-full border border-[#0b1812]/15 p-1.5 text-[#4c5e54] hover:bg-rose-50 hover:text-rose-600"
                    title="Report user"
                    aria-label="Report user"
                  >
                    <Flag className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Messages body */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-[#f6f8f4] p-5">
                {messages.map((msg) => {
                  const mine = msg.senderId === user?.id;
                  const readByOther =
                    otherUserId ? msg.readBy.includes(otherUserId) : false;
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
                                readByOther ? 'text-[#a3e635]' : 'text-[#738d7e]'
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

              {/* Input bar */}
              {isBlocked ? (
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
                    placeholder="Write a message (pickup time, condition check...)"
                    className="flex-1 rounded-full border border-[#0b1812]/15 bg-[#f7faf5] px-4 py-2.5 text-sm text-[#0b1812] outline-none focus:border-[#0b1812]"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#a3e635] text-[#07110d] transition hover:bg-[#b5ee55] disabled:opacity-40"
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
        title={`Report ${otherUser?.name ?? 'User'}`}
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Reason
            </label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value as ReportReason)}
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
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Briefly explain what happened so moderation can review."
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
