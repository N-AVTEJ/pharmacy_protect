"""
Smart AI-Powered Pharmacy Management - Flask Backend
Main application file with all routes and database operations
"""

from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
from functools import wraps
from datetime import datetime, date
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

# Point Flask to the templates directory at project root
app = Flask(__name__, template_folder='../templates')
CORS(app, supports_credentials=True, origins=["http://localhost:3000", "http://127.0.0.1:3000"])
app.secret_key = os.environ.get('FLASK_SECRET_KEY', 'pharmacy_secret_key_2024')

app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False

# Database configuration
DB_CONFIG = {
    'host': os.environ.get('DB_HOST', 'localhost'),
    'user': os.environ.get('DB_USER', 'root'),
    'password': os.environ.get('DB_PASSWORD', ''),  # Loaded from environment variable
    'database': os.environ.get('DB_NAME', 'pharmacy_db'),
    'autocommit': True
}

def get_db_connection():
    """Create and return database connection"""
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

def login_required(f):
    """Decorator to require login (either user or customer)"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session and 'customer_id' not in session:
            return jsonify({'status': 'redirect', 'to': 'login'})
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    """Decorator to require admin role"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'status': 'redirect', 'to': 'login'})
        if session.get('role') != 'admin':
            return jsonify({'status': 'unauthorized', 'message': 'Admin access required'})
        return f(*args, **kwargs)
    return decorated_function

# ============================================
# AUTHENTICATION ROUTES
# ============================================

@app.route('/')
def index():
    """Redirect to login"""
    return jsonify({'status': 'redirect', 'to': 'login'})

@app.route('/login', methods=['GET', 'POST'])
def login():
    """User login - Simple plain text password"""
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        password = request.form.get('password', '').strip()
        
        if not username or not password:
            return jsonify({'status': 'unauthorized', 'message': 'Please enter both username and password'})
        
        conn = get_db_connection()
        if not conn:
            return jsonify({'status': 'error', 'message': 'Database connection error. Please check if MySQL is running and database credentials are correct.'})
        
        try:
            cursor = conn.cursor(dictionary=True)
            # Simple password check - no hashing
            cursor.execute(
                "SELECT User_ID, Username, Role FROM USERS WHERE Username = %s AND Password = %s",
                (username, password)
            )
            user = cursor.fetchone()
            cursor.close()
            conn.close()
            
            if user:
                session['user_id'] = user['User_ID']
                session['username'] = user['Username']
                session['role'] = user['Role']
                flash('Login successful!', 'success')
                return jsonify({'status': 'redirect', 'to': 'dashboard'})
            else:
                # Check if username exists (for better error message)
                conn2 = get_db_connection()
                if conn2:
                    cursor2 = conn2.cursor()
                    cursor2.execute("SELECT Username FROM USERS WHERE Username = %s", (username,))
                    user_exists = cursor2.fetchone()
                    cursor2.close()
                    conn2.close()
                    
                    if user_exists:
                        return jsonify({'status': 'unauthorized', 'message': 'Invalid password. Please check your password.'})
                    else:
                        return jsonify({'status': 'unauthorized', 'message': 'Invalid username. User does not exist. Try: admin/admin123 or staff1/staff123'})
                else:
                    return jsonify({'status': 'unauthorized', 'message': 'Invalid username or password'})
        except Error as e:
            if conn:
                conn.close()
            return jsonify({'status': 'error', 'message': f'Database error: {str(e)}'})
    
    return jsonify({'status': 'unauthorized', 'message': 'Please provide credentials'})

@app.route('/register', methods=['GET', 'POST'])
def register():
    """User registration - Simple plain text password"""
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        role = request.form.get('role', 'staff')
        
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor()
            try:
                # Check if username already exists
                cursor.execute("SELECT Username FROM USERS WHERE Username = %s", (username,))
                if cursor.fetchone():
                    flash('Username already exists!', 'error')
                    cursor.close()
                    conn.close()
                    return jsonify({'status': 'redirect', 'to': 'login'})
                
                # Insert new user
                cursor.execute(
                    "INSERT INTO USERS (Username, Password, Role) VALUES (%s, %s, %s)",
                    (username, password, role)
                )
                conn.commit()
                flash('Registration successful! Please login.', 'success')
                cursor.close()
                conn.close()
                return jsonify({'status': 'redirect', 'to': 'login'})
            except Error as e:
                flash(f'Registration error: {str(e)}', 'error')
                cursor.close()
                conn.close()
        else:
            flash('Database connection error', 'error')
    
    return jsonify({'status': 'redirect', 'to': 'login'})

@app.route('/customer/login', methods=['GET', 'POST'])
def customer_login():
    """Customer login - Simple plain text password"""
    if request.method == 'POST':
        phone = request.form.get('phone')
        password = request.form.get('password')
        
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor(dictionary=True)
            # Check customer login using phone and password
            cursor.execute(
                "SELECT Customer_ID, Name, Phone, Email FROM CUSTOMER WHERE Phone = %s AND Password = %s",
                (phone, password)
            )
            customer = cursor.fetchone()
            cursor.close()
            conn.close()
            
            if customer:
                session['customer_id'] = customer['Customer_ID']
                session['customer_name'] = customer['Name']
                session['customer_phone'] = customer['Phone']
                session['user_type'] = 'customer'
                flash('Login successful!', 'success')
                return jsonify({'status': 'redirect', 'to': 'customer_dashboard'})
            else:
                return jsonify({'status': 'unauthorized', 'message': 'Invalid phone number or password'})
        else:
            return jsonify({'status': 'error', 'message': 'Database connection error'})
    
    return jsonify({'status': 'unauthorized', 'message': 'Please provide credentials'})

