-- ============================================
-- SMART AI-POWERED PHARMACY MANAGEMENT - DATABASE SCHEMA
-- MySQL Database Schema
-- ============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS pharmacy_db;
USE pharmacy_db;

-- ============================================
-- TABLE CREATION
-- ============================================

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

-- EXPIRY_ALERTS Table (for logging expiry alerts)
CREATE TABLE EXPIRY_ALERTS (
    Alert_ID INT PRIMARY KEY AUTO_INCREMENT,
    Med_ID INT NOT NULL,
    Expiry_Date DATE NOT NULL,
    Alert_Date DATE NOT NULL,
    Status ENUM('active', 'resolved') DEFAULT 'active',
    FOREIGN KEY (Med_ID) REFERENCES MEDICINE(Med_ID) ON DELETE CASCADE
);

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger 1: Prevent negative stock on SALES
DELIMITER //
CREATE TRIGGER check_stock_before_sale
BEFORE INSERT ON SALES
FOR EACH ROW
BEGIN
    DECLARE current_stock INT;
    SELECT Stock INTO current_stock FROM MEDICINE WHERE Med_ID = NEW.Med_ID;
    IF current_stock < NEW.Qty THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock available';
    END IF;
END//
DELIMITER ;

-- Trigger 2: Auto-update stock after PURCHASE
DELIMITER //
CREATE TRIGGER update_stock_after_purchase
AFTER INSERT ON PURCHASE
FOR EACH ROW
BEGIN
    UPDATE MEDICINE
    SET Stock = Stock + NEW.Qty
    WHERE Med_ID = NEW.Med_ID;
END//
DELIMITER ;

-- Trigger 3: Auto-update stock after SALES
DELIMITER //
CREATE TRIGGER update_stock_after_sale
AFTER INSERT ON SALES
FOR EACH ROW
BEGIN
    UPDATE MEDICINE
    SET Stock = Stock - NEW.Qty
    WHERE Med_ID = NEW.Med_ID;
END//
DELIMITER ;

-- Trigger 4: Auto-calculate Total_Price in PURCHASE
DELIMITER //
CREATE TRIGGER calculate_purchase_total
BEFORE INSERT ON PURCHASE
FOR EACH ROW
BEGIN
    SET NEW.Total_Price = NEW.Qty * NEW.Unit_Price;
END//
DELIMITER ;

-- Trigger 5: Auto-calculate Total_Price in SALES
DELIMITER //
CREATE TRIGGER calculate_sale_total
BEFORE INSERT ON SALES
FOR EACH ROW
BEGIN
    SET NEW.Total_Price = NEW.Qty * NEW.Unit_Price;
END//
DELIMITER ;

-- Trigger 6: Create expiry alert for medicines expiring within 30 days
DELIMITER //
CREATE TRIGGER create_expiry_alert
AFTER INSERT ON MEDICINE
FOR EACH ROW
BEGIN
    IF NEW.Expiry_Date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN
        INSERT INTO EXPIRY_ALERTS (Med_ID, Expiry_Date, Alert_Date)
        VALUES (NEW.Med_ID, NEW.Expiry_Date, CURDATE());
    END IF;
END//
DELIMITER ;

-- ============================================
-- STORED PROCEDURES
-- ============================================

-- Procedure 1: Billing Procedure
DELIMITER //
CREATE PROCEDURE ProcessBilling(
    IN p_med_id INT,
    IN p_customer_id INT,
    IN p_qty INT,
    IN p_pres_id INT DEFAULT NULL
)
BEGIN
    DECLARE v_unit_price DECIMAL(10, 2);
    DECLARE v_total_price DECIMAL(10, 2);
    DECLARE v_stock INT;
    
    -- Get current price and stock
    SELECT Price, Stock INTO v_unit_price, v_stock
    FROM MEDICINE
    WHERE Med_ID = p_med_id;
    
    -- Check stock availability
    IF v_stock < p_qty THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock';
    END IF;
    
    -- Calculate total price
    SET v_total_price = v_unit_price * p_qty;
    
    -- Insert sale record
    INSERT INTO SALES (Med_ID, Customer_ID, Pres_ID, Qty, Unit_Price, Total_Price, Date)
    VALUES (p_med_id, p_customer_id, p_pres_id, p_qty, v_unit_price, v_total_price, CURDATE());
    
    -- Return sale ID and total
    SELECT LAST_INSERT_ID() AS Sale_ID, v_total_price AS Total_Price;
