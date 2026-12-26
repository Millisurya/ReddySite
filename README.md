# ReddySite
Dr Reddy Site

## Node.js server

This repository contains a static HTML site. A minimal Node/Express server (`server.js`) has been added so you can serve the site locally using Node.

Quick start (PowerShell):

```powershell
# Install dependencies
npm install

# Start the server
npm start
# Open http://localhost:3000 in your browser
```

Development (optional):

```powershell
# If you want automatic reload, install nodemon globally or as a dev dependency
npm install -g nodemon
npm run dev
```

To change the port (for example use 8080):

```powershell
$env:PORT = 8080; npm start
```

Notes:
- The server serves files from the repository root, including `index.html` and image assets.
- If you prefer a different server (http-server, serve, or static hosting), this Express server is not required.
