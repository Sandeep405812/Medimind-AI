import { useState, useEffect } from "react";
import { Search, Users } from "lucide-react";
import Layout from "../../component/layout/Layout";
import axiosInstance from "../../services/api";

function UserList() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem("user"));
  } catch {
    currentUser = null;
  }

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axiosInstance.get("/auth/users");
      setUsers(response.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const showSuccess = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      setError("");
      await axiosInstance.put(`/auth/users/${userId}`, { role: newRole });
      showSuccess("User role updated successfully");
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role");
    }
  };

  const handleToggleActive = async (user) => {
    try {
      setError("");
      await axiosInstance.put(`/auth/users/${user._id}`, {
        isActive: !user.isActive,
      });
      showSuccess(
        `User ${!user.isActive ? "activated" : "deactivated"} successfully`
      );
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  const filteredUsers = users.filter((u) =>
    `${u.name} ${u.email} ${u.role}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <Layout title="User Management">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              Manage Users
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Update roles and control account access for staff and pharmacists.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-2 self-start">
            <Users size={18} className="text-teal-600" />
            <span className="text-sm font-medium text-slate-700">
              Total Users: {users.length}
            </span>
          </div>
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

        {/* Search */}
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search by name, email or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loading ? (
            <p className="text-center py-10 text-slate-500">Loading users...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="p-4">#</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Joined</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((u, index) => {
                      const isSelf = u._id === currentUser?.id;
                      return (
                        <tr
                          key={u._id}
                          className="border-t border-slate-100 hover:bg-slate-50"
                        >
                          <td className="p-4 text-slate-500">{index + 1}</td>
                          <td className="p-4 font-medium text-slate-800">
                            {u.name}{" "}
                            {isSelf && (
                              <span className="text-xs text-teal-600 font-normal">
                                (You)
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-slate-600">{u.email}</td>
                          <td className="p-4">
                            <select
                              value={u.role}
                              onChange={(e) =>
                                handleRoleChange(u._id, e.target.value)
                              }
                              disabled={isSelf}
                              className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-60"
                            >
                              <option value="admin">Admin</option>
                              <option value="pharmacist">Pharmacist</option>
                              <option value="staff">Staff</option>
                            </select>
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                u.isActive
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {u.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500">
                            {new Date(u.createdAt).toLocaleDateString("en-IN")}
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleToggleActive(u)}
                              disabled={isSelf}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition disabled:opacity-40 ${
                                u.isActive
                                  ? "bg-red-50 text-red-600 hover:bg-red-100"
                                  : "bg-green-50 text-green-600 hover:bg-green-100"
                              }`}
                            >
                              {u.isActive ? "Deactivate" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center py-10 text-slate-500"
                      >
                        No users found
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
}

export default UserList;
