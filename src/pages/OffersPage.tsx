import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  MapPin,
  List,
  Map as MapIcon,
  SlidersHorizontal,
  X,
  RefreshCw,
  Bell,
  Sparkles,
} from 'lucide-react';
import { HousingCard, HousingOfferItem } from '../components/HousingCard.tsx';
import { HousingMap } from '../components/HousingMap.tsx';
import { CityAutocompleteInput } from '../components/CityAutocompleteInput.tsx';
import { useAuth } from '../context/AuthContext.tsx';

interface OffersPageProps {
  onOpenOfferDetails: (offer: HousingOfferItem) => void;
  onOpenNewAlert: () => void;
}

export const OffersPage: React.FC<OffersPageProps> = ({
  onOpenOfferDetails,
  onOpenNewAlert,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { token, user } = useAuth();

  const [city, setCity] = useState(searchParams.get('city') || '');
  const [maxPrice, setMaxPrice] = useState<number>(
    searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : 700
  );
  const [minSurface, setMinSurface] = useState<number>(
    searchParams.get('minSurface') ? Number(searchParams.get('minSurface')) : 9
  );
  const [accommodationType, setAccommodationType] = useState<string>(
    searchParams.get('type') || 'all'
  );
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(true);
  const [accessibility, setAccessibility] = useState<boolean>(false);

  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [offers, setOffers] = useState<HousingOfferItem[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<HousingOfferItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [sourceUnavailable, setSourceUnavailable] = useState(false);
  const requestSeq = useRef(0);

  const fetchOffers = async () => {
    const currentRequest = requestSeq.current + 1;
    requestSeq.current = currentRequest;
    setLoading(true);
    setSourceUnavailable(false);
    setOffers([]);
    try {
      const params = new URLSearchParams();
      if (city) params.set('city', city);
      if (maxPrice) params.set('maxPrice', String(maxPrice));
      if (minSurface) params.set('minSurface', String(minSurface));
      if (accommodationType && accommodationType !== 'all')
        params.set('accommodationType', accommodationType);
      if (onlyAvailable) params.set('available', 'true');
      if (accessibility) params.set('accessibility', 'true');

      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/offers?${params.toString()}`, { headers });
      if (currentRequest !== requestSeq.current) return;
      if (res.status === 503) {
        setSourceUnavailable(true);
        setOffers([]);
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (currentRequest !== requestSeq.current) return;
        setSourceUnavailable(false);
        setOffers(data);
      } else {
        setSourceUnavailable(true);
        setOffers([]);
      }
    } catch (err) {
      console.error('Fetch offers error:', err);
      if (currentRequest === requestSeq.current) {
        setSourceUnavailable(true);
        setOffers([]);
      }
    } finally {
      if (currentRequest === requestSeq.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchOffers();
    }, 700);
    return () => clearTimeout(timeout);
  }, [city, maxPrice, minSurface, accommodationType, onlyAvailable, accessibility, token]);

  const handleToggleFavorite = async (id: number) => {
    if (!token) return;
    const target = offers.find((o) => o.id === id);
    const method = target?.isFavorite ? 'DELETE' : 'POST';

    try {
      await fetch(`/api/offers/${id}/favorite`, {
        method,
        headers: { Authorization: `Bearer ${token}` },
      });
      setOffers((prev) =>
        prev.map((o) => (o.id === id ? { ...o, isFavorite: !o.isFavorite } : o))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Logements CROUS
          </h1>
          <p className="text-xs text-slate-500">
            Consultez les logements actuellement disponibles sur le réseau CROUS officiel.
          </p>
        </div>

        {/* View Switcher & Create Alert CTA */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${viewMode === 'list'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <List className="w-3.5 h-3.5" /> Liste
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${viewMode === 'map'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <MapIcon className="w-3.5 h-3.5" /> Carte
            </button>
          </div>

          <button
            onClick={onOpenNewAlert}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
          >
            <Bell className="w-3.5 h-3.5" /> Créer une alerte CROUS
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* City */}
          <CityAutocompleteInput
            value={city}
            onChange={setCity}
            placeholder="Ville (vide = toutes les villes)"
            className="relative"
            inputClassName="w-full"
          />

          {/* Max Price */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">Max :</span>
            <input
              type="range"
              min="250"
              max="900"
              step="20"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <span className="text-xs font-bold text-blue-600 min-w-[50px] text-right">
              {maxPrice} €
            </span>
          </div>

          {/* Min Surface */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">Min :</span>
            <input
              type="range"
              min="9"
              max="35"
              step="1"
              value={minSurface}
              onChange={(e) => setMinSurface(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <span className="text-xs font-bold text-blue-600 min-w-[45px] text-right">
              {minSurface} m²
            </span>
          </div>

          {/* Type dropdown */}
          <div>
            <select
              value={accommodationType}
              onChange={(e) => setAccommodationType(e.target.value)}
              className="w-full py-2 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">Tous les types de logement</option>
              <option value="chambre">Chambre</option>
              <option value="studio">Studio</option>
              <option value="t1">T1</option>
              <option value="t2">T2 / Colocation</option>
            </select>
          </div>
        </div>

        {/* Checkbox pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <span>Uniquement les logements disponibles</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
              <input
                type="checkbox"
                checked={accessibility}
                onChange={(e) => setAccessibility(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <span>Logement adapté PMR</span>
            </label>
          </div>

          <div className="text-slate-500 font-semibold">
            {offers.length} logement{offers.length > 1 ? 's' : ''} trouvé{offers.length > 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Main Content: List or Map */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Recherche des logements en cours...</p>
        </div>
      ) : sourceUnavailable ? (
        <div className="bg-white rounded-3xl p-10 text-center space-y-4 border border-amber-200">
          <RefreshCw className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">
            Le site officiel CROUS est temporairement indisponible
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Les disponibilités ne peuvent pas être actualisées pendant la maintenance ou une interruption du portail officiel.
            Réessayez dans quelques instants.
          </p>
          <button
            onClick={fetchOffers}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm"
          >
            Réessayer
          </button>
        </div>
      ) : offers.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center space-y-4 border border-slate-200">
          <Search className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">
            Aucun logement disponible correspondant à votre recherche actuellement{city ? ` (${city})` : ''}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Veilleo n'affiche que les logements réellement retournés par la source officielle CROUS. Vous pouvez élargir vos critères ou créer une alerte.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setMaxPrice(750);
                setMinSurface(9);
                setAccommodationType('all');
                setOnlyAvailable(false);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold hover:bg-slate-50 text-slate-700"
            >
              Effacer les filtres
            </button>
            <button
              onClick={onOpenNewAlert}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
            >
              Créer une alerte CROUS{city ? ` pour ${city}` : ''}
            </button>
          </div>
        </div>
      ) : viewMode === 'list' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => (
            <HousingCard
              key={offer.id}
              offer={offer}
              onToggleFavorite={offer.id > 0 ? handleToggleFavorite : undefined}
              onOpenDetails={onOpenOfferDetails}
              onCreateSimilarAlert={() => onOpenNewAlert()}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[650px]">
          {/* Map Column */}
          <div className="lg:col-span-2 h-full">
            <HousingMap
              offers={offers}
              selectedOffer={selectedOffer}
              onSelectOffer={(offer) => setSelectedOffer(offer)}
            />
          </div>

          {/* Selected offer preview or list */}
          <div className="overflow-y-auto space-y-4 pr-1">
            {selectedOffer ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase">
                    Logement sélectionné sur la carte :
                  </span>
                  <button
                    onClick={() => setSelectedOffer(null)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Voir tous
                  </button>
                </div>
                <HousingCard
                  offer={selectedOffer}
                  onToggleFavorite={selectedOffer.id > 0 ? handleToggleFavorite : undefined}
                  onOpenDetails={onOpenOfferDetails}
                  onCreateSimilarAlert={() => onOpenNewAlert()}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-500 uppercase block">
                  Cliquez sur un marqueur ou choisissez dans la liste :
                </span>
                {offers.map((offer) => (
                  <div
                    key={offer.id}
                    onClick={() => setSelectedOffer(offer)}
                    className="cursor-pointer"
                  >
                    <HousingCard
                     offer={offer}
                      onToggleFavorite={offer.id > 0 ? handleToggleFavorite : undefined}
                      onOpenDetails={onOpenOfferDetails}
                      onCreateSimilarAlert={() => onOpenNewAlert()}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
