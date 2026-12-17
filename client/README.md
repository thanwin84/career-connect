# Career Connect - Frontend (Next.js 15 App Router)

This directory contains the Next.js 15 (App Router) frontend for Career Connect, a platform connecting job seekers with employers, including a full-featured Resume Builder.

## Technologies Used

- **Next.js 15 (App Router) & React 19**
- **TypeScript & Tailwind CSS**
- **TanStack React Query & Zustand**
- **Axios & Socket.io Client**
- **react-hook-form & Zod**
- **@react-pdf/renderer, @dnd-kit, react-easy-crop, TipTap, Recharts**

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create `.env` in `client/` with:
   ```env
   NEXT_PUBLIC_BASE_URL=http://localhost:5100/api/v1
   NEXT_PUBLIC_BACKEND_URL=http://localhost:5100
   NEXT_PUBLIC_EMAIL_VERIFICATION_EXPIRY_TIME=15
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Building for Production

```bash
npm run build
npm run start
```
