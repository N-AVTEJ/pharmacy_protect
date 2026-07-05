"""
Quick test script to verify the Smart AI-Powered Pharmacy Management setup
"""
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

print("=" * 60)
print("Smart AI-Powered Pharmacy Management - Setup Verification")
print("=" * 60)

# Test 1: Check imports
print("\n[1] Testing Python imports...")
try:
    from flask import Flask
    import mysql.connector
    print("   ✓ All required packages imported successfully")
except ImportError as e:
    print(f"   ✗ Import error: {e}")
    sys.exit(1)

# Test 2: Check Flask app loads
print("\n[2] Testing Flask app structure...")
try:
    from app import app
    print(f"   ✓ Flask app loaded successfully")
    print(f"   ✓ App name: {app.name}")
    print(f"   ✓ Template folder: {app.template_folder}")
    print(f"   ✓ Total routes: {len(list(app.url_map.iter_rules()))}")
except Exception as e:
    print(f"   ✗ Error loading app: {e}")
    sys.exit(1)

# Test 3: Check routes
print("\n[3] Checking registered routes...")
try:
    routes = [str(rule) for rule in app.url_map.iter_rules() if not rule.rule.startswith('/static')]
    print(f"   ✓ Found {len(routes)} routes:")
    for route in sorted(routes)[:10]:  # Show first 10
        print(f"     - {route}")
    if len(routes) > 10:
        print(f"     ... and {len(routes) - 10} more")
except Exception as e:
    print(f"   ✗ Error checking routes: {e}")

# Test 4: Check templates exist
print("\n[4] Checking template files...")
try:
    template_dir = app.template_folder
    if not os.path.isabs(template_dir):
        template_dir = os.path.abspath(os.path.join(app.root_path, template_dir))
        
    if os.path.exists(template_dir):
        templates = [f for f in os.listdir(template_dir) if f.endswith('.html')]
        print(f"   ✓ Template directory exists: {template_dir}")
        print(f"   ✓ Found {len(templates)} template files")
        
        required_templates = ['base.html', 'login.html', 'dashboard.html', 'medicines.html']
        missing = [t for t in required_templates if t not in templates]
        if missing:
            print(f"   ✗ Missing templates: {missing}")
        else:
            print(f"   ✓ All required templates present")
    else:
        print(f"   ✗ Template directory not found: {template_dir}")
except Exception as e:
    print(f"   ✗ Error checking templates: {e}")

# Test 5: Check database connection (non-blocking)
print("\n[5] Testing database connection...")
try:
    from app import DB_CONFIG, get_db_connection
    conn = get_db_connection()
    if conn:
        print(f"   ✓ Database connection successful")
        print(f"   ✓ Connected to: {DB_CONFIG['database']}")
        conn.close()
    else:
        print(f"   ⚠ Database connection failed (check MySQL is running)")
        print(f"   ⚠ This is OK for now - app will work once database is set up")
except Exception as e:
    print(f"   ⚠ Database connection error: {e}")
    print(f"   ⚠ This is OK for now - app will work once database is set up")

print("\n" + "=" * 60)
print("Verification Complete!")
print("=" * 60)
print("\nNext steps:")
print("1. Make sure MySQL is running")
print("2. Run: mysql -u root -p < database/pharmacy_schema.sql")
print("3. Copy .env.example to .env and set your database password there if needed")
print("4. Start the app: cd backend && python app.py")
print("5. Open browser: http://localhost:5000")
print("\n")

