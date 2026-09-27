import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  Bell,
  Building,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Clock,
  Terminal,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export const AdminPage: React.FC = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [triggerCity, setTriggerCity] = useState('Amiens');
  const [triggering, setTriggering] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleManualTrigger = async () => {
    setTriggering(true);
    try {
      await fetch('/api/monitoring/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ city: triggerCity }),
      });
      await fetchStats();
    } catch (e) {
      console.error(e);
    } finally {
      setTriggering(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-2">
            <Shield className="w-3.5 h-3.5" /> Espace Supervision & Crawler
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Monitoring & Santé du Scraper
          </h1>
          <p className="text-xs text-slate-500">
            Métriques d'infrastructure, synchronisation Cloud SQL PostgreSQL et logs des rondes CROUS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={triggerCity}
            onChange={(e) => setTriggerCity(e.target.value)}
            placeholder="Ville à sonder (ex: Amiens)"
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
          />
          <button
            onClick={handleManualTrigger}
            disabled={triggering}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${triggering ? 'animate-spin' : ''}`} />
            {triggering ? 'Ronde en cours...' : 'Lancer un cycle'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Utilisateurs
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {stats?.users || 1}
          </span>
          <span className="text-[11px] text-slate-500">Comptes inscrits</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Alertes Actives
          </span>
          <span className="text-2xl font-black text-blue-600 mt-1 block">
            {stats?.activeAlerts || 0}
          </span>
          <span className="text-[11px] text-slate-500">Surveillées 24h/24</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Offres CROUS
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {stats?.offers || 0}
          </span>
          <span className="text-[11px] text-emerald-600 font-semibold">
            {stats?.activeOffers || 0} disponibles
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Notifications
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {stats?.notificationsSent || 0}
          </span>
          <span className="text-[11px] text-slate-500">Alertes envoyées</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Statut Système
          </span>
          <span className="text-lg font-black text-emerald-600 mt-1.5 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Opérationnel
          </span>
          <span className="text-[11px] text-slate-500">Cloud SQL Connecté</span>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-slate-500" />
            <h2 className="text-base font-bold text-slate-900">
              Journal d'exécution du Scraper / Worker
            </h2>
          </div>
          <button
            onClick={fetchStats}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
          >
            Actualiser les logs
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Horodatage</th>
                <th className="py-3 px-4">Cible / Ville</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4">Résultats</th>
                <th className="py-3 px-4">Nouveaux</th>
                <th className="py-3 px-4">Matches</th>
                <th className="py-3 px-4">Durée</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {stats?.recentLogs?.map((log: any) => (
                <tr key={log.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-800">{log.city}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${log.status === 'SUCCESS'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                        }`}
                    >
                      {log.status === 'SUCCESS' ? '✓ Succès' : 'Échec'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{log.offersFound} offres</td>
                  <td className="py-3 px-4 text-blue-600 font-bold">+{log.newOffers}</td>
                  <td className="py-3 px-4 text-amber-600 font-bold">{log.matchesFound}</td>
                  <td className="py-3 px-4 text-slate-500">{log.durationMs} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
