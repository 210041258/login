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

## MARL usage, beliefs, and signal flow

Multi-agent reinforcement learning (MARL) can be used as an extension to model the Nimbus interface as a group of cooperating agents rather than to replace authentication. Each agent can learn a policy while sharing a public belief about the current state of a user interaction. Nimbus currently does not run a MARL model; the following is a design for a future, optional analytics or assistive layer.

- **Belief state:** an estimated, continuously updated view of the interaction, such as whether the user is beginning, correcting, waiting, or completing a login or sign-up flow.
- **Incoming signals:** form activity, field validation results, selected mode, network progress, Firebase responses, session changes, and logout events.
- **Outgoing signals:** field guidance, status messages, loading state, mode restrictions, and the dashboard or login result shown to the user.
- **Agent policies:** separate agents could learn when to request more detail, explain an error, suppress duplicate requests, or reduce interface friction.
- **Reward:** a design could reward successful, accessible completions while penalizing repeated errors, cancelled work, or unnecessary blocking. No reward must be based on storing or exposing passwords.

```mermaid
flowchart LR
    IN["Incoming signals<br/>Inputs, validation, network, session"] --> READ["Signal reader<br/>Normalize observations"]
    READ --> BELIEF["Shared belief state<br/>Estimate mode and interaction progress"]

    subgraph MARL["Optional MARL policy layer"]
        GUIDE["Guidance agent"]
        REQUEST["Request agent"]
        FEEDBACK["Feedback agent"]
        GUIDE <--> BELIEF
        REQUEST <--> BELIEF
        FEEDBACK <--> BELIEF
    end

    BELIEF --> MARL
    MARL --> OUT["Outgoing signals<br/>Messages, loading, modes, dashboard"]
    OUT --> IN
    REWARD["Reward and safety constraints"] --> MARL
```

The main benefit of this approach is adaptive coordination: agents can interpret the same events consistently, divide interaction responsibilities, and learn policies that improve completion and feedback without embedding more authentication logic in the interface. It can also make signal handling more observable, because incoming observations, beliefs, actions, and outcomes remain distinguishable.

This extension is not a security control and must never treat browser storage or a learned interface policy as proof of identity. Any real MARL deployment must use anonymized or aggregated telemetry, explicit consent, Firebase Authentication, secure database rules, and human-overridable actions. Password values and raw authentication responses should not be sent to a model or included in training data.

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
