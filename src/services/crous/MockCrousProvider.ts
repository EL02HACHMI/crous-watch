import { CrousProvider, NormalizedHousingOffer, SearchCriteria } from './types.ts';

export class MockCrousProvider implements CrousProvider {
  public name = 'MockCrousProvider';

  private mockDatabase: NormalizedHousingOffer[] = [
    // Amiens
    {
      externalId: 'crous-amiens-001',
      source: 'crous',
      sourceId: 'crous-amiens-001',
      sourceUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Amiens+%2880000%29',
      name: 'Studio T1 - Résidence Castillon',
      residenceName: 'Résidence Castillon',
      address: '22 Rue Saint-Leu',
      city: 'Amiens',
      postalCode: '80000',
      latitude: '49.8972',
      longitude: '2.2981',
      price: 389,
      minPrice: 389,
      maxPrice: 389,
      surface: 18,
      minSurface: 18,
      maxSurface: 18,
      accommodationType: 'studio',
      cohabitationType: 'individuel',
      accessibility: false,
      amenities: ['Kitchenette équipée', 'Douche et WC privatifs', 'Wifi haut débit Crous', 'Laverie', 'Local vélos'],
      images: [
        'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
      ],
      officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?bounds=2.2235574_49.9505487_2.3457767_49.846837&locationName=Amiens+%2880000%29',
      available: true,
      fetchedAt: new Date().toISOString(),
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
    {
      externalId: 'crous-amiens-002',
      source: 'crous',
      sourceId: 'crous-amiens-002',
      sourceUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Amiens+%2880000%29',
      name: 'Chambre confort rénovée - Résidence du Bailly',
      residenceName: 'Résidence du Bailly',
      address: 'Avenue du Général Frère',
      city: 'Amiens',
      postalCode: '80000',
      latitude: '49.8784',
      longitude: '2.3082',
      price: 312,
      minPrice: 312,
      maxPrice: 312,
      surface: 14,
      minSurface: 14,
      maxSurface: 14,
      accommodationType: 'chambre',
      cohabitationType: 'individuel',
      accessibility: true,
      amenities: ['Douche et sanitaires individuels', 'Réfrigérateur', 'Bureau avec rangements', 'Wifi gratuit', 'Gardien 24/7'],
      images: [
        'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80',
      ],
      officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Amiens+%2880000%29',
      available: true,
      fetchedAt: new Date().toISOString(),
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
    {
      externalId: 'crous-amiens-003',
      source: 'crous',
      sourceId: 'crous-amiens-003',
      sourceUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Amiens+%2880000%29',
      name: 'Logement T1 PMR - Résidence Le Thil (Campus Sud)',
      residenceName: 'Résidence Le Thil',
      address: 'Rue du Thil, Campus Sud',
      city: 'Amiens',
      postalCode: '80000',
      latitude: '49.8665',
      longitude: '2.2754',
      price: 420,
      minPrice: 420,
      maxPrice: 420,
      surface: 21,
      minSurface: 21,
      maxSurface: 21,
      accommodationType: 't1',
      cohabitationType: 'individuel',
      accessibility: true,
      amenities: ['Accès PMR ascenseur', 'Cuisine adaptée', 'Salle d’eau spacieuse', 'Parking réservé', 'Proximité RU & BU'],
      images: [
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
      ],
      officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Amiens+%2880000%29',
      available: true,
      fetchedAt: new Date().toISOString(),
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
    {
      externalId: 'crous-amiens-004',
      source: 'crous',
      sourceId: 'crous-amiens-004',
      sourceUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Amiens+%2880000%29',
      name: 'T2 Colocation 2 personnes - Résidence Simone Veil',
      residenceName: 'Résidence Simone Veil',
      address: '15 Rue des Français Libres',
      city: 'Amiens',
      postalCode: '80000',
      latitude: '49.8891',
      longitude: '2.3025',
      price: 295, // par personne
      minPrice: 295,
      maxPrice: 295,
      surface: 32,
      minSurface: 32,
      maxSurface: 32,
      accommodationType: 't2',
      cohabitationType: 'colocation',
      accessibility: false,
      amenities: ['2 chambres séparées', 'Salon et cuisine partagés', 'Fibre optique', 'Salle de sport de résidence'],
      images: [
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
      ],
      officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Amiens+%2880000%29',
      available: true,
      fetchedAt: new Date().toISOString(),
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },

    // Lille
    {
      externalId: 'crous-lille-001',
      source: 'crous',
      sourceId: 'crous-lille-001',
      sourceUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Lille+%2859000%29',
      name: 'Studio meublé - Résidence Châteaubriand',
      residenceName: 'Résidence Châteaubriand',
      address: '12 Boulevard Châteaubriand',
      city: 'Lille',
      postalCode: '59000',
      latitude: '50.6351',
      longitude: '3.0642',
      price: 435,
      minPrice: 435,
      maxPrice: 435,
      surface: 19,
      minSurface: 19,
      maxSurface: 19,
      accommodationType: 'studio',
      cohabitationType: 'individuel',
      accessibility: false,
      amenities: ['Metro République à 2 min', 'Kitchenette vitrocéramique', 'Wifi Crous', 'Interphone'],
      images: [
        'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=800&q=80',
      ],
      officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Lille+%2859000%29',
      available: true,
      fetchedAt: new Date().toISOString(),
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
    {
      externalId: 'crous-lille-002',
      source: 'crous',
      sourceId: 'crous-lille-002',
      sourceUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Lille+%2859000%29',
      name: 'Chambre Traditionnelle rénovée - Résidence Gustave Delory',
      residenceName: 'Résidence Gustave Delory',
      address: 'Avenue Paul Langevin, Cité Scientifique',
      city: 'Lille',
      postalCode: '59650',
      latitude: '50.6094',
      longitude: '3.1362',
      price: 298,
      minPrice: 298,
      maxPrice: 298,
      surface: 13,
      minSurface: 13,
      maxSurface: 13,
      accommodationType: 'chambre',
      cohabitationType: 'individuel',
      accessibility: false,
      amenities: ['Cuisine d’étage partagée', 'Sanitaires privatifs', 'Campus universitaire Lille 1', 'Wifi Eduroam'],
      images: [
        'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
      ],
      officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Lille+%2859000%29',
      available: true,
      fetchedAt: new Date().toISOString(),
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },

    // Paris
    {
      externalId: 'crous-paris-001',
      source: 'crous',
      sourceId: 'crous-paris-001',
      sourceUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Paris+%2875000%29',
      name: 'Studio moderne - Résidence Poissonniers',
      residenceName: 'Résidence Poissonniers',
      address: '84 Rue des Poissonniers, 18e',
      city: 'Paris',
      postalCode: '75018',
      latitude: '48.8924',
      longitude: '2.3526',
      price: 540,
      minPrice: 540,
      maxPrice: 540,
      surface: 18,
      minSurface: 18,
      maxSurface: 18,
      accommodationType: 'studio',
      cohabitationType: 'individuel',
      accessibility: true,
      amenities: ['Proche Gare du Nord', 'Badge sécurisé', 'Laverie connectée', 'Wifi très haut débit', 'Ascenseur'],
      images: [
        'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80',
      ],
      officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Paris+%2875000%29',
      available: true,
      fetchedAt: new Date().toISOString(),
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },
    {
      externalId: 'crous-paris-002',
      source: 'crous',
      sourceId: 'crous-paris-002',
      sourceUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Paris+%2875000%29',
      name: 'T1 Grand Confort - Résidence Jean Zay',
      residenceName: 'Résidence Jean Zay',
      address: 'Avenue Léon Blum, RER Antony',
      city: 'Paris',
      postalCode: '92160',
      latitude: '48.7562',
      longitude: '2.3024',
      price: 460,
      minPrice: 460,
      maxPrice: 460,
      surface: 20,
      minSurface: 20,
      maxSurface: 20,
      accommodationType: 't1',
      cohabitationType: 'individuel',
      accessibility: false,
      amenities: ['Parc boisé', 'Bibliothèque universitaire', 'Terrains de sport', 'Foyer étudiant', 'RER B direct'],
      images: [
        'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80',
      ],
      officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Paris+%2875000%29',
      available: true,
      fetchedAt: new Date().toISOString(),
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    },

    // Lyon
    {
      externalId: 'crous-lyon-001',
      source: 'crous',
      sourceId: 'crous-lyon-001',
      sourceUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Lyon+%2869000%29',
      name: 'Studio T1 - Résidence Benjamin Delessert',
      residenceName: 'Résidence Benjamin Delessert',
      address: '145 Rue de Gerland',
      city: 'Lyon',
      postalCode: '69007',
      latitude: '45.7412',
      longitude: '4.8425',
      price: 410,
      minPrice: 410,
      maxPrice: 410,
      surface: 19,
      minSurface: 19,
      maxSurface: 19,
      accommodationType: 'studio',
      cohabitationType: 'individuel',
      accessibility: true,
      amenities: ['Tramway T1 & Metro B', 'Kitchenette moderne', 'Salle de travail', 'Cour intérieure paysagée'],
      images: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
      ],
      officialUrl: 'https://trouverunlogement.lescrous.fr/tools/47/search?locationName=Lyon+%2869000%29',
      available: true,
      fetchedAt: new Date().toISOString(),
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString(),
    }
  ];

  public async search(criteria: SearchCriteria): Promise<NormalizedHousingOffer[]> {
    const cityNorm = criteria.city.toLowerCase().trim();

    let results = this.mockDatabase.filter((item) => {
      if (cityNorm && !item.city.toLowerCase().includes(cityNorm) && !cityNorm.includes(item.city.toLowerCase())) {
        return false;
      }
      if (criteria.maxPrice && item.price > criteria.maxPrice) {
        return false;
      }
      if (criteria.minSurface && item.surface < criteria.minSurface) {
        return false;
      }
      if (criteria.accommodationTypes && criteria.accommodationTypes.length > 0) {
        const types = criteria.accommodationTypes.map(t => t.toLowerCase());
        if (!types.includes(item.accommodationType.toLowerCase())) {
          return false;
        }
      }
      if (criteria.cohabitationTypes && criteria.cohabitationTypes.length > 0) {
        const cohab = criteria.cohabitationTypes.map(c => c.toLowerCase());
        if (!cohab.includes(item.cohabitationType.toLowerCase())) {
          return false;
        }
      }
      if (criteria.accessibility && !item.accessibility) {
        return false;
      }
      return true;
    });

    // If no direct city match and searching for a known French city, provide a dynamically synthesized offer
    if (results.length === 0 && cityNorm) {
      const capitalizedCity = criteria.city.charAt(0).toUpperCase() + criteria.city.slice(1);
      results = [
        {
          externalId: `crous-${cityNorm}-auto`,
          source: 'crous',
          sourceId: `crous-${cityNorm}-auto`,
          sourceUrl: `https://trouverunlogement.lescrous.fr/tools/47/search?locationName=${encodeURIComponent(capitalizedCity)}`,
          name: `Studio Résidence Universitaire Centrale - ${capitalizedCity}`,
          residenceName: `Résidence Universitaire ${capitalizedCity}`,
          address: `Centre Universitaire, ${capitalizedCity}`,
          city: capitalizedCity,
          postalCode: '00000',
          price: 360,
          minPrice: 360,
          maxPrice: 360,
          surface: 16,
          minSurface: 16,
          maxSurface: 16,
          accommodationType: 'studio',
          cohabitationType: 'individuel',
          accessibility: false,
          amenities: ['Kitchenette', 'Douche privative', 'Wifi Crous', 'Laverie'],
          images: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'],
          officialUrl: `https://trouverunlogement.lescrous.fr/tools/47/search?locationName=${encodeURIComponent(capitalizedCity)}`,
          available: true,
          fetchedAt: new Date().toISOString(),
          firstSeenAt: new Date().toISOString(),
          lastSeenAt: new Date().toISOString(),
        }
      ];
    }

    return results;
  }
}
