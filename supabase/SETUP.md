# إعداد تشغيل مَدار

## 1. قاعدة بيانات المشاركات
1. افتح مشروع Supabase المرتبط بمَدار.
2. انتقل إلى **SQL Editor** ثم **New query**.
3. انسخ محتوى `schema.sql` وشغّله مرة واحدة.
4. من **Project Settings → API** انسخ عنوان المشروع ومفتاح `anon/public` ومفتاح `service_role/secret`.

## 2. متغيرات Vercel
أضف المتغيرات التالية إلى مشروع Vercel في **Settings → Environment Variables**، ثم أعد النشر:

- `NEXT_PUBLIC_SUPABASE_URL`: عنوان مشروع Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: مفتاح anon/public.
- `SUPABASE_SERVICE_ROLE_KEY`: مفتاح service_role/secret. يبقى سرياً على الخادم ولا يوضع في متغير يبدأ بـ NEXT_PUBLIC.
- `MADAR_ADMIN_PASSWORD`: كلمة مرور قوية تختارها لدخول `/admin`.
- `MADAR_SESSION_SECRET`: قيمة عشوائية طويلة وفريدة لتوقيع جلسة الإدارة.

يمكن توليد قيمة سرية محلياً بأمر:
```bash
openssl rand -hex 32
```

## 3. إدارة المشاركات
بعد اكتمال الإعداد، افتح `/admin` على الموقع وسجّل الدخول بكلمة مرور الإدارة. ستتمكن من مراجعة المشاركات، نشرها أو استبعادها، وإرفاق ردّك بها. تظهر المشاركات المنشورة فقط للزوار.

**مهم:** لا تشارك مفاتيح Supabase السرية أو كلمة مرور الإدارة في المحادثات أو في ملفات المستودع.
