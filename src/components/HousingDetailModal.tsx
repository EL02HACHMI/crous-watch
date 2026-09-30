import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  Heart,
  MapPin,
  Check,
  Maximize2,
  Users,
  Accessibility,
  TrendingDown,
  Clock,
  ShieldCheck,
  History,
  Calendar,
} from 'lucide-react';
import { HousingOfferItem } from './HousingCard.tsx';

interface HousingDetailModalProps {
  offer: HousingOfferItem | null;
  onClose: () => void;
  onToggleFavorite?: (id: number) => void;
  onCreateSimilarAlert?: (offer: HousingOfferItem) => void;
  token?: string | null;
}

export const HousingDetailModal: React.FC<HousingDetailModalProps> = ({
  offer,
  onClose,
  onToggleFavorite,
  onCreateSimilarAlert,
  token,
}) => {
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!offer) return;
    if (offer.id < 0) {
      setDetails(null);
      return;
    }
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const headers: Record<string, string> = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const res = await fetch(`/api/offers/${offer.id}`, { headers });
        if (res.ok) {
          const data = await res.json();
          setDetails(data);
        }
      } catch (err) {
        console.error('Error fetching offer details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [offer, token]);

  if (!offer) return null;

  const displayData = details || offer;
  const historyList = details?.history || [];
  const eventsList = details?.events || [];
  const sourceUrl = offer.originalUrl || offer.officialUrl;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col relative animate-in fade-in zoom-in-95 duration-150">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/75 transition backdrop-blur-sm"
          title="Fermer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Gallery / Image Header */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-900 shrink-0">
          <img
            src={
              offer.images && offer.images.length > 0
                ? offer.images[0]
                : 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'
            }
            alt={offer.residenceName}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-black/30 pointer-events-none" />

          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                offer.available ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-200'
              }`}
            >
              {offer.available ? '🟢 Actuellement disponible' : '🔴 Non disponible'}
            </span>
            {offer.accessibility && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-600 text-white flex items-center gap-1">
                <Accessibility className="w-3.5 h-3.5" /> PMR
              </span>
            )}
          </div>

          {/* Title & Price in Header */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h2 className="text-xl sm:text-2xl font-black">{offer.residenceName}</h2>
            <div className="flex items-center justify-between mt-1">
              <p className="text-xs sm:text-sm text-slate-200 flex items-center gap-1">
                <MapPin className="w-4 h-4 text-blue-400" />
                {offer.address || `${offer.postalCode} ${offer.city}`}
              </p>
              <div className="text-right">
                <span className="text-2xl sm:text-3xl font-black text-white">{offer.price} €</span>
                <span className="text-xs text-slate-300"> / mois</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-6">
          {/* Key Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">
                Surface
              </span>
              <span className="text-base font-bold text-slate-900 flex items-center justify-center gap-1 mt-0.5">
                <Maximize2 className="w-4 h-4 text-blue-600" /> {offer.surface} m²
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">
                Type
              </span>
              <span className="text-base font-bold text-slate-900 capitalize mt-0.5 block">
                {offer.accommodationType}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">
                Cohabitation
              </span>
              <span className="text-base font-bold text-slate-900 capitalize flex items-center justify-center gap-1 mt-0.5">
                <Users className="w-4 h-4 text-blue-600" /> {offer.cohabitationType}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-center">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">
                Charges
              </span>
              <span className="text-sm font-bold text-emerald-700 mt-0.5 block">
                Incluses (Eau/Wifi)
              </span>
            </div>
          </div>

          {/* Equipments & Amenities */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Check className="w-4 h-4 text-blue-600" /> Équipements du logement & Services de la résidence
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
              {offer.amenities?.map((amenity, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Historical price & availability changes */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <History className="w-4 h-4 text-blue-600" /> Historique des observations du robot Veilleo
            </h4>
            {historyList.length > 0 ? (
              <div className="space-y-2 mt-3">
                {historyList.map((h: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-slate-200 last:border-none">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(h.observedAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="font-semibold text-slate-800">
                      {h.price} €/mois • {h.available ? '🟢 Disponible' : '🔴 Indisponible'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                Offre récemment indexée au prix stable de {offer.price} €/mois.
              </p>
            )}
          </div>

          {/* Notice: No direct reservation on this site */}
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
            <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              <strong>Rappel important :</strong> Veilleo ne prend aucun frais et n'attribue aucun
              logement. Cliquez sur le bouton ci-dessous pour être redirigé vers le site officiel{' '}
              <em>trouverunlogement.lescrous.fr</em> et candidater directement.
            </p>
          </div>

          {/* Bottom Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:flex-1 py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 text-center flex items-center justify-center gap-2 transition"
            >
              Voir sur le site officiel CROUS <ExternalLink className="w-4 h-4" />
            </a>

            {onToggleFavorite && (
              <button
                onClick={() => onToggleFavorite(offer.id)}
                className={`w-full sm:w-auto p-3 rounded-2xl border transition flex items-center justify-center gap-2 text-sm font-semibold ${
                  offer.isFavorite
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Heart className={`w-4 h-4 ${offer.isFavorite ? 'fill-rose-600' : ''}`} />
                {offer.isFavorite ? 'Sauvegardé' : 'Ajouter aux favoris'}
              </button>
            )}

            {onCreateSimilarAlert && (
              <button
                onClick={() => {
                  onClose();
                  onCreateSimilarAlert(offer);
                }}
                className="w-full sm:w-auto p-3 rounded-2xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-semibold transition"
              >
                Surveiller cette résidence
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
