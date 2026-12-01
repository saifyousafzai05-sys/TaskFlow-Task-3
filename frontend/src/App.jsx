import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
const socket = io(API_URL, { autoConnect: false });

const statuses = ["Pending", "Preparing", "Ready", "Completed", "Cancelled"];

function StatusBadge({ status }) {
  return <span className={`status status-${status.toLowerCase()}`}>{status}</span>;
}

function OrderRow({ order, onStatusChange, updating }) {
  return (
    <tr>
      <td className="order-id">#{order.id}</td>
      <td>
        <strong>{order.customer}</strong>
        <span className="item-name">{order.item}</span>
      </td>
      <td><StatusBadge status={order.status} /></td>
      <td>
        <select
          value={order.status}
          disabled={updating}
          onChange={(event) => onStatusChange(order.id, event.target.value)}
          aria-label={`Change status for order ${order.id}`}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </td>
    </tr>
  );
}

export default function App() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [connected, setConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await fetch(`${API_URL}/api/orders`);
        if (!response.ok) throw new Error("Could not load orders.");
        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(`${err.message} Make sure the backend is running.`);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
    socket.connect();

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    // Task 3 requirement: listen for the orderUpdated event.
    socket.on("orderUpdated", (updatedOrder) => {
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === updatedOrder.id ? updatedOrder : order
        )
      );
      setLastUpdate(new Date());
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("orderUpdated");
      socket.disconnect();
    };
  }, []);

  async function changeStatus(orderId, status) {
    setUpdatingId(orderId);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Status update failed.");

      // The server broadcasts orderUpdated; the socket listener updates the board.
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const activeCount = orders.filter(
    (order) => !["Completed", "Cancelled"].includes(order.status)
  ).length;

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand-mark">T</div>
        <div>
          <h1>TaskFlow</h1>
          <p>Live Order Status Board</p>
        </div>
        <div className={`connection ${connected ? "online" : "offline"}`}>
          <span className="dot" />
          {connected ? "Live connection" : "Disconnected"}
        </div>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">RESTAURANT DASHBOARD</p>
          <h2>Orders overview</h2>
          <p className="subtitle">Order statuses update automatically in real time.</p>
        </div>
        <div className="summary">
          <span>Active orders</span>
          <strong>{activeCount}</strong>
        </div>
      </section>

      {error && <div className="error-message">{error}</div>}

      <section className="board">
        <div className="board-heading">
          <h3>Current orders</h3>
          <span>{orders.length} total orders</span>
        </div>

        {loading ? (
          <p className="empty-state">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="empty-state">No orders found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>CUSTOMER / ITEM</th>
                  <th>STATUS</th>
                  <th>UPDATE STATUS</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    onStatusChange={changeStatus}
                    updating={updatingId === order.id}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer>
        <span>TaskFlow · Task 3 · Socket.io real-time updates</span>
        <span>{lastUpdate ? `Last live update: ${lastUpdate.toLocaleTimeString()}` : "Waiting for updates"}</span>
      </footer>
    </main>
  );
}