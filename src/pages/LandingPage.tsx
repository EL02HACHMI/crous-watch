import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Search,
  CheckCircle2,
  ExternalLink,
  Shield,
  Zap,
  MapPin,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Clock,
  Home,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { HousingCard, HousingOfferItem } from '../components/HousingCard.tsx';
import { CityAutocompleteInput } from '../components/CityAutocompleteInput.tsx';
import { brand } from '../lib/brand.ts';

interface LandingPageProps {
  onOpenNewAlert: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onOpenOfferDetails: (offer: HousingOfferItem) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenNewAlert,
  onOpenAuth,
  onOpenOfferDetails,
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchCity, setSearchCity] = useState('');
  const [previewOffers, setPreviewOffers] = useState<HousingOfferItem[]>([]);

  const handleStartSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/crous?city=${encodeURIComponent(searchCity)}`);
  };

  const handleCreateAlertClick = () => {
    if (!user) {
      onOpenAuth('register');
    } else {
      onOpenNewAlert();
    }
  };

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-20 pb-16 overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Une veille CROUS qui travaille pendant que vous avancez</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
            Veilleo surveille les logements CROUS. <span className="text-teal-700">Vous êtes alerté au bon moment.</span>
          </h1>

          <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Définissez votre ville, votre budget et vos critères. Veilleo détecte les logements CROUS correspondants et vous renvoie vers la fiche officielle.
          </p>

          {/* Quick Search & Alert Box */}
          <div className="max-w-2xl mx-auto bg-white p-3 sm:p-4 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200 mt-8">
            <form onSubmit={handleStartSearch} className="flex flex-col sm:flex-row items-center gap-2.5">
              <div className="relative flex-1 w-full">
                <CityAutocompleteInput
                  value={searchCity}
                  onChange={setSearchCity}
                  placeholder="Ex: Amiens, Lille, Paris..."
                  className="w-full"
                  inputClassName="w-full pl-9 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm font-semibold text-slate-800"
                  iconClassName="w-5 h-5 text-blue-600"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition flex items-center justify-center gap-2 shadow-sm"
              >
                <Search className="w-4 h-4" /> Rechercher
              </button>

              <button
                type="button"
                onClick={handleCreateAlertClick}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition flex items-center justify-center gap-2 shadow-md shadow-blue-500/25"
              >
                <Bell className="w-4 h-4" /> Créer une alerte CROUS
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-3 text-xs text-slate-500">
              <span className="font-semibold text-slate-600">Recherches fréquentes :</span>
              {['Amiens (80000)', 'Lille', 'Paris', 'Lyon', 'Marseille'].map((city) => (
                <button
                  type="button"
                  key={city}
                  onClick={() => {
                    setSearchCity(city.replace(/\s*\(\d+\)/, ''));
                    navigate(`/crous?city=${encodeURIComponent(city.replace(/\s*\(\d+\)/, ''))}`);
                  }}
                  className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {/* Social Proof metrics */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-8 sm:gap-14 text-slate-700 text-xs sm:text-sm font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>100% Gratuit pour les étudiants</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Détection dès parution</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" />
              <span>Source officielle CROUS</span>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/crous" className="block bg-teal-50 border border-teal-100 rounded-3xl p-7 hover:border-teal-300 transition">
          <span className="text-sm font-bold text-teal-700">Logements CROUS</span>
          <h2 className="text-2xl font-black text-slate-950 mt-2">Consultez les disponibilités CROUS et créez une alerte sur vos critères.</h2>
          <span className="inline-flex items-center gap-2 mt-6 text-sm font-bold text-teal-700">Voir les logements CROUS <ArrowRight className="w-4 h-4" /></span>
        </Link>
      </section>

      {/* Concrete Example Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-blue-900 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl mb-8 space-y-2">
            <span className="text-xs uppercase font-extrabold tracking-wider text-blue-400 bg-blue-500/20 px-3 py-1 rounded-full border border-blue-400/30">
              Cas d'usage réel
            </span>
            <h2 className="text-2xl sm:text-3xl font-black">
              Exemple concret : Vous cherchez un logement à Amiens ?
            </h2>
            <p className="text-sm text-slate-300">
              Sur le portail officiel CROUS, les logements peuvent disparaître en quelques minutes. Veilleo surveille
              les résidences amiénoises (Castillon, Bailly, Le Thil...) et vous envoie une alerte avec le lien direct
              pour postuler immédiatement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {previewOffers.map((offer) => (
              <div key={offer.id} className="text-slate-900">
                <HousingCard
                  offer={offer}
                  onOpenDetails={onOpenOfferDetails}
                  onCreateSimilarAlert={() => handleCreateAlertClick()}
                />
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Clock className="w-4 h-4 text-blue-400" />
              <span>Dernière vérification CROUS affichée depuis le serveur de veille</span>
            </div>
            <Link
              to="/crous?city=Amiens"
              className="text-xs font-bold text-blue-300 hover:text-white flex items-center gap-1 transition"
            >
              Voir toutes les résidences CROUS d'Amiens <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works 4-step Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Comment fonctionne Veilleo ?
          </h2>
          <p className="text-sm text-slate-500">
            Une configuration en 30 secondes pour une veille automatique 24h/24.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              step: '1',
              title: 'Définissez vos critères',
              desc: 'Choisissez votre ville d’étude (Amiens, Lille, Paris...), budget max, surface et type de chambre/studio.',
              icon: Search,
            },
            {
              step: '2',
              title: 'Veilleo surveille le CROUS',
              desc: 'Notre worker interroge régulièrement le site officiel trouverunlogement.lescrous.fr.',
              icon: Zap,
            },
            {
              step: '3',
              title: 'Recevez la notification',
              desc: 'Dès qu’une offre éligible est libérée ou change de statut, vous recevez un email et une notification dans votre espace.',
              icon: Bell,
            },
            {
              step: '4',
              title: 'Postulez sur le CROUS',
              desc: 'Un clic vous redirige directement sur la fiche officielle pour finaliser votre dossier.',
              icon: ExternalLink,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-black text-base mb-4">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SEO City Directory links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-100 rounded-3xl p-6 sm:p-8 border border-slate-200">
          <h3 className="text-lg font-black text-slate-900 mb-4">
            Guides et alertes CROUS par ville universitaire
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {[
              { name: 'Amiens (Picardie)', slug: 'amiens' },
              { name: 'Lille (Nord)', slug: 'lille' },
              { name: 'Paris (Île-de-France)', slug: 'paris' },
              { name: 'Lyon (Rhône)', slug: 'lyon' },
              { name: 'Marseille (PACA)', slug: 'marseille' },
            ].map((city) => (
              <Link
                key={city.slug}
                to={`/crous/${city.slug}`}
                className="p-3 bg-white rounded-2xl border border-slate-200 hover:border-blue-600 text-xs font-semibold text-slate-800 hover:text-blue-600 transition flex items-center justify-between"
              >
                <span>{city.name}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
