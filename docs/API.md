# API Documentation

Base URL: `/api`

## Public

- `POST /chat` - conversational assistant. Body: `{ message, sessionId? }`
- `POST /lead` - create lead. Body: name, phone, email, city, occupation, monthlyIncome, interestedProduct, preferredContactTime
- `POST /loan/check` - loan eligibility and EMI. Body: `{ loanType, monthlyIncome, existingEmi, amount, tenureYears }`
- `POST /recommend` - product recommendation. Body: `{ goal, monthlyIncome, riskAppetite }`
- `GET /products` - list products

## Admin

Requires `Authorization: Bearer <token>`.

- `POST /auth/login`
- `GET /dashboard`
- `GET /chats`
- `GET /leads`
- `GET /leads/export`
- `DELETE /leads/:id`
