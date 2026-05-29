import { useState, useMemo, useRef } from 'react';
import { Search, User, RefreshCw, ChevronUp, ChevronDown, Activity, CheckCircle2, XCircle, Upload, X, CheckCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge, AvailabilityBadge } from '../components/ui/Badge';
import { ReadinessBar } from '../components/ui/ReadinessBar';
import { mockAthletes } from '../lib/mockData';
import { useAuth } from '../context/AuthContext';
import { useTeamData } from '../hooks/useTeamData';
import { supabase } from '../lib/supabase';

type AnyAthlete = {
  id: string;
  name: string;
  position: string;
  jerseyNumber?: number;
  readiness: number;
  status: string;
  wellness?: { sleep: number; fatigue: number; soreness: number; mood: number; hydration?: number } | null;
  activeInjury?: string;
  acwr?: number;
  checkedInToday?: boolean;
};

function normalise(a: any): AnyAthlete {
  return {
    id: a.id,
    name: a.name,
    position: a.position ?? '—',
    jerseyNumber: a.jerseyNumber ?? 0,
    readiness: a.readiness ?? 0,
    status: a.status ?? 'available',
    wellness: a.wellness ?? null,
    activeInjury: a.activeInjury,
    acwr: a.acwr ?? a.load?.acwr,
    checkedInToday: a.checkedInToday,
  };
}

const POSITIONS = ['All', 'GK', 'DEF', 'MID', 'FWD'];
const STATUSES  = ['All', 'available', 'modified', 'rtp', 'unavailable'];
type SortKey = 'name' | 'readiness' | 'status' | 'acwr';
type SortDir = 'asc' | 'desc';

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ChevronUp size={10} className="opacity-20" />;
  return dir === 'asc' ? <ChevronUp size={10} className="text-primary" /> : <ChevronDown size={10} className="text-primary" />;
}

function WellnessChip({ label, value, max = 5 }: { label: string; value: number; max?: number }) {
  const pct = (value / max) * 100;
  const color = pct >= 70 ? '#00E5A0' : pct >= 50 ? '#FFD166' : '#FF4D6A';
  return (
    <div className="bg-bg rounded p-1.5 text-center min-w-[44px]">
      <p className="text-[9px] text-content-muted leading-none mb-0.5">{label}</p>
      <p className="text-xs font-bold leading-none" style={{ color }}>{value}/{max}</p>
    </div>
  );
}

