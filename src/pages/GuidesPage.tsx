import React from 'react';
import { BookOpen, Calendar, HelpCircle, CheckCircle2, ExternalLink, ShieldCheck } from 'lucide-react';

export const GuidesPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Title */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
          <BookOpen className="w-3.5 h-3.5" /> Guides Pratiques & Conseils Étudiants
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Tout savoir pour obtenir un logement CROUS
        </h1>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          Conseils, calendrier officiel et astuces pour maximiser vos chances lors des phases d'attribution.
        </p>
      </div>

      {/* Article 1: How it works & Complementary phase */}
      <article className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
          <Calendar className="w-4 h-4" /> Guide N°1 • Les Phases d'Attribution
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Comment fonctionne la phase complémentaire sur TrouverUnLogement ?
        </h2>
        <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
          <p>
            Chaque année, la recherche de logement Crous se découpe en deux temps fondamentaux :
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>La phase principale (mai - juin) :</strong> Réservée aux étudiants ayant constitué un
              Dossier Social Étudiant (DSE). L'attribution se fait selon les critères sociaux (échelons de bourse).
            </li>
            <li>
              <strong>La phase complémentaire (dès début juillet) :</strong> Tous les logements qui n'ont pas trouvé
              preneur ou dont les attributions ont fait l'objet d'un désistement sont remis en ligne sur le portail
              <em> trouverunlogement.lescrous.fr</em>.
            </li>
          </ul>
          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-blue-900 text-xs">
            <strong>Règle d'or en phase complémentaire :</strong> La règle du <em>premier arrivé, premier servi</em>{' '}
            s'applique souvent pour bloquer un logement. C'est précisément pour cela que la surveillance automatisée
            avec <strong>CROUS Watch</strong> vous donne un avantage décisif.
          </div>
        </div>
      </article>

      {/* Article 2: 5 tips to maximize chances */}
      <article className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 uppercase tracking-wider">
          <CheckCircle2 className="w-4 h-4" /> Guide N°2 • Stratégie & Réactivité
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          4 conseils pour maximiser ses chances d'obtenir une chambre
        </h2>
        <div className="space-y-4 text-xs sm:text-sm text-slate-600">
          <div className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <div>
              <h3 className="font-bold text-slate-900">Ayez vos pièces justificatives prêtes en PDF</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Certificat de scolarité ou attestation Parcoursup/MonMaster, pièce d'identité et garant (Garantie Visale
                activée à l'avance).
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <div>
              <h3 className="font-bold text-slate-900">Activez les notifications push et email</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Un logement qui se libère à Amiens ou Lille le matin peut être pourvu en moins de 10 minutes.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <div>
              <h3 className="font-bold text-slate-900">Élargissez légèrement le périmètre géographique</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Certaines résidences situées sur les campus périphériques (ex: Le Thil à Amiens Campus Sud) sont
                directement desservies par les bus à haut niveau de service.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              4
            </span>
            <div>
              <h3 className="font-bold text-slate-900">Utilisez la Garantie Visale gratuite d'Action Logement</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Elle est acceptée à 100% par tous les Crous de France et dispense de fournir un garant physique familial.
              </p>
            </div>
          </div>
        </div>
      </article>

      {/* Official Links Reminder */}
      <div className="p-5 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <span className="text-xs text-blue-400 font-semibold uppercase tracking-wider">
            Portail National Officiel
          </span>
          <h4 className="font-bold text-sm">Prêt à candidater sur TrouverUnLogement ?</h4>
        </div>
        <a
          href="https://trouverunlogement.lescrous.fr"
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-2 shrink-0 shadow"
        >
          Accéder au site officiel <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
