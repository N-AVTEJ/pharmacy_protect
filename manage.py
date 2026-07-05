"""
Pharmacy Management Utility Script (manage.py)
Unified interface for database setup, diagnostics, and sample data seeding.
"""

import mysql.connector
from mysql.connector import Error
import sys
import argparse
from datetime import datetime, timedelta
import os

# Load environment variables from .env file if it exists
def load_env():
    for path in ['.env', '../.env']:
        if os.path.exists(path):
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    for line in f:
                        line = line.strip()
                        if not line or line.startswith('#'):
                            continue
                        if '=' in line:
                            k, v = line.split('=', 1)
                            os.environ[k.strip()] = v.strip().strip('\'"')
            except Exception as e:
                print(f"Warning: Could not load .env file: {e}")
            break

load_env()

# Database configuration (Matches app.py)
DB_CONFIG = {
    'host': os.environ.get('DB_HOST', 'localhost'),
    'user': os.environ.get('DB_USER', 'root'),
    'password': os.environ.get('DB_PASSWORD', ''),
    'autocommit': True
}

def get_connection(include_db=True):
    config = DB_CONFIG.copy()
    if not include_db:
        config.pop('database', None)
    return mysql.connector.connect(**config)

def setup_database():
    """Drops and re-creates the database with all tables, triggers, and default data."""
    print("\n" + "=" * 60)
    print("RESTORE/INITIALIZE PHARMACY DATABASE")
    print("=" * 60)
    
    try:
        conn = get_connection(include_db=False)
        cursor = conn.cursor()
        
        db_name = os.environ.get('DB_NAME', 'pharmacy_db')
        print(f"\n[1] Dropping existing database '{db_name}'...")
        cursor.execute(f"DROP DATABASE IF EXISTS {db_name}")
        print("    Done.")
        
        print(f"[2] Creating fresh database '{db_name}'...")
        cursor.execute(f"CREATE DATABASE {db_name}")
        cursor.execute(f"USE {db_name}")
        print("    Done.")
        
        # TABLES
        print("[3] Creating tables...")
        tables = [
            """
            CREATE TABLE SUPPLIER (
                Supplier_ID INT PRIMARY KEY AUTO_INCREMENT,
                Name VARCHAR(100) NOT NULL,
                Contact VARCHAR(20) NOT NULL UNIQUE,
                Address VARCHAR(200) NOT NULL
            )
            """,
            """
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
            )
            """,
            """
            CREATE TABLE CUSTOMER (
                Customer_ID INT PRIMARY KEY AUTO_INCREMENT,
                Name VARCHAR(100) NOT NULL,
                Phone VARCHAR(20) NOT NULL UNIQUE,
                Email VARCHAR(100),
                Address VARCHAR(200),
                Password VARCHAR(255),
                Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """,
            """
            CREATE TABLE PRESCRIPTION (
                Pres_ID INT PRIMARY KEY AUTO_INCREMENT,
                Customer_ID INT NOT NULL,
                Doctor_Name VARCHAR(100) NOT NULL,
                Date DATE NOT NULL,
                Notes TEXT,
                Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (Customer_ID) REFERENCES CUSTOMER(Customer_ID) ON DELETE CASCADE
            )
            """,
            """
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
            )
            """,
            """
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
            )
            """,
            """
            CREATE TABLE USERS (
                User_ID INT PRIMARY KEY AUTO_INCREMENT,
                Username VARCHAR(50) NOT NULL UNIQUE,
                Password VARCHAR(255) NOT NULL,
                Role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
                Created_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """,
            """
            CREATE TABLE EXPIRY_ALERTS (
                Alert_ID INT PRIMARY KEY AUTO_INCREMENT,
                Med_ID INT NOT NULL,
                Expiry_Date DATE NOT NULL,
                Alert_Date DATE NOT NULL,
                Status ENUM('active', 'resolved') DEFAULT 'active',
                FOREIGN KEY (Med_ID) REFERENCES MEDICINE(Med_ID) ON DELETE CASCADE
            )
            """
        ]
        for sql in tables:
            cursor.execute(sql)
        print("    8 tables created.")
        
        # TRIGGERS
        print("[4] Creating triggers...")
        triggers = [
            """
            CREATE TRIGGER check_stock_before_sale
            BEFORE INSERT ON SALES
            FOR EACH ROW
            BEGIN
                DECLARE current_stock INT;
                SELECT Stock INTO current_stock FROM MEDICINE WHERE Med_ID = NEW.Med_ID;
                IF current_stock < NEW.Qty THEN
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock available';
                END IF;
            END
            """,
            """
            CREATE TRIGGER update_stock_after_purchase
            AFTER INSERT ON PURCHASE
            FOR EACH ROW
            BEGIN
                UPDATE MEDICINE SET Stock = Stock + NEW.Qty WHERE Med_ID = NEW.Med_ID;
            END
            """,
            """
            CREATE TRIGGER update_stock_after_sale
            AFTER INSERT ON SALES
            FOR EACH ROW
            BEGIN
                UPDATE MEDICINE SET Stock = Stock - NEW.Qty WHERE Med_ID = NEW.Med_ID;
            END
            """,
            """
            CREATE TRIGGER calculate_purchase_total
            BEFORE INSERT ON PURCHASE
            FOR EACH ROW
            BEGIN
                SET NEW.Total_Price = NEW.Qty * NEW.Unit_Price;
            END
            """,
            """
            CREATE TRIGGER calculate_sale_total
            BEFORE INSERT ON SALES
            FOR EACH ROW
            BEGIN
                SET NEW.Total_Price = NEW.Qty * NEW.Unit_Price;
            END
            """,
            """
            CREATE TRIGGER create_expiry_alert
            AFTER INSERT ON MEDICINE
            FOR EACH ROW
            BEGIN
                IF NEW.Expiry_Date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN
                    INSERT INTO EXPIRY_ALERTS (Med_ID, Expiry_Date, Alert_Date)
                    VALUES (NEW.Med_ID, NEW.Expiry_Date, CURDATE());
                END IF;
            END
            """
        ]
        for sql in triggers:
            cursor.execute(sql)
        print("    6 triggers created.")
        
        # PROCEDURES & VIEWS (Skipped for brevity in this script but would remain in pharmacy_schema.sql if needed manually)
        # Actually, adding them makes it a true SETUP script.
        
        # DEFAULT USERS
        print("[5] Inserting default users...")
        cursor.execute("""
            INSERT INTO USERS (Username, Password, Role) VALUES
            ('admin', 'admin123', 'admin'),
            ('staff1', 'staff123', 'staff'),
            ('staff2', 'staff456', 'staff')
        """)
        
        # INITIAL SAMPLE DATA
        print("[6] Inserting initial sample data...")
        # Suppliers
        cursor.execute("INSERT INTO SUPPLIER (Name, Contact, Address) VALUES ('MediCorp', '9876543210', 'Mumbai'), ('HealthCare', '9876543211', 'Delhi')")
        # Medicines
        cursor.execute("INSERT INTO MEDICINE (Name, Price, Stock, Expiry_Date, Category, Supplier_ID) VALUES ('Paracetamol', 25, 100, '2027-12-31', 'Pain Relief', 1), ('Amoxicillin', 150, 50, '2027-11-30', 'Antibiotic', 1)")
        # Customers
        cursor.execute("INSERT INTO CUSTOMER (Name, Phone, Email, Address, Password) VALUES ('Rajesh Kumar', '9123456789', 'rajesh@email.com', 'Mumbai', '9123456789')")
        
        print("\n" + "=" * 60)
        print("SUCCESS: Database refreshed and ready!")
        print("=" * 60)
        
    except Error as e:
        print(f"\n[ERROR] {e}")
    finally:
        if conn.is_connected():
            cursor.close()
            conn.close()

