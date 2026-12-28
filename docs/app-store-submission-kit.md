# App Store and Google Play submission kit

Ready-to-paste listing copy and owner checklist for the native Uber Tradies apps.

**Legal entity for every store field:** UBERTRADIES PTY LTD  
**ABN:** 72 702 459 256  
**ACN:** 702 459 256  
**Website:** https://ubertradies.site  
**Support URL:** https://ubertradies.site/faq  
**Marketing URL:** https://ubertradies.site  
**Privacy Policy URL:** https://ubertradies.site/privacy  
**Official support email:** support@ubertradies.org  
**Administration phone:** +61 420 112 731  
**Copyright:** © 2026 UBERTRADIES PTY LTD  

Use only UBERTRADIES PTY LTD and `@ubertradies.org` addresses in App Store Connect, Google Play Console, D-U-N-S lookup, and banking or tax forms.

Approved contact emails:

- support@ubertradies.org
- help@ubertradies.org
- enquiries@ubertradies.org
- admin@ubertradies.org
- operations@ubertradies.org
- andybibby@ubertradies.org

---

## 1. Owner enrolment checklist

### A. D-U-N-S Number for UBERTRADIES PTY LTD

Apple organisation enrolment and Google Play organisation accounts both use a D-U-N-S Number.

1. Open Apple’s D-U-N-S lookup: https://developer.apple.com/enroll/duns-lookup/
2. Search legal entity **UBERTRADIES PTY LTD**, country **Australia**.
3. Confirm the matched record is UBERTRADIES PTY LTD, ABN 72 702 459 256, ACN 702 459 256.
4. If no record exists, request a free D-U-N-S Number from Dun & Bradstreet and wait for the number before starting Apple enrolment.
5. Keep the D-U-N-S Number with the company records. Do not use a personal or sole-trader D-U-N-S.

### B. Apple Developer Program (organisation, US$99/year)

1. Sign in at https://developer.apple.com/programs/enroll/ with an Apple ID controlled by UBERTRADIES PTY LTD.
2. Choose **Organisation**.
3. Enter legal name **UBERTRADIES PTY LTD**, ABN 72 702 459 256, and the D-U-N-S Number.
4. Use administration phone **+61 420 112 731** and an `@ubertradies.org` email.
5. Pay the annual US$99 membership.
6. After approval, create the App Store Connect app with bundle ID `site.ubertradies.app`.
7. Record the Apple Team ID and App Store Connect app ID, then paste them into `mobile/eas.json`.

### C. Google Play Console (organisation, US$25 one-time)

1. Open https://play.google.com/console/signup
2. Choose an **organisation** account for **UBERTRADIES PTY LTD**.
3. Pay the one-time US$25 registration fee.
4. Complete organisation identity checks with ABN 72 702 459 256 and ACN 702 459 256.
5. Create the app with package name `site.ubertradies.app`.
6. Upload the production `.aab` from `eas build --platform android --profile production`.

### D. Build and submit from this repository

```bash
cd mobile
npm install
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform all --profile production
npx eas-cli@latest submit --platform all --profile production
```

---

## 2. Apple App Store Connect metadata

### App name (30 characters max)

```
Uber Tradies
```

### Subtitle (30 characters max)

```
Trades marketplace AU & global
```

### Promotional text (170 characters max)

```
Post lawful work, find listed providers, and use the native Readiness Checklist. Operated by UBERTRADIES PTY LTD. Job payments stay between you and the provider.
```

### Keywords (100 characters max, comma-separated, no spaces after commas)

```
tradie,plumber,electrician,builder,jobs,quotes,marketplace,australia,handyman,labour
```

### Primary category

Business

### Secondary category

Lifestyle

### Full description

