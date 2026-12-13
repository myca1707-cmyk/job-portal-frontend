// In-browser proctoring. Runs entirely on the candidate's device: no video leaves the browser
// and no outside service is called. The face model is served from /mediapipe/face_detection/.
//
//   const p = new Proctor({ video, onEvent, onStatus });
//   await p.start();   ...   p.stop();
//
// onStatus(status) fires on every check: "ok" | "loading" | "no_face" | "looking_away" | "multiple_faces" | "unavailable"
// onEvent(type)    fires once a problem has lasted long enough to count as a warning:
//                  "no_face" | "looking_away" | "multiple_faces" | "tab_switch" | "camera_off"

const MODEL_BASE = "/mediapipe/face_detection/";
const CHECK_EVERY_MS = 350;
const HOLD_MS = { no_face: 3000, looking_away: 2500, multiple_faces: 1200 };
const COOLDOWN_MS = 8000; // the same warning won't repeat sooner than this

let scriptPromise = null;
function loadScript() {
  if (window.FaceDetection) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `${MODEL_BASE}face_detection.js`;
      s.async = true;
      s.crossOrigin = "anonymous";
      s.onload = () => resolve();
      s.onerror = () => { scriptPromise = null; reject(new Error("Face model failed to load")); };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

// MediaPipe keypoints: 0 right eye, 1 left eye, 2 nose tip, 3 mouth, 4 right ear, 5 left ear
// (as seen in the image, so "right" is on the viewer's left).
function headPose(kp) {
  if (!kp || kp.length < 6) return { away: false };
  const [re, le, nose, mouth, rear, lear] = kp;
  const earSpan = lear.x - rear.x;
  // Yaw: where the nose sits between the two ears. Facing the camera is about 0.5.
  const yaw = Math.abs(earSpan) > 0.01 ? (nose.x - rear.x) / earSpan : 0.5;
  // Pitch: nose position between eye line and mouth. Looking down pushes the nose toward the mouth.
  const eyeY = (re.y + le.y) / 2;
  const span = mouth.y - eyeY;
  const pitch = span > 0.005 ? (nose.y - eyeY) / span : 0.6;
  const away = yaw < 0.22 || yaw > 0.78 || pitch > 0.92 || pitch < 0.18;
  return { away, yaw, pitch };
}

export class Proctor {
  constructor({ video, onEvent, onStatus, watchTabs = true }) {
    this.video = video;
    this.onEvent = onEvent || (() => {});
    this.onStatus = onStatus || (() => {});
    this.watchTabs = watchTabs;
    this.detector = null;
    this.timer = null;
    this.busy = false;
    this.since = {};      // problem -> time it started
    this.lastFired = {};  // problem -> time last warning fired
    this.stopped = true;
    this.status = "loading";
    this._onVis = this._onVis.bind(this);
    this._onBlur = this._onBlur.bind(this);
  }

  async start() {
    this.stopped = false;
    this._setStatus("loading");
    if (this.watchTabs) {
      document.addEventListener("visibilitychange", this._onVis);
      window.addEventListener("blur", this._onBlur);
    }
    try {
      await loadScript();
      const fd = new window.FaceDetection({ locateFile: (f) => `${MODEL_BASE}${f}` });
      fd.setOptions({ model: "full", minDetectionConfidence: 0.55 });
      fd.onResults((r) => this._onResults(r));
      await fd.initialize();
      if (this.stopped) { fd.close && fd.close(); return; }
      this.detector = fd;
      this.timer = setInterval(() => this._tick(), CHECK_EVERY_MS);
    } catch (err) {
      console.warn("[proctor] face checks unavailable:", err);
      this._setStatus("unavailable");
    }
  }

  stop() {
    this.stopped = true;
    clearInterval(this.timer);
    this.timer = null;
    document.removeEventListener("visibilitychange", this._onVis);
    window.removeEventListener("blur", this._onBlur);
    if (this.detector && this.detector.close) {
      try { this.detector.close(); } catch { /* already closed */ }
    }
    this.detector = null;
  }

  _setStatus(s) {
    if (s !== this.status) {
      this.status = s;
      this.onStatus(s);
    }
  }

  _fire(type) {
    const now = Date.now();
    if (now - (this.lastFired[type] || 0) < COOLDOWN_MS) return;
    this.lastFired[type] = now;
    this.onEvent(type);
  }

  _onVis() {
    if (document.visibilityState === "hidden" && !this.stopped) this._fire("tab_switch");
  }

  _onBlur() {
    // Window lost focus (another app or window). Visibility covers tab switches; this catches side-by-side windows.
    if (!this.stopped && document.visibilityState === "visible") {
      setTimeout(() => { if (!document.hasFocus() && !this.stopped) this._fire("tab_switch"); }, 1500);
    }
  }

  async _tick() {
    const v = this.video;
    if (this.busy || !this.detector || !v) return;
    const track = v.srcObject && v.srcObject.getVideoTracks ? v.srcObject.getVideoTracks()[0] : null;
    if (!track || track.readyState !== "live" || !track.enabled) {
      this._track("camera_off", true, 2000);
      this._setStatus("no_face");
      return;
    }
    this.since.camera_off = null;
    if (v.readyState < 2 || !v.videoWidth) return;
    this.busy = true;
    try {
      await this.detector.send({ image: v });
    } catch {
      /* a dropped frame is fine */
    } finally {
      this.busy = false;
    }
  }

  _track(problem, active, hold) {
    const now = Date.now();
    if (!active) { this.since[problem] = null; return; }
    if (!this.since[problem]) this.since[problem] = now;
    if (now - this.since[problem] >= hold) {
      this._fire(problem);
      this.since[problem] = now; // keep counting if it continues
    }
  }

  _onResults(results) {
    if (this.stopped) return;
    const faces = results.detections || [];
    const many = faces.length >= 2;
    const none = faces.length === 0;
    const away = faces.length === 1 && headPose(faces[0].landmarks).away;

    this._track("multiple_faces", many, HOLD_MS.multiple_faces);
    this._track("no_face", none, HOLD_MS.no_face);
    this._track("looking_away", away, HOLD_MS.looking_away);

    this._setStatus(many ? "multiple_faces" : none ? "no_face" : away ? "looking_away" : "ok");
  }
}

export const PROCTOR_MESSAGES = {
  no_face: "I can't see your face. Please sit in front of the camera.",
  looking_away: "Please look at the screen and avoid turning away.",
  multiple_faces: "I can see someone else in the frame. Please make sure you're alone.",
  tab_switch: "Please stay on this page. Switching tabs or windows is recorded.",
  camera_off: "Your camera seems to be off. Please turn it back on.",
};

export const STATUS_LABELS = {
  loading: "Starting camera checks...",
  ok: "Face visible",
  no_face: "Face not visible",
  looking_away: "Looking away",
  multiple_faces: "Another person in view",
  unavailable: "Camera checks unavailable on this browser",
};
