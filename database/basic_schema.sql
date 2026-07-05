-- Create Database
CREATE DATABASE IF NOT EXISTS pharmacy_db;
USE pharmacy_db;

-- SUPPLIER Table
CREATE TABLE SUPPLIER (
    Supplier_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(100) NOT NULL,
    Contact VARCHAR(20) NOT NULL UNIQUE,
    Address VARCHAR(200) NOT NULL
);

-- MEDICINE Table
CREATE TABLE MEDICINE (
    Med_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(100) NOT NULL,
    Price DECIMAL(10, 2) NOT NULL CHECK (Price > 0),
    Stock INT NOT NULL DEFAULT 0 CHECK (Stock >= 0),
    Expiry_Date DATE NOT NULL,
    Category VARCHAR(50) NOT NULL,
    Supplier_ID INT NOT NULL,
    Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Supplier_ID) REFERENCES SUPPLIER(Supplier_ID) ON DELETE CASCADE,
    INDEX idx_expiry (Expiry_Date),
    INDEX idx_stock (Stock)
);

-- CUSTOMER Table
CREATE TABLE CUSTOMER (
    Customer_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(100) NOT NULL,
    Phone VARCHAR(20) NOT NULL UNIQUE,
    Email VARCHAR(100),
    Address VARCHAR(200),
    Password VARCHAR(255),
    Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PRESCRIPTION Table
CREATE TABLE PRESCRIPTION (
    Pres_ID INT PRIMARY KEY AUTO_INCREMENT,
    Customer_ID INT NOT NULL,
    Doctor_Name VARCHAR(100) NOT NULL,
    Date DATE NOT NULL,
    Notes TEXT,
    Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Customer_ID) REFERENCES CUSTOMER(Customer_ID) ON DELETE CASCADE
);

-- PURCHASE Table
CREATE TABLE PURCHASE (
    Purchase_ID INT PRIMARY KEY AUTO_INCREMENT,
    Supplier_ID INT NOT NULL,
    Med_ID INT NOT NULL,
    Qty INT NOT NULL CHECK (Qty > 0),
    Unit_Price DECIMAL(10, 2) NOT NULL CHECK (Unit_Price > 0),
    Total_Price DECIMAL(10, 2) NOT NULL CHECK (Total_Price > 0),
    Date DATE NOT NULL,
    Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Supplier_ID) REFERENCES SUPPLIER(Supplier_ID) ON DELETE CASCADE,
    FOREIGN KEY (Med_ID) REFERENCES MEDICINE(Med_ID) ON DELETE CASCADE
);

-- SALES Table
CREATE TABLE SALES (
    Sale_ID INT PRIMARY KEY AUTO_INCREMENT,
    Med_ID INT NOT NULL,
    Customer_ID INT NOT NULL,
    Pres_ID INT,
    Qty INT NOT NULL CHECK (Qty > 0),
    Unit_Price DECIMAL(10, 2) NOT NULL CHECK (Unit_Price > 0),
    Total_Price DECIMAL(10, 2) NOT NULL CHECK (Total_Price > 0),
    Date DATE NOT NULL,
    Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Med_ID) REFERENCES MEDICINE(Med_ID) ON DELETE CASCADE,
    FOREIGN KEY (Customer_ID) REFERENCES CUSTOMER(Customer_ID) ON DELETE CASCADE,
    FOREIGN KEY (Pres_ID) REFERENCES PRESCRIPTION(Pres_ID) ON DELETE SET NULL
);

