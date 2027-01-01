# Nimbus Authentication Demo

A polished login, signup, and logout front-end project built with HTML, CSS, and JavaScript.

## Run

Open `index.html` directly in a browser, or start a local server:

```powershell
cd C:\Users\Administrator\Downloads\auth-project
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Demo behavior

- Create an account with a name, email, and 8-character password.
- Log in using the account saved in browser local storage.
- Remember me and active sessions persist through browser storage.
- Log out to return to the authentication screen.

This is a front-end demo; passwords are stored in browser local storage and should not be used in production.

## Firebase Realtime Database setup

1. Create or open a Firebase project and enable Realtime Database.
2. Add a web app in Firebase Console.
3. Copy its `firebaseConfig` values into `firebase-config.js`.
4. Use demo rules only while testing:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

These public rules allow anyone to read or change the database and are not suitable for production. This demo does not use Firebase Authentication.
