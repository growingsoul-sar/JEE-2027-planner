# JEE 2027 Study Planner

## Publish the site

You do **not** need localhost. To publish it on GitHub Pages:

1. Open this GitHub repository and go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then click **Save**.
4. Commit and push the planner files to `main`. GitHub will publish the site at:
   <https://growingsoul-sar.github.io/JEE-2027-planner/>

You can publish and review the planner screens before configuring room sync. Room sharing will not work until you finish the Firebase steps below.

## Enable live rooms (one-time setup)

The planner uses its **own Firebase project**. TicTacToe is only an example of the room experience; this planner does not use or change its Firebase project.

1. In the [Firebase Console](https://console.firebase.google.com/), create a new project for the JEE planner.
2. In the project, enable **Authentication → Sign-in method → Anonymous**.
3. Create a **Firestore Database** in production mode.
4. In **Project settings → General**, add a Web app and copy its Firebase configuration into `firebase-config.js`, replacing the placeholder values.
5. In **Authentication → Settings → Authorized domains**, add `growingsoul-sar.github.io`.
6. In **Firestore Database → Rules**, replace the rules with the contents of this repository's `firestore.rules`, then click **Publish**.
7. Commit and push the updated `firebase-config.js` to `main`. Reload the published site.

After setup, one person creates a room and shares the six-character code or link. The friend opens the link and presses **Join room**. Both people sign in anonymously; neither needs Firebase credentials.

## Using and testing

- Your study data is saved in this browser. Use **Export backup** before switching devices.
- Room members can see each other's chapter progress, study time, PYQ counts, and latest mock score. Custom chapters are shared in the room.
- Run the focused code tests with `node --test tests/app.test.js`.
- A local preview with `python3 -m http.server 8000` is optional for development only; it is not needed to publish or use the site.
