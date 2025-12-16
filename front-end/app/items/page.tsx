"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { api, type Item, type User } from "@/lib/api";
import Image from "next/image";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

type MenuType = "profile" | "inventory" | null;

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [openMenu, setOpenMenu] = useState<MenuType>(null);
  const [user, setUser] = useState<User | null>(null);

  const isRateLimitedRef = useRef(false);
  const isFetchingRef = useRef(false);
  const userLocationRef = useRef<{
    latitude: number;
    longitude: number;
  } | null>(null);

  // Buscar itens com controle de rate limit
  const fetchItems = useCallback(
    async (latitude: number, longitude: number) => {
      if (isRateLimitedRef.current || isFetchingRef.current) return;

      isFetchingRef.current = true;

      try {
        const { items } = await api.getNearbyItems(latitude, longitude);
        setItems(items);
        isRateLimitedRef.current = false;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Falha ao carregar itens";

        // Se for erro 429, pausar requisições por 30 segundos
        if (
          errorMessage.includes("429") ||
          errorMessage.includes("Too Many Requests")
        ) {
          isRateLimitedRef.current = true;
          setTimeout(() => {
            isRateLimitedRef.current = false;
          }, 30000);
        }

        console.error("Erro ao buscar itens:", errorMessage);
      } finally {
        isFetchingRef.current = false;
      }
    },
    []
  );

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setError("Geolocalização não suportada");
      setLoading(false);
      return;
    }

    // Carregar dados do usuário
    const loadUser = async () => {
      try {
        const currentUser = await api.getCurrentUser();
        setUser(currentUser);
      } catch (err) {
        console.error("Erro ao carregar usuário:", err);
      }
    };
    loadUser();

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setUserLocation(location);
        userLocationRef.current = location;

        if (loading) {
          await fetchItems(location.latitude, location.longitude);
          setLoading(false);
        }
      },
      () => {
        setError("Erro ao obter localização");
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
        timeout: 5000,
      }
    );

    // Atualizar itens a cada 15 segundos
    const intervalId = setInterval(() => {
      const location = userLocationRef.current;
      if (location && !isRateLimitedRef.current) {
        fetchItems(location.latitude, location.longitude);
      }
    }, 10000);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      clearInterval(intervalId);
    };
  }, [fetchItems, loading]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-zinc-600 dark:text-zinc-400">
            Obtendo localização...
          </p>
        </div>
      </div>
    );
  }

  if (!userLocation) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <p className="text-zinc-600 dark:text-zinc-400">
          Aguardando localização...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen h-screen w-full bg-zinc-50 dark:bg-zinc-950 relative">
      <MapView userLocation={userLocation} items={items} user={user} />

      {/* Botões flutuantes - estilo Pokémon GO */}
      <div className="absolute top-4 right-4 flex flex-col gap-3 z-[1000]">
        {/* Botão Perfil */}
        <button
          onClick={() => setOpenMenu(openMenu === "profile" ? null : "profile")}
          className="bg-white/90 backdrop-blur-sm rounded-full p-4 shadow-lg hover:bg-white transition-all hover:scale-110 active:scale-95"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-blue-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </button>

        {/* Botão Inventário */}
        <button
          onClick={() =>
            setOpenMenu(openMenu === "inventory" ? null : "inventory")
          }
          className="bg-white/90 backdrop-blur-sm rounded-full p-4 shadow-lg hover:bg-white transition-all hover:scale-110 active:scale-95 relative"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-amber-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
          {user && user.items && user.items.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
              {user.items.length}
            </span>
          )}
        </button>
      </div>

      {/* Menu Perfil */}
      {openMenu === "profile" && user && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-[1001] flex items-end md:items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-t-3xl md:rounded-3xl w-full max-w-md max-h-[80vh] overflow-y-auto shadow-2xl animate-slide-up">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                  Perfil
                </h2>
                <button
                  onClick={() => setOpenMenu(null)}
                  className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-zinc-600 dark:text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Foto e Nome */}
              <div className="flex flex-col items-center mb-6">
                <div className="relative w-24 h-24 mb-4">
                  {user.photoUrl ? (
                    <Image
                      src={user.photoUrl}
                      alt={user.name}
                      fill
                      className="rounded-full object-cover border-4 border-blue-500"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center border-4 border-blue-500">
                      <span className="text-4xl text-white font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                  {user.name}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {user.email}
                </p>
                {user.role === "ADMIN" && (
                  <span className="mt-2 px-3 py-1 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-semibold rounded-full">
                    👑 ADMIN
                  </span>
                )}
              </div>

              {/* Botão Sair */}
              <button
                onClick={() => {
                  api.logout();
                  window.location.href = "/login";
                }}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Menu Inventário */}
      {openMenu === "inventory" && user && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-[1001] flex items-end md:items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-t-3xl md:rounded-3xl w-full max-w-md max-h-[80vh] overflow-y-auto shadow-2xl animate-slide-up">
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                  Inventário
                </h2>
                <button
                  onClick={() => setOpenMenu(null)}
                  className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-zinc-600 dark:text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Lista de Itens */}
              {user.items && user.items.length > 0 ? (
                <div className="space-y-3">
                  {user.items.map((item, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-4xl">💎</div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
                            {item.name}
                          </h3>
                          <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📦</div>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    Nenhum item coletado ainda
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-500 mt-2">
                    Explore o mapa e colete itens!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
