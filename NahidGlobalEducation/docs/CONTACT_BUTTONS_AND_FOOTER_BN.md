# Contact buttons এবং footer update — confirmed details

তোমার দেওয়া contact details website-এ বসানো হয়েছে:

- **Call (Bangladesh):** 01819-851900 → `tel:01819851900`
- **WhatsApp:** +370 660 65627 → https://wa.me/37066065627
- **Facebook:** https://www.facebook.com/nahidglobaleducation
- **Instagram:** https://www.instagram.com/mridul358/
- **Developer:** https://dider63.github.io/BrainFy-Web-Solutions/

## কোথায় দেখাবে

1. Homepage ও database country directory-এর header-এ Call ও WhatsApp buttons আছে; footer-এ phone numbers, Facebook, Instagram এবং developer link আছে।
2. Contact page-এ আলাদা Call এবং WhatsApp CTA, Facebook ও Instagram link আছে।
3. অন্যান্য marketing pages-এ header-এ call/WhatsApp, footer-এ contact links রয়েছে।
4. Mobile-এ links keyboard/touch accessible; external WhatsApp/social links নতুন tab-এ খুলবে।

## Number বদলাতে হলে

`src/main/resources/application.properties`-এ এখন তোমার দেওয়া নম্বর default হিসেবে সেট করা। ভবিষ্যতে বদলাতে environment variables ব্যবহার করতে পারো:

```powershell
$env:NGE_PUBLIC_CONTACT_PHONE = "01819-851900"
$env:NGE_PUBLIC_WHATSAPP_PHONE = "+37066065627"
```

`/api/public-contact` এখন আলাদাভাবে `phone` ও `whatsapp` field দেয়। JavaScript unavailable হলেও ওয়েবপেজের default direct links কাজ করবে। Social URLs HTML-এ দেয়া আছে; marketing pages regenerate করলে `scripts/build_public_site.py`-এও ওই একই official URLs রাখা হয়েছে।

**SQL migration প্রয়োজন নেই।** Existing login, database, visa, admin এবং profile-photo flow অপরিবর্তিত।
