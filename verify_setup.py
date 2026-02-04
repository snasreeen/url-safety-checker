#!/usr/bin/env python3
"""
URL Safety Checker - Installation Verification Script
Run this to verify your setup is correct before starting the app.
"""

import sys
import subprocess

def check_python_version():
    """Check Python version"""
    version = sys.version_info
    print(f"🐍 Python Version: {version.major}.{version.minor}.{version.micro}")
    
    if version.major >= 3 and version.minor >= 8:
        print("   ✅ Python version is compatible\n")
        return True
    else:
        print("   ❌ Python 3.8 or higher required\n")
        return False

def check_dependencies():
    """Check if required packages are installed"""
    print("📦 Checking Dependencies...")
    
    required = {
        'flask': 'Flask',
        'flask_cors': 'Flask-CORS',
        'jwt': 'PyJWT',
        'werkzeug': 'Werkzeug'
    }
    
    all_installed = True
    
    for module, name in required.items():
        try:
            __import__(module)
            print(f"   ✅ {name} installed")
        except ImportError:
            print(f"   ❌ {name} NOT installed")
            all_installed = False
    
    print()
    return all_installed

def check_file_structure():
    """Check if all required files exist"""
    print("📁 Checking File Structure...")
    
    import os
    
    required_files = [
        'app.py',
        'requirements.txt',
        'templates/index.html',
        'static/css/style.css',
        'static/js/app.js'
    ]
    
    all_exist = True
    
    for file in required_files:
        if os.path.exists(file):
            print(f"   ✅ {file}")
        else:
            print(f"   ❌ {file} MISSING")
            all_exist = False
    
    print()
    return all_exist

def check_port():
    """Check if port 5000 is available"""
    print("🔌 Checking Port 5000...")
    
    import socket
    
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    result = sock.connect_ex(('127.0.0.1', 5000))
    sock.close()
    
    if result != 0:
        print("   ✅ Port 5000 is available\n")
        return True
    else:
        print("   ⚠️  Port 5000 is already in use")
        print("   💡 Stop any running Flask apps or use a different port\n")
        return False

def main():
    print("=" * 50)
    print("🛡️  URL SAFETY CHECKER - SETUP VERIFICATION")
    print("=" * 50)
    print()
    
    checks = []
    
    # Run all checks
    checks.append(("Python Version", check_python_version()))
    checks.append(("Dependencies", check_dependencies()))
    checks.append(("File Structure", check_file_structure()))
    checks.append(("Port Availability", check_port()))
    
    # Summary
    print("=" * 50)
    print("📊 VERIFICATION SUMMARY")
    print("=" * 50)
    
    for name, passed in checks:
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status:>10} - {name}")
    
    print()
    
    all_passed = all(result for _, result in checks)
    
    if all_passed:
        print("🎉 All checks passed! You're ready to start the application.")
        print()
        print("▶️  Run the application:")
        print("   python3 app.py")
        print()
        print("   OR")
        print()
        print("   ./start.sh")
        print()
    else:
        print("⚠️  Some checks failed. Please fix the issues above.")
        print()
        print("📝 Quick fixes:")
        print()
        print("   Install dependencies:")
        print("   → pip3 install -r requirements.txt")
        print()
        print("   Check you're in the correct directory:")
        print("   → cd url-safety-checker")
        print()
    
    print("=" * 50)
    return 0 if all_passed else 1

if __name__ == '__main__':
    sys.exit(main())
