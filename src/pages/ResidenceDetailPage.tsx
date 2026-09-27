import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Building,
  MapPin,
  Check,
  Bell,
  ArrowRight,
  ExternalLink,
  Shield,
  Euro,
  Maximize2,
  Calendar,
  Clock,
  Sparkles,
} from 'lucide-react';
import { CITIES_TAXONOMY } from '../seo/data/taxonomy.ts';
import { HousingCard, HousingOfferItem } from '../components/HousingCard.tsx';

interface ResidenceDetailPageProps {
  onOpenNewAlert: (initial?: any) => void;
  onOpenOfferDetails: (offer: HousingOfferItem) => void;
}

export const ResidenceDetailPage: React.FC<ResidenceDetailPageProps> = ({
  onOpenNewAlert,
  onOpenOfferDetails,
}) => {
  const { city: cityParam, slug: residenceSlug } = useParams<{ city: string; slug: string }>();

  const city = CITIES_TAXONOMY.find((c) => c.slug === cityParam?.toLowerCase());
  const residence = city?.topResidences.find((r) => r.slug === residenceSlug?.toLowerCase());

  const [residenceOffers, setResidenceOffers] = useState<HousingOfferItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (residence && city) {
      document.title = `${residence.name} à ${city.name} | Résidence CROUS`;
      let metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute(
          'content',
          `Résidence CROUS ${residence.name} à ${city.name} (${residence.address}). Logements dès ${residence.priceFrom} €/mois. Surveillez les disponibilités en temps réel.`
        );
      }

      const fetchOffers = async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/offers?city=${encodeURIComponent(city.name)}`);
          if (res.ok) {
            const allCityOffers = await res.json();
            const matched = allCityOffers.filter((o: HousingOfferItem) =>
              o.residenceName.toLowerCase().includes(residence.name.toLowerCase()) ||
              residence.name.toLowerCase().includes(o.residenceName.toLowerCase())
            );
            setResidenceOffers(matched);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      };

      fetchOffers();
    }
  }, [city, residence]);

  if (!city || !residence) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-black text-slate-900">Résidence introuvable</h1>
        <Link to="/offers" className="text-xs font-bold text-blue-600 hover:underline">
          ← Retourner au catalogue des résidences
        </Link>
      </div>
    );
  }

  const handleCreateAlert = () => {
    onOpenNewAlert({
      city: city.name,
      residenceName: residence.name,
      maxPrice: residence.priceFrom + 80,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-blue-600">Accueil</Link>
        <span>/</span>
        <Link to={`/logement-crous/${city.slug}`} className="hover:text-blue-600">{city.name}</Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{residence.name}</span>
      </nav>

      {/* Main Single H1 Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-bold text-xs uppercase tracking-wider">
              Résidence CROUS conventionnée
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 mt-2">
              {residence.name} à {city.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 mt-1">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{residence.address}</span>
            </p>
          </div>

          <div className="text-right sm:border-l sm:border-slate-100 sm:pl-6">
            <span className="text-xs text-slate-400 block font-semibold">Loyer indicatif</span>
            <span className="text-3xl font-black text-slate-900 block mt-0.5">Dès {residence.priceFrom} €</span>
            <span className="text-[11px] text-emerald-600 font-semibold">Charges & Wifi compris</span>
          </div>
        </div>

        {/* CTA Bar */}
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-0.5 text-center sm:text-left">
            <h3 className="font-bold text-sm text-blue-900">
              Voulez-vous être prévenu dès qu'une chambre se libère ici ?
            </h3>
            <p className="text-xs text-blue-700">
              Surveillance continue sur TrouverUnLogement Crous • Alerte instantanée
            </p>
          </div>
          <button
            onClick={handleCreateAlert}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center gap-2 transition shrink-0"
          >
            <Bell className="w-4 h-4" /> Surveiller cette résidence
          </button>
        </div>

        {/* Details & Amenities */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h2 className="text-base font-bold text-slate-900">
            Types de logements & Services proposés
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {residence.amenities.map((a, i) => (
              <div key={i} className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-700">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-medium">{a}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Real-time matched offers in this residence */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          Disponibilités en direct dans la {residence.name}
        </h2>
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">Vérification en cours...</div>
        ) : residenceOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {residenceOffers.map((offer) => (
              <HousingCard
                key={offer.id}
                offer={offer}
                onOpenDetails={onOpenOfferDetails}
                onCreateSimilarAlert={handleCreateAlert}
              />
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
            <p className="text-xs text-slate-600">
              Aucun logement n'est actuellement affiché disponible pour <strong>{residence.name}</strong>.
            </p>
            <button
              onClick={handleCreateAlert}
              className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              Créer une alerte pour être prévenu dès qu'un désistement a lieu <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
