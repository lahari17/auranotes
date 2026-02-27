# AuraNotes

AuraNotes is a full stack web application designed to help users create, manage, and organize notes. The application is built with a focus on a highly interactive and responsive user experience, featuring rich text editing, tagging, automatic saving, intelligent search, global shortcuts, and a robust reminder system.

## Architectural Overview

The application adopts a decoupled architecture, separating the client facing interface from the backend API services.

*   **Frontend**: React client initialized via Vite. State and routing are handled on the client side without server side rendering. It communicates strictly via JSON over HTTP to the backend.
*   **Backend**: Ruby on Rails operating in API mode. The primary responsibility of the backend is routing RESTful traffic to the PostgreSQL persistence layer and managing session state.
*   **Authentication**: Session based authentication combined with Cross Site Request Forgery mitigation. A manual interceptor injects the CSRF token into all Axios responses to support secure cross origin requests.

## Technology Stack

### Backend
*   **Framework**: Ruby on Rails 8.1.2 (API mode)
*   **Language**: Ruby 3.3.0
*   **Database**: PostgreSQL
*   **Authentication**: Devise, BCrypt
*   **Integrations**: Rack CORS, Rails Request Forgery Protection

### Frontend
*   **Framework**: React 18, set up with Vite
*   **Styling**: Tailwind CSS v4, Lucide React (Iconography)
*   **Routing**: React Router DOM v6
*   **Editor**: TipTap (ProseMirror based rich text editor UI)
*   **HTTP Client**: Axios

## Core Infrastructure & Features

1.  **Stateful Rich Text Editor**
    Implementation of the TipTap headless editor. Component updates are mapped via React hooks. Auto saving is accomplished via lodash debounce functions wrapper around an asynchronous PUT request, throttling the network operations to the server while users type.

2.  **Tagging and Classification**
    Notes feature inline tag processing. The array of tags is serialized on the client, transmitted alongside note updates, and handled in the Rails controller to associate or dynamically create `Tag` records within PostgreSQL.

3.  **Real Time Debounced Search**
    A dedicated search view captures asynchronous input and triggers a debounced GET request. The backend implements a fuzzy query matching against the `title` and `content` columns of the notes table. 

4.  **Reminders & Pinning System**
    *   **Shortcuts**: Users can pin multiple notes to their global layout. These are stored via a `Shortcut` association mapped to the authenticated user ID and the specific note string.
    *   **Reminders**: Local system datetime timestamps are converted to strict ISO standard times before network transmission. The Rails controller serializes these into timestamps, allowing the frontend to poll and notify users.

5.  **Security Mechanisms**
    Standard Devise handling is overridden. A distinct `/csrf` route initializes the initial rails session cookie, followed by axios configured to extract this cookie value and append it directly to the `X-CSRF-Token` headers for continuous validity across the decoupled frontend boundary.

## Setup Instructions

### Prerequisites
*   Ruby 3.3+ and Bundler
*   Node.js 18+ and npm
*   PostgreSQL running locally

### Database Configuration
1.  Navigate into the `backend/` directory.
2.  Duplicate `.env.example` into a `.env` file within the root or export the variables in your local environment shell.
3.  Ensure `DB_USERNAME` and `DB_PASSWORD` map to an active PostgreSQL user holding database creation privileges.

### Backend Initialization
1.  Change directory into `backend`.
2.  Execute `bundle install`.
3.  Execute `rails db:create db:migrate`.
4.  Execute `rails server`. The API will default to port 3000.

### Frontend Initialization
1.  Change directory into `frontend`.
2.  Execute `npm install`.
3.  Execute `npm run dev`. The Vite server will default to port 5173.

Ensure both the Rails API server and the Vite development server are running concurrently. The frontend application binds API requests directly to `http://localhost:3000`.
