import { useEffect, useState } from "react";

function App() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const API_KEY = "someSecretKey123"; // must match backend .env API_KEY
  const BASE_URL = "http://52.66.242.168:5000/api"; // your backend URL

  // Helper to add headers with API key
  const fetchWithKey = (url, options = {}) => {
    return fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        ...(options.headers || {}),
      },
    });
  };

  // Fetch all users
  const fetchUsers = async () => {
    const res = await fetchWithKey(`${BASE_URL}/users`);
    const data = await res.json();
    setUsers(data);
  };

  // Add a new user
  const addUser = async () => {
    if (!name) return;
    await fetchWithKey(`${BASE_URL}/users`, {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    setName("");
    fetchUsers();
  };

  // Delete a user
  const deleteUser = async (id) => {
    await fetchWithKey(`${BASE_URL}/users/${id}`, { method: "DELETE" });
    fetchUsers();
  };

  // Start editing a user
  const startEditing = (user) => {
    setEditingId(user.id);
    setEditingName(user.name);
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null);
    setEditingName("");
  };

  // Save updated user
  const saveUser = async (id) => {
    if (!editingName) return;
    await fetchWithKey(`${BASE_URL}/users/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name: editingName }),
    });
    setEditingId(null);
    setEditingName("");
    fetchUsers();
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div style={{ padding: "40px" }}>
      <h1>User Management</h1>

      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter name"
      />
      <button onClick={addUser}>Add User</button>

      <ul>
        {users.map((u) => (
          <li key={u.id} style={{ marginBottom: "8px" }}>
            {editingId === u.id ? (
              <>
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                />
                <button onClick={() => saveUser(u.id)} style={{ marginLeft: "5px" }}>
                  Save
                </button>
                <button onClick={cancelEditing} style={{ marginLeft: "5px" }}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                {u.name}
                <button
                  onClick={() => startEditing(u)}
                  style={{ marginLeft: "10px" }}
                >
                  Modify
                </button>
                <button
                  onClick={() => deleteUser(u.id)}
                  style={{ marginLeft: "5px" }}
                >
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;