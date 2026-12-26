import { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, Pill } from "lucide-react";
import Layout from "../../component/layout/Layout";
import axiosInstance from "../../services/api";
import AddMedicine from "./AddMedicine";
import EditMedicine from "./EditMedicine";

const CATEGORIES = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Injection",
  "Cream",
  "Drops",
  "Other",
];

const MedicineList = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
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

  // Fetch Medicines
  const fetchMedicines = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axiosInstance.get("/medicines");
      setMedicines(response.data.medicine || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch medicines");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const closeModal = () => {
    setSelectedMedicine(null);
    setModalType("");
  };

  // Delete Medicine
  const handleDelete = async () => {
    try {
      await axiosInstance.delete(`/medicines/${selectedMedicine._id}`);
      closeModal();
      showSuccess("Medicine deleted successfully");
      fetchMedicines();
    } catch (err) {
      closeModal();
      setError(err.response?.data?.message || "Failed to delete medicine");
    }
  };

  // Search & Category Filter
  const filteredMedicines = medicines.filter((medicine) => {
    const matchesSearch =
      `${medicine.name || ""} ${medicine.genericName || ""} ${medicine.brand || ""} ${medicine.manufacturer || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      !categoryFilter || medicine.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <Layout title="Medicines">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Medicine Management
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Add, update, and manage all medicines in your pharmacy.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 bg-teal-600 text-white px-4 py-2.5 rounded-lg hover:bg-teal-700 font-medium text-sm transition shadow-sm"
          >
            <Plus size={18} />
            Add Medicine
          </button>
        </div>

        {/* Feedback Alerts */}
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

        {/* Summary Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <Pill size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm">Total Medicines</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {medicines.length}
              </h3>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Search size={22} />
            </div>
            <div>
              <p className="text-slate-500 text-sm">Showing Results</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {filteredMedicines.length}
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
              placeholder="Search by name, generic, brand, manufacturer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-slate-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500 sm:w-48"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Medicine Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loading ? (
            <p className="text-center py-10 text-slate-500">
              Loading medicines...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">#</th>
                    <th className="p-4">Medicine Name</th>
                    <th className="p-4">Generic Name</th>
                    <th className="p-4">Brand</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Manufacturer</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMedicines.length > 0 ? (
                    filteredMedicines.map((medicine, index) => (
                      <tr
                        key={medicine._id}
                        className="border-t border-slate-100 hover:bg-slate-50"
                      >
                        <td className="p-4 text-slate-500">{index + 1}</td>
                        <td className="p-4 font-medium text-slate-800">
                          {medicine.name}
                        </td>
                        <td className="p-4 text-slate-600">
                          {medicine.genericName || "-"}
                        </td>
                        <td className="p-4 text-slate-600">
                          {medicine.brand}
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
                            {medicine.category}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600">
                          {medicine.manufacturer || "-"}
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedMedicine(medicine);
                                setModalType("edit");
                              }}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                              title="Edit Medicine"
                            >
                              <Pencil size={17} />
                            </button>

                            {canDelete && (
                              <button
                                onClick={() => {
                                  setSelectedMedicine(medicine);
                                  setModalType("delete");
                                }}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                                title="Delete Medicine"
                              >
                                <Trash2 size={17} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center py-10 text-slate-500"
                      >
                        No medicines found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add Medicine Modal */}
        {showForm && (
          <div
            onClick={() => setShowForm(false)}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-2xl rounded-2xl p-6 max-h-[90vh] overflow-y-auto shadow-xl"
            >
              <AddMedicine
                onClose={() => setShowForm(false)}
                onSuccess={() => {
                  showSuccess("Medicine added successfully");
                  fetchMedicines();
                }}
              />
            </div>
          </div>
        )}

        {/* Edit Medicine Modal */}
        {selectedMedicine && modalType === "edit" && (
          <div
            onClick={closeModal}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-2xl rounded-2xl p-6 max-h-[90vh] overflow-y-auto shadow-xl"
            >
              <EditMedicine
                medicine={selectedMedicine}
                onClose={closeModal}
                onSuccess={() => {
                  showSuccess("Medicine updated successfully");
                  fetchMedicines();
                }}
              />
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {selectedMedicine && modalType === "delete" && (
          <div
            onClick={closeModal}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
            >
              <h3 className="text-xl font-bold text-slate-800">
                Delete Medicine
              </h3>
              <p className="mt-3 text-sm text-slate-600">
                Are you sure you want to delete{" "}
                <strong>{selectedMedicine.name}</strong>?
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

export default MedicineList;
