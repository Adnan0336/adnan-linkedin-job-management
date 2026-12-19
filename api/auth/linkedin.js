const crypto = require('crypto');

module.exports = (req, res) => {
  const clientId = process.env.LINKEDIN_CLIENT_ID;
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI;
  if (!clientId || !redirectUri) {
    return res.status(500).send('Missing LINKEDIN_CLIENT_ID or LINKEDIN_REDIRECT_URI in Vercel.');
  }

  const state = crypto.randomBytes(16).toString('hex');
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
    scope: 'openid profile email w_member_social',
  });

  res.setHeader('Set-Cookie', `li_oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`);
  res.writeHead(302, { Location: `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}` });
  res.end();
};
