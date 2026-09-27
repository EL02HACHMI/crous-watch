import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Sliders,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  RefreshCw,
  TrendingDown,
  AlertTriangle,
  Plus,
  Building,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { HousingCard, HousingOfferItem } from '../components/HousingCard.tsx';

interface DashboardPageProps {
  onOpenNewAlert: () => void;
  onOpenOfferDetails: (offer: HousingOfferItem) => void;
  onOpenAuth: () => void;
  refreshKey?: number;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onOpenNewAlert,
  onOpenOfferDetails,
  onOpenAuth,
  refreshKey = 0,
}) => {
  const { user, token } = useAuth();
  const [alertsList, setAlertsList] = useState<any[]>([]);
  const [recentOffers, setRecentOffers] = useState<HousingOfferItem[]>([]);
  const [matchedOffers, setMatchedOffers] = useState<(HousingOfferItem & { matchedAlertName?: string })[]>([]);
  const [monitoringStatus, setMonitoringStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [triggering, setTriggering] = useState(false);

  const fetchDashboardData = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [alertsRes, offersRes, statusRes] = await Promise.all([
        fetch('/api/alerts', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/offers?available=true', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/monitoring/status', { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (alertsRes.ok) {
        const aData = await alertsRes.json();
        setAlertsList(aData);
        const details = await Promise.all(
          aData.filter((alert: any) => alert.isActive).map(async (alert: any) => {
            const response = await fetch(`/api/alerts/${alert.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            return response.ok ? response.json() : null;
          })
        );
        const uniqueMatches = new Map<number, HousingOfferItem & { matchedAlertName?: string }>();
        details.filter(Boolean).forEach((detail: any) => {
          detail.matchedOffers.forEach((offer: any) => {
            if (!uniqueMatches.has(offer.id)) {
              uniqueMatches.set(offer.id, { ...offer, matchedAlertName: detail.alert.name });
            }
          });
        });
        setMatchedOffers([...uniqueMatches.values()]);
      }
      if (offersRes.ok) {
        const oData = await offersRes.json();
        setRecentOffers(oData.slice(0, 6));
      }
      if (statusRes.ok) {
        const sData = await statusRes.json();
        setMonitoringStatus(sData);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
      setError('Impossible de charger votre tableau de bord. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token, refreshKey]);

  const handleManualScan = async () => {
    setTriggering(true);
    try {
      const response = await fetch('/api/monitoring/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ city: alertsList[0]?.city || 'Amiens' }),
      });
      if (!response.ok) throw new Error('monitoring trigger failed');
      await fetchDashboardData();
    } catch (e) {
      console.error(e);
      setError('Impossible de lancer la vérification. Veuillez réessayer.');
    } finally {
      setTriggering(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
          <Sliders className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Connexion requise</h2>
        <p className="text-sm text-slate-500">
          Veuillez vous connecter pour accéder à votre tableau de bord et configurer vos alertes de logements.
        </p>
        <button
          onClick={onOpenAuth}
          className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition"
        >
          Se connecter
        </button>
      </div>
    );
  }

  const activeAlerts = alertsList.filter((a) => a.isActive);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            Bonjour, {user.displayName || user.email?.split('@')[0]} 👋
          </h1>
          <p className="text-xs text-slate-500">
            Bienvenue sur votre espace de veille CROUS Watch. Vos alertes sont actives en arrière-plan.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleManualScan}
            disabled={triggering}
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
            title="Lancer une vérification manuelle immédiate"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${triggering ? 'animate-spin text-blue-600' : ''}`} />
            {triggering ? 'Vérification...' : 'Vérifier maintenant'}
          </button>

          <button
            onClick={onOpenNewAlert}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Nouvelle alerte
          </button>
        </div>
      </div>

      {/* Top Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Alertes actives
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {activeAlerts.length}
            </span>
            <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Surveillance continue
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Bell className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Logements surveillés
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {monitoringStatus?.totalOffers || recentOffers.length}
            </span>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              Amiens, Lille, Paris & métropoles
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Building className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Dernière synchronisation
            </span>
            <span className="text-sm font-bold text-slate-800 mt-1 block">
              {monitoringStatus?.lastCheckedAt
                ? new Date(monitoringStatus.lastCheckedAt).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit',
                })
                : 'À l’instant'}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium mt-0.5 block">
              ✓ Serveur CROUS connecté
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Vos Alertes Active Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Vos critères sous surveillance
          </h2>
          <Link to="/alerts" className="text-xs font-bold text-blue-600 hover:underline">
            Gérer toutes mes alertes ({alertsList.length}) →
          </Link>
        </div>

        {alertsList.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-300 text-center space-y-3">
            <Bell className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-800 text-sm">Vous n'avez encore aucune alerte active</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Créez une alerte pour qu'on vous prévienne instantanément lorsqu'une chambre ou un studio Crous
              se libère à Amiens, Lille ou dans votre ville d'études.
            </p>
            <button
              onClick={onOpenNewAlert}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-sm"
            >
              + Créer ma première alerte
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alertsList.map((alert) => (
              <div
                key={alert.id}
                className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[11px]">
                      {alert.city}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${alert.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                    >
                      {alert.isActive ? '🟢 Active' : '⏸ En pause'}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm mt-2">{alert.name}</h3>

                  <div className="flex flex-wrap gap-2 text-xs text-slate-600 mt-2">
                    <span className="font-semibold text-blue-600">≤ {alert.maxPrice} €</span>
                    <span>•</span>
                    <span>≥ {alert.minSurface} m²</span>
                    <span>•</span>
                    <span className="capitalize">{alert.accommodationTypes?.join(', ') || 'Tous types'}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    <strong className="text-slate-800">{alert.activeMatchesCount || 0}</strong> offre(s)
                    correspondante(s)
                  </span>
                  <Link
                    to={`/offers?city=${encodeURIComponent(alert.city)}&maxPrice=${alert.maxPrice}&minSurface=${alert.minSurface}`}
                    className="font-bold text-blue-600 hover:underline"
                  >
                    Voir →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Matching opportunities */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Nouvelles opportunités correspondant à vos alertes
            </h2>
            <p className="text-xs text-slate-500">
              Logements compatibles enregistrés dans PostgreSQL pour votre compte
            </p>
          </div>
          <Link to="/offers" className="text-xs font-bold text-blue-600 hover:underline">
            Voir tous les logements ({matchedOffers.length}) →
          </Link>
        </div>

        {matchedOffers.length === 0 ? (
          <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-300 text-center text-sm text-slate-500">
            Aucun logement ne correspond actuellement à vos alertes.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {matchedOffers.map((offer) => (
              <HousingCard
                key={offer.id}
                offer={offer}
                onOpenDetails={onOpenOfferDetails}
                onCreateSimilarAlert={() => onOpenNewAlert()}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
