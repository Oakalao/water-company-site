# Цэвэр усны компанийн вэб сайт

Ундны ус хүргэлт, ус цэвэршүүлэгч суурилуулалт, шүүлтүүр солих үйлчилгээний захиалга авдаг сайт. Админ хэсгээс захиалга, зурвас, бүтээгдэхүүнийг удирдана. Оюутны бие даалтын ажил.

**Stack:** Next.js 16 (App Router, TypeScript strict) · Tailwind CSS 4 · Supabase (PostgreSQL, Auth, Storage, RLS) · Zod · Vercel

## Хуудсууд

| Зам | Агуулга |
|---|---|
| `/` | Нүүр: hero, үйлчилгээ, бүтээгдэхүүн, давуу тал, хэрхэн захиалах |
| `/uilchilgee` | Үйлчилгээний дэлгэрэнгүй, үнэ, хугацаа |
| `/buteegdekhuun` | Бүтээгдэхүүн, ангиллаар шүүх (`?angilal=water\|purifier\|filter`) |
| `/zakhialga` | Захиалгын форм (`?type=…`, `?product=<slug>`-аар урьдчилан сонгоно). JS идэвхгүй үед ч ажиллана |
| `/asuult` | Түгээмэл асуулт |
| `/kholboo-barikh` | Холбоо барих форм, мэдээлэл, газрын зураг |
| `/admin` | Админ: тойм, захиалга (шүүх, төлөв солих), зурвас, бүтээгдэхүүн (CRUD + зураг) |

## Шаардлага

- Node.js 20.9 буюу түүнээс дээш
- Supabase бүртгэл (Free tier хангалттай)

## 1. Суулгах

```bash
npm install
cp .env.example .env.local
```

`.env.local`-ийг бөглөнө:

| Хувьсагч | Хаанаас |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Сайтын хаяг. Локалд `http://localhost:3000`, production-д Vercel-ийн домэйн |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → Publishable key |

> **Service role / secret key ашиглахгүй.** Бүх эрхийг RLS-ээр хязгаарласан тул publishable key хангалттай. `.env.local` git-д орохгүй (`.gitignore`).

## 2. Өгөгдлийн сан (Supabase)

Supabase CLI-г `npx`-ээр ажиллуулна (тусад нь суулгах шаардлагагүй).

```bash
npx supabase@3.5.0 login
npx supabase@3.5.0 link --project-ref <PROJECT_REF>
npx supabase@3.5.0 db push                                       # supabase/migrations/* → хүснэгт, RLS, storage bucket
npx supabase@3.5.0 db query --remote -f supabase/seed.sql        # жишээ 8 бүтээгдэхүүн
```

Supabase Dashboard дээр:

1. **Authentication → Sign In / Providers**: "Allow new users to sign up"-ийг **унтраана** (зөвхөн админ нэвтэрнэ).
2. **Authentication → Users → Add user**: админы имэйл, нууц үгээр хэрэглэгч үүсгэнэ ("Auto confirm" сонгоно).
3. Тэр хэрэглэгчийг админ болгоно (SQL Editor эсвэл CLI):

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@example.mn';
   ```

## 3. Ажиллуулах

```bash
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start      # build хийсний дараа
```

Шалгах (commit, deploy хийхээс өмнө):

```bash
npm run lint
npm run typecheck  # next typegen && tsc --noEmit
npm run build
```

## 4. Vercel-д deploy хийх

1. GitHub repo-г Vercel → **Add New → Project**-оор импортлоно (Framework: Next.js, тохиргоо өөрчлөхгүй).
2. **Environment Variables**-д дээрх 3 хувьсагчийг нэмнэ. `NEXT_PUBLIC_SITE_URL`-д production домэйнийг (`https://….vercel.app`) заавал оруулна — canonical, sitemap, Open Graph үүнийг ашиглана.
3. Deploy хийсний дараа Supabase → **Authentication → URL Configuration → Site URL**-д мөн production домэйнийг оруулна.
4. Production дээр шалгах: захиалга, холбоо барих формыг илгээж, `/admin`-д гарч байгааг харна.

## Компанийн мэдээлэл солих

Компанийн нэр, утас, имэйл, хаяг, ажлын цаг, сошиал холбоос, брэндийн өнгө **зөвхөн** [`src/config/site.ts`](src/config/site.ts)-д байна. Энэ нэг файлыг засахад бүх сайт шинэчлэгдэнэ.

Статик текстүүд: [`src/content/`](src/content/) (үйлчилгээ, FAQ, нүүрний хэсгүүд).

## Хавтасны бүтэц

```
src/
  app/(site)/        олон нийтийн хуудсууд, server action (zakhialga, kholboo-barikh)
  app/admin/         нэвтрэх, хамгаалагдсан админ хуудсууд, action
  components/        UI (ui/, layout/, home/, products/, forms/, admin/)
  config/site.ts     компанийн мэдээлэл
  content/           статик текст
  lib/               өгөгдлийн давхарга (data/), Zod схем (validation/), Supabase клиент, auth
  proxy.ts           /admin-ийн session шалгалт (Next 16-д middleware → proxy)
supabase/
  migrations/        схем, RLS, storage
  seed.sql           жишээ бүтээгдэхүүн
```

## Аюулгүй байдал

- Бүх хүснэгтэд RLS. Олон нийт зөвхөн идэвхтэй бүтээгдэхүүнийг уншина, `contact_messages`-д зөвхөн бичнэ.
- Захиалга зөвхөн `public.create_order` функцээр орно (`orders`/`order_items`-д шууд INSERT эрхгүй). Функц бүх оролтыг дахин шалгаж, үнийг `products`-оос авна.
- Админ хуудас 2 давхар хамгаалалттай: `proxy.ts` + server талд `requireAdmin()` (action, өгөгдлийн функц бүрт).
- Форм бүр client болон server дээр Zod-оор шалгагдана. Honeypot талбар, IP-ээр rate limit, DB-д утасны дугаараар rate limit (10 минутад 3).
- Хэрэглэгчийн текстийг HTML болгож рендер хийхгүй.
