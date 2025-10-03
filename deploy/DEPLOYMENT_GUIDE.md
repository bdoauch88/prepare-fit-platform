# 🚀 PREPARE.FIT Production Deployment Guide
## Deploying to Contabo VPS (Rocky Linux 9 with sPanel)

---

## 📋 **Pre-Deployment Checklist**

Before starting, ensure you have:
- [ ] Access to your Contabo VPS SSH
- [ ] Access to sPanel control panel
- [ ] Your domain pointed to your server IP
- [ ] Stripe production API keys
- [ ] SSL certificate ready (or Let's Encrypt via sPanel)

---

## 🗄️ **Step 1: Set Up PostgreSQL Database**

### Option A: Via SSH (Recommended)

```bash
# SSH into your server
ssh root@your-server-ip

# Install PostgreSQL (if not installed)
sudo dnf install -y postgresql-server postgresql-contrib

# Initialize database
sudo postgresql-setup --initdb

# Start and enable PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Switch to postgres user and run setup script
sudo -u postgres psql < setup-database.sql
```

### Option B: Via sPanel Database Manager

1. Log into sPanel
2. Go to **Databases** → **PostgreSQL Databases**
3. Create new database: `preparefit_db`
4. Create new user: `preparefit_user` with a strong password
5. Assign user to database with ALL PRIVILEGES

**⚠️ IMPORTANT:** Save your database password - you'll need it for the .env file!

---

## 📦 **Step 2: Upload Application Files**

### Required Files to Upload

You need to upload the following from your Replit/development environment:
- `dist/` folder (production build)
- `package.json` and `package-lock.json`
- `.env.production.example`
- `deploy/` folder (database scripts and guides)
- `attached_assets/` folder (exercise videos and images - can be uploaded separately)

### Upload via sPanel File Manager

1. **Login to sPanel** at `https://your-domain.com:8443` or `https://your-server-ip:8443`

2. **Navigate to File Manager**
   - Find **FILES** section on homepage
   - Click **File Manager**
   - Create your application directory: `/home/username/prepare-fit`

3. **Upload Files/Folders**
   - Click **Upload** button
   - Upload each folder/file individually:
     - Upload `dist/` folder (can upload as ZIP then extract)
     - Upload `package.json`
     - Upload `package-lock.json`
     - Upload `.env.production.example`
     - Upload `deploy/` folder
     - Upload `attached_assets/` folder (optional, can do later)

4. **If using ZIP files**
   - After uploading ZIP files, right-click and select **Extract**
   - Delete ZIP files after extraction

### Alternative: Upload via SFTP/SCP

```bash
# Using SCP (from your local machine after downloading from Replit)
scp -r dist/ root@your-server:/home/username/prepare-fit/
scp package.json package-lock.json root@your-server:/home/username/prepare-fit/
scp .env.production.example root@your-server:/home/username/prepare-fit/
scp -r deploy/ root@your-server:/home/username/prepare-fit/
scp -r attached_assets/ root@your-server:/home/username/prepare-fit/

# Or use FileZilla/WinSCP
# Host: your-server-ip
# Username: your-ssh-username
# Port: 22
```

**📝 Note:** See `deploy/FILES_TO_UPLOAD.md` for detailed download instructions from Replit

---

## ⚙️ **Step 3: Configure Environment Variables**

1. **SSH into your server**
```bash
ssh root@your-server-ip
cd /home/username/prepare-fit
```

2. **Create .env file from template**
```bash
cp .env.production.example .env
nano .env
```

3. **Update the following values:**

```bash
# Database (use credentials from Step 1)
DATABASE_URL=postgresql://preparefit_user:YOUR_DB_PASSWORD@localhost:5432/preparefit_db
PGUSER=preparefit_user
PGPASSWORD=YOUR_DB_PASSWORD
PGDATABASE=preparefit_db

# Session Secret (generate random string)
SESSION_SECRET=GENERATE_RANDOM_STRING_HERE

# Stripe (use PRODUCTION keys from Stripe Dashboard)
STRIPE_SECRET_KEY=sk_live_YOUR_KEY
VITE_STRIPE_PUBLIC_KEY=pk_live_YOUR_KEY
```

**Generate Session Secret:**
```bash
openssl rand -hex 32
```

4. **Save and exit** (Ctrl+X, then Y, then Enter)

---

## 📦 **Step 4: Install Dependencies**

```bash
# Navigate to application directory
cd /home/username/prepare-fit

# Install all dependencies (including drizzle-kit for migrations)
npm install

# Run database migrations (creates tables)
npm run db:push
```

**Note:** We install all dependencies (not just `--production`) because `npm run db:push` requires `drizzle-kit` which is a dev dependency. After migrations complete, the application will run fine even with dev dependencies present.

---

## 🚀 **Step 5: Set Up Node.js Application in sPanel**

### Via sPanel Node.js Manager

1. **Access Node.js Manager**
   - Log into sPanel
   - Find **Node.js Manager** (under Software/Development section)

2. **Create New Application**
   - Click **Create Application** or **Setup Node.js App**
   - Configure settings:
     - **Node.js Version**: Select `20.x` (LTS recommended)
     - **Application Mode**: `Production`
     - **Application Root**: `/home/username/prepare-fit`
     - **Application URL**: `https://prepare.fit` (or your domain)
     - **Application Startup File**: `dist/index.js`
     - **Port**: `3000` (or auto-assigned)

3. **Start Application**
   - Click **Start** or **Run NPM Install + Start**
   - Verify status shows "Running"

### Alternative: Manual Setup with PM2 (Advanced)

```bash
# Install PM2 globally
npm install -g pm2

# Start application
cd /home/username/prepare-fit
pm2 start dist/index.js --name "prepare-fit" --env production

# Save PM2 configuration
pm2 save

# Setup auto-start on server reboot
pm2 startup systemd
# Run the command it outputs
```

---

## 🌐 **Step 6: Configure Web Server (Nginx/Apache)**

### Option A: Via sPanel (Automatic)

If you used sPanel Node.js Manager, the reverse proxy is configured automatically!

### Option B: Manual Nginx Configuration

```bash
# Create Nginx configuration
sudo nano /etc/nginx/conf.d/prepare-fit.conf
```

```nginx
server {
    listen 80;
    server_name prepare.fit www.prepare.fit;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name prepare.fit www.prepare.fit;

    # SSL certificates (via Let's Encrypt or your provider)
    ssl_certificate /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Proxy to Node.js app
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Static files caching
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://127.0.0.1:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx

# Allow proxy connections through SELinux
sudo setsebool -P httpd_can_network_connect 1
```

---

## 🔒 **Step 7: Set Up SSL Certificate**

### Option A: Via sPanel (Easiest)

1. Go to sPanel **SSL/TLS Manager**
2. Select your domain
3. Click **Install Let's Encrypt Certificate**
4. Follow the wizard

### Option B: Via Certbot (Manual)

```bash
# Install Certbot
sudo dnf install -y certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d prepare.fit -d www.prepare.fit

# Auto-renewal (already configured by certbot)
sudo systemctl enable certbot-renew.timer
```

---

## 🔥 **Step 8: Configure Firewall**

```bash
# Allow HTTP/HTTPS traffic
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https

# Allow PostgreSQL (only if remote access needed)
# sudo firewall-cmd --permanent --add-service=postgresql

# Reload firewall
sudo firewall-cmd --reload
```

---

## ✅ **Step 9: Verify Deployment**

### Test Your Application

1. **Visit your domain**: https://prepare.fit
2. **Test key features:**
   - [ ] Homepage loads correctly
   - [ ] Exercise categories display
   - [ ] User registration works
   - [ ] Login/logout functions
   - [ ] Premium subscription (Stripe) works
   - [ ] Calculators function properly
   - [ ] Admin dashboard accessible

### Check Application Logs

```bash
# PM2 logs (if using PM2)
pm2 logs prepare-fit

# Or check sPanel Node.js Manager logs
# Navigate to Node.js Manager → Your App → View Logs

# PostgreSQL logs
sudo tail -f /var/lib/pgsql/data/log/postgresql-*.log
```

---

## 🔧 **Step 10: Post-Deployment Tasks**

### Configure Stripe Webhooks (Production)

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/webhooks)
2. Click **Add endpoint**
3. Enter URL: `https://prepare.fit/api/webhooks/stripe`
4. Select events: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
5. Copy **Signing Secret** and add to your `.env`:
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_xxxxx
   ```
6. Restart application

### Set Up Database Backups

```bash
# Create backup script
sudo nano /usr/local/bin/backup-preparefit.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/backups/preparefit"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR
sudo -u postgres pg_dump preparefit_db > $BACKUP_DIR/preparefit_$DATE.sql
gzip $BACKUP_DIR/preparefit_$DATE.sql

