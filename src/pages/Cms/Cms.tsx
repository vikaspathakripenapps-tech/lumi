import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FileText, Shield, StickyNote, PenLine, Save, Clock, X, Loader2 } from 'lucide-react';
import RichTextEditor from '@/components/RichTextEditor/RichTextEditor';
import './Cms.scss';

/* ==========================================================================
   DEFAULT CONTENT — replace with the real "get CMS pages" API call
   ========================================================================== */

type DocKey = 'terms' | 'privacy' | 'notes';

interface CmsDoc {
  html: string;
  updated: string;
}

const TERMS_HTML = `
<h2>1. Acceptance of Terms</h2>
<p>By downloading, accessing or using the AstroAdmin application ("the App"), you agree to be bound by these Terms &amp; Conditions. If you do not agree with any part of these terms, please do not use our services.</p>
<h2>2. Our Services</h2>
<p>AstroAdmin provides astrology-based consultations including Kundali readings, tarot sessions, horoscope matching, palmistry, numerology and Vastu guidance through verified astrologers.</p>
<blockquote>Astrological guidance offered on the platform is for informational purposes only and should not replace professional medical, legal or financial advice.</blockquote>
<h2>3. Bookings &amp; Payments</h2>
<p>All bookings are confirmed only after successful payment. Prices are listed in INR and include applicable taxes unless stated otherwise. Wallet credits, once purchased, are non-transferable.</p>
<h2>4. Refunds &amp; Cancellations</h2>
<ul>
<li>Cancellations made at least 4 hours before the session are eligible for a full refund.</li>
<li>Refunds are processed to the original payment method within 5–7 business days.</li>
<li>No refunds are applicable once a session has started.</li>
</ul>
<h2>5. User Responsibilities</h2>
<ul>
<li>Provide accurate birth details (date, time and place of birth) for readings.</li>
<li>Maintain the confidentiality of your account credentials.</li>
<li>Do not misuse, copy or redistribute content from the App.</li>
</ul>
<h2>6. Limitation of Liability</h2>
<p>AstroAdmin shall not be liable for any indirect, incidental or consequential damages arising from the use of our services or decisions taken based on consultations.</p>
<h2>7. Contact Us</h2>
<p>For questions about these terms, write to us at <a href="mailto:support@astroadmin.com">support@astroadmin.com</a>.</p>
`.trim();

const PRIVACY_HTML = `
<h2>1. Information We Collect</h2>
<p>To provide personalised astrological services, we collect the following information:</p>
<ul>
<li>Full name, email address and phone number.</li>
<li>Date of birth, time of birth and place of birth.</li>
<li>Payment information processed securely through our payment partners.</li>
<li>Device and usage data to improve the App experience.</li>
</ul>
<h2>2. How We Use Your Information</h2>
<p>Your birth details are used solely to generate accurate readings, match you with suitable astrologers and personalise your horoscope content. Contact details are used for booking confirmations, receipts and service updates.</p>
<h2>3. Data Sharing</h2>
<p>We never sell your personal data. Birth details are shared only with the astrologer you book, and only for the duration of your consultation.</p>
<blockquote>Your birth chart is personal — we treat it with the same confidentiality as financial information.</blockquote>
<h2>4. Data Security</h2>
<p>All data is encrypted in transit and at rest. Access to personal information is restricted to authorised personnel only.</p>
<h2>5. Cookies</h2>
<p>We use cookies and similar technologies to keep you signed in, remember preferences and analyse traffic patterns.</p>
<h2>6. Your Rights</h2>
<ul>
<li>Request a copy of the data we hold about you.</li>
<li>Correct inaccurate information from your profile settings.</li>
<li>Request deletion of your account and associated data.</li>
</ul>
<h2>7. Contact Us</h2>
<p>For privacy-related queries, reach us at <a href="mailto:privacy@astroadmin.com">privacy@astroadmin.com</a>.</p>
`.trim();

