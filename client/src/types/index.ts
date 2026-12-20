export type UserRole = 'ngo' | 'volunteer' | 'donor' | 'community' | 'admin';

export type ItemCategory =
  | 'Blankets'
  | 'Sweaters'
  | 'Jackets'
  | 'Gloves'
  | 'Caps'
  | 'Other Essentials';

export type UrgencyLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type RequestStatus =
  | 'Pending Verification'
  | 'Verified'
  | 'Matched'
  | 'Approved'
  | 'Rejected'
  | 'Fulfilled';

export type DeliveryStatus =
  | 'Assigned'
  | 'Picked Up'
  | 'In Transit'
  | 'Delivered'
  | 'Receipt Confirmed';

export type TransferStatus =
  | 'Requested'
  | 'Approved'
  | 'Reserved'
  | 'Completed'
  | 'Rejected';

export type DonationStatus =
  | 'Pledged'
  | 'Scheduled Pickup'
  | 'Received by NGO'
  | 'Distributed';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  location: string;
  phone?: string;
  verified: boolean;
  avatar?: string;
}

export interface NGOProfile {
  id: string;
  name: string;
  region: string;
  contactPerson: string;
  email: string;
  phone: string;
  verified: boolean;
  verificationStatus: 'Verified' | 'Pending Review' | 'Suspended';
  activeVolunteers: number;
  familiesServed: number;
  storageCapacity: number;
  joinedDate: string;
  specialization: string;
}

export interface InventoryItem {
  id: string;
  ngoId: string;
  ngoName: string;
  name: string;
  category: ItemCategory;
  available: number;
  reserved: number;
  distributed: number;
  minThreshold: number;
  location: string;
  condition: 'New' | 'Gently Used';
  updatedAt: string;
}

export interface CommunityRequest {
  id: string;
  communityName: string;
  location: string;
  region: string;
  familiesAffected: number;
  category: ItemCategory;
  quantityRequired: number;
  quantityAllocated: number;
  urgency: UrgencyLevel;
  status: RequestStatus;
  description: string;
  reportedBy: string;
  reportedAt: string;
  assignedNgoId?: string;
  assignedNgoName?: string;
  imageUrl?: string;
}

export interface ResourceTransfer {
  id: string;
  fromNgoId: string;
  fromNgoName: string;
  toNgoId: string;
  toNgoName: string;
  category: ItemCategory;
  itemName: string;
  quantity: number;
  status: TransferStatus;
  requestedAt: string;
  reason: string;
}

export interface DeliveryTask {
  id: string;
  requestId: string;
  communityName: string;
  location: string;
  ngoName: string;
  volunteerId: string;
  volunteerName: string;
  category: ItemCategory;
  quantity: number;
  status: DeliveryStatus;
  urgency: UrgencyLevel;
  scheduledDate: string;
  updatedAt: string;
  proofImageUrl?: string;
  notes?: string;
}

export interface DonationRecord {
  id: string;
  donorId: string;
  donorName: string;
  category: ItemCategory;
  itemDescription: string;
  quantity: number;
  location: string;
  targetNgoName: string;
  status: DonationStatus;
  createdAt: string;
  imageUrl?: string;
}

export interface MatchRecommendation {
  requestId: string;
  communityName: string;
  communityLocation: string;
  category: ItemCategory;
  quantityRequired: number;
  urgency: UrgencyLevel;
  ngoId: string;
  ngoName: string;
  ngoRegion: string;
  availableStock: number;
  inventoryItemId: string;
  inventoryItemName: string;
  fitScore: number;
  proximityLabel: 'Same Region' | 'Adjacent Region' | 'Cross-Region';
  coveragePercent: number;
  reasons: string[];
}

export interface VolunteerRecord {
  id: string;
  name: string;
  email: string;
  region: string;
  completedDeliveries: number;
  activeTasks: number;
  status: 'Verified' | 'Pending Review';
  joinedDate: string;
  vehicleType: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

export type LowStockAlertSource = 'demo' | 'backend';

export interface LowStockAlert {
  id: string;
  inventoryItemId: string;
  itemName: string;
  ngoId: string;
  ngoName: string;
  availableStock: number;
  minThreshold: number;
  deficit: number;
  message: string;
  source: LowStockAlertSource;
  triggeredAt: string;
}

export interface InventoryStockUpdatePayload {
  available?: number;
  reserved?: number;
  distributed?: number;
  min_threshold?: number;
  name?: string;
  category?: ItemCategory;
  location?: string;
  condition?: 'New' | 'Gently Used';
}

