const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const app = require('../server');
const { pool, testConnection } = require('../config/db');
const validators = require('../utils/validators');

let server;
let baseUrl;
let dbAvailable = false;

async function apiRequest(endpoint, { method = 'GET', token, body, isFormData = false } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

describe('Validators Unit Tests', () => {
  it('validates email formats and Brainware University domain correctly', () => {
    assert.equal(validators.isValidEmail('student@campus.edu'), true);
    assert.equal(validators.isValidEmail('invalid-email'), false);
    assert.equal(validators.isValidEmail(''), false);

    assert.equal(validators.isUniversityEmail('aarav.sharma@brainwareuniversity.ac.in'), true);
    assert.equal(validators.isUniversityEmail('  AARAV.SHARMA@BRAINWAREUNIVERSITY.AC.IN  '), true);
    assert.equal(validators.isUniversityEmail('student@gmail.com'), false);
    assert.equal(validators.isUniversityEmail('student@yahoo.com'), false);
    assert.equal(validators.isUniversityEmail('student@outlook.com'), false);
    assert.equal(validators.isUniversityEmail('student@sub.brainwareuniversity.ac.in'), false);
    assert.equal(validators.isUniversityEmail('student@fakebrainwareuniversity.ac.in'), false);
    assert.equal(validators.isUniversityEmail('student@brainwareuniversity.ac.in.evil.com'), false);
  });

  it('validates dates and positive integers', () => {
    assert.equal(validators.isValidDateString('2026-10-15'), true);
    assert.equal(validators.isValidDateString('15-10-2026'), false);
    assert.equal(validators.isPositiveInt(5), true);
    assert.equal(validators.isPositiveInt(-1), false);
  });
});

describe('Campus Lost-and-Found End-to-End API Tests', () => {
  const uniqueSuffix = Date.now();
  const student1Email = `test.student1.${uniqueSuffix}@brainwareuniversity.ac.in`;
  const student2Email = `test.student2.${uniqueSuffix}@brainwareuniversity.ac.in`;
  const adminEmail = `test.admin.${uniqueSuffix}@campus.edu`;
  const password = 'TestPassword123';

  let student1Token;
  let student2Token;
  let adminToken;
  let lostItemId;
  let foundItemId;
  let claimId;

  before(async () => {
    try {
      await testConnection();
      dbAvailable = true;
    } catch {
      dbAvailable = false;
    }

    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (dbAvailable) {
      await pool.query('DELETE FROM users WHERE email IN (?, ?, ?)', [
        student1Email,
        student2Email,
        adminEmail,
      ]);
      await pool.end();
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('1. Student registration succeeds, normalizes email to lowercase, and rejects external domains', async (t) => {
    if (!dbAvailable) return t.skip('MySQL not connected in this environment');

    const badDomains = [
      'student@gmail.com',
      'student@yahoo.com',
      'student@outlook.com',
      'student@sub.brainwareuniversity.ac.in',
      'student@fakebrainwareuniversity.ac.in',
    ];
    for (const badEmail of badDomains) {
      const badRes = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name: 'External User', email: badEmail, password, confirmPassword: password },
      });
      assert.equal(badRes.status, 400);
      assert.equal(badRes.data.message, 'Please use your official Brainware University email address.');
    }

    const res1 = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Student One',
        email: student1Email.toUpperCase(),
        password,
        confirmPassword: password,
      },
    });
    assert.equal(res1.status, 201);
    assert.equal(res1.data.data.user.role, 'student');
    assert.equal(res1.data.data.user.email, student1Email);
    student1Token = res1.data.data.token;

    const res2 = await apiRequest('/auth/register', {
      method: 'POST',
      body: { name: 'Test Student Two', email: student2Email, password, confirmPassword: password },
    });
    assert.equal(res2.status, 201);
    student2Token = res2.data.data.token;
  });

  it('2. Duplicate email registration is rejected with 409', async (t) => {
    if (!dbAvailable) return t.skip('MySQL not connected in this environment');
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: { name: 'Dup User', email: student1Email, password, confirmPassword: password },
    });
    assert.equal(res.status, 409);
  });

  it('3 & 4. Valid login succeeds and invalid login returns 401', async (t) => {
    if (!dbAvailable) return t.skip('MySQL not connected in this environment');
    const bad = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: student1Email, password: 'WrongPassword' },
    });
    assert.equal(bad.status, 401);

    const good = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: student1Email, password },
    });
    assert.equal(good.status, 200);
    assert.ok(good.data.data.token);
  });

  it('5, 6 & 7. Lost/Found item submission and image upload validation', async (t) => {
    if (!dbAvailable) return t.skip('MySQL not connected in this environment');

    const lostRes = await apiRequest('/items', {
      method: 'POST',
      token: student1Token,
      body: {
        item_name: `Lost Calculator ${uniqueSuffix}`,
        category_id: 1,
        item_type: 'lost',
        description: 'Scientific calculator lost in Engineering Block room 102.',
        location: 'Engineering Block',
        item_date: '2026-10-10',
      },
    });
    assert.equal(lostRes.status, 201);
    lostItemId = lostRes.data.data.item.item_id;

    // Upload a tiny valid PNG with found item
    const pngBase64 =
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const form = new FormData();
    form.append('item_name', `Found Wireless Earbuds ${uniqueSuffix}`);
    form.append('category_id', '1');
    form.append('item_type', 'found');
    form.append('description', 'White wireless earbuds in charging case found near Library.');
    form.append('location', 'Central Library');
    form.append('item_date', '2026-10-11');
    form.append(
      'image',
      new Blob([Buffer.from(pngBase64, 'base64')], { type: 'image/png' }),
      'earbuds.png'
    );

    const foundRes = await apiRequest('/items', {
      method: 'POST',
      token: student2Token,
      body: form,
      isFormData: true,
    });
    assert.equal(foundRes.status, 201);
    assert.ok(foundRes.data.data.item.image_url.startsWith('/uploads/'));
    foundItemId = foundRes.data.data.item.item_id;

    // Cleanup uploaded test image
    const uploadedPath = path.join(__dirname, '..', foundRes.data.data.item.image_url);
    if (fs.existsSync(uploadedPath)) fs.unlinkSync(uploadedPath);
  });

  it('8, 9 & 10. Item search, category filtering, and location filtering', async (t) => {
    if (!dbAvailable) return t.skip('MySQL not connected in this environment');

    const res = await apiRequest(
      `/items?search=${uniqueSuffix}&category=1&location=Library`
    );
    assert.equal(res.status, 200);
    assert.equal(res.data.data.items.length, 1);
    assert.equal(res.data.data.items[0].item_id, foundItemId);
  });

  it('11 & 12. Claim submission and duplicate pending claim prevention', async (t) => {
    if (!dbAvailable) return t.skip('MySQL not connected in this environment');

    const claimRes = await apiRequest('/claims', {
      method: 'POST',
      token: student1Token,
      body: {
        item_id: foundItemId,
        proof_description: 'Has my initials A.S. scratched inside the charging case lid.',
      },
    });
    assert.equal(claimRes.status, 201);
    assert.equal(claimRes.data.data.claim.status, 'pending');
    claimId = claimRes.data.data.claim.claim_id;

    const dupClaim = await apiRequest('/claims', {
      method: 'POST',
      token: student1Token,
      body: {
        item_id: foundItemId,
        proof_description: 'Trying to submit a duplicate pending claim for the same item.',
      },
    });
    assert.equal(dupClaim.status, 409);
  });

  it('16 & 17. Unauthorized admin access & item editing permissions', async (t) => {
    if (!dbAvailable) return t.skip('MySQL not connected in this environment');

    const adminAttempt = await apiRequest('/admin/dashboard', { token: student1Token });
    assert.equal(adminAttempt.status, 403);

    const editOther = await apiRequest(`/items/${foundItemId}`, {
      method: 'PUT',
      token: student1Token,
      body: { item_name: 'Hacked Name' },
    });
    assert.equal(editOther.status, 403);
  });

  it('13, 14 & 15. Admin claim approval does not mark returned until handover is verified', async (t) => {
    if (!dbAvailable) return t.skip('MySQL not connected in this environment');

    // Create temporary admin directly in DB and log in
    const bcrypt = require('bcrypt');
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES ('Test Admin', ?, ?, 'admin')",
      [adminEmail, hash]
    );
    const loginRes = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: adminEmail, password },
    });
    adminToken = loginRes.data.data.token;

    // Approve claim -> item becomes 'claimed' (NOT 'returned')
    const approveRes = await apiRequest(`/admin/claims/${claimId}/review`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'approved', admin_remarks: 'Proof verified.' },
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.data.data.claim.status, 'approved');
    assert.equal(approveRes.data.data.claim.item_status, 'claimed');

    // Verify physical handover -> item becomes 'returned'
    const handoverRes = await apiRequest(`/admin/claims/${claimId}/handover`, {
      method: 'PUT',
      token: adminToken,
      body: { admin_remarks: 'Handed over at Student Affairs Desk.' },
    });
    assert.equal(handoverRes.status, 200);
    assert.equal(handoverRes.data.data.claim.item_status, 'returned');
    assert.ok(handoverRes.data.data.claim.handover_at);
  });
});
