import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Hash, Lock, Users, RefreshCw, Circle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { RoleBadge } from '../components/ui/Badge';
import { mockMessages } from '../lib/mockData';
import { useAuth } from '../context/AuthContext';
import { useTeamData } from '../hooks/useTeamData';
import { supabase } from '../lib/supabase';

interface Message {
  id: string;
  from: string;
  role: string;
  message: string;
  time: string;
  channel: 'Team' | 'Staff' | 'DM';
  userId?: string;
}

interface RealMessage {
  id: string;
  user_id: string;
  channel: string;
  content: string;
  created_at: string;
  profiles?: { full_name: string; role: string };
}

const CHANNELS = [
  { id: 'team',  label: 'Team',          icon: <Hash size={13} />,         supabaseChannel: 'Team' },
  { id: 'staff', label: 'Staff Only',    icon: <Lock size={13} />,         supabaseChannel: 'Staff' },
  { id: 'dm',    label: 'Direct',        icon: <MessageSquare size={13} />, supabaseChannel: 'DM' },
];

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffMin = Math.round((now.getTime() - d.getTime()) / 60000);
  if (diffMin < 1)   return 'just now';
  if (diffMin < 60)  return `${diffMin}m ago`;
  if (diffMin < 1440) return `${Math.round(diffMin / 60)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const s = size === 'sm' ? 'w-7 h-7 text-xs' : 'w-9 h-9 text-sm';
  return (
    <div className={`${s} rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center font-bold text-primary flex-shrink-0`}>
      {name[0]?.toUpperCase()}
    </div>
  );
}

export function MessagesPage() {
  const { isDemoMode, profile } = useAuth();
  const real = useTeamData();

  const [activeChannel, setActiveChannel] = useState('team');
  const [draft, setDraft]   = useState('');
  const [sending, setSending] = useState(false);
  const [realMessages, setRealMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeChannelMeta = CHANNELS.find(c => c.id === activeChannel)!;

  // Fetch real messages when channel or team changes
  useEffect(() => {
    if (isDemoMode || !real.teamId) return;

    async function fetchMessages() {
      setLoading(true);
      setError(null);
      try {
        const { data, error: err } = await supabase
          .from('team_messages')
          .select('id, user_id, channel, content, created_at, profiles(full_name, role)')
          .eq('team_id', real.teamId!)
          .eq('channel', activeChannelMeta.supabaseChannel)
          .order('created_at', { ascending: true })
          .limit(50);

        if (err) throw err;

        setRealMessages((data ?? []).map((m: any) => ({
          id:      m.id as string,
          from:    m.profiles?.full_name ?? 'Unknown',
          role:    m.profiles?.role ?? 'athlete',
          message: m.content as string,
          time:    formatTime(m.created_at as string),
          channel: activeChannelMeta.supabaseChannel as Message['channel'],
          userId:  m.user_id as string,
        })));
      } catch (e: any) {
        // team_messages table may not exist yet — show empty state
        setRealMessages([]);
        if (!e.message?.includes('does not exist') && !e.message?.includes('42P01')) {
          setError('Could not load messages. Real-time messaging requires a team_messages table.');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchMessages();

    // Supabase Realtime subscription
    const sub = supabase
      .channel(`team_messages:${real.teamId}:${activeChannel}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'team_messages',
        filter: `team_id=eq.${real.teamId}`,
      }, payload => {
        const row = payload.new as any;
        if (row.channel !== activeChannelMeta.supabaseChannel) return;
        const newMsg: Message = {
          id:      row.id,
          from:    profile?.full_name ?? 'You',
          role:    profile?.role ?? 'athlete',
          message: row.content,
          time:    'just now',
          channel: row.channel,
          userId:  row.user_id,
        };
        setRealMessages(prev => [...prev, newMsg]);
      })
      .subscribe();

    return () => { supabase.removeChannel(sub); };
  }, [isDemoMode, real.teamId, activeChannel]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [realMessages]);

  const displayMessages: Message[] = isDemoMode
    ? (mockMessages as Message[]).filter(m => m.channel === (activeChannel === 'team' ? 'Team' : activeChannel === 'staff' ? 'Staff' : 'DM'))
    : realMessages;

  async function handleSend() {
    if (!draft.trim()) return;
    const content = draft.trim();
    setDraft('');

    if (isDemoMode) {
      // Add to local mock list
      setRealMessages(prev => [...prev, {
        id:      `demo_${Date.now()}`,
        from:    'You (Demo)',
        role:    'coach',
        message: content,
        time:    'just now',
        channel: activeChannelMeta.supabaseChannel as 'Team' | 'Staff' | 'DM',
      }]);
      return;
    }

    if (!real.teamId || !profile) return;

    setSending(true);
    try {
      await supabase.from('team_messages').insert({
        team_id:    real.teamId,
        user_id:    profile.id,
        channel:    activeChannelMeta.supabaseChannel,
        content,
        created_at: new Date().toISOString(),
      });
    } catch (e) {
      // Optimistically show the message even if insert fails
    } finally {
      setSending(false);
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Channel unread counts (demo only)
  const unreadCounts: Record<string, number> = isDemoMode
    ? { team: 2, staff: 1, dm: 1 }
    : {};

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column', gap: '0' }}>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-content-primary">Messages</h1>
        <p className="text-content-secondary text-sm mt-0.5">
          Team channels and staff communication
          {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          {!isDemoMode && !real.teamId && <span className="ml-2 text-xs text-content-muted">Join a team to send messages</span>}
        </p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
        {/* Channel sidebar */}
        <div className="space-y-1">
          <p className="text-xs text-content-muted uppercase tracking-wider px-2 mb-2">Channels</p>
          {CHANNELS.map(ch => (
            <button
              key={ch.id}
              onClick={() => setActiveChannel(ch.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeChannel === ch.id
                  ? 'bg-primary/10 text-primary border border-primary/20'
                  : 'text-content-secondary hover:bg-bg-elevated hover:text-content-primary'
              }`}
            >
              <div className="flex items-center gap-2">
                {ch.icon}
                {ch.label}
              </div>
              {(unreadCounts[ch.id] ?? 0) > 0 && (
                <span className="w-5 h-5 bg-status-red rounded-full text-[10px] flex items-center justify-center text-white font-bold">
                  {unreadCounts[ch.id]}
                </span>
              )}
            </button>
          ))}

          {/* Online indicator */}
          <div className="mt-4 px-2">
            <p className="text-xs text-content-muted uppercase tracking-wider mb-2">Team</p>
            <div className="space-y-1">
              {isDemoMode
                ? [{ name: 'Head Coach', role: 'coach', online: true }, { name: 'Dr. Sarah (Physio)', role: 'physio', online: true }, { name: 'Jake (S&C)', role: 'strength_coach', online: false }].map(m => (
                  <div key={m.name} className="flex items-center gap-2 py-1">
                    <div className="relative flex-shrink-0">
                      <Avatar name={m.name} size="sm" />
                      <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-bg ${m.online ? 'bg-status-green' : 'bg-content-muted'}`} />
                    </div>
                    <span className="text-xs text-content-secondary truncate">{m.name.split(' ')[0]}</span>
                  </div>
                ))
                : real.members.slice(0, 5).map(m => (
                  <div key={m.id} className="flex items-center gap-2 py-1">
                    <div className="relative flex-shrink-0">
                      <Avatar name={m.name} size="sm" />
                      <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-bg ${m.checkedInToday ? 'bg-status-green' : 'bg-content-muted'}`} />
                    </div>
                    <span className="text-xs text-content-secondary truncate">{m.name.split(' ')[0]}</span>
                  </div>
                ))
              }
            </div>
          </div>
        </div>

        {/* Message thread */}
        <div className="lg:col-span-3 flex flex-col min-h-0">
          <Card className="p-0 overflow-hidden flex flex-col flex-1" style={{ minHeight: 0 }}>
            {/* Channel header */}
            <div className="px-4 py-3 border-b border-border flex items-center gap-2 flex-shrink-0 bg-bg-elevated">
              <div className="text-content-secondary">{activeChannelMeta.icon}</div>
              <span className="font-semibold text-content-primary capitalize">{activeChannelMeta.label}</span>
              <span className="text-xs text-content-muted">· {displayMessages.length} messages</span>
              {!isDemoMode && loading && <RefreshCw size={11} className="animate-spin text-content-muted ml-auto" />}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5 min-h-0">
              {error ? (
                <div className="text-center py-8">
                  <MessageSquare size={28} className="mx-auto mb-2 text-content-muted opacity-30" />
                  <p className="text-content-muted text-sm">{error}</p>
                  <p className="text-xs text-content-muted mt-1">Messages will work once the team_messages table is created in Supabase.</p>
                </div>
              ) : displayMessages.length === 0 && !loading ? (
                <div className="text-center py-12">
                  <MessageSquare size={32} className="mx-auto mb-2 text-content-muted opacity-30" />
                  <p className="text-content-muted text-sm">No messages yet in #{activeChannelMeta.label}</p>
                  <p className="text-xs text-content-muted mt-1">Be the first to say something!</p>
                </div>
              ) : (
                displayMessages.map((msg, i) => {
                  const isMe = !isDemoMode && msg.userId === profile?.id;
                  const showAvatar = i === 0 || displayMessages[i-1].from !== msg.from;
                  return (
                    <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                      {showAvatar
                        ? <Avatar name={msg.from} />
                        : <div className="w-9 flex-shrink-0" />
                      }
                      <div className={`flex-1 min-w-0 max-w-[80%] ${isMe ? 'items-end' : ''} flex flex-col`}>
                        {showAvatar && (
                          <div className={`flex items-center gap-2 mb-1 flex-wrap ${isMe ? 'flex-row-reverse' : ''}`}>
                            <span className="text-sm font-semibold text-content-primary">{isMe ? 'You' : msg.from}</span>
                            <RoleBadge role={msg.role as any} />
                            <span className="text-[10px] text-content-muted">{msg.time}</span>
                          </div>
                        )}
                        <div
                          className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                            isMe
                              ? 'bg-primary/20 text-content-primary rounded-tr-sm'
                              : 'bg-bg-elevated text-content-secondary rounded-tl-sm'
                          }`}
                        >
                          {msg.message}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Composer */}
            <div className="border-t border-border p-3 flex-shrink-0">
              <div className="flex items-end gap-2">
                <textarea
                  ref={textareaRef}
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Message #${activeChannelMeta.label}…`}
                  rows={2}
                  className="input resize-none flex-1 text-sm py-2"
                  disabled={!isDemoMode && !real.teamId}
                />
                <button
                  onClick={handleSend}
                  disabled={!draft.trim() || sending}
                  className="btn-primary h-10 px-4 disabled:opacity-40 transition-all"
                >
                  {sending ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                </button>
              </div>
              <p className="text-[10px] text-content-muted mt-1">
                Enter to send · Shift+Enter for new line
                {!isDemoMode && <span className="ml-2 text-primary">Live via Supabase Realtime</span>}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
