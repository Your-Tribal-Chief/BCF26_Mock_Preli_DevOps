# Coffee Shop Bonus Point System

## Project Overview
Complete bonus point and discount system for a coffee shop hackathon project.

## Quick Start
```bash
git clone <repository-url>
docker compose up --build -d
```

Server runs on `http://localhost:8000`

## API Endpoints

### Members
- `POST /members` - Create member `{"name": "...", "phone": "..."}`
- `GET /members` - List all members
- `GET /members/:id` - Get member by ID

### Products
- `POST /coffees` - Add product `{"name": "...", "price": 100}`
- `GET /coffees` - List all products

### Transactions
- `POST /buy` - Purchase `{"member_id": 1, "product_id": 1, "quantity": 2, "points_to_redeem": 10}`
- `GET /transactions` - List all transactions
- `GET /transactions/:id` - Get transaction by ID

## Business Rules
- **Earn**: 50 Taka = 1 point (calculated after discount)
- **Redeem**: 1 point = 1 Taka discount

## Tech Stack
- Node.js + Express
- PostgreSQL
- Docker

## Project Structure
```
BCF_DevOps26/
├── database/Init.sql          # Schema initialization
├── docs/database/schemas.md   # Database documentation
├── server/
│   ├── index.js              # Main server
│   ├── db.js                 # DB connection
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yaml
```

## Example Usage

```bash
# Create member
curl -X POST http://localhost:8000/members \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "phone": "01712345678"}'

# Add coffee
curl -X POST http://localhost:8000/coffees \
  -H "Content-Type: application/json" \
  -d '{"name": "Cappuccino", "price": 150}'

# Buy coffee (earn points)
curl -X POST http://localhost:8000/buy \
  -H "Content-Type: application/json" \
  -d '{"member_id": 1, "product_id": 1, "quantity": 2, "points_to_redeem": 0}'

# Check member points
curl http://localhost:8000/members/1
```
