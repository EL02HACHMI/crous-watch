import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Bell,
  ArrowRight,
  Shield,
  HelpCircle,
  ExternalLink,
  Building,
  CheckCircle2,
} from 'lucide-react';
import { HousingCard, HousingOfferItem } from '../components/HousingCard.tsx';

interface CitySeoData {
  name: string;
  postalCode: string;
  region: string;
  crousName: string;
  averagePrice: string;
  description: string;
  residences: string[];
  faq: { q: string; a: string }[];
}

const cityDataMap: Record<string, CitySeoData> = {
  amiens: {
    name: 'Amiens',
    postalCode: '80000',
    region: 'Hauts-de-France (Picardie)',
    crousName: "Crous d'Amiens - Picardie",
    averagePrice: '310 € à 420 €',
    description:
      'Avec plus de 32 000 étudiants inscrits à l’UPJV et dans les grandes écoles amiénoises, la demande de logements en résidence universitaire à Amiens est particulièrement tendue. Les résidences Castillon (centre historique Saint-Leu), Bailly et Le Thil (Campus Sud) font partie des plus recherchées.',
    residences: [
      'Résidence Castillon (Saint-Leu)',
      'Résidence du Bailly (Général Frère)',
      'Résidence Le Thil (Campus Sud)',
      'Résidence Simone Veil (Français Libres)',
      'Résidence Saint-Leu (Centre)',
    ],
    faq: [
      {
        q: 'Quand les logements CROUS d’Amiens sont-ils attribués ?',
        a: 'La phase principale du DSE se déroule jusqu’en juin/juillet. Dès le mois de juillet et tout au long de l’année universitaire, la phase complémentaire sur TrouverUnLogement ouvre les logements restants ou remis en jeu par les désistements.',
      },
      {
        q: 'Comment être prévenu immédiatement d’un logement libéré à Amiens ?',
        a: 'En configurant une alerte sur CROUS Watch. Notre robot surveille TrouverUnLogement Crous Amiens (80000) et vous envoie une notification avec le lien officiel dès qu’une chambre ou un studio est disponible.',
      },
      {
        q: 'Les résidences d’Amiens sont-elles éligibles aux APL ?',
        a: 'Oui, la totalité des résidences Crous conventionnées à Amiens ouvre droit à l’APL de la CAF dès le premier mois.',
      },
    ],
  },
  lille: {
    name: 'Lille',
    postalCode: '59000',
    region: 'Hauts-de-France',
    crousName: 'Crous de Lille Nord-Pas-de-Calais',
    averagePrice: '320 € à 450 €',
    description:
      'Métropole étudiante majeure accueillant plus de 120 000 étudiants entre Lille Centre, Villeneuve d’Ascq et Roubaix. Les résidences Crous Châteaubriand, Gustave Delory et Galois offrent des studios et chambres à loyer modéré.',
    residences: [
      'Résidence Châteaubriand (Lille Centre)',
      'Résidence Gustave Delory (Cité Scientifique)',
      'Résidence Galois (Villeneuve d’Ascq)',
      'Résidence Brequerecque',
    ],
    faq: [
      {
        q: 'Quel est le loyer moyen d’un studio Crous à Lille ?',
        a: 'Un studio individuel meublé avec sanitaires et kitchenette oscille entre 340 € et 435 € charges comprises (chauffage, eau, wifi eduroam inclus).',
      },
      {
        q: 'Comment maximiser ses chances pour la phase complémentaire à Lille ?',
        a: 'Les logements se réservent en quelques dizaines de secondes dès leur mise en ligne le matin et en début d’après-midi. L’alerte automatique est indispensable pour réagir immédiatement.',
      },
    ],
  },
  paris: {
    name: 'Paris',
    postalCode: '75000',
    region: 'Île-de-France',
    crousName: 'Crous de Paris & Île-de-France',
    averagePrice: '420 € à 580 €',
    description:
      'Le parc locatif universitaire parisien est l’un des plus convoités d’Europe. Les logements en résidence Crous permettent de se loger à Paris intra-muros ou en proche banlieue à des tarifs très inférieurs au marché privé.',
    residences: [
      'Résidence Poissonniers (Paris 18e)',
      'Résidence Jean Zay (Antony / RER B)',
      'Résidence Francis de Pressensé (Saint-Denis)',
      'Résidence Cité Universitaire',
    ],
    faq: [
      {
        q: 'Puis-je avoir un logement Crous à Paris sans être boursier ?',
        a: 'Pendant la phase complémentaire (qui démarre début juillet), les logements restants ou remis en ligne sont ouverts à tous les étudiants inscrits, boursiers comme non-boursiers.',
      },
    ],
  },
};

