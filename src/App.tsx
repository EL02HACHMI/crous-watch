import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { HousingDetailModal } from './components/HousingDetailModal.tsx';
import { AlertModal } from './components/AlertModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { HousingOfferItem } from './components/HousingCard.tsx';

// Pages
import { LandingPage } from './pages/LandingPage.tsx';
import { OffersPage } from './pages/OffersPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { AlertsPage } from './pages/AlertsPage.tsx';
import { FavoritesPage } from './pages/FavoritesPage.tsx';
import { NotificationsPage } from './pages/NotificationsPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { GuidesPage } from './pages/GuidesPage.tsx';
import { ProgrammaticSeoPage } from './pages/ProgrammaticSeoPage.tsx';
import { ResidenceDetailPage } from './pages/ResidenceDetailPage.tsx';
import { AdminSeoPage } from './pages/AdminSeoPage.tsx';
import { GscGuidePage } from './pages/GscGuidePage.tsx';
import { HowItWorksPage } from './pages/HowItWorksPage.tsx';
import { SourcesPage } from './pages/SourcesPage.tsx';

import { Home, Search, Bell, Heart, User } from 'lucide-react';

function RedirectWithSearch({ to }: { to: string }) {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
}

function LegacySeoRedirect() {
  const location = useLocation();
  const destination = location.pathname.replace(/^\/logement-crous/, '/crous');
  return <Navigate to={`${destination}${location.search}`} replace />;
}

