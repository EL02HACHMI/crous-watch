import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Plus,
  Trash2,
  Power,
  MapPin,
  Euro,
  Maximize2,
  ExternalLink,
  Shield,
  Sparkles,
  RefreshCw,
  Pencil,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface AlertsPageProps {
  onOpenNewAlert: () => void;
  onOpenAuth: () => void;
  onEditAlert: (alert: any) => void;
  refreshKey?: number;
}

export const AlertsPage: React.FC<AlertsPageProps> = ({
  onOpenNewAlert,
  onOpenAuth,
  onEditAlert,
  refreshKey = 0,
}) => {
  const { user, token } = useAuth();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/alerts', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAlerts(data);
      } else {
        setError('Impossible de charger vos alertes. Veuillez réessayer.');
      }
    } catch (err) {
      console.error(err);
      setError('Impossible de charger vos alertes. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [token, refreshKey]);

  const handleToggle = async (id: number) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/alerts/${id}/toggle`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const updated = await res.json();
        setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, isActive: updated.isActive } : a)));
      } else {
        setError('Impossible de modifier cette alerte. Veuillez réessayer.');
      }
    } catch (err) {
      console.error(err);
      setError('Impossible de modifier cette alerte. Vérifiez votre connexion.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!token) return;
    if (!confirm('Voulez-vous vraiment supprimer cette alerte ?')) return;

    try {
      const res = await fetch(`/api/alerts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setAlerts((prev) => prev.filter((a) => a.id !== id));
      } else {
        setError('Impossible de supprimer cette alerte. Veuillez réessayer.');
      }
    } catch (err) {
      console.error(err);
      setError('Impossible de supprimer cette alerte. Vérifiez votre connexion.');
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
          <Bell className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Connexion requise</h2>
        <p className="text-sm text-slate-500">
          Connectez-vous pour consulter et gérer vos alertes de surveillance CROUS.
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            Mes Alertes de Surveillance
          </h1>
          <p className="text-xs text-slate-500">
            Veilleo surveille ces critères CROUS selon la cadence serveur configurée et vous avertit automatiquement.
          </p>
        </div>

        <button
          onClick={onOpenNewAlert}
          className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Créer une nouvelle alerte
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-slate-500">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          Chargement de vos alertes...
        </div>
      ) : error ? (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {error}
        </div>
      ) : alerts.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center space-y-4 border border-slate-200">
          <Bell className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">Vous n'avez pas encore d'alerte configurée</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Gagnez du temps : au lieu d'actualiser la plateforme du CROUS sans arrêt, enregistrez vos critères
            et recevez un email dès qu'un logement est publié !
          </p>
          <button
            onClick={onOpenNewAlert}
            className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition"
          >
            + Configurer ma première alerte
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white rounded-3xl border p-6 flex flex-col justify-between shadow-xs transition ${alert.isActive ? 'border-slate-200' : 'border-slate-200 bg-slate-50/50 opacity-75'
                }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-bold text-xs">
                      {alert.city}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-2">{alert.name}</h3>
                  </div>

                  <button
                    onClick={() => handleToggle(alert.id)}
                    className={`p-2 rounded-xl border transition ${alert.isActive
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'border-slate-200 bg-slate-100 text-slate-400 hover:bg-slate-200'
                      }`}
                    title={alert.isActive ? 'Mettre en pause' : 'Activer l’alerte'}
                  >
                    <Power className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Budget max :</span>
                    <span className="font-bold text-slate-900">{alert.maxPrice} € / mois</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Surface min :</span>
                    <span className="font-bold text-slate-900">{alert.minSurface} m²</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Types :</span>
                    <span className="font-bold text-slate-900 capitalize">
                      {alert.accommodationTypes?.join(', ') || 'Tous'}
                    </span>
                  </div>
                  {alert.residenceName && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Résidence :</span>
                      <span className="font-bold text-slate-900">{alert.residenceName}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">Notifications :</span>
                    <span className="font-semibold text-blue-600">
                      {[alert.notificationEmail && 'Email', alert.notificationPush && 'Push bientôt disponible']
                        .filter(Boolean)
                        .join(' + ') || 'Aucune'}
                    </span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">Offres actuellement compatibles :</span>
                  <span className="font-black text-blue-700 bg-white px-2 py-0.5 rounded-lg shadow-2xs">
                    {alert.activeMatchesCount || 0}
                  </span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to={`/crous?city=${encodeURIComponent(alert.city)}&maxPrice=${alert.maxPrice}&minSurface=${alert.minSurface}`}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  Voir les logements CROUS <ExternalLink className="w-3.5 h-3.5" />
                </Link>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onEditAlert(alert)}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
                    title="Modifier cette alerte"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(alert.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                    title="Supprimer cette alerte"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
