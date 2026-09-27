import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCircle,
  ExternalLink,
  Clock,
  Sparkles,
  TrendingDown,
  RefreshCw,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface NotificationsPageProps {
  onOpenAuth: () => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ onOpenAuth }) => {
  const { user, token } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      } else {
        setError('Impossible de charger vos notifications. Veuillez réessayer.');
      }
    } catch (e) {
      console.error(e);
      setError('Impossible de charger vos notifications. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [token]);

  const handleMarkAsRead = async (id: number) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('notification read failed');
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch (e) {
      console.error(e);
      setError('Impossible de marquer cette notification comme lue.');
    }
  };

  const handleMarkAllRead = async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('notifications read failed');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (e) {
      console.error(e);
      setError('Impossible de marquer les notifications comme lues.');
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
          Connectez-vous pour voir l'historique de vos notifications de logements disponibles.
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            Centre de Notifications
          </h1>
          <p className="text-xs text-slate-500">
            Historique des alertes déclenchées par vos surveillances actives
          </p>
        </div>

        {notifications.some((n) => !n.isRead) && (
          <button
            onClick={handleMarkAllRead}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 transition"
          >
            Tout marquer comme lu
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-slate-500">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          Chargement de vos notifications...
        </div>
      ) : error ? (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {error}
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center space-y-3 border border-slate-200">
          <Bell className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">Aucune notification pour le moment</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Dès qu'une offre CROUS correspondant à vos filtres est libérée sur la plateforme officielle,
            vous recevrez une alerte ici.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => !notif.isRead && handleMarkAsRead(notif.id)}
              className={`p-4 sm:p-5 rounded-2xl border transition flex items-start justify-between gap-4 cursor-pointer ${notif.isRead
                  ? 'bg-white border-slate-200 text-slate-600'
                  : 'bg-blue-50/70 border-blue-200 text-slate-900 shadow-xs'
                }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${notif.eventType === 'PRICE_CHANGED'
                      ? 'bg-amber-100 text-amber-700'
                      : notif.eventType === 'BECAME_AVAILABLE'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                >
                  {notif.eventType === 'PRICE_CHANGED' ? (
                    <TrendingDown className="w-5 h-5" />
                  ) : notif.eventType === 'BECAME_AVAILABLE' ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <Home className="w-5 h-5" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-slate-900">{notif.title}</h3>
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{notif.message}</p>
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3" />
                    {new Date(notif.sentAt).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              {notif.offerId && (
                <a
                  href={`/offers`}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-blue-600 whitespace-nowrap shrink-0 transition"
                  onClick={(e) => e.stopPropagation()}
                >
                  Voir
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
