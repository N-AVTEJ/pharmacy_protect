# Relational Schema (3NF)

## Smart AI-Powered Pharmacy Management - Relational Schema

All tables are normalized to **Third Normal Form (3NF)**.

### Table Definitions

#### 1. SUPPLIER
```sql
SUPPLIER(Supplier_ID, Name, Contact, Address, Created_Date)
```
- **Primary Key**: Supplier_ID
- **Unique**: Contact
- **Constraints**: Name NOT NULL, Contact NOT NULL, Address NOT NULL

#### 2. MEDICINE
```sql
MEDICINE(Med_ID, Name, Price, Stock, Expiry_Date, Category, Supplier_ID, Created_Date)
```
- **Primary Key**: Med_ID
- **Foreign Key**: Supplier_ID → SUPPLIER(Supplier_ID) ON DELETE CASCADE
- **Constraints**: 
  - Price > 0 (CHECK)
  - Stock >= 0 (CHECK)
  - Name NOT NULL
  - Expiry_Date NOT NULL
- **Indexes**: idx_expiry (Expiry_Date), idx_stock (Stock)

#### 3. CUSTOMER
```sql
CUSTOMER(Customer_ID, Name, Phone, Email, Address, Created_Date)
```
- **Primary Key**: Customer_ID
- **Unique**: Phone
- **Constraints**: Name NOT NULL, Phone NOT NULL

#### 4. PRESCRIPTION
```sql
PRESCRIPTION(Pres_ID, Customer_ID, Doctor_Name, Date, Notes, Created_Date)
```
- **Primary Key**: Pres_ID
- **Foreign Key**: Customer_ID → CUSTOMER(Customer_ID) ON DELETE CASCADE
- **Constraints**: Customer_ID NOT NULL, Doctor_Name NOT NULL, Date NOT NULL

#### 5. PURCHASE
```sql
PURCHASE(Purchase_ID, Supplier_ID, Med_ID, Qty, Unit_Price, Total_Price, Date, Created_Date)
```
- **Primary Key**: Purchase_ID
- **Foreign Keys**: 
  - Supplier_ID → SUPPLIER(Supplier_ID) ON DELETE CASCADE
  - Med_ID → MEDICINE(Med_ID) ON DELETE CASCADE
- **Constraints**: 
  - Qty > 0 (CHECK)
  - Unit_Price > 0 (CHECK)
  - Total_Price > 0 (CHECK)
- **Computed**: Total_Price = Qty × Unit_Price (via trigger)

#### 6. SALES
```sql
SALES(Sale_ID, Med_ID, Customer_ID, Pres_ID, Qty, Unit_Price, Total_Price, Date, Created_Date)
```
- **Primary Key**: Sale_ID
- **Foreign Keys**: 
  - Med_ID → MEDICINE(Med_ID) ON DELETE CASCADE
  - Customer_ID → CUSTOMER(Customer_ID) ON DELETE CASCADE
  - Pres_ID → PRESCRIPTION(Pres_ID) ON DELETE SET NULL (Optional)
- **Constraints**: 
  - Qty > 0 (CHECK)
  - Unit_Price > 0 (CHECK)
  - Total_Price > 0 (CHECK)
- **Computed**: Total_Price = Qty × Unit_Price (via trigger)

#### 7. USERS
```sql
USERS(User_ID, Username, Password, Role, Created_Date)
```
- **Primary Key**: User_ID
- **Unique**: Username
- **Constraints**: 
  - Username NOT NULL
  - Password NOT NULL
  - Role ENUM('admin', 'staff') DEFAULT 'staff'

#### 8. EXPIRY_ALERTS
```sql
EXPIRY_ALERTS(Alert_ID, Med_ID, Expiry_Date, Alert_Date, Status)
```
- **Primary Key**: Alert_ID
- **Foreign Key**: Med_ID → MEDICINE(Med_ID) ON DELETE CASCADE
- **Constraints**: Status ENUM('active', 'resolved') DEFAULT 'active'

### Normalization Analysis

#### First Normal Form (1NF)
✅ All tables have atomic values
✅ No repeating groups
✅ Each row is unique

#### Second Normal Form (2NF)
✅ All non-key attributes are fully dependent on the primary key
✅ No partial dependencies

#### Third Normal Form (3NF)
✅ No transitive dependencies
✅ All non-key attributes depend only on the primary key

### Functional Dependencies

#### SUPPLIER
- Supplier_ID → Name, Contact, Address, Created_Date

#### MEDICINE
- Med_ID → Name, Price, Stock, Expiry_Date, Category, Supplier_ID, Created_Date
- Supplier_ID → (references SUPPLIER)

#### CUSTOMER
- Customer_ID → Name, Phone, Email, Address, Created_Date

#### PRESCRIPTION
- Pres_ID → Customer_ID, Doctor_Name, Date, Notes, Created_Date
- Customer_ID → (references CUSTOMER)

#### PURCHASE
- Purchase_ID → Supplier_ID, Med_ID, Qty, Unit_Price, Total_Price, Date, Created_Date
- Supplier_ID → (references SUPPLIER)
- Med_ID → (references MEDICINE)
- Total_Price = f(Qty, Unit_Price)

#### SALES
- Sale_ID → Med_ID, Customer_ID, Pres_ID, Qty, Unit_Price, Total_Price, Date, Created_Date
- Med_ID → (references MEDICINE)
- Customer_ID → (references CUSTOMER)
- Pres_ID → (references PRESCRIPTION, nullable)
- Total_Price = f(Qty, Unit_Price)

#### USERS
- User_ID → Username, Password, Role, Created_Date

#### EXPIRY_ALERTS
- Alert_ID → Med_ID, Expiry_Date, Alert_Date, Status
- Med_ID → (references MEDICINE)

### Indexes

1. **MEDICINE**: idx_expiry (Expiry_Date), idx_stock (Stock), idx_medicine_name (Name)
2. **SALES**: idx_sales_date (Date)
3. **PURCHASE**: idx_purchase_date (Date)
4. **CUSTOMER**: idx_customer_phone (Phone)

### Views

1. **v_expired_medicines**: Lists all expired medicines
2. **v_low_stock**: Lists medicines with stock < 10
3. **v_sales_summary**: Monthly sales summary
4. **v_medicine_stock_status**: Complete medicine status with supplier info

### Integrity Constraints

1. **Primary Keys**: All tables have unique primary keys
2. **Foreign Keys**: Referential integrity maintained with CASCADE/SET NULL
3. **Check Constraints**: 
   - Prices must be > 0
   - Stock must be >= 0
   - Quantities must be > 0
4. **Unique Constraints**: 
   - Supplier Contact
   - Customer Phone
   - Username
5. **NOT NULL**: Critical fields marked as NOT NULL

