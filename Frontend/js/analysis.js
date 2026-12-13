(() => {
  const MAX_FILE_SIZE = 10 * 1024 * 1024;

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('analysis-form');
    const fileInput = document.getElementById('resume-file');
    const errorMessage = document.getElementById('analysis-error');

    if (!(form instanceof HTMLFormElement) ||
        !(fileInput instanceof HTMLInputElement) ||
        !(errorMessage instanceof HTMLElement)) {
      console.error('Analysis page is missing required form elements.');
      return;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      errorMessage.hidden = true;
      errorMessage.textContent = '';

      const file = fileInput.files?.[0];
      const jobTitle = document.getElementById('job-title');
      const jobDescription = document.getElementById('job-description');

      if (!file) {
        showError('Choose a resume PDF before saving this request.');
        return;
      }

      if (!file.name.toLowerCase().endsWith('.pdf')) {
        showError('The selected file must be a PDF.');
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        showError('The PDF must be 10 MB or smaller.');
        return;
      }

      if (!(jobTitle instanceof HTMLInputElement) ||
          !(jobDescription instanceof HTMLTextAreaElement) ||
          !jobDescription.value.trim()) {
        showError('Enter the job description before saving this request.');
        return;
      }

      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      button.textContent = 'Analyzing...';

      try {
        const response = await fetch('http://localhost:8080/api/analysis', {
          method: 'POST',
          credentials: 'include',
          body: new FormData(form)
        });

        if (response.status === 401) {
          sessionStorage.removeItem('resumeAnalyzer.demoUser');
          window.location.assign('login.html');
          return;
        }

        const data = await response.json();
        if (!response.ok) {
          showError(data.message || 'Analysis failed. Please try again.');
          return;
        }

        window.location.assign(`result.html?id=${data.id}`);
      } catch (error) {
        console.error('Analysis request failed.', error);
        showError('Could not complete the analysis. Check that Spring Boot is running.');
      } finally {
        button.disabled = false;
        button.textContent = 'Analyze resume';
      }
    });

    function showError(message) {
      errorMessage.textContent = message;
      errorMessage.hidden = false;
    }
  });
})();