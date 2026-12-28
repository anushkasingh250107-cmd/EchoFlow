# EchoFlow

EchoFlow is a collaborative writing platform where people build stories, exchange arguments, explore perspectives, and share appreciation one contribution at a time. It combines structured collaboration with optional Gemini suggestions to help people get past a blank page.

## Features

- **Story chains** let participants continue a shared narrative.
- **Debate chains** organize arguments and counterarguments around a topic.
- **Perspective chains** explore an event from different viewpoints.
- **Appreciation chains** provide a space to write about a friend and are available in Friends mode.
- **Friends mode** supports invitations through shareable links and private or public visibility.
- **Community mode** lets people contribute to public chains anonymously in the interface. Each person can contribute once per chain per day.
- **Gemini suggestions** are available while creating a chain and while contributing to an existing chain. Suggestions are optional, and users can add an idea to their draft and edit it before submitting.
- **Dashboard and discovery** include personal chain statistics, chain filters, and an Explore page for public chains.
- **Responsive layouts** adapt the navigation and forms to smaller screens.
- **Account recovery** has a password-reset interface and email integration. Delivery depends on Resend configuration and a verified sending domain for real recipients.

## Design and engineering

### Collaboration

The chain is the central unit of the product. Each chain has a type, a starting prompt, a collaboration mode, and a completion state. Contributions are stored separately and ordered within the chain. This keeps the shared reading experience predictable as a chain grows.

Friends mode supports smaller invited groups, while Community mode supports contributions from a wider audience. The daily contribution limit encourages participants to pause before adding another entry. Contributions are limited to 500 words to keep individual entries readable.

### AI suggestions

The application requests ideas only when a user asks for them. The backend sends the selected topic and chain type, or a limited amount of recent contribution text for an existing chain, to Gemini. The interface explains that text is sent to Google and advises against including private details.

Suggestions are suggestions only. Nothing is published automatically. The backend tracks AI allowances in MongoDB, limits the context sent to the model, and retries temporary upstream failures a bounded number of times. These choices help manage usage and keep the interaction responsive. Model availability and free-tier quotas can change.

### Architecture

| Component | Technology | Responsibility |
| --- | --- | --- |
| Frontend | React, Vite, Tailwind CSS | Pages, forms, chain views, and responsive layouts |
| Backend | Node.js, Express | Application API, collaboration rules, and external service requests |
| Database | MongoDB, Mongoose | Users, chains, contributions, invitations, prompts, and usage allowances |
| AI | Google Gemini | Optional writing ideas |
| Email | Resend | Delivery for password-recovery messages |
| Hosting | Vercel and Render | Frontend and backend deployment |

The browser calls the Express API. The API reads and writes application data in MongoDB and calls external services when a feature needs them. The frontend and backend can be deployed independently.

## Run locally

Use Node.js 20.19+ or 22.12+ and npm. The repository contains separate frontend and backend packages.

1. Install backend dependencies and start the development server.

   ```powershell
   cd Backend
   npm install
   npm run dev
   ```

2. In another terminal, from the repository root, install and start the frontend.

   ```powershell
   cd Frontend
   npm install
   npm run dev
   ```

3. Open the local URL printed by Vite, usually `http://localhost:5173`.

The backend uses a local environment file. See `Backend/.env.example` for the expected variable names. The frontend uses `VITE_API_URL` for the backend address, typically `http://localhost:5000` during local development. Gemini suggestions require a configured Gemini service. Email delivery requires a configured Resend sender.

## Deployment

The frontend can be deployed from `Frontend` on Vercel using the Vite build command `npm run build` and output directory `dist`. The backend can be deployed from `Backend` on Render using `npm install` as the build command and `npm start` as the start command.

Use the deployment environment settings for each service's configuration. Set the frontend API URL to the deployed backend address and the backend frontend URL to the deployed website address. Keep local environment files out of version control.

## Project status and future work

The local code includes the collaboration flows, Gemini suggestions, account screens, and password-recovery integration. Live email delivery depends on a verified sender and has not been confirmed for this deployment. Google sign-up is not implemented.

Planned improvements include

- **Google sign-up** to give new users another way to access EchoFlow.
- **Password recovery** with confirmed end-to-end email delivery for existing email/password users.
- **Automated tests** for core user journeys, collaboration rules, and AI responses.
- **Demo polish** through clearer onboarding and a short walkthrough of a completed chain.

## Demo walkthrough

1. Create a chain and choose a type and collaboration mode.
2. Request Gemini ideas, edit a draft, and start the chain.
3. Invite a friend to a Friends chain or explore a Community chain.
4. Add a contribution when eligible and review the ordered conversation.
5. Open the dashboard to see your chains and activity.

## Checks

The frontend provides `npm run build` and `npm run lint`. The backend currently has no automated test suite. The frontend build passed during the recent feature update, while lint reported existing React hook and export warnings or errors that remain to be addressed.

