const apps = [
  {
    name: "Student Management System",
    description: "Manage students, records, and data",
    link: "#",
  },
  {
    name: "Weather App",
    description: "Check real-time weather updates",
    link: "#",
  },
  {
    name: "ToDo App",
    description: "Organize and track your daily tasks",
    link: "#",
  },
];

export default function OtherApps() {
  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-10 text-white">
      <h1 className="mb-2 text-3xl font-bold">Other Apps</h1>
      <p className="mb-8 text-zinc-400">Explore more tools built for your daily needs</p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map((app) => (
          <div
            key={app.name}
            className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_30px_rgba(249,115,22,0.2)]"
          >
            <h2 className="mb-2 text-lg font-semibold">{app.name}</h2>

            <p className="mb-6 text-sm text-zinc-400">{app.description}</p>

            <button
              onClick={() => alert("Link will be added later")}
              className="w-full rounded-lg bg-orange-500 py-2 transition hover:bg-orange-400"
            >
              Open App →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
