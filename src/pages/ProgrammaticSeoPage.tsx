import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Bell,
  ArrowRight,
  ExternalLink,
  Building,
  CheckCircle2,
  ChevronDown,
  Info,
  Euro,
  Maximize2,
  Sparkles,
  School,
  Compass,
} from 'lucide-react';
import { ContentEngine, SeoPageContent } from '../seo/contentEngine.ts';
import { HousingCard, HousingOfferItem } from '../components/HousingCard.tsx';

interface ProgrammaticSeoPageProps {
  onOpenNewAlert: (initial?: any) => void;
  onOpenOfferDetails: (offer: HousingOfferItem) => void;
}

export const ProgrammaticSeoPage: React.FC<ProgrammaticSeoPageProps> = ({
  onOpenNewAlert,
  onOpenOfferDetails,
}) => {
  const { city: cityParam, type: typeParam, modifier: modifierParam } = useParams<{
    city: string;
    type?: string;
    modifier?: string;
  }>();

  const [pageData, setPageData] = useState<SeoPageContent | null>(null);
  const [matchedOffers, setMatchedOffers] = useState<HousingOfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://crous-watch.fr';
    const content = ContentEngine.buildPageContent(
      origin,
      cityParam || 'amiens',
      typeParam,
      modifierParam
    );

    if (content) {
      setPageData(content);

      // Update document title, meta tags, and canonical
      document.title = content.pageTitle;

      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', content.metaDescription);

      // Canonical link
      let linkCanonical = document.querySelector('link[rel="canonical"]');
      if (!linkCanonical) {
        linkCanonical = document.createElement('link');
        linkCanonical.setAttribute('rel', 'canonical');
        document.head.appendChild(linkCanonical);
      }
      linkCanonical.setAttribute('href', content.canonicalUrl);

      // Fetch actual offers matching this city & filters
      const fetchRealOffers = async () => {
        setLoading(true);
        try {
          const params = new URLSearchParams();
          params.set('city', content.city.name);
          if (content.housingType && content.housingType.slug !== 'logement-etudiant') {
            params.set('accommodationType', content.housingType.slug);
          }
          if (content.priceIntent) {
            params.set('maxPrice', String(content.priceIntent.maxPrice));
          }

          const res = await fetch(`/api/offers?${params.toString()}`);
          if (res.ok) {
            const data = await res.json();
            setMatchedOffers(data);
          }
        } catch (e) {
          console.error('Failed to load SEO offers:', e);
        } finally {
          setLoading(false);
        }
      };

      fetchRealOffers();
    }
  }, [cityParam, typeParam, modifierParam]);

  if (!pageData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-black text-slate-900">Page non trouvée</h1>
        <p className="text-xs text-slate-500">
          La ville ou la catégorie demandée n'est pas répertoriée dans notre annuaire CROUS.
        </p>
        <Link
          to="/crous"
          className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs"
        >
          Retour aux logements CROUS
        </Link>
      </div>
    );
  }

  const { city, housingType, priceIntent, modifier } = pageData;

  const handleCreateAlert = () => {
    onOpenNewAlert({
      city: city.name,
      maxPrice: priceIntent ? priceIntent.maxPrice : 450,
      minSurface: housingType ? housingType.minTypicalSurface : 15,
      accommodationTypes: housingType ? [housingType.slug] : ['studio', 'chambre'],
    });
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Schema.org JSON-LD structured data */}
      {pageData.structuredDataJsonLd.map((schemaObj, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaObj) }}
        />
      ))}

      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <nav className="flex items-center gap-2 text-xs text-slate-500 overflow-x-auto whitespace-nowrap">
          {pageData.breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.path}>
              {idx > 0 && <span className="text-slate-300">/</span>}
              {idx === pageData.breadcrumbs.length - 1 ? (
                <span className="font-semibold text-slate-800">{crumb.name}</span>
              ) : (
                <Link to={crumb.path} className="hover:text-blue-600 transition">
                  {crumb.name}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Hero Header Section with Single H1 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {city.region} • {city.academy}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {pageData.h1}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            {pageData.introParagraph}
          </p>

          {/* Quick Metrics Bar */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Loyer indicatif</span>
              <span className="text-sm font-bold text-white mt-0.5 block">{city.averagePriceRange}</span>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Étudiants dans l'académie</span>
              <span className="text-sm font-bold text-white mt-0.5 block">{city.studentPopulation.toLocaleString('fr-FR')}</span>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Centre de rattachement</span>
              <span className="text-sm font-bold text-white mt-0.5 block truncate">{city.crousCenter}</span>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Surveillance active</span>
              <span className="text-sm font-bold text-emerald-400 mt-0.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> 24h/24 en direct
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-wrap items-center gap-3">
            <button
              onClick={handleCreateAlert}
              className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition flex items-center gap-2"
            >
              <Bell className="w-4 h-4" /> Créer une alerte pour cette recherche
            </button>
            <a
              href={city.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition flex items-center gap-1.5"
            >
              Portail officiel Crous <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Real Inventory Status Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
              <Building className="w-6 h-6 text-blue-600" />
              Disponibilités détectées à {city.name}
            </h2>
            <p className="text-xs text-slate-500">
              Résultats instantanés du scraper sur trouverunlogement.lescrous.fr
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 self-start sm:self-auto">
            {matchedOffers.length > 0
              ? `${matchedOffers.length} offre(s) détectée(s)`
              : '0 disponibilité en ligne actuellement'}
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            Vérification des disponibilités en cours...
          </div>
        ) : matchedOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {matchedOffers.map((offer) => (
              <HousingCard
                key={offer.id}
                offer={offer}
                onOpenDetails={onOpenOfferDetails}
                onCreateSimilarAlert={handleCreateAlert}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-3">
            <Info className="w-10 h-10 text-blue-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">
              Aucun logement n'est actuellement affiché libre pour ces critères à {city.name}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Sur la plateforme CROUS, les logements libérés par désistement sont remis en ligne de manière
              imprévisible et réservés très vite. Activez une alerte pour être prévenu dès qu'un créneau s'ouvre !
            </p>
            <button
              onClick={handleCreateAlert}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-sm"
            >
              Être averti dès la prochaine disponibilité
            </button>
          </div>
        )}
      </section>

      {/* Known Top Residences in this City */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Building className="w-5 h-5 text-blue-600" />
            Résidences universitaires majeures à {city.name}
          </h2>
          <p className="text-xs text-slate-500">
            Résidences conventionnées bénéficiant des APL et gérées par le {city.crousCenter}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {city.topResidences.map((residence) => (
            <div
              key={residence.slug}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-3 hover:border-blue-400 transition"
            >
              <div>
                <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">
                  Dès {residence.priceFrom} € / mois
                </span>
                <h3 className="font-bold text-slate-900 text-sm mt-1">{residence.name}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{residence.address}</span>
                </p>

                <div className="flex flex-wrap gap-1 mt-2.5">
                  {residence.types.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700 uppercase"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <Link
                to={`/residences/${city.slug}/${residence.slug}`}
                className="pt-2 text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 border-t border-slate-100"
              >
                Fiche détaillée <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Local Campus & University Guide Context */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-100 rounded-3xl p-6 sm:p-8 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <School className="w-4 h-4 text-blue-600" /> Établissements & Universités
            </h3>
            <ul className="space-y-1 text-xs text-slate-600">
              {city.universities.map((u, i) => (
                <li key={i} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{u}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-blue-600" /> Quartiers & Secteurs Clés
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {city.keyDistricts.map((d, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 font-medium"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" /> Conseil Logement Veilleo
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed bg-white p-3.5 rounded-2xl border border-slate-200">
              {city.localTip}
            </p>
          </div>
        </div>
      </section>

      {/* Dynamic Contextual FAQ with Schema.org FAQPage compliance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            Foire aux questions – Logement CROUS à {city.name}
          </h2>
          <p className="text-xs text-slate-500">
            Informations pratiques sur la vie étudiante, les bourses et les démarches de réservation
          </p>
        </div>

        <div className="space-y-3">
          {pageData.faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
            >
              <button
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                className="w-full p-4 sm:p-5 text-left font-bold text-sm text-slate-900 flex items-center justify-between gap-4 hover:bg-slate-50 transition"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    openFaqIndex === idx ? 'rotate-180 text-blue-600' : ''
                  }`}
                />
              </button>
              {openFaqIndex === idx && (
                <div className="px-4 sm:px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Internal Linking Matrix */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Recherches associées et maillage régional
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {pageData.internalLinks.map((link, idx) => (
            <Link
              key={idx}
              to={link.path}
              className="p-3.5 bg-white rounded-2xl border border-slate-200 hover:border-blue-600 hover:shadow-xs transition group flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                  {link.tag}
                </span>
                <h4 className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition mt-0.5">
                  {link.title}
                </h4>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{link.description}</p>
              </div>
              <span className="text-[11px] font-semibold text-blue-600 flex items-center gap-1 mt-2">
                Consulter <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
