# PREPARE.FIT - Professional Fitness Platform

Complete fitness platform with 1,740+ exercise videos, premium subscriptions, workout plan generator, and admin dashboard.

## 🚀 Quick Deploy to Your VPS

### 1. Clone Repository
```bash
ssh root@your-server-ip
cd /home/username
git clone https://github.com/YOUR_USERNAME/prepare-fit.git
cd prepare-fit
```

### 2. Setup PostgreSQL Database
```bash
sudo -u postgres psql < deploy/setup-database.sql
```

### 3. Configure Environment
```bash
cp .env.production.example .env
nano .env
```

Fill in:
- Database password
- Stripe keys (sk_live_... and pk_live_...)
- Session secret (generate with: `openssl rand -hex 32`)

### 4. Install & Deploy
```bash
npm install
npm run db:push
```

### 5. Start with PM2
```bash
npm install -g pm2
pm2 start dist/index.js --name prepare-fit
pm2 save
pm2 startup
```

### 6. Configure Web Server
Set up reverse proxy to port 3000 and enable SSL.

See `deploy/DEPLOYMENT_GUIDE.md` for detailed instructions.

## 📊 Features

- 1,740+ Professional Exercise Videos
- Premium Subscriptions ($9.99/month, $69.99/year via Stripe)
- User Authentication & Progress Tracking
- Intelligent Workout Plan Generator
- 5+ Advanced Fitness Calculators (BMI, TDEE, Body Fat, etc.)
- Admin Dashboard
- Full SEO with Structured Data

## 🔐 Default Admin (Development)

**Email:** admin@prepare.fit  
**Password:** Admin123!

⚠️ **Create new admin and delete this account in production!**

## 📚 Documentation

- `deploy/DEPLOYMENT_GUIDE.md` - Complete deployment guide
- `deploy/setup-database.sql` - PostgreSQL setup script
- `.env.production.example` - Environment variables template

## 🛠️ Tech Stack

- **Frontend:** React 18 + TypeScript + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** PostgreSQL + Drizzle ORM
- **Payments:** Stripe
- **Authentication:** Express Session + Argon2

## 📄 License

All rights reserved.
