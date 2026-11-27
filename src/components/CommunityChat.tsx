import { useMemo, useRef, useState, type FormEvent } from 'react';
import { MessagesSquare, Send, Users, Sparkles, Hash } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CHAT_CHANNELS } from '../data';
import { TapButton, LiquidPill, useLiquidFlow, timeAgo } from './ui';

const QUICK_EMOJIS = ['👍', '🔥', '❤️', '🎉'];

export function CommunityChat() {
  const { chatMessages, sendChatMessage, reactChatMessage, currentUser } = useApp();
  const [activeChannel, setActiveChannel] = useState(CHAT_CHANNELS[0].id);
  const [draft, setDraft] = useState('');
  const listEndRef = useRef<HTMLDivElement>(null);
  const { containerRef, register, pill, flowing } = useLiquidFlow(activeChannel);

  const channelMeta = CHAT_CHANNELS.find((c) => c.id === activeChannel) ?? CHAT_CHANNELS[0];
  const messages = useMemo(
    () => (chatMessages || []).filter((m) => m.channel === activeChannel),
    [chatMessages, activeChannel],
  );

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(activeChannel, draft);
    setDraft('');
    setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Campus <span className="italic text-emerald-700">Community</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
            <Sparkles size={14} className="text-lime-600" /> Live campus chat — connect, coordinate & share real-time updates.
          </p>
        </div>

        <div className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 rounded-full glass text-xs font-bold text-emerald-800">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <Users size={14} /> 142 Students Online
        </div>
      </div>

      {/* Channel Switcher with Flowing Liquid Green Pill */}
      <div ref={containerRef} className="relative flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        <LiquidPill pill={pill} flowing={flowing} />
        {CHAT_CHANNELS.map((ch) => (
          <TapButton
            key={ch.id}
            ref={register(ch.id)}
            onClick={() => setActiveChannel(ch.id)}
            className={`relative z-10 shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors duration-200 ${
              activeChannel === ch.id ? 'text-white' : 'btn-glass text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{ch.emoji}</span> {ch.name}
          </TapButton>
        ))}
      </div>

      {/* Main Chat Container */}
      <div className="glass-deep rounded-3xl overflow-hidden flex flex-col h-[540px]">
        {/* Channel Header */}
        <div className="px-5 py-3.5 border-b border-white/70 bg-white/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Hash size={17} />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-900">{channelMeta.name}</div>
              <div className="text-[11px] text-slate-500">{channelMeta.desc}</div>
            </div>
          </div>
          <span className="text-[11px] font-bold text-slate-500 bg-white/70 px-2.5 py-1 rounded-full border border-white/80">
            {messages.length} messages
          </span>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((msg, idx) => {
            const isMe = msg.author === (currentUser?.name || 'Priya Sharma');
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 rise-in ${isMe ? 'flex-row-reverse' : ''}`}
                style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }}
              >
                <div
                  className={`shrink-0 w-9 h-9 rounded-full ${msg.avatarColor} flex items-center justify-center text-white font-extrabold text-xs ring-2 ring-white shadow-sm`}
                >
                  {msg.author[0]}
                </div>
                <div className={`max-w-[78%] space-y-1.5 ${isMe ? 'items-end flex flex-col' : ''}`}>
                  <div className={`flex items-center gap-2 text-[11px] ${isMe ? 'flex-row-reverse' : ''}`}>
                    <span className="font-bold text-slate-900">{msg.author}</span>
                    {msg.roleBadge && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {msg.roleBadge}
                      </span>
                    )}
                    <span className="text-slate-400">{timeAgo(msg.timestamp)}</span>
                  </div>

                  <div
                    className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      isMe
                        ? 'bg-[#14532D] text-white rounded-tr-sm'
                        : 'bg-white/85 text-slate-800 border border-white/90 rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {msg.reactions.map((r) => (
                      <TapButton
                        key={r.emoji}
                        onClick={() => reactChatMessage(msg.id, r.emoji)}
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 border transition-colors ${
                          r.reactedByMe
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                            : 'bg-white/75 border-slate-200/80 text-slate-600 hover:bg-white'
                        }`}
                      >
                        <span>{r.emoji}</span>
                        <span>{r.count}</span>
                      </TapButton>
                    ))}
                    <div className="flex items-center gap-0.5 ml-1">
                      {QUICK_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => reactChatMessage(msg.id, em)}
                          className="w-6 h-6 rounded-full hover:bg-white/90 text-xs flex items-center justify-center opacity-55 hover:opacity-100 transition-opacity"
                          title={`React ${em}`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm gap-2">
              <MessagesSquare size={32} className="text-emerald-600/50" />
              <span>No messages in #{channelMeta.name} yet. Start the conversation!</span>
            </div>
          )}
          <div ref={listEndRef} />
        </div>

        {/* Message Composer */}
        <form onSubmit={handleSend} className="p-3 sm:p-4 border-t border-white/70 bg-white/50 flex items-center gap-2.5">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message #${channelMeta.name}...`}
            className="flex-1 px-4 py-2.5 rounded-full bg-white/90 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-lime-200 outline-none text-sm transition-all"
          />
          <TapButton
            type="submit"
            disabled={!draft.trim()}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-xs btn-glow"
          >
            <Send size={14} /> Send
          </TapButton>
        </form>
      </div>
    </div>
  );
}
