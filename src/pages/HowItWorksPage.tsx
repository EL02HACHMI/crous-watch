import React from 'react';
import { Bell, Check, Search, ShieldCheck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const steps = [
    { number: '01', icon: Search, title: 'Définissez vos critères', text: 'Ville, budget, surface et type de logement : vous choisissez ce qui compte vraiment.' },
    { number: '02', icon: ShieldCheck, title: 'Veilleo surveille le CROUS', text: 'Le service interroge la source officielle CROUS et conserve le lien exact de chaque logement.' },
    { number: '03', icon: Bell, title: 'Recevez une alerte utile', text: 'Lorsqu’un logement CROUS apparaît ou change, vous êtes prévenu avec un lien vers la fiche officielle.' },
];

export const HowItWorksPage: React.FC = () => (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 space-y-16">
        <section className="max-w-3xl space-y-5">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-teal-700">Comment ça marche</p>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-950">Votre recherche CROUS continue, même quand vous n’êtes pas là.</h1>
            <p className="text-lg text-slate-600 leading-relaxed">Configurez vos critères une fois. Veilleo surveille les logements CROUS et vous prévient lorsqu’une disponibilité correspond à votre recherche.</p>
        </section>
        <section className="grid md:grid-cols-3 gap-5">
            {steps.map(({ number, icon: Icon, title, text }) => (
                <article key={number} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-12"><span className="text-sm font-black text-teal-700">{number}</span><Icon className="w-5 h-5 text-teal-700" /></div>
                    <h2 className="text-xl font-bold text-slate-950 mb-3">{title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
                </article>
            ))}
        </section>
        <section className="bg-slate-950 rounded-2xl p-7 sm:p-10 text-white flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
            <div><p className="text-teal-300 text-sm font-bold mb-2">Une promesse simple</p><h2 className="text-2xl font-bold">Voici ce que je cherche. Prévenez-moi dès que ça apparaît.</h2></div>
            <Link to="/crous" className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-400 text-slate-950 font-bold hover:bg-teal-300 transition">Voir les logements CROUS <ArrowRight className="w-4 h-4" /></Link>
        </section>
        <section className="grid sm:grid-cols-3 gap-4 text-sm text-slate-600">
            {['Source officielle CROUS', 'Pas de réservation automatisée', 'Alertes dédoublonnées'].map((item) => <div key={item} className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-600" />{item}</div>)}
        </section>
    </div>
);
