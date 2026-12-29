import { useEffect, useState } from "react";
import Footer from "./components/Footer";
import {
  createItem,
  deleteItem,
  fetchDashboard,
  fetchItems,
  updateItemStatus,
} from "./services/api";

const INITIAL_FORM = {
  title: "",
  type: "lost",
  location: "",
  contact: "",
  description: "",
};

export default function App() {
  const [stats, setStats] = useState({
    totalReports: 0,
    lostItems: 0,
    foundItems: 0,
    openReports: 0,
    returnedItems: 0,
  });
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ type: "all", status: "all", q: "" });
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAll(nextFilters = filters) {
    setError("");
    try {
      const [dashData, itemsData] = await Promise.all([
        fetchDashboard(),
        fetchItems(nextFilters),
      ]);
      setStats(dashData);
      setItems(Array.isArray(itemsData) ? itemsData : itemsData.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll(filters);
  }, [filters.type, filters.status]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.location.trim()) return;
    setError("");
    try {
      await createItem(form);
      setForm(INITIAL_FORM);
      await loadAll(filters);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusToggle(item) {
    const nextStatus = item.status === "returned" ? "open" : "returned";
    setError("");
    try {
      await updateItemStatus(item._id, nextStatus);
      await loadAll(filters);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError("");
    try {
      await deleteItem(id);
      await loadAll(filters);
    } catch (err) {
      setError(err.message);
    }
  }

  const statCards = [
    { label: "Total Reports", value: stats.totalReports },
    { label: "Lost Items", value: stats.lostItems },
    { label: "Found Items", value: stats.foundItems },
    { label: "Open Reports", value: stats.openReports },
    { label: "Returned", value: stats.returnedItems },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <main className="flex-1 p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Campus Lost &amp; Found Portal</h1>
              <p className="text-sm text-slate-400">MT2 Lab Demo — Live MongoDB Atlas Sync</p>
            </div>
            <button
              onClick={() => loadAll(filters)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm"
            >
              Refresh
            </button>
          </header>

          {error && (
            <div className="p-3 rounded-lg bg-red-950 border border-red-700 text-red-200 text-sm">
              {error}
            </div>
          )}

          <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {statCards.map((card) => (
              <div key={card.label} className="rounded-xl bg-slate-900 border border-slate-800 p-4">
                <p className="text-xs text-slate-400">{card.label}</p>
                <p className="text-2xl font-semibold mt-1">{card.value}</p>
              </div>
            ))}
          </section>

          <section className="grid lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleSubmit}
              className="rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-3 h-fit"
            >
              <h2 className="font-semibold text-lg">Report Lost / Found Item</h2>
              <input
                required
                placeholder="Item title (e.g. Black ID Card)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              >
                <option value="lost">Lost</option>
                <option value="found">Found</option>
              </select>
              <input
                required
                placeholder="Campus location (e.g. Library Block A)"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
              <input
                placeholder="Contact / Roll No."
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Short description..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-500 py-2 text-sm font-medium"
              >
                Submit Report
              </button>
            </form>

            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-wrap gap-2">
                <input
                  placeholder="Search item or location..."
                  value={filters.q}
                  onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && loadAll(filters)}
                  className="flex-1 min-w-48 rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm"
                />
                <select
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm"
                >
                  <option value="all">All Types</option>
                  <option value="lost">Lost</option>
                  <option value="found">Found</option>
                </select>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm"
                >
                  <option value="all">All Status</option>
                  <option value="open">Open</option>
                  <option value="returned">Returned</option>
                </select>
              </div>

              {loading ? (
                <p className="text-sm text-slate-400">Loading reports...</p>
              ) : items.length === 0 ? (
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-6 text-sm text-slate-400">
                  Abhi koi report nahi hai. Left form se pehla item submit karke test karo.
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item._id}
                      className="rounded-xl bg-slate-900 border border-slate-800 p-4 flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{item.title}</h3>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-800 uppercase">
                            {item.type}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-indigo-950 text-indigo-300">
                            {item.status || "open"}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 mt-1">{item.location}</p>
                        {item.description && (
                          <p className="text-sm text-slate-300 mt-1">{item.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => handleStatusToggle(item)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-xs"
                        >
                          {item.status === "returned" ? "Reopen" : "Mark Returned"}
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="px-3 py-1.5 rounded-lg bg-rose-900 hover:bg-rose-800 text-xs"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}