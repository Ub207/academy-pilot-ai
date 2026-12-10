> Connected mode abhi verify nahi hua. Public demo ka data browser mein rehta hai. Test ke liye asli student ya parent ka data istemal na karein.

﻿# AcademyPilot AI istemal karne ki training

Yeh guide academy owner aur staff ke liye hai. Demo Mode abhi live hai. Connected Mode migration approval ke baad live hoga. Test records ke liye hamesha farzi naam aur farzi contact details istemal karein.

## 1. Demo Mode aur Connected Mode

- **Demo Mode:** "Open demo" dabayen. Data sirf isi browser mein save hota hai. Koi account ya database zaroori nahin.
- **Connected Mode:** Sign in karke apne academy ka data Supabase account mein save karein. Migration approval aur deployment ke baad yeh mode live hoga.
- Demo Mode ka browser data Connected Mode mein khud upload nahin hota. Naya account banane par workspace naya aur khali hota hai.

## 2. Register aur login

1. Landing page par **Sign in** dabayen.
2. Naya account banane ke liye **Create account** tab kholein.
3. Apna naam, academy ka naam, email aur password likhein. Password kam az kam 8 characters rakhein.
4. Account banane ke baad email confirmation ho sakta hai. Email mein aaye link par click karein.
5. Wapas aakar email aur password se **Sign in** karein.
6. Workspace band karne ke liye top bar mein **Sign out** dabayen.

Password bhool jayen to **Forgot password?** par click karein. Email par reset link aayega. Link ke zariye naya password set karein.

## 3. Academy create aur settings

Signup ke waqt diya gaya academy naam pehli academy bana deta hai. Membership aur owner access automatically ban jate hain.

1. **Academy Settings** kholein.
2. Academy ka naam, contact information, courses, pricing, trial duration, language, tone aur time zone set karein.
3. Connected Mode mein changes account mein save hote hain. Demo Mode mein changes isi browser mein save hote hain.
4. Courses ek line par ek likhein. Khali list save nahin hoti.

## 4. Student inquiry add karna

1. **Student Leads > Add inquiry** dabayen.
2. Adult contact ka naam likhein. Yeh field zaroori hai.
3. Email, phone, country, course, source aur notes bharein.
4. Status chunein: New, Contacted, Interested, Trial Booked, Enrolled ya Closed.
5. Next follow-up date set karein.
6. **Add inquiry** dabayen.
7. Search box se naam, course ya country se record talash karein. Filter se status ke mutabiq list dekhein.

Bachon ki zaati ya sensitive maloomat notes mein na likhein. Sirf adult contact aur learning preferences record karein.

## 5. Reply draft banana

1. **AI Reply Assistant** kholein.
2. Response type chunein, jaise Initial inquiry ya Free trial invitation.
3. Parent ya learner ka naam, course aur zaroori context likhein.
4. **Generate reply** dabayen.
5. Bina OpenAI key ke draft **Template Mode** mein banta hai. Iska matlab hai ke yeh tayyar template hai, real AI nahin.
6. AI key aur signed-in account ke saath draft **AI MODE** mein ban sakta hai.
7. Draft ko edit karein, phir **Copy** dabayen. App khud koi message nahin bhejti.

## 6. Follow-up aur trial class

### Follow-up

1. Inquiry edit karein aur next follow-up date set karein.
2. **Follow-ups** page par overdue, due today aur scheduled records dekhein.
3. Connected Mode mein inquiry edit karte waqt **Follow-up history** mein channel, outcome aur note likh kar **Log follow-up** dabayen.
4. History account mein save hoti hai. Demo Mode mein history save nahin hoti.

### Trial class

1. Inquiry edit karein ya **Trial Classes > Schedule a trial** dabayen.
2. Trial ki date aur time set karein. Status Trial Booked rakhein.
3. **Trial Classes** page par scheduled trial dekhein.
4. Class ke baad trial status Completed ya Cancelled karein.

## 7. Student enroll karna

1. Inquiry edit karein.
2. Status **Enrolled** chunein.
3. Save karein.
4. Overview par enrolled students ka count badal jayega.
5. Follow-up list se enrolled record nikal jata hai.

## 8. Supabase mein saved record dekhna

Yeh section sirf project administrator ke liye hai. Academy customer ko database access na dein.

1. Supabase dashboard kholein: https://supabase.com/dashboard/project/mjvnjevcpwgnwnbgoudz
2. **Table Editor** kholein: https://supabase.com/dashboard/project/mjvnjevcpwgnwnbgoudz/editor
3. `public` schema mein `leads` table kholein.
4. `adult_contact_name` ko `Fictional QA Adult` se filter karein.
5. Lead ki `id` copy karein.
6. `trials` table mein `lead_id` filter karein. Trial ka `academy_id` lead ke `academy_id` ke barabar hona chahiye.
7. `follow_up_events` table mein `lead_id` filter karein.
8. Registered users dekhne ke liye **Authentication > Users** kholein: https://supabase.com/dashboard/project/mjvnjevcpwgnwnbgoudz/auth/users
9. Schema relationships dekhne ke liye **Database > Schema Visualizer** kholein: https://supabase.com/dashboard/project/mjvnjevcpwgnwnbgoudz/database/schemas

Demo Mode ka record Supabase mein nahin milega, kyunki woh browser local storage mein hota hai. Browser mein dekhne ke liye Developer Tools > Application > Local Storage kholein aur `ap-leads` dekhein.

## 9. Kisi doosre academy owner ko demo dikhana

1. Pehle landing page par problem samjhayein: inquiries alag jagah hoti hain aur follow-up bhool jate hain.
2. **Open demo** dabayen. Overview mein inquiries, follow-ups, trials aur enrolled count dikhayen.
3. Student Leads mein ek farzi inquiry add karein. Search aur edit dikhayen.
4. AI Reply Assistant mein Free trial invitation ka draft banayen. Batayein ke Template Mode tayyar template hai aur message khud nahin jata.
5. Follow-ups aur Trial Classes dikhayen. Trial status update karein.
6. Inquiry ko Enrolled karein aur Overview par count dikhayen.
7. Academy Settings mein courses, pricing, tone, language aur time zone dikhayen.
8. Page reload karke dikhayen ke Demo record isi browser mein mehfooz hai.
9. Aakhir mein batayein: Connected Mode approval ke baad data account mein cloud save hoga. Customer ko sirf public application URL dena hai, database credentials nahin.

## 10. Demo ke doran yaad rakhne wali baatein

- Sirf farzi test data istemal karein.
- Har reply ko send karne se pehle review karein.
- App automatic email ya WhatsApp message nahin bhejti.
- Customer ke saath Supabase, Vercel ya GitHub admin access share na karein.
- Password, OTP, token ya service-role key kabhi chat ya screenshot mein na dikhayen.
