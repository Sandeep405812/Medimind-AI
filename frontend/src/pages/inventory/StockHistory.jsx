import { useState, useEffect } from "react";
import { Search, History, ArrowDownCircle, ArrowUpCircle, SlidersHorizontal } from "lucide-react";
import Layout from "../../component/layout/Layout";
import axiosInstance from "../../services/api";

const StockHistory = () => {
  const [movements, setMovements] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await axiosInstance.get("/inventory/history");
        setMovements(response.data.movements || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to fetch stock history"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  // Counts
  const inCount = movements.filter((m) => m.type === "IN").length;
  const outCount = movements.filter((m) => m.type === "OUT").length;
  const adjCount = movements.filter((m) => m.type === "ADJUSTMENT").length;

  // Filter
  const filteredMovements = movements.filter((item) => {
    const matchesSearch =
      `${item.batch?.medicine?.name || ""} ${item.batch?.batchNumber || ""} ${item.reason || ""} ${item.performedBy?.name || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesType = typeFilter === "ALL" || item.type === typeFilter;

    return matchesSearch && matchesType;
  });

  return (
    <Layout title="Stock History">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Stock Movement History
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Complete audit log of every stock IN, OUT, and adjustment entry.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <History size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Movements</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {movements.length}
              </h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <ArrowDownCircle size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Stock IN</p>
              <h3 className="text-2xl font-bold text-green-700">{inCount}</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <ArrowUpCircle size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Stock OUT</p>
              <h3 className="text-2xl font-bold text-red-600">{outCount}</h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <SlidersHorizontal size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Adjustments</p>
              <h3 className="text-2xl font-bold text-purple-700">
                {adjCount}
              </h3>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search medicine, batch, reason, or user..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500 sm:w-48"
          >
            <option value="ALL">All Types</option>
            <option value="IN">Stock IN</option>
            <option value="OUT">Stock OUT</option>
            <option value="ADJUSTMENT">Adjustment</option>
          </select>
        </div>

        {/* History Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loading ? (
            <p className="text-center py-10 text-slate-500">
              Loading stock history...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">#</th>
                    <th className="p-4">Medicine</th>
                    <th className="p-4">Batch</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Previous</th>
                    <th className="p-4">Change Qty</th>
                    <th className="p-4">New Stock</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4">Performed By</th>
                    <th className="p-4">Date & Time</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovements.length > 0 ? (
                    filteredMovements.map((item, index) => (
                      <tr
                        key={item._id}
                        className="border-t border-slate-100 hover:bg-slate-50"
                      >
                        <td className="p-4 text-slate-500">{index + 1}</td>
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
                          {item.previousStock}
                        </td>
                        <td className="p-4 font-semibold">{item.quantity}</td>
                        <td className="p-4 font-semibold text-slate-800">
                          {item.newStock}
                        </td>
                        <td className="p-4 text-slate-600 max-w-xs">
                          {item.reason || "-"}
                        </td>
                        <td className="p-4">
                          <p className="text-slate-800 font-medium">
                            {item.performedBy?.name || "N/A"}
                          </p>
                          <p className="text-xs text-slate-500 capitalize">
                            {item.performedBy?.role || ""}
                          </p>
                        </td>
                        <td className="p-4 text-slate-500 whitespace-nowrap">
                          {new Date(item.createdAt).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="10"
                        className="text-center py-10 text-slate-500"
                      >
                        No stock movements found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default StockHistory;
