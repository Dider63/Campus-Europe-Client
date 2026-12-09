# Homepage promotional cards & visa-card theme (November 2026)

## কী পরিবর্তন হয়েছে

- Homepage-এর hero graduate photo-র ঠিক নিচে **২টি clickable promotional card** যুক্ত হয়েছে।
- এগুলো real Oracle API (`/api/visa-catalog`) থেকে পাওয়া active visa rules দিয়ে তৈরি হয়। Visa name, destination এবং uploaded image database থেকেই আসে।
- Promo cards-এ click বা keyboard-এর Enter চাপলে `/visa-details.html?id=...` খুলবে।
- সক্রিয় visa rule যথেষ্ট না থাকলে বিকল্প হিসেবে existing Countries / Visa Catalog page-এ যাওয়ার navigation card দেখাবে; কোনো fake event, location, date বা price তৈরি করা হয় না।
- Homepage-এর সব visa-option cards এবং full `/catalog.html`-এর visa cards-এর background: **#10164c**, action buttons: **#e84b37**।
- Country cards-এর base background-ও navy; তাদের action button coral।
- Uploaded photo থাকলে `object-fit: cover` দিয়ে full-width fixed-height media area ভরে দেখানো হয়। Photo না থাকলে navy decorative image area দেখা যায়; কোনো white blank media gap থাকে না।
- Existing Oracle API, schema, admin uploads, authentication ও protected sections পরিবর্তন করা হয়নি।

## পরীক্ষা ও ব্যবহার

1. আগের image upload feature-এর জন্য `database/2026_11_add_card_images.sql` এখনও প্রযোজ্য যদি এখনও run না করে থাকেন। এই **নতুন UI update-এর জন্য নতুন SQL দরকার নেই**।
2. Project চালু করে homepage refresh করুন; page active visa rules load করলে promo cards দেখাবে।
3. Admin panel থেকে type/country image upload বা replace করে refresh করুন; card-এর ছবি স্বয়ংক্রিয়ভাবে update হবে।
4. Promo ও visa card-এ mouse click বা Tab/Enter দিয়ে navigation check করুন।

## সীমাবদ্ধতা

এই update-এ application-day/event data যোগ করা হয়নি, কারণ বর্তমান database schema-তে events table নেই। আপনার দেওয়া PFEC event sample-এর date বা claims ব্যবহার করা হয়নি। Live Oracle-এ integration test এখানে সম্ভব হয়নি; frontend scripted browser tests-এ mock API ব্যবহার করা হয়েছে।
