(() => {
  document.addEventListener('DOMContentLoaded', async () => {
    const countElement = document.getElementById('analysis-count');
    const resumeCountElement = document.getElementById('resume-count');
    const emptyState = document.getElementById('empty-history');
    const historyList = document.getElementById('analysis-history');
    const errorElement = document.getElementById('dashboard-error');

    if (!(countElement instanceof HTMLElement) ||
        !(resumeCountElement instanceof HTMLElement) ||
        !(emptyState instanceof HTMLElement) ||
        !(historyList instanceof HTMLElement) ||
        !(errorElement instanceof HTMLElement)) {
      console.error('Dashboard is missing required display elements.');
      return;
    }

    try {
      const requests = await readRequests();
      const uniqueResumes = new Set(
        requests
          .filter((request) => typeof request.resumeName === 'string')
          .map((request) => request.resumeName.toLowerCase())
      );

      countElement.textContent = String(requests.length);
      resumeCountElement.textContent = String(uniqueResumes.size);
      emptyState.hidden = requests.length > 0;

      const scores = requests
        .map((request) => request.score)
        .filter((score) => typeof score === 'number');
      if (scores.length) {
        const total = scores.reduce((sum, score) => sum + score, 0);
        document.getElementById('average-match').textContent =
          `${Math.round(total / scores.length)}%`;
      }
      historyList.replaceChildren();

      requests.slice(0, 5).forEach((request) => {
        historyList.append(createHistoryItem(request));
      });
    } catch (error) {
      console.error('Could not load analysis history.', error);
      errorElement.textContent = 'Could not load your history. Check that Spring Boot is running.';
      errorElement.hidden = false;
    }
  });

  async function readRequests() {
    const response = await fetch('http://localhost:8080/api/analysis', {
      credentials: 'include'
    });

    if (response.status === 401) {
      sessionStorage.removeItem('resumeAnalyzer.demoUser');
      window.location.assign('login.html');
      return [];
    }

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    return response.json();
  }

  function createHistoryItem(request) {
    const item = document.createElement('article');
    item.className = 'history-item';

    const details = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = typeof request.jobTitle === 'string' ? request.jobTitle : 'Untitled job';

    const description = document.createElement('p');
    const resumeName = typeof request.resumeName === 'string' ? request.resumeName : 'PDF resume';
    description.textContent = `${resumeName} · ${formatDate(request.savedAt)}`;
    details.append(title, description);

    const status = document.createElement('span');
    status.className = 'status-pill';
    status.textContent = typeof request.score === 'number' ? `${request.score}% match` : 'Not analyzed';

    const link = document.createElement('a');
    link.className = 'text-link';
    link.href = `result.html?id=${encodeURIComponent(request.id)}`;
    link.textContent = 'View request';
    link.setAttribute('aria-label', `View request for ${title.textContent}`);

    item.append(details, status, link);
    return item;
  }

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable';
    }
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
  }
})();