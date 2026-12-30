import dotenv from 'dotenv';

dotenv.config();

const env = process.env;

const databaseUrl = env.DATABASE_URL?.trim();
const jwtSecret = env.JWT_SECRET?.trim();
const frontendUrl = (env.FRONTEND_URL || 'http://localhost:5173').trim().replace(/\/+$/, '');
const isProduction = env.NODE_ENV === 'production';

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required. This application uses PostgreSQL only.');
}

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set to a unique value of at least 32 characters.');
}

export const config = {
  port: Number(env.PORT) || 5000,
  isProduction,
  databaseUrl,
  jwtSecret,
  jwtIssuer: 'piyush-portfolio-api',
  jwtAudience: 'piyush-portfolio-admin',
  frontendUrl,
  adminUsername: env.ADMIN_USERNAME?.trim() || '',
  adminEmail: env.ADMIN_EMAIL?.trim() || 'admin@portfolio.local',
  // Do not trim passwords. Whitespace can be intentional.
  adminPassword: env.ADMIN_PASSWORD || '',
  // Groq AI assistant (server-side only; never exposed to the browser).
  groqApiKey: env.GROQ_API_KEY?.trim() || '',
  groqModel: (env.GROQ_MODEL || 'openai/gpt-oss-120b').trim(),
  groqApiBaseUrl: (env.GROQ_API_BASE_URL || 'https://api.groq.com/openai/v1')
    .trim()
    .replace(/\/+$/, ''),
};

export function assertServerConfig() {
  const problems = [];

  if (config.isProduction) {
    if (!config.frontendUrl.startsWith('https://')) {
      problems.push('FRONTEND_URL must be an HTTPS URL in production.');
    }
    if (!config.adminUsername) {
      problems.push('ADMIN_USERNAME is required in production.');
    }
    if (!config.adminPassword || config.adminPassword.length < 16) {
      problems.push('ADMIN_PASSWORD must be set to at least 16 characters in production.');
    }
  }

  if (problems.length > 0) {
    throw new Error(`Invalid server configuration: ${problems.join(' ')}`);
  }
}
