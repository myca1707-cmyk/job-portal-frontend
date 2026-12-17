import { useState } from "react";
import ShareSheet from "./ShareSheet";

const SITE_URL = "https://www.coretechtalents.com";

const MESSAGES = [
  {
    key: "jobseeker",
    label: "Job seeker",
    text:
      "Hi! 👋 Looking for a job? Try CoreTech Talents — a free job portal for IT and non-IT jobs across Hosur, Tamil Nadu and India.\n\n✅ Free profile in 2 minutes\n✅ Free resume builder\n✅ Apply and track your applications\n\nJoin here: {url}",
  },
  {
    key: "employer",
    label: "Employer",
    text:
      "Hiring? 💼 CoreTech Talents helps companies find skilled people — from software developers and engineers to ITI holders, sales and office staff.\n\n✅ Post jobs for free\n✅ Search verified candidate profiles\n✅ Screening tests and online interviews\n\nStart here: {url}",
  },
  {
    key: "student",
    label: "Student",
    text:
      "🎓 Finishing engineering, arts & science, ITI or polytechnic? CoreTech Talents connects freshers with IT and non-IT companies across Tamil Nadu and India. Build a free resume and apply in minutes: {url}",
  },
];

function ReferFriend() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="rf-card">
        <div className="rf-emoji" aria-hidden="true">🤝</div>
        <div className="rf-text">
          <h3>Know someone looking for a job?</h3>
          <p>Share CoreTech Talents with a friend, classmate or a company that's hiring. It's free for everyone.</p>
        </div>
        <button type="button" className="rf-btn" onClick={() => setOpen(true)}>
          Refer a friend
        </button>
      </div>

      <ShareSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Refer a friend 🤝"
        subtitle="Help someone find their next job — or help a company find great people."
        url={SITE_URL}
        campaign="refer_friend"
        messages={MESSAGES}
        preview={{
          eyebrow: "Free job portal",
          title: "CoreTech Talents",
          meta: ["IT jobs", "Non-IT jobs", "Freshers", "Across India"],
        }}
      />
    </>
  );
}

export default ReferFriend;
