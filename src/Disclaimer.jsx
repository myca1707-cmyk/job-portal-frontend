// Content lives in LegalPages.jsx (edit company / grievance details at the top of that file).
import { Disclaimer as DisclaimerContent } from "./LegalPages";

// App.jsx passes onBack; the new page has its own "Back to home" link, so it isn't needed.
// eslint-disable-next-line no-unused-vars
function Disclaimer({ onBack }) {
  return <DisclaimerContent />;
}

export default Disclaimer;
