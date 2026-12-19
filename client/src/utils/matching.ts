import {
  CommunityRequest,
  InventoryItem,
  MatchRecommendation,
  UrgencyLevel,
} from '../types';

const REGION_ADJACENCY: Record<string, string[]> = {
  'Shimla North': ['Kullu District', 'Dehradun East'],
  'Manali Valley': ['Kullu District', 'Leh Foothills'],
  'Kullu District': ['Shimla North', 'Manali Valley', 'Dharamshala Ridge'],
  'Dharamshala Ridge': ['Kullu District', 'Manali Valley'],
  'Leh Foothills': ['Manali Valley'],
  'Dehradun East': ['Shimla North'],
};

const URGENCY_WEIGHT: Record<UrgencyLevel, number> = {
  Critical: 15,
  High: 11,
  Medium: 7,
  Low: 4,
};

export function getProximity(
  regionA: string,
  regionB: string
): { label: 'Same Region' | 'Adjacent Region' | 'Cross-Region'; score: number } {
  if (regionA === regionB) {
    return { label: 'Same Region', score: 30 };
  }
  const neighbors = REGION_ADJACENCY[regionA] || [];
  if (neighbors.includes(regionB)) {
    return { label: 'Adjacent Region', score: 20 };
  }
  return { label: 'Cross-Region', score: 10 };
}

/**
 * Deterministic rule-based resource matching comparing verified or pending
 * community requests against available NGO inventory by category, quantity,
 * region proximity, and urgency level.
 */
export function computeMatches(
  requests: CommunityRequest[],
  inventory: InventoryItem[]
): MatchRecommendation[] {
  const openRequests = requests.filter(
    (req) =>
      req.status === 'Verified' ||
      req.status === 'Matched' ||
      req.status === 'Pending Verification'
  );

  const recommendations: MatchRecommendation[] = [];

  for (const req of openRequests) {
    const remainingQty = Math.max(req.quantityRequired - req.quantityAllocated, 0);
    if (remainingQty === 0) continue;

    const candidates = inventory.filter(
      (item) => item.category === req.category && item.available > 0
    );

    const ranked = candidates
      .map((item) => {
        const proximity = getProximity(req.region, item.location);
        const coverageRatio = Math.min(item.available / remainingQty, 1);
        const coverageScore = Math.round(coverageRatio * 35);
        const categoryScore = 20;
        const urgencyScore = URGENCY_WEIGHT[req.urgency];

        const fitScore = Math.min(
          100,
          categoryScore + coverageScore + proximity.score + urgencyScore
        );

        const reasons: string[] = [
          `Exact category match (${req.category})`,
          `${proximity.label} dispatch route`,
          coverageRatio >= 1
            ? 'Full quantity available in stock'
            : `Covers ${Math.round(coverageRatio * 100)}% of requested quantity`,
        ];

        return {
          requestId: req.id,
          communityName: req.communityName,
          communityLocation: req.location,
          category: req.category,
          quantityRequired: remainingQty,
          urgency: req.urgency,
          ngoId: item.ngoId,
          ngoName: item.ngoName,
          ngoRegion: item.location,
          availableStock: item.available,
          inventoryItemId: item.id,
          inventoryItemName: item.name,
          fitScore,
          proximityLabel: proximity.label,
          coveragePercent: Math.round(coverageRatio * 100),
          reasons,
        } satisfies MatchRecommendation;
      })
      .sort((a, b) => b.fitScore - a.fitScore);

    if (ranked.length > 0) {
      recommendations.push(ranked[0]);
    }
  }

  return recommendations.sort((a, b) => b.fitScore - a.fitScore);
}

export function findSurplusShortagePairs(inventory: InventoryItem[]) {
  const surpluses = inventory.filter(
    (item) => item.available > item.minThreshold * 1.6
  );
  const shortages = inventory.filter((item) => item.available < item.minThreshold);

  const pairs: Array<{
    category: string;
    surplus: InventoryItem;
    shortage: InventoryItem;
    suggestedQty: number;
    proximityLabel: string;
  }> = [];

  for (const shortage of shortages) {
    const match = surpluses.find(
      (s) => s.category === shortage.category && s.ngoId !== shortage.ngoId
    );
    if (match) {
      const gap = Math.max(shortage.minThreshold - shortage.available, 15);
      const transferable = Math.floor((match.available - match.minThreshold) * 0.6);
      const suggestedQty = Math.max(10, Math.min(gap + 20, transferable));
      if (suggestedQty > 0) {
        pairs.push({
          category: shortage.category,
          surplus: match,
          shortage,
          suggestedQty,
          proximityLabel: getProximity(match.location, shortage.location).label,
        });
      }
    }
  }

  return pairs;
}