```
Uber Tradies is the native iOS app for the local and international marketplace for trades, labour, training and professional services, operated by UBERTRADIES PTY LTD (ABN 72 702 459 256, ACN 702 459 256).

Post a lawful job, find listed providers, complete a private Readiness Checklist, and manage a customer or tradie account from native tabs. The app uses device features that a website alone cannot provide: push-notification permission, camera and photo-library capture for job and profile photos, the system share sheet, offline handling, and deep links back into ubertradies.site.

What you can do
• Post a job or service request for lawful work
• Find listed tradies, labour, trainers, and professionals
• Keep an 8-step Readiness Checklist on this device
• Sign in to the customer dashboard or tradie portal
• Capture or pick job and profile photos
• Share jobs, provider profiles, and referral links
• Contact official support

How payments work
Job and service payments are agreed and settled directly between the customer and the provider. UBERTRADIES PTY LTD does not collect or hold job payments and is not a party to the work contract. Platform fees and credit packs are paid to UBERTRADIES PTY LTD through Stripe Checkout. Checkout opens in a secure browser, not as an Apple In-App Purchase, because the marketplace connects people for real-world services.

Important
Providers self-declare credentials. Customers and government buyers must independently verify licences, registrations, insurance, and local rules. Uber Tradies is a marketplace. It does not perform the work, employ providers, or issue licences.

Support: https://ubertradies.site/faq
Email: support@ubertradies.org
Administration: +61 420 112 731
Privacy: https://ubertradies.site/privacy
© 2026 UBERTRADIES PTY LTD
```

### URLs and copyright

| Field | Value |
| --- | --- |
| Support URL | https://ubertradies.site/faq |
| Marketing URL | https://ubertradies.site |
| Privacy Policy URL | https://ubertradies.site/privacy |
| Copyright | © 2026 UBERTRADIES PTY LTD |
| Support email | support@ubertradies.org |
| Phone | +61 420 112 731 |

### Age rating questionnaire (Apple)

Answer for a marketplace with user-generated jobs, quotes, messages, and provider listings.

| Question | Answer |
| --- | --- |
| Cartoon or fantasy violence | None |
| Realistic violence | None |
| Sexual content or nudity | None |
| Profanity or crude humour | Infrequent / mild (user-generated listings may contain ordinary trade language) |
| Horror or fear themes | None |
| Medical or treatment information | Infrequent (directory may list lawful health or care providers; the app is not a medical service) |
| Alcohol, tobacco, or drug use | None |
| Simulated gambling | None |
| Unrestricted web access | Yes — the app opens ubertradies.site pages and official support pages |
| User-generated content | Yes — jobs, quotes, profiles, photos, messages, recommendations |
| Messaging or chat | Yes — job messages between signed-in users |
| Age assurance / parental controls | No dedicated kids mode |

Recommended rating outcome: **17+** because of unrestricted web access and user-generated marketplace content. The app is intended for adults arranging real-world work.

### App Review notes (paste into App Store Connect)

```
Uber Tradies is the native iOS client for https://ubertradies.site, operated by UBERTRADIES PTY LTD (ABN 72 702 459 256, ACN 702 459 256).

This is a real-world services marketplace for trades, labour, training, and professional services. It is not a digital-content store, game, or streaming app.

Guideline 4.2 — native functionality
The app is not a bare web wrapper. It includes:
• Native bottom tabs: Home / Post Job, Find Services, Readiness Checklist, Account / Tradie Portal, More / Support
• Native push-notification permission and Expo / APNs token registration
• Native camera and photo-library pickers for job and profile photos
• Native share sheet for jobs, provider profiles, and referral links
• Native deep links: ubertradies:// and https://ubertradies.site
• Offline handling for marketplace pages
• A device-only Readiness Checklist that is not uploaded to our servers

Payments and In-App Purchase
• Job and service payments stay off-platform between the customer and the provider. UBERTRADIES PTY LTD does not collect those payments.
• Platform fees and credit packs are paid to UBERTRADIES PTY LTD through Stripe Checkout.
• Stripe Checkout opens in SFSafariViewController / the system browser. It is never loaded inside the embedded marketplace WebView.
• Posting live jobs is free. Credits are used to unlock marketplace leads, or buy directory / advertising services that connect people for real-world work performed outside the app.
• The app does not sell digital magazines, music, video, game currency, or other digital content consumed only inside the app. In-App Purchase is therefore not used.

Demo account (no password)
1. Open the Account tab.
2. Tap Demo customer or Demo tradie.
3. If the native demo buttons cannot restore the session cookie, tap Sign in, then tap Demo Customer or Demo Tradie on https://ubertradies.site/login.
Demo accounts are never charged. Sample / demo records are labelled and are not live marketplace activity.

Support
Email: support@ubertradies.org
Phone: +61 420 112 731
FAQ: https://ubertradies.site/faq
Privacy: https://ubertradies.site/privacy
```

