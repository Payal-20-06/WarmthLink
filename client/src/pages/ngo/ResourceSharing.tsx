import React, { useMemo } from 'react';
import { ArrowLeftRight, Check, X } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DataTable, TableColumn } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { useAuth } from '../../hooks/useAuth';
import { ResourceTransfer } from '../../types';
import { findSurplusShortagePairs } from '../../utils/matching';

export default function ResourceSharing() {
  const { inventory, transfers, ngos, createTransferRequest, updateTransferStatus } = useStore();
  const { user } = useAuth();
  const myNgo = ngos.find(ngo => ngo.userId === user?.id);

  const pairs = useMemo(() => findSurplusShortagePairs(inventory), [inventory]);

  const surplusList = useMemo(
    () => inventory.filter((i) => i.available > i.minThreshold * 1.6),
    [inventory]
  );

  const shortageList = useMemo(
    () => inventory.filter((i) => i.available < i.minThreshold),
    [inventory]
  );

  const transferColumns: TableColumn<ResourceTransfer>[] = [
    {
      key: 'route',
      header: 'Transfer Route',
      render: (t) => (
        <div>
          <p className="font-semibold text-[#1b2638]">
            {t.fromNgoName} → {t.toNgoName}
          </p>
          <p className="text-xs text-[#5e7184]">{t.reason}</p>
        </div>
      ),
    },
    {
      key: 'item',
      header: 'Item',
      render: (t) => (
        <div>
          <p className="font-medium">{t.itemName}</p>
          <p className="text-xs text-[#5e7184]">{t.category}</p>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Qty',
      align: 'right',
      render: (t) => <span className="font-semibold">{t.quantity}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (t) =>
        t.status === 'Requested' && t.toNgoId === myNgo?.id ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateTransferStatus(t.id, 'Approved')}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#1b2638] text-white text-xs font-semibold rounded-sm cursor-pointer"
            >
              <Check className="w-3 h-3" />
              Accept & Reserve
            </button>
            <button
              type="button"
              onClick={() => updateTransferStatus(t.id, 'Rejected')}
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-rose-200 text-rose-700 text-xs font-semibold rounded-sm cursor-pointer"
            >
              <X className="w-3 h-3" />
              Reject
            </button>
          </div>
        ) : (
          <span className="text-xs text-[#5e7184] font-serif italic">
            {t.requestedAt}
          </span>
        ),
    },
  ];

  return (
    <DashboardLayout
      role="ngo"
      title="Inter-NGO Resource Sharing"
      subtitle="Connect surplus winter inventory with neighboring organizations facing shortages"
    >
      <div className="space-y-6">
        {/* Suggested pairs */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#1b2638]">
            Suggested Surplus-to-Shortage Transfers
          </h2>
          {pairs.length === 0 ? (
            <div className="bg-white border border-[#dce4ec] rounded-sm p-6 text-sm text-[#5e7184]">
              No automatic transfer pairs detected right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pairs.map((p) => (
                <article
                  key={`${p.surplus.id}-${p.shortage.id}`}
                  className="bg-white border border-[#dce4ec] rounded-sm p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-serif italic text-[#637d91]">
                        {p.category} · {p.proximityLabel}
                      </p>
                      <h3 className="text-sm font-bold text-[#1b2638] mt-1">
                        {p.surplus.ngoName} → {p.shortage.ngoName}
                      </h3>
                      <p className="text-xs text-[#5e7184] mt-1 tabular-nums">
                        Surplus: {p.surplus.available} avail · Shortage:{' '}
                        {p.shortage.available}/{p.shortage.minThreshold} min
                      </p>
                    </div>
                    <ArrowLeftRight className="w-4 h-4 text-[#637d91] shrink-0" />
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#ebf0f5]">
                    <span className="text-xs font-semibold tabular-nums text-[#1b2638]">
                      Suggested transfer: {p.suggestedQty} units
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        createTransferRequest({
                          fromNgoId: p.surplus.ngoId,
                          fromNgoName: p.surplus.ngoName,
                          toNgoId: p.shortage.ngoId,
                          toNgoName: p.shortage.ngoName,
                          category: p.surplus.category,
                          itemName: p.surplus.name,
                          quantity: p.suggestedQty,
                          reason: `Auto-suggested rebalance to resolve ${p.shortage.location} low-stock alert.`,
                          inventoryItemId: p.surplus.id,
                        })
                      }
                      className="px-4 py-1.5 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm cursor-pointer"
                    >
                      Send Transfer Request
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Surplus vs Shortage summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-[#dce4ec] rounded-sm p-5">
            <h3 className="text-sm font-bold text-[#1b2638] mb-3">
              NGOs Holding Surplus Stock
            </h3>
            <div className="divide-y divide-[#ebf0f5]">
              {surplusList.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold text-[#1b2638]">{item.ngoName}</p>
                    <p className="text-[#5e7184]">
                      {item.name} · {item.location}
                    </p>
                  </div>
                  <span className="font-bold text-emerald-700 tabular-nums">
                    +{item.available}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-[#dce4ec] rounded-sm p-5">
            <h3 className="text-sm font-bold text-[#1b2638] mb-3">
              NGOs Facing Shortages
            </h3>
            <div className="divide-y divide-[#ebf0f5]">
              {shortageList.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold text-[#1b2638]">{item.ngoName}</p>
                    <p className="text-[#5e7184]">
                      {item.name} · {item.location}
                    </p>
                  </div>
                  <span className="font-bold text-rose-700 tabular-nums">
                    {item.available} / {item.minThreshold}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Transfer History */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#1b2638]">Transfer History & Queue</h2>
          <DataTable columns={transferColumns} data={transfers} />
        </section>
      </div>
    </DashboardLayout>
  );
}
