import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ImageUpload } from '../../components/ImageUpload';
import { ITEM_CATEGORIES, REGIONS } from '../../data/mockData';
import { useAuth } from '../../hooks/useAuth';
import { useStore } from '../../hooks/useStore';
import { ItemCategory, UrgencyLevel } from '../../types';

export default function ReportNeeds() {
  const { user } = useAuth();
  const { submitCommunityRequest, notify } = useStore();
  const navigate = useNavigate();

  const [communityName, setCommunityName] = useState('');
  const [location, setLocation] = useState('');
  const [region, setRegion] = useState(REGIONS[0]);
  const [familiesAffected, setFamiliesAffected] = useState('25');
  const [category, setCategory] = useState<ItemCategory>('Blankets');
  const [quantityRequired, setQuantityRequired] = useState('60');
  const [urgency, setUrgency] = useState<UrgencyLevel>('High');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!communityName.trim() || !location.trim()) {
      setError('Please enter both community name and exact location.');
      return;
    }
    if (!description.trim()) {
      setError('Please include a brief description of current winter conditions.');
      return;
    }

    submitCommunityRequest({
      communityName: communityName.trim(),
      location: location.trim(),
      region,
      familiesAffected: Math.max(1, Number(familiesAffected) || 1),
      category,
      quantityRequired: Math.max(1, Number(quantityRequired) || 1),
      urgency,
      description: description.trim(),
      reportedBy: user?.name || 'Rohan Mehta (Volunteer)',
      imageUrl,
    });

    setCommunityName('');
    setLocation('');
    setDescription('');
    setImageUrl(undefined);
    notify('Need report added to queue', 'success', 'Visible in NGO & Admin dashboards.');
    navigate('/volunteer');
  };

  return (
    <DashboardLayout
      role={user?.role === 'community' ? 'community' : 'volunteer'}
      title="Report Community Need"
      subtitle="Submit verified winter essential requests with supporting local photograph preview"
    >
      <div className="max-w-3xl bg-white border border-[#dce6f2] rounded-lg p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                Community Name *
              </label>
              <input
                type="text"
                value={communityName}
                onChange={(e) => setCommunityName(e.target.value)}
                placeholder="e.g. Lower Keylong Ward"
                className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/35"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                Specific Location / Landmark *
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Ward 3 near community school"
                className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/35"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                Region
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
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
                Families Affected
              </label>
              <input
                type="number"
                min={1}
                value={familiesAffected}
                onChange={(e) => setFamiliesAffected(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md tabular-nums"
              />
            </div>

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
                Required Qty
              </label>
              <input
                type="number"
                min={1}
                value={quantityRequired}
                onChange={(e) => setQuantityRequired(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
              Urgency Level
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['Critical', 'High', 'Medium', 'Low'] as UrgencyLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setUrgency(level)}
                  className={`py-2.5 text-xs font-semibold border rounded-md cursor-pointer transition-colors ${
                    urgency === level
                      ? level === 'Critical'
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-[#11223a] text-white border-[#11223a]'
                      : 'bg-[#f4f7fb] text-[#52657a] border-[#dce6f2] hover:border-[#94a3b8]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                Condition Description *
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe temperatures, vulnerable households, access notes, and specific sizes required..."
                className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/35"
              />
            </div>

            <ImageUpload
              label="Supporting Photograph"
              value={imageUrl}
              onChange={setImageUrl}
            />
          </div>

          {error && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#e7eef6]">
            <button
              type="button"
              onClick={() => navigate('/volunteer')}
              className="px-4 py-2 text-xs font-medium text-[#52657a] hover:text-[#0b1628] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#11223a] hover:bg-[#192d4a] text-white text-xs font-semibold rounded-md cursor-pointer transition-colors shadow-sm"
            >
              Submit Need Assessment
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