### Demo account instructions (short field)

```
Open Account → Demo customer or Demo tradie. If needed, open Sign in and tap Demo Customer or Demo Tradie. No password. Demo accounts are never charged.
```

---

## 3. Apple App Privacy (“nutrition label”)

These answers match https://ubertradies.site/privacy and the native app behaviour.

**Tracking:** No. The app does not track users across other companies’ apps or websites for advertising.

**Data used to track you:** None.

### Data linked to the user

| Apple data type | Collected | Purpose | Notes |
| --- | --- | --- | --- |
| Contact Info — Name | Yes | App Functionality | Account registration |
| Contact Info — Email Address | Yes | App Functionality | Sign-in, job updates, support |
| Contact Info — Phone Number | Yes | App Functionality | Registration; optional SMS job updates |
| Contact Info — Physical Address | Yes | App Functionality | Suburb, region, country entered by the user |
| User Content — Photos or Videos | Yes | App Functionality | Job photos and provider profile photos the user chooses to upload |
| User Content — Other User Content | Yes | App Functionality | Jobs, quotes, messages, bios, recommendations, compliance details the user enters |
| Identifiers — User ID | Yes | App Functionality | Marketplace account ID and session |
| Identifiers — Device ID | Yes | App Functionality | Push token (Expo / APNs) when the user grants notification permission |
| Purchases — Purchase History | Yes | App Functionality | Platform credit-pack status and credit ledger. Card numbers are processed by Stripe, not stored by Uber Tradies |
| Location — Coarse Location | Yes | App Functionality | User-entered suburb, region, and country. The website Permissions-Policy disables browser geolocation |
| Usage Data — Product Interaction | Yes | Analytics | Vercel analytics and Google Tag Manager on marketplace pages |
| Diagnostics — Other Diagnostic Data | Yes | App Functionality / Analytics | Hosting and performance diagnostics from Vercel |
| Contacts | No | — | The app does not read the address book |
| Health | No | — | No HealthKit data |
| Financial Info — Payment Info | No | — | Card entry happens on Stripe Checkout. Uber Tradies stores credit purchase status, not card numbers |
| Sensitive Info | Yes, if the user uploads it | App Functionality | Providers may upload licence, insurance, or identity documents for operator review. Users are told not to send those documents by ordinary email |
| Browsing History | No | — | — |
| Search History | Yes | App Functionality | In-app provider search terms used to open marketplace results |
| Audio Data | No stored audio | — | The website Voice Guide uses the browser microphone only while listening. UBERTRADIES PTY LTD does not record or store voice audio |

### Data not linked to the user

None declared beyond the linked items above.

### Data used for tracking

None.

---

## 4. Google Play Console metadata

### App name (30 characters max)

```
Uber Tradies
```

### Short description (80 characters max)

```
Post jobs, find tradies, and hire for real-world work. UBERTRADIES PTY LTD.
```

### Full description

Use the same full description as the Apple listing in section 2.

### Category

Business

### Tags (optional)

Marketplace, Local services, Business

### Contact details

| Field | Value |
| --- | --- |
| Email | support@ubertradies.org |
| Phone | +61 420 112 731 |
| Website | https://ubertradies.site |
| Privacy Policy | https://ubertradies.site/privacy |

### Store listing graphics

Use files from `mobile/assets/`:

- App icon: `mobile/assets/icon.png` (1024×1024, no alpha)
- Adaptive icon foreground: `mobile/assets/adaptive-icon.png`
- Feature graphic: create a 1024×500 Play feature graphic from the same UT mark before production upload
- Phone screenshots: capture the five native tabs on a device or emulator after the first preview build

---

## 5. Google Play Data safety

**Does the app collect or share user data?** Yes, collect. No sale of personal information.

**Is all user data encrypted in transit?** Yes (HTTPS to ubertradies.site, Stripe, and Expo push services).

**Do you provide a way for users to request deletion?** Yes. Users can email admin@ubertradies.org or support@ubertradies.org, or call +61 420 112 731.

**Committed to Play Families policy?** No. The app is not directed at children.

### Data collected