interface SeoCityPageProps {
  onOpenNewAlert: () => void;
  onOpenOfferDetails: (offer: HousingOfferItem) => void;
}

export const SeoCityPage: React.FC<SeoCityPageProps> = ({
  onOpenNewAlert,
  onOpenOfferDetails,
}) => {
  const { city: cityParam } = useParams<{ city: string }>();
  const slug = (cityParam || 'amiens').toLowerCase();
  const cityInfo = cityDataMap[slug] || cityDataMap['amiens'];

  const [cityOffers, setCityOffers] = useState<HousingOfferItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Dynamic SEO update
    document.title = `Logement CROUS ${cityInfo.name} (${cityInfo.postalCode}) – Alertes et Disponibilités | CROUS Watch`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `Trouvez un logement CROUS à ${cityInfo.name} (${cityInfo.postalCode}). Chambres et studios dès ${cityInfo.averagePrice}. Recevez une alerte dès qu'une chambre se libère.`
      );
    }

    const fetchCityOffers = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/offers?city=${encodeURIComponent(cityInfo.name)}`);
        if (res.ok) {
          const data = await res.json();
          setCityOffers(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchCityOffers();
  }, [slug, cityInfo]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* City Hero */}
      <div className="bg-gradient-to-r from-blue-900 to-slate-900 text-white rounded-3xl p-6 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
          <MapPin className="w-3.5 h-3.5" /> Guide & Veille en direct • {cityInfo.region}
        </div>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
          Logement CROUS à {cityInfo.name} ({cityInfo.postalCode})
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
          {cityInfo.description}
        </p>

        <div className="pt-4 flex flex-wrap items-center gap-4">
          <button
            onClick={onOpenNewAlert}
            className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition flex items-center gap-2"
          >
            <Bell className="w-4 h-4" /> Être alerté dès qu'un logement se libère à {cityInfo.name}
          </button>
          <a
            href={`https://trouverunlogement.lescrous.fr/tools/47/search?locationName=${encodeURIComponent(
              cityInfo.name + ' (' + cityInfo.postalCode + ')'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition flex items-center gap-1.5"
          >
            Portail officiel Crous <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Available listings for this city */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Résidences CROUS recensées à {cityInfo.name}
            </h2>
            <p className="text-xs text-slate-500">
              Surveillance continue des chambres et studios
            </p>
          </div>
          <Link
            to={`/offers?city=${encodeURIComponent(cityInfo.name)}`}
            className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
          >
            Filtrer ces offres <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cityOffers.map((offer) => (
            <HousingCard
              key={offer.id}
              offer={offer}
              onOpenDetails={onOpenOfferDetails}
              onCreateSimilarAlert={onOpenNewAlert}
            />
          ))}
        </div>
      </div>

      {/* Residences directory */}
      <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-4">
        <h3 className="text-lg font-black text-slate-900">
          Résidences universitaires majeures à {cityInfo.name} :
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {cityInfo.residences.map((r, i) => (
            <div
              key={i}
              className="p-3.5 bg-white rounded-2xl border border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-2"
            >
              <Building className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{r}</span>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Section with Schema FAQPage compatibility */}
      <div className="space-y-4">
        <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-blue-600" /> Foire aux questions – Logements CROUS à {cityInfo.name}
        </h3>
        <div className="space-y-3">
          {cityInfo.faq.map((item, i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
              <h4 className="font-bold text-sm text-slate-900">{item.q}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
