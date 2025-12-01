
# SpinRaise MVP - Deployment & Setup Guide

SpinRaise is a vertical "Price-is-Right" style fundraising application designed for nonprofit events.

## 🚀 Status: High-Fidelity Prototype

This version is a **local-only prototype**. It uses `localStorage` to simulate a database.
- **Great for:** Demos, sales pitches, UI testing, single-device testing.
- **Not for:** Live events requiring multiple devices (unless you migrate the backend).

## 🌍 Go-Live Strategy (Migration to Production)

To use this at a real event, you must connect it to a backend. **Firebase** is recommended.

### 1. Database Schema (Firestore)
Create these collections in your Firebase Console:

**Collection: `campaigns`**
- `name` (string)
- `primaryColor` (string)
- `logoUrl` (string)
- `isActive` (boolean)
- `soundTheme` (string)
- `spinDuration` (number)

**Sub-collection: `campaigns/{id}/prizes`**
- `name` (string)
- `weight` (number)
- `inventory` (number)
- `awarded` (number)
- `type` (string: 'kevin' | 'nonprofit')

**Sub-collection: `campaigns/{id}/wins`**
- `email` (string)
- `prizeName` (string)
- `redeemed` (boolean)
- `timestamp` (timestamp)

### 2. Critical Security: The "Secure Spin"
Do not calculate the winner on the client-side `KioskPage.tsx`.
Instead, use a **Firebase Cloud Function**:

```typescript
exports.spinWheel = functions.https.onCall(async (data, context) => {
    // 1. Verify user payment token
    // 2. Load prizes from Firestore
    // 3. Run weighted random logic (Server-side)
    // 4. Atomically decrement stock (Transaction)
    // 5. Return prize ID to client
});
```

## 🔐 Authentication Credentials (Demo Mode)

**Nonprofit Admin:**
- Password: `admin`
- Access: Manage campaign prizes, view winners, configure branding.

**Platform Owner (Super Admin):**
- Password: `super`
- Access: Manage global "Kevin" prizes, switch between nonprofit contexts.

## 🛠️ Configuration

### Branding
Go to the **Settings** tab in the Admin Dashboard to:
- Upload a custom logo URL.
- Set the primary brand color (affects wheel, buttons, confetti).
- Customize the Spin Duration (4s - 15s).
- **New:** Choose a Sound Theme (Classic, Arcade, Soft).
- **New:** Choose a Confetti Shape (Circle, Square, Star).

### Gemini AI Integration
To enable the AI prize description generator and email drafter:
1.  Get a Gemini API Key from [Google AI Studio](https://aistudiocdn.com/apikey).
2.  In a local development environment, create a `.env` file:
    ```
    API_KEY=your_gemini_api_key
    ```
3.  In this web demo, the key is pre-configured via the environment.

## 📱 Kiosk Mode
Open the `/kiosk` route on a tablet.
- **Fullscreen**: Tap the maximize icon in the top right.
- **Volume**: Toggle mute using the speaker icon.
- **Cash Entry**: If a donor pays cash, generate a 6-digit code in the Admin "Cash Desk" and enter it on the Kiosk to bypass payment.

## 📺 Projector Mode
Open the `/projector` route on a large screen or projector.
- Displays a live "Recent Winners" feed.
- Shows a "Scan to Win" QR code for the audience.
- Reacts to "Director Mode" triggers (Confetti, Applause, Announcements) sent from the Admin Dashboard.