-- USERS Table
CREATE TABLE USERS (
    User_ID INT PRIMARY KEY AUTO_INCREMENT,
    Username VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    Role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
    Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- EXPIRY_ALERTS Table
CREATE TABLE EXPIRY_ALERTS (
    Alert_ID INT PRIMARY KEY AUTO_INCREMENT,
    Med_ID INT NOT NULL,
    Expiry_Date DATE NOT NULL,
    Alert_Date DATE NOT NULL,
    Status ENUM('active', 'resolved') DEFAULT 'active',
    FOREIGN KEY (Med_ID) REFERENCES MEDICINE(Med_ID) ON DELETE CASCADE
);

-- Insert Suppliers
INSERT INTO SUPPLIER (Name, Contact, Address) VALUES
('MediCorp Pharmaceuticals', '9876543210', '123 Pharma Street, Mumbai'),
('HealthCare Supplies Ltd', '9876543211', '456 Medical Road, Delhi'),
('Global Medicines Inc', '9876543212', '789 Health Avenue, Bangalore'),
('BioPharma Solutions', '9876543213', '321 Science Park, Pune');

-- Insert Medicines
INSERT INTO MEDICINE (Name, Price, Stock, Expiry_Date, Category, Supplier_ID) VALUES
('Paracetamol 500mg', 25.00, 100, '2025-12-31', 'Pain Relief', 1),
('Amoxicillin 250mg', 150.00, 50, '2025-11-30', 'Antibiotic', 1),
('Cetirizine 10mg', 30.00, 75, '2026-01-15', 'Antihistamine', 2),
('Omeprazole 20mg', 45.00, 60, '2025-10-20', 'Antacid', 2),
('Metformin 500mg', 35.00, 80, '2026-02-28', 'Diabetes', 3),
('Atorvastatin 10mg', 120.00, 40, '2025-09-15', 'Cardiac', 3),
('Azithromycin 500mg', 200.00, 30, '2025-12-10', 'Antibiotic', 4),
('Ibuprofen 400mg', 40.00, 90, '2026-03-20', 'Pain Relief', 4);

-- Insert Customers
INSERT INTO CUSTOMER (Name, Phone, Email, Address, Password) VALUES
('Rajesh Kumar', '9123456789', 'rajesh@email.com', '101 Main Street, Mumbai', 'rajesh123'),
('Priya Sharma', '9123456790', 'priya@email.com', '202 Park Avenue, Delhi', 'priya123'),
('Amit Patel', '9123456791', 'amit@email.com', '303 Garden Road, Bangalore', 'amit123'),
('Sneha Reddy', '9123456792', 'sneha@email.com', '404 Hill Street, Hyderabad', 'sneha123');

-- Insert Prescriptions
INSERT INTO PRESCRIPTION (Customer_ID, Doctor_Name, Date, Notes) VALUES
(1, 'Dr. Ramesh Singh', '2024-01-15', 'Fever and cold'),
(2, 'Dr. Anjali Mehta', '2024-01-16', 'Allergy treatment'),
(1, 'Dr. Ramesh Singh', '2024-01-20', 'Follow-up consultation'),
(3, 'Dr. Vikram Rao', '2024-01-18', 'Diabetes management');

-- Insert Users
INSERT INTO USERS (Username, Password, Role) VALUES
('admin', 'admin123', 'admin'),
('staff1', 'staff123', 'staff'),
('staff2', 'staff456', 'staff');

-- Insert Purchases
INSERT INTO PURCHASE (Supplier_ID, Med_ID, Qty, Unit_Price, Date) VALUES
(1, 1, 200, 20.00, '2024-01-10'),
(1, 2, 100, 120.00, '2024-01-10'),
(2, 3, 150, 25.00, '2024-01-12'),
(2, 4, 100, 40.00, '2024-01-12'),
(3, 5, 120, 30.00, '2024-01-15');

-- Insert Sales
INSERT INTO SALES (Med_ID, Customer_ID, Pres_ID, Qty, Unit_Price, Date) VALUES
(1, 1, 1, 10, 25.00, '2024-01-15'),
(3, 2, 2, 5, 30.00, '2024-01-16'),
(5, 3, 4, 15, 35.00, '2024-01-18'),
(1, 1, 3, 5, 25.00, '2024-01-20'),
(4, 2, NULL, 3, 45.00, '2024-01-21');