@app.route('/customer/register', methods=['GET', 'POST'])
def customer_register():
    """Customer registration"""
    if request.method == 'POST':
        name = request.form.get('name')
        phone = request.form.get('phone')
        email = request.form.get('email')
        address = request.form.get('address')
        password = request.form.get('password')
        
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor()
            try:
                # Check if phone already exists
                cursor.execute("SELECT Phone FROM CUSTOMER WHERE Phone = %s", (phone,))
                if cursor.fetchone():
                    cursor.close()
                    conn.close()
                    return jsonify({'status': 'unauthorized', 'message': 'Phone number already registered!'})
                
                # Insert new customer
                cursor.execute(
                    "INSERT INTO CUSTOMER (Name, Phone, Email, Address, Password) VALUES (%s, %s, %s, %s, %s)",
                    (name, phone, email, address, password)
                )
                conn.commit()
                cursor.close()
                conn.close()
                return jsonify({'status': 'success', 'message': 'Registration successful! Please login.'})
            except Error as e:
                cursor.close()
                conn.close()
                return jsonify({'status': 'error', 'message': f'Registration error: {str(e)}'})
        else:
            return jsonify({'status': 'error', 'message': 'Database connection error'})
    
    return jsonify({'status': 'unauthorized', 'message': 'Please provide credentials'})

@app.route('/customer/prescriptions')
@login_required
def get_customer_prescriptions():
    """Get prescriptions for the logged-in customer"""
    customer_id = session.get('customer_id')
    if not customer_id:
        return jsonify({'prescriptions': []})
        
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection error'})
    
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM PRESCRIPTION WHERE Customer_ID = %s ORDER BY Date DESC", (customer_id,))
    prescriptions = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return jsonify({'prescriptions': prescriptions})


@app.route('/logout')
def logout():
    """User logout"""
    session.clear()
    flash('Logged out successfully', 'success')
    return jsonify({'status': 'redirect', 'to': 'login'})

# ============================================
# DASHBOARD
# ============================================

@app.route('/dashboard')
@login_required
def dashboard():
    """Main dashboard with enhanced analytics"""
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return jsonify({'stats': stats, 'recent_sales': recent_sales, 'expiring_soon': expiring_soon, 'top_medicines': top_medicines, 'top_customers': top_customers, 'sales_by_category': sales_by_category, 'daily_sales': daily_sales})
    
    cursor = conn.cursor(dictionary=True)
    
    # Get statistics
    stats = {}
    
    # Total medicines
    cursor.execute("SELECT COUNT(*) as count FROM MEDICINE")
    stats['total_medicines'] = cursor.fetchone()['count']
    
    # Low stock medicines
    cursor.execute("SELECT COUNT(*) as count FROM MEDICINE WHERE Stock < 10")
    stats['low_stock'] = cursor.fetchone()['count']
    
    # Expired medicines
    cursor.execute("SELECT COUNT(*) as count FROM MEDICINE WHERE Expiry_Date < CURDATE()")
    stats['expired'] = cursor.fetchone()['count']
    
    # Total customers
    cursor.execute("SELECT COUNT(*) as count FROM CUSTOMER")
    stats['total_customers'] = cursor.fetchone()['count']
    
    # Total suppliers
    cursor.execute("SELECT COUNT(*) as count FROM SUPPLIER")
    stats['total_suppliers'] = cursor.fetchone()['count']
    
    # Today's sales
    cursor.execute("SELECT COALESCE(SUM(Total_Price), 0) as total FROM SALES WHERE Date = CURDATE()")
    stats['today_sales'] = cursor.fetchone()['total']
    
    # This week's sales
    cursor.execute("SELECT COALESCE(SUM(Total_Price), 0) as total FROM SALES WHERE Date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)")
    stats['week_sales'] = cursor.fetchone()['total']
    
    # This month's sales
    cursor.execute("SELECT COALESCE(SUM(Total_Price), 0) as total FROM SALES WHERE MONTH(Date) = MONTH(CURDATE()) AND YEAR(Date) = YEAR(CURDATE())")
    stats['month_sales'] = cursor.fetchone()['total']
    
    # Total inventory value
    cursor.execute("SELECT COALESCE(SUM(Price * Stock), 0) as total FROM MEDICINE")
    stats['inventory_value'] = cursor.fetchone()['total']
    
    # Top selling medicines (last 30 days)
    cursor.execute("""
        SELECT m.Name, SUM(s.Qty) as Total_Qty, SUM(s.Total_Price) as Total_Revenue
        FROM SALES s
        JOIN MEDICINE m ON s.Med_ID = m.Med_ID
        WHERE s.Date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY m.Med_ID, m.Name
        ORDER BY Total_Qty DESC
        LIMIT 5
    """)
    top_medicines = cursor.fetchall()
    
    # Top customers (last 30 days)
    cursor.execute("""
        SELECT c.Name, COUNT(s.Sale_ID) as Purchase_Count, SUM(s.Total_Price) as Total_Spent
        FROM SALES s
        JOIN CUSTOMER c ON s.Customer_ID = c.Customer_ID
        WHERE s.Date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY c.Customer_ID, c.Name
        ORDER BY Total_Spent DESC
        LIMIT 5
    """)
    top_customers = cursor.fetchall()
    
    # Sales by category (last 30 days)
    cursor.execute("""
        SELECT m.Category, SUM(s.Total_Price) as Revenue, SUM(s.Qty) as Quantity
        FROM SALES s
        JOIN MEDICINE m ON s.Med_ID = m.Med_ID
        WHERE s.Date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY m.Category
        ORDER BY Revenue DESC
    """)
    sales_by_category = cursor.fetchall()
    
    # Recent sales
    cursor.execute("""
        SELECT s.Sale_ID, m.Name as Medicine, c.Name as Customer, s.Qty, s.Total_Price, s.Date
        FROM SALES s
        JOIN MEDICINE m ON s.Med_ID = m.Med_ID
        JOIN CUSTOMER c ON s.Customer_ID = c.Customer_ID
        ORDER BY s.Date DESC, s.Sale_ID DESC
        LIMIT 10
    """)
    recent_sales = cursor.fetchall()
    
    # Expiring soon medicines
    cursor.execute("""
        SELECT Name, Expiry_Date, Stock, DATEDIFF(Expiry_Date, CURDATE()) as Days_Left
        FROM MEDICINE
        WHERE Expiry_Date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
        AND Expiry_Date >= CURDATE()
        ORDER BY Expiry_Date
        LIMIT 10
    """)
    expiring_soon = cursor.fetchall()
    
    # Daily sales for last 7 days (for chart)
    cursor.execute("""
        SELECT Date, COALESCE(SUM(Total_Price), 0) as Daily_Sales, COUNT(*) as Transaction_Count
        FROM SALES
        WHERE Date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        GROUP BY Date
        ORDER BY Date
    """)
    daily_sales = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return jsonify({'stats': stats, 'recent_sales': recent_sales, 'expiring_soon': expiring_soon, 'top_medicines': top_medicines, 'top_customers': top_customers, 'sales_by_category': sales_by_category, 'daily_sales': daily_sales})

