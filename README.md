# TaskFlow - Task 3: Real-Time Updates with Socket.io

This is a standalone implementation of Task 3 from the project brief.

## Features

- Express backend with Socket.io
- `PATCH /api/orders/:id/status` endpoint
- Server emits the `orderUpdated` event after a successful status change
- React frontend listens for `orderUpdated` and updates the board without refreshing
- Color-coded order statuses
- Responsive order board

## Project structure

```text
TaskFlow_Task3_SocketIO/
├── backend/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       └── style.css
└── README.md
```

## Requirements

Install Node.js (LTS) before starting.

## Run the backend

Open a terminal in the `backend` folder:

```bash
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

## Run the frontend

Open a second terminal in the `frontend` folder:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## Test real-time updates

1. Keep the frontend open in your browser.
2. Change an order status using the dropdown. The board receives the update through Socket.io.
3. To test the API directly, send this request using Postman:

**Method:** `PATCH`

**URL:** `http://localhost:5000/api/orders/1/status`

**Body (raw JSON):**

```json
{
  "status": "Ready"
}
```

The backend updates the order and emits `orderUpdated`. Any connected browser updates that order automatically.

You can also view all orders using:

```text
GET http://localhost:5000/api/orders
```

## Important integration note

The brief describes Task 3 as an addition to the Express API built in Task 2. This standalone version uses sample in-memory orders so it can run independently. In your Task 2 project, keep your existing SQLite database and order routes, create the HTTP server and Socket.io server around your Express app, and emit `orderUpdated` after the database update succeeds. In-memory sample data resets when the backend restarts.

## Event flow

```text
React status dropdown
        |
        v
PATCH /api/orders/:id/status
        |
        v
Express updates order
        |
        v
Socket.io emits "orderUpdated"
        |
        v
React receives event
        |
        v
Board updates without page refresh
```
