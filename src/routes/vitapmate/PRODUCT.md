# Product

<!-- impeccable:product-schema 1 -->

Scope: the Vitap Mate pages under `/vitapmate` on aster0.dev, not the rest of the personal site.

## Platform

web

## Users

VIT-AP University students who heard about the app from a friend, a group chat or the Play Store, usually opening the link on their phone. They want to know what the app does for their daily VTOP chores (timetable, attendance, marks, outings) and whether it is safe to sign in with their VTOP account. A second group already uses the app and wants the browser extension or to connect an AI assistant over MCP.

## Product Purpose

Vitap Mate is an unofficial Android app for VIT-AP's VTOP portal. It shows the timetable, attendance, marks, grades, exams, outings, course pages, biometric logs and the academic calendar, and keeps them on the phone so they open instantly and offline. Success for this site: a student installs the app from Google Play; an existing user finds how to pair the extension or an AI assistant; anyone finds the privacy policy and account deletion steps.

## Positioning

Built by a student for students. Everything runs on the phone by default: the app signs in to VTOP directly, parses pages on the device, and asks before the VTOP session is sent to any server. It is open source. It also reaches past the phone: a browser extension paired by QR code, and MCP keys so Claude and other assistants can read the student's VTOP with the student's permission.

## Operating Context

Students check the timetable between classes, watch attendance against the 75% rule before CATs and the FAT, apply for outings, and plan grades for a target CGPA. Campus networks can be slow, so offline and fast matter.

## Capabilities and Constraints

- Android only, on Google Play as `com.vitap_pal.app` ("Vitap Mate").
- Features (from the store listing): timetable with countdown, attendance with calendar and 75% calculator, course pages and files, exams with seats, marks, grade history, CGPA planner, academic calendar, outings (apply, cancel, pass), biometric log, change notifications and background sync, OTP auto-fill from Gmail or a forwarding address, home-screen widget, Android 16 lock-screen updates, in-class Do Not Disturb, PDF sharing, Semester Wrapped, full VTOP web view.
- Connected apps: browser extension (Chrome and Firefox) paired by QR from the app; MCP keys for AI assistants. No public store links for the extension yet.
- Not affiliated with or endorsed by VIT-AP University; the site must say so.
- Student-facing copy never says cache, fetch, server pooling or pixel sizes.

## Brand Commitments

- Name: "Vitap Mate". Developer: Aster0.
- The pages must match the app's UI theme: Material 3 Expressive, the app's Indigo palette in light and dark, Inter.
- App icon: a black tilted rounded square with a winking face on yellow (`static/vitapmate/icon.png`).

## Evidence on Hand

- Play Store screenshots in `static/vitapmate/*.webp` (timetable, attendance, marks, planner, outing, wrapped); originals in the app repo's `fastlane/metadata/android/en-GB/images/`.
- Open source: https://github.com/itsAster0/vitap-mate (public).
- Privacy page at `/vitapmate/privacy`.
- No install counts, ratings, testimonials or press may be shown; none were supplied.

## Product Principles

- Your data stays on your phone unless you say otherwise.
- Fast and offline first.
- Honest copy: show the real app, claim nothing it does not do.
- A student tool, not a corporate one.
