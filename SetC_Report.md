# CHAROTAR UNIVERSITY OF SCIENCE AND TECHNOLOGY (CHARUSAT)
## Chandubhai S. Patel Institute of Technology (CSPIT)
### Department of Information Technology / Computer Engineering
**ITUE301: Advanced Web Development Frameworks**  
Open-Book Practical Examination Report — AY 2026–27

---

### 📄 PRACTICAL EXAMINATION DETAILS
- **Exam Set**: SET C — Employee Leave Management System
- **Student Name**: [Your Name]
- **Roll Number**: 24IT045
- **Batch**: A
- **GitHub Repository**: `https://github.com/[your-username]/itue301-exam-24it045-A`
- **Final Commit SHA**: `[Run 'git rev-parse HEAD' in terminal to paste your commit SHA here]`

---

## 1. 📌 PROJECT ARCHITECTURE & OVERVIEW
TechSolutions Pvt Ltd Employee Leave Management System is a full-stack MERN stack web application (React frontend + Express.js backend + MongoDB with Mongoose).

```text
itue301-exam-24it045-A/
├── backend/
│   ├── config/db.js
│   ├── controllers/ (authController.js, leaveController.js, leaveTypeController.js)
│   ├── middleware/ (authGuard.js, errorHandler.js, requestLogger.js)
│   ├── models/ (Employee.js, LeaveRequest.js, LeaveType.js)
│   ├── routes/ (authRoutes.js, leaveRoutes.js, leaveTypeRoutes.js)
│   ├── utils/seedData.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/ (LeaveRequestCard.jsx, Navbar.jsx, ProtectedRoute.jsx)
│   │   ├── context/ (AuthContext.jsx, ThemeContext.jsx)
│   │   ├── pages/ (ApplyLeavePage.jsx, HRPanel.jsx, LoginPage.jsx, MyLeavesPage.jsx)
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
└── README.md
```

---

## 2. 💻 KEY CODE IMPLEMENTATION SNIPPETS

### A. Task 1: Reusable `LeaveRequestCard.jsx` Component with Status Badge
```jsx
// frontend/src/components/LeaveRequestCard.jsx
import React from 'react';
import { Calendar, Clock, FileText, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const LeaveRequestCard = ({ fromDate, toDate, days, leaveType, reason, status }) => {
  const colors = {
    pending: '#FFC107',
    approved: '#28A745',
    rejected: '#DC3545',
    cancelled: '#6C757D',
  };

  const statusColor = colors[status?.toLowerCase()] || '#6C757D';
  const leaveTypeName = typeof leaveType === 'object' ? leaveType?.name : leaveType;

  return (
    <div className="card">
      <div className="card-header">
        <h3>{leaveTypeName || 'General Leave'}</h3>
        <span className={`status-badge ${status?.toLowerCase()}`} style={{ color: statusColor }}>
          {status}
        </span>
      </div>
      <div className="card-dates">
        <p>From: {new Date(fromDate).toLocaleDateString()}</p>
        <p>To: {new Date(toDate).toLocaleDateString()}</p>
      </div>
      <p>Duration: {days} Days</p>
      <p>Reason: {reason}</p>
    </div>
  );
};
export default LeaveRequestCard;
```

---

### B. Task 2: Lazy Loading & Routing in `App.jsx`
```jsx
// frontend/src/App.jsx
import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Lazy-loaded HR Panel route per exam requirement
const HRPanel = lazy(() => import('./pages/HRPanel'));

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/apply" element={<ProtectedRoute><ApplyLeavePage /></ProtectedRoute>} />
        <Route path="/my-leaves" element={<ProtectedRoute><MyLeavesPage /></ProtectedRoute>} />
        <Route path="/hr" element={
          <ProtectedRoute requiredRole="hr">
            <Suspense fallback={<div className="spinner"></div>}>
              <HRPanel />
            </Suspense>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}
```

---

### C. Task 3: `authGuard` & `requestLogger` Middleware
```javascript
// backend/middleware/requestLogger.js
const requestLogger = (req, res, next) => {
  console.log(`[${req.method}] [${req.originalUrl}] [${new Date().toISOString()}]`);
  next();
};

// backend/middleware/authGuard.js
const jwt = require('jsonwebtoken');
const authGuard = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized access' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.employee = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};
```

---

### D. Task 4: REST API Consumption with States & Client Filtering in `MyLeavesPage.jsx`
```jsx
// frontend/src/pages/MyLeavesPage.jsx
const MyLeavesPage = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetch('/api/v1/leaves/my', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => { setLeaves(data.data); setLoading(false); })
      .catch(() => { setError('Failed to load your leave history.'); setLoading(false); });
  }, []);

  // Client-side filtering without re-fetching API
  const filteredLeaves = leaves.filter(l => statusFilter === 'All' || l.status?.toLowerCase() === statusFilter.toLowerCase());
};
```

---

### E. Task 5: Mongoose Schemas & Balance Check Logic
```javascript
// backend/controllers/leaveController.js
exports.applyLeave = async (req, res, next) => {
  const { leaveTypeId, fromDate, toDate, days, reason } = req.body;
  const employee = await Employee.findById(req.employee.id);

  // Validate days <= leaveBalance requirement
  if (days > employee.leaveBalance) {
    return res.status(400).json({
      success: false,
      message: `Insufficient leave balance. Requested ${days} days, available ${employee.leaveBalance} days.`
    });
  }

  const leaveRequest = await LeaveRequest.create({
    employeeId: req.employee.id,
    leaveTypeId,
    fromDate,
    toDate,
    days,
    reason,
    status: 'pending'
  });

  employee.leaveBalance -= days;
  await employee.save();

  res.status(201).json({ success: true, data: leaveRequest });
};
```

---

## 3. 📸 APPLICATION SCREENSHOTS & OUTPUT PROOF

### Screenshot 1: `MyLeavesPage` with Status-Badge Cards & Client Filter
*(Attach screenshot of your web browser at http://localhost:3000/my-leaves showing yellow, green, red status cards)*

---

### Screenshot 2: Postman / API Creation showing HTTP 201 Created
*(Attach screenshot of Postman or terminal test showing POST /api/v1/leaves returning Status: 201 Created)*

---

### Screenshot 3: MongoDB Database showing Saved Document
*(Attach screenshot of MongoDB Compass or mongo shell showing saved document in LeaveRequest collection)*

---

## 4. 🎓 VIVA PREPARATION (EXPLANATIONS FOR EACH TASK)

1. **Why use `React.lazy` and `Suspense`?**
   - It performs code-splitting, loading the `HRPanel` JavaScript chunk on-demand only when an authorized HR user visits `/hr`, reducing initial page bundle load time.

2. **How does `authGuard` middleware work?**
   - Intercepts incoming requests, extracts the JWT Bearer token from the `Authorization` header, verifies signature using `jwt.verify()`, and attaches user info to `req.employee`.

3. **How does the Leave Balance validation work?**
   - Before executing `LeaveRequest.create()`, the server looks up the logged-in `Employee` document, checks if `days <= employee.leaveBalance`, returns HTTP 400 if exceeded, or deducts `days` and saves the updated balance.
