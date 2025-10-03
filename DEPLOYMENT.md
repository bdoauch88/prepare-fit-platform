# PREPARE.FIT Production Deployment Guide

## Quick Deployment Steps

### 1. Extract ZIP on VPS
```bash
# Upload prepare-fit-production.zip to your VPS
# Extract the ZIP file
unzip prepare-fit-production.zip
cd prepare-fit-production
```

### 2. Setup PostgreSQL Database
```bash
# Install PostgreSQL (if not already installed)
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql
```

In PostgreSQL prompt:
```sql
CREATE DATABASE preparefit_db;
CREATE USER preparefit_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE preparefit_db TO preparefit_user;
\q
```

### 3. Configure .env file
```bash
# Copy the environment template
cp .env.production.example .env

# Edit the .env file with your actual values
nano .env
```

Update these critical values in `.env`:
```bash
# Database connection
DATABASE_URL=postgresql://preparefit_user:your_secure_password@localhost:5432/preparefit_db
PGPASSWORD=your_secure_password

# Generate a random session secret
SESSION_SECRET=$(openssl rand -hex 32)

# Stripe keys (get from https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_live_YOUR_ACTUAL_STRIPE_SECRET_KEY
VITE_STRIPE_PUBLIC_KEY=pk_live_YOUR_ACTUAL_STRIPE_PUBLIC_KEY
STRIPE_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET

# Your domain
VITE_APP_URL=https://your-domain.com
```

### 4. Run npm install
```bash
# Install all dependencies
npm install
```

### 5. Run npm run db:push
```bash
# Create database tables
npm run db:push
```

### 6. Start with PM2
```bash
# Install PM2 globally (if not already installed)
npm install -g pm2

# Start the application
pm2 start dist/index.js --name "prepare-fit"

# Save PM2 configuration
pm2 save

# Setup auto-start on server reboot
pm2 startup
# Follow the instructions provided by the command above
```

## Verify Deployment

1. **Check application status:**
   ```bash
   pm2 status
   pm2 logs prepare-fit
   ```

2. **Test your application:**
   - Visit your domain
   - Test user registration/login
   - Test premium subscription flow
   - Verify all calculators work

## Important Notes

- **Default Admin Account:** Email: `admin@prepare.fit`, Password: `Admin123!`
- **Change the default admin password immediately after deployment**
- **Configure Stripe webhooks** at `https://your-domain.com/api/webhooks/stripe`
- **Set up SSL certificate** for HTTPS
- **Configure reverse proxy** (Nginx/Apache) to serve the application

## Troubleshooting

- **Application won't start:** Check `pm2 logs prepare-fit`
- **Database connection errors:** Verify PostgreSQL is running and credentials are correct
- **Port issues:** Ensure port 3000 is available or configure a different port

## Support

For detailed deployment instructions, see `deploy/DEPLOYMENT_GUIDE.md`
