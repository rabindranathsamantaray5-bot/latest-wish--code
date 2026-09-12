# Friendly Greetings - Comprehensive QA & Project Review

Based on a deep scan of the current codebase (Flows, UI, UX, Backend, and APIs), here is the full QA Test Report and feature roadmap.

## 🔴 CRITICAL BUGS & SCENARIOS (Must Fix)

### 1. The "Massive Payload" Crash (Video Upload Bug)
**Scenario:** A user tries to create a wish with a 4MB video and a few photos.
**Issue:** The frontend uses `FileReader` to convert the 4MB video into a Base64 string (which bloats it to ~5.3MB). When it sends this via `createWishFn` to the backend, Vercel/Next.js throws a **413 Payload Too Large** error because serverless functions have a hard 4.5MB request body limit. The user loses all their typed data.
**Fix Needed:** We must implement direct-to-Supabase Storage uploads from the frontend for videos (and ideally photos too). The frontend should get a Signed URL or use the `supabase.storage` public client, upload the file, and only send the returned URL to `createWishFn`.

### 2. Duplicate "Pending Payment" Rows
**Scenario:** A user clicks "Unlock Template", the Razorpay popup opens, but they close it without paying. Later, they click "Unlock Template" again.
**Issue:** `createTemplatePayment` inserts a new row in the `purchases` table with `status: creating_order` every single time the button is clicked. This clutters the database with abandoned pending payments.
**Fix Needed:** Before creating a new Razorpay order, the backend should check if there's already a `pending_payment` row for this user/template. If it exists and the order is still valid, return the same order. Alternatively, delete old abandoned orders.

### 3. Missing `media-library` Bucket Access
**Scenario:** If we ever switch to Supabase storage, the `01_fresh_database.sql` script creates a `media-library` bucket that is `public: false` and only allows Admins to manage it.
**Issue:** Users cannot upload their own wish photos to this bucket.
**Fix Needed:** We need to create a `user-uploads` bucket with `public: true` and Row Level Security (RLS) policies that allow authenticated users to upload their own media.

---

## 🟠 UI / UX IMPROVEMENTS (Flow & Polish)

### 1. WishBuilder Form (Draft Recovery)
**Scenario:** A user spends 15 minutes writing a heartfelt "Secret Story", adding 6 photos and picking music. They accidentally refresh the page or hit the "Back" button.
**UX Issue:** All their data is instantly lost.
**Fix Suggested:** Implement `localStorage` auto-saving in `WishBuilder.jsx`. When the modal opens, check if `draft_wish` exists and ask "Do you want to restore your draft?".

### 2. Audio Autoplay Blocked by Browsers
**Scenario:** A user opens a link to a wish that has background music. 
**UX Issue:** Browsers (Chrome/Safari) block audio autoplay unless the user has interacted with the document. Currently, the music might just fail to start silently.
**Fix Suggested:** Add an "Envelope" or "Tap to Open" landing screen on the `wish.$id.jsx` route. When the user taps the envelope, it counts as an interaction, and the music can start playing flawlessly as the envelope opens.

### 3. Coupon Code Error Handling
**Scenario:** A user applies a coupon code that is expired or invalid.
**UX Issue:** The error message is generic.
**Fix Suggested:** Add specific UI feedback (e.g., "Coupon Expired", "Coupon Exhausted", or "Invalid Code") directly inside the Razorpay trigger modal so the user knows exactly why the code didn't work.

---

## 🟢 SUGGESTED NEW FEATURES (To Increase Sales & Engagement)

1. **"Share to WhatsApp" with Image Preview:**
   Add a direct WhatsApp share button at the end of the wish creation. We can use the Edge function `/api/wishes/cover` to generate a beautiful summary image, so when they share it on WhatsApp, the thumbnail looks premium.

2. **Gift Registry / UPI Integration:**
   Allow the creator to add a "UPI ID" or "Gift Link" in the `WishBuilder`. When the recipient views the wish, they see a beautiful "Send a Return Gift" or "Blessing" button at the bottom.

3. **Scheduled Delivery:**
   Allow users to set a delivery date/time. The wish remains "locked" until that exact time. If the recipient opens it early, they see a countdown timer: *"Your surprise unlocks in 3 hours..."*

4. **Analytics Dashboard for Users:**
   In the user's "My Wishes" section, show them exactly how many times their wish was opened, and if the recipient clicked the "Love" reaction.

---

**Next Steps:**
Please read through the above report. If you want, I can immediately start fixing the **Massive Payload Video Bug** and the **Duplicate Pending Payments**, or I can build the **Tap to Open (Envelope)** feature for better music playback! 

What should we tackle first?
