import fetch from 'node-fetch';

(async () => {
  const base = 'http://127.0.0.1:4000';
  try {
    let res = await fetch(base + '/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Test User', email: 'test@example.com', password: 'password', educationLevel: 'High School', relatedCourse: 'None' }) });
    let data = await res.json();
    console.log('signup', res.status, data);
    const token = data.token;
    res = await fetch(base + '/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }, body: JSON.stringify({ topCareer: 'Developer', match: 80, scores: { analytical: 5, creative: 3, social: 2, technical: 4 }, subScores: { Aptitude: 10, Reasoning: 8, Psychometric: 6 } }) });
    data = await res.json();
    console.log('post report', res.status, data);
    res = await fetch(base + '/api/reports', { method: 'GET', headers: { 'Authorization': 'Bearer ' + token } });
    data = await res.json();
    console.log('get reports', res.status, data);
  } catch (e) {
    console.error(e);
  }
})();
