# Public appointment booking — বাংলা সেটআপ

হোমপেজে এখন account তৈরি বা sign-in ছাড়াই appointment request নেওয়া যায়। ভিজিটর শুধু **নাম, email, date এবং time** দেবে। Request প্রথমে `REQUESTED` status-এ থাকবে। Admin/Consultant staff `/appointments.html` থেকে আগের মতোই request confirm করবেন। Confirm করার পর Google Meet link থাকলে সেটি visitor-এর email-এ পাঠানো হবে।

## ১. Existing Oracle database হলে migration

SQL Developer-এ একই Oracle schema select করে `database/2026_12_public_appointments.sql` ফাইলটি **একবার** Run Script (F5) করুন। এতে:

- `consultant_appointment.applicant_id` nullable হবে, যাতে guest booking রাখা যায়।
- `guest_name` এবং `guest_email` column যোগ হবে।
- Existing registered applicant appointment, sequence, status এবং staff confirmation records মুছে যাবে না।

Fresh database হলে updated `database/original_schema.sql` ব্যবহার করুন। Fresh schema-তে আলাদা migration চালাতে হবে না।

## ২. Email পাঠানোর জন্য SMTP configuration

Staff appointment confirm করলে applicant-এর email address-এ meeting link পাঠানোর জন্য application server-এ SMTP credentials environment variable হিসেবে দিন। উদাহরণ (PowerShell):

```powershell
$env:SPRING_MAIL_HOST = 'smtp.gmail.com'
$env:SPRING_MAIL_PORT = '587'
$env:SPRING_MAIL_USERNAME = 'your-agency-email@gmail.com'
$env:SPRING_MAIL_PASSWORD = 'your-google-app-password'
$env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH = 'true'
$env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE = 'true'
$env:MAIL_FROM = 'your-agency-email@gmail.com'
```

Gmail ব্যবহার করলে সাধারণ account password নয়, 2-Step Verification চালু করে তৈরি করা App Password ব্যবহার করুন। Real SMTP host, username, password এবং sender address আপনার email provider অনুযায়ী সেট করতে হবে। এগুলো ZIP বা source code-এ লিখে রাখবেন না।

SMTP configured না থাকলেও appointment request ও staff confirmation database-এ কাজ করবে; তবে email পাঠানো হবে না এবং application log-এ warning থাকবে।

## ৩. Google Meet link

Google Meet API থেকে automatic real meeting link তৈরির জন্য আগের মতো `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` এবং `GOOGLE_REFRESH_TOKEN` configure করতে হবে। Google Meet integration configured না থাকলে staff confirmation করার সময় আগের মতোই valid `https://meet.google.com/...` link paste করতে পারবেন। Email notification সেই link-টাই visitor-কে পাঠাবে।

## ৪. ব্যবহার

1. Homepage খুলে **Book appointment** section-এ যান।
2. Name, email, preferred date ও time দিয়ে **Request appointment** চাপুন।
3. Admin/Consultant `/appointments.html` এ request, guest email এবং সময় দেখতে পাবেন।
4. Staff Google Meet integration ব্যবহার করে অথবা verified Meet URL paste করে Confirm করবেন।
5. SMTP configured থাকলে meeting link-সহ confirmation email visitor-এর inbox-এ যাবে।

## ৫. Existing booking

`/appointments.html`-এর authenticated applicant booking path, existing appointment status, staff confirm/cancel/complete actions এবং duration control সংরক্ষিত আছে। Public form আলাদা `/api/public/appointments` endpoint ব্যবহার করে; এটি account তৈরি করে না।