# Keep only last 7 days
find $BACKUP_DIR -name "*.gz" -mtime +7 -delete
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/backup-preparefit.sh

# Add to cron (daily at 2 AM)
sudo crontab -e
# Add line: 0 2 * * * /usr/local/bin/backup-preparefit.sh
```

### Monitor Application

```bash
# Install htop for monitoring
sudo dnf install -y htop

# Check resources
htop

# Monitor disk space
df -h

# Check application status
pm2 status  # or via sPanel Node.js Manager
```

---

## 🆘 **Troubleshooting**

### Application Won't Start

```bash
# Check logs
pm2 logs prepare-fit

# Verify .env file
cat .env

# Test database connection
psql -U preparefit_user -d preparefit_db -h localhost
```

### Database Connection Errors

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check pg_hba.conf for local connections
sudo nano /var/lib/pgsql/data/pg_hba.conf
# Ensure this line exists:
# host    all    all    127.0.0.1/32    md5

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Nginx 502 Bad Gateway

```bash
# Check if Node.js app is running
pm2 status
curl http://127.0.0.1:3000

# Check SELinux
sudo setsebool -P httpd_can_network_connect 1

# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log
```

### Port Already in Use

```bash
# Find process using port 3000
sudo lsof -i :3000

# Kill the process
sudo kill -9 <PID>

