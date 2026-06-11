export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center px-6 py-16">
      <div className="max-w-2xl w-full">
        <h1 className="text-4xl font-bold mb-4 text-white">
          Job Title Normaliser API
        </h1>
        <p className="text-gray-400 text-lg mb-10">
          Convert messy, inconsistent job titles into structured data. Returns
          normalised title, department, seniority band, function area, and
          management classification.
        </p>
        <div className="space-y-6">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-3">
              POST /api/normalise
            </h2>
            <pre className="text-sm text-gray-300 overflow-x-auto">{`{ "title": "Head of People" }`}</pre>
            <div className="mt-4 pt-4 border-t border-gray-800">
              <pre className="text-sm text-green-400 overflow-x-auto">{`{
  "normalised_title": "Head of People",
  "department": "HR & People",
  "seniority": "Director / Head",
  "seniority_band": 4,
  "is_management": true,
  "confidence": 0.98
}`}</pre>
            </div>
          </div>
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-3">POST /api/batch</h2>
            <p className="text-gray-400 text-sm">Normalise up to 100 titles in a single request.</p>
          </div>
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h2 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-3">GET /api/health</h2>
            <p className="text-gray-400 text-sm">Service status and endpoint reference.</p>
          </div>
        </div>
        <p className="mt-10 text-gray-600 text-sm">Available on RapidAPI · APILayer · Zyla API Hub</p>
      </div>
    </main>
  );
}
