import React, { useMemo } from 'react';
import { ArrowLeftRight, Check, X } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DataTable, TableColumn } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { ResourceTransfer } from '../../types';
import { findSurplusShortagePairs } from '../../utils/matching';

export default function ResourceSharing() {
  const { inventory, transfers, createTransferRequest, updateTransferStatus } =
    useStore();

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
          <p className="font-semibold text-[#0b1628]">
            {t.fromNgoName} → {t.toNgoName}
          </p>
          <p className="text-xs text-[#52657a]">{t.reason}</p>
        </div>
      ),
    },
    {
      key: 'item',
      header: 'Item',
      render: (t) => (
        <div>
          <p className="font-medium text-[#0b1628]">{t.itemName}</p>
          <p className="text-xs text-[#52657a]">{t.category}</p>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Qty',
      align: 'right',
      render: (t) => <span className="font-semibold tabular-nums">{t.quantity}</span>,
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
        t.status === 'Requested' ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateTransferStatus(t.id, 'Reserved')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer transition-colors"
            >
              <Check className="w-3 h-3" />
              Accept & Reserve
            </button>
            <button
              type="button"
              onClick={() => updateTransferStatus(t.id, 'Rejected')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-md cursor-pointer transition-colors"
            >
              <X className="w-3 h-3" />
              Reject
            </button>
          </div>
        ) : (
          <span className="text-xs text-[#64748b]">{t.requestedAt}</span>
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
          <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
            Suggested Surplus-to-Shortage Transfers
          </h2>
          {pairs.length === 0 ? (
            <div className="bg-white border border-[#dce6f2] rounded-lg p-6 text-sm text-[#52657a]">
              No automatic transfer pairs detected right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {pairs.map((p) => (
                <article
                  key={`${p.surplus.id}-${p.shortage.id}`}
                  className="wl-card-lift bg-white border border-[#dce6f2] hover:border-[#f59e0b]/45 rounded-lg p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#d97706]">
                        {p.category} · {p.proximityLabel}
                      </p>
                      <h3 className="text-sm font-bold text-[#0b1628] mt-1">
                        {p.surplus.ngoName} → {p.shortage.ngoName}
                      </h3>
                      <p className="text-xs text-[#52657a] mt-1 tabular-nums">
                        Surplus: {p.surplus.available} avail · Shortage:{' '}
                        {p.shortage.available}/{p.shortage.minThreshold} min
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-[#f4f7fb] border border-[#dce6f2] flex items-center justify-center shrink-0">
                      <ArrowLeftRight className="w-4 h-4 text-[#11223a]" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#e7eef6]">
                    <span className="text-xs font-semibold tabular-nums text-[#0b1628]">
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
                        })
                      }
                      className="px-4 py-2 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer transition-colors whitespace-nowrap"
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
          <section className="bg-white border border-[#dce6f2] rounded-lg p-5">
            <h3 className="text-sm font-bold text-[#0b1628] mb-3 tracking-tight">
              NGOs Holding Surplus Stock
            </h3>
            <div className="divide-y divide-[#e7eef6]">
              {surplusList.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#0b1628]">{item.ngoName}</p>
                    <p className="text-[#52657a]">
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

          <section className="bg-white border border-[#dce6f2] rounded-lg p-5">
            <h3 className="text-sm font-bold text-[#0b1628] mb-3 tracking-tight">
              NGOs Facing Shortages
            </h3>
            <div className="divide-y divide-[#e7eef6]">
              {shortageList.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#0b1628]">{item.ngoName}</p>
                    <p className="text-[#52657a]">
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
          <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
            Transfer History & Queue
          </h2>
          <DataTable columns={transferColumns} data={transfers} />
        </section>
      </div>
    </DashboardLayout>
  );
}
