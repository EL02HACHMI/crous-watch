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
  const [searchCity, setSearchCity] = useState('Amiens');
  const [previewOffers, setPreviewOffers] = useState<HousingOfferItem[]>([]);
  const [loadingOffers, setLoadingOffers] = useState(false);

  // Fetch initial sample offers
  React.useEffect(() => {
    const fetchSamples = async () => {
      setLoadingOffers(true);
      try {
        const res = await fetch('/api/offers?city=Amiens');
        if (res.ok) {
          const data = await res.json();
          setPreviewOffers(data.slice(0, 3));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingOffers(false);
      }
    };
    fetchSamples();
  }, []);

  const handleStartSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/offers?city=${encodeURIComponent(searchCity)}`);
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
        {/* Soft background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-400/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Fini de rafraîchir le site Crous toutes les 5 minutes</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
            Ne ratez plus un logement <span className="text-blue-600 underline decoration-blue-200 decoration-wavy decoration-2">CROUS</span>.
          </h1>

          <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Surveillez automatiquement les résidences universitaires qui vous intéressent et recevez une
            alerte instantanée dès qu'une chambre ou un studio correspond à vos critères.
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
                <Search className="w-4 h-4" /> Voir les offres
              </button>

              <button
                type="button"
                onClick={handleCreateAlertClick}
                className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition flex items-center justify-center gap-2 shadow-md shadow-blue-500/25"
              >
                <Bell className="w-4 h-4" /> Créer mon alerte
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
                    navigate(`/offers?city=${encodeURIComponent(city.replace(/\s*\(\d+\)/, ''))}`);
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
              <span>Redirection officielle Crous</span>
            </div>
          </div>
        </div>
      </section>

      {/* Concrete Example Showcase (Highlighting Amiens 80000 as in user prompt) */}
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
              Sur le portail officiel, les logements s'envolent en quelques minutes. CROUS Watch scrute en continu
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
              <span>Dernière vérification du scraper : il y a 2 minutes • Données synchronisées</span>
            </div>
            <Link
              to="/offers?city=Amiens"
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
            Comment fonctionne CROUS Watch ?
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
              title: 'Le robot surveille',
              desc: 'Notre worker interroge régulièrement le site officiel trouverunlogement.lescrous.fr.',
              icon: Zap,
            },
            {
              step: '3',
              title: 'Recevez la notification',
              desc: 'Dès qu’une offre éligible est libérée ou change de statut, vous recevez un email et une alerte push.',
              icon: Bell,
            },
            {
              step: '4',
              title: 'Postulez sur le Crous',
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
            Guides & Alertes par académie et ville universitaire :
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
                to={`/logement-crous/${city.slug}`}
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
