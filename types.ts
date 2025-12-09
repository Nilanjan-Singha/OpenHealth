
export enum ViewState {
  SEARCH = 'SEARCH',
  MAP = 'MAP',
  ADVOCACY = 'ADVOCACY',
  DASHBOARD = 'DASHBOARD',
  RECEIPT = 'RECEIPT',
  NETWORK = 'NETWORK'
}

export type AnalysisMode = 'DRUG' | 'LAB';

export interface DrugDetails {
  name: string;
  dosage: string; // Used for CPT Code in Lab Mode
  commonName: string;
  useCase: string;
  pros: string[];
  cons: string[];
  averageNationalPrice: number; // NADAC or CMS Limit
  description: string;
}

export interface GenericOption {
  name: string;
  priceEstimate: number;
  manufacturer: string;
}

export interface PricePoint {
  region: string;
  price: number;
  date: string;
  isGouge: boolean;
}

export interface PharmacyEstimate {
  name: string;
  price: number;
  address?: string;
  type: 'CHAIN' | 'INDEPENDENT' | 'MAIL_ORDER' | 'LAB' | 'HOSPITAL';
  dealType?: 'COUPON' | 'CASH' | 'INSURANCE';
}

export interface NationalRetailer {
    name: string; // e.g. "Costco", "CVS", "Walmart"
    estimatedPrice: number;
    type: 'BIG_BOX' | 'PHARMACY_CHAIN' | 'GROCERY' | 'LAB_CORP' | 'HOSPITAL';
    note: string; // e.g. "Membership required" or "Cash price"
}

export interface NationalAnalysis {
    retailers: NationalRetailer[];
    suggestion: string; // AI advice on where to buy nationally
    priceSpread: number; // Difference between highest and lowest national chain
}

export interface GougeAnalysis {
  riskScore: number; // 0-100
  explanation: string;
  priceVolatility: number; // Percentage
  isSupplyChainIssue: boolean;
  marketStatus: 'Competitive' | 'Monopolistic' | 'Volatile';
}

export interface SupplyTrend {
  month: string;
  stockLevel: number; // 0-100 scale (100 = full stock)
  projectedPrice: number;
}

export interface SupplyChainAnalysis {
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  shortageProbability: number; // 0-100
  predictedShortageDate: string | null;
  rootCause: string;
  trends: SupplyTrend[];
  advisory: string;
}

export interface DrugAnalysisResult {
  details: DrugDetails;
  analysis: GougeAnalysis;
  priceHistory: PricePoint[];
  localPharmacies: PharmacyEstimate[]; // Represents Labs in Lab Mode
  genericOptions: GenericOption[];
  supplyChain?: SupplyChainAnalysis;
  nationalAnalysis?: NationalAnalysis;
}

export interface Pharmacy {
  name: string;
  address: string;
  price: number;
  rating: number;
  lat: number;
  lng: number;
  isIndie: boolean;
  accessibility: boolean;
  equityScore: number;
  gougeLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  googleMapsUri?: string;
  // New Navigation & Place Details
  distance?: string;     // e.g. "3.2 miles"
  duration?: string;     // e.g. "12 mins"
  phoneNumber?: string;
  openNow?: boolean;
  hours?: string;        // e.g. "Closes 9PM"
  photoUrl?: string;
  aiReasoning?: string;  // Why this was recommended
  isRecommended?: boolean;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface SimulationConfig {
  opponent: 'PHARMACIST' | 'INSURANCE_AGENT' | 'HOSPITAL_BILLING';
  tone: 'EMPATHETIC' | 'DATA_DRIVEN' | 'ASSERTIVE';
  scenario: string;
}

export interface AdvocacyContextType {
  contextType?: 'DRUG' | 'BILL';
  drug?: string;
  price?: number;
  pharmacy?: string;
  facility?: string;
  billingIssues?: string;
}

// Receipt & Bill Analysis Types
export interface ReceiptItem {
  drugName: string;
  qty: string;
  price: number;
  isCovered: boolean;
  potentialSavings: string;
}

export interface BillingCode {
  code: string; // CPT or HCPCS
  description: string;
  charge: number;
  expectedRate: number;
  flagged: boolean; // Upcoding/Unbundling
  flagReason?: string;
}

export interface RxInsight {
    drugName: string;
    dosage: string;
    instructions: string;
    commonUses: string;
    warnings: string[];
    genericAvailable: boolean;
}

export interface LabInsight {
    testName: string;
    cptCode: string;
    instructions: string;
    clinicalUse: string;
}

export interface ReceiptAnalysisResult {
  type: 'RX' | 'MEDICAL_BILL' | 'PRESCRIPTION' | 'LAB_ORDER';
  merchant: string; // Pharmacy, Facility, or Doctor Name
  date: string;
  total: number; // 0 for prescriptions/orders
  items?: ReceiptItem[]; // For Rx Receipts
  billingCodes?: BillingCode[]; // For Medical Bills
  rxDetails?: RxInsight[]; // For Prescriptions
  labDetails?: LabInsight[]; // For Lab Orders
  insights: string[];
}

// Network Checker Types
export interface AlternativeProvider {
    name: string;
    distance: string;
    estimatedCostRating: 'LOW' | 'MEDIUM' | 'HIGH';
    networkStatus: 'IN_NETWORK';
}

export interface NetworkAnalysisResult {
    status: 'IN_NETWORK' | 'OUT_OF_NETWORK' | 'UNCERTAIN';
    confidenceScore: number; // 0-100
    providerName: string;
    insurancePlan: string;
    verdictReason: string; // Why? (e.g. "Found on Aetna HMO list 2024")
    estimatedCopay?: string;
    alternatives: AlternativeProvider[];
    lastVerifiedDate: string;
    searchType?: 'SPECIFIC_PROVIDER' | 'GENERAL_DIRECTORY';
}

// Global Reports Types
export interface ReportTrend {
  name: string;
  avgPrice: number;
  fairPrice: number;
}

export interface ReportShortage {
  subject: string;
  score: number;
}

export interface ReportFacility {
  name: string;
  complaints: number;
  flag: string;
}

export interface GlobalReport {
  trends: ReportTrend[];
  shortages: ReportShortage[];
  watchlist: ReportFacility[];
}
