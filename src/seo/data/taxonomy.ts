export interface CityTaxonomy {
  id: string;
  name: string;
  slug: string;
  postalCode: string;
  department: string;
  region: string;
  academy: string;
  crousCenter: string;
  officialUrl: string;
  latitude: number;
  longitude: number;
  studentPopulation: number;
  averagePriceRange: string;
  universities: string[];
  keyDistricts: string[];
  topResidences: {
    name: string;
    slug: string;
    address: string;
    types: string[];
    priceFrom: number;
    amenities: string[];
  }[];
  localTip: string;
}

export interface HousingTypeTaxonomy {
  id: string;
  name: string;
  slug: string;
  labelPlural: string;
  minTypicalSurface: number;
  maxTypicalSurface: number;
  description: string;
}

export interface PriceIntentTaxonomy {
  id: string;
  slug: string;
  maxPrice: number;
  label: string;
}

export interface ModifierTaxonomy {
  id: string;
  slug: string;
  label: string;
  intent: 'BUDGET' | 'AVAILABILITY' | 'AUDIENCE' | 'ACCESSIBILITY';
}

export const HOUSING_TYPES: HousingTypeTaxonomy[] = [
  {
    id: 'studio',
    name: 'Studio',
    slug: 'studio',
    labelPlural: 'Studios',
    minTypicalSurface: 16,
    maxTypicalSurface: 24,
    description: 'Logement indépendant comprenant une kitchenette équipée et des sanitaires privatifs (douche et WC).',
  },
  {
    id: 'chambre',
    name: 'Chambre',
    slug: 'chambre',
    labelPlural: 'Chambres',
    minTypicalSurface: 9,
    maxTypicalSurface: 14,
    description: 'Chambre individuelle meublée en cité universitaire avec sanitaires privatifs ou collectifs et cuisine partagée.',
  },
  {
    id: 't1',
    name: 'T1',
    slug: 't1',
    labelPlural: 'T1',
    minTypicalSurface: 18,
    maxTypicalSurface: 28,
    description: 'Appartement une pièce séparant souvent l’espace nuit de la cuisine, idéal pour un confort accru.',
  },
  {
    id: 't2',
    name: 'T2 / Colocation',
    slug: 't2',
    labelPlural: 'T2 et Colocations',
    minTypicalSurface: 30,
    maxTypicalSurface: 45,
    description: 'Appartement deux pièces adapté aux couples d’étudiants ou aux colocations universitaires.',
  },
  {
    id: 'logement-etudiant',
    name: 'Logement étudiant',
    slug: 'logement-etudiant',
    labelPlural: 'Logements étudiants',
    minTypicalSurface: 12,
    maxTypicalSurface: 30,
    description: 'Ensemble des solutions de logement universitaire en résidence gérée par le CROUS.',
  },
];

export const PRICE_INTENTS: PriceIntentTaxonomy[] = [
  { id: '300', slug: 'moins-de-300-euros', maxPrice: 300, label: 'moins de 300 €' },
  { id: '400', slug: 'moins-de-400-euros', maxPrice: 400, label: 'moins de 400 €' },
  { id: '450', slug: 'moins-de-450-euros', maxPrice: 450, label: 'moins de 450 €' },
  { id: '500', slug: 'moins-de-500-euros', maxPrice: 500, label: 'moins de 500 €' },
  { id: '600', slug: 'moins-de-600-euros', maxPrice: 600, label: 'moins de 600 €' },
  { id: '700', slug: 'moins-de-700-euros', maxPrice: 700, label: 'moins de 700 €' },
];

export const INTENT_MODIFIERS: ModifierTaxonomy[] = [
  { id: 'pas-cher', slug: 'pas-cher', label: 'pas cher', intent: 'BUDGET' },
  { id: 'disponible', slug: 'disponible', label: 'disponible immédiatement', intent: 'AVAILABILITY' },
  { id: 'etudiant', slug: 'etudiant', label: 'pour étudiant', intent: 'AUDIENCE' },
  { id: 'pmr', slug: 'pmr', label: 'adapté PMR', intent: 'ACCESSIBILITY' },
];