# ============================================
# MEDICINE MANAGEMENT
# ============================================

@app.route('/medicines')
@login_required
def medicines():
    """List all medicines with search and filter"""
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return jsonify({'medicines': medicines, 'categories': categories})
    
    cursor = conn.cursor(dictionary=True)
    
    # Get all categories for filter dropdown
    cursor.execute("SELECT DISTINCT Category FROM MEDICINE ORDER BY Category")
    categories = [row['Category'] for row in cursor.fetchall()]
    
    # Get filter parameters
    search_query = request.args.get('search', '').strip()
    category_filter = request.args.get('category', '')
    stock_filter = request.args.get('stock_filter', '')
    
    # Build query
    query = """
        SELECT m.*, s.Name as Supplier_Name,
               DATEDIFF(m.Expiry_Date, CURDATE()) as Days_Until_Expiry
        FROM MEDICINE m
        JOIN SUPPLIER s ON m.Supplier_ID = s.Supplier_ID
        WHERE 1=1
    """
    params = []
    
    if search_query:
        query += " AND m.Name LIKE %s"
        params.append(f'%{search_query}%')
    
    if category_filter:
        query += " AND m.Category = %s"
        params.append(category_filter)
    
    if stock_filter == 'low':
        query += " AND m.Stock < 10 AND m.Stock > 0"
    elif stock_filter == 'out':
        query += " AND m.Stock = 0"
    elif stock_filter == 'expiring':
        query += " AND m.Expiry_Date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) AND m.Expiry_Date >= CURDATE()"
    
    query += " ORDER BY m.Name"
    
    cursor.execute(query, tuple(params))
    medicines = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return jsonify({'medicines': medicines, 'categories': categories})

@app.route('/medicines/add', methods=['GET', 'POST'])
@login_required
def add_medicine():
    """Add new medicine"""
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        price = float(request.form.get('price'))
        stock = int(request.form.get('stock'))
        expiry_date = request.form.get('expiry_date')
        category = request.form.get('category')
        supplier_id = int(request.form.get('supplier_id'))
        
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor(dictionary=True)
            try:
                # Check for duplicate medicine by name (case-insensitive)
                cursor.execute(
                    "SELECT Med_ID FROM MEDICINE WHERE LOWER(Name) = LOWER(%s)",
                    (name,)
                )
                existing = cursor.fetchone()
                if existing:
                    flash('A medicine with this name already exists. Please edit the existing record instead of adding a duplicate.', 'error')
                    cursor.close()
                    conn.close()
                    return jsonify({'status': 'success', 'redirect': '/medicines'})

                # Insert new medicine
                cursor.execute("""
                    INSERT INTO MEDICINE (Name, Price, Stock, Expiry_Date, Category, Supplier_ID)
                    VALUES (%s, %s, %s, %s, %s, %s)
                """, (name, price, stock, expiry_date, category, supplier_id))
                conn.commit()
                flash('Medicine added successfully', 'success')
                cursor.close()
                conn.close()
                return jsonify({'status': 'success', 'redirect': '/medicines'})
            except Error as e:
                flash(f'Error adding medicine: {str(e)}', 'error')
                cursor.close()
                conn.close()
        else:
            flash('Database connection error', 'error')
    
    # Get suppliers for dropdown
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT Supplier_ID, Name FROM SUPPLIER ORDER BY Name")
    suppliers = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return render_template('add_medicine.html', suppliers=suppliers)

