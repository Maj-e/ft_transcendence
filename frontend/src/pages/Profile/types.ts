// frontend/src/pages/Profile/types.ts
//
// Shared types for the Profile module.
// Single source of truth — imported by hooks and components.

export interface ProfileData {
  id: string;
  login: string;
  displayName: string;
  avatar: string | null;
  imageUrl: string | null;
  customAvatar: string | null;
  statusMessage: string | null;
  online: boolean;
  lastSeenAt: string | null;
  profileData: IntraData;
  customizationPoints: number;
  customizationPointsBreakdown: Record<string, number>;
  createdAt: string;
  privacySettings: PrivacySettings;
}

export interface PrivacySettings {
  showLevel: boolean;
  showProjects: boolean;
  showStats: boolean;
  showFriends: boolean;
  showStatus: boolean;
}

export interface IntraData {
  firstName: string;
  lastName: string;
  displayName: string;
  poolYear: string | null;
  poolMonth: string | null;
  wallet: number;
  correctionPoints: number;
  cursusLevel: number;
  isStaff: boolean;
  coalition: string | null;
  coalitionColor: string | null;
  approvedProjects: ApprovedProject[];
  projectScores: Record<string, number>;
}

export interface ApprovedProject {
  id: number;
  name: string;
  slug: string;
  finalMark: number | null;
  markedAt: string | null;
}

export interface CharacterData {
  id: string;
  userId: string;
  name: string;
  className: string;
  str: number;
  dex: number;
  int: number;
  con: number;
  melee: number;
  ranged: number;
  magic: number;
  maxHP: number;
  currentHP: number;
  magicPoints: number;
  talents: string[];
  inventory: string[];
  spells: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FriendshipData {
  id: string;
  requesterId: string;
  addresseeId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface FriendDisplay {
  friendship: FriendshipData;
  friendUserId: string;
  friendLogin: string;
  online: boolean;
}

export interface BasicUser {
  id: string;
  login: string;
}
