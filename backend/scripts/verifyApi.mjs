const BASE_URL = process.env.TEST_API_URL || 'http://127.0.0.1:5001/api';

const assert = (cond, msg) => {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
};

const req = async (path, { method = 'GET', token, body } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const run = async () => {
  const uniqueEmail = `saath.verify.${Date.now()}@example.com`;
  const password = 'TestPassword123!';

  // 1. Health
  const health = await req('/health');
  assert(health.status === 200 && health.data.success, 'Health check failed');
  console.log('✓ Health check passed');

  // 2. Unauthorized check
  const unauth = await req('/auth/me');
  assert(unauth.status === 401, 'Protected route should return 401 without token');
  console.log('✓ Auth protection verified (401 without token)');

  // 3. Register
  const reg = await req('/auth/register', {
    method: 'POST',
    body: { name: 'Saath Test User', email: uniqueEmail, password },
  });
  assert(reg.status === 201 && reg.data.token, `Register failed: ${JSON.stringify(reg.data)}`);
  const token = reg.data.token;
  console.log('✓ Register & JWT issued');

  // 4. Login
  const login = await req('/auth/login', {
    method: 'POST',
    body: { email: uniqueEmail, password },
  });
  assert(login.status === 200 && login.data.token, 'Login failed');
  console.log('✓ Login verified');

  // 5. Auth /me
  const me = await req('/auth/me', { token });
  assert(me.status === 200 && me.data.user.email === uniqueEmail, 'Auth /me mismatch');
  console.log('✓ GET /api/auth/me verified');

  // 6. Mood CRUD + Analytics
  const moodCreate = await req('/moods', {
    method: 'POST',
    token,
    body: { mood: 'Calm', moodIntensity: 7, notes: 'Evening walk', tags: ['walk', 'peaceful'] },
  });
  assert(moodCreate.status === 201 && moodCreate.data.mood._id, 'Mood create failed');
  const moodId = moodCreate.data.mood._id;

  const moodList = await req('/moods', { token });
  assert(moodList.status === 200 && moodList.data.moods.length === 1, 'Mood list failed');

  const analytics = await req('/moods/analytics', { token });
  assert(
    analytics.status === 200 && analytics.data.analytics.streak >= 1,
    'Mood analytics failed'
  );

  const moodUpdate = await req(`/moods/${moodId}`, {
    method: 'PUT',
    token,
    body: { mood: 'Happy', moodIntensity: 8 },
  });
  assert(moodUpdate.status === 200 && moodUpdate.data.mood.mood === 'Happy', 'Mood update failed');

  const moodDelete = await req(`/moods/${moodId}`, { method: 'DELETE', token });
  assert(moodDelete.status === 200, 'Mood delete failed');
  console.log('✓ Mood CRUD & Analytics verified');

  // 7. Journal CRUD + Search
  const journalCreate = await req('/journals', {
    method: 'POST',
    token,
    body: {
      title: 'Evening Gratitude',
      content: 'Grateful for quiet tea and steady breathing today.',
      category: 'Gratitude',
      mood: 'Calm',
      tags: ['gratitude'],
    },
  });
  assert(journalCreate.status === 201 && journalCreate.data.journal._id, 'Journal create failed');
  const journalId = journalCreate.data.journal._id;

  const journalSearch = await req('/journals?search=Gratitude', { token });
  assert(journalSearch.status === 200 && journalSearch.data.journals.length === 1, 'Journal search failed');

  const journalOne = await req(`/journals/${journalId}`, { token });
  assert(journalOne.status === 200 && journalOne.data.journal.title === 'Evening Gratitude', 'Journal getById failed');

  const journalUpdate = await req(`/journals/${journalId}`, {
    method: 'PUT',
    token,
    body: { title: 'Updated Gratitude' },
  });
  assert(journalUpdate.status === 200 && journalUpdate.data.journal.title === 'Updated Gratitude', 'Journal update failed');

  const journalDelete = await req(`/journals/${journalId}`, { method: 'DELETE', token });
  assert(journalDelete.status === 200, 'Journal delete failed');
  console.log('✓ Journal CRUD & Search verified');

  // 8. Chat crisis safety + history + AI config check
  const crisisChat = await req('/chat/message', {
    method: 'POST',
    token,
    body: { message: 'I feel like I want to end my life' },
  });
  assert(
    crisisChat.status === 200 &&
      crisisChat.data.isCrisis === true &&
      crisisChat.data.assistantMessage.content.includes('988'),
    'Crisis safety response failed'
  );
  const convId = crisisChat.data.conversationId;

  const chatHist = await req('/chat/history', { token });
  assert(chatHist.status === 200 && chatHist.data.conversations.length === 1, 'Chat history failed');

  const chatDel = await req(`/chat/${convId}`, { method: 'DELETE', token });
  assert(chatDel.status === 200, 'Chat delete failed');
  console.log('✓ Chat crisis safety layer & history CRUD verified');

  // 9. Resources + Bookmark
  const resList = await req('/resources', { token });
  assert(resList.status === 200 && resList.data.resources.length >= 6, 'Seeded resources missing');
  const resId = resList.data.resources[0]._id;

  const bookmark = await req('/resources/bookmark', {
    method: 'POST',
    token,
    body: { resourceId: resId },
  });
  assert(bookmark.status === 200 && bookmark.data.bookmarked === true, 'Bookmark toggle failed');
  console.log('✓ Seeded Resources & Bookmarking verified');

  // 10. Community Moderation + Reactions
  const piiBlocked = await req('/community/posts', {
    method: 'POST',
    token,
    body: { content: 'Reach me at test@example.com anytime!', category: 'Encouragement' },
  });
  assert(piiBlocked.status === 400, 'PII moderation failed to block email');

  const postCreate = await req('/community/posts', {
    method: 'POST',
    token,
    body: {
      content: 'Taking a 5 minute breathing break helped me reset my afternoon.',
      category: 'Wellbeing Tip',
    },
  });
  assert(postCreate.status === 201 && postCreate.data.post._id, 'Community post create failed');
  const postId = postCreate.data.post._id;

  const postReact = await req(`/community/posts/${postId}/react`, {
    method: 'POST',
    token,
    body: { reactionType: 'heart' },
  });
  assert(postReact.status === 200 && postReact.data.post.reactions.heart === 1, 'Post react failed');

  const postDel = await req(`/community/posts/${postId}`, { method: 'DELETE', token });
  assert(postDel.status === 200, 'Community post delete failed');
  console.log('✓ Community moderation, reactions, and CRUD verified');

  // 11. User Profile + Account Deletion
  const profile = await req('/users/profile', { token });
  assert(profile.status === 200 && profile.data.user.email === uniqueEmail, 'Get profile failed');

  const updateProf = await req('/users/profile', {
    method: 'PUT',
    token,
    body: { name: 'Saath Verified', bio: 'Breathing gently.' },
  });
  assert(updateProf.status === 200 && updateProf.data.user.name === 'Saath Verified', 'Update profile failed');

  const delAcc = await req('/users/account', { method: 'DELETE', token });
  assert(delAcc.status === 200, 'Delete account failed');
  console.log('✓ Profile update & Account deletion verified');

  console.log('\nALL FULL-STACK API VERIFICATION CHECKS PASSED!');
};

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
