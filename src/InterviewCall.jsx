import { useState, useEffect, useRef } from "react";

function fmt(total) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const CONN_LABELS = {
  new: "Connecting...",
  connecting: "Connecting...",
  connected: "Good connection",
  disconnected: "Weak connection",
  failed: "Reconnecting...",
};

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
  const [result, setResult] = useState("selected");
  const [notes, setNotes] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [saving, setSaving] = useState(false);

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

  async function saveResult() {
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch(`${apiBase}/interviews/${interviewId}/complete`, {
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

  const tile = { position: "relative", background: "#0A1930", borderRadius: 10, overflow: "hidden", aspectRatio: "16 / 10" };
  const videoFill = { width: "100%", height: "100%", objectFit: "cover", display: "block" };

  const preview = (
    <div style={{ ...tile, maxWidth: 480 }}>
      <video ref={localVideoRef} autoPlay playsInline muted style={{ ...videoFill, transform: "scaleX(-1)" }} />
      <span style={{ position: "absolute", left: 8, bottom: 8, fontSize: 12, color: "#fff" }}>Your preview</span>
    </div>
  );

  const levelBar = (
    <p className="hint" style={{ margin: "0.5rem 0" }}>
      Microphone: {"▮".repeat(level)}{"▯".repeat(5 - level)} {level === 0 ? "Speak to test it" : ""}
    </p>
  );

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "1rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: "0.75rem" }}>
        <h2 className="page-title" style={{ margin: 0 }}>Interview</h2>
        {phase === "live" && (
          <div style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 13 }}>
            <span>{fmt(seconds)}</span>
            {connState && <span className="hint">{CONN_LABELS[connState] || connState}</span>}
          </div>
        )}
      </div>

      {mediaError && <p className="msg-error">{mediaError}</p>}
      {message && <p className="msg-error">{message}</p>}

      {phase === "precheck" && (
        <div>
          {preview}
          {levelBar}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", margin: "0.5rem 0" }}>
            {devices.cams.length > 1 && (
              <select value={camId} onChange={(e) => { setCamId(e.target.value); startMedia(e.target.value, micId); }}>
                <option value="">Default camera</option>
                {devices.cams.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>)}
              </select>
            )}
            {devices.mics.length > 1 && (
              <select value={micId} onChange={(e) => { setMicId(e.target.value); startMedia(camId, e.target.value); }}>
                <option value="">Default microphone</option>
                {devices.mics.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || `Microphone ${i + 1}`}</option>)}
              </select>
            )}
          </div>
          <p className="hint">This call isn't recorded. Check that you can see yourself, then join.</p>
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
            <button className="btn-primary" onClick={join}>Join interview</button>
            <button onClick={leaveCall}>Back</button>
          </div>
        </div>
      )}

      {phase === "lobby" && (
        <div>
          {preview}
          {levelBar}
          {isRecruiter ? (
            peerPresent ? (
              <>
                <p style={{ fontWeight: 600 }}>The candidate is in the lobby.</p>
                <button className="btn-primary" onClick={startInterview}>Start interview</button>
              </>
            ) : (
              <p className="hint">Waiting for the candidate to join. You can start as soon as they arrive.</p>
            )
          ) : (
            <p style={{ fontWeight: 600 }}>
              {peerPresent ? "The recruiter is here and will let you in shortly." : "Waiting for the recruiter to join and start the interview."}
            </p>
          )}
          <div style={{ marginTop: "0.75rem" }}>
            <button onClick={leaveCall}>Leave</button>
          </div>
        </div>
      )}

      {phase === "live" && (
        <div>
          <div style={tile}>
            <video ref={remoteVideoRef} autoPlay playsInline style={videoFill} />
            {!hasRemote && (
              <p style={{ position: "absolute", inset: 0, margin: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", textAlign: "center", padding: "1rem" }}>
                {peerPresent ? "Connecting video..." : "Waiting for the other person to join..."}
              </p>
            )}
            <div style={{ position: "absolute", right: 10, top: 10, width: 120, aspectRatio: "4 / 3", background: "#1B2B48", borderRadius: 8, overflow: "hidden", border: "1px solid rgba(255,255,255,0.4)" }}>
              <video ref={localVideoRef} autoPlay playsInline muted style={{ ...videoFill, transform: "scaleX(-1)" }} />
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "center", marginTop: "0.75rem" }}>
            <button onClick={toggleMic}>{micOn ? "Mute" : "Unmute"}</button>
            <button onClick={toggleCam}>{camOn ? "Camera off" : "Camera on"}</button>
            <button onClick={toggleShare}>{sharing ? "Stop sharing" : "Share screen"}</button>
            {isRecruiter ? (
              <button onClick={endInterview} style={{ color: "#B3261E" }}>End interview</button>
            ) : (
              <button onClick={leaveCall} style={{ color: "#B3261E" }}>Leave</button>
            )}
          </div>
        </div>
      )}

      {phase === "ended" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Interview ended</h3>
          {isRecruiter ? (
            interviewId ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxWidth: 360 }}>
                <label className="hint">Result</label>
                <select value={result} onChange={(e) => setResult(e.target.value)}>
                  <option value="selected">Selected</option>
                  <option value="on_hold">On hold</option>
                  <option value="rejected">Rejected</option>
                </select>
                <label className="hint">Private notes (optional)</label>
                <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
                <button className="btn-primary" disabled={saving} onClick={saveResult}>{saving ? "Saving..." : "Save result"}</button>
                {saveMsg && <p className="hint">{saveMsg}</p>}
              </div>
            ) : (
              <p className="hint">Record the result from the Interviews tab.</p>
            )
          ) : (
            <p className="hint">Thanks for joining. The recruiter will update you on the next steps.</p>
          )}
          <div style={{ marginTop: "1rem" }}>
            <button onClick={leaveCall}>Back to dashboard</button>
          </div>
        </div>
      )}

      {phase === "error" && (
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
          <button className="btn-primary" onClick={retry}>Try again</button>
          <button onClick={leaveCall}>Back</button>
        </div>
      )}
    </div>
  );
}