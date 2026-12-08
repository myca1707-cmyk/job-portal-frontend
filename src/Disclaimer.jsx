import "./Disclaimer.css";

// ---- Edit these details in ONE place ----
const COMPANY = {
  name: "CoreTech Talents",
  address: "Hosur, Tamil Nadu, India",
  email: "info@coretechtalents.com",
  jurisdiction: "Hosur and Krishnagiri, Tamil Nadu",
  lastUpdated: "6 December 2026",
};

const SECTIONS = [
  {
    title: "1. About the Platform",
    body: [
      `${COMPANY.name} ("we", "us", "our"), operated by ${COMPANY.name}, Hosur, Tamil Nadu, India, is an online platform that connects job seekers ("Candidates") with employers and recruiters ("Recruiters"). We also provide supporting tools such as a resume builder, campus and college information, and an FAQ assistant.`,
    ],
  },
  {
    title: "2. Role of the Platform",
    body: [
      `${COMPANY.name} is an intermediary that provides a space for Candidates and Recruiters to find and contact each other. We are not an employer, and we are not a party to any employment relationship, offer, contract or agreement between a Candidate and a Recruiter. We do not guarantee that any Candidate will receive a job offer, interview or response, or that any Recruiter will find a suitable candidate.`,
    ],
  },
  {
    title: "3. No Guarantee of Employment or Hiring",
    body: [
      "Use of the Platform does not guarantee employment, shortlisting, interviews, salary levels, or any particular hiring outcome. All hiring decisions are made solely by the Recruiters. Candidates are responsible for evaluating job opportunities, and Recruiters are responsible for evaluating candidates.",
    ],
  },
  {
    title: "4. Accuracy of User Content",
    body: [
      "Job postings, company details, candidate profiles, resumes, experience, salary information and other content are submitted by users. We do not independently verify all such content and do not guarantee that it is accurate, complete, current or lawful. Any reliance you place on user-generated content is at your own risk. We recommend that Recruiters verify candidate credentials, and that Candidates verify employers, before sharing sensitive information or making decisions.",
    ],
  },
  {
    title: "5. Recruiter Approval",
    body: [
      "Recruiter accounts may be reviewed or approved by our administrators. Approval is a limited administrative check and is not an endorsement, certification or guarantee of the Recruiter's identity, legitimacy, job offers or business practices.",
    ],
  },
  {
    title: "6. Fraud and Safety Warning",
    list: [
      `${COMPANY.name} does not charge Candidates any fee for applying to jobs.`,
      'Be cautious of any person who asks for money, deposits, "registration fees", bank details, OTPs or passwords in exchange for a job.',
      "Do not share Aadhaar, PAN, bank or card details unless you are certain of the other party's legitimacy and the purpose.",
      "Meet or interview only in safe, appropriate settings.",
      `Report suspicious activity to ${COMPANY.email} immediately.`,
    ],
    after:
      "We are not liable for any loss arising from dealings between users, including fraud or misrepresentation by third parties.",
  },
  {
    title: "7. Resume Builder",
    body: [
      'The resume builder is provided as a free convenience tool. Templates, formatting and any suggestions are provided "as is". We do not guarantee that a resume created with the tool will result in interviews or job offers, or that it will render identically on all devices, browsers or printers. You are responsible for the accuracy of the information in your resume and for reviewing it before use.',
    ],
  },
  {
    title: "8. Campus and College Information",
    body: [
      "College, course and institution information shown on the Platform (including Campus Exploration) is compiled from publicly available sources and manual entry. It may be incomplete, outdated or inaccurate. It is provided for general reference only and is not an official record or an endorsement of any institution. Please confirm admission details, approvals, affiliations, courses and fees directly with the relevant institution or the competent authority (such as AICTE, UGC or the State Directorate) before making any decision.",
    ],
  },
  {
    title: "9. Not Professional Advice",
    body: [
      "Content on the Platform, including FAQ chatbot responses, is for general information only. It is not legal, financial, career, HR or professional advice. The FAQ chatbot is rule-based, provides predefined answers, and may not address your specific situation.",
    ],
  },
  {
    title: "10. Third-Party Links and Services",
    body: [
      "The Platform may contain links to third-party websites, social media pages or services. We do not control and are not responsible for their content, privacy practices or availability. Accessing them is at your own risk. We also rely on third-party service providers (for example, hosting and email delivery) and are not liable for interruptions caused by them.",
    ],
  },
  {
    title: "11. Data and Privacy",
    body: [
      "Your use of the Platform is also governed by our Privacy Policy and Terms of Service. Information you choose to make visible on the Platform may be seen by Recruiters. We take reasonable steps to protect personal data, but no online system is completely secure, and we cannot guarantee absolute security.",
    ],
  },
  {
    title: "12. Availability and Changes",
    body: [
      'The Platform is provided on an "as is" and "as available" basis. We do not guarantee uninterrupted, error-free or secure access, and we may modify, suspend or discontinue any feature at any time without prior notice. We may remove content or suspend accounts that violate our terms or applicable law.',
    ],
  },
  {
    title: "13. Limitation of Liability",
    body: [
      `To the fullest extent permitted by applicable law, ${COMPANY.name}, its owners, directors, employees and partners shall not be liable for any direct, indirect, incidental, consequential or special loss or damage (including loss of employment opportunity, income, data or goodwill) arising from your use of, or inability to use, the Platform, or from any interaction with other users or third parties.`,
    ],
  },
  {
    title: "14. Intermediary Status",
    body: [
      "We act as an intermediary under the Information Technology Act, 2000 and the rules made under it. We are not responsible for user-generated content, but we will act on valid complaints and notices in accordance with applicable law.",
    ],
  },
  {
    title: "15. Governing Law and Jurisdiction",
    body: [
      `This Disclaimer is governed by the laws of India. Subject to applicable law, the courts at ${COMPANY.jurisdiction} shall have exclusive jurisdiction over any dispute arising out of it.`,
    ],
  },
  {
    title: "16. Changes to this Disclaimer",
    body: [
      'We may update this Disclaimer from time to time. The "Last updated" date above shows when it was last revised. Continued use of the Platform after changes means you accept the updated Disclaimer.',
    ],
  },
];

