// SnapLink - Frontend App Logic
// In production, replace API_BASE with your deployed backend URL

const API_BASE = 'https://snaplink-no4t.onrender.com/api/url';

// ── DOM references ──────────────────────────────────────────────────────────
const urlInput     = document.getElementById('urlInput');
const aliasInput   = document.getElementById('aliasInput');
const shortenBtn   = document.getElementById('shortenBtn');
const resultBox    = document.getElementById('resultBox');
const resultLink   = document.getElementById('resultLink');
const errorBox     = document.getElementById('errorBox');
const spinner      = document.getElementById('loadingSpinner');
const linkList     = document.getElementById('linkList');
const linkCount    = document.getElementById('linkCount');
const copyResultBtn= document.getElementById('copyResultBtn');
const toast        = document.getElementById('toast');

// ── Helpers ─────────────────────────────────────────────────────────────────
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

function isValidUrl(str) {
  try { new URL(str); return true; }
  catch { return false; }
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.add('visible');
}

function clearMessages() {
  resultBox.classList.remove('visible');
  errorBox.classList.remove('visible');
}

// ── Shorten URL ──────────────────────────────────────────────────────────────
async function shortenUrl() {
  clearMessages();

  let url = urlInput.value.trim();
  const alias = aliasInput.value.trim().replace(/\s+/g, '-').toLowerCase();

  if (!url) { showError('Please enter a URL.'); return; }
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  if (!isValidUrl(url)) { showError('That does not look like a valid URL.'); return; }

  spinner.classList.add('visible');
  shortenBtn.disabled = true;

  try {
    const res = await fetch(`${API_BASE}/shorten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalUrl: url, alias: alias || undefined })
    });

    const data = await res.json();

    if (!res.ok) {
      showError(data.error || 'Something went wrong. Try again.');
      return;
    }

    resultLink.textContent = data.shortUrl;
    resultBox.classList.add('visible');
    urlInput.value = '';
    aliasInput.value = '';
    fetchLinks();

  } catch (err) {
    showError('Cannot reach server. Make sure the backend is running.');
  } finally {
    spinner.classList.remove('visible');
    shortenBtn.disabled = false;
  }
}

// ── Fetch & Render Links ─────────────────────────────────────────────────────
async function fetchLinks() {
  try {
    const res = await fetch(`${API_BASE}/all`);
    const links = await res.json();
    renderLinks(links);
    updateStats(links);
  } catch {
    linkList.innerHTML = '<p style="color:var(--text3);font-size:0.85rem;padding:1rem 0">Could not load links — is the backend running?</p>';
  }
}

function renderLinks(links) {
  linkCount.textContent = `${links.length} link${links.length !== 1 ? 's' : ''}`;

  if (!links.length) {
    linkList.innerHTML = '<div class="empty-state">No links yet. Shorten something above!</div>';
    return;
  }

  linkList.innerHTML = links.map(link => `
    <div class="link-item">
      <div>
        <div class="link-short">${link.shortUrl}</div>
        <div class="link-orig" title="${link.originalUrl}">${link.originalUrl}</div>
        <div class="link-date">${new Date(link.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</div>
      </div>
      <div class="link-actions">
        <div class="click-count">👆 ${link.clicks}</div>
        <button class="icon-btn" onclick="copyLink('${link.shortUrl}')" title="Copy">📋</button>
        <button class="icon-btn delete" onclick="deleteLink('${link._id}')" title="Delete">🗑</button>
      </div>
    </div>
  `).join('');
}

function updateStats(links) {
  document.getElementById('statTotal').textContent = links.length;
  const total = links.reduce((s, l) => s + l.clicks, 0);
  document.getElementById('statClicks').textContent = total;
  const top = links.length ? Math.max(...links.map(l => l.clicks)) : 0;
  document.getElementById('statTop').textContent = links.length ? top : '—';
}

// ── Actions ──────────────────────────────────────────────────────────────────
function copyLink(shortUrl) {
  navigator.clipboard.writeText(shortUrl).then(() => showToast('Copied!'));
}

async function deleteLink(id) {
  if (!confirm('Delete this link?')) return;
  try {
    await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    fetchLinks();
    showToast('Link deleted.');
  } catch {
    showToast('Could not delete. Try again.');
  }
}

// ── Event Listeners ──────────────────────────────────────────────────────────
shortenBtn.addEventListener('click', shortenUrl);
copyResultBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(resultLink.textContent).then(() => showToast('Copied to clipboard!'));
});
urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') shortenUrl(); });

// ── Init ─────────────────────────────────────────────────────────────────────
fetchLinks();
