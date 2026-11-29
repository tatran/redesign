/**
 * Neon DB Telemetry Configuration
 * Okanagan Integrated Network Services, Inc. (OINS)
 * 
 * Requirement: Log access time, IP address, domain URL, user agent, referrer,
 * language, theme, and screen resolution to Neon DB table `page_access_logs`.
 */

window.NEON_CONFIG = {
  // Direct Neon PostgreSQL Connection String (using pooled serverless endpoint):
  DATABASE_URL: "postgresql://upc_telemetry_writer:VaseNoveBezpecneHeslo123%21@ep-broad-mode-ba2zewd1-pooler.c-8.eu-central-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",

  // Canonical domain for logging:
  CANONICAL_DOMAIN: "https://www.oins.ca/",

  // Table name in Neon:
  TABLE_NAME: "page_access_logs"
};
