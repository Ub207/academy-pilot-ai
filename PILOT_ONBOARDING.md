# Al-Mizan Academy pilot onboarding

## Owner ke saath checklist

- [ ] Pehle do fictional accounts se hosted signup, confirmation, password reset, logout/relogin, inquiry save/refresh aur academy isolation ka result PROGRESS.md mein PASS dekhein. Is se pehle demonstration mein fictional records hi rakhein.
- [ ] Pilot ke approved URL aur owner ke controlled inbox ki tasdeeq karein. Maujooda Vercel preview par Vercel authentication lagi hai. Customer ko administrative access dene ki zarurat nahi.
- [ ] Owner apna password khud set kare aur confirmation link usi browser profile mein khole. Login ke baad academy ka naam aur khali workspace verify karein.
- [ ] Owner ke saath Academy Settings mein course names check karein. Al-Mizan ki list Noorani Qaida, Quran Reading with Tajweed, Hifz-ul-Quran, Arabic Language, Hadith and Seerah, aur Islamic Studies hai.
- [ ] Trial duration **20 minutes** rakhein. Pricing text mein **No registration fee** likhein. Tuition fee, class timings, contact details aur time zone owner se confirm karein.
- [ ] Aik fictional inquiry se owner ko follow-up date, trial booking, editable parent reply aur enrollment count dikhayen. Reload aur dobara sign-in ke baad record check karein.
- [ ] Owner se confirm karein ke woh apni pehli inquiry khud save, update aur retrieve kar sakta hai. Phir pehle real parent ka sirf zaroori contact aur course interest record karein.

## Sales demo mein kya dikhaya ja sakta hai

| Feature | Tasdeeq ka scope |
|---|---|
| Inquiry add/edit aur refresh ke baad dobara kholna | Protected preview ke browser demo mein 390px mobile aur 1366px desktop dono par pass. Dono sizes par fictional parent ka record refresh ke baad khula aur Enrolled status save hua. Demo records usi browser mein rehte hain. |
| Follow-up date, trial booking, completion aur enrollment counts | Browser QA mein fictional inquiry par counts aur status changes verify hue. |
| Editable parent reply aur free-trial invitation | Browser mein editing available hai. Protected Vercel preview ke reply API ne 20-minute trial ke liye Template Mode return kiya. |
| Inquiry aur trial aik saath save karna | Local PostgreSQL rollback, retry aur persistence tests pass. Linked Supabase ne transactional migration apply ki. Hosted signed-in workflow ka result PROGRESS.md mein dekhein. |
| Academy privacy controls | Hosted schema par RLS aur anonymous read restriction verify hui. Do identities ka local PostgreSQL test pass hai. Hosted two-account acceptance abhi pending hai. |

Live AI, email delivery, password recovery aur cross-device account persistence ko customer ke saamne verified tab kahein jab un ka hosted test record maujood ho. Teen minute ki presentation ke liye DEMO_SCRIPT.md kholein.
