(() => {
  document.addEventListener('DOMContentLoaded', async () => {
    const statusElement = document.getElementById('result-status');
    const messageElement = document.getElementById('result-message');
    const titleElement = document.getElementById('result-title');
    const resumeElement = document.getElementById('result-resume');
    const dateElement = document.getElementById('result-date');
    const requestStatusElement = document.getElementById('result-request-status');
    const errorElement = document.getElementById('result-error');

    const elements = [
      statusElement,
      messageElement,
      titleElement,
      resumeElement,
      dateElement,
      requestStatusElement,
      errorElement
    ];

    if (elements.some((element) => !(element instanceof HTMLElement))) {
      console.error('Results page is missing required display elements.');
      return;
    }

    try {
      const requests = await readRequests();
      const requestedId = new URLSearchParams(window.location.search).get('id');
      const request = requestedId
        ? requests.find((entry) => String(entry.id) === requestedId)
        : requests[0];

      if (!request) {
        statusElement.textContent = 'No saved request found';
        messageElement.textContent = 'Start a new analysis request. A real match score requires a connected analysis service.';
        titleElement.textContent = 'No request selected';
        return;
      }

      const analyzed = typeof request.score === 'number';
      statusElement.textContent = analyzed ? 'Analysis complete' : 'Not analyzed';
      messageElement.textContent = analyzed
        ? 'Score = job description skills found in your resume.'
        : 'Run a new analysis to get a score.';

      if (analyzed) {
        document.getElementById('result-score').textContent = `${request.score}%`;
        showSkills('matched-skills', request.matched);
        showSkills('missing-skills', request.missing);
        document.getElementById('ai-suggestions').textContent = request.suggestions;
      }

      titleElement.textContent = typeof request.jobTitle === 'string' ? request.jobTitle : 'Untitled job';
      resumeElement.textContent = typeof request.resumeName === 'string' ? request.resumeName : 'PDF resume';
      dateElement.textContent = formatDate(request.savedAt);
      requestStatusElement.textContent = analyzed ? 'Analyzed' : 'Not analyzed';
    } catch (error) {
      console.error('Could not load the analysis result.', error);
      errorElement.textContent = 'Could not load this result. Check that Spring Boot is running.';
      errorElement.hidden = false;
    }
  });

  function showSkills(listId, skills) {
    const list = document.getElementById(listId);
    const names = skills.length ? skills : ['None'];
    list.replaceChildren(...names.map((name) => {
      const item = document.createElement('li');
      item.textContent = name;
      return item;
    }));
  }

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

  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return 'Date unavailable';
    }
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date);
  }
})();