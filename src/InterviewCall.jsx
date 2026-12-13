import { useState, useEffect, useRef } from "react";
import { Proctor, PROCTOR_MESSAGES } from "./proctor";
import "./InterviewCall.css";

const BAR_HEIGHTS = [10, 14, 18, 22, 26];
const QUESTIONS = ["Introduce yourself", "Current role and notice period", "Expected salary"];

const ICONS = {
  mic: ["M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z", "M19 11a7 7 0 0 1-14 0M12 18v3"],
  cam: ["M3 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z", "m15 10 6-3v10l-6-3"],
  share: ["M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z", "M8 20h8M12 16v4"],
  end: ["M3 15c5-5 13-5 18 0l-2 3-3-1.5V14c-2.5-1-5.5-1-8 0v2.5L5 18l-2-3Z"],
};

const CONN_LABELS = {
  new: "Connecting...",
  connecting: "Connecting...",
  connected: "Good connection",
  disconnected: "Weak connection",
  failed: "Reconnecting...",
};

function Icon({ name, off }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name].map((d) => <path key={d} d={d} />)}
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

function Ctl({ label, icon, onClick, off, on }) {
  return (
    <div className="ic-ctl">
      <button type="button" className={`ic-btn${off ? " off" : ""}${on ? " on" : ""}`} aria-label={label} onClick={onClick}>
        <Icon name={icon} off={off} />
      </button>
      <span className="ic-lbl">{label}</span>
    </div>
  );
}

const INTEGRITY_LABELS = {
  looking_away: "looked away from the screen",
  no_face: "face not visible",
  multiple_faces: "another person in view",
  tab_switch: "switched tab or window",
  camera_off: "camera turned off",
};

function fmt(total) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatIST(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }) + " IST";
}

