# JEE 2027 Study Planner

## Enable Google account sync and live rooms (one-time setup)

1. In the [Firebase Console](https://console.firebase.google.com/), create a new project for the JEE planner.
2. In the project, enable **Authentication → Sign-in method → Google** and choose the project support email. The optional **Safelist client IDs** field can remain empty for this app.
3. Create a **Firestore Database** in production mode.
4. In **Project settings → General**, add a Web app and copy its Firebase configuration into `firebase-config.js`, replacing the placeholder values.
5. In **Authentication → Settings → Authorized domains**, add `growingsoul-sar.github.io`.
6. In **Firestore Database → Rules**, replace the rules with the contents of this repository's `firestore.rules`, then click **Publish**.
7. Commit and push the updated app files to `main`, then reload the published site.

After setup, each person signs in with Google. Planner progress is saved to that account and restored after signing in on another device; existing browser-saved progress is copied to the account the first time it is used if that account has no saved planner data. No planner password is needed, though Google may show its standard account chooser or consent screen.

The app and Firestore rules accept Google sign-in only. If Anonymous sign-in was enabled for the previous version, disable it after deploying and testing this version. Anonymous-owned rooms from the previous version may need to be recreated because Google accounts have different user IDs.

One person can then create a room and share the six-character code or link. The friend opens the link and presses **Join room**. Room progress is available in the separate **Room progress** popup. **Shared notes & polls** and **Room chat** open the room communication tools. Polls support up to eight choices, single- or multiple-answer voting, priority labels, individual deletion, and clearing polls from the last seven days.

## Using and testing

- Your account's study data syncs through Firestore. A local browser copy supports loading while offline; changes sync when the account is online.
- Room members can see each other's chapter progress, study time, PYQ counts, and latest mock score. Chapter names, subjects, tiers, notes, checklist labels, and optional checklist items (for example, module questions) can be edited. Chapter setup changes are shared with both room members; each person's checklist marks remain personal. Custom chapters, notes, polls, and chat are also shared.
- When updating an existing Firebase project, publish the current `firestore.rules` in Firebase Console so room chapter edits can sync.
- Use **Sync app update** at the bottom of the page to check for a newly deployed version and reload into it, including the updated favicon.
- Run the focused code tests with `node --test tests/app.test.js`.
- A local preview with `python3 -m http.server 8000` is optional for development only; it is not needed to publish or use the site.