@app.route('/medicines/edit/<int:med_id>', methods=['GET', 'POST'])
@login_required
def edit_medicine(med_id):
    """Edit medicine"""
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return jsonify({'status': 'success', 'redirect': '/medicines'})
    
    cursor = conn.cursor(dictionary=True)
    
    if request.method == 'POST':
        name = request.form.get('name')
        price = float(request.form.get('price'))
        stock = int(request.form.get('stock'))
        expiry_date = request.form.get('expiry_date')
        category = request.form.get('category')
        supplier_id = int(request.form.get('supplier_id'))
        
        try:
            cursor.execute("""
                UPDATE MEDICINE
                SET Name = %s, Price = %s, Stock = %s, Expiry_Date = %s, Category = %s, Supplier_ID = %s
                WHERE Med_ID = %s
            """, (name, price, stock, expiry_date, category, supplier_id, med_id))
            conn.commit()
            flash('Medicine updated successfully', 'success')
            cursor.close()
            conn.close()
            return jsonify({'status': 'success', 'redirect': '/medicines'})
        except Error as e:
            flash(f'Error updating medicine: {str(e)}', 'error')
    
    # Get medicine details
    cursor.execute("SELECT * FROM MEDICINE WHERE Med_ID = %s", (med_id,))
    medicine = cursor.fetchone()
    
    # Get suppliers
    cursor.execute("SELECT Supplier_ID, Name FROM SUPPLIER ORDER BY Name")
    suppliers = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return render_template('edit_medicine.html', medicine=medicine, suppliers=suppliers)

@app.route('/medicines/delete/<int:med_id>')
@admin_required
def delete_medicine(med_id):
    """Delete medicine"""
    conn = get_db_connection()
    if conn:
        cursor = conn.cursor()
        try:
            cursor.execute("DELETE FROM MEDICINE WHERE Med_ID = %s", (med_id,))
            conn.commit()
            flash('Medicine deleted successfully', 'success')
        except Error as e:
            flash(f'Error deleting medicine: {str(e)}', 'error')
        cursor.close()
        conn.close()
    return jsonify({'status': 'success', 'redirect': '/medicines'})

# ============================================
# SUPPLIER MANAGEMENT
# ============================================

@app.route('/suppliers')
@login_required
def suppliers():
    """List all suppliers"""
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return render_template('suppliers.html', suppliers=[])
    
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM SUPPLIER ORDER BY Name")
    suppliers_list = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return jsonify({'suppliers': suppliers_list})

@app.route('/suppliers/add', methods=['GET', 'POST'])
@login_required
def add_supplier():
    """Add new supplier"""
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        contact = request.form.get('contact', '').strip()
        address = request.form.get('address', '').strip()
        
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor(dictionary=True)
            try:
                # Check for duplicate supplier by name (case-insensitive)
                cursor.execute(
                    "SELECT Supplier_ID FROM SUPPLIER WHERE LOWER(Name) = LOWER(%s)",
                    (name,)
                )
                existing = cursor.fetchone()
                if existing:
                    flash('A supplier with this name already exists. Please edit the existing supplier instead of adding a duplicate.', 'error')
                    cursor.close()
                    conn.close()
                    return jsonify({'status': 'redirect', 'to': 'suppliers'})

                # Insert new supplier
                cursor.execute("""
                    INSERT INTO SUPPLIER (Name, Contact, Address)
                    VALUES (%s, %s, %s)
                """, (name, contact, address))
                conn.commit()
                flash('Supplier added successfully', 'success')
                cursor.close()
                conn.close()
                return jsonify({'status': 'redirect', 'to': 'suppliers'})
            except Error as e:
                flash(f'Error adding supplier: {str(e)}', 'error')
                cursor.close()
                conn.close()
        else:
            flash('Database connection error', 'error')
    
    return render_template('add_supplier.html')

# ============================================
# CUSTOMER MANAGEMENT
# ============================================

@app.route('/customers')
@login_required
def customers():
    """List all customers"""
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return jsonify({'error': 'Database connection error'})
    
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM CUSTOMER ORDER BY Name")
    customers_list = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return jsonify({'customers': customers_list})

@app.route('/customers/add', methods=['GET', 'POST'])
@login_required
def add_customer():
    """Add new customer"""
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        phone = request.form.get('phone', '').strip()
        email = request.form.get('email', '').strip()
        address = request.form.get('address', '').strip()
        
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor(dictionary=True)
            try:
                # Check for duplicate customer by phone number
                cursor.execute(
                    "SELECT Customer_ID FROM CUSTOMER WHERE Phone = %s",
                    (phone,)
                )
                existing = cursor.fetchone()
                if existing:
                    flash('A customer with this phone number already exists. Please update the existing customer instead of adding a duplicate.', 'error')
                    cursor.close()
                    conn.close()
                    return jsonify({'status': 'redirect', 'to': 'customers'})

                # Insert new customer
                cursor.execute("""
                    INSERT INTO CUSTOMER (Name, Phone, Email, Address)
                    VALUES (%s, %s, %s, %s)
                """, (name, phone, email, address))
                conn.commit()
                flash('Customer added successfully', 'success')
                cursor.close()
                conn.close()
                return jsonify({'status': 'redirect', 'to': 'customers'})
            except Error as e:
                flash(f'Error adding customer: {str(e)}', 'error')
                cursor.close()
                conn.close()
        else:
            flash('Database connection error', 'error')
    
    return render_template('add_customer.html')

# ============================================
# SALES & BILLING
# ============================================

