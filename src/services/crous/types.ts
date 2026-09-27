export interface SearchCriteria {
  city: string;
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
  sourceUrl: string;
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

export interface CrousProvider {
  name: string;
  search(criteria: SearchCriteria): Promise<NormalizedHousingOffer[]>;
}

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
