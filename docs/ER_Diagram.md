# Entity Relationship (ER) Diagram

## Smart AI-Powered Pharmacy Management - ER Diagram

### Entities and Attributes

#### 1. SUPPLIER
- **Supplier_ID** (Primary Key)
- Name
- Contact (Unique)
- Address
- Created_Date

#### 2. MEDICINE
- **Med_ID** (Primary Key)
- Name
- Price
- Stock
- Expiry_Date
- Category
- Supplier_ID (Foreign Key → SUPPLIER)
- Created_Date

#### 3. CUSTOMER
- **Customer_ID** (Primary Key)
- Name
- Phone (Unique)
- Email
- Address
- Created_Date

#### 4. PRESCRIPTION
- **Pres_ID** (Primary Key)
- Customer_ID (Foreign Key → CUSTOMER)
- Doctor_Name
- Date
- Notes
- Created_Date

#### 5. PURCHASE
- **Purchase_ID** (Primary Key)
- Supplier_ID (Foreign Key → SUPPLIER)
- Med_ID (Foreign Key → MEDICINE)
- Qty
- Unit_Price
- Total_Price
- Date
- Created_Date

#### 6. SALES
- **Sale_ID** (Primary Key)
- Med_ID (Foreign Key → MEDICINE)
- Customer_ID (Foreign Key → CUSTOMER)
- Pres_ID (Foreign Key → PRESCRIPTION, Optional)
- Qty
- Unit_Price
- Total_Price
- Date
- Created_Date

#### 7. USERS
- **User_ID** (Primary Key)
- Username (Unique)
- Password
- Role (admin/staff)
- Created_Date

#### 8. EXPIRY_ALERTS
- **Alert_ID** (Primary Key)
- Med_ID (Foreign Key → MEDICINE)
- Expiry_Date
- Alert_Date
- Status (active/resolved)

### Relationships

1. **SUPPLIER → MEDICINE** (1:N)
   - One supplier can supply many medicines
   - Relationship: Supplier_ID in MEDICINE references SUPPLIER

2. **CUSTOMER → PRESCRIPTION** (1:N)
   - One customer can have many prescriptions
   - Relationship: Customer_ID in PRESCRIPTION references CUSTOMER

3. **CUSTOMER → SALES** (1:N)
   - One customer can make many purchases
   - Relationship: Customer_ID in SALES references CUSTOMER

4. **MEDICINE → SALES** (1:N)
   - One medicine can be sold many times
   - Relationship: Med_ID in SALES references MEDICINE

5. **MEDICINE → PURCHASE** (1:N)
   - One medicine can be purchased many times
   - Relationship: Med_ID in PURCHASE references MEDICINE

6. **SUPPLIER → PURCHASE** (1:N)
   - One supplier can have many purchase transactions
   - Relationship: Supplier_ID in PURCHASE references SUPPLIER

7. **PRESCRIPTION → SALES** (1:N, Optional)
   - One prescription can be used for multiple sales
   - Relationship: Pres_ID in SALES references PRESCRIPTION (nullable)

8. **MEDICINE → EXPIRY_ALERTS** (1:N)
   - One medicine can have multiple expiry alerts
   - Relationship: Med_ID in EXPIRY_ALERTS references MEDICINE

### ER Diagram Representation (Text Format)

```
                    ┌─────────────┐
                    │   SUPPLIER  │
                    └──────┬──────┘
                           │ 1
                           │
                           │ N
                    ┌──────▼──────┐
                    │   MEDICINE  │
                    └───┬──────┬──┘
                        │ 1    │ 1
                        │      │
                    N   │      │   N
        ┌───────────────┘      └───────────────┐
        │                                      │
┌───────▼────────┐                    ┌───────▼────────┐
│    PURCHASE    │                    │     SALES      │
└────────────────┘                    └───────┬────────┘
                                               │ N
                                               │
                                               │ 1
                                        ┌──────▼────────┐
                                        │   CUSTOMER    │
                                        └───────┬──────┘
                                                │ 1
                                                │
                                                │ N
                                        ┌───────▼────────┐
                                        │ PRESCRIPTION   │
                                        └────────────────┘

┌─────────────┐              ┌──────────────┐
│    USERS   │              │ EXPIRY_ALERTS│
└─────────────┘              └──────┬───────┘
                                    │ N
                                    │
                                    │ 1
                              ┌─────▼─────┐
                              │  MEDICINE │
                              └───────────┘
```

### Cardinality Summary

- SUPPLIER (1) → MEDICINE (N): One-to-Many
- CUSTOMER (1) → PRESCRIPTION (N): One-to-Many
- CUSTOMER (1) → SALES (N): One-to-Many
- MEDICINE (1) → SALES (N): One-to-Many
- MEDICINE (1) → PURCHASE (N): One-to-Many
- SUPPLIER (1) → PURCHASE (N): One-to-Many
- PRESCRIPTION (1) → SALES (N): One-to-Many (Optional)
- MEDICINE (1) → EXPIRY_ALERTS (N): One-to-Many

### Design Decisions

1. **Normalization**: All tables are in 3NF (Third Normal Form)
2. **Referential Integrity**: Foreign keys with ON DELETE CASCADE where appropriate
3. **Constraints**: CHECK constraints for price > 0, stock >= 0, quantity > 0
4. **Uniqueness**: Contact numbers and usernames are unique
5. **Audit Trail**: Created_Date timestamps for tracking

