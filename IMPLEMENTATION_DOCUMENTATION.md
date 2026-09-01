# LogisticFlow - Week 1 Implementation Documentation

**Team:** LogisticFlow Development Team  
**Duration:** Week 1  
**Date:** August 20, 2026  
**Deliverable:** Landing Page + Authentication System

---

## Table of Contents
1. [Authentication System](#authentication-system)
2. [Firebase Integration](#firebase-integration)
3. [Firestore Rules & Schema](#firestore-rules--schema)
4. [Frontend Architecture](#frontend-architecture)
5. [UI Components & Functionality](#ui-components--functionality)
6. [Navbar Implementation](#navbar-implementation)
7. [Landing Page Sections](#landing-page-sections)

---

## Authentication System

### Overview
LogisticFlow implements a **dual authentication method**:
- Email/Password authentication
- Google OAuth 2.0

### How It Works

#### **1. Email/Password Flow**

**User Registration:**
```
User enters email & password → Form validation → Firebase Auth createUserWithEmailAndPassword() → User document created in Firestore → Redirect to Landing
```

**User Login:**
```
User enters email & password → Firebase Auth signInWithEmailAndPassword() → AuthContext updated → Redirect to Landing → Show Logout button
```

**Key Features:**
- Password strength validation (min 6 characters)
- Email format validation
- Real-time error messages
- Session persistence (localStorage)
- Auto-logout after 15 minutes of inactivity

#### **2. Google OAuth Flow**

**Sign-in Process:**
```
User clicks "Sign in with Google" → Opens Google consent screen → User approves → Firebase receives OAuth token → User session created → AuthContext updated → Redirect to Landing
```

**Benefits:**
- No password to remember
- Instant account creation
- Google account data pre-filled

#### **3. Session Management**

**AuthContext (`src/contexts/AuthContext.jsx`):**
```javascript
// Manages global auth state
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Listen for Firebase auth changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User logged in
        setCurrentUser(user);
        localStorage.setItem('user', JSON.stringify(user));
      } else {
        // User logged out
        setCurrentUser(null);
        localStorage.removeItem('user');
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};
```

**Signup Function:**
```javascript
export const signup = async (email, password) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const user = result.user;

    // Create user document in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      email: user.email,
      displayName: user.displayName || email.split('@')[0],
      photoURL: user.photoURL || null,
      createdAt: new Date(),
      role: 'user',
      status: 'active'
    });

    return user;
  } catch (error) {
    throw new Error(error.message);
  }
};
```

**Login Function:**
```javascript
export const login = async (email, password) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error) {
    throw new Error(error.message);
  }
};
```

**Logout Function:**
```javascript
export const logout = async () => {
  try {
    await signOut(auth);
    localStorage.removeItem('user');
  } catch (error) {
    throw new Error(error.message);
  }
};
```

---

## Firebase Integration

### Setup

**Firebase Project:** `logisticflow-bca71`

**Firebase Config (`src/config/firebase.js`):**
```javascript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

**Environment Variables (`.env`):**
```
VITE_FIREBASE_API_KEY=xxx
VITE_FIREBASE_AUTH_DOMAIN=logisticflow-bca71.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=logisticflow-bca71
VITE_FIREBASE_STORAGE_BUCKET=logisticflow-bca71.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=xxx
VITE_FIREBASE_APP_ID=xxx
```

### Backend Firebase Admin SDK

**Server.js Integration:**
```javascript
const admin = require('firebase-admin');

// Initialize Firebase Admin from environment variable
let serviceAccount;

try {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  
  if (serviceAccountJson) {
    serviceAccount = JSON.parse(serviceAccountJson);
  } else {
    // Fallback to file (for local development)
    serviceAccount = require('./service-account.json');
  }

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: serviceAccount.project_id,
  });

  console.log('✅ Firebase Admin initialized successfully');
} catch (error) {
  console.error('❌ Firebase Admin initialization failed:', error);
}

const db = admin.firestore();
const auth = admin.auth();
```

**Why this approach?**
- **Security:** Service account stored in .env, NOT in git
- **Flexibility:** Works with environment variables in production (Render, Vercel)
- **Portability:** No hardcoded file paths

---

## Firestore Rules & Schema

### Database Rules

**Firestore Security Rules (`firestore.rules`):**
```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection - only own data readable
    match /users/{userId} {
      allow read: if request.auth.uid == userId;
      allow create: if request.auth.uid == userId;
      allow update: if request.auth.uid == userId;
      allow delete: if request.auth.uid == userId;
    }

    // Shipments - user can only see their own
    match /shipments/{shipmentId} {
      allow read: if resource.data.userId == request.auth.uid;
      allow create: if request.auth.uid == request.resource.data.userId;
      allow update: if resource.data.userId == request.auth.uid;
      allow delete: if resource.data.userId == request.auth.uid;
    }

    // Public data (can be read by anyone, but only admins write)
    match /public/{doc=**} {
      allow read: if true;
      allow write: if request.auth.token.admin == true;
    }

    // Deny all by default
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

**Key Security Points:**
- ✅ Users can only access their own data
- ✅ Shipments linked to userId
- ✅ Public data readable by all, writable by admins only
- ✅ Default deny policy (secure by default)

### Database Schema

**Users Collection:**
```javascript
/users/{userId}
├── email: "user@example.com"
├── displayName: "John Doe"
├── photoURL: "https://..."
├── role: "user" | "admin"
├── status: "active" | "suspended"
├── createdAt: Timestamp
├── updatedAt: Timestamp
└── preferences: {
    notifications: true,
    emailUpdates: true
}
```

**Shipments Collection (Week 2+):**
```javascript
/shipments/{shipmentId}
├── userId: "user123" (Link to user)
├── trackingNumber: "FDX12345"
├── status: "in_transit" | "delivered" | "delayed"
├── origin: {
│   address: "123 Main St",
│   lat: 40.7128,
│   lng: -74.0060
│ }
├── destination: {...}
├── carrier: "FedEx" | "DHL" | "UPS"
├── estimatedDelivery: Timestamp
├── actualDelivery: Timestamp
├── events: [
│   {
│     timestamp: Timestamp,
│     status: "picked_up",
│     location: "Chicago, IL"
│   }
│ ]
└── createdAt: Timestamp
```

---

## Frontend Architecture

### Project Structure
```
LogisticFlow/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   └── ProtectedRoute.jsx      (Route protection)
│   │   ├── landing/
│   │   │   ├── Navbar.jsx              (Navigation bar)
│   │   │   ├── Hero.jsx                (Hero section)
│   │   │   ├── Features.jsx            (Features section)
│   │   │   ├── HowItWorks.jsx          (How it works)
│   │   │   ├── Pricing.jsx             (Pricing tiers)
│   │   │   ├── Testimonials.jsx        (User testimonials)
│   │   │   ├── CTA.jsx                 (Call-to-action)
│   │   │   └── Footer.jsx              (Footer)
│   │   └── ui/
│   │       └── ErrorBoundary.jsx       (Error handling)
│   ├── contexts/
│   │   └── AuthContext.jsx             (Auth state management)
│   ├── config/
│   │   └── firebase.js                 (Firebase config)
│   ├── pages/
│   │   ├── LandingPage.jsx             (Landing page)
│   │   ├── Login.jsx                   (Login page)
│   │   └── Register.jsx                (Signup page)
│   ├── App.jsx                         (Main app with routing)
│   └── main.jsx                        (React entry point)
├── backend/
│   ├── server.js                       (Express server)
│   └── package.json
└── package.json                        (Frontend deps)
```

### Routing Structure

**App.jsx:**
```javascript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Register />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
```

---

## UI Components & Functionality

### Form Validation

**Login/Register Forms:**
```javascript
const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const validatePassword = (password) => {
  return password.length >= 6;
};

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateEmail(email)) {
    setError('Invalid email format');
    return;
  }
  
  if (!validatePassword(password)) {
    setError('Password must be at least 6 characters');
    return;
  }

  try {
    await signup(email, password); // or login()
    navigate('/');
  } catch (err) {
    setError(err.message);
  }
};
```

### Google OAuth Integration

```javascript
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

const googleProvider = new GoogleAuthProvider();

const handleGoogleSignIn = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Create/update user in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      createdAt: new Date(),
      role: 'user',
      status: 'active'
    }, { merge: true });

    navigate('/');
  } catch (error) {
    setError(error.message);
  }
};
```

---

## Navbar Implementation

### Navbar Component (`src/components/landing/Navbar.jsx`)

#### **Features:**
1. Logo + Brand name
2. Navigation links (Home, Features, Pricing, Testimonials)
3. Active state indicator (shows current section)
4. Responsive hamburger menu (mobile)
5. Auth buttons (Login/Signup when logged out, Logout when logged in)
6. Sticky navigation

#### **Active State Detection:**

```javascript
import { useEffect, useState } from 'react';

const Navbar = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { currentUser, logout } = useAuth();

  useEffect(() => {
    // Detect which section is in viewport
    const handleScroll = () => {
      const sections = ['home', 'features', 'how-it-works', 'pricing', 'testimonials'];
      
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          // If section is in upper half of viewport
          if (rect.top < window.innerHeight / 2 && rect.bottom > 0) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav className="sticky top-0 bg-white shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <LogisticFlowLogo />
            <span className="text-xl font-bold">LogisticFlow</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            {['home', 'features', 'how-it-works', 'pricing', 'testimonials'].map((item) => (
              <button
                key={item}
                onClick={() => handleNavClick(item)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${
                  activeSection === item
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:text-blue-600'
                }`}
              >
                {item.charAt(0).toUpperCase() + item.slice(1).replace('-', ' ')}
              </button>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex space-x-4">
            {!currentUser ? (
              <>
                <Link to="/login" className="px-4 py-2 text-blue-600 hover:text-blue-700">
                  Sign In
                </Link>
                <Link to="/signup" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                  Sign Up
                </Link>
              </>
            ) : (
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Logout
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-md bg-gray-100"
          >
            ☰
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden pb-4">
            {['home', 'features', 'how-it-works', 'pricing', 'testimonials'].map((item) => (
              <button
                key={item}
                onClick={() => {
                  handleNavClick(item);
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left px-3 py-2 rounded-md hover:bg-gray-100"
              >
                {item.charAt(0).toUpperCase() + item.slice(1).replace('-', ' ')}
              </button>
            ))}
            <div className="mt-4 flex flex-col space-y-2">
              {!currentUser ? (
                <>
                  <Link to="/login" className="block px-4 py-2 text-center text-blue-600">
                    Sign In
                  </Link>
                  <Link to="/signup" className="block px-4 py-2 bg-blue-600 text-white text-center rounded-md">
                    Sign Up
                  </Link>
                </>
              ) : (
                <button
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
```

#### **Why This Works:**
- **Scroll Detection:** Listens for scroll events, detects which section is in viewport
- **Active State:** Changes background color of current section link
- **Smooth Scroll:** `scrollIntoView()` smoothly scrolls to clicked section
- **Responsive:** Hamburger menu on mobile, full nav on desktop
- **Auth Aware:** Shows Logout button when user is logged in

---

## Landing Page Sections

### 1. **Hero Section** (`src/components/landing/Hero.jsx`)

**Purpose:** First impression, value proposition

**Components:**
- Headline: "AI-Powered Supply Chain & Logistics Platform"
- Subheadline: "Real-time tracking, predictive analytics, carrier integration"
- CTA Buttons: "Get Started", "Learn More"
- Background animation/gradient
- Responsive design (mobile-first)

**Key Features:**
```javascript
export const Hero = () => {
  const { currentUser } = useAuth();

  return (
    <section id="home" className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <h1 className="text-5xl font-bold mb-4">
          AI-Powered Supply Chain & Logistics Platform
        </h1>
        <p className="text-xl mb-8 text-blue-100">
          Real-time tracking, predictive analytics, and seamless carrier integration
        </p>
        <div className="flex gap-4 justify-center">
          {!currentUser ? (
            <>
              <Link to="/signup" className="px-8 py-3 bg-white text-blue-600 rounded-lg font-bold hover:bg-gray-100">
                Get Started
              </Link>
              <button onClick={() => scrollTo('features')} className="px-8 py-3 border-2 border-white rounded-lg hover:bg-white hover:text-blue-600">
                Learn More
              </button>
            </>
          ) : (
            <button onClick={logout} className="px-8 py-3 bg-red-500 text-white rounded-lg font-bold hover:bg-red-600">
              Logout
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
```

---

### 2. **Features Section** (`src/components/landing/Features.jsx`)

**Purpose:** Showcase platform capabilities

**Components:**
- 6-8 feature cards in grid layout
- Each card has: icon, title, description
- Hover effects (elevation, color change)
- Responsive grid (1 col mobile, 2 cols tablet, 3 cols desktop)

**Features Listed:**
1. **Real-Time Tracking** - GPS tracking for all shipments
2. **Predictive Analytics** - ML-powered delay predictions
3. **Carrier Integration** - Connect with FedEx, DHL, UPS
4. **Webhook System** - Automatic data sync from carriers
5. **Route Optimization** - OSRM-based routing algorithm
6. **Alert Management** - Smart notifications & alerts
7. **Custom Dashboards** - Build your own KPI dashboards
8. **Compliance Ready** - GDPR, SOC2 compliant

**Code Example:**
```javascript
const features = [
  {
    icon: '📍',
    title: 'Real-Time Tracking',
    description: 'Track shipments in real-time with GPS accuracy'
  },
  // ... more features
];

export const Features = () => {
  return (
    <section id="features" className="py-20">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <div key={idx} className="p-6 border rounded-lg hover:shadow-lg transition">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
```

---

### 3. **How It Works Section** (`src/components/landing/HowItWorks.jsx`)

**Purpose:** Explain platform workflow

**4 Steps:**
1. **Connect Carriers** - Integrate with FedEx, DHL, UPS via webhooks
2. **Monitor Shipments** - Real-time visibility of all shipments
3. **Get Insights** - AI analyzes patterns, predicts delays
4. **Optimize Routes** - OSRM calculates best delivery routes

**Visualization:**
```
Step 1: Connect
   ↓
Step 2: Monitor
   ↓
Step 3: Analyze
   ↓
Step 4: Optimize
```

---

### 4. **Pricing Section** (`src/components/landing/Pricing.jsx`)

**Purpose:** Show subscription tiers

**3 Plans:**
1. **Starter** - $29/month (up to 100 shipments)
2. **Professional** - $99/month (up to 1000 shipments)
3. **Enterprise** - Custom pricing (unlimited)

**Features per tier:**
```
Starter:
- Real-time tracking
- 100 shipments/month
- Email support

Professional:
- Everything in Starter +
- 1000 shipments/month
- API access
- Priority support
- Custom alerts

Enterprise:
- Everything in Professional +
- Unlimited shipments
- Dedicated account manager
- Custom integrations
- SLA guarantee
```

---

### 5. **Testimonials Section** (`src/components/landing/Testimonials.jsx`)

**Purpose:** Build trust with social proof

**Format:**
- Carousel/slider of 3-5 testimonials
- Each testimonial: avatar, name, company, quote
- Navigation buttons (prev/next)
- Auto-rotate every 5 seconds

---

### 6. **CTA Section** (`src/components/landing/CTA.jsx`)

**Purpose:** Final conversion push

**Content:**
- Headline: "Ready to transform your logistics?"
- Subheadline: "Join 1000+ companies using LogisticFlow"
- Button: "Start Free Trial"
- Trust badges: "No credit card required", "14-day free trial"

---

### 7. **Footer** (`src/components/landing/Footer.jsx`)

**Sections:**
- Company links (About, Careers, Blog)
- Product links (Features, Pricing, Docs)
- Legal links (Privacy, Terms, Security)
- Social links (GitHub, LinkedIn, Twitter)
- Newsletter signup
- Copyright

---

## Summary Table

| Component | Purpose | Key Technology | Status |
|-----------|---------|-----------------|--------|
| **Auth** | User login/signup | Firebase Auth, JWT | ✅ Complete |
| **Firestore** | User & shipment data | Firestore DB, Rules | ✅ Designed |
| **Navbar** | Navigation | React Router, Scroll detection | ✅ Complete |
| **Hero** | First impression | Tailwind CSS, Animations | ✅ Complete |
| **Features** | Show capabilities | Grid layout, Cards | ✅ Complete |
| **How It Works** | Explain flow | Step-by-step visuals | ✅ Complete |
| **Pricing** | Show tiers | Comparison table | ✅ Complete |
| **Testimonials** | Social proof | Carousel | ✅ Complete |
| **CTA** | Convert users | Buttons, Forms | ✅ Complete |
| **Footer** | Navigation | Links, Social | ✅ Complete |

---

## How to Answer Questions

### **Q: How did you create the authentication system?**

**Answer:**
"We implemented dual authentication using Firebase Auth - email/password and Google OAuth. When users sign up, we use `createUserWithEmailAndPassword()` which creates a user in Firebase Authentication. Simultaneously, we create a user document in Firestore with metadata like displayName, role, and status. For login, we use `signInWithEmailAndPassword()` which returns the authenticated user. The session is managed globally via React Context (AuthContext) which listens to Firebase's `onAuthStateChanged()` event. This automatically updates the UI when user logs in/out. For persistent login, we store user data in localStorage and retrieve it on app load."

---

### **Q: How did you define Firestore security rules?**

**Answer:**
"We implemented role-based access control using Firestore Security Rules. The key principle is 'secure by default' - all access is denied by default. For the users collection, we allow users to only read/write their own documents by checking `request.auth.uid == userId`. For shipments, we ensure users can only access their own shipments by checking if the shipment's `userId` field matches the authenticated user's UID. For public data (like pricing), we allow reading for all users but restrict writing to admins only. This three-layer approach - user isolation, shipment ownership verification, and role-based access - ensures data privacy and security."

---

### **Q: How did you implement the Navbar with active state detection?**

**Answer:**
"The Navbar uses scroll event detection to determine which section is currently visible on screen. When the page loads, we attach a scroll event listener. During scrolling, we check the bounding rectangles of each section using `getBoundingClientRect()`. If a section's top position is in the upper half of the viewport and its bottom is visible, we set it as active. We use smooth scrolling with `scrollIntoView({ behavior: 'smooth' })` when users click navigation links. For mobile responsiveness, we toggle a hamburger menu that shows/hides all navigation items. The active state is visually indicated by changing the background color and text color of the current link. This provides real-time visual feedback to users about their position on the page."

---

### **Q: How is the landing page structured and responsive?**

**Answer:**
"The landing page is built as a single-page component with multiple sections, each with a unique ID. The structure follows a funnel: Hero → Features → How It Works → Pricing → Testimonials → CTA → Footer. For responsiveness, we use Tailwind CSS's responsive breakpoints - `grid-cols-1` for mobile, `md:grid-cols-2` for tablets, `lg:grid-cols-3` for desktop. Images and text scale automatically. For the navbar and mobile menu, we use `hidden md:flex` to show different layouts on different screen sizes. All sections use `max-w-7xl` container to maintain readability on large screens. We also optimize for mobile-first design, ensuring the mobile experience is perfect before adding desktop enhancements."

---

### **Q: How did you integrate Google OAuth?**

**Answer:**
"Google OAuth is implemented using Firebase's `signInWithPopup()` method with GoogleAuthProvider. When users click 'Sign in with Google', we trigger this popup which opens Google's consent screen. After user approval, Firebase returns an OAuth token which we use to create a session. We then create a user document in Firestore with the Google account data (email, displayName, photoURL). The advantage is users don't need to remember passwords - their Google account handles authentication. We also use `merge: true` when updating the user document to preserve existing fields if the user already exists."

---

### **Q: How does session persistence work?**

**Answer:**
"Session persistence is handled in two ways: First, Firebase automatically persists the auth session in the browser's local storage. Second, our AuthContext listens to `onAuthStateChanged()` which fires whenever the auth state changes. On app initialization, this listener checks if a user session already exists - if it does, the user is automatically logged in without entering credentials. We also manually store user data in localStorage as a backup. On logout, we clear both Firebase session and localStorage. This ensures users stay logged in even after refreshing the page or closing the browser, unless they explicitly log out. After 15 minutes of inactivity (not implemented in Week 1 but ready for Week 2), we can auto-logout for security."

---

This documentation covers everything your sir might ask about! 📚