END//
DELIMITER ;

-- Procedure 2: Sales Report
DELIMITER //
CREATE PROCEDURE GetSalesReport(
    IN p_start_date DATE,
    IN p_end_date DATE
)
BEGIN
    SELECT 
        s.Sale_ID,
        s.Date,
        m.Name AS Medicine_Name,
        c.Name AS Customer_Name,
        s.Qty,
        s.Unit_Price,
        s.Total_Price
    FROM SALES s
    JOIN MEDICINE m ON s.Med_ID = m.Med_ID
    JOIN CUSTOMER c ON s.Customer_ID = c.Customer_ID
    WHERE s.Date BETWEEN p_start_date AND p_end_date
    ORDER BY s.Date DESC;
    
    SELECT 
        SUM(Total_Price) AS Total_Sales,
        SUM(Qty) AS Total_Quantity,
        COUNT(*) AS Total_Transactions
    FROM SALES
    WHERE Date BETWEEN p_start_date AND p_end_date;
END//
DELIMITER ;

-- Procedure 3: Purchase Report
DELIMITER //
CREATE PROCEDURE GetPurchaseReport(
    IN p_start_date DATE,
    IN p_end_date DATE
)
BEGIN
    SELECT 
        p.Purchase_ID,
        p.Date,
        m.Name AS Medicine_Name,
        s.Name AS Supplier_Name,
        p.Qty,
        p.Unit_Price,
        p.Total_Price
    FROM PURCHASE p
    JOIN MEDICINE m ON p.Med_ID = m.Med_ID
    JOIN SUPPLIER s ON p.Supplier_ID = s.Supplier_ID
    WHERE p.Date BETWEEN p_start_date AND p_end_date
    ORDER BY p.Date DESC;
    
    SELECT 
        SUM(Total_Price) AS Total_Purchases,
        SUM(Qty) AS Total_Quantity,
        COUNT(*) AS Total_Transactions
    FROM PURCHASE
    WHERE Date BETWEEN p_start_date AND p_end_date;
END//
DELIMITER ;

-- Procedure 4: Update Expiry Alerts
DELIMITER //
CREATE PROCEDURE UpdateExpiryAlerts()
BEGIN
    -- Insert new alerts for medicines expiring within 30 days
    INSERT INTO EXPIRY_ALERTS (Med_ID, Expiry_Date, Alert_Date)
    SELECT Med_ID, Expiry_Date, CURDATE()
    FROM MEDICINE
    WHERE Expiry_Date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
    AND Med_ID NOT IN (SELECT Med_ID FROM EXPIRY_ALERTS WHERE Status = 'active');
    
    -- Mark resolved alerts for expired medicines
    UPDATE EXPIRY_ALERTS
    SET Status = 'resolved'
    WHERE Status = 'active'
    AND Med_ID IN (SELECT Med_ID FROM MEDICINE WHERE Expiry_Date < CURDATE());
END//
DELIMITER ;

-- ============================================
-- VIEWS
-- ============================================

-- View 1: Expired Medicines
CREATE VIEW v_expired_medicines AS
SELECT 
    Med_ID,
    Name,
    Category,
    Stock,
    Expiry_Date,
    DATEDIFF(Expiry_Date, CURDATE()) AS Days_Expired
FROM MEDICINE
WHERE Expiry_Date < CURDATE()
ORDER BY Expiry_Date;

-- View 2: Low Stock Medicines
CREATE VIEW v_low_stock AS
SELECT 
    Med_ID,
    Name,
    Category,
    Stock,
    Price,
    Expiry_Date
FROM MEDICINE
WHERE Stock < 10
ORDER BY Stock ASC;

