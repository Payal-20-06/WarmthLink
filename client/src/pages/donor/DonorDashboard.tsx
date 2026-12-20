import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, HandHeart, Package } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ImageUpload } from '../../components/ImageUpload';
import { Reveal } from '../../components/Reveal';
import { StatCard } from '../../components/StatCard';
import { ITEM_CATEGORIES, REGIONS } from '../../data/mockData';
import { useAuth } from '../../hooks/useAuth';
import { useStore } from '../../hooks/useStore';
import { ItemCategory } from '../../types';

export default function DonorDashboard() {
  const { user } = useAuth();
  const { donations, ngos, submitDonation } = useStore();

  const [category, setCategory] = useState<ItemCategory>('Blankets');
  const [quantity, setQuantity] = useState('25');
  const [itemDescription, setItemDescription] = useState('');
  const [location, setLocation] = useState(REGIONS[5]);
  const [targetNgoName, setTargetNgoName] = useState(
    ngos[0]?.name || 'Himalaya Care Foundation'
  );
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const summary = useMemo(() => {
    const totalUnits = donations.reduce((s, d) => s + d.quantity, 0);
    const distributed = donations.filter((d) => d.status === 'Distributed').length;
    return { count: donations.length, totalUnits, distributed };
  }, [donations]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!itemDescription.trim()) {
      setError('Please describe the condition and details of the winter essentials.');
      return;
    }

    submitDonation({
      donorId: user?.id || 'don-1',
      donorName: user?.name || 'Kavita Nair',
      category,
      itemDescription: itemDescription.trim(),
      quantity: Math.max(1, Number(quantity) || 1),
      location,
      targetNgoName,
      imageUrl,
    });

    setItemDescription('');
    setQuantity('25');
    setImageUrl(undefined);
  };

  return (
    <DashboardLayout
      role="donor"
      title="Donor Contribution Portal"
      subtitle={`${user?.name || 'Kavita Nair'} · Offer winter essentials directly to verified NGOs`}
      actions={
        <Link
          to="/donor/history"
          className="px-4 py-2 border border-[#dce6f2] bg-white hover:border-[#11223a] text-[#0b1628] text-xs font-semibold rounded-md whitespace-nowrap transition-colors"
        >
          View History
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Reveal delayMs={0}>
            <StatCard
              label="Total Pledges"
              value={summary.count}
              helper="Recorded contributions"
              icon={HandHeart}
              tone="navy"
            />
          </Reveal>
          <Reveal delayMs={55}>
            <StatCard
              label="Items Pledged"
              value={summary.totalUnits}
              helper="Blankets, jackets & woollens"
              icon={Package}
            />
          </Reveal>
          <Reveal delayMs={110}>
            <StatCard
              label="Distributed Pledges"
              value={summary.distributed}
              helper="Confirmed delivered to families"
              icon={CheckCircle2}
            />
          </Reveal>
        </div>

        <Reveal variant="soft-scale" delayMs={60}>
          <section className="max-w-4xl bg-white border border-[#dce6f2] rounded-lg p-6 sm:p-8 wl-card-lift">
          <h2 className="text-lg font-bold text-[#0b1628] tracking-tight">
            Offer Winter Essentials
          </h2>
          <p className="text-xs text-[#52657a] mt-0.5 mb-5">
            Demonstration pledge submission — stored locally in browser state
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                  Item Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="w-full px-3 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white"
                >
                  {ITEM_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                  Pickup Location
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                  Preferred Partner NGO
                </label>
                <select
                  value={targetNgoName}
                  onChange={(e) => setTargetNgoName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white"
                >
                  {ngos.map((n) => (
                    <option key={n.id} value={n.name}>
                      {n.name} ({n.region})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div>
                <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                  Item Description & Condition *
                </label>
                <textarea
                  rows={5}
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  placeholder="e.g. Clean adult & children fleece jackets packed in 3 waterproof cartons..."
                  className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/35"
                />
              </div>

              <ImageUpload
                label="Item Photograph (Optional)"
                value={imageUrl}
                onChange={setImageUrl}
              />
            </div>

            {error && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer transition-colors shadow-sm"
              >
                Submit Donation Pledge
              </button>
            </div>
          </form>
          </section>
        </Reveal>
      </div>
    </DashboardLayout>
  );
}
