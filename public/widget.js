(function () {
  const apiBase = window.CS_WIDGET_API_BASE || inferApiBase();

  function inferApiBase() {
    // If served from the same origin as server.js, /api is on the same origin.
    return `${window.location.origin}/api`;
  }

  function $(id) {
    return document.getElementById(id);
  }

  function parseQuery() {
    const params = new URLSearchParams(window.location.search);
    return {
      title: params.get('title') || '',
      location: params.get('location') || '',
      company: params.get('company') || '',
      description: params.get('description') || '',
    };
  }

  async function createJob(payload) {
    const res = await fetch(`${apiBase}/create_job`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `create_job failed with ${res.status}`);
    }
    return res.json();
  }

  async function sourceCandidates(job_id) {
    const res = await fetch(`${apiBase}/source_candidates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `source_candidates failed with ${res.status}`);
    }
    return res.json();
  }

  function renderCandidates(container, data) {
    const { candidates } = data || {};
    if (!candidates || candidates.length === 0) {
      container.classList.add('cs-empty-state');
      container.innerHTML = `
        <p>No candidates found yet. Try refining the job title or location.</p>
      `;
      return;
    }

    container.classList.remove('cs-empty-state');
    container.innerHTML = candidates
      .map((c) => {
        const initials = (c.name || 'C')[0].toUpperCase();
        const quals = (c.qualifications || [])
          .map((q) => `<li>${q}</li>`)
          .join('');
        return `
          <article class="cs-candidate-card">
            <div class="cs-avatar">${initials}</div>
            <div class="cs-card-main">
              <div class="cs-name-row">
                <div>
                  <div class="cs-candidate-name">${c.name}</div>
                  <div class="cs-title">${c.title}</div>
                </div>
                <span class="cs-chip">Suggested</span>
              </div>
              <div class="cs-subline">
                ${c.company} &bull; ${c.location}
              </div>
              <div class="cs-qualifications">
                <span>Why they match:</span>
                <ul>${quals}</ul>
              </div>
              <div class="cs-card-footer">
                <a href="#" class="cs-link" onclick="return false;">Log in to see full profile</a>
                <span class="cs-meta-text">Private preview</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function init() {
    const queryDefaults = parseQuery();

    const titleInput = $('job-title');
    const locationInput = $('job-location');
    const companyInput = $('job-company');
    const descriptionInput = $('job-description');
    const form = $('job-form');
    const statusEl = $('job-status');
    const listEl = $('candidates-list');
    const metaEl = $('results-meta');

    // Apply defaults from query string
    if (queryDefaults.title) titleInput.value = queryDefaults.title;
    if (queryDefaults.location) locationInput.value = queryDefaults.location;
    if (queryDefaults.company) companyInput.value = queryDefaults.company;
    if (queryDefaults.description) descriptionInput.value = queryDefaults.description;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusEl.textContent = 'Creating job & sourcing candidates…';
      metaEl.textContent = 'Searching…';

      const payload = {
        title: titleInput.value.trim(),
        location: locationInput.value.trim(),
        company: companyInput.value.trim(),
        description: descriptionInput.value.trim(),
      };

      try {
        const job = await createJob(payload);
        const results = await sourceCandidates(job.job_id);

        statusEl.textContent = `Job created (id: ${job.job_id.slice(0, 8)}…)`;
        metaEl.textContent = `${results.candidates.length} suggested candidates`;

        renderCandidates(listEl, results);
      } catch (err) {
        console.error(err);
        statusEl.textContent = 'Something went wrong. Please try again.';
        metaEl.textContent = 'Error';
        listEl.classList.add('cs-empty-state');
        listEl.innerHTML = `<p>${err.message || 'Unknown error'}</p>`;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
