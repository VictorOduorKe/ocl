export type UserRole = 'Citizen' | 'Moderator' | 'Analyst' | 'County Liaison' | 'Admin';

export interface User {
  id: number;
  fullName: string;
  full_name?: string;
  email: string;
  role: UserRole;
  phone?: string;
  nationalId?: string;
  county?: string;
  ward?: string;
  status: 'active' | 'suspended' | 'pending';
  identityStatus: 'verified' | 'unverified' | 'pending' | string;
  identity_status?: 'VERIFIED' | 'UNVERIFIED' | 'PENDING' | string;
  isCountyLiaison: boolean;
  is_county_liaison?: boolean;
  assignedCounty?: string;
  liaisonCounty?: string;
  liaison_county?: string;
  department?: string;
  liaisonTitle?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ReportCategory {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  slaHours?: number;
  isActive: boolean;
}

export interface ReportAttachment {
  id: number;
  reportId: number;
  fileName: string;
  filePath: string;
  fileType?: string;
  fileSize?: number;
  createdAt: string;
}

export interface ReportStatusHistoryItem {
  id: number;
  reportId: number;
  previousStatus: string;
  newStatus: string;
  notes?: string;
  changedById?: number;
  changedByName?: string;
  createdAt: string;
}

export interface ReportInternalNote {
  id: number;
  reportId: number;
  userId: number;
  userName?: string;
  noteText: string;
  visibility: 'internal' | 'county_only' | 'public';
  createdAt: string;
}

export interface ReportFeedback {
  id: number;
  report_id: number;
  author_id: number;
  update_text: string;
  created_at: string;
  author?: {
    full_name: string;
    role: string;
  };
}

export interface IncidentReport {
  id: number;
  referenceCode: string;
  categoryId?: number;
  categoryName?: string;
  title: string;
  description: string;
  county?: string;
  subcounty?: string;
  ward?: string;
  locationAddress?: string;
  latitude?: number;
  longitude?: number;
  incidentDate?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'VERIFIED' | 'ACTION_IN_PROGRESS' | 'RESOLVED' | 'REJECTED';
  aiVerificationScore?: number;
  aiAnalysisSummary?: string;
  isAnonymous: boolean;
  submitterId?: number;
  submitterName?: string;
  assignedToId?: number;
  assignedToName?: string;
  attachments?: ReportAttachment[];
  internalNotes?: ReportInternalNote[];
  statusHistory?: ReportStatusHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CivicAlert {
  id: number;
  title: string;
  summary: string;
  content?: string;
  category: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'ADVISORY';
  county?: string;
  ward?: string;
  scope: 'National' | 'County';
  status: 'DRAFT' | 'PUBLISHED' | 'ACTIVE' | 'EXPIRED' | 'ARCHIVED';
  sourceAuthority?: string;
  verifiedBy?: string;
  verificationStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED';
  expiresAt?: string;
  createdAt: string;
}

export interface VerificationRequest {
  id: number;
  claim_text?: string;
  queryText?: string;
  source_url?: string | null;
  source_title?: string | null;
  contextInformation?: string;
  submitterName?: string;
  submitterCounty?: string;
  status?:
    | 'REQUIRES_VERIFICATION'
    | 'EVIDENCE_SUPPORTS_CLAIM'
    | 'EVIDENCE_CONFLICTS_WITH_CLAIM'
    | 'INSUFFICIENT_EVIDENCE'
    | 'MISSING_CONTEXT';
  verificationStatus?: 'PENDING' | 'VERIFIED' | 'FALSE' | 'UNSUBSTANTIATED' | 'DISPUTED';
  confidence?: 'LOW' | 'MEDIUM' | 'HIGH' | string;
  verificationConfidence?: number;
  main_claim?: string | null;
  summary?: string | null;
  analysisSummary?: string;
  supporting_information?: string[];
  contradictory_information?: string[];
  missing_context?: string[];
  recommended_verification?: string[];
  limitations?: string | null;
  is_opinion_or_speculation?: boolean;
  model_used?: string | null;
  response_time_ms?: number | null;
  sourceCitations?: Array<{ title: string; url: string; reliability: string }>;
  factCheckingBreakdown?: Array<{ claim: string; verdict: string; details: string }>;
  created_at?: string;
  createdAt?: string;
}

export interface Petition {
  id: number;
  title: string;
  summary: string;
  description: string;
  purpose: string;
  category: string;
  county?: string | null;
  sub_county?: string | null;
  subCounty?: string | null;
  target_authority?: string;
  targetAuthority?: string;
  requested_action?: string;
  requestedAction?: string;
  supporting_information?: string | null;
  supportingInformation?: string | null;
  opening_date?: string;
  openingDate?: string;
  closing_date?: string;
  closingDate?: string;
  quorum_requirement?: number;
  quorumRequirement?: number;
  total_signatures?: number;
  signatureCount?: number;
  verified_signatures?: number;
  status: string;
  rejection_reason?: string | null;
  creator_id?: number;
  creatorId?: number;
  creator_name?: string | null;
  creatorName?: string | null;
  hasUserSigned?: boolean;
  hasSigned?: boolean;
  userSigned?: boolean;
  userSignature?: {
    id: number;
    createdAt?: string;
    signedAt?: string;
  } | null;
  created_at?: string;
  createdAt?: string;
}

export interface PetitionSignature {
  id: number;
  petition_id: number;
  user_id: number;
  county?: string | null;
  ward?: string | null;
  comment?: string | null;
  display_name?: string;
  is_verified_signer?: boolean;
  is_anonymous?: boolean;
  signed_at: string;
}

export interface BudgetHearing {
  id: number;
  title: string;
  description: string;
  county: string;
  sub_county?: string | null;
  subCounty?: string | null;
  ward?: string | null;
  venue: string;
  location?: string;
  hearing_date?: string;
  hearingDate?: string;
  start_time?: string;
  end_time?: string;
  fiscal_year?: string;
  fiscalYear?: string;
  department?: string;
  participation_instructions?: string | null;
  contact_information?: string | null;
  document_url?: string | null;
  virtualLink?: string | null;
  status: 'SCHEDULED' | 'ONGOING' | 'CONCLUDED' | 'CANCELLED' | 'IN_SESSION' | 'COMPLETED';
  cancellation_reason?: string | null;
  creator_name?: string | null;
  created_by?: number;
  created_at?: string;
  createdAt?: string;
}

export interface LegislativeItem {
  id: number;
  bill_number?: string;
  billNumber?: string;
  reference_code?: string;
  title: string;
  summary: string;
  body_text?: string | null;
  category?: string;
  sponsoring_committee?: string | null;
  sponsoring_body?: string | null;
  sponsor?: string | null;
  jurisdiction?: 'NATIONAL' | 'COUNTY';
  level?: 'NATIONAL' | 'COUNTY';
  house?: string;
  county?: string | null;
  submission_deadline?: string;
  submissionDeadline?: string;
  feedback_deadline?: string;
  deadlineDate?: string;
  document_url?: string | null;
  status: string;
  feedback_count?: number;
  feedbackCount?: number;
  created_at?: string;
  createdAt?: string;
}

export interface LegislativeFeedback {
  id: number;
  legislative_item_id: number;
  user_id: number;
  title?: string;
  feedback_text: string;
  position?: 'SUPPORT' | 'OPPOSE' | 'AMENDMENT_PROPOSED' | 'GENERAL_COMMENT';
  stance?: 'SUPPORT' | 'OPPOSE' | 'PROPOSAL' | 'NEUTRAL';
  moderation_status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  status?: string;
  author_name?: string | null;
  author_county?: string | null;
  created_at: string;
}

export interface ParticipationStats {
  totalPetitions?: number;
  activePetitions?: number;
  totalSignatures?: number;
  scheduledHearings?: number;
  openBills?: number;
  petitions?: {
    pendingReview?: number;
    published?: number;
    quorumReached?: number;
    totalSignatures?: number;
    verifiedSignatures?: number;
  };
  hearings?: {
    total?: number;
    upcoming?: number;
    countiesCovered?: number;
    completed?: number;
  };
  feedback?: {
    pendingModeration?: number;
    published?: number;
  };
}

export interface ParticipationAudit {
  id: number;
  entity_type: string;
  entity_id: number;
  actor_id?: number;
  actor_name?: string | null;
  actor_role?: string | null;
  action: string;
  reason?: string | null;
  metadata?: Record<string, any>;
  created_at: string;
}

export type MilestoneStatus =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'NEEDS_VERIFICATION'
  | 'COMPLETED'
  | 'REGRESSION_REPORTED';

export interface Milestone {
  id: number;
  milestone_code: string;
  title: string;
  description: string;
  status: MilestoneStatus;
  order_index: number;
  verification_criteria: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditEvent {
  id: number;
  eventType: string;
  actorId?: number;
  actorRole?: string;
  targetEntity?: string;
  targetId?: string;
  ipAddress?: string;
  userAgent?: string;
  currentHash: string;
  previousHash: string;
  createdAt: string;
}

// Article 4 Thematic Areas, Focus Areas & Programmes
export interface ThematicArea {
  id: number;
  name: string;
  slug: string;
  definition: string;
  description?: string | null;
  icon?: string | null;
  display_order: number;
  is_active: boolean;
  focus_areas?: FocusArea[];
  programmes?: Programme[];
  programmes_count?: number;
  focus_areas_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface FocusArea {
  id: number;
  thematic_area_id: number;
  name: string;
  slug: string;
  description: string;
  display_order: number;
  is_active: boolean;
  thematic_area?: ThematicArea;
  programmes?: Programme[];
  programmes_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Programme {
  id: number;
  title: string;
  slug: string;
  summary?: string | null;
  description?: string | null;
  status: 'PLANNED' | 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'ARCHIVED';
  lead_person_or_team?: string | null;
  contact_email?: string | null;
  target_audience?: string | null;
  coverage_area?: string | null;
  location?: string | null;
  lead_person?: string | null;
  thematic_area?: ThematicArea | null;
  start_date?: string | null;
  end_date?: string | null;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  thematic_areas?: ThematicArea[];
  focus_areas?: FocusArea[];
  thematic_area_ids?: number[];
  focus_area_ids?: number[];
  created_at?: string;
  updated_at?: string;
}

export interface OrganisationDetail extends OrganisationSettings {
  org_name?: string;
  building_street?: string | null;
  website_url?: string | null;
  secondary_phone?: string | null;
  partnerships_email?: string | null;
  working_hours?: string | null;
  contact_instructions?: string | null;
}

export interface SocialMediaLink extends SocialMediaAccount {
  profile_url?: string;
  platform_name?: string;
  handle?: string | null;
}

// Organisation Settings, Social Media, Contact & Email Subscriptions
export interface OrganisationSettings {
  id: number;
  organisation_name: string;
  official_email: string;
  primary_phone: string;
  alternative_phone?: string | null;
  official_website_url?: string | null;
  country: string;
  county: string;
  city: string;
  physical_address: string;
  building_or_street?: string | null;
  postal_address?: string | null;
  postal_code?: string | null;
  general_enquiries_email: string;
  partnership_enquiries_email?: string | null;
  public_engagement_email?: string | null;
  office_working_hours?: string | null;
  additional_contact_instructions?: string | null;
  is_publicly_visible: boolean;
  show_physical_address: boolean;
  show_phone_numbers: boolean;
  show_working_hours: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SocialMediaAccount {
  id: number;
  platform: 'tiktok' | 'x' | 'instagram' | 'youtube' | 'linkedin' | 'facebook' | 'whatsapp' | 'telegram' | 'threads' | 'pinterest' | 'github' | string;
  platform_label: string;
  account_url: string;
  label?: string;
  url?: string;
  handle_or_account_name?: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ContactEnquiry {
  id: number;
  reference_number: string;
  full_name: string;
  email: string;
  telephone_number?: string | null;
  organisation_name?: string | null;
  county?: string | null;
  category: 'GENERAL' | 'PARTNERSHIP' | 'MEDIA' | 'TECHNICAL' | 'WHISTLEBLOWING' | 'FEEDBACK' | string;
  subject: string;
  message: string;
  consent_given: boolean;
  status: 'NEW' | 'READ' | 'IN_PROGRESS' | 'RESPONDED' | 'CLOSED';
  internal_notes?: string | null;
  assigned_to?: number | null;
  responded_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface SubscriptionCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  display_order: number;
  is_active: boolean;
  subscribers_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface EmailSubscriber {
  id: number;
  email: string;
  status: 'PENDING_VERIFICATION' | 'ACTIVE' | 'UNSUBSCRIBED' | 'BOUNCED';
  verified_at?: string | null;
  consent_recorded_at?: string | null;
  unsubscribed_at?: string | null;
  unsubscribe_token?: string | null;
  categories?: SubscriptionCategory[];
  category_ids?: number[];
  created_at: string;
  updated_at?: string;
}
