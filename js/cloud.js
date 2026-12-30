'use strict';
/* 면접 신청서를 맡아 두는 곳: Firebase의 Firestore
   startup/settings    신청을 받는 중인지 { open }. 누구나 읽고, 회장만 바꾼다
   startup/content     관리자 페이지에서 고친 모집 안내와 질문 { data: JSON }. 누구나 읽고, 회장만 바꾼다
   startupApply/번호   면접 신청서 { no, name, asks: 질문들, answers: 답들 }. 받는 동안 누구나 낼 수 있고, 회장만 읽고 지운다
   이 약속은 이 파일이 아니라 Firestore 규칙이 지킨다. */
window.CLOUD = (() => {
  const root = 'https://firestore.googleapis.com/v1/projects/study-k-8de7b/databases/(default)/documents';

  const call = async (path, { method = 'GET', fields, token, ...query } = {}) => {
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
    try {
      const res = await fetch(`${root}/${path}?${new URLSearchParams(query)}`, {
        method, signal: stop.signal, cache: 'no-store',
        headers: { ...(fields && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
        body: fields && JSON.stringify({ fields }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error((data.error && data.error.message) || res.statusText), { status: res.status });
      return data;
    } finally { clearTimeout(timer); }
  };

  const wrap = (v) => (Array.isArray(v) ? { arrayValue: { values: v.map(wrap) } } : { stringValue: v });
  const open = (v) => (v.arrayValue ? (v.arrayValue.values || []).map(open) : String(v.stringValue || ''));

  return {
    /* 신청을 받는 중인지. 한 번도 연 적이 없거나(404) 규칙을 아직 게시하지 않았으면(403) 닫힌 것이다 */
    isOpen: async () => {
      try { return (await call('startup/settings')).fields.open.booleanValue === true; } catch (e) { if (e.status === 404 || e.status === 403) return false; throw e; }
    },
    /* 관리자 페이지에서 고친 모집 안내와 질문. 고친 적이 없으면 null */
    content: async () => {
      try { return JSON.parse((await call('startup/content')).fields.data.stringValue); } catch (e) { if (e.status === 404 || e.status === 403) return null; throw e; }
    },
    /* 면접 신청서 내기. 들어온 시각을 돌려준다 */
    send: async (data) => {
      const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, wrap(v)]));
      return new Date((await call('startupApply', { method: 'POST', fields })).createTime);
    },
    /* 아래는 회장만 */
    setOpen: (token, yes) => call('startup/settings', { method: 'PATCH', token, fields: { open: { booleanValue: yes } }, 'updateMask.fieldPaths': 'open' }),
    saveContent: (token, data) => call('startup/content', { method: 'PATCH', token, fields: { data: { stringValue: JSON.stringify(data) } }, 'updateMask.fieldPaths': 'data' }),
    list: async (token) => {
      const all = [];
      let pageToken = '';
      do {
        const r = await call('startupApply', { token, pageSize: 300, ...(pageToken && { pageToken }) });
        (r.documents || []).forEach((d) => all.push({
          id: d.name.split('/').pop(), at: new Date(d.createTime),
          ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, open(v)])),
        }));
        pageToken = r.nextPageToken;
      } while (pageToken);
      return all.sort((a, b) => b.at - a.at);
    },
    remove: (token, id) => call(`startupApply/${encodeURIComponent(id)}`, { method: 'DELETE', token }),
  };
})();
