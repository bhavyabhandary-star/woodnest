// Loads backend/.env when it exists (local development). On Render the variables come from the dashboard.
try {
  process.loadEnvFile();
} catch {
  // no .env file: fine in production
}
