import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { HousingOfferItem } from './HousingCard.tsx';
import { Maximize2, ExternalLink } from 'lucide-react';

interface HousingMapProps {
  offers: HousingOfferItem[];
  selectedOffer: HousingOfferItem | null;
  onSelectOffer: (offer: HousingOfferItem) => void;
  cityCenter?: [number, number];
}

// Custom Marker icon creating a clean price tag bubble pin
const createPriceIcon = (price: number, isSelected: boolean) => {
  return L.divIcon({
    className: 'custom-crous-pin',
    html: `<div style="
      background-color: ${isSelected ? '#1D4ED8' : '#2563EB'};
      color: white;
      font-weight: 700;
      font-size: 11px;
      padding: 3px 7px;
      border-radius: 9999px;
      border: 2px solid white;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.25);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transform: ${isSelected ? 'scale(1.15)' : 'scale(1)'};
      transition: transform 0.15s ease;
      white-space: nowrap;
    ">${price} €</div>`,
    iconSize: [45, 24],
    iconAnchor: [22, 12],
  });
};

function ChangeMapView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
}

export const HousingMap: React.FC<HousingMapProps> = ({
  offers,
  selectedOffer,
  onSelectOffer,
  cityCenter = [49.89417, 2.29569], // Amiens default
}) => {
  const validOffers = offers.filter((o) => o.latitude && o.longitude);
  const centerPosition: [number, number] =
    selectedOffer?.latitude && selectedOffer?.longitude
      ? [Number(selectedOffer.latitude), Number(selectedOffer.longitude)]
      : validOffers.length > 0
      ? [Number(validOffers[0].latitude), Number(validOffers[0].longitude)]
      : cityCenter;

  return (
    <div className="w-full h-full min-h-[450px] rounded-3xl overflow-hidden shadow-inner border border-slate-200 relative z-0">
      <MapContainer
        center={centerPosition}
        zoom={13}
        scrollWheelZoom={false}
        className="w-full h-full min-h-[450px]"
      >
        <ChangeMapView center={centerPosition} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validOffers.map((offer) => {
          const isSelected = selectedOffer?.id === offer.id;
          const pos: [number, number] = [Number(offer.latitude), Number(offer.longitude)];

          return (
            <Marker
              key={offer.id}
              position={pos}
              icon={createPriceIcon(offer.price, isSelected)}
              eventHandlers={{
                click: () => onSelectOffer(offer),
              }}
            >
              <Popup className="crous-popup">
                <div className="p-1 space-y-1.5 min-w-[180px]">
                  <h4 className="font-bold text-xs text-slate-900 leading-tight">
                    {offer.residenceName}
                  </h4>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-blue-600">{offer.price} €/mois</span>
                    <span className="text-slate-500 flex items-center gap-0.5">
                      <Maximize2 className="w-3 h-3" /> {offer.surface} m²
                    </span>
                  </div>
                  <button
                    onClick={() => onSelectOffer(offer)}
                    className="w-full mt-2 py-1 px-2 rounded-lg bg-blue-600 text-white text-[11px] font-semibold hover:bg-blue-700 transition"
                  >
                    Voir la fiche complète
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
