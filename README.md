# GreenCycle — Frontend

> A Smart Waste Management System designed to improve waste collection, segregation, and environmental awareness through a modern digital platform.

This repository contains the **frontend application** built using React.

---

## 🚀 Tech Stack

| Technology | Purpose |
|---|---|
| React | UI Framework |
| Tailwind CSS | Styling |
| React Router DOM | Client-side Routing |
| Axios | HTTP Client |

---

## 📁 Project Structure

```
src/
├── assets/          # Images, icons, static files
├── components/      # Reusable UI components
├── pages/           # Page-level components
├── layouts/         # Layout wrappers
├── services/        # API service functions
├── context/         # React context providers
├── routes/          # Route definitions
├── hooks/           # Custom React hooks
├── styles/          # Global styles
├── utils/           # Helper/utility functions
└── App.jsx          # Root component
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/GreenCycle-Frontend.git
cd GreenCycle-Frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run development server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

---

## 🎨 Features

- ✅ Responsive UI for waste management system
- ✅ Waste pickup request interface
- ✅ User dashboard UI
- 🔜 Admin dashboard UI *(future scope)*
- ✅ Clean and modern design with Tailwind CSS

---

## 🔗 Backend Integration

This frontend connects to the GreenCycle Flask backend API.

Update the API base URL in:

```
src/services/api.js
```

Example:

```js
const BASE_URL = "http://127.0.0.1:5000";
```

---

## 👨‍💻 Team

| Role | Responsibility |
|---|---|
| Anuja Bhattarai | Frontend Development |
| Pabitra Rimal | Backend Development |
| Sugam Ghale | Database & Integration |

---

## 📌 Note

> Ensure the **backend server is running** before using any API-connected features.

---

## 📄 License

This project is for academic/educational purposes.