import { useEffect, useState } from "react";
import { inventoryApi } from "./api";
import "./App.css";

const emptyForm = {
  name: "",
  environment: "Development",
  platform: "Nutanix AHV",
  ip_address: "",
  status: "Running",
  cpu: 2,
  memory_gb: 4,
};

function App() {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadItems() {
    try {
      setError("");
      const data = await inventoryApi.getAll();
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  const runningCount = items.filter(
    (item) => item.status === "Running"
  ).length;

  const stoppedCount = items.filter(
    (item) => item.status === "Stopped"
  ).length;

  function openAddForm() {
    setEditingItem(null);
    setFormData(emptyForm);
    setShowForm(true);
  }

  function openEditForm(item) {
    setEditingItem(item);
    setFormData({ ...item });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingItem(null);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]:
        name === "cpu" || name === "memory_gb"
          ? Number(value)
          : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingItem) {
        await inventoryApi.update(editingItem.id, formData);
      } else {
        await inventoryApi.create(formData);
      }

      closeForm();
      await loadItems();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this item?")) {
      return;
    }

    try {
      setError("");
      await inventoryApi.delete(id);
      await loadItems();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">V</div>
          <div>
            <h1>Virtigon</h1>
            <span>Infrastructure Management</span>
          </div>
        </div>

        <div className="topbar-label">Inventory Dashboard</div>
      </header>

      <main className="main-content">
        <section className="page-heading">
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h2>Infrastructure Inventory</h2>
            <p className="subtitle">
              Manage and monitor your infrastructure resources.
            </p>
          </div>

          <button className="primary-button" onClick={openAddForm}>
            + Add inventory item
          </button>
        </section>

        {error && (
          <div className="error-message" role="alert">
            <strong>API error:</strong> {error}
            <button onClick={loadItems}>Retry</button>
          </div>
        )}

        <section className="summary-grid">
          <SummaryCard
            label="Total assets"
            value={items.length}
            description="All inventory items"
            symbol="▦"
          />
          <SummaryCard
            label="Running"
            value={runningCount}
            description="Currently operational"
            symbol="●"
          />
          <SummaryCard
            label="Stopped"
            value={stoppedCount}
            description="Currently not running"
            symbol="Ⅱ"
          />
        </section>

        <section className="inventory-panel">
          <div className="panel-heading">
            <div>
              <h3>Inventory resources</h3>
              <p>Infrastructure currently registered in the inventory.</p>
            </div>
            <span className="item-count">{items.length} items</span>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Environment</th>
                  <th>Platform</th>
                  <th>IP address</th>
                  <th>Resources</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      Loading inventory...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-state">
                      No inventory items yet. Add your first item to get started.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                      </td>
                      <td>{item.environment}</td>
                      <td>{item.platform}</td>
                      <td className="ip-address">
                        {item.ip_address || "—"}
                      </td>
                      <td>
                        {item.cpu} CPU / {item.memory_gb} GB
                      </td>
                      <td>
                        <span
                          className={`status-badge ${
                            item.status === "Running" ? "running" : "stopped"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div className="actions">
                          <button
                            className="text-button"
                            onClick={() => openEditForm(item)}
                          >
                            Edit
                          </button>
                          <button
                            className="text-button delete-button"
                            onClick={() => handleDelete(item.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="footer">
          <span>Virtigon Infrastructure Management PoV</span>
          <span>React frontend · Connected to FastAPI</span>
        </footer>
      </main>

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-heading">
              <div>
                <h3>
                  {editingItem ? "Edit inventory item" : "Add inventory item"}
                </h3>
                <p>Enter the infrastructure details below.</p>
              </div>
              <button className="close-button" onClick={closeForm}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Name
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  maxLength="100"
                  placeholder="e.g. demo-web-02"
                />
              </label>

              <div className="form-row">
                <label>
                  Environment
                  <select
                    name="environment"
                    value={formData.environment}
                    onChange={handleChange}
                  >
                    <option>Development</option>
                    <option>Test</option>
                    <option>Production</option>
                  </select>
                </label>

                <label>
                  Platform
                  <select
                    name="platform"
                    value={formData.platform}
                    onChange={handleChange}
                  >
                    <option>Nutanix AHV</option>
                    <option>VMware</option>
                    <option>AWS</option>
                    <option>Azure</option>
                    <option>Kubernetes</option>
                  </select>
                </label>
              </div>

              <label>
                IP address
                <input
                  name="ip_address"
                  value={formData.ip_address}
                  onChange={handleChange}
                  placeholder="e.g. 10.10.16.87"
                />
              </label>

              <div className="form-row">
                <label>
                  Status
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option>Running</option>
                    <option>Stopped</option>
                  </select>
                </label>

                <label>
                  CPU cores
                  <input
                    type="number"
                    name="cpu"
                    min="1"
                    value={formData.cpu}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Memory (GB)
                  <input
                    type="number"
                    name="memory_gb"
                    min="1"
                    value={formData.memory_gb}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingItem
                      ? "Save changes"
                      : "Add item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, description, symbol }) {
  return (
    <div className="summary-card">
      <div className="summary-card-top">
        <span>{label}</span>
        <span className="summary-symbol">{symbol}</span>
      </div>
      <div className="summary-value">{value}</div>
      <div className="summary-description">{description}</div>
    </div>
  );
}

export default App;