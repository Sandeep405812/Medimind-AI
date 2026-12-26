import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Package,
  AlertTriangle,
  Clock,
} from "lucide-react";
import Layout from "../../component/layout/Layout";
import axiosInstance from "../../services/api";
import AddBatch from "./AddBatch";
import EditBatch from "./EditBatch";

const BatchList = () => {
  const [batches, setBatches] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [modalType, setModalType] = useState("");

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }
  const canDelete = user?.role === "admin" || user?.role === "pharmacist";

  const showSuccess = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  // Fetch Batches
  const fetchBatches = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axiosInstance.get("/batches");
      setBatches(response.data.batches || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch batches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const closeModal = () => {
    setSelectedBatch(null);
    setModalType("");
  };

  // Delete Batch
  const handleDelete = async () => {
    try {
      await axiosInstance.delete(`/batches/${selectedBatch._id}`);
      closeModal();
      showSuccess("Batch deleted successfully");
      fetchBatches();
    } catch (err) {
      closeModal();
      setError(err.response?.data?.message || "Failed to delete batch");
    }
  };

  // Date helpers
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const next30Days = new Date(today);
  next30Days.setDate(today.getDate() + 30);

  const getBatchStatus = (batch) => {
    const expiry = new Date(batch.expiryDate);
    expiry.setHours(0, 0, 0, 0);

    if (expiry < today) return "expired";
    if (expiry <= next30Days) return "expiring";
    if (batch.quantity <= 50) return "low";
    return "active";
  };

  // Summary counts
  const activeCount = batches.filter(
    (b) => getBatchStatus(b) === "active"
  ).length;
  const expiringCount = batches.filter(
    (b) => getBatchStatus(b) === "expiring"
  ).length;
  const expiredCount = batches.filter(
    (b) => getBatchStatus(b) === "expired"
  ).length;
  const lowStockCount = batches.filter((b) => b.quantity <= 50).length;

  // Filter batches
  const filteredBatches = batches.filter((batch) => {
    const matchesSearch =
      `${batch.medicine?.name || ""} ${batch.batchNumber || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const status = getBatchStatus(batch);
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "low" && batch.quantity <= 50) ||
      status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <Layout title="Batches">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Batch Management
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Track medicine batches, pricing, stock levels, and expiry dates.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 bg-teal-600 text-white px-4 py-2.5 rounded-lg hover:bg-teal-700 font-medium text-sm transition shadow-sm"
          >
            <Plus size={18} />
            Add Batch
          </button>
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
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Batches</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {batches.length}
              </h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <Package size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Healthy Active</p>
              <h3 className="text-2xl font-bold text-green-700">
                {activeCount}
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
                {lowStockCount}
              </h3>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Expiring / Expired</p>
              <h3 className="text-2xl font-bold text-red-600">
                {expiringCount} / {expiredCount}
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
              placeholder="Search medicine or batch number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500 sm:w-48"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="low">Low Stock</option>
            <option value="expiring">Expiring Soon</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {/* Batch Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loading ? (
            <p className="text-center py-10 text-slate-500">
              Loading batches...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">#</th>
                    <th className="p-4">Medicine</th>
                    <th className="p-4">Batch No.</th>
                    <th className="p-4">Qty</th>
                    <th className="p-4">Purchase</th>
                    <th className="p-4">Selling</th>
                    <th className="p-4">MRP</th>
                    <th className="p-4">Expiry Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBatches.length > 0 ? (
                    filteredBatches.map((batch, index) => {
                      const status = getBatchStatus(batch);
                      return (
                        <tr
                          key={batch._id}
                          className="border-t border-slate-100 hover:bg-slate-50"
                        >
                          <td className="p-4 text-slate-500">{index + 1}</td>
                          <td className="p-4 font-medium text-slate-800">
                            {batch.medicine?.name || "N/A"}
                          </td>
                          <td className="p-4 text-slate-600">
                            {batch.batchNumber}
                          </td>
                          <td className="p-4 font-semibold">
                            <span
                              className={
                                batch.quantity <= 50
                                  ? "text-amber-600"
                                  : "text-slate-800"
                              }
                            >
                              {batch.quantity}
                            </span>
                          </td>
                          <td className="p-4">₹{batch.purchasePrice}</td>
                          <td className="p-4">₹{batch.sellingPrice}</td>
                          <td className="p-4">₹{batch.mrp}</td>
                          <td className="p-4 text-slate-600">
                            {batch.expiryDate
                              ? new Date(batch.expiryDate).toLocaleDateString(
                                  "en-IN"
                                )
                              : "N/A"}
                          </td>
                          <td className="p-4">
                            {status === "expired" ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                                Expired
                              </span>
                            ) : status === "expiring" ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                                Expiring Soon
                              </span>
                            ) : status === "low" ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                Low Stock
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => {
                                  setSelectedBatch(batch);
                                  setModalType("edit");
                                }}
                                className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                                title="Edit Batch"
                              >
                                <Pencil size={17} />
                              </button>

                              {canDelete && (
                                <button
                                  onClick={() => {
                                    setSelectedBatch(batch);
                                    setModalType("delete");
                                  }}
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                                  title="Delete Batch"
                                >
                                  <Trash2 size={17} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="10"
                        className="text-center py-10 text-slate-500"
                      >
                        No batches found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add Batch Modal */}
        {showForm && (
          <div
            onClick={() => setShowForm(false)}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-2xl rounded-2xl p-6 max-h-[90vh] overflow-y-auto shadow-xl"
            >
              <AddBatch
                onClose={() => setShowForm(false)}
                onSuccess={() => {
                  showSuccess("Batch created successfully");
                  fetchBatches();
                }}
              />
            </div>
          </div>
        )}

        {/* Edit Batch Modal */}
        {selectedBatch && modalType === "edit" && (
          <div
            onClick={closeModal}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-2xl rounded-2xl p-6 max-h-[90vh] overflow-y-auto shadow-xl"
            >
              <EditBatch
                batch={selectedBatch}
                onClose={closeModal}
                onSuccess={() => {
                  showSuccess("Batch updated successfully");
                  fetchBatches();
                }}
              />
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {selectedBatch && modalType === "delete" && (
          <div
            onClick={closeModal}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
            >
              <h3 className="text-xl font-bold text-slate-800">
                Delete Batch
              </h3>
              <p className="mt-3 text-sm text-slate-600">
                Are you sure you want to delete batch{" "}
                <strong>{selectedBatch.batchNumber}</strong>?
              </p>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default BatchList;
