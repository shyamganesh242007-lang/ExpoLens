import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dashboardHandler from './api/admin/dashboard.js';
import participantsHandler from './api/admin/participants.js';
import organizersHandler from './api/admin/organizers.js';
import eventsHandler from './api/admin/events.js';
import submissionsHandler from './api/admin/submissions.js';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'admin-api-middleware',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = req.url ? req.url.split('?')[0] : '';
          try {
            if (url === '/api/admin/dashboard') {
              await dashboardHandler(req, res);
              return;
            }
            if (url === '/api/admin/participants') {
              await participantsHandler(req, res);
              return;
            }
            if (url === '/api/admin/organizers') {
              await organizersHandler(req, res);
              return;
            }
            if (url === '/api/admin/events') {
              await eventsHandler(req, res);
              return;
            }
            if (url === '/api/admin/submissions') {
              await submissionsHandler(req, res);
              return;
            }
          } catch (err) {
            console.error('[VITE API MIDDLEWARE ERROR]', err);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message }));
            }
            return;
          }
          next();
        });
      }
    }
  ],
  server: {
    port: 3000,
    open: true
  }
});
