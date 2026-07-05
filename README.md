# Smart AI-Powered Pharmacy Management

A comprehensive Database Management System for pharmacy operations built with Python Flask and MySQL.

## 🚀 Key Features

### 👤 Customer Portal
- ✅ **Secure Portal** - Dedicated login/registration for customers (phone number + password)
- ✅ **Medicine Search** - Search medicines by name and see which stores have them in stock
- ✅ **Store Discovery** - View pharmacy store locations, contact info, and available inventory
- ✅ **Expiry Alerts** - Real-time expiry information and countdowns for customers
- ✅ **Mobile Responsive** - Clean interface optimized for both desktop and mobile

### 📊 Admin & Staff Portal
- ✅ **Advanced Analytics** - Real-time dashboard with sales trends, top products, and category performance
- ✅ **Inventory Management** - Full CRUD for medicines with automatic stock tracking
- ✅ **Supplier & Customer CRM** - Management of suppliers and customer records with purchase history
- ✅ **Automated Billing** - Sequential billing process with automatic stock updates via DB triggers
- ✅ **Procurement** - Track purchases from suppliers with automatic inventory increases
- ✅ **Comprehensive Reports** - Sales, purchase, low stock, and expired medicine reports

### ⚙️ Technical Highlights
- ✅ **Database Excellence** - Normalized to 3NF with Triggers, Stored Procedures, and Views
- ✅ **Security** - Hashed passwords (SHA256), session management, and SQL injection prevention
- ✅ **Modern Frontend** - Built with Bootstrap 5 for a premium, responsive feel

---

## 📋 Prerequisites
- Python 3.8+
- MySQL 5.7+
- pip (Python package manager)

## 🛠️ Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Setup Database
The project includes a unified `manage.py` script to handle all database operations.
```bash
# This will create the database, tables, and insert default users/sample data
python manage.py setup
```

### 3. Update Configuration
1. Copy `.env.example` to `.env` in the project root:
   ```bash
   cp .env.example .env
   ```
2. Update the database credentials and Flask settings in `.env` with your local configuration:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password_here
   DB_NAME=pharmacy_db
   ```

### 4. Run the Application
```bash
cd backend
python app.py
```
Access the application at: **http://localhost:5000**

---

## 🔐 Default Credentials

### Admin/Staff Portal
- **Admin**: `admin` / `admin123`
- **Staff**: `staff1` / `staff123`

### Customer Portal
- **Default Customer**: `9123456789` / `9123456789`
*(Customers can also register new accounts via the portal)*

---

## 🔧 Management Tool (`manage.py`)

We provide a single utility script to manage the project:

- `python manage.py setup`: Full database reset and setup with initial data.
- `python manage.py check`: Diagnostic check of database connection and data counts.
- `python manage.py seed`: Insert additional sample data for extensive testing.

---

## 📁 Project Structure
```
├── backend/app.py           # Main Flask application
├── manage.py                # Unified management & setup tool
├── database/                # SQL schema files
├── templates/               # HTML UI templates
├── docs/                    # ER Diagrams and Schema documentation
├── tests/                   # Detailed test cases
└── requirements.txt         # Python dependencies
```

---

## 🎯 Key Technical Components

- **Triggers**: Handle automatic stock updates on sales/purchases and generate expiry alerts.
- **Stored Procedures**: Manage complex billing logic (`ProcessBilling`) and report generation.
- **Views**: Optimized data retrieval for expired medicines, low stock, and sales summaries.

---
**Version**: 2.1.0  
**License**: Educational Use Only