@app.route('/sales')
@login_required
def sales():
    """List all sales"""
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return jsonify({'error': 'Database connection error'})
    
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT s.*, m.Name as Medicine_Name, c.Name as Customer_Name
        FROM SALES s
        JOIN MEDICINE m ON s.Med_ID = m.Med_ID
        JOIN CUSTOMER c ON s.Customer_ID = c.Customer_ID
        ORDER BY s.Date DESC, s.Sale_ID DESC
    """)
    sales_list = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return jsonify({'sales': sales_list})

@app.route('/sales/billing', methods=['GET', 'POST'])
@login_required
def billing():
    """Process billing"""
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return jsonify({'status': 'redirect', 'to': 'sales'})
    
    if request.method == 'POST':
        med_id = int(request.form.get('med_id'))
        customer_id = int(request.form.get('customer_id'))
        qty = int(request.form.get('qty'))
        pres_id = request.form.get('pres_id') or None
        
        cursor = conn.cursor()
        try:
            # Use stored procedure for billing
            cursor.callproc('ProcessBilling', (med_id, customer_id, qty, pres_id))
            result = cursor.stored_results()
            for r in result:
                sale_info = r.fetchone()
                flash(f'Billing successful! Sale ID: {sale_info[0]}, Total: ₹{sale_info[1]}', 'success')
            conn.commit()
        except Error as e:
            flash(f'Billing error: {str(e)}', 'error')
        cursor.close()
        conn.close()
        return jsonify({'status': 'redirect', 'to': 'sales'})
    
    # Get medicines and customers for dropdowns
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT Med_ID, Name, Stock, Price FROM MEDICINE WHERE Stock > 0 ORDER BY Name")
    medicines = cursor.fetchall()
    
    cursor.execute("SELECT Customer_ID, Name FROM CUSTOMER ORDER BY Name")
    customers = cursor.fetchall()
    
    cursor.execute("SELECT Pres_ID, Customer_ID, Doctor_Name, Date FROM PRESCRIPTION ORDER BY Date DESC")
    prescriptions = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return jsonify({'medicines': medicines, 'customers': customers, 'prescriptions': prescriptions})

# ============================================
# PURCHASE MANAGEMENT
# ============================================

@app.route('/purchase')
@login_required
def purchase():
    """List all purchases"""
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return jsonify({'error': 'Database connection error'})
    
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT p.*, m.Name as Medicine_Name, s.Name as Supplier_Name
        FROM PURCHASE p
        JOIN MEDICINE m ON p.Med_ID = m.Med_ID
        JOIN SUPPLIER s ON p.Supplier_ID = s.Supplier_ID
        ORDER BY p.Date DESC, p.Purchase_ID DESC
    """)
    purchases_list = cursor.fetchall()
    cursor.close()
    conn.close()
    
    return jsonify({'purchases': purchases_list})

@app.route('/purchase/add', methods=['GET', 'POST'])
@login_required
def add_purchase():
    """Add new purchase"""
    if request.method == 'POST':
        supplier_id = int(request.form.get('supplier_id'))
        med_id = int(request.form.get('med_id'))
        qty = int(request.form.get('qty'))
        unit_price = float(request.form.get('unit_price'))
        purchase_date = request.form.get('date')
        
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor()
            try:
                cursor.execute("""
                    INSERT INTO PURCHASE (Supplier_ID, Med_ID, Qty, Unit_Price, Date)
                    VALUES (%s, %s, %s, %s, %s)
                """, (supplier_id, med_id, qty, unit_price, purchase_date))
                conn.commit()
                flash('Purchase recorded successfully', 'success')
                cursor.close()
                conn.close()
                return jsonify({'status': 'redirect', 'to': 'purchase'})
            except Error as e:
                flash(f'Error recording purchase: {str(e)}', 'error')
                cursor.close()
                conn.close()
        else:
            flash('Database connection error', 'error')
    
    # Get suppliers and medicines
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT Supplier_ID, Name FROM SUPPLIER ORDER BY Name")
    suppliers = cursor.fetchall()
    
    cursor.execute("SELECT Med_ID, Name FROM MEDICINE ORDER BY Name")
    medicines = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return render_template('add_purchase.html', suppliers=suppliers, medicines=medicines, today=date.today().isoformat())

# ============================================
# REPORTS
# ============================================

@app.route('/analytics')
@login_required
def analytics():
    """Analytics and insights page"""
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return render_template('analytics.html', data={})
    
    cursor = conn.cursor(dictionary=True)
    
    analytics_data = {}
    
    # Monthly sales trend (last 6 months)
    cursor.execute("""
        SELECT DATE_FORMAT(Date, '%Y-%m') as Month, 
               SUM(Total_Price) as Revenue,
               COUNT(*) as Transactions,
               SUM(Qty) as Total_Qty
        FROM SALES
        WHERE Date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
        GROUP BY DATE_FORMAT(Date, '%Y-%m')
        ORDER BY Month
    """)
    analytics_data['monthly_trend'] = cursor.fetchall()
    
    # Category performance
    cursor.execute("""
        SELECT m.Category,
               COUNT(DISTINCT s.Sale_ID) as Sales_Count,
               SUM(s.Total_Price) as Revenue,
               SUM(s.Qty) as Quantity_Sold,
               AVG(s.Total_Price) as Avg_Sale_Amount
        FROM SALES s
        JOIN MEDICINE m ON s.Med_ID = m.Med_ID
        WHERE s.Date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY m.Category
        ORDER BY Revenue DESC
    """)
    analytics_data['category_performance'] = cursor.fetchall()
    
    # Supplier performance
    cursor.execute("""
        SELECT s.Name as Supplier_Name,
               COUNT(DISTINCT m.Med_ID) as Medicine_Count,
               SUM(m.Stock * m.Price) as Inventory_Value,
               COUNT(DISTINCT p.Purchase_ID) as Purchase_Count,
               SUM(p.Total_Price) as Purchase_Value
        FROM SUPPLIER s
        LEFT JOIN MEDICINE m ON s.Supplier_ID = m.Supplier_ID
        LEFT JOIN PURCHASE p ON s.Supplier_ID = p.Supplier_ID
        GROUP BY s.Supplier_ID, s.Name
        ORDER BY Inventory_Value DESC
    """)
    analytics_data['supplier_performance'] = cursor.fetchall()
    
    # Customer segmentation
    cursor.execute("""
        SELECT 
            CASE 
                WHEN Total_Spent >= 1000 THEN 'Premium'
                WHEN Total_Spent >= 500 THEN 'Regular'
                ELSE 'Occasional'
            END as Segment,
            COUNT(*) as Customer_Count,
            SUM(Total_Spent) as Total_Revenue,
            AVG(Total_Spent) as Avg_Spending
        FROM (
            SELECT c.Customer_ID, COALESCE(SUM(s.Total_Price), 0) as Total_Spent
            FROM CUSTOMER c
            LEFT JOIN SALES s ON c.Customer_ID = s.Customer_ID
            GROUP BY c.Customer_ID
        ) as customer_stats
        GROUP BY Segment
        ORDER BY Total_Revenue DESC
    """)
    analytics_data['customer_segments'] = cursor.fetchall()
    
    # Stock analysis
    cursor.execute("""
        SELECT 
            CASE 
                WHEN Stock = 0 THEN 'Out of Stock'
                WHEN Stock < 10 THEN 'Low Stock'
                WHEN Stock < 50 THEN 'Medium Stock'
                ELSE 'High Stock'
            END as Stock_Status,
            COUNT(*) as Medicine_Count,
            SUM(Stock * Price) as Value
        FROM MEDICINE
        WHERE Expiry_Date >= CURDATE()
        GROUP BY Stock_Status
        ORDER BY Value DESC
    """)
    analytics_data['stock_analysis'] = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return render_template('analytics.html', data=analytics_data)

