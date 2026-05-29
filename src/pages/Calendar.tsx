import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, RefreshCw, Calendar as CalIcon } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { mockCalendarEvents } from '../lib/mockData';
import { useAuth } from '../context/AuthContext';
import { useTeamData } from '../hooks/useTeamData';
import type { CalEvent } from '../hooks/useTeamData';

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_NAMES   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const MATCH_DAY_COLORS: Record<string, string> = {
  'MD-5':'#4DA6FF','MD-4':'#7B5CFA','MD-3':'#FF8C42',
  'MD-2':'#FFD166','MD-1':'#FF4D6A','MD':'#00E5A0',
  'MD+1':'#555570','MD+2':'#3A3A4A',
};
const EVENT_COLORS: Record<string, string> = {
  match:'#00E5A0', training:'#7B5CFA', lift:'#FF8C42',
  recovery:'#4DA6FF', off:'#555570', staff:'#FFD166', other: '#8888AA',
};

type AnyEvent = CalEvent & { location?: string };

function eventColor(ev: AnyEvent): string {
  return ev.matchDayTag ? (MATCH_DAY_COLORS[ev.matchDayTag] ?? '#8888AA') : (EVENT_COLORS[ev.type] ?? '#8888AA');
}

function EventPill({ ev }: { ev: AnyEvent }) {
  const color = eventColor(ev);
  return (
    <div
      className="px-1.5 py-0.5 rounded text-[10px] font-medium truncate leading-tight"
      style={{ backgroundColor: color + '22', color }}
    >
      {ev.title}
    </div>
  );
}