const NOTES_HTML = `
<h2>Internal Notes</h2>
<p>Use this space to keep notes for the admin team — reminders, pending content updates, announcements to publish, or anything else worth tracking.</p>
`.trim();

const DEFAULT_DOCS: Record<DocKey, CmsDoc> = {
  terms: { html: TERMS_HTML, updated: '20 Jul 2025, 11:20 AM' },
  privacy: { html: PRIVACY_HTML, updated: '18 Jul 2025, 3:45 PM' },
  notes: { html: NOTES_HTML, updated: '20 Jul 2025, 11:20 AM' },
};

const DOC_META: Record<DocKey, { title: string; icon: React.ElementType; blurb: string; wordLimit?: number }> = {
  terms: { title: 'Terms & Conditions', icon: FileText, blurb: 'Rules users agree to while using the platform' },
  privacy: { title: 'Privacy Policy', icon: Shield, blurb: 'How user data is collected, used and protected' },
  notes: { title: 'Notes', icon: StickyNote, blurb: 'Internal notes and reminders for the admin team', wordLimit: 125 },
};

const STORAGE_KEY = 'cms_docs';

const loadDocs = (): Record<DocKey, CmsDoc> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_DOCS, ...(JSON.parse(raw) as Partial<Record<DocKey, CmsDoc>>) };
  } catch {
    // corrupted storage — fall back to defaults
  }
  return DEFAULT_DOCS;
};

