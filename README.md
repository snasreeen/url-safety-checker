# 🛡️ URL Safety Checker

A modern, professional Single Page Application (SPA) for analyzing URLs and detecting potential security threats including phishing, malware, and malicious links.

![Version](https://img.shields.io/badge/version-1.0.0-purple)
![Flask](https://img.shields.io/badge/Flask-3.0.0-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## 🌟 Features

### 🎨 Modern UI/UX
- **Dark Mode Design** - Cybersecurity-themed with black & purple color palette
- **Smooth Animations** - Micro-interactions, hover effects, and page transitions
- **Fully Responsive** - Optimized for desktop, tablet, and mobile devices
- **SPA Architecture** - No page reloads, seamless navigation

### 🔐 Security Analysis
- **HTTPS Validation** - Checks for secure encryption
- **IP-Based URL Detection** - Identifies suspicious IP-based domains
- **URL Length Analysis** - Detects abnormally long URLs used in phishing
- **Domain Structure Check** - Identifies excessive subdomains
- **Phishing Keyword Detection** - Scans for common phishing terms
- **TLD Analysis** - Flags suspicious top-level domains
- **Risk Scoring** - Comprehensive 0-100 risk assessment

### 👤 User Features
- **User Authentication** - Secure signup/login with JWT tokens
- **Password Hashing** - Werkzeug-based secure password storage
- **Scan History** - Track all previously scanned URLs with timestamps
- **Dashboard Analytics** - Visual statistics of safe/suspicious/unsafe URLs
- **History Management** - Delete individual items or clear all history

### ⚡ Technical Features
- **RESTful API** - Clean, organized backend endpoints
- **Token-Based Auth** - JWT authentication for secure sessions
- **Real-Time Analysis** - Instant URL security assessment
- **Toast Notifications** - User-friendly success/error messages
- **Protected Routes** - Dashboard accessible only when logged in

## 📁 Project Structure

```
url-safety-checker/
│
├── app.py                      # Flask backend with all API endpoints
├── requirements.txt            # Python dependencies
├── README.md                   # Project documentation
│
├── templates/
│   └── index.html             # Main SPA HTML template
│
└── static/
    ├── css/
    │   └── style.css          # Complete styling (dark mode, animations)
    │
    └── js/
        └── app.js             # SPA logic, API calls, authentication
```

## 🚀 Installation & Setup

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Step 1: Clone or Download
```bash
cd url-safety-checker
```

### Step 2: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 3: Run the Application
```bash
python app.py
```

The application will start at `http://localhost:5000`

## 🎯 Usage Guide

### 1. Create an Account
- Click **"Signup"** in the navigation
- Enter username, email, and password
- Submit to create your account

### 2. Login
- Click **"Login"** in the navigation
- Enter your credentials
- Successfully logged in users see the Dashboard option

### 3. Scan a URL
- Navigate to **"Scan URL"**
- Enter any URL (e.g., `http://192.168.1.1/phishing`)
- Click **"Analyze URL"**
- View comprehensive security report

### 4. View Dashboard
- Click **"Dashboard"** (visible when logged in)
- See statistics: Safe, Suspicious, Unsafe, Total scans
- Browse complete scan history with timestamps
- Delete individual items or clear all history

## 🔒 Security Checks Explained

| Check | Description | Risk Impact |
|-------|-------------|-------------|
| **HTTPS** | Validates secure encryption | +30 if missing |
| **IP-Based URL** | Detects numeric IP addresses instead of domains | +40 |
| **URL Length** | Flags URLs longer than 75 characters | +20 |
| **Subdomains** | Identifies excessive subdomain nesting (>3) | +25 |
| **Phishing Keywords** | Scans for terms like "verify", "suspended", "urgent" | +15 per keyword |
| **Suspicious TLD** | Checks for risky domains (.tk, .ml, .ga, .cf, etc.) | +20 |

### Risk Score Classification
- **0-29**: ✅ **Safe** - URL appears safe to visit
- **30-59**: ⚠️ **Suspicious** - Proceed with caution
- **60-100**: 🚫 **Unsafe** - High risk, do not visit

## 🛠️ API Endpoints

### Authentication
```
POST /api/signup
Body: { username, email, password }
Response: 201 - User created

POST /api/login
Body: { username, password }
Response: 200 - { token, username }
```

### URL Analysis (Protected)
```
POST /api/scan
Headers: Authorization: Bearer <token>
Body: { url }
Response: 200 - { status, risk_score, issues, warnings, ... }
```

### History Management (Protected)
```
GET /api/history
Headers: Authorization: Bearer <token>
Response: 200 - { history: [...] }

DELETE /api/history/:index
DELETE /api/history (clear all)
```

## 🎨 Design Principles

### Color Palette
- **Primary Background**: `#0a0a0f` (Deep Black)
- **Secondary Background**: `#121218` (Charcoal)
- **Card Background**: `#1e1e2e` (Dark Slate)
- **Primary Purple**: `#a855f7` (Vibrant Purple)
- **Accent Purple**: `#e879f9` (Light Purple)
- **Safe**: `#10b981` (Green)
- **Suspicious**: `#f59e0b` (Amber)
- **Unsafe**: `#ef4444` (Red)

### Typography
- **Primary Font**: Inter (Clean, modern sans-serif)
- **Monospace Font**: JetBrains Mono (For URLs and code)

### Animations
- Smooth page transitions (0.5s fade-in)
- Button hover effects (lift + glow)
- Floating background particles
- Scanner loading animation
- Toast notification slide-in

## 🔧 Customization

### Change Secret Key (Production)
Edit `app.py`:
```python
app.config['SECRET_KEY'] = 'your-production-secret-key-here'
```

### Add More Phishing Keywords
Edit `app.py`:
```python
PHISHING_KEYWORDS = [
    'verify', 'account', 'suspended',
    # Add your custom keywords here
]
```

### Modify Risk Scoring
Adjust risk scores in `app.py` `analyze_url()` function:
```python
if not url.startswith('https://'):
    risk_score += 30  # Change this value
```

## 🚀 Production Deployment

### Database Migration
Replace in-memory storage with a real database:
```python
# Replace these dictionaries
users_db = {}
scan_history = {}

# With SQLAlchemy or MongoDB
```

### Security Enhancements
1. Use environment variables for secrets
2. Implement rate limiting
3. Add HTTPS enforcement
4. Set up proper CORS policies
5. Add input validation/sanitization
6. Implement refresh tokens

### Recommended Services
- **Backend**: Heroku, Railway, DigitalOcean
- **Database**: PostgreSQL, MongoDB Atlas
- **Frontend CDN**: Cloudflare, Vercel

## 📊 Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **Backend** | Python 3.8+, Flask 3.0 |
| **Authentication** | JWT (PyJWT) |
| **Security** | Werkzeug password hashing |
| **Storage** | In-memory (dev), Database (prod) |

## 🐛 Known Limitations (Development Version)

- **In-Memory Storage**: Data lost on server restart
- **No Database**: Uses dictionaries instead of persistent storage
- **Limited URL Analysis**: Rule-based only (no ML models)
- **No Email Verification**: Signup doesn't verify email addresses
- **Single Server**: No horizontal scaling support

## 🎓 Learning Outcomes

This project demonstrates:
- ✅ Single Page Application architecture
- ✅ RESTful API design
- ✅ JWT authentication flow
- ✅ Modern CSS animations and transitions
- ✅ Responsive web design
- ✅ Clean code organization
- ✅ Security best practices
- ✅ User experience design

## 📝 License

MIT License - Feel free to use this project for learning, portfolio, or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Areas for improvement:
- Add machine learning models for advanced detection
- Implement email verification
- Add VirusTotal API integration
- Create browser extension version
- Add multi-language support
- Implement social sharing features

## 📧 Support

For issues or questions:
1. Check existing documentation
2. Review code comments
3. Test with different URLs
4. Verify all dependencies are installed

## 🌟 Acknowledgments

- Design inspired by modern cybersecurity platforms
- Color palette based on industry-standard dark themes
- Icons: Unicode emoji (no external dependencies)
- Fonts: Google Fonts (Inter, JetBrains Mono)

---

**Built with 💜 for cybersecurity awareness**

*Remember: Always verify suspicious links before clicking!*
