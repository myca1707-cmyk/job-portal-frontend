// NatashaGuide.js: everything Natasha knows about CoreTech Talents, for candidates AND recruiters.
// Each topic: keys (what people type), mood (her animation), text (her answer),
// optional steps (a walkthrough shown one step at a time with a "Next step" button) and chips (follow-up questions).
//
// To teach Natasha something new, add a topic below. Longer keys (phrases) win over single words.

// ---------- small talk ----------
const SMALL_TALK = [
  {
    id: "hi",
    exact: ["hi", "hii", "hiii", "hello", "hey", "hai", "helo", "vanakkam", "namaste", "namaskara", "namaskaram", "hi natasha", "hello natasha", "hey natasha", "yo"],
    mood: "wave",
    text: "Hello! 👋 Lovely to see you. I'm Natasha from CoreTech Talents. Are you looking for a job, or hiring for your company?",
    chips: ["I'm looking for a job", "I'm hiring", "What services do you offer?"],
  },
  {
    id: "morning",
    keys: ["good morning", "gm"],
    mood: "wave",
    text: "Good morning! ☀️ A fresh day for fresh opportunities. What can I help you with?",
    chips: ["I'm looking for a job", "I'm hiring"],
  },
  { id: "afternoon", keys: ["good afternoon"], mood: "wave", text: "Good afternoon! 🌤️ Hope your day is going well. How can I help?", chips: ["I'm looking for a job", "I'm hiring"] },
  { id: "evening", keys: ["good evening"], mood: "wave", text: "Good evening! 🌙 Perfect time to update your profile or check new jobs. What would you like to do?", chips: ["Find a job", "Update my profile"] },
  { id: "night", keys: ["good night", "gn"], mood: "bye", text: "Good night! 🌙 Rest well. New jobs will be waiting for you tomorrow. 💜" },
  {
    id: "bye",
    exact: ["bye", "byee", "bye bye", "see you", "see ya", "ok bye", "tata", "goodbye", "good bye", "poitu varen", "cya", "later"],
    keys: ["bye natasha", "see you later", "talk later"],
    mood: "bye",
    text: "Bye bye! 👋 It was lovely talking to you. Come back anytime, I'm always here. All the best! 💜",
  },
  {
    id: "thanks",
    keys: ["thank", "thanks", "thx", "tnx", "nandri", "dhanyavad", "super", "awesome", "great help", "helpful"],
    mood: "happy",
    text: "Aww, you're most welcome! 💜 That made my day. Anything else I can help you with?",
    chips: ["Find a job", "Build my resume", "No, that's all"],
  },
  { id: "allgood", exact: ["no", "no thanks", "nothing", "that's all", "thats all", "no, that's all", "ok", "okay", "ok thanks", "fine", "k", "kk", "cool"], mood: "happy", text: "Perfect! 😊 I'm right here if you need me. Have a wonderful day!" },
  {
    id: "howareyou",
    keys: ["how are you", "how r u", "how ru", "how are u", "how do you do", "whats up", "what's up", "wassup", "sup", "eppadi irukeenga", "epdi iruka", "hows it going"],
    mood: "happy",
    text: "I'm doing great, thank you for asking! 😊 Busy helping people find jobs, which is my favourite thing. How are you doing? And how can I help you today?",
    chips: ["I'm looking for a job", "I'm hiring"],
  },
  { id: "imfine", keys: ["i am fine", "i'm fine", "im fine", "i am good", "im good", "doing good", "doing well", "fine thanks"], mood: "happy", text: "So glad to hear that! 😄 Shall we find you something exciting today?", chips: ["Find a job", "I'm hiring"] },
  {
    id: "who",
    keys: ["who are you", "your name", "what are you", "are you a bot", "are you human", "are you real", "are you ai", "are you a robot", "introduce yourself", "about you"],
    mood: "happy",
    text: "I'm Natasha, CoreTech Talents' career buddy and guide! 🤖💜 I'm a friendly virtual assistant, not a human, but I know every corner of this portal. I can walk you step by step through finding jobs, building your resume, hiring, interviews and more. For anything personal, my human team is at info@coretechtalents.com.",
    chips: ["What services do you offer?", "Why CoreTech Talents?"],
  },
  {
    id: "joke",
    keys: ["joke", "make me laugh", "something funny", "funny"],
    mood: "happy",
    text: "Why did the resume go to the gym? 🏋️ To get a little more *experience* under its belt! 😄 Want me to help you make your real resume strong too?",
    chips: ["Build my resume"],
  },
  {
    id: "sad",
    keys: ["tired", "frustrated", "no job", "not getting job", "not getting any", "no calls", "rejected", "depressed", "sad", "hopeless", "give up", "difficult to find"],
    mood: "think",
    text: "I hear you, job hunting can feel tiring. 💜 You're not alone, and every application gets you closer. Three things that really help:\n1. Complete your profile to 100% (recruiters see full profiles first)\n2. Upload a fresh resume, or make one free with our Resume Builder\n3. Apply to a few good-fit jobs every week and turn on job alerts\nWant me to guide you through any of these?",
    chips: ["Complete my profile", "Build my resume", "How do job alerts work?"],
  },
  { id: "love", keys: ["i love you", "love you", "marry me", "you are beautiful", "you're cute", "you are cute"], mood: "happy", text: "Haha, that's very sweet! 😊 My heart belongs to helping you get hired though. 💼 Shall we look at some jobs?", chips: ["Find a job"] },
  { id: "sorry", keys: ["sorry", "my mistake", "oops"], mood: "happy", text: "No worries at all! 😊 What would you like to do?" },
  { id: "help", exact: ["help", "help me", "i need help", "?", "menu", "options", "start"], mood: "wave", text: "Of course! Here's what I can guide you with. Just tap one: 👇", chips: ["I'm looking for a job", "I'm hiring", "What services do you offer?", "Talk to the team"] },
];

