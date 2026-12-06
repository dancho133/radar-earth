/**
 * radar. — Accessible topic navigation, semantic buttons with aria-pressed,
 * focus trap excluding hidden elements, Escape restoration, and honest empty states.
 */

import { TOPICS, getTopic } from './topics.js';
import { CONTENT_DB, CURATED_SOURCES, getItemsForTopic, getItemById } from './content-db.js';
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

    const state = {
      view: topicId || 'all',
      status: 'ALL',
      query: ''
    };

    const sectorLabels = {
      all: 'All Sectors',
      news: 'News',
      'ai-tech': 'AI & Tech',
      startups: 'Startups',
      research: 'Research',
      opportunities: 'Opportunities',
      college: 'College',
      kazakhstan: 'Kazakhstan',
      sources: `Sources (${CURATED_SOURCES.length})`
    };

    const renderTable = () => {
      const q = state.query.trim().toLowerCase();
      let rowsHtml = '';
      let count = 0;

      if (state.view === 'sources') {
        const filtered = CURATED_SOURCES.filter((s) =>
          !q || `${s.name} ${s.sector} ${s.type} ${s.region}`.toLowerCase().includes(q)
        );
        count = filtered.length;
        rowsHtml = `
          <table class="radar-sheet-table">
            <thead>
              <tr>
                <th style="width:44px">#</th>
                <th>SOURCE NAME</th>
                <th style="width:130px">SECTOR</th>
                <th style="width:95px">CONNECTOR</th>
                <th style="width:150px">REGION</th>
                <th style="width:120px">ACTION</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map((s, idx) => `
                <tr class="sheet-row">
                  <td class="cell-num">${String(idx + 1).padStart(2, '0')}</td>
                  <td class="cell-title"><strong>${s.name}</strong></td>
                  <td><span class="sheet-pill pill-sector">${s.sector}</span></td>
                  <td><span class="sheet-pill pill-type">${s.type}</span></td>
                  <td class="cell-loc">${s.region}</td>
                  <td><a class="sheet-link-btn" href="${s.url}" target="_blank" rel="noopener noreferrer">OPEN ↗</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>`;
      } else {
        let items = state.view === 'all' ? CONTENT_DB : getItemsForTopic(state.view);
        if (state.status !== 'ALL') {
          items = items.filter((item) => {
            const st = (item.status || '').toUpperCase();
            if (state.status === 'OPEN') return st.includes('OPEN') || st.includes('LIVE') || st.includes('ACTIVE');
            if (state.status === 'FUNDED') return st.includes('FUNDED');
            if (state.status === 'CONFIRMED') return st.includes('CONFIRMED') || st.includes('VERIFIED') || st.includes('RELEASED');
            return true;
          });
        }
        if (q) {
          items = items.filter((item) =>
            `${item.title} ${item.tagline} ${item.summary} ${item.source} ${item.location} ${item.category}`.toLowerCase().includes(q)
          );
        }
        count = items.length;
        rowsHtml = count === 0
          ? '<div class="feed-empty">No signals match the current filter. Try clearing search or switching to All Sectors.</div>'
          : `
            <table class="radar-sheet-table">
              <thead>
                <tr>
                  <th style="width:42px">#</th>
                  <th style="width:118px">DATE</th>
                  <th style="width:118px">SECTOR</th>
                  <th>DISPATCH / SIGNAL</th>
                  <th style="width:210px">KEY METRICS</th>
                  <th style="width:110px">STATUS</th>
                  <th style="width:145px">LOCATION</th>
                  <th style="width:145px">SOURCE</th>
                </tr>
              </thead>
              <tbody>
                ${items.map((item, idx) => {
                  const metricsText = Object.entries(item.metrics || {})
                    .map(([k, v]) => `<span class="sheet-metric"><b>${k.toUpperCase()}:</b> ${v}</span>`)
                    .join('');
                  const stClass = /OPEN|LIVE|ACTIVE/i.test(item.status) ? 'pill-open' : (/FUNDED/i.test(item.status) ? 'pill-funded' : 'pill-confirmed');
                  return `
                    <tr class="sheet-row">
                      <td class="cell-num">${String(idx + 1).padStart(2, '0')}</td>
                      <td class="cell-date">${item.date}</td>
                      <td><span class="sheet-pill pill-sector">${sectorLabels[item.topicId] || item.topicId}</span></td>
                      <td class="cell-main">
                        <a class="sheet-title-link" href="${item.url || '#'}" target="_blank" rel="noopener noreferrer">${item.title}</a>
                        <div class="sheet-tagline">${item.tagline}</div>
                      </td>
                      <td class="cell-metrics">${metricsText}</td>
                      <td><span class="sheet-pill ${stClass}">${item.status}</span></td>
                      <td class="cell-loc">${item.location}</td>
                      <td>
                        <a class="sheet-link-btn" href="${item.url || '#'}" target="_blank" rel="noopener noreferrer">${item.source} ↗</a>
                      </td>
                    </tr>`;
                }).join('')}
              </tbody>
            </table>`;
      }

      const tableHost = feedContainer.querySelector('#radar-sheet-host');
      const countEl = feedContainer.querySelector('#radar-sheet-count');
      if (tableHost) tableHost.innerHTML = rowsHtml;
      if (countEl) countEl.textContent = `${count} RECORDS`;
    };

    feedContainer.innerHTML = `
      <div class="radar-sheet-toolbar">
        <div class="sheet-tabs" role="tablist">
          ${Object.entries(sectorLabels).map(([k, lbl]) => `
            <button type="button" class="sheet-tab ${state.view === k ? 'is-active' : ''}" data-sheet-view="${k}">${lbl}</button>
          `).join('')}
        </div>
        <div class="sheet-controls">
          <input type="search" id="radar-sheet-search" class="sheet-search" placeholder="Filter signals, grants, fellowships, labs, Kazakhstan..." />
          <div class="sheet-status-pills">
            <button type="button" class="status-pill is-active" data-status="ALL">ALL</button>
            <button type="button" class="status-pill" data-status="OPEN">OPEN / LIVE</button>
            <button type="button" class="status-pill" data-status="FUNDED">FUNDED</button>
            <button type="button" class="status-pill" data-status="CONFIRMED">VERIFIED</button>
          </div>
          <span id="radar-sheet-count" class="sheet-count">0 RECORDS</span>
        </div>
      </div>
      <div id="radar-sheet-host" class="radar-sheet-scroll"></div>
    `;

    feedContainer.querySelectorAll('.sheet-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.sheetView;
        feedContainer.querySelectorAll('.sheet-tab').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderTable();
      });
    });

    feedContainer.querySelectorAll('.status-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.status = btn.dataset.status;
        feedContainer.querySelectorAll('.status-pill').forEach((b) => b.classList.toggle('is-active', b === btn));
        renderTable();
      });
    });

    const searchInput = feedContainer.querySelector('#radar-sheet-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        renderTable();
      });
    }

    renderTable();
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
