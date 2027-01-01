# Nimbus Authentication Demo

Nimbus is a small browser-based login and sign-up demo built with HTML, CSS, and vanilla JavaScript. It uses Firebase Realtime Database for its demo user records and browser storage to remember the signed-in name.

**Version:** 1.0

## Features

- Login and sign-up forms with client-side validation.
- Password visibility toggle and remember-me option.
- Firebase Realtime Database lookups and account creation.
- A simple dashboard and logout flow.
- Responsive layout with reduced-motion support.

## Run locally

No build step or package installation is required. From the repository directory, start a local HTTP server:

```sh
python3 -m http.server 8000
```

On Windows, you can use `py -m http.server 8000`. Open <http://localhost:8000> in a browser. A local server is recommended because the Web Crypto API requires a secure context; `localhost` is treated as secure by modern browsers.

Firebase and Google Fonts are loaded from their CDNs, so those features require an internet connection.

## Configure Firebase

1. Create a Firebase project and enable Realtime Database.
2. Register a web app in the Firebase console.
3. Replace the placeholder values in `firebase-config.js` with that app's configuration.
4. Configure database rules for your environment. The demo needs permission to query and write the `users` collection.

The app displays a configuration message when Firebase is missing or cannot be initialized. Do not enable unrestricted public database access to make the demo work: anyone could read or modify user records.

## Architecture and application-layer benefits

```mermaid
flowchart TB
    USER(["User"])

    subgraph PRESENTATION["Presentation layer"]
        UI["index.html + styles.css<br/>Responsive login, sign-up, and dashboard"]
    end

    subgraph APPLICATION["Application layer - script.js"]
        APP["Nimbus v1.0"]
        VALIDATE["Form validation<br/>Catches missing or malformed input"]
        MODES["Login and sign-up flow<br/>Keeps both actions in one interface"]
        REQUEST["Request state control<br/>Prevents mode changes and duplicate submits while waiting"]
        FEEDBACK["Field errors and status messages<br/>Explains what the user should correct"]
        TOGGLE["Password visibility toggle<br/>Lets users verify what they typed"]
        SESSION_FLOW["Session and dashboard flow<br/>Restores the demo view and supports logout"]

        APP --> VALIDATE
        APP --> MODES
        APP --> REQUEST
        APP --> FEEDBACK
        APP --> TOGGLE
        APP --> SESSION_FLOW
    end

    subgraph SERVICES["Browser and cloud connections"]
        SDK["Firebase compat SDK"]
        CONFIG["firebase-config.js"]
        RTDB[("Firebase Realtime Database<br/>Demo user records")]
        CRYPTO["Web Crypto API<br/>SHA-256 digest"]
        SESSION["sessionStorage<br/>Current browser session"]
        LOCAL["localStorage<br/>Remember-me preference"]
    end

    USER --> UI
    UI -->|"form actions and displayed state"| APP
    SDK --> APP
    CONFIG --> APP
    VALIDATE --> MODES
    MODES -->|"look up and create records"| RTDB
    MODES --> CRYPTO
    SESSION_FLOW --> SESSION
    SESSION_FLOW -->|"when Remember me is selected"| LOCAL
    VALIDATE --> FEEDBACK
    REQUEST --> FEEDBACK
    SESSION_FLOW -->|"show dashboard or return to login"| UI
```

### What the application layer does

The application layer is the JavaScript between the interface and the browser/Firebase services. It validates and normalizes form values, selects the login or sign-up flow, coordinates the database calls, and updates the interface with progress, errors, or the dashboard. This separation keeps presentation markup and styling independent from authentication-demo behavior.

The benefits shown in the diagram are practical usability and maintainability improvements: validation catches common input mistakes early; one shared flow supports both account actions; request locking avoids accidental changes while a request is pending; feedback makes errors actionable; and the session flow ties sign-in, remember-me, dashboard, and logout together. These are client-side conveniences, not security controls.

## Authentication flow

```mermaid
flowchart TD
    START["Submit login or sign-up form"] --> VALIDATE{"Inputs valid?"}
    VALIDATE -->|"No"| ERRORS["Show field errors"]
    VALIDATE -->|"Yes"| MODE{"Selected mode"}
    MODE -->|"Sign up"| CHECK["Look up email in Realtime Database"]
    CHECK --> EXISTS{"Account already exists?"}
    EXISTS -->|"Yes"| DUPLICATE["Show account-exists message"]
    EXISTS -->|"No"| HASH["SHA-256 hash password in browser"]
    HASH --> CREATE["Write demo user record"]
    MODE -->|"Log in"| HASHLOGIN["SHA-256 hash entered password"]
    HASHLOGIN --> FIND["Look up email and compare stored hash"]
    FIND --> MATCH{"Credentials match?"}
    MATCH -->|"No"| DENIED["Show invalid-credentials message"]
    MATCH -->|"Yes"| SAVE["Save session in browser storage"]
    CREATE --> SAVE
    SAVE --> DASHBOARD["Show workspace dashboard"]
    DASHBOARD --> LOGOUT["Log out and return to form"]
```

## Important security limitations

This is a learning/demo project, not production authentication:

- It does not use Firebase Authentication. Password hashes are computed in the browser with plain SHA-256, which is not a password-storage scheme and is vulnerable to offline guessing.
- User records are stored in Realtime Database. Do not use real credentials or personal data with this demo.
- Browser storage is not an authentication system and can be changed by the user.
- Password reset is only a placeholder message; no reset email is sent.

For a real application, use Firebase Authentication and secure database rules rather than storing passwords in Realtime Database.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Authentication form, dashboard markup, and external script loading |
| `styles.css` | Responsive visual styling |
| `script.js` | Form behavior, validation, Firebase requests, and session UI |
| `firebase-config.js` | Firebase web-app configuration placeholders |
