# Database Schema Documentation

## Tables

### members
Stores customer membership information and current bonus points.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique member identifier |
| name | VARCHAR(255) | NOT NULL | Member's full name |
| phone | VARCHAR(20) | UNIQUE, NOT NULL | Contact number |
| bonus_points | INTEGER | DEFAULT 0, CHECK >= 0 | Current available bonus points |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Registration timestamp |

### products
Stores coffee items available for purchase.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique product identifier |
| name | VARCHAR(255) | NOT NULL | Coffee item name |
| price | DECIMAL(10,2) | NOT NULL, CHECK > 0 | Price in Taka |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Product creation timestamp |

### transactions
Records all purchase transactions including points earned and redeemed.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | SERIAL | PRIMARY KEY | Unique transaction identifier |
| member_id | INTEGER | FOREIGN KEY → members(id), NOT NULL | Reference to member |
| product_id | INTEGER | FOREIGN KEY → products(id), NOT NULL | Reference to purchased product |
| quantity | INTEGER | NOT NULL, CHECK > 0 | Number of items purchased |
| original_price | DECIMAL(10,2) | NOT NULL | Total price before discount |
| points_redeemed | INTEGER | DEFAULT 0, CHECK >= 0 | Points used for discount |
| discount_amount | DECIMAL(10,2) | DEFAULT 0, CHECK >= 0 | Discount applied (Taka) |
| final_price | DECIMAL(10,2) | NOT NULL, CHECK >= 0 | Price after discount |
| points_earned | INTEGER | DEFAULT 0, CHECK >= 0 | Bonus points earned from purchase |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Transaction timestamp |

## Relationships

- **members → transactions**: One-to-Many (one member can have multiple transactions)
- **products → transactions**: One-to-Many (one product can appear in multiple transactions)

## Business Rules

1. **Point Earning**: For every 50 Taka spent (after discount), earn 1 bonus point
   - Formula: `points_earned = FLOOR(final_price / 50)`

2. **Point Redemption**: 1 point = 1 Taka discount
   - Formula: `discount_amount = points_redeemed`

3. **Point Balance**: Member's bonus_points must always be >= 0
   - Cannot redeem more points than available

4. **Transaction Flow**:
   - Calculate original_price = product.price × quantity
   - Apply discount = points_redeemed (if any)
   - Calculate final_price = original_price - discount_amount
   - Calculate points_earned from final_price
   - Update member's bonus_points: add points_earned, subtract points_redeemed
