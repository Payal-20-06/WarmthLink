import { VerificationStatusCard } from '../../components/VerificationStatusCard';
import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, Truck } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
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
      subtitle={`${user?.name || 'Volunteer'} · ${user?.location || 'Location not set'}`}
      actions={
        <Link
          to="/volunteer/report-needs"
          className="px-4 py-2 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm whitespace-nowrap"
        >
          Report Community Need
        </Link>
      }
    >
      <div className="space-y-6">\n        <VerificationStatusCard />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Assigned Tasks"
            value={deliveries.length}
            helper="Active & recent runs"
            icon={Truck}
            tone="navy"
          />
          <StatCard
            label="Pending Deliveries"
            value={pending}
            helper="Assigned, picked up, or in transit"
            icon={Clock}
          />
          <StatCard
            label="Completed Deliveries"
            value={completed}
            helper="Delivered or receipt confirmed"
            icon={CheckCircle2}
          />
          <StatCard
            label="Urgent Needs Nearby"
            value={urgent.length}
            helper="Critical & high priority reports"
            icon={ClipboardList}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#dce4ec] rounded-sm p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#1b2638]">Active Delivery Runs</h2>
              <Link
                to="/volunteer/deliveries"
                className="text-xs font-semibold text-[#50697d] hover:text-[#1b2638]"
              >
                Track & Update →
              </Link>
            </div>
            <div className="divide-y divide-[#ebf0f5]">
              {deliveries.map((task) => (
                <div
                  key={task.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1b2638]">
                      {task.communityName}
                    </p>
                    <p className="text-xs text-[#5e7184]">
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

          <section className="lg:col-span-5 bg-white border border-[#dce4ec] rounded-sm p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#1b2638] mb-4">
              Urgent Community Needs
            </h2>
            <div className="space-y-3">
              {urgent.slice(0, 4).map((req) => (
                <div
                  key={req.id}
                  className="p-3.5 border border-[#dce4ec] bg-[#f8fafc] rounded-sm space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#1b2638] truncate">
                      {req.communityName}
                    </p>
                    <StatusBadge status={req.urgency} />
                  </div>
                  <p className="text-xs text-[#5e7184]">
                    {req.familiesAffected} families · {req.quantityRequired} {req.category}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