const formatDateTime = (date: Date) => {
  const day = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const time = date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${day}, ${time.toUpperCase()}`;
};

const wordCount = (html: string) => {
  // Pad block boundaries so "<p>one</p><p>two</p>" doesn't collapse to "onetwo",
  // then let the parser drop inline tags and decode entities (&amp; → &).
  const spaced = html.replace(/<(?:br|hr)\b[^>]*>|<\/(?:p|div|li|ul|ol|h[1-6]|blockquote|pre|tr|td|th)>/gi, '$& ');
  const text = new DOMParser().parseFromString(spaced, 'text/html').body.textContent ?? '';
  return text.trim().split(/\s+/).filter(Boolean).length;
};

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */

const Cms: React.FC = () => {
  const [docs, setDocs] = useState<Record<DocKey, CmsDoc>>(loadDocs);
  const [activeKey, setActiveKey] = useState<DocKey>('terms');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [activeKey]);

  const activeDoc = docs[activeKey];
  const { title, icon: ActiveIcon, blurb, wordLimit } = DOC_META[activeKey];
  const words = useMemo(() => wordCount(editing ? draft : activeDoc.html), [editing, draft, activeDoc.html]);
  const isDirty = editing && draft !== activeDoc.html;
  const overLimit = wordLimit !== undefined && words > wordLimit;

  const switchTab = (key: DocKey) => {
    if (key === activeKey) return;
    if (isDirty && !window.confirm('Discard unsaved changes?')) return;
    setEditing(false);
    setDraft('');
    setActiveKey(key);
  };

  const startEdit = () => {
    setDraft(activeDoc.html);
    setEditing(true);
  };

  const cancelEdit = () => {
    if (isDirty && !window.confirm('Discard unsaved changes?')) return;
    setEditing(false);
    setDraft('');
  };

  const saveEdit = async () => {
    if (!draft.replace(/<[^>]*>/g, '').trim()) {
      toast.error('Content cannot be empty');
      return;
    }
    if (wordLimit !== undefined) {
      const draftWords = wordCount(draft);
      if (draftWords > wordLimit) {
        toast.error(`${title} cannot exceed ${wordLimit} words (currently ${draftWords.toLocaleString('en-IN')})`);
        return;
      }
    }
    setSaving(true);
    // TODO: replace with the real "update CMS page" API call
    await new Promise((resolve) => setTimeout(resolve, 500));
    const next = {
      ...docs,
      [activeKey]: { html: draft, updated: formatDateTime(new Date()) },
    };
    setDocs(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaving(false);
    setEditing(false);
    setDraft('');
    toast.success(`${title} updated successfully`);
  };

  return (
    <div className="cms-page">
      {/* DOCUMENT TABS */}
      <div className="cms-tabs">
        {(Object.keys(DOC_META) as DocKey[]).map((key) => {
          const { title: tabTitle, icon: TabIcon } = DOC_META[key];
          return (
            <button
              key={key}
              type="button"
              className={`cms-tab ${activeKey === key ? 'cms-tab--active' : ''}`}
              onClick={() => switchTab(key)}
              aria-pressed={activeKey === key}
            >
              <TabIcon aria-hidden="true" /> {tabTitle}
            </button>
          );
        })}
      </div>

      {/* DOCUMENT PANEL */}
      <div className="panel cms-panel">
        {loading ? (
          <div className="cms-skeleton">
            <div className="cms-skeleton__head">
              <div className="cms-skeleton__icon shimmer" />
              <div className="cms-skeleton__title-group">
                <div className="cms-skeleton__title shimmer" />
                <div className="cms-skeleton__blurb shimmer" />
                <div className="cms-skeleton__meta shimmer" />
              </div>
              <div className="cms-skeleton__action shimmer" />
            </div>

            <div className="cms-skeleton__content">
              <div className="cms-skeleton__heading shimmer" />
              <div className="cms-skeleton__line shimmer" style={{ width: '95%' }} />
              <div className="cms-skeleton__line shimmer" style={{ width: '90%' }} />
              <div className="cms-skeleton__line shimmer" style={{ width: '85%' }} />
              <div className="cms-skeleton__line shimmer" style={{ width: '60%' }} />

              <div className="cms-skeleton__quote">
                <div className="cms-skeleton__line shimmer" style={{ width: '90%' }} />
                <div className="cms-skeleton__line shimmer" style={{ width: '75%' }} />
              </div>

              <div className="cms-skeleton__heading shimmer" style={{ width: '40%' }} />
              <div className="cms-skeleton__list-item">
                <div className="cms-skeleton__bullet shimmer" />
                <div className="cms-skeleton__line shimmer" style={{ width: '80%' }} />
              </div>
              <div className="cms-skeleton__list-item">
                <div className="cms-skeleton__bullet shimmer" />
                <div className="cms-skeleton__line shimmer" style={{ width: '85%' }} />
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="cms-head">
              <div className="cms-head__left">
                <div className="cms-head__icon">
                  <ActiveIcon aria-hidden="true" />
                </div>
                <div>
                  <h2>{title}</h2>
                  <p className="cms-head__blurb">{blurb}</p>
                  <div className="cms-meta">
                    <span>
                      <Clock size={12} aria-hidden="true" /> Last updated: {activeDoc.updated}
                    </span>
                    <span className={`count-chip ${overLimit ? 'count-chip--over' : ''}`}>
                      {words.toLocaleString('en-IN')}
                      {wordLimit !== undefined && ` / ${wordLimit.toLocaleString('en-IN')}`} words
                    </span>
                    {isDirty && <span className="dirty-chip">Unsaved changes</span>}
                  </div>
                </div>
              </div>

              {!editing ? (
                <button type="button" className="cms-edit-btn" onClick={startEdit}>
                  <PenLine size={16} aria-hidden="true" /> Edit Content
                </button>
              ) : (
                <div className="cms-actions">
                  <button type="button" className="btn-ghost" onClick={cancelEdit}>
                    <X size={16} aria-hidden="true" /> Cancel
                  </button>
                  <button type="button" className="cms-edit-btn" onClick={saveEdit} disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 size={16} className="spinner" aria-hidden="true" /> Saving…
                      </>
                    ) : (
                      <>
                        <Save size={16} aria-hidden="true" /> Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {editing ? (
              <RichTextEditor
                key={activeKey}
                value={draft}
                onChange={setDraft}
                placeholder={`Start writing the ${title.toLowerCase()}…`}
              />
            ) : (
              <div
                className="rich-content cms-preview"
                // Content is authored by the admin in this panel
                dangerouslySetInnerHTML={{ __html: activeDoc.html }}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Cms;
