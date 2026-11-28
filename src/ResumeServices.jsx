import ResumeBuilder from "./ResumeBuilder";

export default function ResumeServices() {
  return (
    <div className="container" style={{ paddingTop: "2.5rem", paddingBottom: "2rem" }}>
      <div className="card" style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h2 className="page-title">Free Resume Builder</h2>
        <p className="card-desc">
          Answer a few quick questions and download a clean, professional resume — free for all candidates.
        </p>
      </div>

      <ResumeBuilder />
    </div>
  );
}