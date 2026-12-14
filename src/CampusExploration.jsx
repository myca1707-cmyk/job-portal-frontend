// CampusExploration.jsx
// Recruiter "Campus" tab: plan a campus drive and explore colleges.
// Same backend as before:
//   GET  /colleges/meta              -> { cities, courses }
//   GET  /colleges?city=&type=&course=
//   POST /campus/requirement         -> emails the CoreTech team
// Styles: CampusExploration.css (class prefix "ce-").

import { useEffect, useMemo, useState } from 'react';
import './CampusExploration.css';

const API_BASE = 'https://job-portal-backend-production-6d9d.up.railway.app';

const DOMAINS = ['all', 'Engineering', 'Polytechnic', 'Arts and Science', 'ITI'];

const TYPE_STYLE = {
  Engineering: { code: 'ENG', cls: 'eng' },
  Polytechnic: { code: 'POLY', cls: 'poly' },
  ITI: { code: 'ITI', cls: 'iti' },
  'Arts and Science': { code: 'A&S', cls: 'arts' },
};

function typeStyle(type) {
  return TYPE_STYLE[type] || { code: 'COL', cls: 'arts' };
}

function splitCourses(text) {
  return String(text || '')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);
}

function Icon({ d, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3',
  cap: 'M2 9l10-5 10 5-10 5L2 9zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5',
  clip: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12h8M8 16h5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 18l-6-6 6-6',
  check: 'M5 12.5l4.5 4.5L19 7',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
};

// ---------------- college search ----------------
function CollegeExplorer({ onRequestDrive, meta }) {
  const [city, setCity] = useState('');
  const [activeDomain, setActiveDomain] = useState('all');
  const [activeCourse, setActiveCourse] = useState('all');

  const cityOptions = meta?.cities || [];
  const courseOptions = meta?.courses || [];

  const [colleges, setColleges] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      fetchColleges(controller.signal);
    }, 300);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, activeDomain, activeCourse]);

  async function fetchColleges(signal) {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (city.trim()) params.append('city', city.trim());
      if (activeDomain !== 'all') params.append('type', activeDomain);
      if (activeCourse !== 'all') params.append('course', activeCourse);

      const res = await fetch(`${API_BASE}/colleges?${params.toString()}`, { signal });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const data = await res.json();
      setColleges(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.name !== 'AbortError') setError('Could not load colleges. Please try again.');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }

  function clearFilters() {
    setCity('');
    setActiveDomain('all');
    setActiveCourse('all');
  }

  const filtersActive = city.trim() !== '' || activeDomain !== 'all' || activeCourse !== 'all';

  return (
    <div className="ce-explorer">
      <div className="ce-filters">
        <div className="ce-filter-row">
          <label className="ce-field ce-field-city">
            <span className="ce-field-label">Location</span>
            <span className="ce-input-icon">
              <Icon d={ICONS.pin} size={17} />
              <input
                type="text"
                list="ce-city-options"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Search or select a city"
              />
            </span>
            <datalist id="ce-city-options">
              {cityOptions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>

          <label className="ce-field ce-field-course">
            <span className="ce-field-label">Course</span>
            <span className="ce-input-icon">
              <Icon d={ICONS.cap} size={17} />
              <select value={activeCourse} onChange={(e) => setActiveCourse(e.target.value)}>
                <option value="all">All courses</option>
                {courseOptions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </span>
          </label>
        </div>

        <div className="ce-chips" role="group" aria-label="Domain">
          {DOMAINS.map((d) => (
            <button
              type="button"
              key={d}
              className={`ce-chip ${activeDomain === d ? 'is-active' : ''}`}
              onClick={() => setActiveDomain(d)}
              aria-pressed={activeDomain === d}
            >
              {d === 'all' ? 'All domains' : d}
            </button>
          ))}
        </div>
      </div>

      <div className="ce-results-head">
        <p className="ce-count" aria-live="polite">
          {loading ? 'Searching…' : <><strong>{colleges.length}</strong> colleges found</>}
        </p>
        {filtersActive && (
          <button type="button" className="ce-link" onClick={clearFilters}>Clear all filters</button>
        )}
      </div>

      {error && <p className="ce-error" role="alert">{error}</p>}

      <div className={`ce-grid ${loading ? 'is-loading' : ''}`}>
        {colleges.map((c) => {
          const isOpen = openId === c.id;
          const courses = splitCourses(c.courses);
          const shown = isOpen ? courses : courses.slice(0, 4);
          const extra = courses.length - shown.length;
          const ts = typeStyle(c.type);
          return (
            <article key={c.id} className="ce-college">
              <div className="ce-college-top">
                <span className={`ce-mono ce-mono-${ts.cls}`} aria-hidden="true">{ts.code}</span>
                <div className="ce-college-meta">
                  <h3>{c.name}</h3>
                  <p>
                    <Icon d={ICONS.pin} size={14} />
                    <span>{c.city}{c.area ? ` · ${c.area}` : ''}</span>
                  </p>
                </div>
                <span className={`ce-type ce-type-${ts.cls}`}>{c.type}</span>
              </div>

              {courses.length > 0 && (
                <div className="ce-courses">
                  <p className="ce-courses-label">{`Courses offered · ${courses.length}`}</p>
                  <ul>
                    {shown.map((course, i) => <li key={i}>{course}</li>)}
                    {extra > 0 && (
                      <li>
                        <button type="button" className="ce-more" onClick={() => setOpenId(c.id)}>+{extra} more</button>
                      </li>
                    )}
                  </ul>
                  {isOpen && courses.length > 4 && (
                    <button type="button" className="ce-link ce-less" onClick={() => setOpenId(null)}>Show fewer</button>
                  )}
                </div>
              )}

              <div className="ce-college-actions">
                {c.website && (
                  <a className="ce-btn ce-btn-ghost" href={/^https?:\/\//i.test(c.website) ? c.website : `https://${c.website}`} target="_blank" rel="noopener noreferrer">
                    <Icon d={ICONS.link} size={16} /> Website
                  </a>
                )}
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={() => onRequestDrive?.({ college: c.name, location: [c.city, c.area].filter(Boolean).join(', '), course: activeCourse !== 'all' ? activeCourse : '' })}
                >
                  Request campus drive <Icon d={ICONS.arrow} size={16} />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {!loading && colleges.length === 0 && !error && (
        <div className="ce-empty">
          <span className="ce-empty-icon"><Icon d={ICONS.search} size={24} /></span>
          <h3>No colleges found</h3>
          <p>Try another city, domain or course.</p>
          {filtersActive && <button type="button" className="ce-btn ce-btn-ghost" onClick={clearFilters}>Clear filters</button>}
        </div>
      )}
    </div>
  );
}

// ---------------- requirement form ----------------
const EMPTY_FORM = { date: '', location: '', college: '', course: '', candidateRequirements: '' };

function RequirementForm({ prefill, onBack }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...(prefill || {}) });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (prefill) setForm((f) => ({ ...f, ...prefill }));
  }, [prefill]);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/campus/requirement`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('recruiter_token') || ''}` },
        body: JSON.stringify({
          date: form.date,
          location: form.location,
          college: form.college,
          course: form.course,
          candidate_requirements: form.candidateRequirements,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || 'Failed to submit requirement');
      setSubmitted(true);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="ce-card ce-done">
        <span className="ce-done-icon"><Icon d={ICONS.check} size={28} /></span>
        <h2>Requirement submitted</h2>
        <p>An email has been sent to our team to arrange the campus drive. We will contact you to confirm the date and the college.</p>
        <div className="ce-done-actions">
          <button type="button" className="ce-btn ce-btn-ghost" onClick={onBack}>Back to campus</button>
          <button type="button" className="ce-btn ce-btn-primary" onClick={() => setSubmitted(false)}>Submit another</button>
        </div>
      </div>
    );
  }

  return (
    <div className="ce-form-layout">
      <form className="ce-card ce-form" onSubmit={handleSubmit}>
        <button type="button" className="ce-back" onClick={onBack}>
          <Icon d={ICONS.back} size={16} /> Back
        </button>
        <p className="ce-eyebrow is-dark">Register requirement</p>
        <h2>Plan a campus drive</h2>
        <p className="ce-form-sub">Tell us when, where and who you want to hire. Our team arranges the drive with the college.</p>

        <div className="ce-form-grid">
          <label className="ce-field">
            <span className="ce-field-label">Preferred date</span>
            <input type="date" min={today} value={form.date} onChange={(e) => handleChange('date', e.target.value)} required />
          </label>
          <label className="ce-field">
            <span className="ce-field-label">Location</span>
            <input value={form.location} onChange={(e) => handleChange('location', e.target.value)} placeholder="City / campus location" required />
          </label>
          <label className="ce-field">
            <span className="ce-field-label">College</span>
            <input value={form.college} onChange={(e) => handleChange('college', e.target.value)} placeholder="College name" required />
          </label>
          <label className="ce-field">
            <span className="ce-field-label">Course</span>
            <input value={form.course} onChange={(e) => handleChange('course', e.target.value)} placeholder="e.g. B.E Mechanical, Diploma EEE" required />
          </label>
          <label className="ce-field ce-span-2">
            <span className="ce-field-label">Candidate requirements</span>
            <textarea value={form.candidateRequirements} onChange={(e) => handleChange('candidateRequirements', e.target.value)} placeholder="Number of candidates, skills, experience level, roles..." rows={4} required />
          </label>
        </div>

        {error && <p className="ce-error" role="alert">{error}</p>}

        <div className="ce-form-actions">
          <button type="submit" className="ce-btn ce-btn-primary ce-btn-lg" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit requirement'}
          </button>
        </div>
      </form>

      <aside className="ce-card ce-next">
        <p className="ce-eyebrow is-dark">What happens next</p>
        <ol>
          <li><span>1</span><div><strong>We get your request</strong><small>Your requirement is emailed to the CoreTech campus team.</small></div></li>
          <li><span>2</span><div><strong>We talk to the college</strong><small>We confirm the date, venue and eligible batch with the placement cell.</small></div></li>
          <li><span>3</span><div><strong>Drive day</strong><small>Students are shortlisted and lined up for your interviews.</small></div></li>
        </ol>
      </aside>
    </div>
  );
}

