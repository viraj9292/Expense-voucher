# Expense Voucher System — Backend (Node + Express + MongoDB)

## Setup
```bash
npm install
# .env me MONGO_URI aur JWT_SECRET set karo (.env.example dekho)
npm run seed     # demo admin + employee banata hai
npm run dev      # http://localhost:5000
```
Demo logins: admin@company.com / admin123, employee@company.com / employee123

## API
| Method | Route | Who | Purpose |
|---|---|---|---|
| POST | /api/auth/register | public | Employee account |
| POST | /api/auth/login | public | Login, JWT |
| GET | /api/auth/me | any | Current user |
| GET | /api/categories | public | Category list |
| POST | /api/vouchers | employee | Submit voucher |
| GET | /api/vouchers/mine | employee | My vouchers |
| PUT | /api/vouchers/:id | employee | Edit (pending only) |
| DELETE | /api/vouchers/:id | employee | Withdraw (pending only) |
| GET | /api/vouchers?status= | admin | All vouchers |
| PUT | /api/vouchers/:id/review | admin | `{action:"approve"|"reject", comment}` |
| GET | /api/reports/summary | admin | Dashboard report data |

Set `CLIENT_ORIGIN` in .env to the frontend URL (default http://localhost:5173).
