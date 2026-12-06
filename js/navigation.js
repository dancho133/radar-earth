/**
 * radar. — Accessible topic navigation, semantic buttons with aria-pressed,
 * focus trap excluding hidden elements, Escape restoration, and honest empty states.
 */

import { TOPICS, getTopic } from './topics.js';
import { getItemsForTopic, getItemById, getAllItems, SOURCES_DIRECTORY } from './content-db.js';
import { runAntigravityAnalysis } from './ai-analyzer.js';
import { sound } from './audio.js';

export class RadarNavigation {
  constructor(options = {}) {
    this.onTopicFocus = options.onTopicFocus || null;
    this.onDialogStateChange = options.onDialogStateChange || null;
    this.navContainer = document.getElementById('topic-nav');
    this.navList = document.getElementById('topic-nav-list');
    this.dialog = document.getElementById('topic-dialog');
    this.closeBtn = document.getElementById('topic-dialog-close');
    this.titleEl = document.getElementById('dialog-topic-title');
    this.taglineEl = document.getElementById('dialog-topic-tagline');
    this.scopeEl = document.getElementById('dialog-topic-scope');
    this.subtopicsContainer = document.getElementById('dialog-subtopics-container');
    this.subtopicsList = document.getElementById('dialog-subtopics-list');
    this.subtopicDescEl = document.getElementById('dialog-subtopic-desc');
    this.dialogTopicButtonsContainer = document.getElementById('dialog-topic-buttons');

    this.activeTopicId = null;
    this.activeSubtopicId = null;
    this.lastFocusedElement = null;
    this.navIndicator = null;
    this.handleResize = () => this.updateIndicator();

    this.bindEvents();
    this.renderNavButtons();
    this.renderDialogTopicButtons();
    this.setupSpotlight();
  }

