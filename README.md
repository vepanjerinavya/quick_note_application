# Quick Note Application

A responsive, single-page full-stack note-taking application built with **Node.js**, **Express**, and **HTML/CSS/JavaScript**. It supports creating, viewing, searching, editing, and deleting notes.

## Features

- Create notes with a title and content.
- View all saved notes in a responsive card layout.
- Search notes by title or content.
- Edit existing notes.
- Delete notes with a confirmation prompt.
- REST API with asynchronous frontend requests using `fetch()`.
- Persistent local JSON storage (`data/notes.json`).
- Responsive layout for desktop, tablet, and mobile screens.
- Input validation and clear error messages.

## Project structure

```text
quick-note-application/
├── data/
│   └── notes.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Requirements

- Node.js 18 or later
- npm (included with Node.js)
- VS Code (recommended)

## Run locally in VS Code

1. Download and extract the ZIP file.
2. Open the extracted `quick-note-application` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the application:

   ```bash
   npm start
   ```

6. Open this URL in your browser:

   `http://localhost:3000`

To use automatic server restarting while developing, run `npm run dev`.

## REST API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notes` | Get all notes |
| POST | `/api/notes` | Create a note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note |
| GET | `/api/health` | Check server status |

### Example: create a note

Request:

```http
POST /api/notes
Content-Type: application/json
```

```json
{
  "title": "My first note",
  "content": "This is my first saved note."
}
```

## How data is stored

Notes are stored in `data/notes.json`. The server creates this file automatically if it does not exist. This lightweight JSON-file storage is suitable for a learning project and a small demo. For a production application with multiple users, use a database such as MongoDB or PostgreSQL.

## Deployment

The project can be deployed to a Node.js hosting platform such as Render. Set the start command to `npm start`. Note that local JSON-file storage may not be persistent on hosts with ephemeral filesystems; use a managed database or persistent disk for production.

## GitHub upload

1. Create a new empty repository on GitHub, for example `quick-note-application`.
2. Open the project folder in VS Code.
3. Run:

   ```bash
   git init
   git add .
   git commit -m "Build Quick Note full-stack application"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/quick-note-application.git
   git push -u origin main
   ```

4. Replace `YOUR-USERNAME` with your GitHub username.

## Task checklist

- [x] Backend REST API: GET, POST, PUT, DELETE
- [x] Save notes in a local JSON store
- [x] Frontend create, display, search, edit, and delete
- [x] Asynchronous API calls using `fetch()`
- [x] Responsive styling
- [ ] Push repository to GitHub
- [ ] Deploy the live application and add its URL here
