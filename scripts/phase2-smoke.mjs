const base = 'https://api.replyiq.click/api';
const ts = Date.now();
const adminEmail = `phase2.admin.${ts}@example.com`;
const adminPassword = 'Pass@12345';
const newPassword = 'Pass@123456';
const inviteEmail = `phase2.member.${ts}@example.com`;

const results = [];

async function request(path, opts = {}) {
  const response = await fetch(`${base}${path}`, {
    method: opts.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {})
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }

  return { status: response.status, data };
}

function record(step, status, extra = undefined) {
  results.push({ step, status, ...(extra !== undefined ? { extra } : {}) });
}

async function run() {
  const registerRes = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'Phase2 Admin',
      email: adminEmail,
      password: adminPassword,
      organizationName: 'Phase2 Org'
    }
  });
  record('register admin', registerRes.status, registerRes.data?.error);
  if (registerRes.status !== 201 || !registerRes.data?.token) {
    throw new Error(`Register failed: ${JSON.stringify(registerRes.data)}`);
  }

  const token = registerRes.data.token;
  record('token exists', token ? 200 : 500);

  const loginRes = await request('/auth/login', {
    method: 'POST',
    body: { email: adminEmail, password: adminPassword }
  });
  record('login admin', loginRes.status, loginRes.data?.error);

  const settingsRes = await request('/settings', { token });
  record('get settings auth', settingsRes.status, settingsRes.data?.error);

  const updateSettingsRes = await request('/settings', {
    method: 'PATCH',
    token,
    body: {
      organizationName: 'Phase2 Org Updated',
      aiModel: 'Gemma 2 9B (Free)',
      customMessage: 'Test custom message'
    }
  });
  record('patch settings', updateSettingsRes.status, updateSettingsRes.data?.error);

  const inviteRes = await request('/settings/team-members', {
    method: 'POST',
    token,
    body: {
      name: 'Phase2 Member',
      email: inviteEmail,
      department: 'QA'
    }
  });
  record('invite member', inviteRes.status, inviteRes.data?.error);
  record('invited default role', 200, inviteRes.data?.member?.role || null);
  record('invite email send flag', 200, inviteRes.data?.invitationEmailSent);

  const memberId = inviteRes.data?.member?._id;
  if (memberId) {
    const roleChangeRes = await request(`/settings/team-members/${memberId}`, {
      method: 'PATCH',
      token,
      body: { role: 'MANAGER' }
    });
    record('admin can change role', roleChangeRes.status, roleChangeRes.data?.error);

    const deleteRes = await request(`/settings/team-members/${memberId}`, {
      method: 'DELETE',
      token
    });
    record('delete invited member', deleteRes.status, deleteRes.data?.error);
  }

  const updateMeRes = await request('/settings/me', {
    method: 'PATCH',
    token,
    body: { name: 'Phase2 Admin Updated' }
  });
  record('update my profile', updateMeRes.status, updateMeRes.data?.error);

  const changePasswordRes = await request('/settings/change-password', {
    method: 'POST',
    token,
    body: { currentPassword: adminPassword, newPassword }
  });
  record('change my password', changePasswordRes.status, changePasswordRes.data?.error);

  const loginNewRes = await request('/auth/login', {
    method: 'POST',
    body: { email: adminEmail, password: newPassword }
  });
  record('login with new password', loginNewRes.status, loginNewRes.data?.error);

  const loginOldRes = await request('/auth/login', {
    method: 'POST',
    body: { email: adminEmail, password: adminPassword }
  });
  record('old password rejected', loginOldRes.status, loginOldRes.data?.error);

  const forgotRes = await request('/auth/forgot-password', {
    method: 'POST',
    body: { email: adminEmail }
  });
  record('forgot password endpoint', forgotRes.status, forgotRes.data?.error);

  return { adminEmail, inviteEmail, results };
}

run()
  .then((report) => {
    console.log(JSON.stringify(report, null, 2));
  })
  .catch((error) => {
    console.error('PHASE2_SMOKE_FAILED');
    console.error(error);
    process.exit(1);
  });

