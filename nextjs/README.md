# RMBG.PRO API Example (Next.js)

Minimal Next.js (TypeScript) example to remove image backgrounds using the RMBG.PRO API.

## RMBG.PRO Links

- Home: https://rmbg.pro
- Pricing (Plans): https://rmbg.pro/pricing#plans
- Payment Methods: https://rmbg.pro/payment-methods
- Profile (Get API Key): https://rmbg.pro/profile
- Remove Background App: https://rmbg.pro/remove-background
- Contact Support: https://rmbg.pro/contact
- FAQ: https://rmbg.pro/faq

## Setup

1. Install dependencies:
   - `npm install`
2. Create `.env.local` from `.env.example` and fill in your API key.
3. Run the app:
   - `npm run dev`

## Notes

- The UI calls `POST /v1.0.1/remove_background` with `return_type=base64`.
- Use the **Get API KEY** button in the app to grab your key from your profile.
