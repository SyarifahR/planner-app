# Planner

A personal daily planner for work, appointments, tasks, to-dos, habits and money. Plan your day on one screen, get reminders on your phone, keep a streak going and track what you spend, with receipts read for you from a photo. No account needed: everything is stored on your device and works offline.

Built with React Native and Expo for Android, the web (including iPhone Safari) and iOS from one TypeScript codebase.

**[Try the live demo](https://planner.norsyarifah.my)** · **[Download the Android APK](../../releases/latest)**

Tick **Start in demo mode** on the first screen to see the app filled with example data. Turn it off any time to erase it.

## Screenshots

**Light (Pastel Pink)**

| Today | Calendar | To-do | Money |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/web-light-today.png" width="200" alt="Today dashboard with task, to-do, habit and spending tiles, the next items of the day and today's habits"> | <img src="docs/screenshots/web-light-calendar.png" width="200" alt="Month calendar with dots on busy days and the selected day's agenda below"> | <img src="docs/screenshots/web-light-todo.png" width="200" alt="To-do checklist with a reminder set on one item"> | <img src="docs/screenshots/web-light-money.png" width="200" alt="Money totals for the month with income, expense and spending by category"> |

**Dark (Cranberry)**

| Welcome | Today | Tasks | Calendar | Money |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/web-dark-welcome.png" width="160" alt="Welcome screen asking for your name, with a demo mode option"> | <img src="docs/screenshots/web-dark-today.png" width="160" alt="Today dashboard in the dark palette"> | <img src="docs/screenshots/web-dark-tasks.png" width="160" alt="Tasks grouped into overdue, today and upcoming"> | <img src="docs/screenshots/web-dark-calendar.png" width="160" alt="Month calendar in the dark palette"> | <img src="docs/screenshots/web-dark-money.png" width="160" alt="Money totals in the dark palette"> |

## Features

### Planner
- **Today dashboard.** A greeting, the weather, tiles for tasks, to-dos, habits and money spent, overdue tasks, the day's tasks and appointments in time order, and today's habits to tick off.
- **Tasks.** Title, date, optional time, priority, category (Work, Personal, Other), reminder and notes. Grouped into Overdue, Today and Upcoming.
- **Appointments.** Who it is with, type (Client, Friend, Family, Hospital/Medical, Other), start and end time, location, notes and a reminder.
- **To-do list.** Quick undated items: add, tick, reorder, set a reminder, clear the done ones.
- **Habits.** Daily habits with a 7-day view, streak counts and an optional daily reminder.
- **Calendar.** Week, month and year views with dots on busy days, and the selected day's agenda below.

### Money
- **Records.** Expenses and income in RM with category, date, merchant, payment method, note and an optional receipt photo.
- **Receipt scanner.** Take a photo or upload an image. The app reads the text, suggests the merchant, date and total, and fills in the form for you to check.
- **Calculator.** Built in, with a "use as amount" button that fills in the record.
- **Totals.** Spending per day, month and year, income against expense, and a breakdown by category. A calendar picker jumps to any day.

### Everywhere
- **Reminders.** For tasks, appointments, habits and to-dos: at the time, or 5, 15 or 30 minutes, 1 hour or 1 day before. On Android and iOS they are phone notifications, even when the app is closed. Due reminders also show as a banner in the app.
- **Themes.** Light, Dark or System mode, with two light palettes and four dark palettes. Every text colour pair passes WCAG AA contrast.
- **Weather.** Current temperature and conditions from Open-Meteo, for a location you choose (Kuala Lumpur by default).
- **Demo mode.** Example data for trying the app, removed in one step.
- **Private and offline.** No login or server. Your first name and all your data stay on the device.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React Native 0.88 with Expo SDK 58, TypeScript (strict) |
| Navigation | Expo Router (file-based) |
| State and storage | Zustand, saved with AsyncStorage; receipt photos in the app's files (phone) or IndexedDB (web) |
| Dates | date-fns |
| Animation | React Native Reanimated (collapsing headers, floating add button) |
| Notifications | expo-notifications (local only) |
| Receipt reading | Tesseract.js, run in the browser on the web and in a hidden WebView on phones; expo-image-picker and expo-image-manipulator for photos |
| Weather | Open-Meteo forecast API (free, no key) |
| Design | Own design system: palette tokens, Noto Serif and Noto Serif Display fonts, Material Icons, no UI kit |
| Testing | Jest with jest-expo and React Native Testing Library (229 tests) |
| Quality | ESLint (Expo config) and `tsc --noEmit`, both with no errors |
| Platforms | Android (APK built with EAS Build), Web (deployed on Vercel), iOS (supported in code) |

## How it works

- **Screens** live in `app/` and use Expo Router: five tabs (Calendar, To-do, Today, Tasks, Money) plus forms for tasks, appointments, habits and money records, the scanner, the calculator and Settings.
- **Logic is kept apart from screens.** Each feature has plain, tested helpers for its rules: streaks, calendar grouping, reminder times, weather parsing, totals, the calculator and receipt parsing.
- **Reminders** are rescheduled whenever an item is added, changed, completed or deleted. Each notification has a stable id, so an edit replaces the old one instead of adding another.
- **Receipt parsing** looks for the total on lines with TOTAL, JUMLAH or AMOUNT DUE, reads common Malaysian date formats (`19/12/2026`, `19-12-26`, `19 Dec 2026`) and takes the first meaningful line as the merchant.
- **Layout** is compact and phone-first. Text sizes scale a little with the screen width and respect the system font size up to a limit. On wide screens the content is capped at 600 px.

## Run it locally

You need [Node.js](https://nodejs.org) (LTS).

```bash
git clone https://github.com/SyarifahR/planner-app.git
cd planner-app
npm install
npx expo start
```

Then press **w** to open it in the browser, or scan the QR code with [Expo Go](https://expo.dev/go) on an Android phone. Local notifications work in Expo Go.

### Tests and checks

```bash
npm test
npm run lint
npm run typecheck
```

### Build

**Web** (output in `dist`):

```bash
npx expo export --platform web
```

The web app is deployed on Vercel. [`vercel.json`](vercel.json) runs the build above and sends every page to `index.html`, so refreshing any screen works.

**Android APK** with [EAS Build](https://docs.expo.dev/build/introduction/) (needs a free Expo account):

```bash
npx eas-cli build --platform android --profile preview
```

## Known limits

- **iOS** is supported in the code but has not been tested on a device: building it needs a Mac and an Apple Developer account.
- **Web reminders** only show while the app is open in the browser. iPhone Safari shows them as an in-app banner only.
- **Receipt reading** needs an internet connection the first time, to download the text-reading library and its English language data. Without it you can still type the record in yourself.
- **Android reminders** may arrive a few minutes late when the phone saves battery. Allowing exact alarms in Settings makes them more punctual.
- **Data stays on one device.** There is no sync or backup between devices.

## Project structure

```
app/              screens and layouts (Expo Router)
  (tabs)/         Calendar, To-do, Today, Tasks and Money tabs
src/
  theme/          palettes, typography, spacing and the theme provider
  components/     shared UI: headers, cards, buttons, fields, sheets
  features/       one folder per feature, with its logic, UI and tests
                  (tasks, todos, appointments, calendar, habits, reminders,
                  weather, finance, settings, demo, today and more)
  store/          Zustand stores
  lib/            date, list and contrast helpers
assets/           icons, splash and images
docs/screenshots/ README screenshots
```

## Author

Built by **Syarifah Radzi**, Web & Mobile App Developer. See also [Work Style Quizzes](https://disc.norsyarifah.my), a Flutter app.

## Copyright

© 2026 Syarifah Radzi. All rights reserved.

The code is public so you can read it, and run it on your own computer to try it, as part of my portfolio. Please ask before using it for anything else. See [LICENSE](LICENSE).
