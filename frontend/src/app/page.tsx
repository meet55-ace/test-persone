export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-100 px-6">
      <main className="w-full max-w-md rounded-2xl bg-white p-10 shadow-lg text-center">
        
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-600 text-white text-2xl font-bold">
            P
          </div>
        </div>

        <h1 className="text-4xl font-bold text-zinc-900">
          Persone
        </h1>

        <p className="mt-3 text-zinc-500">
          HR Management System
        </p>

        <button className="mt-8 rounded-lg bg-blue-600 px-6 py-3 text-white font-medium transition hover:bg-blue-700">
          Get Started
        </button>

      </main>
    </div>
  );
}