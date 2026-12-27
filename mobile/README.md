# Uber Tradies native apps

Isolated Expo (React Native + TypeScript) package for the iOS and Android apps operated by **UBERTRADIES PTY LTD** (ABN 72 702 459 256, ACN 702 459 256).

This folder has its own `package.json`. It does **not** participate in the root Next.js `npm test`, `npm run typecheck`, `npm run lint`, or `npm run build` used by Vercel.

| Store | Identifier |
| --- | --- |
| Apple bundle ID | `site.ubertradies.app` |
| Android package | `site.ubertradies.app` |
| Custom scheme | `ubertradies://` |
| Universal / App Links | `https://ubertradies.site` |
| Production site | `https://ubertradies.site` |

## Native features (App Store Guideline 4.2)

The app is a native marketplace client with:

- Bottom tabs: Home / Post Job, Find Services, Readiness Checklist, Account / Tradie Portal, More / Support
- Push-notification permission plus Expo / APNs / FCM token registration
- Camera and photo-library helpers for job and profile photos
- Native share sheet for jobs, provider profiles, and referral links
- Deep links (`ubertradies://` and `https://ubertradies.site`)
- Embedded marketplace pages with offline handling
- Stripe Checkout opened in the system / in-app browser, never inside the embedded WebView

The Readiness Checklist stays on the device and is not sent to UBERTRADIES PTY LTD.

## Local development

```bash
cd mobile
npm install
npx expo start
```

Then open the project in Expo Go, an iOS simulator, or an Android emulator.

Useful checks:

```bash
cd mobile
npx tsc --noEmit
python3 scripts/verify-assets.py
npx expo config --type public
```

Regenerate icons and splash art:

```bash
cd mobile
python3 scripts/generate-assets.py
python3 scripts/verify-assets.py
```

## EAS project setup

Install the EAS CLI if needed, then create or link the Expo project. This writes `extra.eas.projectId`, which push-token registration uses.

```bash
cd mobile
npx eas-cli@latest login
npx eas-cli@latest init
```

After Apple Developer and Google Play organisation enrolment, put the App Store Connect app ID and Apple Team ID into `eas.json` under `submit.production.ios`. Leave those fields empty until the owner has the real values.

## Build

Production iOS IPA (App Store Connect / TestFlight) and Android AAB (Google Play):

```bash
cd mobile
npx eas-cli@latest build --platform all --profile production
```

Internal preview builds:

```bash
cd mobile
npx eas-cli@latest build --platform all --profile preview
```

## Submit

```bash
cd mobile
npx eas-cli@latest submit --platform ios --profile production
npx eas-cli@latest submit --platform android --profile production
```

Or submit both after the production builds finish:

```bash
cd mobile
npx eas-cli@latest submit --platform all --profile production
```

## Universal links and App Links

After the Apple Team ID and Play signing SHA-256 fingerprints exist, publish:

- `https://ubertradies.site/.well-known/apple-app-site-association`
- `https://ubertradies.site/.well-known/assetlinks.json`

Exact file templates and the owner checklist are in `docs/app-store-submission-kit.md`.

## Payments and App Review

Job and service payments stay between the customer and the provider. UBERTRADIES PTY LTD collects only platform fees and credit packs through Stripe Checkout. The native app opens those Checkout URLs with `expo-web-browser` (`SFSafariViewController` / Chrome Custom Tabs). Do not load Stripe Checkout inside the embedded WebView.

Paste the App Review notes from `docs/app-store-submission-kit.md` into App Store Connect. Those notes explain that the marketplace sells real-world trade and professional services, not digital content unlocked by In-App Purchase.

## Support

- Support: `support@ubertradies.org`
- Administration: `+61 420 112 731`
- Privacy: `https://ubertradies.site/privacy`
- FAQ: `https://ubertradies.site/faq`