function MobileBottomNav({
  onOpenAuth,
}: {
  onOpenAuth: () => void;
}) {
  const location = useLocation();
  const { user } = useAuth();

  const tabs = [
    { name: 'Accueil', path: '/', icon: Home },
    { name: 'CROUS', path: '/crous', icon: Search },
    { name: 'Fonctionnement', path: '/comment-ca-marche', icon: Home },
    { name: 'Alertes', path: user ? '/alerts' : '#login', icon: Bell, requiresAuth: true },
    { name: 'Favoris', path: user ? '/favorites' : '#login', icon: Heart, requiresAuth: true },
    { name: 'Profil', path: user ? '/dashboard' : '#login', icon: User, requiresAuth: true },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around">
      {tabs.map((tab) => {
        const isActive = location.pathname === tab.path;
        const Icon = tab.icon;

        if (tab.requiresAuth && !user) {
          return (
            <button
              key={tab.name}
              onClick={onOpenAuth}
              className="flex flex-col items-center gap-0.5 py-1 px-3 text-slate-500 hover:text-blue-600 transition"
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.name}</span>
            </button>
          );
        }

        return (
          <Link
            key={tab.name}
            to={tab.path}
            className={`flex flex-col items-center gap-0.5 py-1 px-3 transition ${isActive ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{tab.name}</span>
          </Link>
        );
      })}
    </div>
  );
}

function MainApp() {
  const { token } = useAuth();
  const navigate = useNavigate();

  // Modals state
  const [selectedOffer, setSelectedOffer] = useState<HousingOfferItem | null>(null);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [alertInitialValues, setAlertInitialValues] = useState<any>(undefined);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [editingAlert, setEditingAlert] = useState<any>(null);
  const [alertsRefreshKey, setAlertsRefreshKey] = useState(0);

  const openAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const openNewAlert = (initial?: any) => {
    setEditingAlert(null);
    setAlertInitialValues(initial);
    setIsAlertModalOpen(true);
  };

  const openEditAlert = (alert: any) => {
    setEditingAlert(alert);
    setAlertInitialValues(alert);
    setIsAlertModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900 pb-16 md:pb-0">
      <Navbar
        onOpenAuth={openAuth}
        onOpenNewAlert={() => openNewAlert()}
      />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <LandingPage
                onOpenNewAlert={() => openNewAlert()}
                onOpenAuth={openAuth}
                onOpenOfferDetails={(offer) => setSelectedOffer(offer)}
              />
            }
          />
          <Route
            path="/offers"
            element={<RedirectWithSearch to="/crous" />}
          />
          <Route
            path="/logements"
            element={<RedirectWithSearch to="/crous" />}
          />
          <Route
            path="/crous"
            element={
              <OffersPage
                onOpenOfferDetails={(offer) => setSelectedOffer(offer)}
                onOpenNewAlert={() => openNewAlert()}
              />
            }
          />
          <Route
            path="/crous/:city"
            element={
              <ProgrammaticSeoPage
                onOpenNewAlert={(init) => openNewAlert(init)}
                onOpenOfferDetails={(offer) => setSelectedOffer(offer)}
              />
            }
          />
          <Route
            path="/crous/:city/:type"
            element={
              <ProgrammaticSeoPage
                onOpenNewAlert={(init) => openNewAlert(init)}
                onOpenOfferDetails={(offer) => setSelectedOffer(offer)}
              />
            }
          />
          <Route
            path="/crous/:city/:type/:modifier"
            element={
              <ProgrammaticSeoPage
                onOpenNewAlert={(init) => openNewAlert(init)}
                onOpenOfferDetails={(offer) => setSelectedOffer(offer)}
              />
            }
          />
          <Route path="/comment-ca-marche" element={<HowItWorksPage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route
            path="/dashboard"
            element={
              <DashboardPage
                onOpenNewAlert={() => openNewAlert()}
                onOpenOfferDetails={(offer) => setSelectedOffer(offer)}
                onOpenAuth={openAuth}
                refreshKey={alertsRefreshKey}
              />
            }
          />
          <Route
            path="/alerts"
            element={
              <AlertsPage
                onOpenNewAlert={() => openNewAlert()}
                onOpenAuth={openAuth}
                onEditAlert={openEditAlert}
                refreshKey={alertsRefreshKey}
              />
            }
          />
          <Route
            path="/favorites"
            element={
              <FavoritesPage
                onOpenOfferDetails={(offer) => setSelectedOffer(offer)}
                onOpenAuth={openAuth}
                onOpenNewAlert={() => openNewAlert()}
              />
            }
          />
          <Route
            path="/notifications"
            element={<NotificationsPage onOpenAuth={openAuth} />}
          />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/seo" element={<AdminSeoPage />} />
          <Route path="/logement-crous/:city" element={<LegacySeoRedirect />} />
          <Route path="/logement-crous/:city/:type" element={<LegacySeoRedirect />} />
          <Route path="/logement-crous/:city/:type/:modifier" element={<LegacySeoRedirect />} />
          <Route
            path="/residences/:city/:slug"
            element={
              <ResidenceDetailPage
                onOpenNewAlert={(init) => openNewAlert(init)}
                onOpenOfferDetails={(offer) => setSelectedOffer(offer)}
              />
            }
          />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/guides/google-search-console" element={<GscGuidePage />} />
        </Routes>
      </main>

      <Footer />
      <MobileBottomNav onOpenAuth={() => openAuth('login')} />

      {/* Detail Modal */}
      <HousingDetailModal
        offer={selectedOffer}
        onClose={() => setSelectedOffer(null)}
        onCreateSimilarAlert={(offer) => {
          setSelectedOffer(null);
          openNewAlert({
            city: offer.city,
            residenceName: offer.residenceName,
            maxPrice: offer.price,
            minSurface: offer.surface,
          });
        }}
        token={token}
      />

      {/* Alert Creation Modal */}
      <AlertModal
        isOpen={isAlertModalOpen}
        onClose={() => {
          setIsAlertModalOpen(false);
          setAlertInitialValues(undefined);
          setEditingAlert(null);
        }}
        onAlertSaved={() => {
          setAlertsRefreshKey((value) => value + 1);
        }}
        alertId={editingAlert?.id}
        initialValues={alertInitialValues}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authMode}
        onAuthenticated={() => navigate('/dashboard')}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </BrowserRouter>
  );
}