export default function InterviewCall({ roomToken, role, token, interviewId, apiBase, onExit }) {
  const isRecruiter = role === "recruiter";

  const [phase, setPhase] = useState("precheck");
  const [message, setMessage] = useState("");
  const [mediaError, setMediaError] = useState("");
  const [peerPresent, setPeerPresent] = useState(false);
  const [hasRemote, setHasRemote] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [connState, setConnState] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [devices, setDevices] = useState({ cams: [], mics: [] });
  const [camId, setCamId] = useState("");
  const [micId, setMicId] = useState("");
  const [info, setInfo] = useState(null);
  const [cand, setCand] = useState(null);
  const [checks, setChecks] = useState([false, false, false]);
  const [result, setResult] = useState("selected");
  const [notes, setNotes] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [alerts, setAlerts] = useState([]);       // candidate: Natasha's on-screen warnings
  const [integrity, setIntegrity] = useState([]); // recruiter: live log of the candidate's warnings

  const phaseRef = useRef("precheck");
  const wsRef = useRef(null);
  const pcRef = useRef(null);
  const localRef = useRef(null);
  const remoteRef = useRef(null);
  const screenTrackRef = useRef(null);
  const iceRef = useRef([]);
  const pendingIceRef = useRef([]);
  const remoteSetRef = useRef(false);
  const peerRef = useRef(false);
  const audioCtxRef = useRef(null);
  const meterRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  function go(next) {
    phaseRef.current = next;
    setPhase(next);
  }

  function attach() {
    if (localVideoRef.current && localVideoRef.current.srcObject !== localRef.current) {
      localVideoRef.current.srcObject = localRef.current;
    }
    if (remoteVideoRef.current && remoteVideoRef.current.srcObject !== remoteRef.current) {
      remoteVideoRef.current.srcObject = remoteRef.current;
    }
  }

  useEffect(() => {
    attach();
  });

  // ---------- proctoring (candidate side, live call only) ----------

  useEffect(() => {
    if (isRecruiter || phase !== "live" || !localVideoRef.current) return undefined;
    const ivId = interviewId || (info && info.id);
    const p = new Proctor({
      video: localVideoRef.current,
      onEvent: (type) => {
        const id = `${Date.now()}-${type}`;
        setAlerts((a) => [...a.slice(-2), { id, type }]);
        setTimeout(() => setAlerts((a) => a.filter((x) => x.id !== id)), 7000);
        send({ type: "proctor", event: type });
        if (ivId) {
          fetch(`${apiBase}/interviews/${ivId}/proctor-event`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({ type }),
          }).catch(() => {});
        }
      },
    });
    p.start();
    return () => p.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, isRecruiter]);

  // ---------- who and what this interview is ----------

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };
    const listUrl = isRecruiter ? `${apiBase}/interviews/recruiter/mine` : `${apiBase}/interviews/candidate/mine`;
    fetch(listUrl, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => {
        const found = (Array.isArray(list) ? list : []).find((i) => i.room_token === roomToken);
        if (!found) return;
        setInfo(found);
        if (isRecruiter && found.candidate_id) {
          fetch(`${apiBase}/candidates/${found.candidate_id}`, { headers })
            .then((res) => (res.ok ? res.json() : null))
            .then((c) => c && setCand(c))
            .catch(() => {});
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function openResume() {
    if (!info) return;
    try {
      const res = await fetch(`${apiBase}/candidates/${info.candidate_id}/resume`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("no resume");
      const blob = await res.blob();
      window.open(window.URL.createObjectURL(blob), "_blank");
    } catch (e) {
      setMessage("Couldn't open the resume. The candidate may not have uploaded one.");
    }
  }

  // ---------- camera and microphone ----------

  function stopMeter() {
    if (meterRef.current) clearInterval(meterRef.current);
    meterRef.current = null;
    if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    audioCtxRef.current = null;
  }

  function startMeter(stream) {
    stopMeter();
    if (!stream || stream.getAudioTracks().length === 0) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      audioCtxRef.current = ctx;
      meterRef.current = setInterval(() => {
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
        setLevel(Math.min(5, Math.round(peak / 12)));
      }, 150);
    } catch (e) {
      /* the level meter is optional */
    }
  }

  function stopLocal() {
    if (localRef.current) localRef.current.getTracks().forEach((t) => t.stop());
    localRef.current = null;
  }

  async function startMedia(cam, mic) {
    stopLocal();
    let stream = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: cam ? { deviceId: { exact: cam } } : true,
        audio: mic ? { deviceId: { exact: mic } } : true,
      });
      setMediaError("");
    } catch (e) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setMediaError("Camera isn't available, so you will join with audio only.");
      } catch (e2) {
        setMediaError("Camera and microphone are blocked. Allow access in your browser settings, then reload this page.");
      }
    }
    localRef.current = stream;
    setMicOn(true);
    setCamOn(true);
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      setDevices({
        cams: all.filter((d) => d.kind === "videoinput"),
        mics: all.filter((d) => d.kind === "audioinput"),
      });
    } catch (e) {
      /* device lists are optional */
    }
    attach();
    startMeter(stream);
  }

  function toggleMic() {
    const on = !micOn;
    if (localRef.current) localRef.current.getAudioTracks().forEach((t) => (t.enabled = on));
    setMicOn(on);
  }

  function toggleCam() {
    const on = !camOn;
    if (localRef.current) localRef.current.getVideoTracks().forEach((t) => (t.enabled = on));
    setCamOn(on);
  }

  // ---------- peer connection ----------

  function send(obj) {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
  }

  function closePc() {
    const pc = pcRef.current;
    if (pc) {
      pc.onicecandidate = null;
      pc.ontrack = null;
      pc.onconnectionstatechange = null;
      pc.close();
    }
    pcRef.current = null;
    remoteRef.current = null;
    remoteSetRef.current = false;
    pendingIceRef.current = [];
    setHasRemote(false);
    setConnState("");
  }

  function createPc() {
    closePc();
    const pc = new RTCPeerConnection({ iceServers: iceRef.current });
    pcRef.current = pc;
    if (localRef.current) localRef.current.getTracks().forEach((t) => pc.addTrack(t, localRef.current));
    pc.onicecandidate = (e) => {
      if (e.candidate) send({ type: "ice", candidate: e.candidate.toJSON() });
    };
    pc.ontrack = (e) => {
      remoteRef.current = e.streams[0];
      setHasRemote(true);
      attach();
    };
    pc.onconnectionstatechange = () => {
      setConnState(pc.connectionState);
      if (pc.connectionState === "failed" && isRecruiter) {
        setTimeout(() => {
          if (pcRef.current === pc) sendOffer();
        }, 1500);
      }
    };
    return pc;
  }

  function flushIce() {
    remoteSetRef.current = true;
    const pc = pcRef.current;
    pendingIceRef.current.forEach((c) => pc && pc.addIceCandidate(c).catch(() => {}));
    pendingIceRef.current = [];
  }

  function addIce(candidate) {
    const pc = pcRef.current;
    if (pc && remoteSetRef.current) pc.addIceCandidate(candidate).catch(() => {});
    else pendingIceRef.current.push(candidate);
  }

  async function sendOffer() {
    try {
      const pc = createPc();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      send({ type: "offer", sdp: offer.sdp });
    } catch (e) {
      setMessage("Couldn't start the video connection. Try ending and rejoining.");
    }
  }

  async function answerOffer(sdp) {
    try {
      const pc = createPc();
      await pc.setRemoteDescription({ type: "offer", sdp });
      flushIce();
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      send({ type: "answer", sdp: answer.sdp });
    } catch (e) {
      setMessage("Couldn't start the video connection. Try leaving and rejoining.");
    }
  }

  // ---------- the interview room ----------

  function handle(msg) {
    switch (msg.type) {
      case "joined":
        iceRef.current = msg.iceServers || [];
        peerRef.current = !!msg.peer_present;
        setPeerPresent(!!msg.peer_present);
        go(msg.live ? "live" : "lobby");
        if (msg.live && isRecruiter && msg.peer_present) sendOffer();
        break;
      case "peer_joined":
        peerRef.current = true;
        setPeerPresent(true);
        if (phaseRef.current === "live" && isRecruiter) sendOffer();
        break;
      case "peer_left":
        peerRef.current = false;
        setPeerPresent(false);
        closePc();
        break;
      case "live":
        go("live");
        if (isRecruiter && peerRef.current) sendOffer();
        break;
      case "offer":
        answerOffer(msg.sdp);
        break;
      case "answer":
        if (pcRef.current) {
          pcRef.current
            .setRemoteDescription({ type: "answer", sdp: msg.sdp })
            .then(flushIce)
            .catch(() => {});
        }
        break;
      case "ice":
        addIce(msg.candidate);
        break;
      case "proctor":
        if (isRecruiter && msg.event) {
          setIntegrity((list) => [{ type: msg.event, at: new Date() }, ...list].slice(0, 30));
        }
        break;
      case "ended":
        closePc();
        go("ended");
        break;
      case "replaced":
        dropSocket();
        go("error");
        setMessage("You opened this interview in another tab, so this one was closed.");
        break;
      case "error":
        dropSocket();
        go("error");
        setMessage(msg.detail || "You can't join this interview right now.");
        break;
      default:
        break;
    }
  }

  function dropSocket() {
    const ws = wsRef.current;
    wsRef.current = null;
    if (ws) {
      try {
        ws.close();
      } catch (e) {
        /* already closed */
      }
    }
  }

  function join() {
    setMessage("");
    dropSocket();
    const ws = new WebSocket(apiBase.replace(/^http/, "ws") + "/ws/interview/" + roomToken);
    wsRef.current = ws;
    ws.onopen = () => ws.send(JSON.stringify({ type: "auth", token }));
    ws.onmessage = (e) => {
      try {
        handle(JSON.parse(e.data));
      } catch (err) {
        /* ignore malformed messages */
      }
    };
    ws.onclose = () => {
      if (wsRef.current === ws && phaseRef.current !== "ended" && phaseRef.current !== "error") {
        closePc();
        go("error");
        setMessage("The connection to the interview was lost. Check your internet and rejoin.");
      }
    };
  }

  function startInterview() {
    send({ type: "start" });
  }

  function endInterview() {
    if (window.confirm("End the interview for both of you?")) send({ type: "end" });
  }

  function leaveCall() {
    dropSocket();
    closePc();
    onExit();
  }

  function retry() {
    setMessage("");
    closePc();
    go("precheck");
  }

  // ---------- screen sharing ----------

  function stopShare() {
    const pc = pcRef.current;
    const cam = localRef.current ? localRef.current.getVideoTracks()[0] : null;
    if (pc && cam) {
      const sender = pc.getSenders().find((s) => s.track && s.track.kind === "video");
      if (sender) sender.replaceTrack(cam).catch(() => {});
    }
    if (screenTrackRef.current) screenTrackRef.current.stop();
    screenTrackRef.current = null;
    setSharing(false);
  }

  async function toggleShare() {
    if (sharing) {
      stopShare();
      return;
    }
    const pc = pcRef.current;
    if (!pc || !navigator.mediaDevices.getDisplayMedia) return;
    const sender = pc.getSenders().find((s) => s.track && s.track.kind === "video");
    if (!sender) return;
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const track = display.getVideoTracks()[0];
      screenTrackRef.current = track;
      track.onended = stopShare;
      await sender.replaceTrack(track);
      setSharing(true);
    } catch (e) {
      /* the person cancelled sharing */
    }
  }

  // ---------- recruiter result ----------

  const ivId = interviewId || (info ? info.id : null);

  async function saveResult() {
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch(`${apiBase}/interviews/${ivId}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ result, recruiter_notes: notes }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(Array.isArray(data.detail) ? "Check the details and try again" : data.detail || "Couldn't save the result");
      setSaveMsg("Result saved");
    } catch (err) {
      setSaveMsg(err.message);
    } finally {
      setSaving(false);
    }
  }

  // ---------- lifecycle ----------

  useEffect(() => {
    startMedia("", "");
    return () => {
      dropSocket();
      closePc();
      if (screenTrackRef.current) screenTrackRef.current.stop();
      stopLocal();
      stopMeter();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "live") return undefined;
    setSeconds(0);
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  // ---------- screens ----------

  const title = info && info.job_title ? `Interview: ${info.job_title}` : "Interview";
  const sub = info
    ? isRecruiter
      ? `${info.candidate_name || "Candidate"} · ${info.duration_min} minutes · times in IST`
      : `${info.company_name ? info.company_name + " · " : ""}${info.duration_min} minutes · times in IST`
    : "";
  const otherName = isRecruiter ? (info && info.candidate_name) || "Candidate" : "Recruiter";
  const candName = (info && info.candidate_name) || "Candidate";
  const initials = candName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const canShare = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);

  let statusText = "Check your camera and microphone, then join.";
  if (phase === "lobby") {
    statusText = isRecruiter
      ? peerPresent ? "The candidate is in the lobby." : "Waiting for the candidate to join."
      : peerPresent ? "The recruiter is here and will start shortly." : "Waiting for the recruiter to start the interview.";
  }

  function toggleCheck(i) {
    setChecks((c) => c.map((v, idx) => (idx === i ? !v : v)));
  }

  return (
    <div className="ic-root">
      <div className="ic-head">
        <div style={{ minWidth: 0 }}>
          <h1>{title}</h1>
          {sub && <p className="ic-sub">{sub}</p>}
        </div>
        {phase === "live" && (
          <div className="ic-head-right">
            <span className="ic-timer">{fmt(seconds)}</span>
            {connState && (
              <span className={`ic-badge${connState === "connected" ? "" : " warn"}`}>
                <i />{CONN_LABELS[connState] || connState}
              </span>
            )}
          </div>
        )}
      </div>

      {mediaError && <p className="ic-error">{mediaError}</p>}
      {message && <p className="ic-error">{message}</p>}

      {(phase === "precheck" || phase === "lobby") && (
        <div className="ic-lobby">
          <div className="ic-lobby-main">
            <div className="ic-preview">
              <video ref={localVideoRef} className="ic-video ic-mirror" autoPlay playsInline muted />
              <div className="ic-chip">Your preview</div>
            </div>
            <div className="ic-meter">
              <span style={{ fontWeight: 500 }}>Microphone level</span>
              <div className="ic-meter-bars" aria-hidden="true">
                {BAR_HEIGHTS.map((h, i) => <span key={h} className={i < level ? "on" : ""} style={{ height: h }} />)}
              </div>
              <span className="ic-muted" style={{ fontSize: 13 }}>{level === 0 ? "Speak to test it" : "Your microphone works"}</span>
            </div>
            {phase === "precheck" && (devices.cams.length > 1 || devices.mics.length > 1) && (
              <div className="ic-selects">
                {devices.cams.length > 1 && (
                  <div className="ic-field">
                    <label htmlFor="ic-cam">Camera</label>
                    <select id="ic-cam" value={camId} onChange={(e) => { setCamId(e.target.value); startMedia(e.target.value, micId); }}>
                      <option value="">Default camera</option>
                      {devices.cams.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>)}
                    </select>
                  </div>
                )}
                {devices.mics.length > 1 && (
                  <div className="ic-field">
                    <label htmlFor="ic-mic">Microphone</label>
                    <select id="ic-mic" value={micId} onChange={(e) => { setMicId(e.target.value); startMedia(camId, e.target.value); }}>
                      <option value="">Default microphone</option>
                      {devices.mics.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || `Microphone ${i + 1}`}</option>)}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="ic-card">
            <div>
              <h2>{(info && info.job_title) || "Interview"}</h2>
              {info && (
                <p className="ic-muted" style={{ marginTop: 4, fontSize: 14, lineHeight: "20px" }}>
                  {formatIST(info.scheduled_at)} · {info.duration_min} minutes
                </p>
              )}
            </div>
            <div className="ic-status"><i /><span>{statusText}</span></div>
            {!isRecruiter && info && info.instructions && (
              <p className="ic-note">Note from the recruiter: {info.instructions}</p>
            )}
            <p className="ic-note">This call isn't recorded. It's encrypted between you and the other person.</p>
            {!isRecruiter && (
              <p className="ic-note ic-proctor-note">
                This interview is proctored. Please sit alone, keep facing the camera and stay on this page.
                Natasha will remind you if you turn away, and the recruiter sees these reminders.
              </p>
            )}
            <div className="ic-actions">
              {phase === "precheck" && <button type="button" className="ic-primary" onClick={join}>Join interview</button>}
              {phase === "lobby" && isRecruiter && peerPresent && (
                <button type="button" className="ic-primary" onClick={startInterview}>Start interview</button>
              )}
              <button type="button" className="ic-secondary" onClick={leaveCall}>{phase === "precheck" ? "Back to dashboard" : "Leave"}</button>
            </div>
          </div>
        </div>
      )}

      {phase === "live" && (
        <div className={`ic-live${isRecruiter ? " ic-recruiter" : ""}`}>
          <div className="ic-main">
            <div className="ic-stage">
              <video ref={remoteVideoRef} className="ic-video" autoPlay playsInline />
              {!hasRemote && (
                <div className="ic-wait">{peerPresent ? "Connecting video..." : "Waiting for the other person to join..."}</div>
              )}
              {sharing && <div className="ic-banner">You are sharing your screen</div>}
              {hasRemote && <div className="ic-name">{otherName}</div>}
              <div className="ic-self">
                <video ref={localVideoRef} className="ic-video ic-mirror" autoPlay playsInline muted />
              </div>
              {!isRecruiter && alerts.length > 0 && (
                <div className="ic-alerts" role="status" aria-live="assertive">
                  {alerts.map((a) => (
                    <div key={a.id} className="ic-alert">
                      <span className="ic-alert-who">Natasha</span>
                      {PROCTOR_MESSAGES[a.type] || "Please stay focused on the interview."}
                    </div>
                  ))}
                </div>
              )}
              {isRecruiter && integrity.length > 0 && Date.now() - integrity[0].at.getTime() < 6000 && (
                <div className="ic-alerts"><div className="ic-alert is-rec">Candidate: {INTEGRITY_LABELS[integrity[0].type] || integrity[0].type}</div></div>
              )}
            </div>

            <div className="ic-controls">
              <div className="ic-pill">
                <Ctl label={micOn ? "Mute" : "Unmute"} icon="mic" off={!micOn} onClick={toggleMic} />
                <Ctl label={camOn ? "Camera" : "Camera on"} icon="cam" off={!camOn} onClick={toggleCam} />
                {canShare && <Ctl label={sharing ? "Stop sharing" : "Share screen"} icon="share" on={sharing} onClick={toggleShare} />}
                <div className="ic-ctl">
                  <button type="button" className="ic-end" aria-label={isRecruiter ? "End interview" : "Leave interview"} onClick={isRecruiter ? endInterview : leaveCall}>
                    <Icon name="end" />{isRecruiter ? "End interview" : "Leave"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {isRecruiter && (
            <aside className="ic-panel">
              <div>
                <div className="ic-who">
                  <div className="ic-avatar">{initials}</div>
                  <div style={{ minWidth: 0 }}>
                    <h2>{candName}</h2>
                    <p className="ic-muted" style={{ fontSize: 13, lineHeight: "18px" }}>
                      {(cand && cand.designation) || (info && info.job_title ? `Applied for ${info.job_title}` : "")}
                    </p>
                  </div>
                </div>
                <div className="ic-facts">
                  <span className="ic-muted">Experience</span><span>{(cand && cand.years_of_experience) || "Not shared"}</span>
                  <span className="ic-muted">Location</span><span>{(cand && cand.location) || "Not shared"}</span>
                  <span className="ic-muted">Notice period</span><span>{(cand && cand.notice_period) || "Not shared"}</span>
                </div>
                <button type="button" className="ic-small" onClick={openResume}>Open resume</button>
              </div>

              <div>
                <label className="ic-h" htmlFor="ic-notes">Private notes</label>
                <textarea
                  id="ic-notes"
                  rows={5}
                  placeholder="Only you can see these. They are added to your result when the call ends."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="ic-integrity">
                <span className="ic-h">Integrity</span>
                {integrity.length === 0 ? (
                  <p className="ic-muted" style={{ fontSize: 13 }}>No warnings so far.</p>
                ) : (
                  <ul>
                    {integrity.map((e, i) => (
                      <li key={i}>
                        <b>{e.at.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit" })}</b>{" "}
                        {INTEGRITY_LABELS[e.type] || e.type}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <fieldset>
                <legend>Questions to cover</legend>
                {QUESTIONS.map((q, i) => (
                  <div className="ic-check" key={q}>
                    <input type="checkbox" id={`ic-q${i}`} checked={checks[i]} onChange={() => toggleCheck(i)} />
                    <label htmlFor={`ic-q${i}`}>{q}</label>
                  </div>
                ))}
              </fieldset>
            </aside>
          )}
        </div>
      )}

      {phase === "ended" && (
        <div className="ic-ended">
          <h2>Interview ended</h2>
          {isRecruiter ? (
            ivId ? (
              <>
                <div className="ic-field">
                  <label htmlFor="ic-result">Result</label>
                  <select id="ic-result" value={result} onChange={(e) => setResult(e.target.value)}>
                    <option value="selected">Selected</option>
                    <option value="on_hold">On hold</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div className="ic-field">
                  <label htmlFor="ic-result-notes">Private notes</label>
                  <textarea id="ic-result-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
                <button type="button" className="ic-primary" disabled={saving} onClick={saveResult}>{saving ? "Saving..." : "Save result"}</button>
                {saveMsg && <p className="ic-note">{saveMsg}</p>}
              </>
            ) : (
              <p className="ic-note">Record the result from the Interviews tab.</p>
            )
          ) : (
            <p className="ic-note">Thanks for joining. The recruiter will update you on the next steps.</p>
          )}
          <button type="button" className="ic-secondary" onClick={leaveCall}>Back to dashboard</button>
        </div>
      )}

      {phase === "error" && (
        <div className="ic-actions" style={{ maxWidth: 320 }}>
          <button type="button" className="ic-primary" onClick={retry}>Try again</button>
          <button type="button" className="ic-secondary" onClick={leaveCall}>Back</button>
        </div>
      )}
    </div>
  );
}