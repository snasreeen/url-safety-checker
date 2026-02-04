# 🚀 QUICK REFERENCE GUIDE

## ⚡ Quick Start (3 Steps)

```bash
# 1. Navigate to project
cd url-safety-checker

# 2. Install dependencies
pip3 install -r requirements.txt

# 3. Run application
python3 app.py
```

Then open: **http://localhost:5000**

---

## 📁 Project Files Overview

```
url-safety-checker/
│
├── app.py                    # Backend server (Flask)
├── requirements.txt          # Python dependencies
├── start.sh                  # Auto-start script
├── verify_setup.py          # Setup checker
│
├── templates/
│   └── index.html           # Main SPA page
│
├── static/
│   ├── css/
│   │   └── style.css        # All styling + animations
│   └── js/
│       └── app.js           # SPA logic + API calls
│
└── Documentation/
    ├── README.md            # Full documentation
    ├── TESTING.md           # Testing guide
    ├── DEPLOYMENT.md        # Production deployment
    └── PROJECT_OVERVIEW.md  # Architecture overview
```

---

## 🎯 Test URLs

### ✅ Safe
```
https://www.google.com
https://github.com
```

### ⚠️ Suspicious
```
http://example.com
https://example.tk
```

### 🚫 Unsafe
```
http://192.168.1.1/verify-account
http://phishing-urgent-login.ml
```

---

## 🔑 Key Features

| Feature | Description |
|---------|-------------|
| **URL Scanner** | Real-time security analysis |
| **Risk Scoring** | 0-100 point system |
| **User Auth** | JWT-based login/signup |
| **Dashboard** | Scan history & statistics |
| **Dark Mode** | Cybersecurity aesthetic |
| **Responsive** | Mobile + desktop |

---

## 📡 API Endpoints

### Public
- `POST /api/signup` - Create account
- `POST /api/login` - Get JWT token

### Protected (Requires Token)
- `POST /api/scan` - Analyze URL
- `GET /api/history` - Get scan history
- `DELETE /api/history/:id` - Delete item

---

## 🎨 Design System

### Colors
- **Background**: `#0a0a0f` (Black)
- **Primary**: `#a855f7` (Purple)
- **Safe**: `#10b981` (Green)
- **Suspicious**: `#f59e0b` (Amber)
- **Unsafe**: `#ef4444` (Red)

### Fonts
- **UI**: Inter
- **Code**: JetBrains Mono

---

## 🔧 Common Commands

### Development
```bash
# Run server
python3 app.py

# Check setup
python3 verify_setup.py

# Quick start
./start.sh
```

### Production
```bash
# Install production server
pip install gunicorn

# Run with gunicorn
gunicorn --bind 0.0.0.0:5000 app:app
```

---

## 🐛 Troubleshooting

### Port 5000 in use?
```bash
# Find and kill process
lsof -ti:5000 | xargs kill -9

# Or use different port
flask run --port 5001
```

### Module not found?
```bash
# Reinstall dependencies
pip3 install -r requirements.txt
```

### Permission denied?
```bash
# Make scripts executable
chmod +x start.sh verify_setup.py
```

---

## 📊 Project Stats

- **Total Files**: 12
- **Lines of Code**: 2,422
- **Python Files**: 2
- **Documentation**: 4 files (2,500+ lines)

---

## 🎓 Key Technologies

| Layer | Tech |
|-------|------|
| Frontend | HTML5, CSS3, Vanilla JS |
| Backend | Python 3.8+, Flask 3.0 |
| Auth | JWT (PyJWT) |
| Security | Werkzeug hashing |

---

## 📚 Documentation Index

1. **README.md** → Full documentation
2. **TESTING.md** → Test everything
3. **DEPLOYMENT.md** → Go to production
4. **PROJECT_OVERVIEW.md** → Architecture details

---

## 🔐 Security Checks

The scanner validates:

- ✅ HTTPS encryption
- ✅ IP vs domain detection
- ✅ URL length analysis
- ✅ Subdomain structure
- ✅ Phishing keywords
- ✅ Suspicious TLDs

---

## 💡 Usage Flow

1. **Signup** → Create account
2. **Login** → Get authenticated
3. **Scan** → Enter URL
4. **Results** → View analysis
5. **Dashboard** → Check history

---

## 🚀 Deployment Quick Guide

### Heroku
```bash
heroku create your-app
git push heroku main
```

### Docker
```bash
docker build -t url-checker .
docker run -p 5000:5000 url-checker
```

---

## 📞 Need Help?

1. Check `README.md` first
2. Run `python3 verify_setup.py`
3. Review `TESTING.md` for test cases
4. Check code comments in source files

---

## ✨ Features Highlight

### User Experience
- 🎨 Modern dark mode UI
- 🚀 No page reloads (SPA)
- 📱 Fully responsive
- ⚡ Smooth animations
- 🔔 Toast notifications

### Security
- 🔒 Password hashing
- 🎫 JWT authentication
- 🛡️ Protected routes
- 🔍 Multi-layer URL analysis

---

## 🎯 Default Credentials

**First time?** Create your own:
- Username: Choose any
- Email: Your email
- Password: Min 6 characters

---

## 📈 Performance Targets

- Page Load: < 2 seconds
- API Response: < 500ms
- Animations: 60 FPS
- Mobile Score: 90+

---

## 🔄 Quick Updates

### Change Port
```python
# In app.py, last line:
app.run(debug=True, host='0.0.0.0', port=8080)
```

### Change Secret Key
```python
# In app.py:
app.config['SECRET_KEY'] = 'your-new-secret-key'
```

---

## 📦 Dependencies

```
Flask==3.0.0
Flask-CORS==4.0.0
PyJWT==2.8.0
Werkzeug==3.0.1
```

---

## 🎉 Success Checklist

- [ ] Project downloaded
- [ ] Dependencies installed
- [ ] Server running on port 5000
- [ ] Account created
- [ ] First URL scanned
- [ ] Dashboard accessed
- [ ] History working

---

**Version**: 1.0.0
**Status**: Ready to Use ✅

🛡️ **Built for cybersecurity awareness and education**
