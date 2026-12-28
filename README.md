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

Open **Friends** to create a room or join with a six-character code. Share the invite with up to five friends; rooms may also be used with just one partner. The Friends window compares each member's syllabus progress and full study and mock-test history. Members can add personal chapter/topic targets; everyone can see the lists and completion marks, while only each target owner can edit their own. Timer status shows whether each member is focused or on a break. In **Settings → Your profile**, upload up to three audio clips (500 KB each) that room members can play from your profile; share only audio you have permission to use. **Shared notes, polls & chat** open the room communication tools. Polls support up to eight choices, single- or multiple-answer voting, priority labels, individual deletion, and clearing polls from the last seven days.

## Using and testing

- Your account's study data syncs through Firestore. A local browser copy supports loading while offline; changes sync when the account is online.
- Syllabus progress counts completed chapters, not individual revision/PYQ/task checkboxes. A chapter counts only when all its checklist fields are complete; PYQ attempt counts and second-revision marks do not add to the chapter total. Completing a chapter schedules a revision reminder in seven days, capped at the planning target date, and offers a separate second-revision checkbox.
- In **Settings → Daily reset**, choose any study-day start time. The selected time is interpreted in India Standard Time.
- Room members can see each other's chapter progress, complete study and mock-test histories, focus status, personal targets, PYQ counts, and latest mock score. Chapter names, subjects, tiers, notes, checklist labels, and optional checklist items (for example, module questions) can be edited. Chapter setup changes are shared with the room; each person's syllabus and focus-target marks remain personal. Custom chapters, notes, polls, and chat are also shared. New chat messages and polls show unread dots in the Friends room and on their matching feed tabs; viewing the relevant feed clears the indicator without requiring a reply or vote.
- When updating an existing Firebase project, publish the current `firestore.rules` in Firebase Console so room chapter edits and profile audio can sync.
- Use **Sync app update** inside **Settings** to save account progress, fetch the latest deployed app files, and reload into them. New code must be deployed to the hosting site before the app can download it.
- Run the focused code tests with `node --test tests/app.test.js`.
- A local preview with `python3 -m http.server 8000` is optional for development only; it is not needed to publish or use the site.
