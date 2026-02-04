# 🧪 Testing Guide - URL Safety Checker

## Quick Test URLs

Use these sample URLs to test the different security classifications:

### ✅ SAFE URLs (Risk Score: 0-29)
```
https://www.google.com
https://www.github.com
https://stackoverflow.com
https://www.mozilla.org
```

### ⚠️ SUSPICIOUS URLs (Risk Score: 30-59)
```
http://example.com
http://suspicious-site-verify-your-account.com
https://subdomain1.subdomain2.subdomain3.subdomain4.example.com
https://example.tk
```

### 🚫 UNSAFE URLs (Risk Score: 60-100)
```
http://192.168.1.1/verify-account-suspended-urgent
http://phishing-site-confirm-your-password-now-urgent-security-alert.ml
http://192.168.0.1/update-billing-information-suspended-account-restore-access
```

## Testing Workflow

### 1. First-Time User Journey

#### Step 1: Launch Application
```bash
python app.py
```
Open browser: `http://localhost:5000`

#### Step 2: Explore Without Login
- ✅ Navigate between Home, Scan URL, and How It Works
- ✅ Try to scan a URL → Should prompt to login
- ✅ Dashboard should be hidden in navigation

#### Step 3: Create Account
- Click "Signup"
- Enter test credentials:
  - Username: `testuser`
  - Email: `test@example.com`
  - Password: `test123`
- ✅ Should see success message
- ✅ Should redirect to login page

#### Step 4: Login
- Enter the credentials you just created
- ✅ Should see welcome message
- ✅ Dashboard should appear in navigation
- ✅ Login/Signup links should disappear
- ✅ Logout link should appear

### 2. URL Scanning Tests

#### Test Case 1: Safe URL
**Input:** `https://www.google.com`

**Expected Results:**
- ✅ Status Badge: GREEN "Safe"
- ✅ Risk Score: 0-29
- ✅ Recommendation: "This URL appears safe to visit"
- ✅ All security checks passed
- ✅ No security issues listed

#### Test Case 2: HTTP (No HTTPS)
**Input:** `http://example.com`

**Expected Results:**
- ⚠️ Status Badge: YELLOW "Suspicious"
- ⚠️ Risk Score: 30+
- ⚠️ Issue: "No HTTPS encryption"
- ⚠️ Recommendation: "Proceed with caution"

#### Test Case 3: IP-Based URL
**Input:** `http://192.168.1.1`

**Expected Results:**
- 🚫 Status Badge: RED "Unsafe"
- 🚫 Risk Score: 60+
- 🚫 Issue: "IP-based URL detected"
- 🚫 Recommendation: "DO NOT visit this URL"

#### Test Case 4: Long URL with Phishing Keywords
**Input:** `http://verify-your-suspended-account-urgent-login-required-now.com`

**Expected Results:**
- 🚫 Status Badge: RED "Unsafe"
- 🚫 Risk Score: 60+
- 🚫 Issues: Multiple (no HTTPS, phishing keywords, long URL)
- 🚫 Keywords detected: verify, suspended, urgent, login

#### Test Case 5: Excessive Subdomains
**Input:** `https://sub1.sub2.sub3.sub4.example.com`

**Expected Results:**
- ⚠️ Status Badge: YELLOW "Suspicious"
- ⚠️ Issue: "Excessive subdomains detected"

#### Test Case 6: Suspicious TLD
**Input:** `https://example.tk`

**Expected Results:**
- ⚠️ Status Badge: YELLOW "Suspicious"
- ⚠️ Issue: "Suspicious top-level domain"

#### Test Case 7: Multiple Issues Combined
**Input:** `http://192.168.1.1/verify-account-suspended-urgent-restore-access-billing-confirm`

**Expected Results:**
- 🚫 Status Badge: RED "Unsafe"
- 🚫 Risk Score: 90-100
- 🚫 Multiple critical issues:
  - No HTTPS encryption
  - IP-based URL
  - Long URL
  - Multiple phishing keywords

### 3. Dashboard Tests

#### After Scanning Multiple URLs
- ✅ Click "Dashboard"
- ✅ Verify statistics cards show correct counts:
  - Safe URLs count
  - Suspicious URLs count
  - Unsafe URLs count
  - Total scans count
- ✅ Verify scan history displays all scanned URLs
- ✅ Each history item shows:
  - Full URL
  - Status badge (colored)
  - Risk score
  - Timestamp
  - Delete button

#### Delete Individual History Item
- Click "Delete" on any history item
- ✅ Confirm dialog appears
- ✅ After confirmation, item is removed
- ✅ Statistics update automatically
- ✅ Success toast notification appears

#### Clear All History
- Click "Clear All" button
- ✅ Confirm dialog appears
- ✅ After confirmation, all history cleared
- ✅ Statistics reset to 0
- ✅ Empty state message appears
- ✅ Success toast notification

### 4. Authentication Tests

#### Invalid Login Attempts
**Test 1:** Wrong password
- Username: `testuser`
- Password: `wrongpassword`
- ✅ Error toast: "Invalid credentials"

**Test 2:** Non-existent user
- Username: `nonexistent`
- Password: `anything`
- ✅ Error toast: "Invalid credentials"

**Test 3:** Empty fields
- Leave fields blank
- ✅ Error toast: "All fields are required"