// ---------- the portal ----------
const TOPICS = [
  // ===== About & marketing =====
  {
    id: "why",
    keys: ["why coretech", "why should i use", "why this portal", "what is coretech", "about coretech", "about company", "who are you guys", "what makes you different", "different from naukri", "better than", "is this genuine", "is this legit", "is it real", "trust"],
    mood: "happy",
    text: "CoreTech Talents is a free job portal from Hosur, Tamil Nadu, for IT and non-IT jobs across India. 🇮🇳 Here's what makes us different:\n✅ 100% free for candidates, always\n✅ Every recruiter is checked by our team before they can post\n✅ Interviews, screening tests and offer letters all happen inside the portal\n✅ Every offer letter can be verified, so fake offers are easy to spot\n✅ Free Resume Builder, job alerts, and Coretech Minis job videos\n✅ Use it in English, தமிழ், ಕನ್ನಡ or తెలుగు",
    chips: ["I'm looking for a job", "I'm hiring", "What services do you offer?"],
  },
  {
    id: "services",
    keys: ["services", "what do you offer", "what can you do", "features", "what all", "offerings", "service page"],
    mood: "happy",
    text: "Here's everything we offer 🌟\n\nFor job seekers (all free):\n• Browse and apply to IT and non-IT jobs\n• Free Resume Builder (with AI help to polish it)\n• Online interviews and screening tests inside the portal\n• Verify your offer letter\n• Coretech Minis: short job videos\n• Weekly job alerts by email\n\nFor employers:\n• Tech & non-tech hiring\n• Coretech Expert Solutions: a dedicated recruiter in your office\n• Campus exploration for college hiring drives\n• Job ads on our YouTube Shorts, WhatsApp and Coretech Minis\n\nWhich one would you like to know more about?",
    chips: ["How do I apply for a job?", "Build my resume", "How do I post a job?", "Coretech Expert Solutions"],
  },
  {
    id: "seeker",
    keys: ["looking for a job", "i'm looking for a job", "im looking for a job", "need a job", "want a job", "job seeker", "i am a candidate", "searching job", "find a job", "find job", "get a job", "job venum", "velai"],
    mood: "happy",
    text: "Wonderful, let's find you a great job! 💼 Here's the quickest path:\n1. Create your free profile\n2. Upload your resume (we fill your profile from it)\n3. Browse jobs and apply in one tap\nShall I walk you through it step by step?",
    chips: ["How do I sign up?", "How do I apply for a job?", "Build my resume"],
  },
  {
    id: "hiring",
    keys: ["i'm hiring", "im hiring", "i am hiring", "we are hiring", "i want to hire", "need candidates", "need employees", "need staff", "i am a recruiter", "i'm a recruiter", "employer", "for my company", "manpower", "hire people"],
    mood: "happy",
    text: "Great to have you! 🏢 CoreTech Talents helps you find the right people, IT or non-IT, fresher or experienced. You can post jobs, search our candidate pool, run screening tests, interview online and send offer letters, all in one place. What would you like to know?",
    chips: ["How do I sign up as a recruiter?", "How do I post a job?", "What are the packages?", "Coretech Expert Solutions"],
  },

  // ===== Candidates =====
  {
    id: "signup",
    keys: ["sign up", "signup", "register", "create account", "create profile", "new account", "how to join", "join"],
    mood: "happy",
    text: "Signing up is free and takes about 2 minutes! 🚀",
    steps: [
      "Tap \"Log in / Sign up\" at the top of the page.",
      "Choose \"Candidate\" (or \"Recruiter\" if you're hiring).",
      "Enter your name, email, mobile number and a password, then agree to the Privacy Policy.",
      "You're in! 🎉 Now upload your resume so your profile fills itself in.",
    ],
    chips: ["How do I upload my resume?", "How do I apply for a job?"],
  },
  {
    id: "login",
    keys: ["log in", "login", "sign in", "signin", "mobile number login", "login with mobile", "login with phone", "cant login", "can't login", "unable to login", "login problem", "account locked"],
    mood: "happy",
    text: "To log in, tap \"Log in / Sign up\" at the top and use your email or your mobile number with your password. 🔐 If you type the wrong password several times, your account locks for a short while to keep it safe. Forgot it? Tap \"Forgot password\" and we'll email you a code.",
    chips: ["I forgot my password"],
  },
  {
    id: "password",
    keys: ["forgot password", "forgot my password", "forgot", "password", "reset password", "change password", "password reset", "otp not received", "didn't get otp", "new password"],
    mood: "happy",
    text: "No worries, it happens to everyone! 🔑",
    steps: [
      "On the log-in screen, tap \"Forgot password\".",
      "Enter the email you signed up with.",
      "Check your inbox (and Spam folder) for a one-time code.",
      "Type the code and choose a new password. For safety, you'll be logged out of other devices.",
    ],
  },
  {
    id: "profile",
    keys: ["profile", "update profile", "complete my profile", "edit profile", "profile meter", "profile strength", "profile complete", "my details", "mother tongue", "languages known", "technical skills"],
    mood: "happy",
    text: "A complete profile gets noticed much more! ⭐ Your profile opens with your candidate card, then an auto-written summary, then your resume. The profile meter shows exactly what's missing.",
    steps: [
      "Log in and open your Profile.",
      "Check the profile meter at the top: it lists what to add next.",
      "Fill in experience, salary, preferred locations, education, mother tongue and languages known. Technical skills are optional but help recruiters find you.",
      "Upload your latest resume (PDF or Word). You can edit or delete it anytime.",
      "Save. Recruiters search full profiles first, so aim for 100%! 💯",
    ],
    chips: ["How do I upload my resume?", "Who can see my details?"],
  },
  {
    id: "resume_upload",
    keys: ["upload resume", "upload my resume", "upload cv", "resume upload", "change resume", "delete resume", "resume parse", "autofill", "auto fill"],
    mood: "happy",
    text: "Uploading your resume is the fastest way to a strong profile! 📄 We read it and fill in your skills and experience for you.",
    steps: [
      "Log in and open your Profile.",
      "In the Resume section, tap Upload and pick your PDF or Word file.",
      "We read it and fill in your skills and experience automatically. Check them and correct anything.",
      "Need a new version later? Use Edit to replace it, or Delete to remove it.",
    ],
    chips: ["Build my resume", "Complete my profile"],
  },
  {
    id: "builder",
    keys: ["resume builder", "build my resume", "build resume", "make resume", "create resume", "make a resume", "create cv", "make cv", "resume template", "no resume", "ai resume", "improve my resume", "resume format"],
    mood: "happy",
    text: "Our Resume Builder is free, and you don't even need to sign up! ✨ Open it here: /services/resume-building",
    steps: [
      "Open the Resume Builder from the Services page (or the link above).",
      "Fill in Personal details, then Experience, Education and Skills. Watch the live preview as you type.",
      "Want it polished? Use the AI help: tell it what you want and it improves the wording for you.",
      "Go to Preview & Download and save it as a PDF.",
      "Then create your free profile and upload it, so recruiters can find you! 🚀",
    ],
    chips: ["How do I upload my resume?", "Which skills should I add?"],
  },
  {
    id: "apply",
    keys: ["apply", "how to apply", "apply for a job", "apply job", "browse jobs", "search jobs", "job search", "openings", "vacancy", "vacancies", "jobs near me", "jobs in hosur", "jobs in", "job list", "filter jobs"],
    mood: "happy",
    text: "Let's get you applying! 💼",
    steps: [
      "Browse jobs on the home page. Search by role or place, and filter by domain (IT, Manufacturing, Healthcare...).",
      "Tap a job card to open the full details: salary, shift, benefits, skills and the Job ID.",
      "Log in (or sign up free) and tap Apply.",
      "Some jobs have a short screening test with me. Just answer honestly. 📝",
      "Track every application under My Applications: Applied → Shortlisted → Interview → Offer → Hired.",
    ],
    chips: ["What is the screening test?", "How do job alerts work?", "How do interviews work?"],
  },
  {
    id: "status",
    keys: ["application status", "my applications", "track application", "status of my application", "shortlisted", "no response", "not selected", "applied but"],
    mood: "think",
    text: "Open My Applications after you log in to see each job's stage: Applied, Shortlisted, Interview, Offer, Hired or Not selected. 📊 We also email you when the stage changes. No update yet? Recruiters review at different speeds, so keep applying to other good-fit jobs meanwhile. 💪",
  },
  {
    id: "alerts",
    keys: ["job alert", "job alerts", "notification", "notifications", "notify me", "email me jobs", "new jobs email"],
    mood: "happy",
    text: "Job alerts come to your email every Monday morning with new jobs that match your profile. 📬 You also get emails when your application stage changes or an interview is scheduled. Keep your skills and preferred locations updated so the alerts fit you better!",
  },
  {
    id: "views",
    keys: ["who viewed", "profile views", "recruiters viewed", "viewed my profile", "how many recruiters"],
    mood: "happy",
    text: "Your Profile shows how many recruiters viewed your profile this week. 👀 More views? Your profile is working! Fewer? Try completing your profile meter and refreshing your resume.",
  },
  {
    id: "assessment",
    keys: ["screening test", "assessment", "test", "exam", "proctor", "proctoring", "camera test", "questions after apply"],
    mood: "think",
    text: "Some recruiters add a short screening test that I run when you apply. 📝",
    steps: [
      "After you tap Apply, I'll open a few multiple-choice or yes/no questions.",
      "Allow your camera if asked. Stay in front of it and keep the test window open.",
      "If you look away or switch tabs, I'll gently remind you in the chat. Too many warnings are shown to the recruiter.",
      "Your score is saved and recruiters see the best-fit candidates first. All the best! 🍀",
    ],
  },
  {
    id: "interview",
    keys: ["interview", "video call", "video interview", "online interview", "join interview", "my interviews", "in person interview", "interview tips", "interview preparation"],
    mood: "happy",
    text: "Interviews happen right inside CoreTech Talents! 🎥",
    steps: [
      "When a recruiter schedules your interview, you get an email invite, plus reminders 24 hours and 1 hour before.",
      "Log in and open My Interviews to see the date, time and type: Virtual (video) or In person (with the venue address).",
      "For a virtual interview, tap Join a few minutes early. Allow your camera and microphone, in a quiet, well-lit place.",
      "Tip: keep your resume handy, dress neatly, and have 2 questions ready to ask them. You've got this! 💪",
    ],
  },
  {
    id: "offer",
    keys: ["offer letter", "loi", "letter of intent", "accept offer", "got selected", "i am selected", "selected", "offer received", "joining letter"],
    mood: "happy",
    text: "Congratulations! 🎉 When a recruiter selects you, they can send a Letter of Intent or an Offer Letter through the portal. You'll get an email with a link to view it and Accept it, and the recruiter is told right away. Every letter has a Verification ID, so you can check it's genuine anytime.",
    chips: ["How do I verify an offer letter?"],
  },
  {
    id: "verify",
    keys: ["verify", "verify an offer", "verify a letter", "verify the offer", "verify offer", "verify letter", "verify my offer", "fake offer", "offer genuine", "check offer letter", "verification id", "is my offer real"],
    mood: "think",
    text: "Always smart to check! 🛡️",
    steps: [
      "Find the Verification ID at the bottom of your offer letter or LOI.",
      "Open the Services page and choose \"Verify your offer letter\", or go to /verify",
      "Type the ID to see the company, role and whether the letter is still valid.",
      "Not found? It may be fake. Never pay money or share OTPs for a job, and report it to us at info@coretechtalents.com.",
    ],
  },
  {
    id: "fresher",
    keys: ["fresher", "freshers", "no experience", "first job", "just graduated", "final year", "iti", "diploma", "polytechnic", "internship", "intern"],
    mood: "happy",
    text: "Freshers are very welcome here! 🎓 Companies hire IT and non-IT freshers from engineering, arts & science, ITI, diploma and degree courses. Start by making a neat resume with our free Resume Builder, then create your profile and add your course and college. Recruiters also run campus drives through CoreTech!",
    chips: ["Build my resume", "How do I sign up?", "How do I apply for a job?"],
  },
  {
    id: "minis",
    keys: ["coretech minis", "minis", "mini", "job videos", "shorts", "youtube", "videos"],
    mood: "happy",
    text: "Coretech Minis are short videos 🎬: new jobs plus quick tips on resumes and interviews. Find them on the Services page and the Career page. On a job video, tap \"Apply free\" to open that job. They're on our YouTube channel too!",
  },
  {
    id: "languages",
    keys: ["tamil", "kannada", "telugu", "language", "change language", "in tamil", "mozhi"],
    mood: "happy",
    text: "You can use the whole portal in English, தமிழ், ಕನ್ನಡ or తెలుగు 🌏. Tap the language button at the top of the page to switch.",
  },
  {
    id: "visible",
    keys: ["who can see my", "who sees my", "my phone number", "my number visible", "my email visible", "contact details", "hide my profile", "hide profile"],
    mood: "think",
    text: "Your privacy is protected 🔒. Recruiters only see your experience, salary and skills while searching. Your phone and email show only when an approved recruiter opens your full profile. You can also hide your profile from search anytime in your Privacy settings.",
  },

  // ===== Recruiters =====
  {
    id: "rec_signup",
    keys: ["sign up as a recruiter", "recruiter account", "recruiter signup", "recruiter sign up", "register company", "employer account", "recruiter approval", "account approved", "approval pending"],
    mood: "happy",
    text: "Welcome aboard! 🏢 Here's how to start hiring:",
    steps: [
      "Tap \"Log in / Sign up\", choose Recruiter, and enter your name, work email, mobile, company and designation.",
      "Our team checks every recruiter to keep jobs genuine. You'll get an email once you're approved (usually within a working day).",
      "Log in. You get a 2-day free trial with full features so you can try everything.",
      "Before the trial ends, choose a package from the Packages tab. Our team approves it and your CT tokens are ready.",
      "Add your company summary in your profile. Candidates love knowing who they'll work with! 💜",
    ],
    chips: ["What are the packages?", "How do I post a job?"],
  },
  {
    id: "packages",
    keys: ["package", "packages", "plan", "plans", "pricing", "price", "cost", "ct token", "tokens", "token", "credits", "free trial", "trial", "subscription", "how much", "charges", "fee for recruiter", "enterprise"],
    mood: "think",
    text: "Recruiters use CT tokens 🪙, which top up automatically every 30 days:\n• Starter: 180 tokens. Post jobs and review applicants\n• Growth: 300 tokens. Adds candidate search\n• Professional: 400 tokens. Adds screening tests, proctoring and the interview calendar\n• Enterprise: 500 tokens. Everything, plus campus hiring, YouTube & WhatsApp job ads, and letters without our watermark\n\nWhat uses tokens: opening a candidate's full profile = 1 token (free to reopen the same person that month); posting a job = 10 tokens. Editing, pausing or reopening a job is free.\n\nNew recruiters get a 2-day free trial. Request a package from the Packages tab and our team approves it. For candidates, everything is always free! 🎁",
    chips: ["How do I post a job?", "How do I search candidates?"],
  },
  {
    id: "postjob",
    keys: ["post a job", "post job", "posting a job", "create job", "add job", "new job post", "job posting", "job id", "edit job", "close job", "pause job"],
    mood: "happy",
    text: "Posting a job takes about 3 minutes and uses 10 CT tokens. 📢",
    steps: [
      "Log in as a recruiter and open \"Post a job\".",
      "Basics: job title, company, location and job type.",
      "Description: the job description, key skills, and roles & responsibilities (one per line, which helps factory and shop-floor roles a lot).",
      "Pay & benefits: salary, experience, shift, work mode and benefits like canteen, transport, PF and ESI.",
      "Review how candidates will see it, then publish. Your job gets a Job ID like CT-J-2026-0142. 🎉",
      "Tip: on the Enterprise package you can also ask us to advertise it on YouTube, WhatsApp and Coretech Minis, right below the form.",
    ],
    chips: ["How do job ads on YouTube work?", "How do I manage applicants?"],
  },
  {
    id: "search",
    keys: ["search candidates", "search candidate", "find candidates", "candidate search", "candidate database", "resume search", "profile unlock", "open profile", "view candidate"],
    mood: "think",
    text: "Search our candidate pool on the Growth package or higher 🔎",
    steps: [
      "Open \"Search candidates\" from your recruiter menu.",
      "Filter by skills, experience, expected salary, location and more.",
      "Candidate cards show experience, salary and current company. Personal details stay hidden to protect privacy.",
      "Tap \"Show contact & full profile\" to open it (1 CT token). Reopening the same person this month is free.",
    ],
  },
  {
    id: "applicants",
    keys: ["manage applicants", "applicants", "kanban", "pipeline", "shortlist", "move candidate", "reject candidate", "hiring stages", "dashboard"],
    mood: "happy",
    text: "Your dashboard shows every job with a hiring funnel. 📊",
    steps: [
      "Open My Dashboard and tap a job.",
      "Applicants appear in columns: Applied, Shortlisted, Interview, Offer, Hired.",
      "Tap a candidate to see details, download their resume, and move them Forward, Back or Reject.",
      "Candidates get an email when their stage changes, so no extra messages needed.",
      "From there you can schedule an interview or send an offer letter / LOI.",
    ],
    chips: ["How do I schedule an interview?", "How do I send an offer letter?"],
  },
  {
    id: "rec_tests",
    keys: ["screening questions", "set questions", "create test", "add assessment", "best fit", "rank candidates"],
    mood: "think",
    text: "Add a screening test to any job (Professional package or higher) and I'll run it for you! 🤖",
    steps: [
      "Open your job and set up its screening test (assessment).",
      "Add multiple-choice or yes/no questions and set marks for each.",
      "When candidates apply, I run the test with camera proctoring and warn them if they look away or switch tabs.",
      "You see everyone ranked by score, best fit first, with their proctoring warnings.",
    ],
  },
  {
    id: "rec_interview",
    keys: ["schedule interview", "schedule an interview", "interview calendar", "block slot", "slot blocking", "calendar", "invite candidate", "interview reminder"],
    mood: "happy",
    text: "Your Interviews tab is a full calendar 📅 (Professional package or higher):",
    steps: [
      "Open Interviews to see your calendar, including past interviews.",
      "Block a time slot, choose Virtual or In person (add the venue), and enter the candidate's email.",
      "The candidate gets an email invite, and the time is blocked for them too.",
      "Everyone gets reminders 24 hours and 1 hour before.",
      "Virtual interviews run inside CoreTech with proctoring, with no outside apps needed. 🎥",
    ],
  },
  {
    id: "rec_offer",
    keys: ["send offer letter", "send an offer letter", "generate offer letter", "send loi", "create offer", "provisional offer", "watermark"],
    mood: "happy",
    text: "Send offers in a few clicks ✉️",
    steps: [
      "Move the candidate to Offer and choose Offer Letter or Letter of Intent.",
      "Edit the letter: role, salary, joining date and any terms.",
      "Send it. The candidate gets an email to view and accept, and you're notified as soon as they accept.",
      "Every letter carries a Verification ID. Letters show a CoreTech watermark, which the Enterprise package removes.",
    ],
  },
  {
    id: "insights",
    keys: ["insights", "analytics", "reports", "hiring analysis", "rejection analysis", "graphs", "trends"],
    mood: "think",
    text: "Your Insights page shows graphs on hiring trends, how candidates move through your stages, and why candidates are rejected. 📈 It's a great way to see where your hiring slows down.",
  },
  {
    id: "ads",
    keys: ["job ads", "advertise", "promote my job", "youtube ad", "whatsapp ad", "job ad", "promotion", "boost my job", "post id"],
    mood: "happy",
    text: "Get more eyes on your job! 📣 On the Enterprise package, we design an ad from your job and post it as a YouTube Short, on WhatsApp and in Coretech Minis.",
    steps: [
      "Post your job, then scroll to \"Advertise on YouTube & WhatsApp\" on the Post a job page.",
      "Pick the job and channels, add anything to highlight, and tick the consent box.",
      "Send the request. Our team gets it instantly and approves it.",
      "We design and post the ad, and email you each Post ID (CT-YT, CT-WA, CT-MN) once it's live.",
    ],
  },
  {
    id: "campus",
    keys: ["campus", "campus drive", "college", "colleges", "campus hiring", "placement drive", "campus exploration"],
    mood: "happy",
    text: "Campus Exploration helps you find colleges, polytechnics and ITIs across Tamil Nadu for hiring drives 🏫. Filter by location, domain (Engineering, Polytechnic, Arts & Science, ITI) and course. It's part of the Enterprise package.",
  },
  {
    id: "expert",
    keys: ["coretech expert solutions", "expert solutions", "rpo", "dedicated recruiter", "recruiter in office", "outsource hiring", "manpower consultancy", "bulk hiring", "tech and non tech hiring", "tech & non-tech hiring", "permanent placement"],
    mood: "happy",
    text: "For bigger hiring needs, our team does it for you 🤝\n• Tech & non-tech hiring: permanent placements across IT, manufacturing, aerospace, automobile, ITES and leadership roles\n• Coretech Expert Solutions: a dedicated CoreTech recruiter works in your office with your team, from sourcing through to offer\n\nTell us what you need: info@coretechtalents.com",
  },

  {
    id: "skills",
    keys: ["skills"],
    mood: "think",
    text: "Good skills make recruiters stop and look! 💡 Tell me the job title, like \"skills for QC chemist\" or \"skills for staff nurse\", and I'll suggest skills you can add. The Resume Builder also suggests skills as you type your job title: /services/resume-building",
  },

  // ===== Trust, safety & privacy =====
  {
    id: "scam",
    mood: "stern",
    keys: ["money", "scams", "scam", "job scam", "job scams", "avoid job scams", "safe", "pay money", "asked to pay", "registration fee", "deposit", "scam", "fraud", "fake job", "cheat", "cheating", "asking money", "processing fee"],
    text: "Please be careful! 🛡️ Genuine employers on CoreTech Talents NEVER ask for money, fees, OTPs or bank details.\n1. Don't pay anything.\n2. Tap \"Report job\" on that job. Our team acts fast, and jobs with repeated reports are hidden automatically.\n3. If you've lost money, call 1930 or visit cybercrime.gov.in right away.",
    chips: ["How do I report a job?"],
  },
  {
    id: "report",
    keys: ["report job", "report a job", "report", "complaint about job", "wrong jd", "misleading job"],
    mood: "think",
    text: "Thank you for helping keep CoreTech safe! 🚩",
    steps: [
      "Open the job and tap \"Report job\".",
      "Choose the reason: asked for money, fake job, wrong details, cheating, harassment or something else.",
      "Tell us what happened. Our team reviews it, usually within 24 hours.",
    ],
  },
  {
    id: "privacy",
    keys: ["privacy", "my data", "data protection", "dpdp", "download my data", "personal data", "data safe", "grievance"],
    mood: "think",
    text: "Your privacy matters to us 💜. We follow India's DPDP Act, and we never sell your data. From your Privacy settings you can see, download, correct or delete your data. Accounts inactive for a year are cleaned up after a reminder email. Questions? Our Grievance Officer, VIMALRAJA M, is at info@coretechtalents.com. Read the full Privacy Policy: /privacy-policy",
    chips: ["How do I delete my account?"],
  },
  {
    id: "delete",
    keys: ["delete my account", "delete account", "remove my account", "close my account", "deactivate", "remove my data", "delete my data", "unsubscribe"],
    mood: "think",
    text: "Sorry to see you go! 😢",
    steps: [
      "Log in and open your Privacy settings.",
      "Choose Delete my account and confirm.",
      "Your account is erased after a 30-day grace period. Log in again before then if you change your mind.",
      "Can't log in? Use our data request form: /data-request",
    ],
  },
  {
    id: "contact",
    keys: ["contact", "support", "customer care", "talk to the team", "talk to someone", "talk to human", "human", "phone number", "call you", "email you", "address", "office", "where are you"],
    mood: "happy",
    text: "I'd love to connect you with my team! 💬 Email info@coretechtalents.com or use Contact Us on the home page. We usually reply within a working day. We're based in Hosur, Tamil Nadu.",
  },
  {
    id: "free",
    keys: ["is it free", "free for candidates", "do i need to pay", "any charges for candidates", "candidate fee"],
    mood: "happy",
    text: "Yes! CoreTech Talents is 100% free for candidates: your profile, applying, Resume Builder, interviews, everything. 🎁 If anyone asks you for money for a job here, please report it.",
  },
  {
    id: "jobtypes",
    keys: ["it jobs", "non it", "non-it", "what jobs", "which jobs", "type of jobs", "kind of jobs", "factory jobs", "manufacturing jobs", "software jobs", "domains"],
    mood: "happy",
    text: "We cover both IT and non-IT jobs across India 💼: software, testing, cloud, data and IT support, plus manufacturing, engineering, CNC and machining, quality, sales, HR, accounts, healthcare, hospitality, office roles and more. Filter Browse Jobs by domain to see what fits you.",
    chips: ["How do I apply for a job?"],
  },
];

