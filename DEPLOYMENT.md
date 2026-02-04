# URL Safety Checker Configuration

## Environment Variables

For production deployment, use environment variables instead of hardcoded values.

### Required Variables

```bash
# Flask Configuration
export FLASK_APP=app.py
export FLASK_ENV=production  # or 'development'
export SECRET_KEY=your-very-long-random-secret-key-here

# Server Configuration
export HOST=0.0.0.0
export PORT=5000

# JWT Configuration
export JWT_EXPIRATION_HOURS=24

# Database (if using PostgreSQL)
export DATABASE_URL=postgresql://user:password@localhost/url_checker
```

### Generate Secret Key

```python
import secrets
print(secrets.token_hex(32))
```

## Development Configuration

Create a `.env` file (DO NOT commit to git):

```
FLASK_APP=app.py
FLASK_ENV=development
SECRET_KEY=dev-secret-key-change-in-production
DEBUG=True
```

## Production Configuration

### Security Checklist

- [ ] Change SECRET_KEY to random value
- [ ] Set FLASK_ENV=production
- [ ] Disable DEBUG mode
- [ ] Use HTTPS only
- [ ] Set secure cookie flags
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Use environment variables for secrets
- [ ] Set proper CORS origins
- [ ] Enable logging
- [ ] Set up monitoring

### Recommended Settings

```python
# app.py modifications for production

import os
from flask import Flask
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

app = Flask(__name__)

# Use environment variables
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY') or 'fallback-key'
app.config['ENV'] = os.environ.get('FLASK_ENV', 'production')
app.config['DEBUG'] = False

# Rate limiting
limiter = Limiter(
    app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

# CORS for production
CORS(app, origins=['https://yourdomain.com'])

# Session security
app.config['SESSION_COOKIE_SECURE'] = True
app.config['SESSION_COOKIE_HTTPONLY'] = True
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
```

## Database Setup (PostgreSQL)

### Install Dependencies

```bash
pip install psycopg2-binary Flask-SQLAlchemy
```

### Database Models

```python
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    scans = db.relationship('ScanHistory', backref='user', lazy=True)

class ScanHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    url = db.Column(db.String(500), nullable=False)
    status = db.Column(db.String(20), nullable=False)
    risk_score = db.Column(db.Integer, nullable=False)
    result_data = db.Column(db.JSON, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
```

### Initialize Database

```python
# In Python shell or migration script
from app import app, db

with app.app_context():
    db.create_all()
    print("Database tables created!")
```

## Deployment Options

### Option 1: Heroku

1. **Create Heroku app**
```bash
heroku create your-app-name
```

2. **Set environment variables**
```bash
heroku config:set SECRET_KEY=your-secret-key
heroku config:set FLASK_ENV=production
```

3. **Add Procfile**
```
web: gunicorn app:app
```

4. **Deploy**
```bash
git push heroku main
```

### Option 2: Railway

1. **Connect GitHub repository**
2. **Set environment variables in dashboard**
3. **Railway auto-detects Flask and deploys**

### Option 3: DigitalOcean App Platform

1. **Create new app from GitHub**
2. **Configure build settings:**
   - Build Command: `pip install -r requirements.txt`
   - Run Command: `gunicorn app:app`
3. **Set environment variables**
4. **Deploy**

### Option 4: Docker

**Dockerfile:**
```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
```

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  web:
    build: .
    ports:
      - "5000:5000"
    environment:
      - SECRET_KEY=${SECRET_KEY}
      - FLASK_ENV=production
      - DATABASE_URL=${DATABASE_URL}
    depends_on:
      - db
  
  db:
    image: postgres:13
    environment:
      - POSTGRES_USER=urlchecker
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=url_safety
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

**Deploy:**
```bash
docker-compose up -d
```

## Performance Optimization

### 1. Enable Gzip Compression

```python
from flask_compress import Compress

compress = Compress()
compress.init_app(app)
```

### 2. Add Caching

```python
from flask_caching import Cache

cache = Cache(config={'CACHE_TYPE': 'simple'})
cache.init_app(app)

@app.route('/api/scan', methods=['POST'])
@cache.cached(timeout=300, query_string=True)
def scan_url():
    # ... existing code
```

### 3. Use Production WSGI Server

```bash
pip install gunicorn

# Start with:
gunicorn --workers 4 --bind 0.0.0.0:5000 app:app
```

### 4. Serve Static Files via CDN

- Upload static files to CDN (CloudFlare, AWS S3)
- Update URLs in HTML template
- Set proper cache headers

## Monitoring & Logging

### Setup Logging

```python
import logging
from logging.handlers import RotatingFileHandler

if not app.debug:
    file_handler = RotatingFileHandler('url_checker.log', maxBytes=10240, backupCount=10)
    file_handler.setFormatter(logging.Formatter(
        '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
    ))
    file_handler.setLevel(logging.INFO)
    app.logger.addHandler(file_handler)
    app.logger.setLevel(logging.INFO)
    app.logger.info('URL Safety Checker startup')
```

### Error Tracking

Integrate Sentry for error tracking:

```bash
pip install sentry-sdk[flask]
```

```python
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init(
    dsn="your-sentry-dsn",
    integrations=[FlaskIntegration()],
    traces_sample_rate=1.0
)
```

## Backup Strategy

### Database Backups

```bash
# PostgreSQL backup
pg_dump url_safety > backup_$(date +%Y%m%d).sql

# Restore
psql url_safety < backup_20240101.sql
```

### Automated Backups

```bash
# Add to crontab (daily at 2 AM)
0 2 * * * pg_dump url_safety > /backups/backup_$(date +\%Y\%m\%d).sql
```

## SSL/HTTPS Setup

### Let's Encrypt (Free SSL)

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

## Environment-Specific Configurations

### config.py

```python
import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY')
    SQLALCHEMY_TRACK_MODIFICATIONS = False

class DevelopmentConfig(Config):
    DEBUG = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///dev.db'

class ProductionConfig(Config):
    DEBUG = False
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL')

class TestingConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///test.db'

config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}
```

**Usage in app.py:**
```python
from config import config

app.config.from_object(config[os.environ.get('FLASK_ENV', 'default')])
```

## Maintenance Mode

Create a maintenance page and use environment variable:

```python
@app.before_request
def check_maintenance():
    if os.environ.get('MAINTENANCE_MODE') == 'true':
        return render_template('maintenance.html'), 503
```

## Scaling Considerations

### Horizontal Scaling
- Use Redis for session storage
- Implement queue system (Celery + Redis)
- Use load balancer (Nginx, AWS ELB)
- Separate static file serving

### Vertical Scaling
- Increase worker processes
- Optimize database queries
- Add database indexing
- Enable query caching

---

**Need help?** Check the README.md and TESTING.md files for more information.
