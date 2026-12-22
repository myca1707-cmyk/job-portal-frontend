// LegalPages.jsx — CoreTech Talents legal pages (Privacy Policy, Terms of Service, Disclaimer)
// Written to align with: Digital Personal Data Protection Act, 2023 + DPDP Rules, 2025,
// and the IT (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021.
// Not legal advice — have a lawyer review before relying on it.
//
// ▶ FILL IN the values in LEGAL_INFO below once. Every page reads from here.

import { Link } from "react-router-dom";
import "./LegalPages.css";

const LEGAL_INFO = {
  brand: "CoreTech Talents",
  legalEntity: "CoreTech Talents", // e.g. "CoreTech Talents (Proprietor: Your Name)" or your LLP / Pvt Ltd name
  website: "https://www.coretechtalents.com",
  address: "Hosur, Krishnagiri District, Tamil Nadu, India", // add your full street address + PIN
  supportEmail: "info@coretechtalents.com",
  grievanceOfficer: "VIMALRAJA M", // required by the IT Rules
  grievanceEmail: "info@coretechtalents.com", // ideally a separate inbox, e.g. grievance@coretechtalents.com
  grievancePhone: "", // optional, e.g. "+91 98xxxxxxxx"
  jurisdiction: "Hosur / Krishnagiri, Tamil Nadu",
  version: "2.2", // backend LEGAL_VERSION 2026-12-22
  lastUpdated: "22 December 2026",
  // Service providers that process data for us (DPDP "Data Processors")
  processors: [
    { name: "Railway", role: "Backend servers, database and uploaded files (such as resumes)" },
    { name: "Vercel", role: "Website hosting and delivery" },
    { name: "Resend", role: "Sending emails such as OTPs, interview invitations and reminders, and campus drive requests" },
    { name: "Google Analytics", role: "Visitor statistics — only if you accept analytics cookies" },
    { name: "Google Fonts", role: "Supplies some website fonts, so your browser connects to Google's servers" },
    { name: "Relay (TURN) server", role: "Passes encrypted video-interview traffic when a direct connection isn't possible; nothing is stored" },
  ],
  minAge: 18,
};

const I = LEGAL_INFO;

/* ---------- Shared layout ---------- */