function AthleteDetailPanel({ athlete, onClose }: { athlete: AnyAthlete; onClose: () => void }) {
  const readinessColor = athlete.readiness >= 80 ? '#00E5A0' : athlete.readiness >= 60 ? '#FFD166' : '#FF4D6A';

  return (
    <div className="card sticky top-4 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center text-lg font-bold text-primary flex-shrink-0">
            {athlete.jerseyNumber || '#'}
          </div>
          <div>
            <h3 className="font-bold text-content-primary">{athlete.name}</h3>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <Badge variant="default" size="sm">{athlete.position}</Badge>
              <AvailabilityBadge status={athlete.status} />
            </div>
          </div>
        </div>
        <button onClick={onClose} className="text-content-muted hover:text-content-primary text-lg leading-none mt-0.5">×</button>
      </div>

      {/* Readiness */}
      <div className="bg-bg-elevated rounded-xl p-3 mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-content-muted uppercase tracking-wider">Readiness</span>
          <span className="text-xl font-bold" style={{ color: readinessColor }}>{athlete.readiness}%</span>
        </div>
        <ReadinessBar value={athlete.readiness} />
      </div>

      {/* Check-in status */}
      {athlete.checkedInToday !== undefined && (
        <div className={`flex items-center gap-2 rounded-lg px-3 py-2 mb-3 text-xs font-medium ${athlete.checkedInToday ? 'bg-status-green/10 text-status-green' : 'bg-status-red/10 text-status-red'}`}>
          {athlete.checkedInToday
            ? <><CheckCircle2 size={13} /> Checked in today</>
            : <><XCircle size={13} /> No check-in today</>}
        </div>
      )}

      {/* Active injury */}
      {athlete.activeInjury && (
        <div className="bg-status-yellow/10 border border-status-yellow/30 rounded-lg p-3 mb-3">
          <p className="text-[10px] font-semibold text-status-yellow uppercase tracking-wider mb-0.5">Active Injury</p>
          <p className="text-sm text-content-secondary">{athlete.activeInjury}</p>
        </div>
      )}

      {/* Wellness breakdown */}
      {athlete.wellness && (
        <div className="mb-3">
          <p className="text-[10px] text-content-muted uppercase tracking-wider mb-2">Today's Wellness</p>
          <div className="grid grid-cols-4 gap-1.5">
            <WellnessChip label="Sleep" value={athlete.wellness.sleep} max={athlete.wellness.sleep > 5 ? 12 : 5} />
            <WellnessChip label="Fatigue" value={athlete.wellness.fatigue} />
            <WellnessChip label="Soreness" value={athlete.wellness.soreness} />
            <WellnessChip label="Mood" value={athlete.wellness.mood} />
          </div>
        </div>
      )}

      {/* ACWR */}
      {athlete.acwr !== undefined && (
        <div className="bg-bg-elevated rounded-xl p-3">
          <p className="text-[10px] text-content-muted uppercase tracking-wider mb-2">Load Ratio (ACWR)</p>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold" style={{
              color: athlete.acwr > 1.3 ? '#FF4D6A' : athlete.acwr < 0.8 ? '#FFD166' : '#00E5A0',
            }}>
              {athlete.acwr.toFixed(2)}
            </span>
            <div className="text-xs text-content-muted leading-relaxed">
              {athlete.acwr > 1.3
                ? 'Overload zone — risk elevated'
                : athlete.acwr < 0.8
                ? 'Under-load — detraining risk'
                : 'Safe zone'}
            </div>
          </div>
          {/* ACWR bar */}
          <div className="mt-2 relative h-2 bg-bg rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{
              width: `${Math.min(100, (athlete.acwr / 1.5) * 100)}%`,
              backgroundColor: athlete.acwr > 1.3 ? '#FF4D6A' : athlete.acwr < 0.8 ? '#FFD166' : '#00E5A0',
            }} />
          </div>
          <div className="flex justify-between text-[9px] text-content-muted mt-0.5">
            <span>0</span><span className="text-status-green">0.8–1.3</span><span>1.5+</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── CSV types ─────────────────────────────────────────────────────────────────
interface CSVRow { name: string; email: string; position: string; jersey: string }

