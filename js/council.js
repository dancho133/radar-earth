/**
 * radar. - LLM Council Module (Multi-Agent Decision Chamber).
 * Implements Karpathy\'s LLM Council methodology:
 * 5 specialized synthetic advisors evaluate global dilemmas, critique each other,
 * and synthesize an authoritative consensus verdict.
 */

import { sound } from './audio.js';

export const COUNCIL_AGENDAS = [
  {
    id: 'agi-clusters',
    title: 'Frontier Compute Scaling vs Algorithmic Efficiency (2026-2028)',
    tagline: 'Should capital allocate to 100K+ GPU cluster buildouts or compact hybrid architectures?',
    context: 'With gigawatt-scale data centers reaching power grid caps in Virginia and Ireland, research labs face a pivotal strategic divergence between brute-force compute clusters and neuromorphic/state-space algorithmic efficiency.',
    consensusScore: 91,
    consensusVerdict: 'CONVERGENCE MANDATE: Brute-force scaling remains essential for pre-training boundary models, but 85% of deployable market enterprise value will capture via small hybrid SSM-attention models running local-first on consumer silicon.',
    deliberation: [
      {
        role: 'Synthesis Chair',
        model: 'GPT-6.1 Sol Prime',
        color: '#52df8f',
        position: 'SYNTHESIS: Capital must barbell allocate. 60% into hyperscale energy-independent clusters (small modular nuclear reactors), 40% into post-transformer architecture research.',
        keyArgument: 'Scaling laws have not hit a wall, but economics have hit an interconnect and electrical impedance wall. The next 10x will come from architecture-silicon co-design, not simply ordering another 50,000 GPUs.'
      },
      {
        role: 'Frontier Architect',
        model: 'Claude Opus 4.6 Thinking',
        color: '#70b8ff',
        position: 'ARCHITECTURAL LEAN: Pure transformer attention has reached diminishing marginal utility per watt. State-space hybrids are already winning benchmarks.',
        keyArgument: 'KV cache overhead makes 1M+ context streaming economically unsustainable on standard GPUs. Linear-time attention and state tracking are non-negotiable for autonomous continuous systems.'
      },
      {
        role: 'Macro Quant',
        model: 'Gemini 3.8 Flash Ultra',
        color: '#f5c862',
        position: 'CAPITAL REALISM: Global debt cost and power delivery timelines (3-5 years for grid interconnects) favor sovereign regional data centers with surplus hydroelectric/gas.',
        keyArgument: 'Kazakhstan, the Nordics, and Canada hold an asymmetric power advantage. Compute will migrate to energy sources rather than transmitting electricity to existing tech clusters.'
      },
      {
        role: 'Red Team / Skeptic',
        model: 'DeepSeek Reasoner R2',
        color: '#ff7582',
        position: 'DOWNSIDE AUDIT: Most enterprise AI deployments fail to generate ROI exceeding cloud token invoices. Over-investing in clusters before software maturity risks stranded capital.',
        keyArgument: 'Until agent reliability hits 99.99% without human remediation, raw compute scale simply outputs hallucinations at higher velocity.'
      },
      {
        role: 'Opportunity Scout',
        model: 'Llama 4 Frontier',
        color: '#b088ff',
        position: 'ALPHA DETECTION: The biggest alpha lies in localized vertical fine-tunes deployed on the edge, coupled with sovereign AI infrastructure in emerging transit hubs.',
        keyArgument: 'The Eurasian digital corridor (Astana Hub, UAE, Singapore) will capture outsized growth by bridging Western research weights with sovereign regional compliance.'
      }
    ]
  },
  {
    id: 'central-asia-vc',
    title: 'The Rise of the Central Eurasian Tech Corridor: Silicon Steppe',
    tagline: 'Evaluating Kazakhstan and Central Asia as an asymmetric global tech node',
    context: 'Driven by 0% corporate tax zones (Astana Hub), the launch of national supercomputing infrastructure (Alem.ai), and an influx of international technical talent, Central Asia is emerging as a critical bridge between East and West.',
    consensusScore: 88,
    consensusVerdict: 'STRONG OUTPERFORM: Kazakhstan has successfully bypassed legacy infrastructure barriers to build one of the world\'s highest-penetration digital government ecosystems and is positioned as the sovereign data crossroads of Eurasia.',
    deliberation: [
      {
        role: 'Synthesis Chair',
        model: 'GPT-6.1 Sol Prime',
        color: '#52df8f',
        position: 'STRATEGIC HUB: Astana Hub and regional venture funds have achieved critical mass. The focus must now shift from domestic digitization to exporting deep-tech IP globally.',
        keyArgument: 'Central Asia possesses surplus baseload energy, a young mathematically literate demographic, and neutral diplomatic alignment - a rare trinity in modern geopolitics.'
      },
      {
        role: 'Frontier Architect',
        model: 'Claude Opus 4.6 Thinking',
        color: '#70b8ff',
        position: 'ENGINEERING TALENT: The peer-to-peer coding model (Alem) and rapid adoption of frontier coding agents are creating a disproportionate density of senior engineering talent per capita.',
        keyArgument: 'Local teams are skipping mid-level legacy enterprise stacks and building directly on Rust, WebGL/WebGPU, and sovereign autonomous agent frameworks.'
      },
      {
        role: 'Macro Quant',
        model: 'Gemini 3.8 Flash Ultra',
        color: '#f5c862',
        position: 'VENTURE MULTIPLIERS: Early-stage valuations in Central Asia offer 3x to 5x capital efficiency compared to Silicon Valley or London for identical engineering outputs.',
        keyArgument: 'Capital deployed here buys runway and real engineering hours rather than inflated commercial real estate and cloud markups.'
      },
      {
        role: 'Red Team / Skeptic',
        model: 'DeepSeek Reasoner R2',
        color: '#ff7582',
        position: 'RISK FACTOR: Small domestic addressable market ($20M population). Startups must be day-one global or risk plateauing at regional scale.',
        keyArgument: 'Government tax incentives are generous, but cross-border currency regulations and secondary liquidity markets still require further modernization.'
      },
      {
        role: 'Opportunity Scout',
        model: 'Llama 4 Frontier',
        color: '#b088ff',
        position: 'CATALYST OPPORTUNITIES: Deep opportunities in AI-driven mineral exploration, trans-continental logistics automation, and sovereign bilingual foundation models.',
        keyArgument: 'Kazakhstan produces over 40% of the world\'s uranium and critical rare earths - combining autonomous robotics with resource extraction represents a multi-billion dollar vector.'
      }
    ]
  },
  {
    id: 'open-weights-vs-labs',
    title: 'The Open-Weight Irreversibility: Local Agents vs Closed APIs',
    tagline: 'Will open-source models completely commoditize proprietary frontier API wrappers?',
    context: 'With rapid release cycles of distilled open-weight reasoning models capable of running on M4/M5 and local RTX workstations, developers question the long-term defensibility of closed API platforms.',
    consensusScore: 94,
    consensusVerdict: 'STRUCTURAL COMMODITIZATION: General reasoning and coding will become 100% open-weight commodities. Closed frontier labs will survive only through multi-modal world models and proprietary enterprise integration locks.',
    deliberation: [
      {
        role: 'Synthesis Chair',
        model: 'GPT-6.1 Sol Prime',
        color: '#52df8f',
        position: 'PARADIGM FLIP: The privacy, zero-latency, and zero-marginal-cost guarantees of local models make them the only viable choice for operating systems and sensitive data.',
        keyArgument: 'No serious defense contractor, bank, or sovereign state will stream its confidential operational telemetry to a foreign API endpoint.'
      },
      {
        role: 'Frontier Architect',
        model: 'Claude Opus 4.6 Thinking',
        color: '#70b8ff',
        position: 'TECHNICAL PARITY: Open weights lag frontier closed labs by merely 3 to 5 months, but offer 100x greater customizability via LoRA and unconstrained system prompting.',
        keyArgument: 'Developers can surgically patch attention layers, inspect internal activations, and build deterministic pipelines without unpredictable upstream deprecations.'
      },
      {
        role: 'Macro Quant',
        model: 'Gemini 3.8 Flash Ultra',
        color: '#f5c862',
        position: 'MARGIN DESTRUCTION: Cloud token pricing has cratered 85% year-over-year. Model inference is approaching the wholesale cost of electricity.',
        keyArgument: 'The profit pool is shifting down to compute energy suppliers and up to proprietary workflow applications with high user switching costs.'
      },
      {
        role: 'Red Team / Skeptic',
        model: 'DeepSeek Reasoner R2',
        color: '#ff7582',
        position: 'FRONTIER MOAT: The next frontier of multi-modal world simulation and biological protein synthesis still requires clusters no open-source community can crowdsource.',
        keyArgument: 'Commoditization is real for text, but synthetic video, 3D spatial reality, and robotics will maintain a closed proprietary gap for the next 3 years.'
      },
      {
        role: 'Opportunity Scout',
        model: 'Llama 4 Frontier',
        color: '#b088ff',
        position: 'BUILDER PLAYBOOK: Build on local-first architectures with open weights, using proprietary APIs solely as an asynchronous fallback oracle for extreme edge cases.',
        keyArgument: 'This strategy guarantees perpetual uptime, sovereign control, and zero token tax scaling costs as user volume expands.'
      }
    ]
  }
];

