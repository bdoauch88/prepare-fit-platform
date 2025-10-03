require('dotenv').config();

module.exports = {
  apps: [{
    name: 'prepare-fit',
    script: './dist/index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: process.env.NODE_ENV || 'production',
      PORT: '3000',
      DATABASE_URL: process.env.DATABASE_URL,
      SESSION_SECRET: process.env.SESSION_SECRET,
      STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
      VITE_STRIPE_PUBLIC_KEY: process.env.VITE_STRIPE_PUBLIC_KEY,
      STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
      VITE_APP_URL: process.env.VITE_APP_URL,
      VITE_GA_MEASUREMENT_ID: process.env.VITE_GA_MEASUREMENT_ID,
      VITE_SHOW_ADS: process.env.VITE_SHOW_ADS,
      VITE_AD_PROVIDER: process.env.VITE_AD_PROVIDER,
      VITE_ADSENSE_CLIENT_ID: process.env.VITE_ADSENSE_CLIENT_ID,
      VITE_AMAZON_ASSOCIATE_TAG: process.env.VITE_AMAZON_ASSOCIATE_TAG
    }
  }]
}