@app.route('/reports')
@login_required
def reports():
    """Reports page"""
    return render_template('reports.html')

@app.route('/reports/sales', methods=['POST'])
@login_required
def sales_report():
    """Generate sales report"""
    start_date = request.form.get('start_date')
    end_date = request.form.get('end_date')
    
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return jsonify({'status': 'redirect', 'to': 'reports'})
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.callproc('GetSalesReport', (start_date, end_date))
        results = []
        for result in cursor.stored_results():
            results.append(result.fetchall())
        
        # Handle stored procedure results - first result set is sales data, second is summary
        sales_data = results[0] if len(results) > 0 and results[0] else []
        summary = {}
        if len(results) > 1 and len(results[1]) > 0:
            summary = results[1][0]
        else:
            # Default summary if no data
            summary = {
                'Total_Sales': 0,
                'Total_Quantity': 0,
                'Total_Transactions': 0
            }
        
        cursor.close()
        conn.close()
        
        return render_template('sales_report.html', 
                             sales_data=sales_data, 
                             summary=summary,
                             start_date=start_date,
                             end_date=end_date)
    except Error as e:
        flash(f'Error generating report: {str(e)}', 'error')
        cursor.close()
        conn.close()
        return jsonify({'status': 'redirect', 'to': 'reports'})

@app.route('/reports/purchase', methods=['POST'])
@login_required
def purchase_report():
    """Generate purchase report"""
    start_date = request.form.get('start_date')
    end_date = request.form.get('end_date')
    
    conn = get_db_connection()
    if not conn:
        flash('Database connection error', 'error')
        return jsonify({'status': 'redirect', 'to': 'reports'})
    
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.callproc('GetPurchaseReport', (start_date, end_date))
        results = []
        for result in cursor.stored_results():
            results.append(result.fetchall())
        
        # Handle stored procedure results - first result set is purchase data, second is summary
        purchase_data = results[0] if len(results) > 0 and results[0] else []
        summary = {}
        if len(results) > 1 and len(results[1]) > 0:
            summary = results[1][0]
        else:
            # Default summary if no data
            summary = {
                'Total_Purchases': 0,
                'Total_Quantity': 0,
                'Total_Transactions': 0
            }
        
        cursor.close()
        conn.close()
        
        return render_template('purchase_report.html', 
                             purchase_data=purchase_data, 
                             summary=summary,
                             start_date=start_date,
                             end_date=end_date)
    except Error as e:
        flash(f'Error generating report: {str(e)}', 'error')
        cursor.close()
        conn.close()
        return jsonify({'status': 'redirect', 'to': 'reports'})

@app.route('/reports/expired')
@login_required
def expired_medicines():
    """View expired medicines"""
    conn = get_db_connection()
    if not conn:
        flash('Unable to connect to database. Please check your database connection.', 'error')
        return jsonify({'status': 'redirect', 'to': 'reports'})
    
    expired = []
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Query expired medicines directly from MEDICINE table
        cursor.execute("""
            SELECT 
                Med_ID,
                Name,
                Category,
                Stock,
                Expiry_Date,
                DATEDIFF(CURDATE(), Expiry_Date) AS Days_Expired
            FROM MEDICINE
            WHERE Expiry_Date < CURDATE()
            ORDER BY Expiry_Date DESC
        """)
        expired = cursor.fetchall() or []
        
    except Error as e:
        # Log error but show user-friendly message
        print(f"Database error in expired_medicines: {str(e)}")
        flash('Unable to retrieve expired medicines. Please try again later.', 'error')
        expired = []
    except Exception as e:
        # Catch any other unexpected errors
        print(f"Unexpected error in expired_medicines: {str(e)}")
        flash('An unexpected error occurred. Please contact support if this persists.', 'error')
        expired = []
    finally:
        cursor.close()
        conn.close()
    
    return render_template('expired_medicines.html', expired=expired)

