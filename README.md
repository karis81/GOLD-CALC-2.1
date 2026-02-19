# GoldCalc - Embeddable Gold Calculator SaaS

Production-ready MVP for an embeddable gold buying calculator widget.

## Features

- Real-time spot price integration
- Multi-karat support (9k-24k)
- USD/CAD currencies
- EN/FR languages
- Domain protection
- Comprehensive audit logging
- 3-tier subscriptions

## Quick Start
```bash
npm install
cp .env.example .env.local
# Edit .env.local with your credentials
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Visit http://localhost:3000

## Demo Account

- Email: demo@goldcalc.com
- Password: demo123456
- Client ID: gc_demo123

## Environment Setup

Required environment variables:
- DATABASE_URL - PostgreSQL connection
- GOLDAPI_KEY - Gold price API key
- STRIPE_SECRET_KEY - Stripe secret key
- STRIPE_WEBHOOK_SECRET - Stripe webhook secret
- STRIPE_BASIC_PRICE_ID - Basic tier price ID
- STRIPE_PRO_PRICE_ID - Pro tier price ID
- STRIPE_ENTERPRISE_PRICE_ID - Enterprise tier price ID

## Widget Embedding
```html
<div id="goldcalc-widget"></div>
<script src="https://yourdomain.com/widget.js" data-client="CLIENT_ID"></script>
```

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- PostgreSQL with Prisma
- Stripe
- GoldAPI

## License

Proprietary
