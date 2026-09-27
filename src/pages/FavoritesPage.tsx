import React, { useState, useEffect } from 'react';
import { Heart, RefreshCw, ExternalLink, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { HousingCard, HousingOfferItem } from '../components/HousingCard.tsx';

interface FavoritesPageProps {
  onOpenOfferDetails: (offer: HousingOfferItem) => void;
  onOpenAuth: () => void;
  onOpenNewAlert: () => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({
  onOpenOfferDetails,
  onOpenAuth,
  onOpenNewAlert,
}) => {
  const { user, token } = useAuth();
  const [favorites, setFavorites] = useState<HousingOfferItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/favorites', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setFavorites(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, [token]);

  const handleToggleFavorite = async (id: number) => {
    if (!token) return;
    try {
      await fetch(`/api/offers/${id}/favorite`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setFavorites((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <Heart className="w-8 h-8 fill-rose-600" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Connexion requise</h2>
        <p className="text-sm text-slate-500">
          Connectez-vous pour retrouver vos logements CROUS favoris sauvegardés.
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
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
          Mes Résidences Favorites
        </h1>
        <p className="text-xs text-slate-500">
          Gardez un œil sur les logements qui vous intéressent le plus et vérifiez leur disponibilité en temps réel.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
        </div>
      ) : favorites.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center space-y-4 border border-slate-200">
          <Heart className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">Aucun logement favori pour l'instant</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Parcourez la liste des offres disponibles et cliquez sur le cœur pour épingler vos résidences CROUS préférées.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((offer) => (
            <HousingCard
              key={offer.id}
              offer={offer}
              onToggleFavorite={handleToggleFavorite}
              onOpenDetails={onOpenOfferDetails}
              onCreateSimilarAlert={onOpenNewAlert}
            />
          ))}
        </div>
      )}
    </div>
  );
};
