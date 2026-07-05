# Test Cases - Smart AI-Powered Pharmacy Management

## Test Case Categories

### 1. Functional Test Cases

#### TC-F001: User Login
- **Test ID**: TC-F001
- **Description**: Verify user can login with valid credentials
- **Preconditions**: User exists in USERS table
- **Test Steps**:
  1. Navigate to login page
  2. Enter valid username and password
  3. Click Login button
- **Expected Result**: User redirected to dashboard, session created
- **Actual Result**: [To be filled]
- **Status**: [Pass/Fail]

#### TC-F002: User Login - Invalid Credentials
- **Test ID**: TC-F002
- **Description**: Verify login fails with invalid credentials
- **Test Steps**:
  1. Navigate to login page
  2. Enter invalid username/password
  3. Click Login button
- **Expected Result**: Error message displayed, user remains on login page
- **Status**: [Pass/Fail]

#### TC-F003: Add Medicine
- **Test ID**: TC-F003
- **Description**: Verify admin can add new medicine
- **Preconditions**: User logged in as admin, supplier exists
- **Test Steps**:
  1. Navigate to Medicines page
  2. Click "Add Medicine"
  3. Fill all required fields
  4. Submit form
- **Expected Result**: Medicine added successfully, appears in list
- **Status**: [Pass/Fail]

#### TC-F004: Update Medicine Stock
- **Test ID**: TC-F004
- **Description**: Verify medicine stock updates after purchase
- **Preconditions**: Medicine exists with initial stock
- **Test Steps**:
  1. Record a purchase for medicine
  2. Check medicine stock
- **Expected Result**: Stock increased by purchase quantity
- **Status**: [Pass/Fail]

#### TC-F005: Process Billing
- **Test ID**: TC-F005
- **Description**: Verify billing process works correctly
- **Preconditions**: Medicine and customer exist, sufficient stock
- **Test Steps**:
  1. Navigate to Billing page
  2. Select customer and medicine
  3. Enter quantity
  4. Process billing
- **Expected Result**: 
  - Sale record created
  - Stock decreased
  - Total price calculated correctly
- **Status**: [Pass/Fail]

#### TC-F006: Billing - Insufficient Stock
- **Test ID**: TC-F006
- **Description**: Verify billing fails when stock is insufficient
- **Preconditions**: Medicine exists with low stock
- **Test Steps**:
  1. Navigate to Billing page
  2. Select medicine with stock = 5
  3. Enter quantity = 10
  4. Process billing
- **Expected Result**: Error message displayed, sale not processed
- **Status**: [Pass/Fail]

#### TC-F007: Generate Sales Report
- **Test ID**: TC-F007
- **Description**: Verify sales report generation
- **Preconditions**: Sales records exist for date range
- **Test Steps**:
  1. Navigate to Reports page
  2. Enter start and end dates
  3. Generate sales report
- **Expected Result**: Report displays all sales in date range with totals
- **Status**: [Pass/Fail]

#### TC-F008: View Expired Medicines
- **Test ID**: TC-F008
- **Description**: Verify expired medicines view works
- **Preconditions**: Medicines with past expiry dates exist
- **Test Steps**:
  1. Navigate to Reports
  2. Click "View Expired Medicines"
- **Expected Result**: List displays all expired medicines
- **Status**: [Pass/Fail]

#### TC-F009: View Low Stock Alert
- **Test ID**: TC-F009
- **Description**: Verify low stock alert view works
- **Preconditions**: Medicines with stock < 10 exist
- **Test Steps**:
  1. Navigate to Reports
  2. Click "View Low Stock"
- **Expected Result**: List displays all medicines with stock < 10
- **Status**: [Pass/Fail]

#### TC-F010: Add Purchase
- **Test ID**: TC-F010
- **Description**: Verify purchase recording works
- **Preconditions**: Supplier and medicine exist
- **Test Steps**:
  1. Navigate to Purchases page
  2. Click "Add Purchase"
  3. Fill purchase details
  4. Submit
- **Expected Result**: Purchase recorded, stock updated automatically
- **Status**: [Pass/Fail]

### 2. Database Constraint Test Cases

#### TC-D001: Primary Key Constraint
- **Test ID**: TC-D001
- **Description**: Verify primary key uniqueness
- **Test Steps**:
  1. Insert record with existing primary key
- **Expected Result**: Error - duplicate key violation
- **Status**: [Pass/Fail]

#### TC-D002: Foreign Key Constraint - CASCADE DELETE
- **Test ID**: TC-D002
- **Description**: Verify CASCADE DELETE on SUPPLIER
- **Preconditions**: Supplier has associated medicines
- **Test Steps**:
  1. Delete supplier
