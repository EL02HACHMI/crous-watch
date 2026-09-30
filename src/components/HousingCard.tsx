import React from 'react';
import {
  ExternalLink,
  Heart,
  MapPin,
  Check,
  Maximize2,
  Users,
  Accessibility,
  Clock,
  Sparkles,
  Info,
} from 'lucide-react';

export interface HousingOfferItem {
  id: number;
  source?: string;
  externalId: string;
  name: string;
  residenceName: string;
  address: string;
  city: string;
  postalCode: string;
  latitude?: string;
  longitude?: string;
  price: number;
  surface: number;
  accommodationType: string;
  cohabitationType: string;
  accessibility: boolean;
  amenities: string[];
  images: string[];
  officialUrl: string;
  originalUrl?: string;
  sourceListingId?: string;
  available: boolean;
  isFavorite?: boolean;
  lastCheckedAt?: string;
  reasons?: string[];
}

interface HousingCardProps {
  offer: HousingOfferItem;
  onToggleFavorite?: (id: number) => void;
  onOpenDetails: (offer: HousingOfferItem) => void;
  onCreateSimilarAlert?: (offer: HousingOfferItem) => void;
}

export const HousingCard: React.FC<HousingCardProps> = ({
  offer,
  onToggleFavorite,
  onOpenDetails,
  onCreateSimilarAlert,
}) => {
  const defaultImage =
    offer.images && offer.images.length > 0
      ? offer.images[0]
      : 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80';
  const sourceUrl = offer.originalUrl || offer.officialUrl;

  const typeLabels: Record<string, string> = {
    chambre: 'Chambre',
    studio: 'Studio',
    t1: 'T1',
    t2: 'T2',
    colocation: 'Colocation',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition duration-200 flex flex-col overflow-hidden group">
      {/* Top Image & Badges */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={defaultImage}
          alt={offer.residenceName}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          loading="lazy"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {/* Availability Badge */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {offer.available ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-600/90 text-white backdrop-blur-sm shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-pulse"></span>
              Disponible
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-700/90 text-slate-200 backdrop-blur-sm">
              Attribué / En attente
            </span>
          )}

          {offer.accessibility && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-blue-600/90 text-white backdrop-blur-sm shadow-sm" title="Logement adapté PMR">
              <Accessibility className="w-3.5 h-3.5" /> PMR
            </span>
          )}
        </div>

        {/* Favorite Button */}
        {onToggleFavorite && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(offer.id);
            }}
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition shadow-sm z-10 ${offer.isFavorite
                ? 'bg-rose-50 text-rose-600'
                : 'bg-white/80 text-slate-700 hover:bg-white hover:text-rose-600'
              }`}
            title={offer.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          >
            <Heart className={`w-4 h-4 ${offer.isFavorite ? 'fill-rose-600' : ''}`} />
          </button>
        )}

        {/* Price Tag overlay */}
        <div className="absolute bottom-3 left-3 z-10 text-white">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black tracking-tight">{offer.price} €</span>
            <span className="text-xs font-medium text-slate-200">/ mois</span>
          </div>
          <p className="text-[11px] text-slate-200">Toutes charges comprises (eau, élec, wifi)</p>
        </div>

        {/* Surface tag */}
        <div className="absolute bottom-3 right-3 z-10">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-white/90 text-slate-900 backdrop-blur-sm">
            <Maximize2 className="w-3 h-3" /> {offer.surface} m²
          </span>
        </div>
      </div>

      {/* Body content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Match reasons if present */}
          {offer.reasons && offer.reasons.length > 0 && (
            <div className="mb-2.5 p-2 rounded-lg bg-emerald-50 border border-emerald-100 flex items-start gap-1.5 text-xs text-emerald-800">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{offer.reasons.slice(0, 2).join(' • ')}</span>
            </div>
          )}

          {/* Residence & Title */}
          <div className="mb-2">
            <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition">
              {offer.residenceName}
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {offer.city} ({offer.postalCode})
              </span>
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Source officielle : CROUS</p>
          </div>

          {/* Type & cohabitation attributes */}
          <div className="flex flex-wrap gap-1.5 my-3">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
              {typeLabels[offer.accommodationType.toLowerCase()] || offer.accommodationType}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
              <Users className="w-3 h-3 text-slate-500" />
              {offer.cohabitationType === 'individuel' ? 'Individuel' : offer.cohabitationType}
            </span>
          </div>

          {/* Amenities preview */}
          {offer.amenities && offer.amenities.length > 0 && (
            <div className="space-y-1 mb-4">
              {offer.amenities.slice(0, 3).map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">{amenity}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenDetails(offer)}
              className="flex-1 py-2 px-3 rounded-xl border border-slate-200 hover:border-blue-600 text-xs font-semibold text-slate-700 hover:text-blue-600 transition text-center flex items-center justify-center gap-1"
            >
              <Info className="w-3.5 h-3.5" /> Fiche & Historique
            </button>

            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition text-center flex items-center justify-center gap-1.5 shadow-sm"
              title="Voir ce logement sur le site officiel du CROUS"
            >
              Voir sur le CROUS <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {onCreateSimilarAlert && (
            <button
              onClick={() => onCreateSimilarAlert(offer)}
              className="w-full text-center text-[11px] text-blue-600 hover:text-blue-800 font-medium py-1"
            >
              + Créer une alerte CROUS sur cette résidence ({offer.city})
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
