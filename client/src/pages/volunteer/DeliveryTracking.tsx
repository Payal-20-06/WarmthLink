import React, { useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ImageUpload } from '../../components/ImageUpload';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../hooks/useAuth';
import { useStore } from '../../hooks/useStore';
import { DeliveryStatus, DeliveryTask } from '../../types';

const STAGES: DeliveryStatus[] = [
  'Assigned',
  'Picked Up',
  'In Transit',
  'Delivered',
  'Receipt Confirmed',
];

export default function DeliveryTracking() {
  const { user } = useAuth();
  const { deliveries, updateDeliveryStatus } = useStore();
  const [editing, setEditing] = useState<DeliveryTask | null>(null);
  const [nextStatus, setNextStatus] = useState<DeliveryStatus>('In Transit');
  const [proofUrl, setProofUrl] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState('');

  const openUpdate = (task: DeliveryTask) => {
    setEditing(task);
    setNextStatus(task.status);
    setProofUrl(task.proofImageUrl);
    setNotes(task.notes || '');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateDeliveryStatus(editing.id, nextStatus, proofUrl, notes);
    setEditing(null);
  };

  return (
    <DashboardLayout
      role={user?.role === 'community' ? 'community' : 'volunteer'}
      title="Delivery Tracking"
      subtitle="Manual milestone tracking across 5 stages — no live GPS telemetry claimed in demo mode"
    >
      <div className="space-y-5">
        {deliveries.map((task) => {
          const currentIndex = STAGES.indexOf(task.status);
          const progressPct =
            currentIndex <= 0 ? 10 : Math.min(100, ((currentIndex + 0.5) / STAGES.length) * 100);
          return (
            <article
              key={task.id}
              className="wl-card-lift bg-white border border-[#dce6f2] hover:border-[#f59e0b]/40 rounded-lg p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
                      {task.communityName}
                    </h2>
                    <StatusBadge status={task.urgency} />
                    <StatusBadge status={task.status} />
                  </div>
                  <p className="text-xs text-[#52657a] flex flex-wrap items-center gap-1.5 tabular-nums">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-[#d97706]" />
                    <span>{task.location}</span>
                    <span className="text-[#94a3b8]">·</span>
                    <span>
                      {task.quantity} {task.category}
                    </span>
                    <span className="text-[#94a3b8]">·</span>
                    <span>{task.ngoName}</span>
                  </p>
                  {task.notes && (
                    <p className="text-xs text-[#475569] italic">“{task.notes}”</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openUpdate(task)}
                  className="px-4 py-2 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer shrink-0 transition-colors"
                >
                  Update Milestone
                </button>
              </div>

              {/* 5-Stage Horizontal Progress Stepper matching approved mockup */}
              <div className="pt-2">
                <div className="hidden sm:block relative">
                  <div className="h-2.5 rounded-full bg-[#e7eef6] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#11223a] transition-all duration-500 ease-out"
                      style={{ width: `${currentIndex === STAGES.length - 1 ? 100 : progressPct}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-5 -mt-[19px]">
                    {STAGES.map((stage, idx) => {
                      const completed = idx <= currentIndex;
                      return (
                        <div key={stage} className="flex flex-col items-center gap-2 text-center">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 shadow-sm ${
                              completed
                                ? 'bg-[#f59e0b] text-[#0b1628] border-white'
                                : 'bg-[#f4f7fb] text-[#52657a] border-[#dce6f2]'
                            }`}
                          >
                            {completed ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              completed ? 'text-[#0b1628]' : 'text-[#64748b]'
                            }`}
                          >
                            {stage}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Compact mobile stepper */}
                <div className="grid grid-cols-1 gap-2 sm:hidden">
                  {STAGES.map((stage, idx) => {
                    const completed = idx <= currentIndex;
                    return (
                      <div
                        key={stage}
                        className={`px-3 py-2 border text-xs flex items-center gap-2.5 rounded-md ${
                          completed
                            ? 'bg-[#11223a] text-white border-[#11223a]'
                            : 'bg-[#f4f7fb] text-[#52657a] border-[#dce6f2]'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${
                            completed
                              ? 'bg-[#f59e0b] text-[#0b1628]'
                              : 'border border-[#94a3b8] text-[#52657a]'
                          }`}
                        >
                          {completed ? <Check className="w-3 h-3 stroke-[3]" /> : idx + 1}
                        </span>
                        <span className="font-medium">{stage}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {task.proofImageUrl && (
                <div className="flex items-center gap-3 pt-3 border-t border-[#e7eef6]">
                  <img
                    src={task.proofImageUrl}
                    alt={`Delivery proof for ${task.communityName}`}
                    referrerPolicy="no-referrer"
                    className="w-20 h-14 object-cover rounded-md border border-[#dce6f2]"
                  />
                  <span className="text-xs text-[#52657a]">
                    Delivery proof attached (local preview) · Last updated {task.updatedAt}
                  </span>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Update Delivery · ${editing?.communityName || ''}`}
        subtitle="Advance delivery milestone and optionally attach photo proof"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0b1628] mb-1">
              Delivery Stage
            </label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as DeliveryStatus)}
              className="w-full px-3 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white"
            >
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0b1628] mb-1">
              Field Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Handoff details, recipient representative, weather notes..."
              className="w-full px-3 py-2 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/35"
            />
          </div>

          <ImageUpload
            label="Delivery Proof Photograph"
            value={proofUrl}
            onChange={setProofUrl}
          />

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#e7eef6]">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium text-[#52657a] hover:text-[#0b1628] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#11223a] text-white text-xs font-semibold rounded-md hover:bg-[#192d4a] cursor-pointer"
            >
              Save Update
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
