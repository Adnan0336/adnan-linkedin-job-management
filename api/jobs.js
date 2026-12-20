const SECURITY_TERMS = [
  'cybersecurity', 'cyber security', 'infosec', 'information security',
  'soc analyst', 'security analyst', 'security engineer', 'penetration test',
  'pentest', 'appsec', 'devsecops', 'cloud security', 'network security',
  'threat', 'incident response', 'siem', 'splunk', 'grc', 'vulnerability'
];

function stripHtml(html = '') {
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|\u00a0/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 700);
}

function isSecurityRole(title = '', tags = []) {
  const hay = `${title} ${tags.join(' ')}`.toLowerCase();
  return SECURITY_TERMS.some(t => hay.includes(t));
}

module.exports = async (req, res) => {
  const q = String(req.query.q || 'security').trim().toLowerCase();
  const jobs = [];

  for (const term of new Set([q, 'cybersecurity', 'security'])) {
    try {
      const r = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(term)}&limit=15`);
      if (r.ok) {
        const data = await r.json();
        for (const j of data.jobs || []) {
          if (isSecurityRole(j.title, j.tags || [])) {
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
      }
    } catch (e) {}
  }

  try {
    const r = await fetch('https://www.arbeitnow.com/api/job-board-api');
    if (r.ok) {
      const data = await r.json();
      for (const j of data.data || []) {
        if (isSecurityRole(j.title, j.tags || [])) {
          jobs.push({
            id: `arb_${j.slug || j.url}`,
            title: j.title || 'Security Role',
            company: j.company_name || 'Company',
            mode: j.remote ? 'Remote' : 'Hybrid',
            source: 'Arbeitnow',
            url: j.url || '',
            jd: stripHtml(j.description || ''),
          });
        }
      }
    }
  } catch (e) {}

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
