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
      subtitle="Update delivery milestones and keep the community informed"
    >
      <div className="space-y-5">
        {deliveries.map((task) => {
          const currentIndex = STAGES.indexOf(task.status);
          return (
            <article
              key={task.id}
              className="bg-white border border-[#dce4ec] rounded-sm p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[#1b2638]">
                      {task.communityName}
                    </h2>
                    <StatusBadge status={task.urgency} />
                    <StatusBadge status={task.status} />
                  </div>
                  <p className="mt-1 text-xs text-[#5e7184] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {task.location} · {task.quantity} {task.category} · {task.ngoName}
                  </p>
                  {task.notes && (
                    <p className="mt-2 text-xs text-[#4f6070] font-serif italic">
                      “{task.notes}”
                    </p>
                  )}
                </div>

                {user?.role === 'volunteer' && (
                  <button
                    type="button"
                    onClick={() => openUpdate(task)}
                    className="px-4 py-2 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm whitespace-nowrap cursor-pointer shrink-0"
                  >
                    Update Milestone
                  </button>
                )}
              </div>

              {/* 5-Stage Progress Stepper */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {STAGES.map((stage, idx) => {
                  const completed = idx <= currentIndex;
                  return (
                    <div
                      key={stage}
                      className={`px-3 py-2.5 border text-xs flex items-center gap-2 rounded-sm ${
                        completed
                          ? 'bg-[#1b2638] text-white border-[#1b2638]'
                          : 'bg-[#f8fafc] text-[#5e7184] border-[#dce4ec]'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] ${
                          completed
                            ? 'bg-[#7be4e2] text-[#1b2638]'
                            : 'border border-[#a3b5c4]'
                        }`}
                      >
                        {completed ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : idx + 1}
                      </span>
                      <span className="truncate font-medium">{stage}</span>
                    </div>
                  );
                })}
              </div>

              {task.proofImageUrl && (
                <div className="flex items-center gap-3 pt-2 border-t border-[#ebf0f5]">
                  <img
                    src={task.proofImageUrl}
                    alt={`Delivery proof for ${task.communityName}`}
                    referrerPolicy="no-referrer"
                    className="w-20 h-14 object-cover rounded-sm border border-[#dce4ec]"
                  />
                  <span className="text-xs text-[#5e7184] font-serif italic">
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
            <label className="block text-xs font-semibold text-[#1b2638] mb-1">
              Delivery Stage
            </label>
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as DeliveryStatus)}
              className="w-full px-3 py-2.5 text-sm border border-[#dce4ec] rounded-sm bg-white"
            >
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1b2638] mb-1">
              Field Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Handoff details, recipient representative, weather notes..."
              className="w-full px-3 py-2 text-sm border border-[#dce4ec] rounded-sm focus:border-[#1b2638] focus:outline-none"
            />
          </div>

          <ImageUpload
            label="Delivery Proof Photograph"
            value={proofUrl}
            onChange={setProofUrl}
          />

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#ebf0f5]">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium text-[#5e7184] hover:text-[#1b2638]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#1b2638] text-white text-xs font-semibold rounded-sm hover:bg-[#2c3f5a] cursor-pointer"
            >
              Save Update
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
