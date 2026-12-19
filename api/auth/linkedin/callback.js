function parseCookies(header = '') {
  return Object.fromEntries(
    header.split(';').map(v => v.trim()).filter(Boolean).map(p => {
      const i = p.indexOf('=');
      return [p.slice(0, i), decodeURIComponent(p.slice(i + 1))];
    })
  );
}

module.exports = async (req, res) => {
  const { code, state } = req.query || {};
  const cookies = parseCookies(req.headers.cookie || '');

  if (!code || !state || state !== cookies.li_oauth_state) {
    res.writeHead(302, { Location: '/?linkedin=error' });
    return res.end();
  }

  try {
    const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: String(code),
        redirect_uri: process.env.LINKEDIN_REDIRECT_URI,
        client_id: process.env.LINKEDIN_CLIENT_ID,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET,
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      res.writeHead(302, { Location: '/?linkedin=token_error' });
      return res.end();
    }

    const profileRes = await fetch('https://api.linkedin.com/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileRes.json();
    const maxAge = tokenData.expires_in || 3600;

    res.setHeader('Set-Cookie', [
      `li_access_token=${encodeURIComponent(tokenData.access_token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`,
      `li_member_sub=${encodeURIComponent(profile.sub || '')}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`,
      'li_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0',
    ]);
    res.writeHead(302, { Location: '/?linkedin=connected' });
    res.end();
  } catch (err) {
    res.writeHead(302, { Location: '/?linkedin=server_error' });
    res.end();
  }
};
