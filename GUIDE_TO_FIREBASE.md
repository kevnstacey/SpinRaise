# 🚀 Going Live: Connecting SpinRaise to Firebase

This guide will walk you through migrating this app from the `mockDatabase` (localStorage) to a production-ready **Firebase** backend.

---

## Phase 1: Create the Firebase Project

1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Click **"Add project"**.
3.  Name it `spinraise-app` (or similar).
4.  Toggle "Enable Google Analytics" off (optional, keeps setup simpler).
5.  Click **"Create project"**.

---

## Phase 2: Set up Services

### 1. Authentication
1.  In the left sidebar, click **Build > Authentication**.
2.  Click **Get Started**.
3.  Select **Email/Password** from the Sign-in method list.
4.  Toggle **Enable** and click **Save**.
5.  (Optional) Click **Add new provider** -> **Google** if you want social login.

### 2. Firestore Database
1.  In the left sidebar, click **Build > Firestore Database**.
2.  Click **Create database**.
3.  **Location:** Choose a region close to you (e.g., `nam5 (us-central)`).
4.  **Security Rules:** Select **Start in test mode** (We will secure this later).
5.  Click **Create**.

### 3. Storage (For Images)
1.  In the left sidebar, click **Build > Storage**.
2.  Click **Get Started** -> **Start in test mode** -> **Done**.
3.  This is where you will upload Campaign Logos and Prize Images.

---

## Phase 3: Connect the Code

### 1. Register the Web App
1.  In the Project Overview (Home), click the **Web icon (</>)**.
2.  App Nickname: `SpinRaise Web`.
3.  Check the box **"Also set up Firebase Hosting"**.
4.  Click **Register app**.

### 2. Copy Configuration
You will see a code block with `const firebaseConfig = { ... }`.
**Copy only the object inside the braces.**

### 3. Update `services/firebase.ts`
1.  Open `services/firebase.ts` in your code editor.
2.  Paste your specific config values into the `firebaseConfig` object.

```typescript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "spinraise-app.firebaseapp.com",
  projectId: "spinraise-app",
  storageBucket: "spinraise-app.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};
```

---

## Phase 4: Data Migration (The Code Switch)

Right now, the app imports everything from `services/mockDatabase.ts`. To go live, you must create a new file `services/firestoreDatabase.ts` that implements the same functions but calls Firebase.

### Example: Migrating `getCampaignPrizes`

**Old (`mockDatabase.ts`):**
```typescript
export const getCampaignPrizes = (campaignId) => {
  return mockPrizes.filter(p => p.campaignId === campaignId);
}
```

**New (`firestoreDatabase.ts`):**
```typescript
import { db } from './firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export const getCampaignPrizes = async (campaignId) => {
  const q = query(collection(db, "prizes"), where("campaignId", "==", campaignId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
```

**Final Step:** Update your imports in the pages (e.g., `AdminDashboard.tsx`) to import from your new real database file instead of the mock one.

---

## Phase 5: Security Rules (Production)

Before launching, go back to **Firestore > Rules** and paste this to secure your data:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Public Read (Kiosks need to see prizes)
    match /prizes/{prizeId} {
      allow read: if true;
      allow write: if request.auth != null; // Only admins edit prizes
    }
    
    // Secure Wins
    match /wins/{winId} {
      allow read: if true;
      allow create: if false; // BLOCKED: Wins must be created by Cloud Functions (Server Side) to prevent cheating
    }
    
    match /campaigns/{campaignId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Phase 6: Deploy

1.  Install the Firebase CLI: `npm install -g firebase-tools`
2.  Login: `firebase login`
3.  Initialize: `firebase init` (Select Hosting)
4.  Deploy: `npm run build && firebase deploy`

Your app is now live! 🚀
