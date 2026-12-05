import changelogJson from '../../config/changelog.json';

const changelog = changelogJson as { entries: { status: string; date: string | null; network: string }[] };

/**
 * Page lifecycle (SRS §5): a published page is auto-flagged "needs-update"
 * when a live network upgrade affecting one of its networks is dated after
 * the page's lastReviewed date.
 */
export function effectiveStatus(status: string, networks: string[], lastReviewed: string): string {
  if (status !== 'published') return status;
  const stale = changelog.entries.some(
    (e) => e.status === 'live' && e.date && networks.includes(e.network) && e.date > lastReviewed,
  );
  return stale ? 'needs-update' : status;
}
