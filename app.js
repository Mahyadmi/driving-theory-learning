// Driving Theory Learning – shared script for the home page and lesson pages.
function startApp(CUR) {
  const KEY = 'dtl-done';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage unavailable */ } };

  // ---------- Home page ----------
  async function renderHome() {
    const root = document.getElementById('weeks');
    if (!root) return;
    
    const cur = CUR;
    const done = load();
    const published = cur.lessons.filter(l => l.published);
    const doneCount = published.filter(l => done[l.slug]).length;

    // Progress
    document.getElementById('progress-bar').style.width = (doneCount / cur.lessons.length * 100) + '%';
    document.getElementById('progress-text').textContent =
      `${doneCount} of ${cur.lessons.length} lessons done · ${published.length} available so far`;

    // Today = first published lesson not done, else newest published
    const next = published.find(l => !done[l.slug]) || published[published.length - 1];
    if (next) {
      document.getElementById('today-title').textContent = `Day ${next.day}: ${next.title}`;
      document.getElementById('today-link').href = `#${next.slug.slice(0, 6)}`;
      document.getElementById('today-week').textContent =
        `Week ${next.week} · ${cur.weeks[next.week - 1].theme}`;
    }

    // Weeks
    root.innerHTML = '';
    cur.weeks.forEach(w => {
      const items = cur.lessons.filter(l => l.week === w.week);
      const wDone = items.filter(l => done[l.slug]).length;
      const det = document.createElement('details');
      det.className = 'week';
      if (next && next.week === w.week) det.open = true;
      det.innerHTML = `<summary><span>Week ${w.week}: ${w.theme}</span><span class="badge">${wDone}/${items.length}</span></summary>`;
      const ol = document.createElement('ol');
      items.forEach(l => {
        const li = document.createElement('li');
        const isDone = !!done[l.slug];
        const dot = `<span class="dot ${isDone ? 'done' : (l.published ? 'ready' : '')}">${isDone ? '✓' : ''}</span>`;
        li.innerHTML = l.published
          ? `${dot}<a href="#${l.slug.slice(0, 6)}">Day ${l.day}: ${l.title}</a>`
          : `${dot}<span class="soon">Day ${l.day}: ${l.title}</span>`;
        ol.appendChild(li);
      });
      det.appendChild(ol);
      root.appendChild(det);
    });
  }

  // ---------- Lesson page ----------
  function initLesson(page) {
    const slug = page.dataset.slug;
    if (!slug) return;

    // Quiz: each .q has buttons .opt, the right one has data-right
    page.querySelectorAll('.q').forEach(q => {
      q.querySelectorAll('.opt').forEach(btn => {
        btn.addEventListener('click', () => {
          if (q.classList.contains('answered')) return;
          q.classList.add('answered');
          q.querySelectorAll('.opt').forEach(b => { if (b.dataset.right !== undefined) b.classList.add('right'); });
          if (btn.dataset.right === undefined) btn.classList.add('wrong');
        });
      });
    });

    // Mark as done
    const btn = page.querySelector('[data-done]');
    if (!btn) return;
    const paint = () => {
      const d = load();
      btn.textContent = d[slug] ? '✓ Done – tap to undo' : 'Mark this lesson as done';
      btn.className = d[slug] ? 'btn secondary' : 'btn';
    };
    btn.addEventListener('click', () => {
      const d = load();
      if (d[slug]) delete d[slug]; else d[slug] = new Date().toISOString().slice(0, 10);
      save(d); paint();
    });
    paint();
  }

  // Show the lesson named in the address (#day-02), or the home view.
  function show() {
    const name = location.hash.slice(1) || 'home';
    const page = document.getElementById('v-' + name) || document.getElementById('v-home');
    document.querySelectorAll('.view').forEach(v => { v.hidden = v !== page; });
    if (page.id === 'v-home') renderHome();
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('.view[data-slug]').forEach(initLesson);
  addEventListener('hashchange', show);
  show();
}