@app.route('/reports/low_stock')
@login_required
def low_stock():
    """View low stock medicines"""
    conn = get_db_connection()
    if not conn:
        flash('Unable to connect to database. Please check your database connection.', 'error')
        return jsonify({'status': 'redirect', 'to': 'reports'})
    
    low_stock_meds = []
    cursor = conn.cursor(dictionary=True)
    
    try:
        # Query low stock medicines directly from MEDICINE table
        cursor.execute("""
            SELECT 
                Med_ID,
                Name,
                Category,
                Stock,
                Price,
                Expiry_Date,
                DATEDIFF(Expiry_Date, CURDATE()) AS Days_Until_Expiry
            FROM MEDICINE
            WHERE Stock < 10
            ORDER BY Stock ASC
        """)
        low_stock_meds = cursor.fetchall() or []
        
    except Error as e:
        # Log error but show user-friendly message
        print(f"Database error in low_stock: {str(e)}")
        flash('Unable to retrieve low stock medicines. Please try again later.', 'error')
        low_stock_meds = []
    except Exception as e:
        # Catch any other unexpected errors
        print(f"Unexpected error in low_stock: {str(e)}")
        flash('An unexpected error occurred. Please contact support if this persists.', 'error')
        low_stock_meds = []
    finally:
        cursor.close()
        conn.close()
    
    return render_template('low_stock.html', medicines=low_stock_meds)

# ============================================
# CUSTOMER ROUTES
# ============================================

@app.route('/customer/dashboard')
def customer_dashboard():
    """Customer dashboard"""
    if 'customer_id' not in session:
        flash('Please login first', 'error')
        return jsonify({'status': 'redirect', 'to': 'customer_login'})
    
    return render_template('customer_dashboard.html')

@app.route('/customer/search', methods=['GET', 'POST'])
def customer_search():
    """Customer medicine search"""
    if 'customer_id' not in session:
        flash('Please login first', 'error')
        return jsonify({'status': 'redirect', 'to': 'customer_login'})
    
    medicines = []
    search_query = ""
    
    if request.method == 'POST':
        search_query = request.form.get('search', '').strip()
        
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor(dictionary=True)
            # Search medicines by name (case insensitive)
            cursor.execute("""
                SELECT m.Med_ID, m.Name, m.Price, m.Stock, m.Category, m.Expiry_Date,
                       m.Description, m.Symptoms,
                       s.Name as Supplier_Name, s.Address as Supplier_Address, s.Contact as Supplier_Contact,
                       DATEDIFF(m.Expiry_Date, CURDATE()) as Days_Until_Expiry,
                       CASE 
                           WHEN m.Expiry_Date < CURDATE() THEN 'Expired'
                           WHEN DATEDIFF(m.Expiry_Date, CURDATE()) <= 30 THEN 'Expiring Soon'
                           ELSE 'Valid'
                       END as Expiry_Status
                FROM MEDICINE m
                JOIN SUPPLIER s ON m.Supplier_ID = s.Supplier_ID
                WHERE (m.Name LIKE %s OR m.Symptoms LIKE %s OR m.Description LIKE %s)
                AND m.Stock > 0 AND m.Expiry_Date >= CURDATE()
                ORDER BY m.Name
            """, (f'%{search_query}%', f'%{search_query}%', f'%{search_query}%'))
            medicines = cursor.fetchall()
            cursor.close()
            conn.close()
    
    return render_template('customer_search.html', medicines=medicines, search_query=search_query)

@app.route('/customer/browse')
def customer_browse():
    """Browse all available medicines"""
    if 'customer_id' not in session:
        flash('Please login first', 'error')
        return jsonify({'status': 'redirect', 'to': 'customer_login'})
    
    conn = get_db_connection()
    medicines = []
    categories = []
    
    if conn:
        cursor = conn.cursor(dictionary=True)
        
        # Get all categories
        cursor.execute("SELECT DISTINCT Category FROM MEDICINE ORDER BY Category")
        categories = [row['Category'] for row in cursor.fetchall()]
        
        # Get filter parameters
        category_filter = request.args.get('category', '')
        search_query = request.args.get('search', '').strip()
        
        # Build query
        query = """
            SELECT m.Med_ID, m.Name, m.Price, m.Stock, m.Category, m.Expiry_Date,
                   s.Name as Supplier_Name, s.Address as Supplier_Address, s.Contact as Supplier_Contact,
                   DATEDIFF(m.Expiry_Date, CURDATE()) as Days_Until_Expiry
            FROM MEDICINE m
            JOIN SUPPLIER s ON m.Supplier_ID = s.Supplier_ID
            WHERE m.Stock > 0 AND m.Expiry_Date >= CURDATE()
        """
        params = []
        
        if category_filter:
            query += " AND m.Category = %s"
            params.append(category_filter)
        
        if search_query:
            query += " AND m.Name LIKE %s"
            params.append(f'%{search_query}%')
        
        query += " ORDER BY m.Name"
        
        cursor.execute(query, tuple(params))
        medicines = cursor.fetchall()
        cursor.close()
        conn.close()
    
    return render_template('customer_browse.html', medicines=medicines, categories=categories, 
                         selected_category=category_filter, search_query=search_query)

@app.route('/customer/stores')
def customer_stores():
    """View all pharmacy stores/suppliers"""
    if 'customer_id' not in session:
        flash('Please login first', 'error')
        return jsonify({'status': 'redirect', 'to': 'customer_login'})
    
    conn = get_db_connection()
    stores = []
    
    if conn:
        cursor = conn.cursor(dictionary=True)
        # Get all suppliers with their medicine count
        cursor.execute("""
            SELECT s.Supplier_ID, s.Name, s.Contact, s.Address,
                   COUNT(m.Med_ID) as Medicine_Count,
                   SUM(CASE WHEN m.Stock > 0 AND m.Expiry_Date >= CURDATE() THEN 1 ELSE 0 END) as Available_Medicines
            FROM SUPPLIER s
            LEFT JOIN MEDICINE m ON s.Supplier_ID = m.Supplier_ID
            GROUP BY s.Supplier_ID, s.Name, s.Contact, s.Address
            ORDER BY s.Name
        """)
        stores = cursor.fetchall()
        cursor.close()
        conn.close()
    
    return render_template('customer_stores.html', stores=stores)

