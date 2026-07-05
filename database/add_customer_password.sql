-- Add password field to CUSTOMER table for customer login
-- Run this script to add customer login functionality

USE pharmacy_db;

-- Add password column to CUSTOMER table
ALTER TABLE CUSTOMER ADD COLUMN Password VARCHAR(255) DEFAULT 'customer123';

-- Update existing customers with default password (phone number as password for simplicity)
UPDATE CUSTOMER SET Password = Phone WHERE Password IS NULL OR Password = 'customer123';

select * from CUSTOMER;