- **Expected Result**: Supplier deleted, associated medicines also deleted
- **Status**: [Pass/Fail]

#### TC-D003: Foreign Key Constraint - Invalid Reference
- **Test ID**: TC-D003
- **Description**: Verify foreign key constraint prevents invalid references
- **Test Steps**:
  1. Insert medicine with non-existent Supplier_ID
- **Expected Result**: Error - foreign key constraint violation
- **Status**: [Pass/Fail]

#### TC-D004: CHECK Constraint - Negative Price
- **Test ID**: TC-D004
- **Description**: Verify price must be > 0
- **Test Steps**:
  1. Insert medicine with Price = -10
- **Expected Result**: Error - check constraint violation
- **Status**: [Pass/Fail]

#### TC-D005: CHECK Constraint - Negative Stock
- **Test ID**: TC-D005
- **Description**: Verify stock cannot be negative
- **Test Steps**:
  1. Insert medicine with Stock = -5
- **Expected Result**: Error - check constraint violation
- **Status**: [Pass/Fail]

#### TC-D006: CHECK Constraint - Zero Quantity
- **Test ID**: TC-D006
- **Description**: Verify quantity must be > 0
- **Test Steps**:
  1. Insert sale with Qty = 0
- **Expected Result**: Error - check constraint violation
- **Status**: [Pass/Fail]

#### TC-D007: UNIQUE Constraint - Supplier Contact
- **Test ID**: TC-D007
- **Description**: Verify supplier contact must be unique
- **Test Steps**:
  1. Insert supplier with existing contact number
- **Expected Result**: Error - unique constraint violation
- **Status**: [Pass/Fail]

#### TC-D008: UNIQUE Constraint - Customer Phone
- **Test ID**: TC-D008
- **Description**: Verify customer phone must be unique
- **Test Steps**:
  1. Insert customer with existing phone number
- **Expected Result**: Error - unique constraint violation
- **Status**: [Pass/Fail]

#### TC-D009: NOT NULL Constraint
- **Test ID**: TC-D009
- **Description**: Verify required fields cannot be NULL
- **Test Steps**:
  1. Insert medicine without Name
- **Expected Result**: Error - NOT NULL constraint violation
- **Status**: [Pass/Fail]

### 3. Trigger Test Cases

#### TC-T001: Stock Update After Purchase
- **Test ID**: TC-T001
- **Description**: Verify trigger updates stock after purchase
- **Preconditions**: Medicine exists with Stock = 50
- **Test Steps**:
  1. Insert purchase with Qty = 20
  2. Check medicine stock
- **Expected Result**: Stock = 70 (50 + 20)
- **Status**: [Pass/Fail]

#### TC-T002: Stock Update After Sale
- **Test ID**: TC-T002
- **Description**: Verify trigger updates stock after sale
- **Preconditions**: Medicine exists with Stock = 50
- **Test Steps**:
  1. Insert sale with Qty = 10
  2. Check medicine stock
- **Expected Result**: Stock = 40 (50 - 10)
- **Status**: [Pass/Fail]

#### TC-T003: Prevent Negative Stock on Sale
- **Test ID**: TC-T003
- **Description**: Verify trigger prevents sale when stock insufficient
- **Preconditions**: Medicine exists with Stock = 5
- **Test Steps**:
  1. Attempt to insert sale with Qty = 10
- **Expected Result**: Error - insufficient stock, sale not inserted
- **Status**: [Pass/Fail]

#### TC-T004: Auto-calculate Purchase Total
- **Test ID**: TC-T004
- **Description**: Verify trigger calculates Total_Price
- **Test Steps**:
  1. Insert purchase with Qty = 5, Unit_Price = 100
- **Expected Result**: Total_Price = 500 automatically
- **Status**: [Pass/Fail]

#### TC-T005: Auto-calculate Sale Total
- **Test ID**: TC-T005
- **Description**: Verify trigger calculates Total_Price
- **Test Steps**:
  1. Insert sale with Qty = 3, Unit_Price = 50
- **Expected Result**: Total_Price = 150 automatically
- **Status**: [Pass/Fail]

#### TC-T006: Expiry Alert Creation
- **Test ID**: TC-T006
- **Description**: Verify trigger creates expiry alert
- **Test Steps**:
  1. Insert medicine with Expiry_Date within 30 days
- **Expected Result**: Alert record created in EXPIRY_ALERTS
- **Status**: [Pass/Fail]

### 4. Stored Procedure Test Cases

#### TC-SP001: ProcessBilling Procedure
- **Test ID**: TC-SP001
- **Description**: Verify billing procedure works correctly
- **Preconditions**: Medicine (Stock=50), Customer exist
- **Test Steps**:
  1. Call ProcessBilling(med_id, customer_id, qty=5)