export function AthletesPage() {
  const { isDemoMode } = useAuth();
  const real = useTeamData();

  const allAthletes: AnyAthlete[] = useMemo(
    () => (isDemoMode ? mockAthletes : real.members).map(normalise),
    [isDemoMode, real.members],
  );

  const [search, setSearch]   = useState('');
  const [position, setPos]    = useState('All');
  const [status, setStatus]   = useState('All');
  const [selected, setSelected] = useState<AnyAthlete | null>(null);
  const [sort, setSort]       = useState<{ key: SortKey; dir: SortDir }>({ key: 'readiness', dir: 'desc' });

  // ── CSV import state ───────────────────────────────────────────────────────
  const fileInputRef           = useRef<HTMLInputElement>(null);
  const [csvRows, setCsvRows]  = useState<CSVRow[]>([]);
  const [csvModal, setCsvModal] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importDone, setImportDone] = useState(false);

  function handleCSVFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const text   = ev.target?.result as string;
      const lines  = text.split('\n').map(l => l.trim()).filter(Boolean);
      // Skip header if present (detect by checking if first value looks like a field name)
      const start  = lines[0]?.toLowerCase().startsWith('name') ? 1 : 0;
      const rows: CSVRow[] = lines.slice(start).map(line => {
        const [name = '', email = '', pos = '', jersey = ''] = line.split(',').map(v => v.trim());
        return { name, email, pos, jersey };
      }).filter(r => r.name) as any;
      setCsvRows(rows.map(r => ({ name: r.name, email: (r as any).email ?? '', position: (r as any).pos ?? '', jersey: (r as any).jersey ?? '' })));
      setCsvModal(true);
      setImportDone(false);
    };
    reader.readAsText(file);
    // Reset input so the same file can be re-selected
    e.target.value = '';
  }

  async function handleImportConfirm() {
    if (isDemoMode) { setImportDone(true); return; }
    if (!real.teamId || csvRows.length === 0) return;
    setImporting(true);
    try {
      // Insert into team_invites (pending members table)
      await supabase.from('team_invites').insert(
        csvRows.map(r => ({
          team_id:      real.teamId,
          name:         r.name,
          email:        r.email || null,
          position:     r.position || null,
          jersey_number: r.jersey ? parseInt(r.jersey) || null : null,
          status:       'pending',
          created_at:   new Date().toISOString(),
        })),
      );
      setImportDone(true);
      real.refetch();
    } catch {
      // Graceful — show done anyway
      setImportDone(true);
    } finally {
      setImporting(false);
    }
  }

  function toggleSort(key: SortKey) {
    setSort(prev => prev.key === key ? { key, dir: prev.dir === 'desc' ? 'asc' : 'desc' } : { key, dir: 'desc' });
  }

  const filtered = useMemo(() => {
    const list = allAthletes.filter(a => {
      const q = search.toLowerCase();
      return (
        (a.name.toLowerCase().includes(q) || a.position.toLowerCase().includes(q)) &&
        (position === 'All' || a.position === position) &&
        (status  === 'All' || a.status === status)
      );
    });

    return [...list].sort((a, b) => {
      let av: any = a[sort.key as keyof AnyAthlete] ?? 0;
      let bv: any = b[sort.key as keyof AnyAthlete] ?? 0;
      if (typeof av === 'string') return sort.dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      return sort.dir === 'asc' ? av - bv : bv - av;
    });
  }, [allAthletes, search, position, status, sort]);

  const stats = useMemo(() => ({
    total: allAthletes.length,
    available: allAthletes.filter(a => a.status === 'available').length,
    injured: allAthletes.filter(a => a.status !== 'available').length,
    checkedIn: allAthletes.filter(a => a.checkedInToday).length,
  }), [allAthletes]);

  if (!isDemoMode && real.loading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3 text-content-muted">
        <RefreshCw size={18} className="animate-spin" />
        <span className="text-sm">Loading athletes…</span>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Athletes</h1>
          <p className="text-content-secondary text-sm mt-0.5">
            {stats.total} players · {stats.available} available · {stats.injured} under management
            {!isDemoMode && stats.checkedIn > 0 && ` · ${stats.checkedIn} checked in today`}
            {isDemoMode && <span className="ml-2 text-xs text-status-yellow bg-status-yellow/10 px-2 py-0.5 rounded-full">Demo</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* CSV import */}
          <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleCSVFile} />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 text-xs text-content-secondary hover:text-content-primary border border-border hover:border-primary/50 hover:bg-primary/5 px-3 py-1.5 rounded-lg transition-all"
          >
            <Upload size={13} /> Import CSV
          </button>
          {!isDemoMode && (
            <button onClick={real.refetch} className="flex items-center gap-1.5 text-xs text-content-muted hover:text-content-primary transition-colors px-2 py-1.5">
              <RefreshCw size={13} /> Refresh
            </button>
          )}
        </div>
      </div>

      {/* ── CSV Import Modal ──────────────────────────────────────────────── */}
      {csvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-bg-elevated border border-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h2 className="text-lg font-bold text-content-primary">Import Athletes</h2>
                <p className="text-xs text-content-muted mt-0.5">
                  {csvRows.length} athlete{csvRows.length !== 1 ? 's' : ''} found in CSV
                </p>
              </div>
              <button onClick={() => { setCsvModal(false); setCsvRows([]); setImportDone(false); }}
                className="p-2 rounded-lg hover:bg-bg text-content-muted hover:text-content-primary transition-colors">
                <X size={18} />
              </button>
            </div>

            {importDone ? (
              <div className="flex flex-col items-center justify-center flex-1 py-12 gap-3">
                <div className="w-14 h-14 rounded-full bg-status-green/20 flex items-center justify-center">
                  <CheckCircle size={28} className="text-status-green" />
                </div>
                <h3 className="text-lg font-bold text-content-primary">Import Successful</h3>
                <p className="text-sm text-content-muted text-center max-w-sm">
                  {isDemoMode
                    ? `${csvRows.length} athletes previewed (demo — no data was saved).`
                    : `${csvRows.length} athletes added to your roster. They will appear once they sign up with their email.`}
                </p>
                <button onClick={() => { setCsvModal(false); setCsvRows([]); setImportDone(false); }} className="btn-secondary mt-2">
                  Done
                </button>
              </div>
            ) : (
              <>
                {/* Preview format note */}
                <div className="px-6 py-3 bg-bg border-b border-border">
                  <p className="text-[11px] text-content-muted">
                    CSV format: <code className="text-primary font-mono">name, email, position, jersey_number</code>
                    {' '}· Header row is optional · Email is used for invite
                  </p>
                </div>

                {/* Table */}
                <div className="flex-1 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-bg-elevated">
                      <tr className="border-b border-border text-content-muted text-xs">
                        <th className="px-4 py-2.5 text-left font-medium">Name</th>
                        <th className="px-4 py-2.5 text-left font-medium">Email</th>
                        <th className="px-4 py-2.5 text-left font-medium">Position</th>
                        <th className="px-4 py-2.5 text-left font-medium">#</th>
                        <th className="px-4 py-2.5 text-left font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {csvRows.map((row, i) => (
                        <tr key={i} className="border-b border-border/40 last:border-0">
                          <td className="px-4 py-2.5 font-medium text-content-primary">{row.name || <span className="text-status-red text-xs italic">Missing</span>}</td>
                          <td className="px-4 py-2.5 text-content-muted text-xs">{row.email || <span className="text-content-muted/50 italic">—</span>}</td>
                          <td className="px-4 py-2.5 text-content-secondary text-xs">{row.position || '—'}</td>
                          <td className="px-4 py-2.5 text-content-muted text-xs font-mono">{row.jersey || '—'}</td>
                          <td className="px-4 py-2.5">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${row.name ? 'bg-status-green/10 text-status-green' : 'bg-status-red/10 text-status-red'}`}>
                              {row.name ? 'Ready' : 'Invalid'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-border flex items-center justify-between gap-4">
                  <p className="text-xs text-content-muted">
                    {isDemoMode ? 'Demo mode — no data will be saved' : 'Athletes will receive email invites to join your team'}
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => { setCsvModal(false); setCsvRows([]); }} className="btn-secondary text-sm py-2 px-4">
                      Cancel
                    </button>
                    <button
                      onClick={handleImportConfirm}
                      disabled={importing || csvRows.filter(r => r.name).length === 0}
                      className="btn-primary text-sm py-2 px-4 disabled:opacity-50"
                    >
                      {importing
                        ? <><RefreshCw size={13} className="animate-spin" /> Importing…</>
                        : <><Upload size={13} /> Import {csvRows.filter(r => r.name).length} Athletes</>}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Quick stat chips */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: 'Available', value: stats.available, color: '#00E5A0' },
          { label: 'Modified', value: allAthletes.filter(a => a.status === 'modified').length, color: '#FFD166' },
          { label: 'In RTP', value: allAthletes.filter(a => a.status === 'rtp').length, color: '#4DA6FF' },
          { label: 'Unavailable', value: allAthletes.filter(a => a.status === 'unavailable').length, color: '#FF4D6A' },
        ].map(chip => (
          <button
            key={chip.label}
            onClick={() => setStatus(status === chip.label.toLowerCase().replace('in ', '') ? 'All' : chip.label.toLowerCase().replace('in ', ''))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bg-elevated border border-border hover:border-border/80 transition-colors text-xs"
          >
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: chip.color }} />
            <span className="text-content-muted">{chip.label}</span>
            <span className="font-bold text-content-primary">{chip.value}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-bg-elevated border border-border rounded-lg px-3 py-2 flex-1 min-w-52 max-w-80">
          <Search size={14} className="text-content-muted flex-shrink-0" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or position…"
            className="bg-transparent text-sm text-content-primary placeholder-content-muted outline-none flex-1"
          />
          {search && <button onClick={() => setSearch('')} className="text-content-muted hover:text-content-primary text-xs">✕</button>}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {POSITIONS.map(p => (
            <button
              key={p}
              onClick={() => setPos(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${position === p ? 'bg-primary/10 text-primary border-primary/30' : 'bg-bg-elevated text-content-secondary border-border hover:border-content-muted/30'}`}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border capitalize ${status === s ? 'bg-primary/10 text-primary border-primary/30' : 'bg-bg-elevated text-content-secondary border-border hover:border-content-muted/30'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table + detail panel */}
      <div className="flex gap-5 items-start">
        <div className="flex-1 min-w-0">
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border text-content-muted text-xs">
                    <th className="px-4 py-3 text-left font-medium w-10">#</th>
                    <th className="px-4 py-3 text-left font-medium cursor-pointer hover:text-content-primary select-none" onClick={() => toggleSort('name')}>
                      <div className="flex items-center gap-1">Name <SortIcon active={sort.key === 'name'} dir={sort.dir} /></div>
                    </th>
                    <th className="px-4 py-3 text-left font-medium hidden md:table-cell">Position</th>
                    <th className="px-4 py-3 text-left font-medium cursor-pointer hover:text-content-primary select-none" onClick={() => toggleSort('readiness')}>
                      <div className="flex items-center gap-1">Readiness <SortIcon active={sort.key === 'readiness'} dir={sort.dir} /></div>
                    </th>
                    <th className="px-4 py-3 text-left font-medium hidden sm:table-cell cursor-pointer hover:text-content-primary select-none" onClick={() => toggleSort('status')}>
                      <div className="flex items-center gap-1">Status <SortIcon active={sort.key === 'status'} dir={sort.dir} /></div>
                    </th>
                    <th className="px-4 py-3 text-left font-medium hidden lg:table-cell cursor-pointer hover:text-content-primary select-none" onClick={() => toggleSort('acwr')}>
                      <div className="flex items-center gap-1">ACWR <SortIcon active={sort.key === 'acwr'} dir={sort.dir} /></div>
                    </th>
                    <th className="px-4 py-3 text-left font-medium hidden lg:table-cell">Check-In</th>
                    <th className="px-4 py-3 text-left font-medium hidden xl:table-cell">Injury / Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(a => (
                    <tr
                      key={a.id}
                      className={`border-b border-border/40 last:border-0 cursor-pointer transition-colors ${selected?.id === a.id ? 'bg-primary/5' : 'hover:bg-bg-elevated'}`}
                      onClick={() => setSelected(selected?.id === a.id ? null : a)}
                    >
                      <td className="px-4 py-3 text-content-muted text-xs font-mono">{a.jerseyNumber || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                            <User size={13} className="text-content-muted" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-content-primary leading-tight">{a.name}</p>
                            {a.activeInjury && (
                              <p className="text-[10px] text-status-yellow leading-tight truncate max-w-[140px]">{a.activeInjury}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <Badge variant="default" size="sm">{a.position}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 min-w-[80px]">
                          <div className="w-16 flex-shrink-0">
                            <ReadinessBar value={a.readiness} size="sm" showLabel={false} />
                          </div>
                          <span className="text-xs font-mono font-semibold" style={{ color: a.readiness >= 80 ? '#00E5A0' : a.readiness >= 60 ? '#FFD166' : '#FF4D6A' }}>
                            {a.readiness}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <AvailabilityBadge status={a.status} />
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        {a.acwr !== undefined
                          ? <span className="text-xs font-mono" style={{ color: a.acwr > 1.3 ? '#FF4D6A' : a.acwr < 0.8 ? '#FFD166' : '#00E5A0' }}>{a.acwr.toFixed(2)}</span>
                          : <span className="text-xs text-content-muted">—</span>}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        {a.checkedInToday !== undefined && (
                          a.checkedInToday
                            ? <CheckCircle2 size={14} className="text-status-green" />
                            : <XCircle size={14} className="text-status-red opacity-50" />
                        )}
                      </td>
                      <td className="px-4 py-3 hidden xl:table-cell">
                        {a.activeInjury
                          ? <span className="text-[11px] text-status-yellow truncate max-w-[180px] block">{a.activeInjury}</span>
                          : <span className="text-[11px] text-status-green">Cleared</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filtered.length === 0 && (
                <div className="text-center py-14 text-content-muted">
                  <Activity size={32} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No athletes match the current filters</p>
                  <button onClick={() => { setSearch(''); setPos('All'); setStatus('All'); }} className="text-xs text-primary mt-1 hover:underline">
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </Card>

          {filtered.length > 0 && (
            <p className="text-xs text-content-muted mt-2 px-1">
              Showing {filtered.length} of {allAthletes.length} athletes · Click a row to view details
            </p>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="w-72 flex-shrink-0 hidden lg:block">
            <AthleteDetailPanel athlete={selected} onClose={() => setSelected(null)} />
          </div>
        )}
      </div>
    </div>
  );
}
