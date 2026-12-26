import { useState, useEffect } from "react";
import Layout from "../../component/layout/Layout";
import axiosInstance from "../../services/api";

const StockIn = ({ isModal = false, onSuccess, onClose }) => {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState("");
  const [quantity, setQuantity] = useState("");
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
  const isExpired =
    currentBatch && new Date(currentBatch.expiryDate) <= new Date();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedBatch || !quantity || !reason.trim()) {
      setError("Please fill all fields");
      return;
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      setError("Quantity must be a positive whole number");
      return;
    }

    if (isExpired) {
      setError("Cannot add stock to an expired batch");
      return;
    }

    try {
      setSubmitting(true);

      const response = await axiosInstance.post("/inventory/stock-in", {
        batchId: selectedBatch,
        quantity: qty,
        reason: reason.trim(),
      });

      const msg = response.data.message || "Stock added successfully";
      setSuccess(msg);
      setQuantity("");
      setReason("");

      await fetchBatches();

      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add stock");
    } finally {
      setSubmitting(false);
    }
  };

  const formContent = (
    <div>
      <div className="mb-6 pr-8">
        <h2 className="text-xl font-bold text-slate-800">Stock IN</h2>
        <p className="text-slate-500 text-sm mt-1">
          Add received stock to an existing medicine batch.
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
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500"
              required
            >
              <option value="">Choose a batch</option>
              {batches.map((batch) => {
                const expired = new Date(batch.expiryDate) <= new Date();
                return (
                  <option key={batch._id} value={batch._id}>
                    {batch.medicine?.name} - {batch.batchNumber} (Qty:{" "}
                    {batch.quantity}){expired ? " [Expired]" : ""}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Selected Batch Details */}
          {currentBatch && (
            <div
              className={`p-4 rounded-lg border text-sm space-y-1.5 ${
                isExpired
                  ? "bg-red-50 border-red-200"
                  : "bg-green-50 border-green-200"
              }`}
            >
              <p>
                Medicine: <strong>{currentBatch.medicine?.name}</strong>
              </p>
              <p>
                Batch: <strong>{currentBatch.batchNumber}</strong>
              </p>
              <p>
                Current Stock: <strong>{currentBatch.quantity}</strong>
              </p>
              <p>
                Expiry:{" "}
                <strong>
                  {new Date(currentBatch.expiryDate).toLocaleDateString("en-IN")}
                </strong>
                {isExpired && (
                  <span className="ml-2 text-red-600 font-semibold">
                    (Expired)
                  </span>
                )}
              </p>
            </div>
          )}

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-700">
              Quantity to Add <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity"
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium mb-1.5 text-slate-700">
              Reason <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. New supplier delivery"
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-green-500"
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
              disabled={submitting || loading || isExpired}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition"
            >
              {submitting ? "Adding Stock..." : "Add Stock"}
            </button>
          </div>
        </form>
      )}
    </div>
  );

  if (isModal) return formContent;

  return (
    <Layout title="Stock IN">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        {formContent}
      </div>
    </Layout>
  );
};

export default StockIn;