# Or change port in sPanel Node.js Manager
```

---

## 📊 **Performance Optimization**

### Enable Gzip Compression (Nginx)

```nginx
# Add to nginx.conf or site config
gzip on;
gzip_vary on;
gzip_proxied any;
gzip_comp_level 6;
gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss;
```

### Enable PM2 Cluster Mode (Optional)

```bash
# Stop current instance
pm2 stop prepare-fit

# Start in cluster mode (uses all CPU cores)
pm2 start dist/index.js -i max --name "prepare-fit"

# Save configuration
pm2 save
```

---

## 📝 **Maintenance Commands**

### Restart Application

```bash
# Via PM2
pm2 restart prepare-fit

# Via sPanel
# Node.js Manager → Your App → Restart
```

### Update Application

```bash
# Upload new code
# Extract files
# Run migrations if needed
npm run db:push

# Restart
pm2 restart prepare-fit
```

### View Logs

```bash
# Application logs
pm2 logs prepare-fit

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# PostgreSQL logs
sudo tail -f /var/lib/pgsql/data/log/postgresql-*.log
```

---

## 🎉 **Deployment Complete!**

Your PREPARE.FIT platform is now live at **https://prepare.fit**

**Default Admin Account (Development Only - Change in Production!):**
- Email: `admin@prepare.fit`
- Password: `Admin123!`

**⚠️ CRITICAL: Immediately create a new admin account and delete/disable the default one!**

---

## 📞 **Support Resources**

- **sPanel Documentation**: https://www.scalahosting.com/kb/
- **Rocky Linux Docs**: https://docs.rockylinux.org/
- **PM2 Documentation**: https://pm2.keymetrics.io/
- **PostgreSQL Docs**: https://www.postgresql.org/docs/

---

**Need Help?** Check application logs first, then consult the troubleshooting section above.
