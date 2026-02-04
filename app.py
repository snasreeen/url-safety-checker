from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import re
import jwt
import datetime
from functools import wraps
import json
import os
from urllib.parse import urlparse
import ipaddress

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
CORS(app)

# In-memory storage (replace with database in production)
users_db = {}
scan_history = {}

# Phishing keywords database
PHISHING_KEYWORDS = [
    'verify', 'account', 'suspended', 'login', 'urgent', 'confirm',
    'security', 'update', 'billing', 'paypal', 'bank', 'password',
    'credential', 'validate', 'restore', 'limited', 'unusual', 'activity'
]

SUSPICIOUS_TLDS = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.work']

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'message': 'Token is missing'}), 401
        
        try:
            token = token.split(' ')[1] if ' ' in token else token
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = data['username']
        except:
            return jsonify({'message': 'Token is invalid'}), 401
        
        return f(current_user, *args, **kwargs)
    
    return decorated

def is_ip_based_url(url):
    """Check if URL uses IP address instead of domain name"""
    try:
        parsed = urlparse(url)
        host = parsed.netloc.split(':')[0]
        ipaddress.ip_address(host)
        return True
    except:
        return False

def has_suspicious_length(url):
    """Check for unusually long URLs (common in phishing)"""
    return len(url) > 75

def has_multiple_subdomains(url):
    """Check for excessive subdomains"""
    try:
        parsed = urlparse(url)
        host = parsed.netloc
        subdomain_count = host.count('.')
        return subdomain_count > 3
    except:
        return False

def contains_phishing_keywords(url):
    """Check for common phishing keywords"""
    url_lower = url.lower()
    found_keywords = [kw for kw in PHISHING_KEYWORDS if kw in url_lower]
    return found_keywords

def has_suspicious_tld(url):
    """Check for suspicious top-level domains"""
    url_lower = url.lower()
    return any(tld in url_lower for tld in SUSPICIOUS_TLDS)

def analyze_url(url):
    """Main URL analysis function"""
    issues = []
    warnings = []
    risk_score = 0
    
    # HTTPS Check
    if not url.startswith('https://'):
        if url.startswith('http://'):
            issues.append('❌ No HTTPS encryption - connection is not secure')
            risk_score += 30
        else:
            issues.append('❌ Invalid URL format - must start with http:// or https://')
            risk_score += 40
    else:
        warnings.append('✓ HTTPS encryption enabled')
    
    # IP-based URL check
    if is_ip_based_url(url):
        issues.append('❌ IP-based URL detected - legitimate sites use domain names')
        risk_score += 40
    else:
        warnings.append('✓ Domain-based URL')
    
    # URL length check
    if has_suspicious_length(url):
        issues.append('⚠️ Unusually long URL - may be obfuscating malicious intent')
        risk_score += 20
    else:
        warnings.append('✓ Normal URL length')
    
    # Multiple subdomains check
    if has_multiple_subdomains(url):
        issues.append('⚠️ Excessive subdomains detected - potential spoofing attempt')
        risk_score += 25
    else:
        warnings.append('✓ Normal domain structure')
    
    # Phishing keywords check
    phishing_kw = contains_phishing_keywords(url)
    if phishing_kw:
        issues.append(f'⚠️ Phishing keywords detected: {", ".join(phishing_kw[:3])}')
        risk_score += 15 * len(phishing_kw)
    else:
        warnings.append('✓ No phishing keywords detected')
    
    # Suspicious TLD check
    if has_suspicious_tld(url):
        issues.append('⚠️ Suspicious top-level domain - commonly used in spam')
        risk_score += 20
    else:
        warnings.append('✓ Trusted domain extension')
    
    # Determine safety status
    if risk_score >= 60:
        status = 'unsafe'
        status_text = 'Unsafe'
        recommendation = '🚫 DO NOT visit this URL. High risk of phishing or malware.'
    elif risk_score >= 30:
        status = 'suspicious'
        status_text = 'Suspicious'
        recommendation = '⚠️ Proceed with caution. Verify the source before clicking.'
    else:
        status = 'safe'
        status_text = 'Safe'
        recommendation = '✅ This URL appears safe to visit.'
    
    return {
        'url': url,
        'status': status,
        'status_text': status_text,
        'risk_score': min(risk_score, 100),
        'issues': issues,
        'warnings': warnings,
        'recommendation': recommendation,
        'timestamp': datetime.datetime.utcnow().isoformat()
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.get_json()
    
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if not username or not email or not password:
        return jsonify({'message': 'Missing required fields'}), 400
    
    if username in users_db:
        return jsonify({'message': 'Username already exists'}), 409
    
    # Hash password
    hashed_password = generate_password_hash(password)
    
    # Store user
    users_db[username] = {
        'email': email,
        'password': hashed_password,
        'created_at': datetime.datetime.utcnow().isoformat()
    }
    
    # Initialize scan history
    scan_history[username] = []
    
    return jsonify({'message': 'User created successfully'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'message': 'Missing credentials'}), 400
    
    if username not in users_db:
        return jsonify({'message': 'Invalid credentials'}), 401
    
    if not check_password_hash(users_db[username]['password'], password):
        return jsonify({'message': 'Invalid credentials'}), 401
    
    # Generate JWT token
    token = jwt.encode({
        'username': username,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")
    
    return jsonify({
        'message': 'Login successful',
        'token': token,
        'username': username
    }), 200

@app.route('/api/scan', methods=['POST'])
@token_required
def scan_url(current_user):
    data = request.get_json()
    url = data.get('url')
    
    if not url:
        return jsonify({'message': 'URL is required'}), 400
    
    # Analyze URL
    result = analyze_url(url)
    
    # Store in history
    if current_user not in scan_history:
        scan_history[current_user] = []
    
    scan_history[current_user].insert(0, result)
    
    # Keep only last 50 scans
    scan_history[current_user] = scan_history[current_user][:50]
    
    return jsonify(result), 200

@app.route('/api/history', methods=['GET'])
@token_required
def get_history(current_user):
    user_history = scan_history.get(current_user, [])
    return jsonify({'history': user_history}), 200

@app.route('/api/history/<int:index>', methods=['DELETE'])
@token_required
def delete_history_item(current_user, index):
    if current_user not in scan_history:
        return jsonify({'message': 'No history found'}), 404
    
    if index >= len(scan_history[current_user]):
        return jsonify({'message': 'Invalid index'}), 404
    
    del scan_history[current_user][index]
    
    return jsonify({'message': 'History item deleted'}), 200

@app.route('/api/history', methods=['DELETE'])
@token_required
def clear_history(current_user):
    if current_user in scan_history:
        scan_history[current_user] = []
    
    return jsonify({'message': 'History cleared'}), 200

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)    