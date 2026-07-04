// config/env.js
const dotenv = require('dotenv');
const path = require('path');

const loadEnv = () => {
  const env = process.env.NODE_ENV || 'development';
  
  // Priority: .env.{NODE_ENV}.local > .env.{NODE_ENV} > .env.local > .env
  const envFiles = [
    `.env.${env}.local`,
    `.env.${env}`,
    `.env.local`,
    `.env`
  ];

  for (const file of envFiles) {
    const filePath = path.join(__dirname, '..', file);
    const result = dotenv.config({ path: filePath });
    if (!result.error) {
      console.log(`✅ Loaded environment from: ${file}`);
      break;
    }
  }

  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
};

loadEnv();

module.exports = { loadEnv };