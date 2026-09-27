import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ExternalLink, AlertCircle, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-12 pb-16 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Important Disclaimer Card */}
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 mb-10">
          <div className="flex items-start gap-3.5">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <span className="font-bold text-white block">
                Mentions légales & Indépendance du service :
              </span>
              <p>
                <strong>CROUS Watch</strong> est un service tiers et totalement indépendant destiné à aider
                les étudiants à surveiller les disponibilités de logements universitaires. Nous ne sommes ni
                affiliés, ni mandatés par le Centre National des Œuvres Universitaires et Scolaires (CNOUS) ou
                les CROUS régionaux.
              </p>
              <p className="text-slate-400">
                Aucune réservation, attribution ou transaction financière n'est effectuée sur ce site. Les
                étudiants sont systématiquement redirigés vers le portail officiel{' '}
                <a
                  href="https://trouverunlogement.lescrous.fr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 underline inline-flex items-center gap-0.5 hover:text-blue-300"
                >
                  trouverunlogement.lescrous.fr <ExternalLink className="w-3 h-3" />
                </a>{' '}
                pour déposer leur dossier et formuler leurs vœux de logement.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Brand col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                C
              </div>
              <span className="text-xl font-bold text-white">
                CROUS<span className="text-blue-500">Watch</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              L'outil d'alerte instantanée des logements étudiants en résidence Crous pour ne plus jamais
              passer à côté d'une chambre ou d'un studio libéré.
            </p>
          </div>

          {/* Villes rapides */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Villes surveillées
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/logement-crous/amiens" className="hover:text-blue-400 transition">
                  Logement CROUS Amiens (80000)
                </Link>
              </li>
              <li>
                <Link to="/logement-crous/lille" className="hover:text-blue-400 transition">
                  Logement CROUS Lille (59000)
                </Link>
              </li>
              <li>
                <Link to="/logement-crous/paris" className="hover:text-blue-400 transition">
                  Logement CROUS Paris & Île-de-France
                </Link>
              </li>
              <li>
                <Link to="/logement-crous/lyon" className="hover:text-blue-400 transition">
                  Logement CROUS Lyon (69000)
                </Link>
              </li>
              <li>
                <Link to="/offers" className="text-blue-400 hover:text-blue-300 font-medium">
                  → Voir toutes les villes
                </Link>
              </li>
            </ul>
          </div>

          {/* Guides & Conseils */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Guides étudiants
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/guides" className="hover:text-blue-400 transition">
                  Comment obtenir un logement CROUS ?
                </Link>
              </li>
              <li>
                <Link to="/guides" className="hover:text-blue-400 transition">
                  Calendrier et phase complémentaire
                </Link>
              </li>
              <li>
                <Link to="/guides" className="hover:text-blue-400 transition">
                  Dossier Social Étudiant (DSE)
                </Link>
              </li>
              <li>
                <Link to="/guides" className="hover:text-blue-400 transition">
                  Aides au logement (APL / CAF)
                </Link>
              </li>
            </ul>
          </div>

          {/* Liens officiels & SEO */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Indexation & Portails
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://trouverunlogement.lescrous.fr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-400 flex items-center gap-1"
                >
                  TrouverUnLogement Crous <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <Link to="/guides/google-search-console" className="hover:text-blue-400 transition">
                  Guide Google Search Console
                </Link>
              </li>
              <li>
                <a href="/sitemap.xml" target="_blank" className="hover:text-blue-400 transition">
                  Sitemap XML (Index)
                </a>
              </li>
              <li>
                <Link to="/admin/seo" className="hover:text-blue-400 text-slate-400 transition">
                  Audit SEO Technique
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} CROUS Watch. Fait avec rigueur pour simplifier la vie des étudiants.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Données chiffrées & respect de la vie privée
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
