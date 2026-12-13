const topicInput = document.getElementById('topicInput');
const searchBtn = document.getElementById('searchBtn');
const results = document.getElementById('results');
const topicTitle = document.getElementById('topicTitle');
const searchLinks = document.getElementById('searchLinks');
const archiveLinks = document.getElementById('archiveLinks');
const discussionLinks = document.getElementById('discussionLinks');
const notes = document.getElementById('notes');
const saveBtn = document.getElementById('saveBtn');
const archiveList = document.getElementById('archiveList');
const exportBtn = document.getElementById('exportBtn');
const clearBtn = document.getElementById('clearBtn');
const starterTopics = document.getElementById('starterTopics');

const STARTER = [
  "COVID-19 origins / lab leak",
  "2020 / 2024 election integrity",
  "UFOs / UAP government disclosure",
  "Vaccine safety and mandates",
  "Climate change policy effectiveness",
  "Great Reset / WEF influence",
  "Social media censorship & shadowbanning",
  "JFK assassination",
  "9/11 alternative theories",
  "Pharmaceutical industry influence",
  "Central bank digital currencies (CBDC)",
  "Gender medicine / youth transitions",
  "Epstein network & client list",
  "Hunter Biden laptop",
  "Russia collusion narrative"
];

function encode(str) {
  return encodeURIComponent(str);
}

function buildLinks(topic) {
  const q = encode(topic);
  const qClean = encode(topic.replace(/[\/]/g, ' '));

  searchLinks.innerHTML = `
    <li><a href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">→ Google Search</a></li>
    <li><a href="https://duckduckgo.com/?q=${q}" target="_blank" rel="noopener">→ DuckDuckGo</a></li>
    <li><a href="https://www.google.com/search?q=${q}+site:reuters.com+OR+site:apnews.com+OR+site:bbc.com" target="_blank" rel="noopener">→ Mainstream News</a></li>
    <li><a href="https://scholar.google.com/scholar?q=${q}" target="_blank" rel="noopener">→ Google Scholar</a></li>
    <li><a href="https://en.wikipedia.org/w/index.php?search=${qClean}" target="_blank" rel="noopener">→ Wikipedia</a></li>
  `;

  archiveLinks.innerHTML = `
    <li><a href="https://web.archive.org/web/*/${q}" target="_blank" rel="noopener">→ Wayback Machine</a></li>
    <li><a href="https://archive.is/" target="_blank" rel="noopener">→ archive.is</a></li>
    <li><a href="https://archive.org/search?query=${q}" target="_blank" rel="noopener">→ Internet Archive</a></li>
    <li><a href="https://www.google.com/search?q=cache:${q}" target="_blank" rel="noopener">→ Google Cache</a></li>
  `;

  discussionLinks.innerHTML = `
    <li><a href="https://www.reddit.com/search/?q=${q}" target="_blank" rel="noopener">→ Reddit</a></li>
    <li><a href="https://news.ycombinator.com/from?site=news.ycombinator.com&q=${q}" target="_blank" rel="noopener">→ Hacker News</a></li>
    <li><a href="https://x.com/search?q=${q}&src=typed_query" target="_blank" rel="noopener">→ X / Twitter</a></li>
    <li><a href="https://www.google.com/search?q=${q}+controversy+OR+debate+OR+%22both+sides%22" target="_blank" rel="noopener">→ Controversy Framing</a></li>
  `;
}

function exploreTopic(topic) {
  if (!topic.trim()) return;
  topicTitle.textContent = `// TARGET: ${topic.toUpperCase()}`;
  buildLinks(topic);
  notes.value = '';
  results.classList.remove('hidden');
  results.scrollIntoView({ behavior: 'smooth' });
}

searchBtn.addEventListener('click', () => {
  exploreTopic(topicInput.value.trim());
});

topicInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') exploreTopic(topicInput.value.trim());
});

// Starter chips
STARTER.forEach(t => {
  const chip = document.createElement('button');
  chip.className = 'chip';
  chip.textContent = t;
  chip.addEventListener('click', () => {
    topicInput.value = t;
    exploreTopic(t);
  });
  starterTopics.appendChild(chip);
});

// Local archive
function getArchive() {
  try {
    return JSON.parse(localStorage.getItem('controversyArchive') || '[]');
  } catch {
    return [];
  }
}

function saveArchive(data) {
  localStorage.setItem('controversyArchive', JSON.stringify(data));
  renderArchive();
}

function renderArchive() {
  const data = getArchive();
  archiveList.innerHTML = '';

  if (data.length === 0) {
    archiveList.innerHTML = '<p class="muted">> no entries found in local memory</p>';
    return;
  }

  data.slice().reverse().forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'archive-item';
    div.innerHTML = `
      <h3>${item.topic}</h3>
      <div class="meta">// timestamp: ${new Date(item.date).toLocaleString()}</div>
      <div class="notes">${item.notes || '> no notes recorded'}</div>
      <button onclick="removeItem(${data.length - 1 - idx})">[ DELETE ]</button>
    `;
    archiveList.appendChild(div);
  });
}

window.removeItem = function(index) {
  const data = getArchive();
  data.splice(index, 1);
  saveArchive(data);
};

saveBtn.addEventListener('click', () => {
  const topic = topicTitle.textContent.replace('// TARGET: ', '');
  if (!topic) return;

  const data = getArchive();
  data.push({
    topic,
    notes: notes.value.trim(),
    date: new Date().toISOString()
  });
  saveArchive(data);
  alert('// ENTRY SAVED TO LOCAL ARCHIVE');
});

exportBtn.addEventListener('click', () => {
  const data = getArchive();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `archive-dump-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

clearBtn.addEventListener('click', () => {
  if (confirm('// CONFIRM: WIPE ENTIRE LOCAL ARCHIVE?')) {
    localStorage.removeItem('controversyArchive');
    renderArchive();
  }
});

// Init
renderArchive();
