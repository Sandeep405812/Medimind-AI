import { useState, useEffect } from "react";
import { X } from "lucide-react";
import axiosInstance from "../../services/api";

const AddBatch = ({ onClose, onSuccess }) => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    medicine: "",
    batchNumber: "",
    quantity: "",
    purchasePrice: "",
    sellingPrice: "",
    mrp: "",
    manufacturingDate: "",
    expiryDate: "",
  });

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const response = await axiosInstance.get("/medicines");
        setMedicines(response.data.medicine || []);
      } catch {
        setError("Failed to load medicines");
      }
    };

    fetchMedicines();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const sellingPrice = Number(formData.sellingPrice);
    const mrp = Number(formData.mrp);

    if (sellingPrice > mrp) {
      setError("Selling price cannot be greater than MRP");
      return;
    }

    if (new Date(formData.expiryDate) <= new Date(formData.manufacturingDate)) {
      setError("Expiry date must be after manufacturing date");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        medicine: formData.medicine,
        batchNumber: formData.batchNumber,
        quantity: Number(formData.quantity),
        purchasePrice: Number(formData.purchasePrice),
        sellingPrice,
        mrp,
        manufacturingDate: formData.manufacturingDate,
        expiryDate: formData.expiryDate,
      };

      await axiosInstance.post("/batches", payload);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create batch");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-800">Add New Batch</h2>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-red-500 p-1 rounded-lg transition"
          aria-label="Close"
        >
          <X size={22} />
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1 text-slate-700">
            Select Medicine <span className="text-red-500">*</span>
          </label>
          <select
            name="medicine"
            value={formData.medicine}
            onChange={handleChange}
            required
            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">Select Medicine</option>
            {medicines.map((medicine) => (
              <option key={medicine._id} value={medicine._id}>
                {medicine.name} ({medicine.brand})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700">
              Batch Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="batchNumber"
              value={formData.batchNumber}
              onChange={handleChange}
              placeholder="e.g. BATCH-001"
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700">
              Quantity <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="0"
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700">
              Purchase Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="purchasePrice"
              value={formData.purchasePrice}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700">
              Selling Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="sellingPrice"
              value={formData.sellingPrice}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700">
              MRP (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="mrp"
              value={formData.mrp}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700">
              Manufacturing Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="manufacturingDate"
              value={formData.manufacturingDate}
              onChange={handleChange}
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1 text-slate-700">
              Expiry Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleChange}
              required
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 disabled:opacity-50 transition"
          >
            {loading ? "Saving..." : "Save Batch"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddBatch;
