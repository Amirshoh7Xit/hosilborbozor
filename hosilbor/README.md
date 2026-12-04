# Hosilbor (React)

Fermer hosilini e'lon qiladi, xaridor kerakli miqdorini narxi bilan ko'rib sotib oladi, admin hammasini jonli ko'radi.

- Sayt qismi: **React 18 + Vite** (`client/` papkasi, manba kod)
- Server: **Node.js**, qo'shimcha paketsiz (`server.js`)
- Tayyor (build qilingan) sayt `public/` papkasida turadi, shuning uchun ishga tushirish uchun **npm install shart emas**

## Ishga tushirish
1. Node.js 18 yoki yangiroq o'rnating (https://nodejs.org, LTS).
2. ZIP'ni oching. VS Code: File > Open Folder > ichida `server.js` turgan `hosilbor` papkasi.
3. Terminal > New Terminal, keyin:
   ```
   node server.js
   ```
4. Brauzerda: http://localhost:5173
5. To'xtatish: Ctrl + C.

Windows'da `ishga-tushirish.bat` ni ikki marta bossangiz ham bo'ladi.

## Vercel'ga joylash (server.js kerak emas)
Vercel'da fayl bazasi ishlamaydi, shuning uchun baza sifatida bepul **Upstash Redis** ishlatiladi.
1. https://upstash.com da ro'yxatdan o'ting, **Create Database** (Redis) qiling. Database sahifasida **REST API** bo'limidan `UPSTASH_REDIS_REST_URL` va `UPSTASH_REDIS_REST_TOKEN` ni nusxalang.
   (Yoki Vercel loyihangizda Storage > Marketplace > Upstash Redis ni ulang, o'zgaruvchilar avtomatik qo'shiladi.)
2. Kodni GitHub'ga yuklang. Vercel'da **Add New > Project** orqali shu repo'ni tanlang. Framework: **Other**. Sozlamalarga tegmang (`vercel.json` o'zi hal qiladi).
3. Deploy bosishdan oldin **Environment Variables** ga qo'shing:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `ADMIN_PASSWORD` (admin paroli, kamida 8 belgi, o'zingiz o'ylab toping)
   - `SESSION_SECRET` (ixtiyoriy, uzun tasodifiy matn)
4. Deploy. Saytda admin: login `admin`, parol `ADMIN_PASSWORD` dagi.

Vercel'da sahifa serverga har 8 soniyada murojaat qiladi (kompyuterda 3 soniya), bu Upstash bepul limitini tejaydi.
Env o'zgartirsangiz, **Redeploy** qiling.

## Admin
Login: `admin`. Parol birinchi ishga tushishda yaratiladi, terminalda chiqadi va `data/admin-parol.txt` faylida turadi.

## Demo akkauntlar
- Fermer: 90 111 11 11 / demo12345
- Xaridor: 90 555 55 55 / demo12345

## Sinab ko'rish: 500 kg kartoshka
1. Oddiy oyna: admin bo'lib kiring, "Jonli" bo'limini oching.
2. Incognito oyna: yangi fermer bo'lib ro'yxatdan o'ting, "+ Hosil sotaman" bilan 500 kg kartoshka qo'ying.
3. Telefon yoki boshqa brauzer: xaridor bo'lib kiring, kartoshkani oching, 100 kg yozing: narx chiqadi, "Sotib olish".
4. Hammada "400 kg qoldi" ko'rinadi. Fermer buyurtmani qabul qiladi yoki rad etadi (rad etilsa kg qaytadi).

Telefondan ochish: kompyuter va telefon bir Wi-Fi'da bo'lsin, terminaldagi "Telefonda" manzilini oching.

## Frontendni o'zgartirish (React)
```
cd client
npm install
npm run dev        # http://localhost:5174, server.js ham ishlab turishi kerak
npm run build      # natija ../public papkasiga tushadi
```
Asosiy fayllar: `client/src/App.jsx` (sahifalar), `store.jsx` (server bilan aloqa), `pages/` (har bir sahifa), `style.css`.

## Papkalar
```
server.js        kompyuterda ishga tushirish uchun
core.js          server mantig'i (hammasi shu yerda)
api/             Vercel funksiyasi
lib/             baza ulanishlari (fayl / Upstash)
public/          tayyor sayt (build natijasi)
client/          React manba kodi
data/            baza va rasmlar (avtomatik yaratiladi, GitHub'ga chiqmaydi)
```

## Eslatma
To'lov saytda olinmaydi. Bu mahalliy sinov versiyasi: internetga chiqarishdan oldin HTTPS, demo akkauntlarni o'chirish,
haqiqiy baza va zaxira nusxa kerak. Rasmlar: Fruits-360, Mihai Oltean, CC BY-SA 4.0 (qayta ishlangan),
https://github.com/fruits-360/fruits-360-original-size
