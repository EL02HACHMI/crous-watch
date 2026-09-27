# 🏠 CROUS Watch – Surveillance et Alertes des Logements Étudiants CROUS

**CROUS Watch** est une application web moderne et indépendante permettant aux étudiants de surveiller automatiquement les résidences universitaires du CROUS et d'être notifiés dès qu'un logement correspondant à leurs critères (budget, surface, typologie, accessibilité PMR) devient disponible sur le portail officiel [trouverunlogement.lescrous.fr](https://trouverunlogement.lescrous.fr/).

---

## ⚡ Objectif Principal
Passer de :
> *"Je dois vérifier manuellement le site CROUS toutes les 5 minutes en espérant tomber sur un désistement"*

à :
> *"Je configure mes critères une fois (ex: Amiens ≤ 450 €) et CROUS Watch me prévient dès qu'une chambre ou un studio apparaît avec un lien direct vers la plateforme officielle."*

---

## 🛡️ Principes Éthiques & Légalité
1. **Service Indépendant** : CROUS Watch n'est pas affilié au CNOUS ou aux CROUS régionaux.
2. **Aucun identifiant requis** : Ne demande et ne stocke jamais les identifiants *MesServicesEtudiant* de l'étudiant.
3. **Aucune réservation automatisée** : L'application redirige l'étudiant vers le portail officiel pour toute démarche d'attribution.
4. **Respect de la source** : Surveillance raisonnée, regroupement des requêtes multi-utilisateurs et respect des mécanismes techniques.

---

## 🏗️ Architecture Technique
- **Frontend** : React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Leaflet & React-Leaflet (carte interactive avec punaises de prix).
- **Backend** : Node.js, Express, TypeScript (`server.ts`).
- **Base de Données** : PostgreSQL hébergé sur Supabase avec Drizzle ORM.
- **Authentification** : Firebase Auth (Google Sign-In, Email/Mot de passe, vérification, sessions sécurisées).
- **Monitoring Service** : Worker en arrière-plan avec détection d'événements (`NEW_OFFER`, `BECAME_AVAILABLE`, `PRICE_CHANGED`, etc.) et déduplication des alertes.

---

## 🚀 Démarrage Rapide

### 1. Installation des dépendances
```bash
npm install
```

### 2. Base de données & Schéma
Le schéma est défini dans `src/db/schema.ts` et synchronisé avec Drizzle Kit :
```bash
# Vérifier la connexion PostgreSQL avec SELECT 1
npm run db:check

# Créer ou mettre à jour les tables depuis le schéma existant
npm run db:push

# Insérer les données de développement explicitement marquées comme mock
npm run db:seed
```

### 3. Lancement du serveur complet (Full-Stack)
```bash
npm run dev
```
L'application démarre sur `http://localhost:3000` avec l'API Express et le middleware Vite.
