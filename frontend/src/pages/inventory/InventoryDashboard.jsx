import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  SlidersHorizontal,
  Warehouse,
  Package,
  AlertTriangle,
  Clock,
  X,
} from "lucide-react";
import Layout from "../../component/layout/Layout";
import axiosInstance from "../../services/api";
import StockIn from "./StockIn";
import StockOut from "./StockOut";
import Adjustment from "./Adjustment";

const InventoryDashboard = () => {
  const [batches, setBatches] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Modal states
  const [activeModal, setActiveModal] = useState(""); // "in" | "out" | "adjustment" | ""

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }
  const canAdjust = user?.role === "admin" || user?.role === "pharmacist";

  const showSuccess = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  // Fetch dashboard data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [batchResponse, movementResponse] = await Promise.all([
        axiosInstance.get("/batches"),
        axiosInstance.get("/inventory/history"),
      ]);

      setBatches(batchResponse.data.batches || []);
      setMovements(movementResponse.data.movements || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to fetch inventory data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Inventory calculations
  const totalStock = batches.reduce((total, b) => total + (b.quantity || 0), 0);
  const totalBatches = batches.length;
  const lowStock = batches.filter((b) => b.quantity <= 50).length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const next90Days = new Date(today);
  next90Days.setDate(next90Days.getDate() + 90);

  const nearExpiry = batches.filter((batch) => {
    const expiryDate = new Date(batch.expiryDate);
    expiryDate.setHours(0, 0, 0, 0);
    return expiryDate >= today && expiryDate <= next90Days;
  }).length;

  const handleModalClose = () => {
    setActiveModal("");
  };

  const handleActionSuccess = (text) => {
    setActiveModal("");
    showSuccess(text);
    fetchData();
  };

  return (
    <Layout title="Inventory">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Inventory Management
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Add stock, remove stock, make adjustments, and track movements.
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}
        {message && (
          <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
            {message}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Warehouse size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Stock</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : totalStock}
              </h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Batches</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {loading ? "..." : totalBatches}
              </h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Low Stock (≤ 50)</p>
              <h3 className="text-2xl font-bold text-amber-600">
                {loading ? "..." : lowStock}
              </h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Near Expiry (90d)</p>
              <h3 className="text-2xl font-bold text-orange-600">
                {loading ? "..." : nearExpiry}
              </h3>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-3">
            Quick Actions
          </h3>

          <div
            className={`grid grid-cols-1 gap-4 ${
              canAdjust ? "md:grid-cols-3" : "md:grid-cols-2"
            }`}
          >
            <button
              onClick={() => setActiveModal("in")}
              className="text-left bg-white p-5 rounded-xl border border-slate-200 hover:shadow-md hover:border-green-400 transition"
            >
              <div className="bg-green-600 text-white w-11 h-11 rounded-xl flex items-center justify-center mb-4">
                <ArrowDownCircle size={22} />
              </div>
              <h4 className="font-semibold text-slate-800">Stock IN</h4>
              <p className="text-sm text-slate-500 mt-1">
                Add received stock to an existing batch
              </p>
            </button>

            <button
              onClick={() => setActiveModal("out")}
              className="text-left bg-white p-5 rounded-xl border border-slate-200 hover:shadow-md hover:border-red-400 transition"
            >
              <div className="bg-red-600 text-white w-11 h-11 rounded-xl flex items-center justify-center mb-4">
                <ArrowUpCircle size={22} />
              </div>
              <h4 className="font-semibold text-slate-800">Stock OUT</h4>
              <p className="text-sm text-slate-500 mt-1">
                Remove sold or damaged stock from a batch
              </p>
            </button>

            {canAdjust && (
              <button
                onClick={() => setActiveModal("adjustment")}
                className="text-left bg-white p-5 rounded-xl border border-slate-200 hover:shadow-md hover:border-purple-400 transition"
              >
                <div className="bg-purple-600 text-white w-11 h-11 rounded-xl flex items-center justify-center mb-4">
                  <SlidersHorizontal size={22} />
                </div>
                <h4 className="font-semibold text-slate-800">Adjustment</h4>
                <p className="text-sm text-slate-500 mt-1">
                  Match system stock with physical count
                </p>
              </button>
            )}
          </div>
        </div>

        {/* Recent Stock Movements */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">
              Recent Stock Movements
            </h3>
            <Link
              to="/stock-history"
              className="text-sm text-teal-600 font-medium hover:underline"
            >
              View Full History
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Medicine</th>
                  <th className="p-4">Batch</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Prev → New</th>
                  <th className="p-4">Qty</th>
                  <th className="p-4">Performed By</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-slate-500">
                      Loading movements...
                    </td>
                  </tr>
                ) : movements.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-slate-500">
                      No stock movements found.
                    </td>
                  </tr>
                ) : (
                  movements.slice(0, 8).map((item) => (
                    <tr
                      key={item._id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="p-4 font-medium text-slate-800">
                        {item.batch?.medicine?.name || "N/A"}
                      </td>
                      <td className="p-4 text-slate-600">
                        {item.batch?.batchNumber || "N/A"}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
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
                      <td className="p-4 text-slate-600">
                        {item.previousStock} → {item.newStock}
                      </td>
                      <td className="p-4 font-medium">{item.quantity}</td>
                      <td className="p-4 text-slate-600">
                        {item.performedBy?.name || "N/A"}
                      </td>
                      <td className="p-4 text-slate-500">
                        {new Date(item.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modals */}
        {activeModal && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={handleModalClose}
          >
            <div
              className="bg-white w-full max-w-xl rounded-2xl shadow-xl relative max-h-[90vh] overflow-y-auto p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={handleModalClose}
                className="absolute top-5 right-5 text-slate-400 hover:text-red-500 p-1 rounded-lg transition"
                aria-label="Close popup"
              >
                <X size={22} />
              </button>

              {activeModal === "in" && (
                <StockIn
                  isModal
                  onSuccess={() =>
                    handleActionSuccess("Stock added successfully!")
                  }
                  onClose={handleModalClose}
                />
              )}

              {activeModal === "out" && (
                <StockOut
                  isModal
                  onSuccess={() =>
                    handleActionSuccess("Stock removed successfully!")
                  }
                  onClose={handleModalClose}
                />
              )}

              {activeModal === "adjustment" && (
                <Adjustment
                  isModal
                  onSuccess={() =>
                    handleActionSuccess("Stock adjusted successfully!")
                  }
                  onClose={handleModalClose}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default InventoryDashboard;
