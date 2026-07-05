# Anor — Student Management & Monitoring System

Anor (meaning "Pomegranate" in Uzbek) is a modern, feature-rich full-stack student management and monitoring platform tailored for schools in Uzbekistan. It provides administrators, teachers, and students with robust portals to manage classes, record attendance, input grades, track academic progress, and monitor students who may be at risk.

---

## 🌟 Key Features

### 1. 📊 Administrator Dashboard
* **Dynamic Analytics Banner**: Displays total student counts, active statistics, and overall school health.
* **Interactive Filtering System**: Real-time filtering by Class Group (e.g., `9-A`, `10-B`, `11-C`), Academic Status (`Yaxshi`, `Xavfda`), and Low Attendance warnings. All charts and metrics update instantly when filters are applied.
* **Metric Cards with Detailed Modals**:
  * **HDS (Weekly Growth)**: Interactive sparkline chart showing student enrollment over time.
  * **THS (Student Status)**: Conic-gradient donut chart showing academic risk distribution. Clicking "Batafsil" lists all at-risk students (average grade < 60% or attendance < 70%).
  * **YST (Yearly Comparison)**: Comparative bar chart of enrollment across years.
  * **DKS (Attendance Index)**: Overall attendance percentage card. Clicking "Batafsil" lists students with attendance below 80%.
* **Administrative Logs & Reports**: Comprehensive action logs to track administrative modifications.

### 2. 📝 Teacher Portal
* **Interactive Attendance Grid**: Allows teachers to select a class group and mark attendance by clicking colored status indicators that cycle through states:
  * 🟢 **Keldi (Present)**: Full attendance.
  * 🟡 **Kechikdi (Late)**: Saved as `sababli` on the backend.
  * 🔴 **Kelmadi (Absent)**: Saved as `kelmadi`.
  * Features a **Bulk Save** button (`Davomatni saqlash`) for efficient logging.
* **Simplified Dropdown Grading**: Prefills the teacher's subject. Provides a dropdown grading interface matching the traditional 5-point Uzbek grading levels:
  * **Pass (2)**: Styled as soft red on selection (maps to 55%).
  * **Pass (3)**: Styled as yellow on selection (maps to 70%).
  * **Merit (4)**: Styled as light green on selection (maps to 85%).
  * **Distinction (5)**: Styled as green on selection (maps to 95%).
  * Supports **Bulk Grading** for the entire class.
* **Advanced Student Filter & Export**:
  * Filter student directory by academic standing, classes, and risk factors.
  * Clickable category badges representing student groups.
  * **Excel Export**: Fully functional CSV export configured with UTF-8 Byte Order Mark (BOM) to correctly display Uzbek characters (like `o'` and `g'`).

### 3. 🎓 Student Portal
* **Personalized Dashboard**: Displays greeting banner with student credentials.
* **Attendance Widget**: A custom conic-gradient donut chart showing individual attendance percentage.
* **Real-time Metrics**: Displays overall average grade (with Pass/Merit/Distinction badge), attendance days count, and registered grades.
* **History Feeds**: Dual-column feeds showing chronological logs of recent grades (color-coded by level) and recent attendance records.

---

## 🛠️ Technology Stack

* **Backend**:
  * **FastAPI**: High-performance Python web framework for RESTful API endpoints.
  * **Pydantic**: Data validation and serialization.
  * **JSON File Storage**: Simple, thread-safe JSON-based persistence engine (`storage.py`) supporting transactional operations and request logs.
* **Frontend**:
  * **React (Vite)**: Clean single-page application structure.
  * **React Router DOM**: Client-side routing with role-based route guard checks (`ProtectedRoute.jsx`).
  * **Vanilla CSS**: Modern user interface featuring dark glassmorphism styling, clean animations, and responsive grids.

---

## 📂 Project Structure

```text
├── api/                    # FastAPI route controllers and requests
│   └── main.py             # Main entry point for the REST API
├── models/                 # Domain objects & business rules
│   └── models.py           # User, Teacher, Student, and Grade models
├── services/               # Core business services
│   ├── auth_service.py     # Authentication, token generation, and role checks
│   ├── student_service.py  # Attendance, grading, and profile logic
│   └── user_service.py     # User creation, deletion, and credentials reset
├── storage/                # JSON persistence layer
│   ├── storage.py          # Data reading, writing, and action logs
│   ├── data.json           # JSON Database (42 mock students + system accounts)
│   └── seed_data.py        # Seed script containing 40 mock students
├── frontend/               # Vite-React single-page application
│   ├── src/
│   │   ├── components/     # Layout, Sidebar, Alerts, and Guards
│   │   ├── context/        # AuthContext for session management
│   │   ├── pages/          # Admin, Teacher, and Student page modules
│   │   ├── App.jsx         # App router and view registration
│   │   └── index.css       # Global design system tokens and responsive styles
│   └── vite.config.js      # Dev server port & port 8000 API proxy settings
├── run_api.py              # CLI starter script for the backend server
├── requirements.txt        # Backend dependencies
└── README.md               # Documentation file
```

---

## 🚀 Getting Started

### Prerequisites
* **Python**: Version `3.8` or higher
* **Node.js**: Version `16` or higher

---

### Backend Setup

1. **Clone the repository** and navigate to the project directory:
   ```bash
   cd student_system
   ```

2. **Initialize a virtual environment** and activate it:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

3. **Install backend dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **(Optional) Seed the database**:
   Make sure the backend API is **not** running (to prevent memory caching overwrites), then seed 40 realistic Uzbek student accounts with mock grade/attendance logs:
   ```bash
   python3 storage/seed_data.py
   ```

5. **Start the FastAPI backend server**:
   ```bash
   python3 run_api.py
   ```
   The backend server will run on [http://localhost:8000](http://localhost:8000).

---

### Frontend Setup

1. **Navigate to the frontend folder**:
   ```bash
   cd frontend
   ```

2. **Install Node modules**:
   ```bash
   npm install
   ```

3. **Start the Vite React development server**:
   ```bash
   npm run dev
   ```
   The frontend application will be hosted on [http://localhost:5173](http://localhost:5173).

---

## 🔑 Login Accounts (Default Passwords)

Here are the predefined accounts to test the different role-based views of the system:

* **Administrator Portal**:
  * **Username**: `admin`
  * **Password**: `admin` (or user custom password)
* **Teacher Portal**:
  * **Username**: `teacher`
  * **Password**: `teacher` (Subject: *Programming*)
  * **Username**: `teacher2`
  * **Password**: `teacher2` (Subject: *Full stack*)
* **Student Portal**:
  * **Username**: `Shahzoda`
  * **Password**: `student123`
  * **Username**: `student`
  * **Password**: `student123`
  * *Note: All 40 seeded mock students have `student123` as their default login password.*
