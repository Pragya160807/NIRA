import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ProgressEntry,
  SolutionStatus,
  VerificationSource,
} from '../types/water';
import { findLocationById } from '../data/indiaLocations';

export const MyProgressPage: React.FC = () => {
  const {
    t,
    language,
    location,
    locationDisplayName,
    recommendations,
    savedSolutions,
    updateSolutionStatus,
    toggleSaveSolution,
    progressEntries,
    addProgressEntry,
    updateProgressEntryStatus,
    deleteProgressEntry,
    loadSampleProgressEntries,
    navigate,
  } = useApp();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProgressEntry['category']>('rainwater_harvesting');
  const [status, setStatus] = useState<SolutionStatus>('planned');
  const [verification, setVerification] = useState<VerificationSource>('user_reported');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [observation, setObservation] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const saved = savedSolutions.length;
    const planned =
      savedSolutions.filter((s) => s.status === 'planned').length +
      progressEntries.filter((e) => e.status === 'planned').length;
    const inProgress =
      savedSolutions.filter((s) => s.status === 'in_progress').length +
      progressEntries.filter((e) => e.status === 'in_progress').length;
    const completed =
      savedSolutions.filter((s) => s.status === 'completed').length +
      progressEntries.filter((e) => e.status === 'completed').length;
    const verifiedLogs = progressEntries.filter(
      (e) => e.verification === 'officially_recorded' || e.verification === 'independently_verified'
    ).length;

    return { saved, planned, inProgress, completed, logs: progressEntries.length, verifiedLogs };
  }, [savedSolutions, progressEntries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError(
        language === 'hi'
          ? 'कृपया गतिविधि का नाम लिखें।'
          : 'Please enter a brief activity title.'
      );
      return;
    }
    if (
      (verification === 'officially_recorded' || verification === 'independently_verified') &&
      !evidenceNote.trim()
    ) {
      setFormError(
        language === 'hi'
          ? 'आधिकारिक या सत्यापित प्रविष्टि के लिए कृपया स्रोत/संदर्भ टिप्पणी लिखें।'
          : 'Please include a source reference or measurement note for official/verified records.'
      );
      return;
    }
    setFormError(null);
    addProgressEntry({
      locationId: location.id,
      locationLabel: locationDisplayName,
      category,
      title: title.trim(),
      status,
      verification,
      evidenceNote: evidenceNote.trim(),
      reportedObservation: observation.trim(),
      date: new Date().toISOString().slice(0, 10),
    });
    setTitle('');
    setEvidenceNote('');
    setObservation('');
  };

  const VerificationBadge: React.FC<{ type: VerificationSource }> = ({ type }) => {
    if (type === 'independently_verified') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4E724C]">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{t.progress.verifications.independently_verified}</span>
        </span>
      );
    }
    if (type === 'officially_recorded') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#287C91]">
          <ClipboardCheck className="w-3.5 h-3.5" />
          <span>{t.progress.verifications.officially_recorded}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9A5F24]">
        <User className="w-3.5 h-3.5" />
        <span>{t.progress.verifications.user_reported}</span>
      </span>
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b border-[#C8DFDD]">
        <p className="text-xs font-medium text-[#287C91]">{locationDisplayName}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#263F46]">
          {t.progress.title}
        </h1>
        <p className="text-sm sm:text-base text-[#4C6870] max-w-2xl">{t.progress.subtitle}</p>
        <p className="text-xs text-[#4C6870]/90 pt-1">{t.progress.honestyBanner}</p>
      </div>

      {/* Focused 4-stage Plan Tracker Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.progress.metrics.saved, val: metrics.saved, tone: 'text-[#263F46]' },
          { label: t.progress.metrics.planned, val: metrics.planned, tone: 'text-[#287C91]' },
          { label: t.progress.metrics.inProgress, val: metrics.inProgress, tone: 'text-[#9A5F24]' },
          { label: t.progress.metrics.completed, val: metrics.completed, tone: 'text-[#4E724C]' },
        ].map((m) => (
          <div
            key={m.label}
            className="sketch-card-soft p-4 sm:p-5 space-y-1"
          >
            <div className="text-xs text-[#4C6870]">{m.label}</div>
            <div className={`font-display text-2xl sm:text-3xl font-bold tabular-nums ${m.tone}`}>
              {m.val}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form: Log Activity */}
        <section className="lg:col-span-5 sketch-card p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#263F46]">
            {t.progress.formTitle}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                {t.progress.entryTitle}
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.progress.entryTitlePlaceholder}
                className="w-full px-3 py-2 text-sm bg-[#F7FBFA] border border-[#C8DFDD] rounded-lg text-[#263F46]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                  {t.progress.category}
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProgressEntry['category'])}
                  className="w-full px-3 py-2 text-xs bg-[#F7FBFA] border border-[#C8DFDD] rounded-lg text-[#263F46]"
                >
                  {(
                    [
                      'rainwater_harvesting',
                      'pond_restoration',
                      'water_conservation',
                      'community_participation',
                      'other',
                    ] as ProgressEntry['category'][]
                  ).map((c) => (
                    <option key={c} value={c}>
                      {t.progress.categories[c]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                  {t.progress.status}
                </span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as SolutionStatus)}
                  className="w-full px-3 py-2 text-xs bg-[#F7FBFA] border border-[#C8DFDD] rounded-lg text-[#263F46]"
                >
                  {(['saved', 'planned', 'in_progress', 'completed'] as SolutionStatus[]).map(
                    (st) => (
                      <option key={st} value={st}>
                        {t.solutions.statuses[st]}
                      </option>
                    )
                  )}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                {t.progress.verification}
              </span>
              <select
                value={verification}
                onChange={(e) => setVerification(e.target.value as VerificationSource)}
                className="w-full px-3 py-2 text-xs bg-[#F7FBFA] border border-[#C8DFDD] rounded-lg text-[#263F46]"
              >
                <option value="user_reported">{t.progress.verifications.user_reported}</option>
                <option value="officially_recorded">
                  {t.progress.verifications.officially_recorded}
                </option>
                <option value="independently_verified">
                  {t.progress.verifications.independently_verified}
                </option>
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                {t.progress.evidenceNote}
              </span>
              <input
                type="text"
                value={evidenceNote}
                onChange={(e) => setEvidenceNote(e.target.value)}
                placeholder={t.progress.evidencePlaceholder}
                className="w-full px-3 py-2 text-xs bg-[#F7FBFA] border border-[#C8DFDD] rounded-lg text-[#263F46]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#4C6870] mb-1.5">
                {t.progress.observation}
              </span>
              <textarea
                rows={3}
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                placeholder={t.progress.observationPlaceholder}
                className="w-full px-3 py-2 text-xs bg-[#F7FBFA] border border-[#C8DFDD] rounded-lg text-[#263F46]"
              />
            </label>

            {formError && <p className="text-xs text-[#9A5F24]">{formError}</p>}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-bold sketch-btn-primary cursor-pointer"
              >
                {t.progress.submitEntry}
              </button>
              <button
                type="button"
                onClick={loadSampleProgressEntries}
                className="px-3.5 py-2 text-xs font-semibold sketch-btn-secondary cursor-pointer"
              >
                {t.actions.loadSampleLog}
              </button>
            </div>
          </form>
        </section>

        {/* Right Column: Tracked Recommendations + Activity Log */}
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Recommendations */}
          <section className="sketch-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#263F46]">
                {t.progress.savedSolutionsTitle}
              </h2>
              <button
                type="button"
                onClick={() => navigate('solutions')}
                className="text-xs font-medium text-[#287C91] hover:underline cursor-pointer"
              >
                {t.actions.seeSolutions}
              </button>
            </div>

            {savedSolutions.length === 0 ? (
              <p className="text-xs text-[#4C6870] leading-relaxed">
                {language === 'hi'
                  ? 'अभी कोई सुझाव सहेजा नहीं गया है। "मेरे समाधान" पृष्ठ से किसी भी उपाय को सहेजें।'
                  : 'No solutions saved yet. Save any recommendation from the My Solutions page to track it here.'}
              </p>
            ) : (
              <div className="divide-y divide-[#DCEFEB]">
                {savedSolutions.map((rec) => {
                  const recLoc = findLocationById(rec.locationId);
                  const found = recommendations.find((r) => r.id === rec.solutionId);
                  const label = found
                    ? found.title[language]
                    : rec.solutionId.replace(/^(imm|med|long)-/, '').replace(/-/g, ' ');
                  return (
                    <div
                      key={`${rec.locationId}-${rec.solutionId}`}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-sm font-semibold text-[#263F46] truncate">
                          {label}
                        </div>
                        <div className="text-xs text-[#4C6870]">
                          {recLoc.district[language]} · {rec.updatedAt}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={rec.status}
                          onChange={(e) =>
                            updateSolutionStatus(rec.solutionId, e.target.value as SolutionStatus)
                          }
                          aria-label={t.progress.status}
                          className="px-2.5 py-1.5 text-xs bg-[#F7FBFA] border border-[#C8DFDD] rounded-md text-[#263F46]"
                        >
                          {(['saved', 'planned', 'in_progress', 'completed'] as SolutionStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {t.solutions.statuses[st]}
                              </option>
                            )
                          )}
                        </select>
                        {rec.locationId === location.id && (
                          <button
                            type="button"
                            onClick={() => toggleSaveSolution(rec.solutionId)}
                            className="p-1.5 text-[#4C6870] hover:text-[#9A5F24] cursor-pointer"
                            aria-label={t.actions.remove}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Activity Log */}
          <section className="sketch-card p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#263F46]">
                {t.progress.activityLogTitle}
              </h2>
              {metrics.logs > 0 && (
                <span className="text-xs text-[#4C6870] tabular-nums">
                  {language === 'hi'
                    ? `${metrics.logs} प्रविष्टियाँ · ${metrics.verifiedLogs} सत्यापित`
                    : `${metrics.logs} total · ${metrics.verifiedLogs} verified`}
                </span>
              )}
            </div>

            {progressEntries.length === 0 ? (
              <div className="py-8 text-center space-y-2 border-t border-[#DCEFEB]">
                <CheckCircle2 className="w-8 h-8 text-[#9DBB9A] mx-auto" strokeWidth={1.5} />
                <h3 className="text-sm font-semibold text-[#263F46]">{t.progress.emptyTitle}</h3>
                <p className="text-xs text-[#4C6870] max-w-md mx-auto leading-relaxed">
                  {t.progress.emptyBody}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#DCEFEB]">
                {progressEntries.map((entry) => (
                  <article key={entry.id} className="py-4 space-y-2 first:pt-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <VerificationBadge type={entry.verification} />
                      <div className="flex items-center gap-2 text-xs text-[#4C6870] tabular-nums">
                        {entry.isDemoSample && (
                          <span className="text-[#9A5F24] font-medium">
                            {language === 'hi' ? 'उदाहरण' : 'Sample'}
                          </span>
                        )}
                        <span>{entry.date}</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-[#263F46]">{entry.title}</h3>
                        <p className="text-xs text-[#4C6870]">
                          {t.progress.categories[entry.category]} · {entry.locationLabel}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={entry.status}
                          onChange={(e) =>
                            updateProgressEntryStatus(entry.id, e.target.value as SolutionStatus)
                          }
                          aria-label={t.progress.status}
                          className="px-2 py-1 text-xs bg-[#F7FBFA] border border-[#C8DFDD] rounded-md text-[#263F46]"
                        >
                          {(['saved', 'planned', 'in_progress', 'completed'] as SolutionStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {t.solutions.statuses[st]}
                              </option>
                            )
                          )}
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteProgressEntry(entry.id)}
                          className="p-1.5 text-[#4C6870] hover:text-[#9A5F24] cursor-pointer"
                          aria-label={t.actions.remove}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {entry.reportedObservation && (
                      <p className="text-xs text-[#4C6870] leading-relaxed">
                        {entry.reportedObservation}
                      </p>
                    )}
                    {entry.evidenceNote && (
                      <p className="text-[11px] text-[#4C6870] font-mono">
                        Ref: {entry.evidenceNote}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
