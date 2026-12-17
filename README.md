# YK Plaza Electronics & Appliances Marketplace

An Alibaba-style retail & wholesale electronics e-commerce platform built for **YK Plaza** (39 Stanley Road, Jaffna), styled with the **Ivory & Espresso** palette (`#FAF7F2`, `#3B2A20`, `#9C7650`, `#E9E1D6`).

## Project Structure

- `frontend/` — React + Vite application (builds to `frontend/build/`)
- `backend/` — Node.js + Express + Mongoose API connected to MongoDB Atlas

## Running Locally

### 1. Backend (`backend/`)
```powershell
cd backend
npm install
npm run seed   # Seeds 16 electronics & appliance products into MongoDB
npm run dev    # Starts API server on http://localhost:5050
```

### 2. Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev    # Starts Vite dev server on http://localhost:5173
npm run build  # Builds production bundle to frontend/build/
```

## Connecting Your Live Payment API URL Later

Currently, checkout & payment run in **UI Design Preview** mode (`Card`, `LankaQR`, `Bank Transfer`, `Trade Assurance / COD`).
When you receive your payment gateway API URL:
1. Open `backend/.env` and set:
   ```env
   PAYMENT_API_URL=https://your-payment-gateway.example.com/api/checkout
   PAYMENT_API_KEY=your_api_key
   ```
2. Adjust the payload/response fields in `backend/services/paymentGateway.js` if your gateway requires custom fields.
