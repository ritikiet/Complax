# 📋 ComplaX — Complaint Management System

A full-stack web application for managing complaints within an organization. Employees can submit complaints, admins can assign them to team members, and employees can resolve them — all with real-time email notifications.

---

## 🚀 Features

- 🔐 **Authentication** — Register, Login, Forgot Password (email-based reset)
- 📝 **Complaint Submission** — Public form with image uploads via Cloudinary
- 🔍 **Complaint Tracker** — Track status using Complaint ID (no login required)
- 🛠️ **Admin Dashboard** — View all complaints, assign to employees, manage users
- 👷 **Employee Dashboard** — View assigned complaints and mark them as resolved
- 📧 **Email Notifications** — Automated emails on complaint events via Gmail SMTP
- 🖼️ **Image Support** — Upload complaint & resolution images (Cloudinary)
- 🏷️ **Priority & Categories** — Organize complaints by priority and type

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, JSX |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **File Storage** | Cloudinary |
| **Email** | Nodemailer + Gmail SMTP (App Password) |
| **Styling** | CSS |

---

## 📁 Project Structure

```
ComplaX-main/
├── client/                   # React Frontend (Vite)
│   └── src/
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── AdminDashboard.jsx
│       │   ├── EmployeeDashboard.jsx
│       │   ├── RegisterComplaint.jsx
│       │   ├── ComplaintTracker.jsx
│       │   ├── Profile.jsx
│       │   ├── About.jsx
│       │   └── Contact.jsx
│       └── components/
│           ├── Navbar.jsx
│           └── Footer.jsx
│
└── server/                   # Express Backend
    ├── config/
    │   └── db.js             # MongoDB connection
    ├── controllers/
    │   ├── userController.js
    │   └── complaintController.js
    ├── models/
    │   ├── user.js
    │   └── complaint.js
    ├── routes/
    │   ├── userRoutes.js
    │   └── complaintRoutes.js
    ├── utils/
    │   ├── validation.js
    │   └── responseHandler.js
    └── server.js             # Entry point
```

---

## 📋 Complaint Lifecycle

```
complaintRegistered  →  employeeAllotedToComplain  →  complaintSolved
```

| Status | Description |
|--------|-------------|
| `complaintRegistered` | Complaint submitted, awaiting assignment |
| `employeeAllotedToComplain` | Assigned to an employee |
| `complaintSolved` | Resolved by the employee |

---

## 🌐 API Endpoints

### Users — `/api/users`

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/register` | Register a new user |
| POST | `/login` | Login |
| POST | `/forgot-password` | Send password reset email |
| GET | `/` | Get all users (admin) |
| GET | `/:id` | Get user by ID |
| PUT | `/:id` | Update user |
| DELETE | `/:id` | Delete user |

### Complaints — `/api/complaints`

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/register` | Submit a new complaint |
| GET | `/track/:complaintId` | Track complaint by ID (public) |
| GET | `/` | Get all complaints (admin) |
| GET | `/employee/:employeeId` | Get complaints assigned to employee |
| PUT | `/:complaintId/status` | Update complaint status |

---

## ⚙️ Setup & Installation

### Prerequisites

- Node.js >= 18
- MongoDB Atlas account
- Cloudinary account
- Gmail account with 2FA and App Password enabled

---

### 1. Clone the repository

```bash
git clone https://github.com/your-username/ComplaX.git
cd ComplaX
```

---

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside `/server`:

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?appName=Cluster0
PORT=5001

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_API_ENVIRONMENT_VARIABLE=cloudinary://api_key:api_secret@cloud_name

EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
```

> **Note:** For Gmail, you must use an [App Password](https://myaccount.google.com/apppasswords), not your regular password. 2-Step Verification must be enabled on your Google account.

Start the backend:

```bash
npm start
```

Server runs on: `http://localhost:5001`

---

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## 👥 User Roles

| Role | Permissions |
|------|-------------|
| `employee` | View & resolve assigned complaints, update profile |
| `admin` | Full access — manage users, assign complaints, view all data |

---

## 📦 Complaint Fields

| Field | Type | Description |
|-------|------|-------------|
| `complaintId` | String | Auto-generated unique ID (e.g. `COMP-LX7K2-A9F3B`) |
| `title` | String | Short title of the complaint |
| `description` | String | Detailed description |
| `category` | Enum | `Technical`, `Service`, `Billing`, `General`, `Other` |
| `priority` | Enum | `Low`, `Medium`, `High`, `Critical` |
| `status` | Enum | See lifecycle above |
| `complaintImage` | Object | Cloudinary image URL + public ID |
| `assignedTo` | ObjectId | Reference to assigned User |
| `resolutionNotes` | String | Notes added when resolving |
| `resolutionImage` | Object | Cloudinary image of the resolution |

---

## 📧 Email Notifications

Emails are triggered for:
- ✅ Successful registration
- 🔑 Forgot password / password reset
- 📬 Complaint status updates

---

## 🔒 Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | ✅ | MongoDB Atlas connection string |
| `PORT` | ✅ | Backend port (default: 5001) |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |
| `EMAIL_USER` | ✅ | Gmail address for sending emails |
| `EMAIL_PASS` | ✅ | Gmail App Password (16 chars) |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
