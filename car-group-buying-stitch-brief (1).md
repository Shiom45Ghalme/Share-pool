# Product Requirements \& Design Brief: Geo-Located Car Group-Buying Platform

## 1\. Project Overview

* **Concept:** A hyper-local B2C2B automotive marketplace where individual car buyers are automatically grouped by their geographic location and car preference to unlock fleet-level, wholesale discounts from local car dealerships.
* **Core Value Proposition:** Eliminates individual dealership haggling by pooling local demand into guaranteed bulk orders that dealerships bid to win.

\---

## 2\. Core User Flow \& Screen Breakdown (For Stitch UI Design)

### Screen 1: Onboarding \& Location Input

* **Purpose:** Locks the user into a regional RTO and dealership zone immediately.
* **Key UI Elements:**

  * Clean search bar or GPS auto-detect input asking for **City and Pincode** (e.g., *Pune - 411036*).
  * Regional zone indicator badge confirming local dealership coverage.

### Screen 2: Car Selection \& Discovery

* **Purpose:** Allows users to join an existing local buyer pool or initiate a new one.
* **Key UI Elements:**

  * Car brand and model cards (e.g., *Tata Nexon, Hyundai Creta*).
  * Live status badges showing **"Active Pools Near You"** (e.g., *"6 Buyers in Pune - Save up to ₹45,000"*).
  * Filter options by segment, fuel type, or budget bracket.

### Screen 3: The Live Group Pool Dashboard (Core Screen)

* **Purpose:** Creates urgency, tracks group progress, and encourages social sharing to unlock higher discount tiers.
* **Key UI Elements:**

  * **Pool Capacity Progress Bar:** Visual tracker showing current vs. target buyers (e.g., **7/10 Buyers Joined**).
  * **Dynamic Discount Tiers (Milestone Stepper):** Shows how discounts scale as more buyers join (e.g., *5 buyers = ₹25k off | 10 buyers = ₹60k off*).
  * **Countdown Timer:** Live timer showing when the pool closes (e.g., *Pool closes in 4 days 12 hrs*).
  * **Primary CTA:** **"Invite Friends / Share Pool"** button (WhatsApp integration) to fill the group faster.

### Screen 4: Commitment \& Token Lock (Checkout)

* **Purpose:** Secures serious buyer intent to prevent last-minute drop-outs during dealer negotiations.
* **Key UI Elements:**

  * Order summary displaying selected car model/variant and estimated group discount.
  * **Refundable Token Deposit CTA:** Button to lock the spot (e.g., *Pay ₹5,000 Refundable Token*).
  * **Finance Toggle:** Optional **Instant Loan Pre-Approval** check to verify buyer eligibility before dealer bidding begins.

### Screen 5: Dealer Bid \& Deal Unlock

* **Purpose:** Reveals the winning dealership offer and transitions the buyer to delivery.
* **Key UI Elements:**

  * Notification/reveal card highlighting the winning local dealership's final bulk offer.
  * Transparent price comparison card (**Showroom On-Road Price vs. Unlocked Group Price**).
  * Action buttons to schedule a showroom visit or doorstep delivery.

\---

## 3\. UI/UX Aesthetic \& Component Guidelines

* **Visual Vibe:** Trustworthy, modern, fintech-meets-automotive.
* **Color Palette:**

  * **Primary Background:** Clean White (`#FFFFFF`) \& Light Slate (`#F8FAFC`)
  * **Primary Brand / Trust:** Deep Navy / Slate Blue (`#0F172A` / `#1E3A8A`)
  * **Savings / Discount Accents:** Vibrant Emerald Green (`#10B981`)
* **Core UI Components:** Progress bars, countdown timers, milestone steppers, price-comparison cards, and location pills.

\---

## 4\. Operational Rules \& Edge-Case Handling

* **Low-Density Fallback (Segment Pooling):** In smaller cities with fewer buyers for a single exact model, group buyers by **Segment \& Price Bracket** (e.g., *Mid-Size SUVs ₹12L–₹18L*) to negotiate blanket discounts with multi-brand dealer groups.
* **Zone Aggregation:** Group nearby pincodes into municipal zones (e.g., *Western Suburbs*, *Central Zone*) so RTO registration and delivery logistics stay uniform for bidding dealers.

\---

## 5\. Ready-to-Use AI Prompt for Stitch

> "Design a modern mobile app UI for a location-based car group-buying platform. Create 4 screens: 1) Location input screen with city/pincode selector, 2) Car catalog showing active local buyer pools and potential savings badges, 3) A live Group Pool screen featuring a 7/10 buyer progress bar, tiered discount milestones, a countdown timer, and a 'Share to Unlock' button, and 4) A token deposit checkout screen to lock the group deal. Use a clean, trustworthy fintech aesthetic with deep blue, white, and emerald green accents."

