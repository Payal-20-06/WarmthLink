import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, HandHeart, Package } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ImageUpload } from '../../components/ImageUpload';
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
  const [targetNgoName, setTargetNgoName] = useState('');
  useEffect(() => { if (!targetNgoName && ngos.length) setTargetNgoName(ngos.find(n => n.verificationStatus === 'Verified')?.name || ngos[0].name); }, [ngos, targetNgoName]);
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
      donorId: user?.id || '',
      donorName: user?.name || 'Donor',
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
      subtitle={`${user?.name || 'Donor'} · Offer winter essentials directly to verified NGOs`}
      actions={
        <Link
          to="/donor/history"
          className="px-4 py-2 border border-[#dce4ec] bg-white hover:border-[#1b2638] text-[#1b2638] text-xs font-semibold rounded-sm whitespace-nowrap"
        >
          View History
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label="Total Pledges"
            value={summary.count}
            helper="Recorded contributions"
            icon={HandHeart}
            tone="navy"
          />
          <StatCard
            label="Items Pledged"
            value={summary.totalUnits}
            helper="Blankets, jackets & woollens"
            icon={Package}
          />
          <StatCard
            label="Distributed Pledges"
            value={summary.distributed}
            helper="Confirmed delivered to families"
            icon={CheckCircle2}
          />
        </div>

        <section className="max-w-3xl bg-white border border-[#dce4ec] rounded-sm p-6 sm:p-8">
          <h2 className="text-base font-bold text-[#1b2638]">
            Offer Winter Essentials
          </h2>
          <p className="text-xs text-[#5e7184] font-serif italic mt-0.5 mb-5">
            Your pledge will be saved to your WarmthLink account
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                  Item Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="w-full px-3 py-2.5 text-sm border border-[#dce4ec] rounded-sm bg-white"
                >
                  {ITEM_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#dce4ec] rounded-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                  Pickup Location
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#dce4ec] rounded-sm bg-white"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                  Preferred Partner NGO
                </label>
                <select
                  value={targetNgoName}
                  onChange={(e) => setTargetNgoName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#dce4ec] rounded-sm bg-white"
                >
                  {ngos.filter((n) => n.verificationStatus === 'Verified').map((n) => (
                    <option key={n.id} value={n.name}>
                      {n.name} ({n.region})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                Item Description & Condition *
              </label>
              <textarea
                rows={3}
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                placeholder="e.g. Clean adult & children fleece jackets packed in 3 waterproof cartons..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] rounded-sm focus:border-[#1b2638] focus:outline-none"
              />
            </div>

            <ImageUpload
              label="Item Photograph (Optional)"
              value={imageUrl}
              onChange={setImageUrl}
            />

            {error && (
              <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2">
                {error}
              </p>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm cursor-pointer"
              >
                Submit Donation Pledge
              </button>
            </div>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
}
