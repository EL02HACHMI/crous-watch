import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Globe, CheckCircle2, FileText, ArrowRight, ShieldCheck, ExternalLink } from 'lucide-react';

export const GscGuidePage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10 pb-16">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
          <Search className="w-3.5 h-3.5" /> Guide Technique & Référencement
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Guide d'Indexation Google Search Console pour CROUS Watch
        </h1>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          Protocoles pas à pas pour valider la propriété, soumettre les sitemaps et auditer les performances organiques.
        </p>
      </div>

      {/* 9 Steps List */}
      <div className="space-y-4">
        {[
          {
            step: 1,
            title: 'Ajout de la propriété sur Google Search Console',
            desc: "Accédez à Google Search Console et choisissez la méthode 'Préfixe de l'URL' ou 'Domaine' pour enregistrer le nom d'hôte de l'application.",
          },
          {
            step: 2,
            title: 'Vérification de la propriété',
            desc: "Utilisez la balise HTML meta dans index.html ou déposez le fichier de vérification à la racine, ou confirmez via l'enregistrement DNS TXT.",
          },
          {
            step: 3,
            title: 'Soumission du sitemap index (/sitemap.xml)',
            desc: "Rendez-vous dans la section 'Sitemaps' de la console et soumettez l'URL /sitemap.xml. Elle distribue automatiquement les sous-sitemaps (cities, housing-types, long-tail, residences, guides).",
          },
          {
            step: 4,
            title: 'Surveillance de la couverture d’indexation',
            desc: "Vérifiez que toutes les URLs envoyées sont répertoriées avec le statut 'Valide' (indexée) et qu'aucune redirection ou erreur 404/500 n'est signalée.",
          },
          {
            step: 5,
            title: 'Inspection des URLs & test en direct',
            desc: "Utilisez l'outil d'inspection pour prévisualiser le rendu Googlebot, valider les balises canoniques absolues et inspecter la validité des microdonnées Schema.org.",
          },
          {
            step: 6,
            title: 'Analyse des requêtes de recherche (Queries)',
            desc: "Suivez les positions pour les mots-clés stratégiques : 'logement CROUS Amiens', 'studio CROUS Lille pas cher', 'logement CROUS Paris moins de 600 euros'.",
          },
          {
            step: 7,
            title: 'Surveillance des impressions et de la visibilité',
            desc: "Analysez la progression des impressions globales par ville et par type de logement pour identifier les académies à fort potentiel de croissance.",
          },
          {
            step: 8,
            title: 'Optimisation du CTR (Taux de Clic)',
            desc: "Vérifiez que les balises de titre (Title) et méta-descriptions générées par le ContentEngine captent l'attention des étudiants en recherche urgente.",
          },
          {
            step: 9,
            title: 'Suivi de la position moyenne',
            desc: "Surveillez l'impact du maillage interne et de la fraîcheur des données pour hisser les pages stratégiques dans le Top 3 Google.",
          },
        ].map((item) => (
          <div
            key={item.step}
            className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-start gap-4"
          >
            <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black text-xs flex items-center justify-center shrink-0">
              {item.step}
            </span>
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sitemaps Direct Links Card */}
      <div className="p-6 rounded-3xl bg-slate-900 text-white space-y-4">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Globe className="w-5 h-5 text-blue-400" /> Sitemaps prêts pour la soumission
        </h3>
        <p className="text-xs text-slate-300">
          Votre sitemap index est accessible publiquement et validé selon le protocole Sitemaps.org :
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            /sitemap.xml (Index) <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            /robots.txt <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
