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
      reportedBy: user?.name || 'Volunteer',
      imageUrl,
    });

    setCommunityName('');
    setLocation('');
    setDescription('');
    setImageUrl(undefined);
    notify('Need report added to queue', 'success', 'Visible in NGO & Admin dashboards.');
    navigate(user?.role === 'community' ? '/volunteer/deliveries' : '/volunteer');
  };

  return (
    <DashboardLayout
      role={user?.role === 'community' ? 'community' : 'volunteer'}
      title="Report Community Need"
      subtitle="Submit verified winter essential requests with supporting local photograph preview"
    >
      <div className="max-w-3xl bg-white border border-[#dce4ec] rounded-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                Community Name *
              </label>
              <input
                type="text"
                value={communityName}
                onChange={(e) => setCommunityName(e.target.value)}
                placeholder="e.g. Lower Keylong Ward"
                className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] rounded-sm focus:border-[#1b2638] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                Specific Location / Landmark *
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Ward 3 near community school"
                className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] rounded-sm focus:border-[#1b2638] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                Region
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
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
                Families Affected
              </label>
              <input
                type="number"
                min={1}
                value={familiesAffected}
                onChange={(e) => setFamiliesAffected(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#dce4ec] rounded-sm tabular-nums"
              />
            </div>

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
                Required Qty
              </label>
              <input
                type="number"
                min={1}
                value={quantityRequired}
                onChange={(e) => setQuantityRequired(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-[#dce4ec] rounded-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1b2638] mb-1.5">
              Urgency Level
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['Critical', 'High', 'Medium', 'Low'] as UrgencyLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setUrgency(level)}
                  className={`py-2 text-xs font-semibold border rounded-sm cursor-pointer transition-colors ${
                    urgency === level
                      ? 'bg-[#1b2638] text-white border-[#1b2638]'
                      : 'bg-[#f8fafc] text-[#5e7184] border-[#dce4ec] hover:border-[#637d91]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1b2638] mb-1">
              Condition Description *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe temperatures, vulnerable households, access notes, and specific sizes required..."
              className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] rounded-sm focus:border-[#1b2638] focus:outline-none"
            />
          </div>

          <ImageUpload
            label="Supporting Photograph"
            value={imageUrl}
            onChange={setImageUrl}
          />

          {error && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#ebf0f5]">
            <button
              type="button"
              onClick={() => navigate('/volunteer')}
              className="px-4 py-2 text-xs font-medium text-[#5e7184] hover:text-[#1b2638]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-semibold rounded-sm cursor-pointer"
            >
              Submit Need Assessment
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
