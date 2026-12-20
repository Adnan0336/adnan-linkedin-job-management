function stripHtml(html = '') {
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/ /gi, ' ')
    .replace(/&/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 700);
}

module.exports = async (req, res) => {
  const q = String(req.query.q || 'cybersecurity').trim().toLowerCase();
  const jobs = [];

  // 1. Remotive (free public API, no key required)
  try {
    const r = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(q)}&limit=12`);
    if (r.ok) {
      const data = await r.json();
      for (const j of (data.jobs || []).slice(0, 10)) {
        jobs.push({
          id: `rem_${j.id}`,
          title: j.title || 'Security Role',
          company: j.company_name || 'Company',
          mode: 'Remote',
          source: 'Remotive',
          url: j.url || '',
          jd: stripHtml(j.description || ''),
        });
      }
    }
  } catch (e) {}

  // 2. Arbeitnow (free public API, no key required)
  try {
    const r = await fetch('https://www.arbeitnow.com/api/job-board-api');
    if (r.ok) {
      const data = await r.json();
      const matches = (data.data || []).filter(j => {
        const text = `${j.title || ''} ${j.description || ''} ${(j.tags || []).join(' ')}`.toLowerCase();
        return text.includes(q) || text.includes('security') || text.includes('soc') || text.includes('pentest');
      }).slice(0, 8);

      for (const j of matches) {
        jobs.push({
          id: `arb_${j.slug || Date.now() + Math.random()}`,
          title: j.title || 'Security Role',
          company: j.company_name || 'Company',
          mode: j.remote ? 'Remote' : 'Hybrid',
          source: 'Arbeitnow',
          url: j.url || '',
          jd: stripHtml(j.description || ''),
        });
      }
    }
  } catch (e) {}

  // Deduplicate by title + company
  const seen = new Set();
  const unique = jobs.filter(j => {
    const key = `${j.title.toLowerCase()}|${j.company.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate');
  return res.status(200).json({ count: unique.length, jobs: unique });
};