export const CITIES_TAXONOMY: CityTaxonomy[] = [
  {
    id: 'amiens',
    name: 'Amiens',
    slug: 'amiens',
    postalCode: '80000',
    department: 'Somme (80)',
    region: 'Hauts-de-France (Picardie)',
    academy: "Académie d'Amiens",
    crousCenter: "CROUS d'Amiens-Picardie",
    officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?bounds=2.2235574_49.9505487_2.3457767_49.846837&locationName=Amiens+%2880000%29',
    latitude: 49.89417,
    longitude: 2.29569,
    studentPopulation: 32000,
    averagePriceRange: '295 € à 420 €',
    universities: ['Université de Picardie Jules Verne (UPJV)', 'ESIEE Amiens', 'CHU Amiens-Picardie (Santé)', 'IAE Amiens'],
    keyDistricts: ['Quartier Saint-Leu', 'Campus Sud (Le Thil)', 'Citadelle UPJV', 'Centre-Ville'],
    localTip: 'À Amiens, le quartier Saint-Leu est le plus prisé pour sa proximité avec l’UFR des Arts et Droit. Les résidences du Campus Sud (Le Thil) sont très bien reliées par le bus Nemo.',
    topResidences: [
      {
        name: 'Résidence Castillon',
        slug: 'residence-castillon',
        address: '22 Rue Saint-Leu, 80000 Amiens',
        types: ['studio', 't1'],
        priceFrom: 389,
        amenities: ['Kitchenette privative', 'Douche/WC individuels', 'Wifi Crous Eduroam', 'Laverie'],
      },
      {
        name: 'Résidence du Bailly',
        slug: 'residence-du-bailly',
        address: 'Avenue du Général Frère, 80000 Amiens',
        types: ['chambre', 'studio'],
        priceFrom: 312,
        amenities: ['Sanitaires privatifs', 'Réfrigérateur', 'Bureau avec rangements', 'Gardien 24/7'],
      },
      {
        name: 'Résidence Le Thil',
        slug: 'residence-le-thil',
        address: 'Rue du Thil, Campus Sud, 80000 Amiens',
        types: ['t1', 'studio'],
        priceFrom: 420,
        amenities: ['Ascenseur PMR', 'Cuisine équipée', 'Proche Restaurant Universitaire', 'Parking gratuit'],
      },
      {
        name: 'Résidence Simone Veil',
        slug: 'residence-simone-veil',
        address: '15 Rue des Français Libres, 80000 Amiens',
        types: ['t2', 'colocation'],
        priceFrom: 295,
        amenities: ['2 chambres séparées', 'Salon et cuisine partagée', 'Fibre optique'],
      },
    ],
  },
  {
    id: 'lille',
    name: 'Lille',
    slug: 'lille',
    postalCode: '59000',
    department: 'Nord (59)',
    region: 'Hauts-de-France',
    academy: 'Académie de Lille',
    crousCenter: 'CROUS de Lille Nord-Pas-de-Calais',
    officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Lille+%2859000%29',
    latitude: 50.62925,
    longitude: 3.057256,
    studentPopulation: 125000,
    averagePriceRange: '298 € à 450 €',
    universities: ['Université de Lille', 'Sciences Po Lille', 'Centrale Lille', 'EDHEC', 'Faculté Catholique de Lille'],
    keyDistricts: ['Lille Centre', 'Villeneuve d’Ascq (Cité Scientifique)', 'Moulins', 'Vauban'],
    localTip: 'Sur la métropole lilloise, la ligne 1 du métro dessert directement la Cité Scientifique depuis la gare Lille Flandres en 15 minutes.',
    topResidences: [
      {
        name: 'Résidence Châteaubriand',
        slug: 'residence-chateaubriand',
        address: '12 Boulevard Châteaubriand, 59000 Lille',
        types: ['studio', 't1'],
        priceFrom: 435,
        amenities: ['Métro République à 2 min', 'Kitchenette vitrocéramique', 'Wifi Crous', 'Interphone'],
      },
      {
        name: 'Résidence Gustave Delory',
        slug: 'residence-gustave-delory',
        address: 'Avenue Paul Langevin, 59650 Villeneuve d’Ascq',
        types: ['chambre', 'studio'],
        priceFrom: 298,
        amenities: ['Cité Scientifique', 'Douche privative', 'Wifi Eduroam', 'Salle de travail'],
      },
    ],
  },
  {
    id: 'paris',
    name: 'Paris',
    slug: 'paris',
    postalCode: '75000',
    department: 'Paris (75)',
    region: 'Île-de-France',
    academy: 'Académie de Paris',
    crousCenter: 'CROUS de Paris',
    officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Paris+%2875000%29',
    latitude: 48.8566,
    longitude: 2.3522,
    studentPopulation: 350000,
    averagePriceRange: '450 € à 620 €',
    universities: ['Sorbonne Université', 'Université Paris Cité', 'ENS Ulm', 'Dauphine-PSL', 'Sciences Po Paris'],
    keyDistricts: ['Quartier Latin (5e)', 'Paris 13e (Tolbiac)', 'Paris 18e (Poissonniers)', 'Proche Banlieue (Antony, Saint-Denis)'],
    localTip: 'À Paris, les places en résidence Crous intra-muros sont extrêmement disputées. La surveillance en phase complémentaire permet de saisir les désistements.',
    topResidences: [
      {
        name: 'Résidence Poissonniers',
        slug: 'residence-poissonniers',
        address: '84 Rue des Poissonniers, 75018 Paris',
        types: ['studio'],
        priceFrom: 540,
        amenities: ['Gare du Nord à proximité', 'Badge sécurisé', 'Laverie connectée', 'Ascenseur'],
      },
      {
        name: 'Résidence Jean Zay',
        slug: 'residence-jean-zay',
        address: 'Avenue Léon Blum, 92160 Antony',
        types: ['t1', 'chambre'],
        priceFrom: 460,
        amenities: ['Parc boisé', 'RER B direct', 'Bibliothèque universitaire', 'Terrains de sport'],
      },
    ],
  },
  {
    id: 'lyon',
    name: 'Lyon',
    slug: 'lyon',
    postalCode: '69000',
    department: 'Rhône (69)',
    region: 'Auvergne-Rhône-Alpes',
    academy: 'Académie de Lyon',
    crousCenter: 'CROUS de Lyon',
    officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Lyon+%2869000%29',
    latitude: 45.7578,
    longitude: 4.832,
    studentPopulation: 175000,
    averagePriceRange: '360 € à 490 €',
    universities: ['Université Claude Bernard Lyon 1', 'Université Lumière Lyon 2', 'Université Jean Moulin Lyon 3', 'ENS de Lyon'],
    keyDistricts: ['Gerland (7e)', 'La Doua (Villeurbanne)', 'Guillotière', 'Grange Blanche'],
    localTip: 'Le campus de La Doua à Villeurbanne rassemble les filières scientifiques et bénéficie du tramway direct vers le centre de Lyon.',
    topResidences: [
      {
        name: 'Résidence Benjamin Delessert',
        slug: 'residence-benjamin-delessert',
        address: '145 Rue de Gerland, 69007 Lyon',
        types: ['studio', 't1'],
        priceFrom: 410,
        amenities: ['Tramway T1 & Métro B', 'Kitchenette moderne', 'Salle de travail', 'Cour intérieure'],
      },
    ],
  },
  {
    id: 'marseille',
    name: 'Marseille',
    slug: 'marseille',
    postalCode: '13000',
    department: 'Bouches-du-Rhône (13)',
    region: 'Provence-Alpes-Côte d’Azur',
    academy: "Académie d'Aix-Marseille",
    crousCenter: "CROUS d'Aix-Marseille",
    officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Marseille+%2813000%29',
    latitude: 43.2965,
    longitude: 5.3698,
    studentPopulation: 85000,
    averagePriceRange: '310 € à 440 €',
    universities: ['Aix-Marseille Université (AMU)', 'Centrale Méditerranée', 'Faculté de Médecine Timone'],
    keyDistricts: ['Luminy (Campus Sud)', 'Saint-Jérôme', 'La Timone (Santé)', 'Saint-Charles'],
    localTip: 'Le campus de Luminy, au cœur des Calanques, propose de grandes résidences pour les étudiants en sciences et STAPS avec bus B1 haute fréquence.',
    topResidences: [
      {
        name: 'Résidence Luminy',
        slug: 'residence-luminy',
        address: '171 Avenue de Luminy, 13009 Marseille',
        types: ['studio', 'chambre'],
        priceFrom: 330,
        amenities: ['Parc National des Calanques', 'Restaurant Universitaire', 'Wifi Crous', 'Ligne B1 express'],
      },
    ],
  },
  {
    id: 'toulouse',
    name: 'Toulouse',
    slug: 'toulouse',
    postalCode: '31000',
    department: 'Haute-Garonne (31)',
    region: 'Occitanie',
    academy: 'Académie de Toulouse',
    crousCenter: 'CROUS de Toulouse-Occitanie',
    officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Toulouse+%2831000%29',
    latitude: 43.6047,
    longitude: 1.4442,
    studentPopulation: 130000,
    averagePriceRange: '320 € à 460 €',
    universities: ['Université Toulouse Capitole', 'Université Toulouse - Jean Jaurès', 'Université Paul Sabatier', 'INSA Toulouse'],
    keyDistricts: ['Rangueil (Sciences)', 'Mirail', 'Arsenal (Centre-Ville)', 'Compans-Caffarelli'],
    localTip: 'Le métro ligne B relie directement le campus de Rangueil au centre historique en 12 minutes.',
    topResidences: [
      {
        name: 'Résidence Rangueil',
        slug: 'residence-rangueil',
        address: '118 Route de Narbonne, 31077 Toulouse',
        types: ['studio', 'chambre'],
        priceFrom: 325,
        amenities: ['Métro Faculté de Pharmacie', 'Kitchenette privative', 'Fibre optique', 'Complexe sportif'],
      },
    ],
  },
  {
    id: 'bordeaux',
    name: 'Bordeaux',
    slug: 'bordeaux',
    postalCode: '33000',
    department: 'Gironde (33)',
    region: 'Nouvelle-Aquitaine',
    academy: 'Académie de Bordeaux',
    crousCenter: 'CROUS de Bordeaux-Aquitaine',
    officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Bordeaux+%2833000%29',
    latitude: 44.8378,
    longitude: -0.5792,
    studentPopulation: 110000,
    averagePriceRange: '340 € à 475 €',
    universities: ['Université de Bordeaux', 'Université Bordeaux Montaigne', 'Sciences Po Bordeaux', 'Bordeaux INP'],
    keyDistricts: ['Campus Talence / Pessac', 'Victoire (Centre-Ville)', 'Bastide', 'Carreire (Santé)'],
    localTip: 'Le campus géant de Talence/Pessac est longé par le tramway B, facilitant les trajets vers le centre de Bordeaux.',
    topResidences: [
      {
        name: 'Résidence Pierre Gilles de Gennes',
        slug: 'residence-pierre-gilles-de-gennes',
        address: 'Avenue des Facultés, 33400 Talence',
        types: ['studio', 't1'],
        priceFrom: 385,
        amenities: ['Tram B Arts & Métiers', 'Wifi Eduroam', 'Local vélo sécurisé', 'Laverie automatique'],
      },
    ],
  },
  {
    id: 'strasbourg',
    name: 'Strasbourg',
    slug: 'strasbourg',
    postalCode: '67000',
    department: 'Bas-Rhin (67)',
    region: 'Grand Est',
    academy: 'Académie de Strasbourg',
    crousCenter: 'CROUS de Strasbourg',
    officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Strasbourg+%2867000%29',
    latitude: 48.5734,
    longitude: 7.7521,
    studentPopulation: 65000,
    averagePriceRange: '315 € à 450 €',
    universities: ['Université de Strasbourg (Unistra)', 'INSA Strasbourg', 'Sciences Po Strasbourg'],
    keyDistricts: ['Esplanade (Campus Central)', 'Krutenau', 'Illkirch (Parc d’Innovation)', 'Cronenbourg'],
    localTip: 'Le campus de l’Esplanade est en plein cœur de Strasbourg, à deux pas de la Krutenau et parfaitement desservi par les trams C et E.',
    topResidences: [
      {
        name: 'Résidence Paul Appell',
        slug: 'residence-paul-appell',
        address: '8 Rue Palerme, 67000 Strasbourg',
        types: ['chambre', 'studio'],
        priceFrom: 310,
        amenities: ['Campus Central Esplanade', 'Sanitaires privatifs', 'Salle polyvalente', 'Laverie'],
      },
    ],
  },
];
