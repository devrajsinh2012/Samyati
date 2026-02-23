# 🏛️ SAMYATI — AI-Powered Indian Heritage & Travel Booking Platform

> Discover, explore, and book India's most iconic monuments, forts, temples, and heritage sites — powered by a Groq AI travel assistant.

![React](https://img.shields.io/badge/React-18-blue?logo=react) ![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js) ![MongoDB](https://img.shields.io/badge/MongoDB-7-green?logo=mongodb) ![Express](https://img.shields.io/badge/Express-4-lightgrey?logo=express) ![AI](https://img.shields.io/badge/AI-Groq%20LLaMA%203.1-orange) ![License](https://img.shields.io/badge/License-ISC-blue)

---

## 📌 Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running the App](#running-the-app)
- [API Reference](#api-reference)
- [Pages & Routes](#pages--routes)
- [Author](#author)
- [License](#license)

---

## About the Project

**Samyati** is a full-stack MERN web application that lets users explore India's incredible heritage — browse UNESCO sites, ancient forts, temples, palaces, museums, beaches, and wildlife sanctuaries — and book visits directly through the platform.

At its core is a **Groq-powered AI travel assistant** (LLaMA 3.1 70B) that acts as a knowledgeable Indian heritage guide: answering questions about entry fees, timings, best times to visit, building multi-day itineraries, and guiding users through the booking process — all in the user's preferred language.

---

## Features

### 🗺️ Monument & Tour Discovery
- Browse Indian heritage sites across categories: UNESCO, Fort, Temple, Museum, Palace, Beach, Wildlife
- Search tours by city, keyword, group size, and price
- View detailed monument pages with images, timings, ticket prices (Indian / Foreigner / Child), location, amenities, and visitor reviews

### 🎫 Booking System
- Book monument visits with guest count and visit date
- Instant ticket generation with a unique **Ticket Code** and **QR Code**
- Booking confirmation email sent automatically
- View and manage all bookings from the user dashboard

### 🤖 AI Travel Chatbot
- Powered by **Groq API (LLaMA 3.1 70B Versatile)**
- Intent detection: monument info, trip planning, booking assistance, general travel Q&A
- Builds day-by-day travel itineraries for Indian cities
- Context-aware: fetches live monument data from the database
- Multilingual: responds in the language the user writes in (Hindi, English, etc.)
- Persistent chat sessions per user

### 👤 Authentication & User Management
- Register / Login with JWT (access + refresh tokens)
- Secure httpOnly cookies, bcrypt password hashing (12 rounds)
- Role-based access control: `user` and `admin`
- Password reset via email, email verification
- Save favourite monuments

### ⭐ Reviews & Ratings
- Leave ratings and text reviews on tours and monuments
- Average rating auto-calculated and stored on the monument/tour document

### 📊 Admin Dashboard
- Overview stats: total users, bookings, tours, monuments, reviews, chat sessions
- Monthly booking chart (last 6 months)
- Manage users, bookings, tours, monuments, and reviews

### 📧 Email Notifications
- Welcome email on registration
- Booking confirmation email with ticket details and QR code
- Beautiful responsive HTML email templates

### 🔒 Security
- Helmet (HTTP security headers)
- express-rate-limit (100 req / 15 min per IP)
- express-mongo-sanitize (NoSQL injection prevention)
- CORS with allowed-origin whitelist
- Winston structured logging (file + console)

---

## Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express.js | REST API server |
| MongoDB + Mongoose | Database & ODM |
| JSON Web Tokens (JWT) | Authentication |
| bcryptjs | Password hashing |
| Groq SDK (LLaMA 3.1) | AI chatbot |
| Cloudinary | Image uploads |
| Nodemailer | Email service |
| PDFKit | PDF ticket generation |
| QRCode | QR code generation |
| Helmet, rate-limit, mongo-sanitize | Security middleware |
| Winston + Morgan | Logging |
| Joi | Request validation |

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI library |
| React Router v6 | Client-side routing |
| Axios | HTTP client |
| Bootstrap 5 + Reactstrap | UI components & layout |
| Framer Motion | Animations |
| React Hook Form + Zod | Form handling & validation |
| React Slick | Carousel / sliders |
| qrcode.react | QR code display |
| react-hot-toast | Toast notifications |
| Remix Icon | Icon set |

---

## Project Structure

```
SAMYATI/
├── backend/
│   ├── index.js                 # App entry point
│   ├── config/
│   │   ├── db.js                # MongoDB connection
│   │   └── cloudinary.js        # Cloudinary config
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   ├── chatController.js
│   │   ├── monumentController.js
│   │   ├── reviewController.js
│   │   ├── tourController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js              # JWT verification & role guard
│   │   ├── errorHandler.js      # Global error handler
│   │   ├── logger.js            # Winston logger
│   │   ├── rateLimiter.js       # Rate limiting
│   │   ├── upload.js            # Multer + Cloudinary upload
│   │   └── validate.js          # Joi request validation
│   ├── models/
│   │   ├── Booking.js
│   │   ├── ChatSession.js
│   │   ├── Monument.js
│   │   ├── Review.js
│   │   ├── Tour.js
│   │   └── User.js
│   ├── routes/
│   │   ├── admin.js
│   │   ├── auth.js
│   │   ├── booking.js
│   │   ├── chat.js
│   │   ├── monument.js
│   │   ├── review.js
│   │   ├── tour.js
│   │   └── user.js
│   ├── services/
│   │   ├── chatbot.service.js   # Groq AI chatbot logic
│   │   └── email.service.js     # Nodemailer email templates
│   └── utils/
│       └── verifyToken.js
│
└── frontend/
    └── src/
        ├── App.js
        ├── components/          # Reusable UI components
        ├── context/
        │   └── AuthContext.js
        ├── hooks/
        │   └── useFetch.js
        ├── pages/               # Full page views
        │   ├── Home.jsx
        │   ├── About.jsx
        │   ├── Tours.jsx
        │   ├── TourDetails.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Chat.jsx
        │   ├── Dashboard.jsx
        │   ├── SearchResultList.jsx
        │   └── Thankyou.jsx
        ├── services/            # API service layer
        ├── shared/              # Shared UI elements
        └── styles/              # Per-page CSS
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- npm v9+
- MongoDB Atlas account (or local MongoDB)
- [Groq API Key](https://console.groq.com/) — free tier available
- Cloudinary account — free tier available
- Gmail account with App Password for email

---

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/devrajsinh2012/Samyati.git
cd Samyati
```

**2. Install backend dependencies**

```bash
cd backend
npm install
```

**3. Install frontend dependencies**

```bash
cd ../frontend
npm install
```

---

### Environment Variables

Create a `.env` file inside the `backend/` folder (use `backend/.env.example` as a reference):

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/samyati

# JWT
JWT_ACCESS_SECRET=your_strong_access_secret
JWT_REFRESH_SECRET=your_strong_refresh_secret
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# AI Chatbot (Groq)
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.1-70b-versatile

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=Samyati <noreply@samyati.com>

# Frontend URL
CLIENT_URL=http://localhost:3000

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

> **Note:** Never commit your `.env` file. It is already in `.gitignore`.

---

### Running the App

**Start the backend** (from the `backend/` directory):

```bash
npm run dev       # Development mode with nodemon
# or
npm start         # Production mode
```

The API will be available at: `http://localhost:5000/api/v1`

**Start the frontend** (from the `frontend/` directory):

```bash
npm start
```

The React app will be available at: `http://localhost:3000`

---

## API Reference

All API endpoints are prefixed with `/api/v1`.

| Endpoint | Method | Description |
|---|---|---|
| `/auth/register` | POST | Register a new user |
| `/auth/login` | POST | Login and receive tokens |
| `/tours` | GET | Get all tours (paginated) |
| `/tours/:id` | GET | Get a single tour |
| `/monuments` | GET | Get all heritage monuments |
| `/monuments/:id` | GET | Get a single monument |
| `/booking` | POST | Create a new booking |
| `/booking/my-bookings` | GET | Get logged-in user's bookings |
| `/chat/send` | POST | Send a message to the AI chatbot |
| `/chat/history` | GET | Get chat session history |
| `/review/:tourId` | GET | Get reviews for a tour |
| `/review/:tourId` | POST | Post a review |
| `/admin/stats` | GET | Admin dashboard statistics |
| `/api/health` | GET | API health check |

> Protected routes require a valid JWT in the `Authorization: Bearer <token>` header or as an httpOnly cookie.

---

## Pages & Routes

| Path | Description |
|---|---|
| `/home` | Landing page with featured tours and monuments |
| `/tours` | Browse all tours |
| `/tours/:id` | Tour / monument details with booking |
| `/tours/search` | Search results |
| `/museum` | Monument visit booking form |
| `/chat` | AI travel assistant chat interface |
| `/dashboard` | User dashboard (bookings, profile) |
| `/login` | Login page |
| `/register` | Registration page |
| `/about` | About page |
| `/thank-you` | Booking confirmation page |

---

## Author

**Devrajsinh Gohil**
GitHub: [@devrajsinh2012](https://github.com/devrajsinh2012)
Email: djgohil2012@gmail.com

---

## License

This project is licensed under the **ISC License**.
