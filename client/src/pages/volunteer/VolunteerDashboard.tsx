import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, Truck } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Reveal } from '../../components/Reveal';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../hooks/useAuth';
import { useStore } from '../../hooks/useStore';

export default function VolunteerDashboard() {
  const { user } = useAuth();
  const { deliveries, requests } = useStore();

  const completed = deliveries.filter(
    (d) => d.status === 'Delivered' || d.status === 'Receipt Confirmed'
  ).length;
  const pending = deliveries.filter(
    (d) => d.status !== 'Delivered' && d.status !== 'Receipt Confirmed'
  ).length;
  const urgent = requests.filter(
    (r) => r.urgency === 'Critical' || r.urgency === 'High'
  );

  return (
    <DashboardLayout
      role="volunteer"
      title="Volunteer Field Overview"
      subtitle={`${user?.name || 'Rohan Mehta'} · ${user?.location || 'Manali Valley'} · Demonstration mode`}
      actions={
        <Link
          to="/volunteer/report-needs"
          className="px-4 py-2 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md whitespace-nowrap transition-colors shadow-sm"
        >
          Report Community Need
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Reveal delayMs={0}>
            <StatCard
              label="Assigned Tasks"
              value={deliveries.length}
              helper="Active & recent runs"
              icon={Truck}
              tone="navy"
            />
          </Reveal>
          <Reveal delayMs={50}>
            <StatCard
              label="Pending Deliveries"
              value={pending}
              helper="Assigned, picked up, or in transit"
              icon={Clock}
            />
          </Reveal>
          <Reveal delayMs={100}>
            <StatCard
              label="Completed Deliveries"
              value={completed}
              helper="Delivered or receipt confirmed"
              icon={CheckCircle2}
            />
          </Reveal>
          <Reveal delayMs={150}>
            <StatCard
              label="Urgent Needs Nearby"
              value={urgent.length}
              helper="Critical & high priority reports"
              icon={ClipboardList}
            />
          </Reveal>
        </div>

        <Reveal variant="soft-scale" delayMs={60}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#dce6f2] rounded-lg p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#0b1628] tracking-tight">
                Active Delivery Runs
              </h2>
              <Link
                to="/volunteer/deliveries"
                className="text-xs font-semibold text-[#11223a] hover:text-[#d97706] transition-colors"
              >
                Track & Update →
              </Link>
            </div>
            <div className="divide-y divide-[#e7eef6]">
              {deliveries.map((task) => (
                <div
                  key={task.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0b1628]">
                      {task.communityName}
                    </p>
                    <p className="text-xs text-[#52657a] mt-0.5 tabular-nums">
                      {task.location} · {task.quantity} {task.category} · {task.ngoName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={task.urgency} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#dce6f2] rounded-lg p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#0b1628] mb-4 tracking-tight">
              Urgent Community Needs
            </h2>
            <div className="space-y-3">
              {urgent.slice(0, 4).map((req) => (
                <div
                  key={req.id}
                  className="p-4 border border-[#dce6f2] bg-[#f4f7fb] rounded-lg space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0b1628] truncate">
                      {req.communityName}
                    </p>
                    <StatusBadge status={req.urgency} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[#64748b]">Families</p>
                      <p className="font-bold text-[#0b1628] tabular-nums">
                        {req.familiesAffected}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#64748b]">Items Required</p>
                      <p className="font-bold text-[#0b1628] tabular-nums">
                        {req.quantityRequired} {req.category}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
          </div>
        </Reveal>
      </div>
    </DashboardLayout>
  );
}