| Play category | Collected | Shared | Required / optional | Purpose |
| --- | --- | --- | --- | --- |
| Personal info — Name | Yes | No | Required for an account | Account management, marketplace matching |
| Personal info — Email | Yes | No | Required for an account | Account management, job updates |
| Personal info — Phone | Yes | No | Required for an account | Account management, optional SMS updates |
| Personal info — Address | Yes | No | Optional / as entered | Suburb, region, country for job matching |
| Personal info — User IDs | Yes | No | Required for signed-in use | Account management |
| Financial info — Purchase history | Yes | Shared with Stripe as processor | Optional | Platform credit packs |
| Financial info — User payment info | Processed by Stripe | Shared with Stripe | Optional | Stripe Checkout; card numbers are not stored by Uber Tradies |
| Photos and videos | Yes | No | Optional | Job and profile photos |
| Messages — Other in-app messages | Yes | No | Optional | Job messages and quotes |
| App activity — App interactions | Yes | Shared with analytics processors | Optional | Marketplace analytics (Vercel, Google Tag Manager) |
| App activity — In-app search history | Yes | No | Optional | Provider search |
| App info and performance — Diagnostics | Yes | Shared with Vercel | Optional | Hosting and crash / performance diagnostics |
| Device or other IDs | Yes | Shared with Expo / FCM / APNs when push is enabled | Optional | Push notifications |
| Location — Approximate location | Yes, user-entered | No | Optional | Suburb / region / country. The app does not request GPS |
| Audio — Voice or sound recordings | No | — | — | Voice audio is not stored |
| Contacts | No | — | — | — |
| Calendar | No | — | — | — |
| Files and docs | Yes, if uploaded | No | Optional | Provider compliance documents for operator review |

**Data sharing notes:** Stripe processes platform fee and credit payments. Vercel hosts the marketplace. Google Tag Manager and Google Workspace may process usage or email data. Expo, APNs, and FCM deliver push notifications after the user grants permission. Personal information is not sold.

---

## 6. Google Play content rating (IARC)

| Topic | Answer |
| --- | --- |
| Violence | No |
| Fear | No |
| Sexual content | No |
| Language | Users may post ordinary marketplace text |
| Controlled substances | No |
| Miscellaneous — user interaction / shares info | Yes |
| Digital purchases | Yes — platform credit packs via Stripe for marketplace services |
| Shares user location | User-entered suburb / region / country only |

Target audience: **18 and over**. The marketplace is for adults posting or accepting real-world work.

---

## 7. Universal Links and App Links files

Publish these only after the Apple Team ID and Play app-signing SHA-256 fingerprints exist. Replace the placeholders. Do not invent a Team ID.

### `https://ubertradies.site/.well-known/apple-app-site-association`

Serve as `application/json` with no file extension.

```json
{
  "applinks": {
    "apps": [],
    "details": [
      {
        "appID": "TEAMID.site.ubertradies.app",
        "paths": ["*"]
      }
    ]
  }
}
```

Replace `TEAMID` with the Apple Developer Team ID for UBERTRADIES PTY LTD.

### `https://ubertradies.site/.well-known/assetlinks.json`

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "site.ubertradies.app",
      "sha256_cert_fingerprints": [
        "REPLACE_WITH_PLAY_APP_SIGNING_SHA256"
      ]
    }
  }
]
```

Until those files are live, `ubertradies://` custom-scheme links still open the installed app.

---

## 8. Store review checklist

- [ ] D-U-N-S Number confirmed for UBERTRADIES PTY LTD
- [ ] Apple Developer organisation membership active
- [ ] Google Play organisation account active
- [ ] Bundle ID / package `site.ubertradies.app` created
- [ ] `eas init` completed and push project ID present
- [ ] Production iOS build uploaded to TestFlight
- [ ] Production Android `.aab` uploaded to Play internal testing
- [ ] Privacy Policy URL loads: https://ubertradies.site/privacy
- [ ] Support URL loads: https://ubertradies.site/faq
- [ ] App Review notes pasted, including demo buttons and Stripe browser Checkout
- [ ] Screenshots show native tabs, Readiness Checklist, camera/share, and Account
- [ ] AASA and assetlinks published after Team ID and SHA-256 are known
- [ ] Listing uses only UBERTRADIES PTY LTD, ABN 72 702 459 256, ACN 702 459 256, and `@ubertradies.org` emails
