import { useState, useEffect } from "react";
import Layout from "../../component/layout/Layout";
import axiosInstance from "../../services/api";

const Adjustment = ({ isModal = false, onSuccess, onClose }) => {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState("");
  const [actualStock, setActualStock] = useState("");
  const [reason, setReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchBatches = async () => {
    try {
      const response = await axiosInstance.get("/batches");
      setBatches(
        (response.data.batches || []).filter((batch) => batch.isActive)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch batches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const currentBatch = batches.find((batch) => batch._id === selectedBatch);

  const difference =
    currentBatch && actualStock !== ""
      ? Number(actualStock) - currentBatch.quantity
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedBatch || actualStock === "" || !reason.trim()) {
      setError("Please fill all fields");
      return;
    }

    const newStock = Number(actualStock);

    if (!Number.isInteger(newStock) || newStock < 0) {
      setError("Actual stock must be a valid whole number (0 or more)");
      return;
    }

    if (!currentBatch) {
      setError("Please select a valid batch");
      return;
    }

    if (newStock === currentBatch.quantity) {
      setError("Actual stock is already equal to system stock");
      return;
    }

    try {
      setSubmitting(true);

      // Send "newQuantity" matching backend controller
      const response = await axiosInstance.post("/inventory/adjustment", {
        batchId: selectedBatch,
        newQuantity: newStock,
        reason: reason.trim(),
      });

      const msg = response.data.message || "Stock adjusted successfully";
      setSuccess(msg);
      setActualStock("");
      setReason("");

      await fetchBatches();

      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to adjust stock");
    } finally {
      setSubmitting(false);
    }
  };

  const formContent = (
    <div>
      <div className="mb-6 pr-8">
        <h2 className="text-xl font-bold text-slate-800">Stock Adjustment</h2>
        <p className="text-slate-500 text-sm mt-1">
          Correct system stock according to physical counting.
        </p>
      </div>

      {loading ? (
        <p className="text-slate-500 py-6">Loading batches...</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Select Batch */}
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-700">
              Select Batch <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500"
              required
            >
              <option value="">Choose a batch</option>
              {batches.map((batch) => (
                <option key={batch._id} value={batch._id}>
                  {batch.medicine?.name} - {batch.batchNumber} (Qty:{" "}
                  {batch.quantity})
                </option>
              ))}
            </select>
          </div>

          {/* Current Stock */}
          {currentBatch && (
            <div className="bg-purple-50 border border-purple-200 p-4 rounded-lg text-sm space-y-1.5">
              <p>
                Medicine: <strong>{currentBatch.medicine?.name}</strong>
              </p>
              <p>
                Batch: <strong>{currentBatch.batchNumber}</strong>
              </p>
              <p>
                System Stock: <strong>{currentBatch.quantity}</strong>
              </p>
            </div>
          )}

          {/* Actual Stock */}
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-700">
              Actual Physical Stock <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="1"
              value={actualStock}
              onChange={(e) => setActualStock(e.target.value)}
              placeholder="Enter actual stock quantity"
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
          </div>

          {/* Stock Difference */}
          {difference !== null &&
            Number.isInteger(Number(actualStock)) &&
            Number(actualStock) >= 0 && (
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                <p className="text-xs text-slate-500">Stock Difference</p>
                <p
                  className={`text-xl font-bold mt-1 ${
                    difference > 0
                      ? "text-green-600"
                      : difference < 0
                      ? "text-red-600"
                      : "text-slate-700"
                  }`}
                >
                  {difference > 0 ? "+" : ""}
                  {difference}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {difference > 0
                    ? "Stock will increase"
                    : difference < 0
                    ? "Stock will decrease"
                    : "No stock change"}
                </p>
              </div>
            )}

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-700">
              Reason <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Physical count correction"
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-purple-500"
              rows="3"
              required
            />
          </div>

          {error && (
            <p className="text-red-700 text-sm bg-red-50 border border-red-200 p-3 rounded-lg">
              {error}
            </p>
          )}

          {success && (
            <p className="text-green-700 text-sm bg-green-50 border border-green-200 p-3 rounded-lg">
              {success}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            {isModal && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={submitting || loading}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50 transition"
            >
              {submitting ? "Adjusting Stock..." : "Adjust Stock"}
            </button>
          </div>
        </form>
      )}
    </div>
  );

  if (isModal) return formContent;

  return (
    <Layout title="Stock Adjustment">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        {formContent}
      </div>
    </Layout>
  );
};

export default Adjustment;