export default function Disclaimer({ onBack }) {
  return (
    <main className="disc-page">
      <header className="disc-hero">
        <div className="disc-wrap">
          {onBack && (
            <button type="button" className="disc-back" onClick={onBack}>
              Back to home
            </button>
          )}
          <h1>Website Disclaimer</h1>
          <p className="disc-updated">Last updated: {COMPANY.lastUpdated}</p>
        </div>
      </header>

      <article className="disc-wrap disc-body">
        <p className="disc-intro">
          Please read this Disclaimer carefully before using the {COMPANY.name}{" "}
          website, web application and related services (together, the
          "Platform"). By accessing or using the Platform, you agree to this
          Disclaimer. If you do not agree, please do not use the Platform.
        </p>

        {SECTIONS.map((s) => (
          <section key={s.title} className="disc-section">
            <h2>{s.title}</h2>
            {s.body && s.body.map((p, i) => <p key={i}>{p}</p>)}
            {s.list && (
              <ul>
                {s.list.map((li, i) => (
                  <li key={i}>{li}</li>
                ))}
              </ul>
            )}
            {s.after && <p>{s.after}</p>}
          </section>
        ))}

        <section className="disc-section">
          <h2>17. Contact</h2>
          <p>
            For questions, complaints or to report misuse, contact:
          </p>
          <address className="disc-contact">
            <strong>{COMPANY.name}</strong>
            <br />
            Email: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            <br />
            Address: {COMPANY.address}
          </address>
        </section>
      </article>
    </main>
  );
}