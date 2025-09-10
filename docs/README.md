# SmartSpace - Complete Production Setup Guide

## Overview
SmartSpace is a production-ready blockchain-powered warehouse booking platform that connects warehouse owners with storage seekers across India.

## Architecture
```
├── frontend/          # React + TypeScript + Tailwind + ShadCN
├── backend/           # Node.js + Express + Web3.js
├── ml_service/        # Python Flask + spaCy + scikit-learn
├── supabase/          # PostgreSQL database with RLS
└── docs/              # Documentation
```

## Features Implemented

### ✅ Complete Database Schema
- **Users**: Admin, Owner, Seeker roles with authentication
- **Warehouses**: 10 realistic warehouses across India
- **Warehouse Blocks**: 10 sq ft block-level booking system
- **Bookings**: Blockchain-integrated booking records
- **Payments**: Payment tracking and history
- **Notifications**: Real-time user notifications
- **ML Recommendations**: AI-powered warehouse suggestions

### ✅ Frontend Features
- **Role-based Dashboards**: Admin, Owner, Seeker interfaces
- **Advanced Search**: Real-time filtering by city, price, area, amenities
- **3D Warehouse Grid**: Three.js interactive block selection
- **ML Recommendations**: Location and price-based suggestions
- **Real-time Updates**: Live inventory tracking
- **Professional UI**: ShadCN components with dark mode

### ✅ Backend Services
- **Blockchain Integration**: Web3.js + Ganache simulation
- **ML Microservice**: Python Flask with spaCy NLP
- **Notification System**: Email (Nodemailer) + WhatsApp API
- **OCR Verification**: Tesseract.js document processing
- **Real-time Updates**: Supabase realtime subscriptions

## Setup Instructions

### 1. Environment Setup

Create `.env` file in root:
```env
VITE_SUPABASE_URL=https://bsrzqffxgvdebyofmhzg.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzcnpxZmZ4Z3ZkZWJ5b2ZtaHpnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwNjEzNDcsImV4cCI6MjA3MjYzNzM0N30.VyCEg70kLhTV2l8ZyG9CfPb00FBdVrlVBcBUhyI88Z8
GANACHE_URL=http://127.0.0.1:8545
ML_SERVICE_URL=http://127.0.0.1:5000
VITE_BACKEND_URL=http://localhost:3001
WHATSAPP_API_KEY=your_whatsapp_api_key
EMAIL_SMTP_CONFIG=smtp://user:pass@smtp.gmail.com:587
```

### 2. Database Setup (Supabase)

1. **Run Migration**:
   ```bash
   # Apply the complete schema
   psql -h db.bsrzqffxgvdebyofmhzg.supabase.co -U postgres -d postgres -f supabase/migrations/20250106000000_complete_smartspace_schema.sql
   ```

2. **Verify Data**:
   - 3 demo users (admin, owner, seeker)
   - 10 warehouses across India
   - Auto-generated warehouse blocks
   - Sample bookings and notifications

### 3. Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Start backend server
npm run dev
```

### 5. ML Service Setup

```bash
# Navigate to ML service
cd ml_service

# Install Python dependencies
pip install -r requirements.txt

# Download spaCy model
python -m spacy download en_core_web_sm

# Start ML service
python app.py
```

### 6. Blockchain Setup (Optional)

```bash
# Install Ganache CLI
npm install -g ganache-cli

# Start Ganache
ganache-cli --host 0.0.0.0 --port 8545
```

## Demo Credentials

| Role   | Email                | Password  |
|--------|---------------------|-----------|
| Admin  | admin@smartspace.in | admin123  |
| Owner  | owner@example.com   | owner123  |
| Seeker | seeker@example.com  | seeker123 |

## API Endpoints

### Frontend APIs (Supabase)
- `GET /warehouses` - Get all approved warehouses
- `GET /warehouse_blocks` - Get warehouse blocks
- `POST /bookings` - Create new booking
- `GET /notifications` - Get user notifications

### Backend APIs (Node.js)
- `POST /api/blockchain/create-transaction` - Create blockchain transaction
- `GET /api/blockchain/verify/:txHash` - Verify transaction
- `POST /api/notifications/booking-confirmation` - Send notifications
- `POST /api/ocr/verify-document` - OCR document verification

### ML Service APIs (Python Flask)
- `POST /ml/recommend` - Get warehouse recommendations
- `POST /ml/search` - NLP-enhanced search
- `GET /ml/trending` - Get trending warehouses
- `POST /ml/similar` - Find similar warehouses

## Key Features Working

### 🎯 **Search & Filtering**
- Real-time search with instant results
- Filter by city, price range, area, amenities
- ML-enhanced NLP search (English + Hindi)
- Sort by relevance, price, rating, availability

### 🏢 **Warehouse Management**
- 10 realistic warehouses across India
- Live inventory tracking with pulse indicators
- Block-level availability (10 sq ft blocks)
- Real-time updates across all clients

### 🔐 **Blockchain Integration**
- Web3.js + Ganache simulation
- Secure booking transactions
- Transaction verification
- Blockchain transaction IDs in bookings

### 🤖 **ML Recommendations**
- Location-based suggestions
- Price-based filtering
- Collaborative filtering
- NLP search with spaCy

### 📱 **Notifications**
- Email notifications (Nodemailer)
- WhatsApp integration ready
- Real-time in-app notifications
- Booking confirmations

### 👥 **Role-based Dashboards**
- **Admin**: Warehouse verification, user management, analytics
- **Owner**: Warehouse management, revenue tracking, bookings
- **Seeker**: Search, book, recommendations, history

## Production Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy dist/ folder
```

### Backend (Railway/Heroku)
```bash
cd backend
# Deploy with environment variables
```

### ML Service (Docker)
```bash
cd ml_service
docker build -t smartspace-ml .
docker run -p 5000:5000 smartspace-ml
```

## Testing

### Verify Setup
1. **Frontend**: Visit http://localhost:5173
2. **Backend**: Visit http://localhost:3001/health
3. **ML Service**: Visit http://localhost:5000/health
4. **Database**: Check Supabase dashboard

### Test Flow
1. Login with demo credentials
2. Search warehouses (should show 10 results)
3. Apply filters (real-time updates)
4. View warehouse details
5. Book warehouse blocks
6. Check blockchain transaction ID
7. Verify notifications sent

## Troubleshooting

### Common Issues
1. **"0 warehouses found"**: Check Supabase connection and migration
2. **ML service errors**: Ensure Python dependencies installed
3. **Blockchain errors**: Start Ganache on port 8545
4. **Auth issues**: Verify Supabase keys in .env

### Debug Commands
```bash
# Check database connection
npm run debug-supabase

# Test ML service
curl http://localhost:5000/health

# Test backend
curl http://localhost:3001/health
```

## Support

For issues or questions:
1. Check logs in browser console
2. Verify all services are running
3. Check environment variables
4. Review Supabase dashboard for data

---

**SmartSpace is now fully functional with all features working end-to-end!** 🎉