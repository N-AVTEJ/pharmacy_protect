import re

with open('app.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Add flask-cors import
content = content.replace("from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify",
                          "from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify\nfrom flask_cors import CORS")

# Add CORS setup
if "app = Flask(__name__" in content and "CORS(app" not in content:
    content = content.replace("app = Flask(__name__, template_folder='../templates')",
                              "app = Flask(__name__, template_folder='../templates')\nCORS(app, supports_credentials=True)")


# We replace flash calls with just a pass since JS will handle it, or we leave flash calls as they might just be ignored by API.
# But redirect and render_template are the main issues.
# Replace render_template('login.html')
content = content.replace("return render_template('login.html')", 
                          "return jsonify({'status': 'unauthorized', 'message': 'Please login'})")

# Replace render_template('dashboard.html', ...) inside dashboard
content = re.sub(r"return render_template\('dashboard\.html',[^)]+\)",
                 r"return jsonify({'stats': stats, 'recent_sales': recent_sales, 'expiring_soon': expiring_soon, 'top_medicines': top_medicines, 'top_customers': top_customers, 'sales_by_category': sales_by_category, 'daily_sales': daily_sales})", content)

# Dashboard error
content = content.replace("return render_template('dashboard.html', stats={})",
                          "return jsonify({'error': 'Database connection error'})")

# Replace render_template('medicines.html'
content = re.sub(r"return render_template\('medicines\.html',[^)]+\)",
                 r"return jsonify({'medicines': medicines, 'categories': categories})", content)

content = content.replace("return redirect(url_for('medicines'))",
                          "return jsonify({'status': 'success', 'redirect': '/medicines'})")

# We can also do a bulk replacement for redirects
content = re.sub(r"return redirect\(url_for\('([^']+)'\)\)",
                 r"return jsonify({'status': 'redirect', 'to': '\1'})", content)

# Customers
content = content.replace("return render_template('customers.html', customers=[])",
                          "return jsonify({'error': 'Database connection error'})")
content = re.sub(r"return render_template\('customers\.html', customers=customers\)",
                 r"return jsonify({'customers': customers})", content)

# Sales
content = content.replace("return render_template('sales.html', sales=[])",
                          "return jsonify({'error': 'Database connection error'})")
content = re.sub(r"return render_template\('sales\.html', sales=sales\)",
                 r"return jsonify({'sales': sales})", content)

# Billing
content = re.sub(r"return render_template\('billing\.html', medicines=medicines, customers=customers, prescriptions=prescriptions\)",
                 r"return jsonify({'medicines': medicines, 'customers': customers, 'prescriptions': prescriptions})", content)

# Purchase
content = content.replace("return render_template('purchase.html', purchases=[])",
                          "return jsonify({'error': 'Database connection error'})")
content = re.sub(r"return render_template\('purchase\.html', purchases=purchases\)",
                 r"return jsonify({'purchases': purchases})", content)

with open('app.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("Patched app.py successfully")