- **Expected Result**: 
  - Sale record created
  - Stock updated
  - Returns Sale_ID and Total_Price
- **Status**: [Pass/Fail]

#### TC-SP002: ProcessBilling - Insufficient Stock
- **Test ID**: TC-SP002
- **Description**: Verify procedure handles insufficient stock
- **Preconditions**: Medicine (Stock=3)
- **Test Steps**:
  1. Call ProcessBilling(med_id, customer_id, qty=10)
- **Expected Result**: Error raised, no sale created
- **Status**: [Pass/Fail]

#### TC-SP003: GetSalesReport Procedure
- **Test ID**: TC-SP003
- **Description**: Verify sales report procedure
- **Preconditions**: Sales exist in date range
- **Test Steps**:
  1. Call GetSalesReport('2024-01-01', '2024-01-31')
- **Expected Result**: Returns sales list and summary totals
- **Status**: [Pass/Fail]

#### TC-SP004: GetPurchaseReport Procedure
- **Test ID**: TC-SP004
- **Description**: Verify purchase report procedure
- **Preconditions**: Purchases exist in date range
- **Test Steps**:
  1. Call GetPurchaseReport('2024-01-01', '2024-01-31')
- **Expected Result**: Returns purchase list and summary totals
- **Status**: [Pass/Fail]

### 5. View Test Cases

#### TC-V001: v_expired_medicines View
- **Test ID**: TC-V001
- **Description**: Verify expired medicines view
- **Test Steps**:
  1. SELECT * FROM v_expired_medicines
- **Expected Result**: Returns only medicines with Expiry_Date < CURDATE()
- **Status**: [Pass/Fail]

#### TC-V002: v_low_stock View
- **Test ID**: TC-V002
- **Description**: Verify low stock view
- **Test Steps**:
  1. SELECT * FROM v_low_stock
- **Expected Result**: Returns only medicines with Stock < 10
- **Status**: [Pass/Fail]

#### TC-V003: v_sales_summary View
- **Test ID**: TC-V003
- **Description**: Verify sales summary view
- **Test Steps**:
  1. SELECT * FROM v_sales_summary
- **Expected Result**: Returns monthly aggregated sales data
- **Status**: [Pass/Fail]

### 6. Authentication & Authorization Test Cases

#### TC-A001: Admin Access Required
- **Test ID**: TC-A001
- **Description**: Verify admin-only routes require admin role
- **Preconditions**: User logged in as staff
- **Test Steps**:
  1. Attempt to access delete medicine route
- **Expected Result**: Access denied, redirected to dashboard
- **Status**: [Pass/Fail]

#### TC-A002: Session Management
- **Test ID**: TC-A002
- **Description**: Verify session persists across requests
- **Test Steps**:
  1. Login
  2. Navigate to different pages
- **Expected Result**: User remains logged in
- **Status**: [Pass/Fail]

#### TC-A003: Logout
- **Test ID**: TC-A003
- **Description**: Verify logout clears session
- **Test Steps**:
  1. Login
  2. Click logout
  3. Attempt to access protected route
- **Expected Result**: Redirected to login page
- **Status**: [Pass/Fail]

### 7. Integration Test Cases

#### TC-I001: Complete Purchase Flow
- **Test ID**: TC-I001
- **Description**: Test complete purchase workflow
- **Test Steps**:
  1. Add supplier
  2. Add medicine (linked to supplier)
  3. Record purchase
  4. Verify stock updated
- **Expected Result**: All steps complete successfully
- **Status**: [Pass/Fail]

#### TC-I002: Complete Sales Flow
- **Test ID**: TC-I002
- **Description**: Test complete sales workflow
- **Test Steps**:
  1. Add customer
  2. Add medicine
  3. Process billing
  4. Verify stock updated
  5. Generate sales report
- **Expected Result**: All steps complete successfully
- **Status**: [Pass/Fail]

### Test Execution Summary

| Category | Total Cases | Passed | Failed | Not Executed |
|----------|-------------|--------|--------|--------------|
| Functional | 10 | - | - | 10 |
| Database Constraints | 9 | - | - | 9 |
| Triggers | 6 | - | - | 6 |
| Stored Procedures | 4 | - | - | 4 |
| Views | 3 | - | - | 3 |
| Authentication | 3 | - | - | 3 |
| Integration | 2 | - | - | 2 |
| **Total** | **37** | **-** | **-** | **37** |

### Notes
- All test cases should be executed after database setup
- Test data should be cleaned up after each test
- Use transaction rollback for database tests
- Document actual results during execution

