import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Pill,
  Package,
  AlertTriangle,
  Clock,
  ArrowUpRight,
} from "lucide-react";
import Layout from "../../component/layout/Layout";
import axiosInstance from "../../services/api";

function PharmacistDashboard() {
  const [medicines, setMedicines] = useState([]);
  const [batches, setBatches] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [medRes, batchRes, moveRes] = await Promise.all([
          axiosInstance.get("/medicines"),
          axiosInstance.get("/batches"),
          axiosInstance.get("/inventory/history"),
        ]);

        setMedicines(medRes.data.medicine || []);
        setBatches(batchRes.data.batches || []);
        setMovements(moveRes.data.movements || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const lowStockBatches = batches.filter((b) => b.quantity <= 50);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const next30Days = new Date(today);
  next30Days.setDate(today.getDate() + 30);

  const expiredBatches = batches.filter((b) => new Date(b.expiryDate) < today);
  const expiringSoonBatches = batches.filter((b) => {
    const exp = new Date(b.expiryDate);
    return exp >= today && exp <= next30Days;
  });

  return (
    <Layout title="Pharmacist Dashboard">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-cyan-600 to-teal-700 rounded-2xl p-6 text-white shadow-sm">
          <h2 className="text-2xl font-bold">
            Welcome back, {user?.name || "Pharmacist"}!
          </h2>
          <p className="text-cyan-100 mt-1 text-sm">
            Monitor medicine expiry dates, stock levels, and inventory adjustments.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Pill size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Medicines</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : medicines.length}
              </h3>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Active Batches</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : batches.length}
              </h3>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Low Stock</p>
              <h3 className="text-2xl font-bold text-amber-600">
                {loading ? "..." : lowStockBatches.length}
              </h3>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Expiring / Expired</p>
              <h3 className="text-2xl font-bold text-red-600">
                {loading ? "..." : `${expiringSoonBatches.length} / ${expiredBatches.length}`}
              </h3>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            to="/inventory/stock-in"
            className="bg-white border border-slate-200 hover:border-teal-400 rounded-xl p-4 flex items-center justify-between transition"
          >
            <span className="font-medium text-slate-700 text-sm">Add Stock (IN)</span>
            <ArrowUpRight size={18} className="text-teal-600" />
          </Link>
          <Link
            to="/inventory/stock-out"
            className="bg-white border border-slate-200 hover:border-teal-400 rounded-xl p-4 flex items-center justify-between transition"
          >
            <span className="font-medium text-slate-700 text-sm">Remove Stock (OUT)</span>
            <ArrowUpRight size={18} className="text-teal-600" />
          </Link>
          <Link
            to="/inventory/adjustment"
            className="bg-white border border-slate-200 hover:border-teal-400 rounded-xl p-4 flex items-center justify-between transition"
          >
            <span className="font-medium text-slate-700 text-sm">Stock Adjustment</span>
            <ArrowUpRight size={18} className="text-teal-600" />
          </Link>
        </div>

        {/* Recent Movements */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Recent Stock Movements</h3>
            <Link to="/stock-history" className="text-xs text-teal-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3.5">Medicine</th>
                  <th className="p-3.5">Batch</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Quantity</th>
                  <th className="p-3.5">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="p-6 text-center text-slate-500">
                      Loading...
                    </td>
                  </tr>
                ) : movements.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-6 text-center text-slate-500">
                      No stock movements found
                    </td>
                  </tr>
                ) : (
                  movements.slice(0, 6).map((item) => (
                    <tr key={item._id} className="border-t border-slate-100">
                      <td className="p-3.5 font-medium text-slate-800">
                        {item.batch?.medicine?.name || "N/A"}
                      </td>
                      <td className="p-3.5 text-slate-600">
                        {item.batch?.batchNumber || "N/A"}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            item.type === "IN"
                              ? "bg-green-100 text-green-700"
                              : item.type === "OUT"
                              ? "bg-red-100 text-red-700"
                              : "bg-purple-100 text-purple-700"
                          }`}
                        >
                          {item.type}
                        </span>
                      </td>
                      <td className="p-3.5">{item.quantity}</td>
                      <td className="p-3.5 text-slate-500">
                        {new Date(item.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default PharmacistDashboard;
