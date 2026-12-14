import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const GA_MEASUREMENT_ID = "G-7K54796RPL";

function loadGoogleAnalytics() {
  if (window.gaLoaded) return;
  window.gaLoaded = true;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", GA_MEASUREMENT_ID);
}

function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookieConsent");
    if (!consent) {
      setVisible(true);
    } else if (consent === "accepted") {
      loadGoogleAnalytics();
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookieConsent", "accepted");
    setVisible(false);
    loadGoogleAnalytics();
  };

  const handleDecline = () => {
    localStorage.setItem("cookieConsent", "declined");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        background: "#17153B",
        color: "#fff",
        padding: "1rem 1.5rem",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        zIndex: 9999,
        boxShadow: "0 -2px 10px rgba(0,0,0,0.3)",
      }}
    >
      <p style={{ margin: 0, fontSize: "0.9rem", flex: "1 1 300px" }}>
        We use essential storage to keep the site working. With your permission, we'd also like to use Google Analytics cookies to understand how the site is used. Nothing is loaded unless you click Accept. Read our{" "}
        <Link to="/privacy-policy" style={{ color: "#fff", textDecoration: "underline" }}>
          Privacy Policy
        </Link>{" "}
        to learn more.
      </p>
      <div style={{ display: "flex", gap: "0.75rem", flexShrink: 0 }}>
        <button
          onClick={handleDecline}
          style={{
            padding: "0.5rem 1rem",
            background: "transparent",
            border: "1px solid #fff",
            color: "#fff",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Decline analytics
        </button>
        <button
          onClick={handleAccept}
          className="btn-primary"
          style={{ padding: "0.5rem 1rem", borderRadius: "4px", cursor: "pointer" }}
        >
          Accept analytics
        </button>
      </div>
    </div>
  );
}

export default CookieConsent;