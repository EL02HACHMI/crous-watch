import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  ExternalLink,
  CheckCircle2,
  FileText,
  Globe,
  RefreshCw,
  Terminal,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { CITIES_TAXONOMY, HOUSING_TYPES } from '../seo/data/taxonomy.ts';

export const AdminSeoPage: React.FC = () => {
  const [auditData, setAuditData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState('amiens');
  const [selectedType, setSelectedType] = useState('studio');
  const [previewContent, setPreviewContent] = useState<any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const fetchAudit = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/seo/audit');
      if (res.ok) {
        const data = await res.json();
        setAuditData(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudit();
  }, []);

  const handlePreview = async () => {
    setPreviewLoading(true);
    try {
      const res = await fetch(`/api/seo/content?city=${selectedCity}&type=${selectedType}`);
      if (res.ok) {
        const data = await res.json();
        setPreviewContent(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setPreviewLoading(false);
    }
  };

  useEffect(() => {
    handlePreview();
  }, [selectedCity, selectedType]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Centre d'Ingénierie SEO & pSEO
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Tableau de Bord SEO & Indexation
          </h1>
          <p className="text-xs text-slate-500">
            Audit de l'architecture programmatic SEO, sitemaps XML intelligents et qualité du maillage interne.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Globe className="w-3.5 h-3.5 text-blue-600" /> Voir sitemap.xml <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" /> Voir robots.txt <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Pages Indexables
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {auditData?.totalIndexablePages || 0}
          </span>
          <span className="text-[11px] text-emerald-600 font-semibold">100% Qualifiées</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Tier 1 (Villes Pôles)
          </span>
          <span className="text-2xl font-black text-blue-600 mt-1 block">
            {auditData?.breakdown?.tier1Cities || 0}
          </span>
          <span className="text-[11px] text-slate-500">Hubs académiques majeurs</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Tier 2 (Types)
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {auditData?.breakdown?.tier2HousingTypes || 0}
          </span>
          <span className="text-[11px] text-slate-500">Studios, chambres, T1</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Tier 3 (Long-Tail)
          </span>
          <span className="text-2xl font-black text-indigo-600 mt-1 block">
            {auditData?.breakdown?.tier3LongTail || 0}
          </span>
          <span className="text-[11px] text-slate-500">Prix & Intentions ciblées</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Tier 4 (Résidences)
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {auditData?.breakdown?.tier4Residences || 0}
          </span>
          <span className="text-[11px] text-slate-500">Fiches individuelles</span>
        </div>
      </div>

      {/* Sitemaps Registry */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-600" /> Architecture des Sitemaps XML Découpés
          </h2>
          <span className="text-xs text-slate-500">
            Dernière mise à jour : <strong>{auditData?.lastGenerated || '2026-09-25'}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {auditData?.sitemaps?.map((sm: any) => (
            <a
              key={sm.name}
              href={sm.path}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-500 transition flex items-center justify-between text-xs"
            >
              <div>
                <span className="font-bold text-slate-900 block">{sm.name}</span>
                <span className="text-slate-500 text-[11px]">
                  {sm.type === 'index' ? 'Sitemap Index' : `${sm.count} URLs indexables`}
                </span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
            </a>
          ))}
        </div>
      </div>

      {/* Live SEO Page Preview & Quality Gate Inspector */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" /> Simulateur de Rendu pSEO & Quality Gate
            </h2>
            <p className="text-xs text-slate-500">
              Vérifiez le H1, les balises de titre, la méta-description et le balisage Schema.org en temps réel.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white"
            >
              {CITIES_TAXONOMY.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white"
            >
              <option value="">Tous types</option>
              {HOUSING_TYPES.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {previewLoading ? (
          <div className="p-8 text-center text-xs text-slate-400">Génération du modèle...</div>
        ) : previewContent ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Balise &lt;H1&gt; unique :</span>
                  <span className="font-bold text-slate-900 text-sm">{previewContent.h1}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Balise &lt;Title&gt; :</span>
                  <span className="font-semibold text-blue-700">{previewContent.pageTitle}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Meta Description :</span>
                  <span className="text-slate-600">{previewContent.metaDescription}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">URL Canonique :</span>
                  <span className="text-slate-500 font-mono text-[11px]">{previewContent.canonicalUrl}</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Quality Gate Evaluation :</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md mt-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Tier {previewContent.evaluation?.tier} • {previewContent.evaluation?.searchIntent}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Balisage Schema.org intégré :</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-[10px] font-semibold">BreadcrumbList</span>
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-[10px] font-semibold">FAQPage</span>
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-[10px] font-semibold">Place / GeoCoordinates</span>
                  </div>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase text-[10px] block">Maillage interne contextualisé :</span>
                  <span className="text-slate-700">{previewContent.internalLinks?.length || 0} liens profonds générés</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Link
                to={`/logement-crous/${selectedCity}${selectedType ? '/' + selectedType : ''}`}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
              >
                Ouvrir la page en direct <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