  setupSpotlight() {
    const attachSpotlight = (el) => {
      if (!el) return;
      let raf = null;
      el.addEventListener('pointermove', (e) => {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const rect = el.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          el.style.setProperty('--mouse-x', `${x}px`);
          el.style.setProperty('--mouse-y', `${y}px`);
        });
      }, { passive: true });
    };

    attachSpotlight(this.navList);
    const dialogInner = this.dialog ? this.dialog.querySelector('.dialog-inner') : null;
    attachSpotlight(dialogInner);
  }

  setTopicFocusCallback(callback) {
    this.onTopicFocus = callback;
  }

  setDialogStateCallback(callback) {
    this.onDialogStateChange = callback;
  }

  renderNavButtons() {
    if (!this.navList) return;
    this.navList.innerHTML = '';

    TOPICS.forEach((topic) => {
      const li = document.createElement('li');
      li.className = 'topic-nav-item';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-nav-btn';
      btn.dataset.topicId = topic.id;
      btn.textContent = topic.label;
      btn.setAttribute('aria-pressed', 'false');

      btn.addEventListener('click', () => {
        sound.playConfirm();
        this.open(topic.id);
      });

      li.appendChild(btn);
      this.navList.appendChild(li);
    });

    this.navIndicator = document.createElement('div');
    this.navIndicator.className = 'topic-nav-indicator';
    this.navIndicator.setAttribute('aria-hidden', 'true');
    this.navList.appendChild(this.navIndicator);

    this.updateIndicator();
  }

  updateIndicator(activeBtn = null) {
    if (!this.navList) return;
    const target = activeBtn || this.navList.querySelector('.topic-nav-btn.is-active');
    if (!target) {
      this.navList.style.setProperty('--indicator-opacity', '0');
      return;
    }
    const listRect = this.navList.getBoundingClientRect();
    const btnRect = target.getBoundingClientRect();
    const x = btnRect.left - listRect.left + this.navList.scrollLeft;
    const y = btnRect.top - listRect.top + this.navList.scrollTop;
    const w = btnRect.width;
    const h = btnRect.height;
    this.navList.style.setProperty('--indicator-x', `${x}px`);
    this.navList.style.setProperty('--indicator-y', `${y}px`);
    this.navList.style.setProperty('--indicator-w', `${w}px`);
    this.navList.style.setProperty('--indicator-h', `${h}px`);
    this.navList.style.setProperty('--indicator-opacity', '1');
  }

  renderDialogTopicButtons() {
    if (!this.dialogTopicButtonsContainer) return;
    this.dialogTopicButtonsContainer.innerHTML = '';

    TOPICS.forEach((topic) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dialog-topic-btn';
      btn.dataset.topicId = topic.id;
      btn.textContent = topic.label;
      btn.setAttribute('aria-pressed', 'false');

      btn.addEventListener('click', () => {
        this.selectTopic(topic.id);
      });

      this.dialogTopicButtonsContainer.appendChild(btn);
    });
  }

  bindEvents() {
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.close());
    }

    window.addEventListener('resize', this.handleResize, { passive: true });

    if (this.dialog) {
      // Backdrop click closes dialog
      this.dialog.addEventListener('click', (e) => {
        const rect = this.dialog.getBoundingClientRect();
        const isInDialog = (
          rect.top <= e.clientY &&
          e.clientY <= rect.top + rect.height &&
          rect.left <= e.clientX &&
          e.clientX <= rect.left + rect.width
        );
        if (!isInDialog) {
          this.close();
        }
      });

      // Escape key cancel listener
      this.dialog.addEventListener('cancel', (e) => {
        e.preventDefault();
        this.close();
      });

      // Keyboard navigation and focus trap
      this.dialog.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.close();
          return;
        }

        if (e.key === 'Tab') {
          this.handleFocusTrap(e);
        }
      });
    }
  }

  handleFocusTrap(e) {
    if (!this.dialog) return;

    // Exclude hidden elements (e.g. subtopic buttons when subtopicsContainer is display: none)
    const focusable = Array.from(
      this.dialog.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => {
      return el.offsetParent !== null && window.getComputedStyle(el).display !== 'none';
    });

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        last.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === last) {
        first.focus();
        e.preventDefault();
      }
    }
  }

  open(topicId, subtopicId = null) {
    this.lastFocusedElement = document.activeElement;
    this.selectTopic(topicId, subtopicId);

    if (this.dialog) {
      if (typeof this.dialog.showModal === 'function') {
        if (!this.dialog.open) {
          this.dialog.showModal();
        }
      } else {
        this.dialog.setAttribute('open', '');
      }
      this.dialog.classList.add('is-open');

      // Focus close button initially
      if (this.closeBtn) {
        this.closeBtn.focus();
      }
    }

    if (typeof this.onDialogStateChange === 'function') {
      this.onDialogStateChange(true);
    }
  }

  selectTopic(topicId, subtopicId = null) {
    const topic = getTopic(topicId);
    if (!topic) return;

    this.activeTopicId = topicId;

    if (topic.coordinates && typeof this.onTopicFocus === 'function') {
      this.onTopicFocus(topic.coordinates);
    }

    // Update nav buttons aria-pressed state
    let activeNavBtn = null;
    if (this.navList) {
      this.navList.querySelectorAll('.topic-nav-btn').forEach((btn) => {
        const isActive = btn.dataset.topicId === topicId;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        if (isActive) activeNavBtn = btn;
      });
      this.updateIndicator(activeNavBtn);
    }

    // Update dialog buttons aria-pressed state
    if (this.dialogTopicButtonsContainer) {
      this.dialogTopicButtonsContainer.querySelectorAll('.dialog-topic-btn').forEach((btn) => {
        const isActive = btn.dataset.topicId === topicId;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }

    // Populate content
    if (this.titleEl) this.titleEl.textContent = topic.title;
    if (this.taglineEl) this.taglineEl.textContent = topic.tagline;
    if (this.scopeEl) this.scopeEl.textContent = topic.scope;

    // Subtopics handling
    if (topic.subtopics && topic.subtopics.length > 0) {
      if (this.subtopicsContainer) this.subtopicsContainer.style.display = 'block';
      this.renderSubtopics(topic, subtopicId || topic.subtopics[0].id);
    } else {
      if (this.subtopicsContainer) this.subtopicsContainer.style.display = 'none';
      if (this.subtopicsList) this.subtopicsList.innerHTML = '';
      if (this.subtopicDescEl) this.subtopicDescEl.textContent = '';
      this.activeSubtopicId = null;
    }

    // Render live verified intelligence feed
    this.renderFeed(topicId);
  }

  renderFeed(topicId) {
    const feedContainer = document.getElementById('dialog-feed-container');
    if (!feedContainer) return;

    // Ensure ALL SIGNALS and SOURCES (30) quick-tabs exist in dialog-topic-buttons
    const btnWrap = document.getElementById('dialog-topic-buttons');
    if (btnWrap && !btnWrap.querySelector('[data-topic-id="__all__"]')) {
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'dialog-topic-btn';
      allBtn.dataset.topicId = '__all__';
      allBtn.textContent = `All (${getAllItems().length})`;
      allBtn.addEventListener('click', () => this.renderSpreadsheetMode('__all__'));
      btnWrap.prepend(allBtn);

      const srcBtn = document.createElement('button');
      srcBtn.type = 'button';
      srcBtn.className = 'dialog-topic-btn';
      srcBtn.dataset.topicId = '__sources__';
      srcBtn.textContent = `Sources (${SOURCES_DIRECTORY.length})`;
      srcBtn.addEventListener('click', () => this.renderSpreadsheetMode('__sources__'));
      btnWrap.append(srcBtn);
    }

    this.renderSpreadsheetMode(topicId);
  }

  renderSpreadsheetMode(modeId) {
    const feedContainer = document.getElementById('dialog-feed-container');
    if (!feedContainer) return;

    // Highlight active tab
    document.querySelectorAll('#dialog-topic-buttons .dialog-topic-btn').forEach((b) => {
      const active = b.dataset.topicId === modeId;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (modeId === '__all__') {
      const t = document.getElementById('dialog-topic-title');
      const tg = document.getElementById('dialog-topic-tagline');
      if (t) t.textContent = 'All Planetary Signals';
      if (tg) tg.textContent = 'Full-screen anti-noise intelligence sheet across all 7 sectors';
    } else if (modeId === '__sources__') {
      const t = document.getElementById('dialog-topic-title');
      const tg = document.getElementById('dialog-topic-tagline');
      if (t) t.textContent = 'Verified Source Registry';
      if (tg) tg.textContent = '30 live RSS, JSON API, and Exa-monitored primary sources';
    }

    // Build toolbar right above feedContainer once
    const section = feedContainer.parentElement;
    let toolbar = section ? section.querySelector('.radar-sheet-toolbar') : null;
    if (section && !toolbar) {
      toolbar = document.createElement('div');
      toolbar.className = 'radar-sheet-toolbar';
      toolbar.innerHTML = `
        <input type="search" class="radar-sheet-search" id="radar-sheet-search" placeholder="Search title, source, location, metric..." autocomplete="off" />
        <div class="radar-sheet-filters" id="radar-sheet-filters">
          <button type="button" class="sheet-filter-pill is-active" data-filter="ALL">ALL</button>
          <button type="button" class="sheet-filter-pill" data-filter="OPEN">OPEN / LIVE</button>
          <button type="button" class="sheet-filter-pill" data-filter="FUNDED">FUNDED</button>
          <button type="button" class="sheet-filter-pill" data-filter="CONFIRMED">CONFIRMED</button>
        </div>
        <span class="radar-sheet-count" id="radar-sheet-count"></span>
      `;
      section.insertBefore(toolbar, feedContainer);
    }

    const searchInput = document.getElementById('radar-sheet-search');
    const filtersWrap = document.getElementById('radar-sheet-filters');
    const countEl = document.getElementById('radar-sheet-count');

    let activeFilter = 'ALL';

    const draw = () => {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();

      if (modeId === '__sources__') {
        if (filtersWrap) filtersWrap.style.display = 'none';
        const rows = SOURCES_DIRECTORY.filter((s) =>
          !q || `${s.name} ${s.category} ${s.connector} ${s.url}`.toLowerCase().includes(q)
        );
        if (countEl) countEl.textContent = `${rows.length} / ${SOURCES_DIRECTORY.length} SOURCES`;
        feedContainer.innerHTML = `
          <table class="radar-sheet-table">
            <thead>
              <tr>
                <th class="cell-idx">#</th>
                <th>SOURCE</th>
                <th>SECTOR</th>
                <th>CONNECTOR</th>
                <th>CADENCE</th>
                <th>COORDS</th>
                <th>TRUST</th>
                <th>LINK</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((s, idx) => `
                <tr>
                  <td class="cell-idx">${idx + 1}</td>
                  <td><a class="cell-title-link" href="${s.url}" target="_blank" rel="noopener noreferrer">${s.name}</a></td>
                  <td><span class="cell-sector-pill">${s.category}</span></td>
                  <td class="cell-date">${(s.connector || 'rss').toUpperCase()}</td>
                  <td class="cell-date">${s.cadence_minutes}m</td>
                  <td class="cell-loc">${(s.coords || []).join(', ')}</td>
                  <td class="cell-date">${Math.round((s.trust_weight || 0.9) * 100)}%</td>
                  <td><a class="cell-source-btn" href="${s.url}" target="_blank" rel="noopener noreferrer">OPEN ↗</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
        return;
      }

      if (filtersWrap) filtersWrap.style.display = 'flex';
      const baseItems = modeId === '__all__' ? getAllItems() : getItemsForTopic(modeId);
      const rows = baseItems.filter((item) => {
        const st = (item.status || '').toUpperCase();
        if (activeFilter === 'OPEN' && !/OPEN|LIVE|ACTIVE|ROLLING/.test(st)) return false;
        if (activeFilter === 'FUNDED' && !/FUNDED/.test(st)) return false;
        if (activeFilter === 'CONFIRMED' && !/CONFIRMED|VERIFIED/.test(st)) return false;
        if (!q) return true;
        const hay = `${item.title} ${item.tagline} ${item.summary} ${item.source} ${item.location} ${item.category} ${Object.values(item.metrics || {}).join(' ')}`.toLowerCase();
        return hay.includes(q);
      });

      if (countEl) countEl.textContent = `${rows.length} / ${baseItems.length} RECORDS`;

      if (rows.length === 0) {
        feedContainer.innerHTML = '<div class="feed-empty" style="padding:2rem;text-align:center;">No matching records. Clear search or switch filter.</div>';
        return;
      }

      feedContainer.innerHTML = `
        <table class="radar-sheet-table">
          <thead>
            <tr>
              <th class="cell-idx">#</th>
              <th>DATE</th>
              <th>SECTOR</th>
              <th>STATUS</th>
              <th>DISPATCH &amp; SIGNAL SUMMARY</th>
              <th>KEY METRICS</th>
              <th>LOCATION</th>
              <th>SOURCE</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((item, idx) => {
              const isOpen = /OPEN|LIVE|ACTIVE|ROLLING/.test((item.status || '').toUpperCase());
              const href = item.url || '#';
              const metricsHtml = Object.entries(item.metrics || {}).map(([k, v]) =>
                `<span class="cell-metric-tag">${k.toUpperCase()}: ${v}</span>`
              ).join('');
              return `
                <tr>
                  <td class="cell-idx">${idx + 1}</td>
                  <td class="cell-date">${item.date || ''}</td>
                  <td><span class="cell-sector-pill">${item.category || item.topicId}</span></td>
                  <td><span class="cell-status-pill ${isOpen ? 'is-open' : ''}">${item.status || 'LIVE'}</span></td>
                  <td>
                    <a class="cell-title-link" href="${href}" target="_blank" rel="noopener noreferrer">${item.title}</a>
                    <p class="cell-summary">${item.summary || item.tagline || ''}</p>
                  </td>
                  <td><div class="cell-metrics">${metricsHtml}</div></td>
                  <td class="cell-loc">${item.location || ''}</td>
                  <td><a class="cell-source-btn" href="${href}" target="_blank" rel="noopener noreferrer">${item.source} ↗</a></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    };

    if (searchInput) {
      searchInput.value = '';
      searchInput.oninput = draw;
    }
    if (filtersWrap) {
      filtersWrap.querySelectorAll('.sheet-filter-pill').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.filter === 'ALL');
        btn.onclick = () => {
          activeFilter = btn.dataset.filter;
          filtersWrap.querySelectorAll('.sheet-filter-pill').forEach((b) =>
            b.classList.toggle('is-active', b === btn)
          );
          draw();
        };
      });
    }

    draw();
  }

  renderSubtopics(topic, defaultSubtopicId) {
    if (!this.subtopicsList) return;
    this.subtopicsList.innerHTML = '';

    const activeId = defaultSubtopicId || topic.subtopics[0].id;
    this.activeSubtopicId = activeId;

    topic.subtopics.forEach((sub) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'subtopic-pill-btn';
      btn.dataset.subtopicId = sub.id;
      btn.textContent = sub.label;
      const isSelected = sub.id === activeId;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

      btn.addEventListener('click', () => {
        this.selectSubtopic(topic, sub.id);
      });

      this.subtopicsList.appendChild(btn);
    });

    const currentSub = topic.subtopics.find((s) => s.id === activeId);
    if (this.subtopicDescEl && currentSub) {
      this.subtopicDescEl.textContent = currentSub.description;
    }
  }

  selectSubtopic(topic, subtopicId) {
    this.activeSubtopicId = subtopicId;

    if (this.subtopicsList) {
      this.subtopicsList.querySelectorAll('.subtopic-pill-btn').forEach((btn) => {
        const isSelected = btn.dataset.subtopicId === subtopicId;
        btn.classList.toggle('is-active', isSelected);
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });
    }

    const currentSub = topic.subtopics.find((s) => s.id === subtopicId);
    if (this.subtopicDescEl && currentSub) {
      this.subtopicDescEl.textContent = currentSub.description;
    }
  }

  close() {
    if (this.dialog) {
      if (typeof this.dialog.close === 'function') {
        this.dialog.close();
      } else {
        this.dialog.removeAttribute('open');
      }
      this.dialog.classList.remove('is-open');
    }

    // Restore focus to triggering button
    if (this.lastFocusedElement && typeof this.lastFocusedElement.focus === 'function') {
      this.lastFocusedElement.focus();
    }

    if (typeof this.onDialogStateChange === 'function') {
      this.onDialogStateChange(false);
    }
  }

  getActiveTopic() {
    return {
      topicId: this.activeTopicId,
      subtopicId: this.activeSubtopicId,
      isOpen: this.dialog ? this.dialog.open : false
    };
  }

  dispose() {
    window.removeEventListener('resize', this.handleResize);
    this.close();
  }
}
