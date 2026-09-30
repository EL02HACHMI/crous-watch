import React, { useEffect, useState } from 'react';
import {
  X,
  Bell,
  MapPin,
  Euro,
  Maximize2,
  Home,
  Users,
  Accessibility,
  CheckCircle2,
  Mail,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface AlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAlertSaved: () => void;
  alertId?: number;
  initialValues?: {
    city?: string;
    residenceName?: string;
    maxPrice?: number;
    minSurface?: number;
    accommodationTypes?: string[];
    cohabitationTypes?: string[];
    accessibility?: boolean;
    keywords?: string[];
    notificationEmail?: boolean;
    notificationPush?: boolean;
  };
}

export const AlertModal: React.FC<AlertModalProps> = ({
  isOpen,
  onClose,
  onAlertSaved,
  alertId,
  initialValues,
}) => {
  const { user, token } = useAuth();

  const [city, setCity] = useState(initialValues?.city || 'Amiens');
  const [residenceName, setResidenceName] = useState(initialValues?.residenceName || '');
  const [maxPrice, setMaxPrice] = useState<number>(initialValues?.maxPrice || 450);
  const [minSurface, setMinSurface] = useState<number>(initialValues?.minSurface || 15);
  const [accommodationTypes, setAccommodationTypes] = useState<string[]>(
    initialValues?.accommodationTypes || ['studio', 'chambre', 't1']
  );
  const [cohabitationTypes, setCohabitationTypes] = useState<string[]>(
    initialValues?.cohabitationTypes || ['individuel']
  );
  const [accessibility, setAccessibility] = useState<boolean>(initialValues?.accessibility || false);
  const [keywords, setKeywords] = useState((initialValues?.keywords || []).join(', '));
  const [notificationEmail, setNotificationEmail] = useState<boolean>(initialValues?.notificationEmail !== false);
  const [notificationPush] = useState<boolean>(false);
  const [frequency, setFrequency] = useState<'standard' | 'premium'>('standard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [step, setStep] = useState<number>(1);

  useEffect(() => {
    if (!isOpen) return;
    setCity(initialValues?.city || 'Amiens');
    setResidenceName(initialValues?.residenceName || '');
    setMaxPrice(initialValues?.maxPrice || 450);
    setMinSurface(initialValues?.minSurface || 15);
    setAccommodationTypes(initialValues?.accommodationTypes || ['studio', 'chambre', 't1']);
    setCohabitationTypes(initialValues?.cohabitationTypes || ['individuel']);
    setAccessibility(initialValues?.accessibility || false);
    setKeywords((initialValues?.keywords || []).join(', '));
    setNotificationEmail(initialValues?.notificationEmail !== false);
    setError(null);
    setSuccessMsg(null);
  }, [initialValues, isOpen]);

  if (!isOpen) return null;

  const toggleAccommodation = (type: string) => {
    setAccommodationTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const toggleCohabitation = (type: string) => {
    setCohabitationTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const popularCities = ['Amiens', 'Lille', 'Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Veuillez vous connecter pour créer une alerte');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(alertId ? `/api/alerts/${alertId}` : '/api/alerts', {
        method: alertId ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: residenceName
            ? `Alerte ${residenceName} (${city})`
            : `Alerte CROUS ${city} (≤ ${maxPrice} €)`,
          city,
          residenceName: residenceName || undefined,
          maxPrice,
          minSurface,
          accommodationTypes,
          cohabitationTypes,
          accessibility,
          keywords: keywords.split(',').map((keyword) => keyword.trim()).filter(Boolean),
          notificationEmail,
          notificationPush: false,
          frequency,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erreur lors de la création');
      }

      onAlertSaved();
      setSuccessMsg(alertId ? 'Alerte modifiée avec succès.' : 'Alerte créée avec succès.');
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 flex flex-col relative animate-in fade-in zoom-in-95 duration-150 overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black">{alertId ? 'Modifier votre alerte CROUS' : 'Créer une alerte CROUS'}</h2>
              <p className="text-xs text-slate-400">
                Veilleo surveille les logements CROUS selon vos critères.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium border border-red-200">
              {error}
            </div>
          )}

          {/* Step 1: City & Residence */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-blue-600" /> 1. Où cherches-tu ?
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ex: Amiens, Lille, Paris..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm font-medium"
            />

            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-bold text-slate-800">Mots-clés facultatifs</label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="Ex: laverie, wifi, campus"
                maxLength={500}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            {/* Quick city suggestions */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {popularCities.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setCity(c)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition ${city.toLowerCase() === c.toLowerCase()
                    ? 'bg-blue-600 text-white border-blue-600 font-semibold'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Optional residence specific targeting */}
            <input
              type="text"
              value={residenceName}
              onChange={(e) => setResidenceName(e.target.value)}
              placeholder="Résidence spécifique (facultatif, ex: Résidence Castillon)"
              className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 placeholder:text-slate-400 mt-2"
            />
          </div>

          {/* Step 2 & 3: Price and Surface sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <Euro className="w-3.5 h-3.5 text-blue-600" /> Budget maximum
                </label>
                <span className="text-sm font-black text-blue-600">{maxPrice} €</span>
              </div>
              <input
                type="range"
                min="200"
                max="900"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <span className="text-[11px] text-slate-500">Charges locatives comprises</span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <Maximize2 className="w-3.5 h-3.5 text-blue-600" /> Surface minimum
                </label>
                <span className="text-sm font-black text-blue-600">{minSurface} m²</span>
              </div>
              <input
                type="range"
                min="9"
                max="45"
                step="1"
                value={minSurface}
                onChange={(e) => setMinSurface(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <span className="text-[11px] text-slate-500">Espace habitable privatif</span>
            </div>
          </div>

          {/* Step 4: Accommodation Type */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Home className="w-4 h-4 text-blue-600" /> Type de logement
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'chambre', label: 'Chambre' },
                { id: 'studio', label: 'Studio' },
                { id: 't1', label: 'T1' },
                { id: 't2', label: 'T2 / Coloc' },
              ].map((item) => {
                const isSelected = accommodationTypes.includes(item.id);
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => toggleAccommodation(item.id)}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${isSelected
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-600' : 'text-slate-300'
                        }`}
                    />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 5 & 6: Cohabitation & Accessibility */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-blue-600" /> Cohabitation
              </label>
              <div className="flex gap-2">
                {[
                  { id: 'individuel', label: 'Individuel' },
                  { id: 'colocation', label: 'Colocation' },
                ].map((cohab) => (
                  <button
                    type="button"
                    key={cohab.id}
                    onClick={() => toggleCohabitation(cohab.id)}
                    className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold border transition ${cohabitationTypes.includes(cohab.id)
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600'
                      }`}
                  >
                    {cohab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <Accessibility className="w-3.5 h-3.5 text-blue-600" /> Accessibilité PMR
              </label>
              <button
                type="button"
                onClick={() => setAccessibility(!accessibility)}
                className={`w-full py-1.5 px-3 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-1.5 ${accessibility
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-600'
                  }`}
              >
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${accessibility ? 'text-blue-600' : 'text-slate-300'}`}
                />
                Logement adapté PMR
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label htmlFor="alert-frequency" className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Fréquence de veille
            </label>
            <select
              id="alert-frequency"
              value={frequency}
              onChange={() => setFrequency('standard')}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50"
            >
              <option value="standard">Standard · cadence serveur configurée</option>
            </select>
            <p className="text-[11px] text-slate-500">La cadence exacte dépend du worker de production. Les options premium viendront plus tard.</p>
          </div>

          {/* Step 7: Notification channels */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-blue-600" /> Canaux d'alerte
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationEmail}
                  onChange={(e) => setNotificationEmail(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-800 block flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-500" /> Email instantané
                  </span>
                  <span className="text-[10px] text-slate-500">{user?.email || 'Votre email'}</span>
                </div>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 opacity-70">
                <input
                  type="checkbox"
                  checked={false}
                  disabled
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                <div>
                  <span className="text-xs font-bold text-slate-800 block flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5 text-slate-500" /> Push navigateur
                  </span>
                  <span className="text-[10px] text-slate-500">Bientôt disponible</span>
                </div>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 disabled:opacity-50 transition flex items-center gap-2"
            >
              {loading ? (
                alertId ? 'Modification en cours...' : 'Création en cours...'
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> {alertId ? 'Enregistrer les modifications' : 'Activer la surveillance CROUS'}
                </>
              )}
            </button>
          </div>
          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
              {successMsg} Vous pouvez fermer cette fenêtre.
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