function EventCard({ ev }: { ev: AnyEvent }) {
  const color = eventColor(ev);
  return (
    <div
      className="p-3 rounded-xl border"
      style={{ backgroundColor: color + '10', borderColor: color + '30' }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
        <span className="text-sm font-semibold text-content-primary">{ev.title}</span>
      </div>
      <div className="pl-4 space-y-0.5">
        {ev.time && <p className="text-xs text-content-muted">🕐 {ev.time}</p>}
        {(ev as any).location && <p className="text-xs text-content-muted">📍 {(ev as any).location}</p>}
        <div className="flex items-center gap-2 flex-wrap mt-1">
          <Badge variant="default" size="sm">{ev.type}</Badge>
          {ev.matchDayTag && (
            <span
              className="font-mono text-[10px] px-1.5 py-0.5 rounded"
              style={{ color: MATCH_DAY_COLORS[ev.matchDayTag] ?? '#8888AA', backgroundColor: (MATCH_DAY_COLORS[ev.matchDayTag] ?? '#8888AA') + '20' }}
            >
              {ev.matchDayTag}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function CalendarPage() {
  const { isDemoMode } = useAuth();
  const real = useTeamData();

  const allEvents: AnyEvent[] = isDemoMode ? mockCalendarEvents : real.calendarEvents;

  const now    = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;

  const [current, setCurrent]     = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selectedDate, setSelectedDate] = useState<string | null>(todayStr);
  const [typeFilter, setTypeFilter] = useState('All');

  const prevMonth = () => setCurrent(c => c.month === 0 ? { year: c.year - 1, month: 11 } : { ...c, month: c.month - 1 });
  const nextMonth = () => setCurrent(c => c.month === 11 ? { year: c.year + 1, month: 0 } : { ...c, month: c.month + 1 });
  const goToToday = () => { setCurrent({ year: now.getFullYear(), month: now.getMonth() }); setSelectedDate(todayStr); };

  const firstDay    = new Date(current.year, current.month, 1).getDay();
  const daysInMonth = new Date(current.year, current.month + 1, 0).getDate();

  const cells = useMemo(() => {
    const arr: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(d);
    return arr;
  }, [firstDay, daysInMonth]);

  const dateStr = (d: number) =>
    `${current.year}-${String(current.month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;

  const isToday = (d: number) => dateStr(d) === todayStr;

  const getEventsForDay = (d: number) => allEvents.filter(e => e.date === dateStr(d));

  const selectedEvents = useMemo(
    () => (selectedDate ? allEvents.filter(e => e.date === selectedDate) : []),
    [selectedDate, allEvents],
  );

  const upcoming = useMemo(
    () => allEvents.filter(e => e.date >= todayStr).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 10),
    [allEvents, todayStr],
  );

  const filteredUpcoming = typeFilter === 'All' ? upcoming : upcoming.filter(e => e.type === typeFilter);

  const eventTypes = ['All', ...Array.from(new Set(allEvents.map(e => e.type)))];

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading calendar…</span>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Calendar</h1>
          <p className="text-content-secondary text-sm mt-0.5">
            Team schedule, matches, and training sessions
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!isDemoMode && (
            <button onClick={real.refetch} className="flex items-center gap-1.5 text-xs text-content-muted hover:text-content-primary transition-colors">
              <RefreshCw size={13} />
            </button>
          )}
          <button onClick={goToToday} className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg text-content-secondary hover:border-primary/40 hover:text-primary transition-colors">
            Today
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary text-bg rounded-lg hover:bg-primary/90 transition-colors">
            <Plus size={13} /> Add Event
          </button>
        </div>
      </div>

      {/* Event type legend */}
      <div className="flex flex-wrap gap-2 text-xs">
        {Object.entries(EVENT_COLORS).map(([type, color]) => (
          <button
            key={type}
            onClick={() => setTypeFilter(typeFilter === type ? 'All' : type)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all capitalize ${typeFilter === type ? 'border-current text-content-primary' : 'border-transparent text-content-muted hover:text-content-secondary'}`}
            style={typeFilter === type ? { color, borderColor: color + '50', backgroundColor: color + '15' } : {}}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            {type}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Calendar grid */}
        <div className="lg:col-span-3">
          <Card className="p-0 overflow-hidden">
            {/* Month nav */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-bg-elevated transition-colors text-content-secondary hover:text-content-primary">
                <ChevronLeft size={16} />
              </button>
              <h2 className="font-semibold text-content-primary">{MONTH_NAMES[current.month]} {current.year}</h2>
              <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-bg-elevated transition-colors text-content-secondary hover:text-content-primary">
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-border">
              {DAY_NAMES.map(d => (
                <div key={d} className="py-2 text-center text-xs text-content-muted font-medium">{d}</div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7">
              {cells.map((day, idx) => {
                if (day === null) {
                  return <div key={`e${idx}`} className="min-h-[88px] border-b border-r border-border bg-bg/50" />;
                }
                const evs = getEventsForDay(day);
                const filteredEvs = typeFilter === 'All' ? evs : evs.filter(e => e.type === typeFilter);
                const ds = dateStr(day);
                const isSelected = ds === selectedDate;
                const isTod = isToday(day);

                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDate(ds)}
                    className={`min-h-[88px] border-b border-r border-border p-1.5 cursor-pointer transition-colors
                      ${isSelected ? 'bg-primary/8' : 'hover:bg-bg-elevated'}`}
                  >
                    <div className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full mb-1 transition-colors
                      ${isTod ? 'bg-primary text-bg' : isSelected ? 'text-primary' : 'text-content-secondary'}`}>
                      {day}
                    </div>
                    <div className="space-y-0.5">
                      {filteredEvs.slice(0, 2).map(ev => <EventPill key={ev.id} ev={ev} />)}
                      {filteredEvs.length > 2 && (
                        <div className="text-[10px] text-content-muted px-1">+{filteredEvs.length - 2} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Selected day */}
          <Card>
            <h3 className="section-title mb-3">
              {selectedDate
                ? new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
                : 'Select a date'}
            </h3>
            {selectedEvents.length === 0 ? (
              <div className="text-center py-4">
                <CalIcon size={24} className="mx-auto mb-2 text-content-muted opacity-30" />
                <p className="text-content-muted text-xs">No events scheduled</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedEvents.map(ev => <EventCard key={ev.id} ev={ev} />)}
              </div>
            )}
          </Card>

          {/* Upcoming */}
          <Card>
            <h3 className="section-title mb-3">Upcoming Events</h3>
            {filteredUpcoming.length === 0 ? (
              <p className="text-xs text-content-muted">No upcoming events{typeFilter !== 'All' ? ` of type "${typeFilter}"` : ''}.</p>
            ) : (
              <div className="space-y-0">
                {filteredUpcoming.map(ev => {
                  const color = eventColor(ev);
                  return (
                    <button
                      key={ev.id}
                      className="w-full flex items-start gap-2.5 py-2 border-b border-border last:border-0 hover:bg-bg-elevated transition-colors rounded -mx-1 px-1 text-left"
                      onClick={() => setSelectedDate(ev.date)}
                    >
                      <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: color }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-content-primary truncate">{ev.title}</p>
                        <p className="text-[10px] text-content-muted">
                          {new Date(ev.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          {ev.time ? ` · ${ev.time}` : ''}
                          {ev.matchDayTag ? ` · ${ev.matchDayTag}` : ''}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Match day key */}
          <Card>
            <h3 className="section-title mb-3">Match Day Key</h3>
            <div className="space-y-1.5">
              {Object.entries(MATCH_DAY_COLORS).map(([tag, color]) => (
                <div key={tag} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-xs font-mono text-content-secondary">{tag}</span>
                  <span className="text-xs text-content-muted">
                    {tag === 'MD' ? '— Match Day' : tag === 'MD+1' ? '— Post-match' : tag === 'MD+2' ? '— Recovery' : ''}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