function LegalLayout({ active, title, subtitle, sections, children }) {
  const tabs = [
    { key: "privacy", label: "Privacy Policy", href: "/privacy-policy" },
    { key: "terms", label: "Terms of Service", href: "/terms-of-service" },
    { key: "disclaimer", label: "Disclaimer", href: "/disclaimer" },
  ];
  return (
    <div className="legal-page">
      <header className="legal-hero">
        <div className="legal-hero-inner">
          <Link to="/" className="legal-back">← Back to home</Link>
          <span className="legal-eyebrow">{I.brand} · Legal</span>
          <h1>{title}</h1>
          <p className="legal-subtitle">{subtitle}</p>
          <div className="legal-meta">
            <span>Version {I.version}</span>
            <span>Last updated {I.lastUpdated}</span>
          </div>
          <nav className="legal-tabs" aria-label="Legal pages">
            {tabs.map((t) => (
              <Link
                key={t.key}
                to={t.href}
                className={"legal-tab" + (active === t.key ? " is-active" : "")}
                aria-current={active === t.key ? "page" : undefined}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="legal-body">
        <aside className="legal-toc">
          <details open={typeof window === "undefined" || window.innerWidth > 860}>
            <summary>On this page</summary>
            <ul>
              {sections.map(([id, label]) => (
                <li key={id}>
                  <a href={"#" + id}>{label}</a>
                </li>
              ))}
            </ul>
          </details>
        </aside>
        <main className="legal-content">{children}</main>
      </div>
    </div>
  );
}

function Section({ id, n, title, children }) {
  return (
    <section id={id} className="legal-section">
      <h2>
        <span className="legal-num">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function ContactCard() {
  return (
    <div className="legal-contact">
      <div>
        <div className="legal-contact-label">Grievance Officer</div>
        <div className="legal-contact-name">{I.grievanceOfficer || "Grievance Officer, " + I.brand}</div>
        <div className="legal-contact-line">{I.legalEntity}</div>
        <div className="legal-contact-line">{I.address}</div>
      </div>
      <div className="legal-contact-actions">
        <a className="legal-btn" href={"mailto:" + I.grievanceEmail}>
          {I.grievanceEmail}
        </a>
        {I.grievancePhone && <span className="legal-contact-line">{I.grievancePhone}</span>}
        <span className="legal-contact-small">
          We acknowledge complaints within 24 hours and aim to resolve them within 15 days.
        </span>
      </div>
    </div>
  );
}

/* ---------- Privacy Policy ---------- */

export function PrivacyPolicy() {
  const sections = [
    ["p-glance", "At a glance"],
    ["p-who", "Who we are"],
    ["p-data", "Data we collect"],
    ["p-why", "Why we use it"],
    ["p-share", "Who can see it"],
    ["p-assess", "Assessments & interviews"],
    ["p-proctor", "Proctoring"],
    ["p-keep", "How long we keep it"],
    ["p-rights", "Your rights"],
    ["p-withdraw", "Withdrawing consent"],
    ["p-security", "Security & breaches"],
    ["p-children", "Age limit"],
    ["p-transfer", "Service providers"],
    ["p-cookies", "Cookies & storage"],
    ["p-changes", "Changes"],
    ["p-contact", "Grievances & contact"],
  ];

  return (
    <LegalLayout
      active="privacy"
      title="Privacy Policy & Notice"
      subtitle="How we collect, use and protect your personal data, and how you can control it. This notice is given under the Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025."
      sections={sections}
    >
      <div id="p-glance" className="legal-glance">
        <h2>At a glance</h2>
        <ul>
          <li><strong>Free to use.</strong> We never sell your personal data.</li>
          <li><strong>Only approved recruiters</strong> can view your profile. Your phone and email are hidden in search results and shown only when a recruiter opens your full profile.</li>
          <li><strong>You decide.</strong> You can see, correct, download or delete your data and withdraw consent at any time.</li>
          <li><strong>Camera checks only with your permission,</strong> only during an assessment or interview you choose to take, and your video never leaves your device.</li>
          <li><strong>Questions or complaints?</strong> Write to our Grievance Officer at {I.grievanceEmail}.</li>
        </ul>
      </div>

      <Section id="p-who" n="1" title="Who we are">
        <p>
          {I.legalEntity} ("{I.brand}", "we", "us") runs the job portal at {I.website}. It connects job
          seekers ("candidates") with employers and their hiring teams ("recruiters"). For the personal data
          described here, we are the <strong>Data Fiduciary</strong> under the DPDP Act, 2023, and you are the{" "}
          <strong>Data Principal</strong>.
        </p>
      </Section>

      <Section id="p-data" n="2" title="Personal data we collect">
        <p>We collect only what the portal needs to work. Each item below is linked to a purpose in Section 3.</p>
        <div className="legal-table-wrap">
          <table className="legal-table">
            <thead>
              <tr><th>Who</th><th>Data</th><th>Source</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>Candidates</td>
                <td>Name, email, mobile number, password (stored encrypted), location, confirmation that you are 18+, education, work experience, current company, skills, current and expected salary, notice period, languages known and mother tongue, profile photo (optional), resume file</td>
                <td>You, or our team when you share your details with us in person (see note below)</td>
              </tr>
              <tr>
                <td>Candidates</td>
                <td>Applications and status; assessment answers, score, rank and time taken; interview date, time, mode (video or in person), venue, status and recruiter notes</td>
                <td>You and recruiters</td>
              </tr>
              <tr>
                <td>Candidates</td>
                <td>Proctoring signals during assessments and video interviews (see Section 6)</td>
                <td>Your device, with consent</td>
              </tr>
              <tr>
                <td>Recruiters</td>
                <td>Name, work email, mobile number, company name, designation, location, company description, job posts, assessments, open interview slots, campus hiring requests (date, location, college, course, requirements)</td>
                <td>You</td>
              </tr>
              <tr>
                <td>Everyone</td>
                <td>Login records, IP address, browser/device type, error logs, consent records (what you agreed to and when), contact-form and support messages (name, email, mobile, message), and — only if you accept analytics cookies — pages visited, via Google Analytics</td>
                <td>Automatically / you</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="legal-note">
          <strong>Kept only on your device:</strong> the details and photo you enter in the free Resume Builder
          are saved in your browser so you can continue later, and are not uploaded to us (clear your browser
          data or use "Start over" to remove them). Your language choice (English, Tamil, Kannada or Telugu),
          cookie choice and sign-in session are also stored in your browser.
        </p>
        <p className="legal-note">
          <strong>Details you give our team in person:</strong> if you share your details with us at a walk-in
          drive, campus event or by phone, our team may add them to a candidate profile for you. That profile stays
          hidden from all recruiters until you open the email we send, check your details, agree to this policy and
          set a password. You can also choose "Delete my details" from that email. If you don't confirm within 30
          days, we delete the details.
        </p>
        <p className="legal-note">
          Please do not upload sensitive details that a job doesn't need, such as Aadhaar, PAN, bank details,
          caste, religion or medical information. If your resume contains them, remove them first.
        </p>
      </Section>

      <Section id="p-why" n="3" title="Why we use your data">
        <p>We process your data on the basis of your <strong>consent</strong>, which you give when you sign up, apply or start an assessment, and for the limited <strong>legitimate uses</strong> allowed by law (for example, complying with a legal order).</p>
        <ul className="legal-list">
          <li><strong>Running your account:</strong> sign-up, login, OTP verification and password reset.</li>
          <li><strong>Matching candidates and jobs:</strong> showing your profile to approved recruiters, showing jobs to you, and search and filters.</li>
          <li><strong>Resume reading:</strong> when you upload a resume, our own software reads it on our server to suggest profile details (skills, experience, education) and help recruiters find you. You review the suggestions before they are saved. No outside AI service is used.</li>
          <li><strong>Applications and hiring:</strong> sending your application to the recruiter, tracking status, assessments, scheduling interviews on the calendar, and sending invitations and reminders (24 hours and 1 hour before).</li>
          <li><strong>Campus hiring:</strong> arranging campus drives that recruiters request.</li>
          <li><strong>Fair assessments:</strong> proctoring, only when you agree to it (Section 6).</li>
          <li><strong>Communication:</strong> OTPs, application updates, interview reminders and service notices. You can choose whether to receive job alerts.</li>
          <li><strong>Safety:</strong> verifying and approving recruiters, preventing fake jobs, fraud and misuse, and keeping security logs.</li>
          <li><strong>Improving the portal:</strong> overall, non-identifying statistics such as daily sign-up counts.</li>
          <li><strong>Legal duties:</strong> answering lawful requests from authorities and keeping the records the law requires.</li>
        </ul>
        <p>We do not sell your data, rent it out or use it for third-party advertising.</p>
      </Section>

      <Section id="p-share" n="4" title="Who can see your data">
        <ul className="legal-list">
          <li><strong>Approved recruiters</strong> (checked by our team) can search candidates and see your professional profile: experience, skills, education, current company, salary expectations and summary. <strong>Your mobile number and email are hidden on search result cards.</strong></li>
          <li><strong>When an approved recruiter opens your full profile</strong>, they can see your email and mobile number and download your resume, so they can contact you about suitable jobs.</li>
          <li><strong>When you apply</strong> to a job, that recruiter also sees your application, screening results and interview details for that job.</li>
          <li><strong>Our service providers</strong> (Section 12) handle data only on our instructions.</li>
          <li><strong>Authorities</strong> can see data only when the law requires it, for example a court order or a lawful request under the IT Act, 2000.</li>
          <li><strong>A new owner</strong> may receive data if {I.brand} is merged or sold. If that happens, we will tell you first, and this policy will continue to protect your data.</li>
        </ul>
        <p className="legal-note">Recruiters are separate organisations. Once a recruiter receives your application, it is responsible for how it uses your data in its own hiring process.</p>
      </Section>

      <Section id="p-assess" n="5" title="Screening, assessments & video interviews">
        <p>Some jobs ask you to take a short assessment run by our assistant "Natasha". Your answers are marked automatically using the answer key and marks the recruiter set, and applicants are ranked by score. If a recruiter marks a yes/no question as required, an answer that doesn't meet it is shown to the recruiter as not meeting that requirement. An assessment is submitted automatically when time runs out, or after the number of proctoring warnings the recruiter allows.</p>
        <p><strong>Scores help the recruiter decide. They are not a hiring decision.</strong> The recruiter makes that decision, not {I.brand} or Natasha. If you think a score or warning is wrong, contact our Grievance Officer and we will review it with the recruiter.</p>
        <p>Video interviews run on our own call platform. The call is encrypted between you and the other person, and we use relay servers only to connect it when a direct connection isn't possible. <strong>We do not record calls.</strong></p>
      </Section>

      <Section id="p-proctor" n="6" title="Proctoring (camera & activity monitoring)">
        <p>Before a proctored assessment or interview, we ask for separate permission. If you agree:</p>
        <ul className="legal-list">
          <li>Your camera is used to check that you are present, facing the screen and alone.</li>
          <li><strong>The check runs entirely in your browser. Your video is never uploaded to our servers or sent to any outside service.</strong> We do not store photos or create face templates or other biometric profiles.</li>
          <li>We note warning events: no face visible, looking away for a while, more than one face, switching tabs or apps, or the camera turning off. Natasha shows you a warning each time.</li>
          <li>Only these warning events (type and time) are saved and shared with the recruiter, together with your result.</li>
          <li>In an assessment, if you reach the maximum number of warnings the recruiter has set, your answers are submitted automatically.</li>
        </ul>
        <p>You can refuse camera access in your browser. If you do, you may not be able to take a proctored assessment or join a video interview, but your application stays active. You can ask the recruiter about another way to be assessed.</p>
      </Section>

      <Section id="p-keep" n="7" title="How long we keep data">
        <div className="legal-table-wrap">
          <table className="legal-table">
            <thead><tr><th>Data</th><th>How long</th></tr></thead>
            <tbody>
              <tr><td>Your profile and resume</td><td>Until you delete your account, or after 1 year without any activity (we email you at least 30 days before deletion)</td></tr>
              <tr><td>Accounts you ask us to delete</td><td>Hidden straight away and erased after 30 days. You can log in during those 30 days to keep your account</td></tr>
              <tr><td>Applications, scores, interview records</td><td>Up to 2 years after the job closes, so recruiters can complete hiring and handle disputes</td></tr>
              <tr><td>Details added by our team that you haven't confirmed</td><td>30 days, then deleted automatically</td></tr>
              <tr><td>Proctoring warning events</td><td>90 days after the assessment or interview</td></tr>
              
              <tr><td>Security logs, login records, consent records, records of who opened your profile</td><td>At least 1 year, as the DPDP Rules require (access records: 2 years)</td></tr>
            </tbody>
          </table>
        </div>
        <p>After these periods, we delete the data or remove anything that can identify you, unless a law requires us to keep it longer.</p>
      </Section>

      <Section id="p-rights" n="8" title="Your rights">
        <div className="legal-rights">
          <div className="legal-right"><h3>Know</h3><p>Get a summary of your data, how we use it and who we have shared it with, including which recruiters opened your profile.</p></div>
          <div className="legal-right"><h3>Correct</h3><p>Fix, complete or update your data. You can edit most of it yourself in your profile.</p></div>
          <div className="legal-right"><h3>Delete</h3><p>Ask us to delete your account and data once it is no longer needed for the purpose you gave it for.</p></div>
          <div className="legal-right"><h3>Withdraw</h3><p>Withdraw consent at any time. It is as easy as giving it.</p></div>
          <div className="legal-right"><h3>Nominate</h3><p>Name a person who can use these rights for you if you die or cannot act yourself.</p></div>
          <div className="legal-right"><h3>Complain</h3><p>Complain to our Grievance Officer. If you're not satisfied, you can go to the Data Protection Board of India.</p></div>
        </div>
        <p>After you log in, open <strong>Privacy &amp; data</strong> to download your data, see who opened your profile, change your consents or delete your account yourself. You can also use our <Link to="/data-request">data request form</Link> or email <a href={"mailto:" + I.grievanceEmail}>{I.grievanceEmail}</a> from your registered email address. We may ask you to confirm your identity first. We acknowledge requests within 24 hours and aim to resolve them within 15 days, and never later than 90 days.</p>
      </Section>

      <Section id="p-withdraw" n="9" title="Withdrawing consent">
        <p>You can withdraw consent at any time in <strong>Privacy &amp; data</strong>: turn off <em>Show my profile to recruiters</em>, or delete your account. You can also email our Grievance Officer. You can turn off job alerts, newsletter emails or analytics cookies separately. After you withdraw:</p>
        <ul className="legal-list">
          <li>We stop processing your data and ask our service providers to stop too, within a reasonable time.</li>
          <li>Your profile disappears from recruiter search.</li>
          <li>Recruiters who already received your applications keep the copies they downloaded. Contact them directly to have those deleted.</li>
          <li>Withdrawing does not make our earlier processing unlawful.</li>
        </ul>
      </Section>

      <Section id="p-security" n="10" title="Security & data breaches">
        <p>We protect your data with reasonable safeguards. These include HTTPS encryption in transit, encrypted passwords, role-based access (recruiters must be approved by an admin), limited admin access, access logs and regular backups.</p>
        <p>No system is perfectly secure. If a personal data breach affects you, we will tell you without delay in plain language: what happened, what it may mean for you and what you can do. We will also report it to the Data Protection Board of India as the law requires.</p>
      </Section>

      <Section id="p-children" n="11" title={`Age limit (${I.minAge}+)`}>
        <p>{I.brand} is for people aged {I.minAge} or above. You must confirm your age when you sign up. If we learn that someone under {I.minAge} has created an account, we will delete it. Students under {I.minAge} (for example ITI or polytechnic students) should use the portal only after it offers verified parental consent. Until then, please contact us at {I.supportEmail}.</p>
      </Section>

      <Section id="p-transfer" n="12" title="Service providers & where data is stored">
        <p>We use trusted service providers (Data Processors) to run the portal:</p>
        <ul className="legal-list">
          {I.processors.map((p) => (
            <li key={p.name}><strong>{p.name}</strong> — {p.role}</li>
          ))}
        </ul>
        <p>Some of these providers may store or process data on servers outside India. We transfer data only as the DPDP Act allows, and never to a country the Government of India has restricted.</p>
      </Section>

      <Section id="p-cookies" n="13" title="Cookies & browser storage">
        <p>We use essential browser storage to keep you logged in, remember your settings (such as language and your cookie choice) and keep the portal secure. With your permission, given in the cookie banner, we also use Google Analytics cookies to count visits and see which pages are used. If you decline, analytics is not loaded. To change your choice later, clear this site’s data in your browser and choose again. We do not use advertising cookies.</p>
      </Section>

      <Section id="p-changes" n="14" title="Changes to this policy">
        <p>If we change this policy, we will update the version and date above. For important changes, we will notify you by email or on the portal and, where the law requires, ask for your consent again. We also remind users about this policy at least once a year.</p>
      </Section>

      <Section id="p-contact" n="15" title="Grievances & contact">
        <p>This is the person responsible for answering your questions about your personal data and for handling complaints:</p>
        <ContactCard />
        <p className="legal-note">If you are not satisfied with our response, you can complain to the <strong>Data Protection Board of India</strong> after using our grievance process.</p>
      </Section>
    </LegalLayout>
  );
}

/* ---------- Terms of Service ---------- */

export function TermsOfService() {
  const sections = [
    ["t-accept", "Accepting these terms"],
    ["t-role", "What we are (and aren't)"],
    ["t-elig", "Eligibility & accounts"],
    ["t-cand", "Candidate rules"],
    ["t-rec", "Recruiter rules"],
    ["t-prohibit", "Prohibited content"],
    ["t-assess", "Assessments & interviews"],
    ["t-fee", "Fees"],
    ["t-ip", "Content & ownership"],
    ["t-suspend", "Suspension & closure"],
    ["t-liability", "Liability"],
    ["t-indemnity", "Indemnity"],
    ["t-grievance", "Complaints & takedown"],
    ["t-law", "Law & disputes"],
    ["t-changes", "Changes"],
  ];

  return (
    <LegalLayout
      active="terms"
      title="Terms of Service"
      subtitle={`The rules for using ${I.brand}. Please read them together with our Privacy Policy and Disclaimer.`}
      sections={sections}
    >
      <Section id="t-accept" n="1" title="Accepting these terms">
        <p>By creating an account or using {I.website}, you agree to these Terms, our Privacy Policy and our Disclaimer. If you don't agree, please don't use the portal. These Terms are an electronic record under the Information Technology Act, 2000 and do not need a physical signature.</p>
      </Section>

      <Section id="t-role" n="2" title="What we are (and aren't)">
        <p>{I.brand} is an online platform, an <strong>intermediary</strong> under the IT Act, 2000. It lets candidates and recruiters find and contact each other. We do not employ candidates for recruiters. We are not part of any employment contract, and we do not guarantee a job, an interview or a hire. Recruiters are responsible for their job posts and hiring decisions. Candidates are responsible for their profiles and applications.</p>
      </Section>

      <Section id="t-elig" n="3" title="Eligibility & your account">
        <ul className="legal-list">
          <li>You must be at least {I.minAge} years old and legally able to enter into a contract in India.</li>
          <li>Give true, current and complete information, and keep it updated.</li>
          <li>One person, one account. Keep your password and OTPs secret. You are responsible for what happens in your account.</li>
          <li>Tell us immediately at {I.supportEmail} if you think someone else has used your account.</li>
        </ul>
      </Section>

      <Section id="t-cand" n="4" title="Rules for candidates">
        <ul className="legal-list">
          <li>Don't misstate your qualifications, experience, salary or identity, or upload someone else's resume.</li>
          <li>Apply only for jobs you are genuinely interested in.</li>
          <li>Don't cheat in an assessment: no help from another person, no one taking it for you, and no copying or sharing the questions.</li>
          <li>Don't try to bypass proctoring, for example by covering the camera or using software to hide your screen.</li>
          <li>Use recruiters' information only to apply for their jobs.</li>
        </ul>
      </Section>

      <Section id="t-rec" n="5" title="Rules for recruiters">
        <ul className="legal-list">
          <li>Recruiter accounts are active only after our team approves them. We may ask for proof of your company and role.</li>
          <li>Post only real, current vacancies, with honest details about the role, location and pay.</li>
          <li><strong>Never charge candidates money</strong> for applications, interviews, training, uniforms or "security deposits". Doing so means your account is closed immediately and may be reported to the police.</li>
          <li>Use candidate data only to hire for your own vacancies. Don't sell it, scrape it, bulk-download it or use it for marketing. Delete downloaded resumes and candidate details when the hiring for that vacancy is over.</li>
          <li>We record every time you open a candidate's full profile or download a resume, and candidates can see which recruiters opened their profile.</li>
          <li>Follow Indian employment and anti-discrimination laws. Don't reject candidates because of religion, caste, gender, disability or similar grounds where the law forbids it.</li>
          <li>You are responsible for your assessment questions, answer keys, marks and screening requirements. They must be related to the job and must not be discriminatory.</li>
          <li>Scores, rankings and proctoring warnings are aids. Don't reject a candidate on them alone without a fair look at the application.</li>
          <li>Keep scheduled interviews, or tell candidates about changes in good time.</li>
          <li id="t-ads">
            <strong>Advertising your jobs.</strong> By posting a job, you allow {I.brand} to advertise it free of charge on our website, the Coretech Minis video feed, our YouTube channel (including Shorts), our WhatsApp channel and groups, and our other social media pages. An ad may show the job title, company name, location, salary, experience, skills, benefits and Job ID. It never includes any candidate's personal data. You confirm that you are allowed to share these job details publicly.
            <ul className="legal-list legal-list-compact">
              <li>On the Enterprise package you can also request ads yourself. Your consent is recorded in the portal, and each ad gets a Post ID.</li>
              <li>To have an ad taken down, email {I.supportEmail} with the Job ID or Post ID. We remove it from our website straight away and from our YouTube, WhatsApp and social media pages within 3 working days.</li>
              <li>Closing or pausing a job removes it from Coretech Minis automatically.</li>
              <li>We cannot remove copies that other people have already shared, saved or downloaded.</li>
            </ul>
          </li>
        </ul>
      </Section>

      <Section id="t-prohibit" n="6" title="Prohibited content & conduct">
        <p>As the IT Rules, 2021 require, you must not post, upload or share anything that:</p>
        <ul className="legal-list legal-list-compact">
          <li>belongs to someone else and you have no right to share;</li>
          <li>is obscene, pornographic, invasive of another person's privacy, or harassing based on gender, race, caste, religion or ethnicity;</li>
          <li>is harmful to children;</li>
          <li>is false, misleading or impersonates another person or company, including fake jobs or fake profiles;</li>
          <li>infringes a patent, trademark, copyright or other intellectual property;</li>
          <li>contains viruses or malicious code;</li>
          <li>threatens India's unity, integrity, defence, security or sovereignty, its friendly relations with other countries, or public order;</li>
          <li>promotes money laundering, gambling, pyramid schemes or other illegal activity;</li>
          <li>breaks any law currently in force.</li>
        </ul>
        <p>You also must not scrape the portal, use bots, try to break its security, or overload its servers.</p>
        <p>We may remove such content and suspend accounts, as Section 13 explains.</p>
      </Section>

      <Section id="t-assess" n="7" title="Assessments, proctoring & interviews">
        <ul className="legal-list">
          <li>Proctored tests and interviews need your separate consent. Our Privacy Policy explains what is checked. Reaching the warning limit in an assessment submits your answers automatically.</li>
          <li>Scores and rankings help recruiters decide. Recruiters make the final hiring decision.</li>
          <li>Be respectful in video interviews. Don't record a call or take screenshots of the other person without their permission.</li>
        </ul>
      </Section>

      <Section id="t-fee" n="8" title="Fees">
        <p>{I.brand} is currently <strong>free</strong> for candidates and recruiters. Recruiters use free <strong>CT token packages</strong>: new recruiters get a 2-day free trial, then request a package, which our team reviews and approves. Each package gives a monthly number of CT tokens (unused tokens don't carry over), opening a candidate's full profile uses 1 token and posting a job uses 10 tokens. We may change, pause or withdraw a package, for example after a misuse report. If we introduce paid features later, we will publish the prices and give at least 30 days' notice. Candidates will never be charged for applying to jobs.</p>
      </Section>

      <Section id="t-ip" n="9" title="Content & ownership">
        <p>You own the content you upload, such as your resume, profile or job posts. You let us store it, display it and process it to run the portal for you, as our Privacy Policy describes, and, for job posts, to advertise them as Section 5 explains. The {I.brand} name, logo, design and software belong to us. Please don't copy them.</p>
      </Section>

      <Section id="t-suspend" n="10" title="Suspension & closing accounts">
        <p>You can close your account at any time from your profile or by emailing us. We may suspend or close an account, or remove content, if it breaks these Terms or the law, if it puts other users at risk, or if a court or government authority requires it. Where reasonable, we will tell you why.</p>
      </Section>

      <Section id="t-liability" n="11" title="Limitation of liability">
        <p>We provide the portal "as is" and try to keep it running and accurate, but we cannot promise it will always be available or error-free. To the extent the law allows, we are not responsible for:</p>
        <ul className="legal-list">
          <li>recruiters' or candidates' statements, decisions or conduct;</li>
          <li>job offers, employment terms or anything that happens between users outside the portal;</li>
          <li>indirect losses, such as a lost opportunity or lost income.</li>
        </ul>
        <p>Nothing in these Terms limits liability that the law does not allow us to limit.</p>
      </Section>

      <Section id="t-indemnity" n="12" title="Indemnity">
        <p>If you break these Terms or the law, and that causes a claim against {I.brand}, you agree to cover our reasonable losses and legal costs arising from it.</p>
      </Section>

      <Section id="t-grievance" n="13" title="Complaints & content takedown">
        <p>To report a fake job, an abusive user, content that breaks the rules or a privacy concern, contact our Grievance Officer. We will acknowledge your complaint within 24 hours and aim to resolve it within 15 days. Content that exposes someone's private body or impersonates a person will be removed within 24 hours of a complaint.</p>
        <ContactCard />
      </Section>

      <Section id="t-law" n="14" title="Governing law & disputes">
        <p>These Terms are governed by the laws of India. Please contact us first so we can try to resolve the problem. If that fails, the courts at {I.jurisdiction} have exclusive jurisdiction.</p>
      </Section>

      <Section id="t-changes" n="15" title="Changes to these terms">
        <p>We may update these Terms. The version and date at the top will change. For important changes, we will notify you, and you may need to accept the new Terms to keep using the portal.</p>
      </Section>
    </LegalLayout>
  );
}

/* ---------- Disclaimer ---------- */

export function Disclaimer() {
  const sections = [
    ["d-fraud", "Never pay for a job"],
    ["d-nojob", "No job guarantee"],
    ["d-accuracy", "Accuracy of listings"],
    ["d-campus", "Campus & college data"],
    ["d-tools", "Scores, parsing & chatbot"],
    ["d-interviews", "Interviews & translations"],
    ["d-advice", "No professional advice"],
    ["d-links", "External links"],
    ["d-availability", "Availability"],
    ["d-law", "Jurisdiction"],
  ];

  return (
    <LegalLayout
      active="disclaimer"
      title="Website Disclaimer"
      subtitle="Important things to know before you rely on anything you see on the portal."
      sections={sections}
    >
      <div id="d-fraud" className="legal-alert">
        <h2>⚠ Never pay money for a job</h2>
        <p>{I.brand} and genuine recruiters will <strong>never</strong> ask you for money, or for bank, card or OTP details, in exchange for a job, an interview, training or a "registration". If anyone does, stop contacting them and report it to <a href={"mailto:" + I.grievanceEmail}>{I.grievanceEmail}</a>. You can also report it to the National Cyber Crime portal (cybercrime.gov.in) or call 1930.</p>
      </div>

      <Section id="d-nojob" n="1" title="No job guarantee">
        <p>{I.brand} helps candidates and employers find each other. We do not promise that you will get an interview, a job offer or a hire, or that any candidate will join.</p>
      </Section>

      <Section id="d-accuracy" n="2" title="Accuracy of jobs and profiles">
        <p>Recruiters write job posts, and candidates write profiles. We approve recruiters and remove content that breaks our rules, but we cannot check every detail. Before you act on a job or a profile, verify the employer's identity, the offer letter and the job terms (or the candidate's credentials).</p>
      </Section>

      <Section id="d-campus" n="3" title="Campus & college information">
        <p>College, course and location information in Campus Exploration comes from public sources and is provided for reference only. It may be incomplete or out of date. Please confirm details directly with the institution.</p>
      </Section>

      <Section id="d-tools" n="4" title="Scores, resume parsing & Natasha">
        <p>Our automated tools (assessment scores, rankings, proctoring warnings, resume reading and the Natasha chatbot) are aids and can make mistakes. They do not make hiring decisions. We do not check whether recruiters' questions or answer keys are correct or fair. Proctoring checks can be wrong, for example in poor lighting or with glasses or a headscarf. Check details suggested from your resume before saving them. Natasha gives general answers and is not a human advisor.</p>
      </Section>

      <Section id="d-interviews" n="5" title="Interviews, reminders & translations">
        <p>Video interviews depend on your internet connection, device, camera and browser, and may drop or lose quality. Interview times are shown in Indian Standard Time (IST). Email invitations and reminders are a convenience and may be delayed or land in spam, so please check your schedule on the portal.</p>
        <p>The Tamil, Kannada and Telugu versions of the portal are provided for convenience and may contain translation errors. If there is any difference in meaning, the English version applies.</p>
      </Section>

      <Section id="d-advice" n="6" title="No professional advice">
        <p>Salary information, resume templates and career tips on the portal are general information. The Resume Builder saves your details only in your browser, so they may be lost if you clear browser data or change device. They are not legal, financial or career advice for your specific situation.</p>
      </Section>

      <Section id="d-links" n="7" title="External links">
        <p>The portal may link to company websites or other sites we don't control. We are not responsible for their content or their privacy practices.</p>
      </Section>

      <Section id="d-availability" n="8" title="Availability">
        <p>We try to keep the portal available, but it may sometimes be down for maintenance or because of problems with our hosting providers. We are not liable for losses caused by downtime, to the extent the law allows.</p>
      </Section>

      <Section id="d-law" n="9" title="Jurisdiction">
        <p>This Disclaimer is part of our Terms of Service and is governed by Indian law. The courts at {I.jurisdiction} have exclusive jurisdiction.</p>
        <ContactCard />
      </Section>
    </LegalLayout>
  );
}