-- View 3: Sales Summary
CREATE VIEW v_sales_summary AS
SELECT 
    DATE_FORMAT(Date, '%Y-%m') AS Month,
    COUNT(*) AS Total_Sales,
    SUM(Qty) AS Total_Quantity,
    SUM(Total_Price) AS Total_Revenue,
    AVG(Total_Price) AS Avg_Sale_Amount
FROM SALES
GROUP BY DATE_FORMAT(Date, '%Y-%m')
ORDER BY Month DESC;

-- View 4: Medicine Stock Status
CREATE VIEW v_medicine_stock_status AS
SELECT 
    m.Med_ID,
    m.Name,
    m.Category,
    m.Stock,
    m.Price,
    m.Expiry_Date,
    s.Name AS Supplier_Name,
    CASE 
        WHEN m.Expiry_Date < CURDATE() THEN 'Expired'
        WHEN m.Expiry_Date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'Expiring Soon'
        WHEN m.Stock < 10 THEN 'Low Stock'
        ELSE 'Available'
    END AS Status
FROM MEDICINE m
JOIN SUPPLIER s ON m.Supplier_ID = s.Supplier_ID;

-- ============================================
-- SAMPLE DATA INSERTION
-- ============================================

-- Insert Suppliers
INSERT INTO SUPPLIER (Name, Contact, Address) VALUES
('MediCorp Pharmaceuticals', '9876543210', '123 Pharma Street, Mumbai'),
('HealthCare Supplies Ltd', '9876543211', '456 Medical Road, Delhi'),
('Global Medicines Inc', '9876543212', '789 Health Avenue, Bangalore'),
('BioPharma Solutions', '9876543213', '321 Science Park, Pune');

-- Insert Medicines (Using future dates for 2026 system)
INSERT INTO MEDICINE (Name, Price, Stock, Expiry_Date, Category, Supplier_ID) VALUES
('Paracetamol 500mg', 25.00, 100, '2027-12-31', 'Pain Relief', 1),
('Amoxicillin 250mg', 150.00, 50, '2027-11-30', 'Antibiotic', 1),
('Cetirizine 10mg', 30.00, 75, '2028-01-15', 'Antihistamine', 2),
('Omeprazole 20mg', 45.00, 60, '2027-10-20', 'Antacid', 2),
('Metformin 500mg', 35.00, 80, '2028-02-28', 'Diabetes', 3),
('Atorvastatin 10mg', 120.00, 40, '2027-09-15', 'Cardiac', 3),
('Azithromycin 500mg', 200.00, 30, '2027-12-10', 'Antibiotic', 4),
('Ibuprofen 400mg', 40.00, 90, '2028-03-20', 'Pain Relief', 4);

-- Insert Customers (password = phone number for simplicity)
INSERT INTO CUSTOMER (Name, Phone, Email, Address, Password) VALUES
('Rajesh Kumar', '9123456789', 'rajesh@email.com', '101 Main Street, Mumbai', '9123456789'),
('Priya Sharma', '9123456790', 'priya@email.com', '202 Park Avenue, Delhi', '9123456790'),
('Amit Patel', '9123456791', 'amit@email.com', '303 Garden Road, Bangalore', '9123456791'),
('Sneha Reddy', '9123456792', 'sneha@email.com', '404 Hill Street, Hyderabad', '9123456792');

-- Insert Prescriptions
INSERT INTO PRESCRIPTION (Customer_ID, Doctor_Name, Date, Notes) VALUES
(1, 'Dr. Ramesh Singh', '2024-01-15', 'Fever and cold'),
(2, 'Dr. Anjali Mehta', '2024-01-16', 'Allergy treatment'),
(1, 'Dr. Ramesh Singh', '2024-01-20', 'Follow-up consultation'),
(3, 'Dr. Vikram Rao', '2024-01-18', 'Diabetes management');

-- Insert Users (simple plain text passwords for easy use)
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

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_sales_date ON SALES(Date);
CREATE INDEX idx_purchase_date ON PURCHASE(Date);
CREATE INDEX idx_customer_phone ON CUSTOMER(Phone);
CREATE INDEX idx_medicine_name ON MEDICINE(Name);

-- ============================================
-- END OF SCHEMA
-- ============================================
