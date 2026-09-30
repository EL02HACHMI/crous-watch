import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Clock3, Radio } from 'lucide-react';

type SourceStatus = {
    id: string;
    name: string;
    status: 'ACTIVE' | 'DEGRADED' | 'FAILED' | 'DISABLED';
    lastRunAt?: string;
    lastSuccessAt?: string;
    offersFound?: number;
    error?: string;
};

const statusStyles: Record<SourceStatus['status'], { label: string; className: string }> = {
    ACTIVE: { label: 'Active', className: 'bg-emerald-50 text-emerald-700' },
    DEGRADED: { label: 'À vérifier', className: 'bg-amber-50 text-amber-700' },
    FAILED: { label: 'En échec', className: 'bg-red-50 text-red-700' },
    DISABLED: { label: 'Désactivée', className: 'bg-slate-100 text-slate-600' },
};

export const SourcesPage: React.FC = () => {
    const [sources, setSources] = useState<SourceStatus[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/sources')
            .then(async (response) => {
                if (!response.ok) throw new Error('Impossible de charger les sources.');
                return response.json();
            })
            .then((data) => setSources(data.sources || []))
            .catch((reason) => setError(reason.message));
    }, []);

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20 space-y-10">
            <section className="max-w-2xl space-y-4">
                <p className="text-sm font-bold uppercase tracking-[0.18em] text-teal-700">Transparence CROUS</p>
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-950">Source CROUS surveillée</h1>
                <p className="text-lg text-slate-600 leading-relaxed">Veilleo V1 surveille uniquement le portail officiel CROUS. Chaque logement conserve son lien exact vers trouverunlogement.lescrous.fr.</p>
            </section>

            {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
            <section className="grid gap-4">
                {sources.map((source) => {
                    const style = statusStyles[source.status];
                    return (
                        <article key={source.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-sm">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center"><Radio className="w-5 h-5" /></div>
                                <div><h2 className="font-bold text-slate-950">{source.name}</h2><p className="text-sm text-slate-500">Source officielle CROUS : {source.id}</p></div>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold ${style.className}`}><Activity className="w-3.5 h-3.5" />{style.label}</span>
                                {source.offersFound !== undefined && <span className="text-slate-600">{source.offersFound} offres au dernier passage</span>}
                                {source.lastSuccessAt && <span className="inline-flex items-center gap-1 text-slate-500"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />{new Date(source.lastSuccessAt).toLocaleTimeString('fr-FR')}</span>}
                            </div>
                            {source.error && <p className="text-xs text-red-700 sm:max-w-xs inline-flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5 shrink-0" />{source.error}</p>}
                        </article>
                    );
                })}
                {!error && sources.length === 0 && <div className="text-sm text-slate-500 inline-flex items-center gap-2"><Clock3 className="w-4 h-4" />Chargement des sources...</div>}
            </section>
        </div>
    );
};