@app.route('/customer/store/<int:store_id>/medicines')
def customer_store_medicines(store_id):
    """View medicines available at a specific store"""
    if 'customer_id' not in session:
        flash('Please login first', 'error')
        return jsonify({'status': 'redirect', 'to': 'customer_login'})
    
    conn = get_db_connection()
    medicines = []
    store = None
    
    if conn:
        cursor = conn.cursor(dictionary=True)
        
        # Get store info
        cursor.execute("SELECT * FROM SUPPLIER WHERE Supplier_ID = %s", (store_id,))
        store = cursor.fetchone()
        
        if store:
            # Get medicines from this store
            cursor.execute("""
                SELECT m.Med_ID, m.Name, m.Price, m.Stock, m.Category, m.Expiry_Date,
                       s.Name as Supplier_Name, s.Address as Supplier_Address, s.Contact as Supplier_Contact,
                       DATEDIFF(m.Expiry_Date, CURDATE()) as Days_Until_Expiry
                FROM MEDICINE m
                JOIN SUPPLIER s ON m.Supplier_ID = s.Supplier_ID
                WHERE m.Supplier_ID = %s AND m.Stock > 0 AND m.Expiry_Date >= CURDATE()
                ORDER BY m.Name
            """, (store_id,))
            medicines = cursor.fetchall()
        
        cursor.close()
        conn.close()
    
    if not store:
        flash('Store not found', 'error')
        return jsonify({'status': 'redirect', 'to': 'customer_stores'})
    
    return render_template('customer_store_medicines.html', medicines=medicines, store=store)

@app.route('/customer/medicine/<int:med_id>')
def customer_medicine_detail(med_id):
    """View detailed information about a specific medicine"""
    if 'customer_id' not in session:
        flash('Please login first', 'error')
        return jsonify({'status': 'redirect', 'to': 'customer_login'})
    
    conn = get_db_connection()
    medicine = None
    
    if conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT m.*, 
                   s.Name as Supplier_Name, s.Address as Supplier_Address, s.Contact as Supplier_Contact,
                   DATEDIFF(m.Expiry_Date, CURDATE()) as Days_Until_Expiry,
                   CASE 
                       WHEN m.Expiry_Date < CURDATE() THEN 'Expired'
                       WHEN DATEDIFF(m.Expiry_Date, CURDATE()) <= 30 THEN 'Expiring Soon'
                       ELSE 'Valid'
                   END as Expiry_Status
            FROM MEDICINE m
            JOIN SUPPLIER s ON m.Supplier_ID = s.Supplier_ID
            WHERE m.Med_ID = %s
        """, (med_id,))
        medicine = cursor.fetchone()
        cursor.close()
        conn.close()
    
    if not medicine:
        flash('Medicine not found', 'error')
        return jsonify({'status': 'redirect', 'to': 'customer_browse'})
    
    return render_template('customer_medicine_detail.html', medicine=medicine)

@app.route('/customer/logout')
def customer_logout():
    """Customer logout"""
    session.clear()
    flash('Logged out successfully', 'success')
    return jsonify({'status': 'redirect', 'to': 'customer_login'})

# ============================================
# API ENDPOINTS
# ============================================

@app.route('/api/medicine/<int:med_id>')
def get_medicine(med_id):
    """Get medicine details as JSON"""
    conn = get_db_connection()
    if not conn:
        return jsonify({'error': 'Database connection error'}), 500
    
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT m.*, s.Name as Supplier_Name, s.Address as Supplier_Address, s.Contact as Supplier_Contact
        FROM MEDICINE m
        JOIN SUPPLIER s ON m.Supplier_ID = s.Supplier_ID
        WHERE m.Med_ID = %s
    """, (med_id,))
    medicine = cursor.fetchone()
    
    if medicine:
        # Also find other stores that have this same medicine
        cursor.execute("""
            SELECT s.Name as Store_Name, s.Address, s.Contact, m.Stock, m.Price, m.Med_ID
            FROM MEDICINE m
            JOIN SUPPLIER s ON m.Supplier_ID = s.Supplier_ID
            WHERE m.Name = %s AND m.Stock > 0 AND m.Expiry_Date >= CURDATE()
        """, (medicine['Name'],))
        availability = cursor.fetchall()
        medicine['availability'] = availability
        
        cursor.close()
        conn.close()
        return jsonify(medicine)
        
    cursor.close()
    conn.close()
    return jsonify({'error': 'Medicine not found'}), 404

@app.route('/check-db')
def check_database():
    """Diagnostic route to check database connection and users"""
    result = {
        'database_connection': False,
        'database_exists': False,
        'users_table_exists': False,
        'users_count': 0,
        'users': [],
        'error': None
    }
    
    try:
        conn = get_db_connection()
        if conn:
            result['database_connection'] = True
            cursor = conn.cursor(dictionary=True)
            
            # Check if USERS table exists
            try:
                cursor.execute("SELECT COUNT(*) as count FROM USERS")
                result['users_table_exists'] = True
                result['users_count'] = cursor.fetchone()['count']
                
                # Get all users (without passwords)
                cursor.execute("SELECT User_ID, Username, Role FROM USERS")
                result['users'] = cursor.fetchall()
            except Error as e:
                result['error'] = f"USERS table error: {str(e)}"
            
            cursor.close()
            conn.close()
        else:
            result['error'] = "Could not connect to database. Check MySQL is running and credentials in app.py line 20."
    except Error as e:
        result['error'] = str(e)
    
    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

