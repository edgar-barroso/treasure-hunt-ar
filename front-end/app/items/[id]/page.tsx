"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { api, type Item } from "@/lib/api";

export default function ItemDetailPage() {
  const router = useRouter();
  const params = useParams();
  const itemId = params.id as string;

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [collecting, setCollecting] = useState(false);
  const [error, setError] = useState("");
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    const loadItem = async () => {
      try {
        const itemData = await api.getItem(itemId);
        setItem(itemData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Falha ao carregar item");
      } finally {
        setLoading(false);
      }
    };

    // Obter localização do usuário
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        () => {
          console.error("Erro ao obter localização");
        }
      );
    }

    loadItem();
  }, [itemId]);

  const calculateDistance = () => {
    if (!userLocation || !item) return null;

    const R = 6371000; // Raio da Terra em metros
    const dLat = ((item.latitude - userLocation.latitude) * Math.PI) / 180;
    const dLng = ((item.longitude - userLocation.longitude) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((userLocation.latitude * Math.PI) / 180) *
        Math.cos((item.latitude * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
  };

  const handleCollect = async () => {
    if (!item) return;

    const distance = calculateDistance();
    if (distance && distance > 70) {
      setError("Você está muito longe deste item! Aproxime-se até 70 metros.");
      return;
    }

    setCollecting(true);
    setError("");

    try {
      await api.collectItem(
        item.id,
        userLocation!.latitude!,
        userLocation!.longitude!
      );
      alert("Item coletado com sucesso! 🎉");
      router.push("/items");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao coletar item");
    } finally {
      setCollecting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-zinc-600 dark:text-zinc-400">
            Carregando item...
          </p>
        </div>
      </div>
    );
  }

  if (error && !item) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <Link
            href="/items"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors inline-block"
          >
            Voltar ao Mapa
          </Link>
        </div>
      </div>
    );
  }

  if (!item) return null;

  const distance = calculateDistance();
  const isInRange = distance ? distance <= 70 : false;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/items"
            className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 mb-4"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Voltar ao Mapa
          </Link>
        </div>

        {/* Item Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl overflow-hidden">
          {/* Item Icon */}
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-12 text-center">
            <div className="text-8xl mb-4">💎</div>
            <h1 className="text-3xl font-bold text-white">{item.name}</h1>
          </div>

          {/* Item Details */}
          <div className="p-8 space-y-6">
            <div>
              <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-2">
                Descrição
              </h2>
              <p className="text-lg text-zinc-900 dark:text-zinc-100">
                {item.description}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-2">
                Localização
              </h2>
              <p className="text-zinc-900 dark:text-zinc-100">
                📍 {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
              </p>
            </div>

            {distance !== null && (
              <div>
                <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-2">
                  Distância
                </h2>
                <div className="flex items-center">
                  <p
                    className={`text-lg font-semibold ${
                      isInRange
                        ? "text-green-600 dark:text-green-400"
                        : "text-orange-600 dark:text-orange-400"
                    }`}
                  >
                    {distance < 1000
                      ? `${distance.toFixed(0)}m`
                      : `${(distance / 1000).toFixed(2)}km`}
                  </p>
                  {isInRange && (
                    <span className="ml-3 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-sm font-medium">
                      ✓ Ao alcance
                    </span>
                  )}
                  {!isInRange && (
                    <span className="ml-3 px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-sm font-medium">
                      ⚠ Fora de alcance
                    </span>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">
                  {error}
                </p>
              </div>
            )}

            {!isInRange && distance !== null && (
              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                <p className="text-sm text-orange-600 dark:text-orange-400">
                  Você precisa estar a até 70 metros do item para coletá-lo.
                  Aproxime-se mais {(distance - 70).toFixed(0)}m!
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="pt-4">
              <button
                onClick={handleCollect}
                disabled={collecting || !isInRange || !userLocation}
                className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-400 disabled:cursor-not-allowed text-white font-bold text-lg rounded-xl transition-colors shadow-lg hover:shadow-xl"
              >
                {collecting
                  ? "Coletando..."
                  : !userLocation
                  ? "Obtendo localização..."
                  : !isInRange
                  ? "🔒 Fora de Alcance"
                  : "🎁 Coletar Item"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
