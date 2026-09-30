export interface SearchCriteria {
  city: string;
  reason?: string;
  locationName?: string;
  bounds?: string;
  maxPrice?: number;
  minSurface?: number;
  accommodationTypes?: string[];
  cohabitationTypes?: string[];
  accessibility?: boolean;
  keywords?: string[];
}

export interface NormalizedHousingOffer {
  source: 'crous' | 'crous_trouverunlogement' | 'development_mock';
  sourceId: string;
  sourceListingId?: string;
  sourceUrl: string;
  originalUrl?: string;
  externalId: string;
  name: string;
  residenceName: string;
  address: string;
  city: string;
  postalCode: string;
  latitude?: string;
  longitude?: string;
  price: number;
  minPrice?: number;
  maxPrice?: number;
  surface: number;
  minSurface?: number;
  maxSurface?: number;
  accommodationType: 'chambre' | 'studio' | 't1' | 't2' | 'colocation' | string;
  cohabitationType: 'individuel' | 'couple' | 'colocation' | string;
  accessibility: boolean;
  amenities: string[];
  images: string[];
  officialUrl: string;
  available: boolean;
  fetchedAt?: string;
  firstSeenAt?: string;
  lastSeenAt?: string;
}

export type ProviderStatusCode = 'ACTIVE' | 'DEGRADED' | 'FAILED' | 'DISABLED';

export interface ProviderStatus {
  id: string;
  name: string;
  status: ProviderStatusCode;
  lastRunAt?: string;
  lastSuccessAt?: string;
  lastFailureAt?: string;
  lastStatusCode?: number;
  consecutiveFailures?: number;
  offersFound?: number;
  error?: string;
  circuitState?: 'CLOSED' | 'OPEN';
  circuitOpenUntil?: string;
  metrics?: {
    requestsLastMinute: number;
    requestsLastHour: number;
    totalRequests: number;
    successRateLastHour: number;
    errorRateLastHour: number;
    retriesLastHour: number;
    rateLimitWaitsLastHour: number;
    concurrentRequests: number;
    cacheHits: number;
    cacheMisses: number;
  };
}

export interface HousingProvider {
  id: string;
  name: string;
  search(criteria: SearchCriteria): Promise<NormalizedHousingOffer[]>;
  getStatus(): Promise<ProviderStatus>;
}

/** Compatibility alias for the existing CROUS integration. */
export type CrousProvider = HousingProvider;

export interface MatchResult {
  matched: boolean;
  reasons: string[];
}

export type OfferEventType =
  | 'NEW_OFFER'
  | 'UPDATED'
  | 'BECAME_AVAILABLE'
  | 'PRICE_CHANGED'
  | 'SURFACE_CHANGED'
  | 'NO_LONGER_AVAILABLE';
