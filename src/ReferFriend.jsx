import { useState } from "react";
import ShareSheet from "./ShareSheet";

const SITE_URL = "https://www.coretechtalents.com";

const MESSAGES = [
  {
    key: "jobseeker",
    label: "Job seeker",
    text:
      "Hi! 👋 Looking for a job? Try CoreTech Talents — a free job portal for manufacturing, industrial and corporate jobs around Hosur and Tamil Nadu.\n\n✅ Free profile in 2 minutes\n✅ Free resume builder\n✅ Apply and track your applications\n\nJoin here: {url}",
  },
  {
    key: "employer",
    label: "Employer",
    text:
      "Hiring? 🏭 CoreTech Talents helps companies find skilled people — from ITI and diploma holders to engineers and office staff.\n\n✅ Post jobs for free\n✅ Search verified candidate profiles\n✅ Screening tests and online interviews\n\nStart here: {url}",
  },
  {
    key: "student",
    label: "Student",
    text:
      "🎓 Finishing college, ITI or polytechnic? CoreTech Talents connects freshers with companies hiring around Hosur and Tamil Nadu. Build a free resume and apply in minutes: {url}",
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
          meta: ["Manufacturing", "Industrial", "Corporate jobs", "Tamil Nadu"],
        }}
      />
    </>
  );
}

export default ReferFriend;
