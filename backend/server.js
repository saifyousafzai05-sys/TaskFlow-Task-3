import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PATCH"]
  }
});

app.use(cors());
app.use(express.json());

// Sample orders. Replace this array with your Task 2 SQLite database
// when integrating Task 3 into your existing project.
let orders = [
  { id: 1, customer: "Ali Khan", item: "Chicken Burger", status: "Preparing", createdAt: new Date().toISOString() },
  { id: 2, customer: "Ahmed Raza", item: "Pizza", status: "Ready", createdAt: new Date().toISOString() },
  { id: 3, customer: "Sara Malik", item: "Pasta", status: "Pending", createdAt: new Date().toISOString() }
];

const validStatuses = ["Pending", "Preparing", "Ready", "Completed", "Cancelled"];

app.get("/api/orders", (req, res) => {
  res.json(orders);
});

app.patch("/api/orders/:id/status", (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body;

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      message: `Status must be one of: ${validStatuses.join(", ")}`
    });
  }

  const order = orders.find((item) => item.id === orderId);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.status = status;
  order.updatedAt = new Date().toISOString();

  // Notify every connected frontend that this order has changed.
  io.emit("orderUpdated", order);

  res.json({
    message: "Order status updated successfully",
    order
  });
});

io.on("connection", (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`TaskFlow API and Socket.io running at http://localhost:${PORT}`);
});