// ---------------- page ----------------
export default function CampusExplorationPage() {
  const [tab, setTab] = useState('plan'); // 'plan' | 'explore'
  const [formOpen, setFormOpen] = useState(false);
  const [prefill, setPrefill] = useState(null);
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/colleges/meta`)
      .then((r) => r.json())
      .then((data) => setMeta(data || {}))
      .catch(() => {});
  }, []);

  function openForm(values) {
    setPrefill(values || null);
    setFormOpen(true);
    setTab('plan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goTab(next) {
    setTab(next);
    if (next === 'explore') setFormOpen(false);
  }

  return (
    <div className="ce">
      <h2 className="page-title shell-dup-title">Campus Exploration</h2>

      <section className="ce-hero">
        <p className="ce-eyebrow">Campus hiring</p>
        <h1 className="ce-hero-title">Hire freshers straight from campus</h1>
        <p className="ce-hero-sub">Find engineering, polytechnic, ITI and arts colleges near you, and let our team arrange the campus drive.</p>

        <div className="ce-stats">
          <div className="ce-stat"><strong>{meta?.cities?.length ?? '–'}</strong><span>Cities</span></div>
          <div className="ce-stat"><strong>{meta?.courses?.length ?? '–'}</strong><span>Courses</span></div>
          <div className="ce-stat"><strong>4</strong><span>Domains</span></div>
        </div>

        <div className="ce-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'plan'} className={tab === 'plan' ? 'is-active' : ''} onClick={() => goTab('plan')}>
            <Icon d={ICONS.clip} size={16} /> Campus arrangement
          </button>
          <button type="button" role="tab" aria-selected={tab === 'explore'} className={tab === 'explore' ? 'is-active' : ''} onClick={() => goTab('explore')}>
            <Icon d={ICONS.search} size={16} /> Explore colleges
          </button>
        </div>
      </section>

      {tab === 'plan' && !formOpen && (
        <>
          <div className="ce-options">
            <button type="button" className="ce-option" onClick={() => openForm(null)}>
              <span className="ce-option-icon"><Icon d={ICONS.clip} size={22} /></span>
              <h3>Register a requirement</h3>
              <p>Share the date, location, college, course and how many candidates you need. We arrange the drive for you.</p>
              <span className="ce-option-cta">Fill the form <Icon d={ICONS.arrow} size={16} /></span>
            </button>
            <button type="button" className="ce-option" onClick={() => goTab('explore')}>
              <span className="ce-option-icon is-alt"><Icon d={ICONS.cap} size={22} /></span>
              <h3>Explore colleges</h3>
              <p>Browse colleges by city, domain and course, then request a drive at the college you like.</p>
              <span className="ce-option-cta">Browse colleges <Icon d={ICONS.arrow} size={16} /></span>
            </button>
          </div>

          <div className="ce-card ce-steps">
            <p className="ce-eyebrow is-dark">How a campus drive works</p>
            <ol>
              <li><span><Icon d={ICONS.clip} size={18} /></span><strong>Share your need</strong><small>Roles, course and headcount</small></li>
              <li><span><Icon d={ICONS.calendar} size={18} /></span><strong>We fix the date</strong><small>With the college placement cell</small></li>
              <li><span><Icon d={ICONS.cap} size={18} /></span><strong>Meet students</strong><small>Interview and hire on campus</small></li>
            </ol>
            <p className="ce-help">
              Need help? Write to <a href="mailto:info@coretechtalents.com">info@coretechtalents.com</a>
            </p>
          </div>
        </>
      )}

      {tab === 'plan' && formOpen && (
        <RequirementForm prefill={prefill} onBack={() => { setFormOpen(false); setPrefill(null); }} />
      )}

      {tab === 'explore' && (
        <CollegeExplorer onRequestDrive={openForm} meta={meta} />
      )}
    </div>
  );
}
