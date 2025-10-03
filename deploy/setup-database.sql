-- PREPARE.FIT Production Database Setup Script
-- Run this script on your PostgreSQL server to create the database and user

-- Create database
CREATE DATABASE preparefit_db;

-- Create user with secure password (CHANGE THIS PASSWORD!)
CREATE USER preparefit_user WITH ENCRYPTED PASSWORD 'CHANGE_THIS_PASSWORD_TO_SOMETHING_SECURE';

-- Grant all privileges on the database to the user
GRANT ALL PRIVILEGES ON DATABASE preparefit_db TO preparefit_user;

-- Connect to the database
\c preparefit_db

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO preparefit_user;

-- Grant table creation privileges
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO preparefit_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO preparefit_user;

-- Display success message
SELECT 'Database setup complete! Database: preparefit_db, User: preparefit_user' AS status;
