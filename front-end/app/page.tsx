import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900 font-sans px-4">
      <main className="w-full max-w-4xl text-center space-y-12 py-16">
        <div className="space-y-6">
          <h1 className="text-6xl font-bold bg-linear-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
            Treasure Hunt AR
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Explore o mundo ao seu redor, encontre tesouros escondidos e colete itens em realidade aumentada
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          <div className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-lg">
            <div className="text-4xl mb-4">🗺️</div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              Explore
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Use geolocalização para encontrar itens próximos a você
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-lg">
            <div className="text-4xl mb-4">💎</div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              Colete
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Encontre e colete tesouros escondidos no mundo real
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-lg">
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              Crie
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Adicione seus próprios itens para outros exploradores encontrarem
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            Começar Agora
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-zinc-50 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-semibold rounded-full border-2 border-zinc-300 dark:border-zinc-700 transition-all"
          >
            Fazer Login
          </Link>
        </div>

        <div className="pt-12 border-t border-zinc-200 dark:border-zinc-800">
          <p className="text-sm text-zinc-500 dark:text-zinc-500">
            Powered by Next.js + NestJS + PostgreSQL + MinIO
          </p>
        </div>
      </main>
    </div>
  );
}

