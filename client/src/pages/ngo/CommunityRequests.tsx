import React, { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Modal } from '../../components/Modal';
import { Reveal } from '../../components/Reveal';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { CommunityRequest } from '../../types';

export default function CommunityRequests() {
  const { requests, updateRequestStatus } = useStore();
  const [query, setQuery] = useState('');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [selected, setSelected] = useState<CommunityRequest | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.filter((req) => {
      if (urgencyFilter !== 'All' && req.urgency !== urgencyFilter) return false;
      if (!q) return true;
      return (
        req.communityName.toLowerCase().includes(q) ||
        req.location.toLowerCase().includes(q) ||
        req.category.toLowerCase().includes(q)
      );
    });
  }, [requests, query, urgencyFilter]);

  return (
    <DashboardLayout
      role="ngo"
      title="Community Requests"
      subtitle="Review supporting photographs, family counts, and approve or reject winter relief needs"
    >
      <div className="space-y-5">
        <div className="bg-white border border-[#dce6f2] rounded-lg p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748b] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search community, location, or category..."
              className="w-full pl-9 pr-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/35"
            />
          </div>
          <select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            aria-label="Filter by urgency"
            className="px-3 py-2 text-xs font-medium text-[#0b1628] border border-[#dce6f2] rounded-md bg-white"
          >
            <option value="All">All Urgencies</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((req, idx) => (
            <Reveal
              key={req.id}
              variant={req.imageUrl ? 'image-mask-up' : 'up'}
              delayMs={Math.min(idx * 45, 180)}
              className="flex flex-col"
            >
              <article
                className="wl-card-lift flex-1 bg-white border border-[#dce6f2] hover:border-[#f59e0b]/45 rounded-lg overflow-hidden flex flex-col"
              >
                {req.imageUrl && (
                  <button
                    type="button"
                    onClick={() => setSelected(req)}
                    className="block w-full h-44 overflow-hidden bg-[#192d4a] cursor-pointer group"
                  >
                    <img
                      src={req.imageUrl}
                      alt={req.communityName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    />
                  </button>
                )}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-[#64748b]">
                        {req.location} · {req.reportedAt}
                      </p>
                      <h3 className="text-base font-bold text-[#0b1628] mt-0.5 tracking-tight">
                        {req.communityName}
                      </h3>
                    </div>
                    <StatusBadge status={req.urgency} />
                  </div>

                  <p className="mt-2 text-xs text-[#475569] leading-relaxed">
                    {req.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#0b1628] font-semibold tabular-nums">
                    <span>{req.familiesAffected} families</span>
                    <span className="text-[#94a3b8]">·</span>
                    <span>
                      {req.quantityRequired} {req.category} needed
                    </span>
                    <span className="text-[#94a3b8]">·</span>
                    <span className="text-[#52657a]">Allocated: {req.quantityAllocated}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#e7eef6] flex items-center justify-between gap-2 flex-wrap">
                  <StatusBadge status={req.status} />
                  <div className="flex items-center gap-2">
                    {req.status !== 'Approved' && req.status !== 'Rejected' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            updateRequestStatus(req.id, 'Approved', {
                              id: 'ngo-1',
                              name: 'Himalaya Care Foundation',
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(req.id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-md cursor-pointer transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelected(req)}
                      className="text-xs font-semibold text-[#11223a] hover:text-[#d97706] cursor-pointer transition-colors"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.communityName || ''}
        subtitle={selected ? `${selected.location} · Reported by ${selected.reportedBy}` : ''}
      >
        {selected && (
          <div className="space-y-4">
            {selected.imageUrl && (
              <img
                src={selected.imageUrl}
                alt={selected.communityName}
                referrerPolicy="no-referrer"
                className="w-full h-52 object-cover rounded-lg"
              />
            )}
            <div className="flex items-center gap-2">
              <StatusBadge status={selected.urgency} />
              <StatusBadge status={selected.status} />
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">
              {selected.description}
            </p>
            <div className="grid grid-cols-3 gap-3 p-4 rounded-lg bg-[#f4f7fb] border border-[#dce6f2] text-center">
              <div>
                <p className="text-[11px] text-[#52657a]">Families</p>
                <p className="text-lg font-bold text-[#0b1628] tabular-nums">
                  {selected.familiesAffected}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#52657a]">Required</p>
                <p className="text-lg font-bold text-[#0b1628] tabular-nums">
                  {selected.quantityRequired}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#52657a]">Allocated</p>
                <p className="text-lg font-bold text-[#d97706] tabular-nums">
                  {selected.quantityAllocated}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