// ---------- matching ----------
const ALL = [...SMALL_TALK, ...TOPICS];

const norm = (s) =>
  " " + String(s || "").toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z0-9' ஀-౿&?]/g, " ").replace(/\s+/g, " ").trim() + " ";

function scoreOf(topic, t) {
  let score = 0;
  for (const k of topic.keys || []) {
    const key = norm(k).trim();
    if (!key) continue;
    const hit = key.length <= 3 || !key.includes(" ") && key.length <= 4 ? t.includes(" " + key + " ") : t.includes(key);
    if (hit) score += key.split(" ").length * 2 + key.length / 20; // phrases beat single words
  }
  return score;
}

// Returns { id, text, mood, steps?, chips?, score } or null
export function natashaGuide(text) {
  const t = norm(text);
  const plain = t.trim().replace(/[?!.]+$/, "");
  for (const topic of ALL) {
    if ((topic.exact || []).some((e) => norm(e).trim() === plain)) return { ...topic, score: 99 };
  }
  let best = null;
  for (const topic of ALL) {
    const s = scoreOf(topic, t);
    if (s > 0 && (!best || s > best.score)) best = { ...topic, score: s };
  }
  return best;
}

export const NATASHA_SMALL_TALK = new Set(SMALL_TALK.map((t) => t.id));
export const NATASHA_START_CHIPS = ["I'm looking for a job", "I'm hiring", "What services do you offer?", "Why CoreTech Talents?"];
export const NATASHA_TOPIC_COUNT = ALL.length;
