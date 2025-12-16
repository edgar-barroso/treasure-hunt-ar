"use client";

import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Item, User } from "@/lib/api";

interface MapViewProps {
  userLocation: { latitude: number; longitude: number };
  items: Item[];
  user?: User | null;
}

// Componente para atualizar o centro do mapa quando a localização muda
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    // Manter o mapa sempre centralizado no usuário
    map.setView(center, map.getZoom(), {
      animate: true,
      duration: 0.5,
    });

    // Desabilitar movimento do mapa (arrastar)
    map.dragging.disable();
    map.touchZoom.disable();
    map.doubleClickZoom.disable();
    map.scrollWheelZoom.disable(); // Manter zoom com scroll
    map.boxZoom.disable();
    map.keyboard.disable();
  }, [center, map]);

  return null;
}

// Função para criar ícone do usuário com foto
const createUserIcon = (photoUrl?: string | null, name?: string) => {
  const displayContent = photoUrl
    ? `<img src="${photoUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;" />`
    : `<span style="color: white; font-size: 20px; font-weight: bold;">${
        name?.charAt(0).toUpperCase() || "👤"
      }</span>`;

  return L.divIcon({
    className: "custom-user-marker",
    html: `
      <div style="
        width: 40px;
        height: 40px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: 4px solid white;
        border-radius: 50%;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3), 0 0 0 4px rgba(102, 126, 234, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        position: relative;
      ">
        ${displayContent}
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

// Ícone personalizado para itens (tesouro)
import { FiGift } from "react-icons/fi";
// ...existing code...
const itemIcon = L.divIcon({
  className: "custom-item-marker",
  html: `
    <div style="
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%);
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      animation: bounce 2s infinite;
    ">
      <span style="display: flex; align-items: center; justify-content: center; color: #fff;">
        <svg xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\" stroke-width=\"2\" width=\"20\" height=\"20\"><rect x=\"3\" y=\"8\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M12 8V3m0 0c-1.657 0-3 1.343-3 3 0 1.657 1.343 3 3 3s3-1.343 3-3c0-1.657-1.343-3-3-3z\"/></svg>
      </span>
    </div>
    <style>
      @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-5px); }
      }
    </style>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

export default function MapView({ userLocation, items, user }: MapViewProps) {
  const router = useRouter();
  const center: [number, number] = [
    userLocation.latitude,
    userLocation.longitude,
  ];
  const radius = 70; // 70 metros
  const userIcon = createUserIcon(user?.photoUrl, user?.name);

  return (
    <MapContainer
      center={center}
      zoom={32}
      style={{ height: "100%", width: "100%" }}
      zoomControl={false}
      dragging={false}
      touchZoom={false}
      doubleClickZoom={false}
      scrollWheelZoom={false}
      boxZoom={false}
      keyboard={false}
    >
      <MapUpdater center={center} />

      {/* Camada de Mapa */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />

      {/* Círculo de raio de busca (500m) */}
      <Circle
        center={center}
        radius={radius}
        pathOptions={{
          color: "#3B82F6",
          fillColor: "#3B82F6",
          fillOpacity: 0.1,
          weight: 2,
          dashArray: "5, 5",
        }}
      />

      {/* Marcador do usuário */}
      <Marker position={center} icon={userIcon}>
        <Popup>
          <div className="text-center p-2">
            <p className="font-semibold text-blue-600">Você está aqui</p>
            <p className="text-xs text-zinc-600">Alcance: {radius}m</p>
          </div>
        </Popup>
      </Marker>

      {/* Marcadores dos itens */}
      {items.map((item) => (
        <Marker
          key={item.id}
          position={[item.latitude, item.longitude]}
          icon={itemIcon}
        >
          <Popup maxWidth={250}>
            <div className="p-2">
              <h3 className="font-bold text-lg text-zinc-900 mb-1">
                {item.name}
              </h3>
              <p className="text-sm text-zinc-600 mb-3">{item.description}</p>
              <div className="text-xs text-zinc-500 mb-3">
                📍 {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
              </div>
              <button
                onClick={() => router.push(`/items/${item.id}`)}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors text-sm"
              >
                👁️ Ver Detalhes
              </button>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