#### Duplicate Registration
- Try to create account with existing username
- ✅ Error toast: "Username already exists"

#### Session Management
**Test 1:** Logout
- Click "Logout"
- ✅ Success toast: "Logged out successfully"
- ✅ Redirected to home page
- ✅ Dashboard hidden from navigation
- ✅ Login/Signup links reappear

**Test 2:** Protected Routes
- After logout, try accessing `/api/scan` or `/api/history`
- ✅ Should receive 401 Unauthorized
- ✅ Should redirect to login

### 5. UI/UX Tests

#### Responsive Design
**Desktop (1920x1080)**
- ✅ Hero section displays in 2 columns
- ✅ Stats display horizontally
- ✅ Features grid shows 3 columns

**Tablet (768x1024)**
- ✅ Hero section stacks vertically
- ✅ Features grid shows 2 columns
- ✅ Navigation remains visible

**Mobile (375x667)**
- ✅ Hamburger menu appears
- ✅ All content stacks vertically
- ✅ Touch targets are accessible
- ✅ Forms are usable

#### Animations & Interactions
- ✅ Page transitions fade in smoothly
- ✅ Buttons lift on hover
- ✅ Scanner loading animation plays during analysis
- ✅ Toast notifications slide in from right
- ✅ Background particles float continuously
- ✅ Nav links show underline animation on hover

#### Navigation
**Test 1:** Click all nav links
- ✅ Each section loads without page reload
- ✅ URL hash updates (e.g., `#scanner`)
- ✅ Active link is highlighted
- ✅ Page scrolls to top smoothly

**Test 2:** Browser back/forward
- Navigate through sections
- Use browser back button
- ✅ Previous section loads correctly
- ✅ Nav link highlights update

**Test 3:** Direct URL access
- Open `http://localhost:5000/#dashboard`
- ✅ Dashboard section loads directly
- ✅ If not logged in, redirects to login

### 6. Error Handling Tests

#### Network Errors
**Test 1:** Stop server during scan
- Start scanning a URL
- Stop Flask server mid-request
- ✅ Error toast appears
- ✅ Loader disappears
- ✅ App remains functional

#### Invalid Input
**Test 1:** Invalid URL format
- Input: `not-a-url`
- ✅ Still processes (shows issues)

**Test 2:** Empty URL
- Click scan without entering URL
- ✅ Error toast: "Please enter a URL"

**Test 3:** Special characters
- Input: `https://example.com/<script>alert('xss')</script>`
- ✅ Processes safely without executing code

### 7. Security Tests

#### Password Hashing
- Create user, check if password is hashed
- ✅ Password never stored in plain text

#### JWT Token
- Login and inspect localStorage
- ✅ Token is stored
- ✅ Token includes expiration (24 hours)

#### Token Expiration
- Manually set token expiration to past time
- Try accessing protected route
- ✅ Redirects to login
- ✅ Error message: "Session expired"

#### CORS
- Try accessing API from different origin
- ✅ CORS headers allow requests (development)

### 8. Performance Tests

#### Load Time
- ✅ Initial page load < 2 seconds
- ✅ Section transitions < 0.5 seconds
- ✅ URL scan analysis < 1 second

#### Multiple Scans
- Scan 10 URLs rapidly
- ✅ All requests complete successfully
- ✅ History updates correctly
- ✅ No memory leaks

## Automated Testing Checklist

### Backend API Tests
```python
# Test signup
POST /api/signup
Expected: 201 Created

# Test login
POST /api/login
Expected: 200 OK, returns token

# Test scan without auth
POST /api/scan (no token)
Expected: 401 Unauthorized

# Test scan with auth
POST /api/scan (with token)
Expected: 200 OK, returns analysis

# Test history
GET /api/history (with token)
Expected: 200 OK, returns array

# Test delete history
DELETE /api/history/0 (with token)
Expected: 200 OK
```

### Frontend Integration Tests
- [ ] All sections accessible via navigation
- [ ] Forms submit correctly
- [ ] API calls include auth headers when logged in
- [ ] LocalStorage saves/loads token correctly
- [ ] Toast notifications display for all events
- [ ] Animations don't interfere with functionality
- [ ] Mobile menu opens/closes properly

## Bug Report Template

If you find issues, document them as:

```
**Bug Title:** Brief description

**Steps to Reproduce:**
1. Step one
2. Step two
3. Step three

**Expected Behavior:**
What should happen

**Actual Behavior:**
What actually happened

**Browser:** Chrome/Firefox/Safari version
**Screen Size:** Desktop/Tablet/Mobile
**Screenshots:** (if applicable)
```

## Performance Benchmarks

### Expected Metrics
- **Page Load:** < 2 seconds
- **API Response:** < 500ms
- **Animation FPS:** 60fps
- **Memory Usage:** < 100MB

### Monitoring
- Check browser DevTools → Performance tab
- Monitor Network tab for API calls
- Verify no console errors
- Check memory leaks over time

---

**Testing Completed:** Mark items as you test them

- [ ] All safe URLs tested
- [ ] All suspicious URLs tested
- [ ] All unsafe URLs tested
- [ ] Authentication flow works
- [ ] Dashboard displays correctly
- [ ] History management works
- [ ] Mobile responsive design works
- [ ] All animations smooth
- [ ] No console errors
- [ ] Security measures in place
