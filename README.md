# Dadaga tug‘ilgan kun kartasi (Vercel)

## Joylash
1. Bu papkani GitHub'ga yuklang (yoki `vercel` buyrug‘i bilan to‘g‘ridan-to‘g‘ri).
2. vercel.com da **Add New → Project** orqali shu repozitoriyani tanlang. Sozlamalarga tegmang (Framework: Other).
3. Loyiha ichida **Storage** bo‘limiga kiring va **Upstash for Redis** ni qo‘shib, loyihaga ulang (bepul tarif yetadi). Vercel `KV_REST_API_URL` va `KV_REST_API_TOKEN` ni o‘zi qo‘shadi.
4. **Settings → Environment Variables** ga `ADMIN_KEY` nomi bilan o‘zingiz o‘ylab topgan uzun maxfiy so‘z qo‘shing.
5. **Redeploy** qiling.

## Karta egasi sifatida kirish
Kartani bir marta shunday oching: `https://SIZNING-SAYT.vercel.app/?admin=MAXFIY_SOZ`
Brauzer kalitni eslab qoladi. Shundan keyin "Murojaatni o‘zgartirish" tugmasi paydo bo‘ladi va istalgan tilakni o‘chira olasiz.
Dadangizga esa oddiy havolani yuboring (`?admin=` siz).

## Eslatma
- Har bir imzo qo‘yuvchi o‘z brauzerida bitta tilak yoza oladi va uni tahrirlay oladi.
- Sahifadagi `id="snap"` blokida zaxira tilaklar bor. Baza ishlamay qolsa, shular ko‘rinadi.
