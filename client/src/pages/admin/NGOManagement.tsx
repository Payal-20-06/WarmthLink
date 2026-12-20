import React, { useEffect, useState } from 'react';
import { Check, X, RefreshCw, ShieldAlert } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { apiRequest, unwrapData } from '../../services/api';

type Application = {
  id: string; name: string; email: string; region?: string; phone?: string;
  status: string; organization_name?: string; verification_status?: string;
  completed_deliveries?: number; active_tasks?: number;
};

export default function NGOManagement() {
  const [tab, setTab] = useState<'ngos'|'volunteers'>('ngos');
  const [ngos, setNgos] = useState<Application[]>([]);
  const [volunteers, setVolunteers] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [n, v] = await Promise.all([
        apiRequest<any>('/ngos', {}, true),
        apiRequest<any>('/volunteers', {}, true),
      ]);
      setNgos(unwrapData<Application[]>(n).map(x => ({...x, status: x.verification_status || 'Pending Review'})));
      setVolunteers(unwrapData<Application[]>(v).map(x => ({...x, status: x.status || 'Pending Review'})));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load verification applications.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, []);

  const update = async (item: Application, kind: 'ngo'|'volunteer', status: 'Verified'|'Rejected'|'Suspended') => {
    setBusy(item.id); setError('');
    try {
      const endpoint = kind === 'ngo' ? `/ngos/${item.id}/verification` : `/volunteers/${item.id}/verification`;
      await apiRequest(endpoint, { method: 'PATCH', body: JSON.stringify({status}) }, true);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Update failed.'); }
    finally { setBusy(null); }
  };

  const records = tab === 'ngos' ? ngos : volunteers;
  return <DashboardLayout role="admin" title="Verification Applications" subtitle="Review and manage NGO and volunteer access">
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['ngos','volunteers'] as const).map(t => <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm border rounded-sm ${tab===t?'bg-[#1b2638] text-white border-[#1b2638]':'bg-white border-[#dce4ec] text-[#5e7184]'}`}>
            {t==='ngos'?'NGO applications':'Volunteer applications'} ({t==='ngos'?ngos.length:volunteers.length})
          </button>)}
        </div>
        <button onClick={() => void load()} className="inline-flex items-center gap-2 px-3 py-2 border bg-white text-sm rounded-sm"><RefreshCw className="w-4 h-4"/> Refresh</button>
      </div>
      {error && <div role="alert" className="p-3 bg-rose-50 text-rose-700 border border-rose-200 text-sm">{error}</div>}
      {loading ? <p className="text-sm text-[#5e7184]">Loading applications…</p> : records.length===0 ?
        <div className="bg-white border border-[#dce4ec] p-8 text-center text-sm text-[#5e7184]">No {tab==='ngos'?'NGO':'volunteer'} applications found.</div> :
        <div className="grid gap-3">{records.map(item => <article key={item.id} className="bg-white border border-[#dce4ec] p-5 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-semibold text-[#1b2638]">{item.organization_name || item.name}</h2>
            <p className="text-sm text-[#5e7184]">{item.name && item.organization_name ? `${item.name} · ` : ''}{item.email}</p>
            <p className="text-xs text-[#718096] mt-1">{item.region || 'Location not provided'} {item.phone ? `· ${item.phone}` : ''}</p>
            <div className="mt-2"><StatusBadge status={item.status}/></div>
          </div>
          <div className="flex flex-wrap gap-2">
            {item.status !== 'Verified' && <button disabled={busy===item.id} onClick={() => void update(item, tab==='ngos'?'ngo':'volunteer','Verified')}
              className="inline-flex items-center gap-1 px-3 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-sm disabled:opacity-50"><Check className="w-3.5 h-3.5"/> Approve</button>}
            {item.status !== 'Rejected' && item.status !== 'Verified' && <button disabled={busy===item.id} onClick={() => { if(window.confirm('Reject this application?')) void update(item,tab==='ngos'?'ngo':'volunteer','Rejected'); }}
              className="inline-flex items-center gap-1 px-3 py-2 border border-rose-200 text-rose-700 text-xs font-semibold rounded-sm disabled:opacity-50"><X className="w-3.5 h-3.5"/> Reject</button>}
            {item.status === 'Verified' && <button disabled={busy===item.id} onClick={() => { if(window.confirm('Suspend this account?')) void update(item,tab==='ngos'?'ngo':'volunteer','Suspended'); }}
              className="inline-flex items-center gap-1 px-3 py-2 border border-rose-200 text-rose-700 text-xs font-semibold rounded-sm"><ShieldAlert className="w-3.5 h-3.5"/> Suspend</button>}
          </div>
        </article>)}</div>}
    </div>
  </DashboardLayout>;
}