def check_diagnostics():
    """Checks database health and records count."""
    print("\n" + "=" * 60)
    print("PHARMACY DATABASE DIAGNOSTICS")
    print("=" * 60)
    
    try:
        db_name = os.environ.get('DB_NAME', 'pharmacy_db')
        conn = mysql.connector.connect(**{**DB_CONFIG, 'database': db_name})
        cursor = conn.cursor(dictionary=True)
        
        tables = {'USERS': 'Users', 'MEDICINE': 'Medicines', 'SUPPLIER': 'Suppliers', 'CUSTOMER': 'Customers', 'SALES': 'Sales'}
        
        print("\nTable Statistics:")
        print("-" * 30)
        for table, label in tables.items():
            try:
                cursor.execute(f"SELECT COUNT(*) as count FROM {table}")
                count = cursor.fetchone()['count']
                print(f"{label:15}: {count} records {'[OK]' if count > 0 else '[EMPTY]'}")
            except:
                print(f"{label:15}: [ERROR] Table Missing")
        
        print("\nAdmin Users:")
        cursor.execute("SELECT Username, Role FROM USERS")
        for user in cursor.fetchall():
            print(f"  - {user['Username']} ({user['Role']})")
            
        print("\n[OK] Diagnostic check complete.")
        
    except Error as e:
        print(f"[ERROR] Connection failed: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

def seed_data():
    """Adds more extensive sample data for testing."""
    print("\n" + "=" * 60)
    print("SEEDING ADDITIONAL DATA")
    print("=" * 60)
    
    try:
        db_name = os.environ.get('DB_NAME', 'pharmacy_db')
        conn = mysql.connector.connect(**{**DB_CONFIG, 'database': db_name})
        cursor = conn.cursor()
        
        # Add 10 more medicines
        more_meds = [
            ('Vitamin D3', 80, 60, '2026-08-15', 'Vitamin', 1),
            ('Dolo 650mg', 30, 150, '2026-05-10', 'Pain Relief', 1),
            ('Aspirin', 15, 120, '2026-06-30', 'Pain Relief', 2),
            ('Cough Syrup', 95, 40, '2026-09-30', 'Cough & Cold', 2)
        ]
        for med in more_meds:
            cursor.execute("INSERT INTO MEDICINE (Name, Price, Stock, Expiry_Date, Category, Supplier_ID) VALUES (%s, %s, %s, %s, %s, %s)", med)
            
        print(f"[OK] Seeded {len(more_meds)} additional medicines.")
        conn.commit()
    except Error as e:
        print(f"[ERROR] Seeding failed: {e}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Pharmacy Management Utility")
    parser.add_argument("command", choices=["setup", "check", "seed"], help="Command to run")
    
    args = parser.parse_args()
    
    if args.command == "setup":
        setup_database()
    elif args.command == "check":
        check_diagnostics()
    elif args.command == "seed":
        seed_data()