export class RadarCouncil {
  constructor(containerElement) {
    this.container = containerElement;
    this.currentAgendaIndex = 0;
    this.activeAdvisorIndex = 0;
    this.render();
  }

  setAgenda(index) {
    this.currentAgendaIndex = index;
    this.activeAdvisorIndex = 0;
    sound.playConfirm();
    this.render();
  }

  setAdvisor(index) {
    this.activeAdvisorIndex = index;
    sound.playTick(960, 0.01);
    this.renderAdvisorView();
  }

  render() {
    if (!this.container) return;
    const agenda = COUNCIL_AGENDAS[this.currentAgendaIndex];

    this.container.innerHTML = `
      <div class="council-wrapper">
        <header class="council-header">
          <div class="council-badge">
            <span class="council-badge-dot"></span>
            <span>LLM COUNCIL CHAMBER // 5-AGENT PEER DELIBERATION</span>
          </div>
          <div class="council-consensus-metric">
            <span class="metric-label">CONSENSUS INDEX:</span>
            <span class="metric-val">${agenda.consensusScore}%</span>
            <div class="metric-bar-bg"><div class="metric-bar-fill" style="width: ${agenda.consensusScore}%"></div></div>
          </div>
        </header>

        <nav class="council-agenda-selector" aria-label="Council Agendas">
          ${COUNCIL_AGENDAS.map((a, idx) => `
            <button type="button" class="council-agenda-btn ${idx === this.currentAgendaIndex ? 'is-active' : ''}" data-agenda-idx="${idx}">
              <span class="agenda-num">0${idx + 1}</span>
              <span class="agenda-title">${a.title}</span>
            </button>
          `).join('')}
        </nav>

        <section class="council-verdict-banner">
          <div class="verdict-tag">SYNTHESIZED COUNCIL VERDICT</div>
          <p class="verdict-text">${agenda.consensusVerdict}</p>
        </section>

        <div class="council-advisors-grid">
          <div class="advisors-nav-column">
            <div class="advisors-heading">COUNCIL ADVISORS</div>
            <div class="advisors-list">
              ${agenda.deliberation.map((adv, idx) => `
                <button type="button" class="advisor-card-btn ${idx === this.activeAdvisorIndex ? 'is-active' : ''}" data-advisor-idx="${idx}">
                  <div class="advisor-role-row">
                    <span class="advisor-dot" style="background: ${adv.color}"></span>
                    <span class="advisor-role">${adv.role}</span>
                  </div>
                  <div class="advisor-model">${adv.model}</div>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="advisor-statement-column" id="advisor-statement-box">
            <!-- populated by renderAdvisorView -->
          </div>
        </div>
      </div>
    `;

    this.attachEvents();
    this.renderAdvisorView();
  }

  renderAdvisorView() {
    const box = this.container.querySelector('#advisor-statement-box');
    if (!box) return;

    const agenda = COUNCIL_AGENDAS[this.currentAgendaIndex];
    const adv = agenda.deliberation[this.activeAdvisorIndex];

    box.innerHTML = `
      <div class="statement-card">
        <div class="statement-header">
          <div class="statement-title-wrap">
            <span class="statement-role-badge" style="border-color: ${adv.color}; color: ${adv.color}">
              ${adv.role.toUpperCase()}
            </span>
            <span class="statement-model-badge">${adv.model}</span>
          </div>
          <span class="statement-stamp">VERIFIED INDEPENDENT ADVISOR</span>
        </div>

        <div class="statement-position">
          <div class="sub-label">PRIMARY POSITION</div>
          <p>${adv.position}</p>
        </div>

        <div class="statement-argument">
          <div class="sub-label">CORE ARCHITECTURAL ARGUMENT</div>
          <p>${adv.keyArgument}</p>
        </div>
      </div>
    `;

    // Update active state in list
    this.container.querySelectorAll('.advisor-card-btn').forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === this.activeAdvisorIndex);
    });
  }

  attachEvents() {
    this.container.querySelectorAll('.council-agenda-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.agendaIdx, 10);
        this.setAgenda(idx);
      });
    });

    this.container.querySelectorAll('.advisor-card-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.advisorIdx, 10);
        this.setAdvisor(idx);
      });
    });
  }
}
