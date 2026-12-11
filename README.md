# bmicalc0cueow9xugm

## Overview

BMI Calculator is a private, offline-first progressive web app for calculating BMI and tracking weight over time. It is built with React and Vite, stores everything in localStorage on the device, and has no backend.

## Features

- BMI in metric and imperial units, animated gauge, healthy range, ideal weight (Devine, Robinson, Miller, Hamwi), BMI Prime and Ponderal Index
- Health tools: body fat (BMI and US Navy), lean body mass, BMR, TDEE, goal calories, macros, daily water, waist ratios, target date estimator
- Tracking: saved entries, searchable history, charts, streaks, consistency calendar, milestone badges
- Goals by target weight or BMI with a deadline, plus weigh-in reminders
- Multiple profiles, avatar picker, JSON and CSV export, validated JSON import, backup and restore, storage meter
- Customization: theme, accent color, text size, density, corner roundness, reduced motion, animation intensity, haptics, home card order, navigation labels
- Installable PWA with offline support and an update prompt

## Scripts

    npm install
    npm run dev
    npm run build
    npm run preview
    npm run verify

`npm run verify` checks required files, scans the source for emojis, TODO markers and stray console calls, and prints the gzipped size of the production build.

## Project structure

    src/pages        one file per page, lazy loaded
    src/skeletons    one loading skeleton per page
    src/components   shared UI (dropdown, date picker, modal, toast, chart, ring)
    src/tools        health calculators
    src/context      settings, profiles and toast providers
    src/utils        bmi, units, storage, export, health and stats helpers
    src/styles       design tokens, base, animations and component styles
    public           manifest, icons, service worker, _headers, _redirects

## Data and privacy

All data stays on the device in localStorage under versioned keys. Nothing is sent to a server. Clearing site data or using Reset all data removes everything. Use Export or Back up now in Settings to keep a copy.

## UX locks

The app disables the context menu, text selection outside inputs, zoom gestures, image dragging and common developer tool shortcuts. These are UX choices to make the app feel native. They are not real security and cannot stop a determined user.

## Keyboard shortcuts

- Alt + 1 to 5: switch tabs
- Alt + N: add a new measurement
- ?: show shortcuts
- Esc: close dialogs and menus

## Deployment (Cloudflare Pages)

- Framework preset: Vite
- Build command: npm run build
- Build output directory: dist
- Environment variable: NODE_VERSION = 20
- SPA fallback in public/_redirects, headers in public/_headers

## Disclaimer

This app gives general information and is not medical advice. BMI is a screening tool and does not measure body fat or overall health. Talk to a healthcare professional about your health.
