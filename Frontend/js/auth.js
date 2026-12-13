(() => {
  const DEMO_USER_KEY = 'resumeAnalyzer.demoUser';
  const API_URL = 'http://localhost:8080/api/auth';

  document.addEventListener('DOMContentLoaded', () => {
    if (!initializeProtectedPage()) {
      return;
    }

    initializeLoginForm();
    initializeSignupForm();
    initializeSocialSignIn();
  });

  // Check whether a user has a browser session on protected pages.
  // Note: this is a frontend-only check, not secure backend authorization.
  function initializeProtectedPage() {
    const pageName = window.location.pathname.split('/').pop();

    const protectedPages = [
      'dashboard.html',
      'analysis.html',
      'result.html'
    ];

    if (!protectedPages.includes(pageName)) {
      return true;
    }

    let user;

    try {
      user = readDemoUser();
    } catch (error) {
      console.error('Could not read the browser session:', error);
      window.location.replace('login.html');
      return false;
    }

    if (!user) {
      window.location.replace('login.html');
      return false;
    }

    const nameElement = document.getElementById('demo-user-name');

    if (nameElement) {
      nameElement.textContent = user.name || user.email;
    }

    document.querySelectorAll('[data-log-out]').forEach((link) => {
      link.addEventListener('click', async (event) => {
        event.preventDefault();

        try {
          await fetch(`${API_URL}/logout`, {
            method: 'POST',
            credentials: 'include'
          });
        } catch (error) {
          console.error('Could not reach the server to log out:', error);
        }

        try {
          sessionStorage.removeItem(DEMO_USER_KEY);
          sessionStorage.removeItem(
            'resumeAnalyzer.analysisRequests'
          );
        } catch (error) {
          console.error('Could not end the browser session:', error);
        }

        window.location.assign('login.html');
      });
    });

    return true;
  }

  // LOGIN: authenticate using the Spring Boot backend.
  function initializeLoginForm() {
    const form = document.getElementById('login-form');
    const message = document.getElementById('login-error');

    if (!form) {
      return;
    }

    if (
      !(form instanceof HTMLFormElement) ||
      !(message instanceof HTMLElement)
    ) {
      console.error('Login form or status message is missing.');
      return;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearMessage(message);

      const email = form.elements.namedItem('email');
      const password = form.elements.namedItem('password');

      if (
        !(email instanceof HTMLInputElement) ||
        !(password instanceof HTMLInputElement)
      ) {
        showMessage(message, 'The login form is incomplete.');
        return;
      }

      const cleanEmail = email.value.trim();

      if (!cleanEmail || !password.value) {
        showMessage(message, 'Enter your email and password.');
        return;
      }

      if (!email.validity.valid) {
        showMessage(message, 'Enter a valid email address.');
        email.focus();
        return;
      }

      const submitButton = form.querySelector(
        'button[type="submit"]'
      );

      setButtonState(submitButton, true, 'Logging in...');

      try {
        const response = await fetch(`${API_URL}/login`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: cleanEmail,
            password: password.value
          })
        });

        const data = await readResponse(response);

        if (!response.ok) {
          showMessage(
            message,
            data.message || 'Invalid email or password.'
          );
          return;
        }

        // Store only display information, not the password.
        // This is a UI convenience, not a secure authentication token.
        const user = {
          name: data.name || cleanEmail,
          email: data.email || cleanEmail,
          userId: data.userId ?? null
        };

        try {
          sessionStorage.setItem(
            DEMO_USER_KEY,
            JSON.stringify(user)
          );
        } catch (error) {
          console.error('Could not save browser session:', error);
          showMessage(
            message,
            'Login succeeded, but browser session storage is unavailable.'
          );
          return;
        }

        window.location.assign('dashboard.html');

      } catch (error) {
        console.error('Login request failed:', error);

        showMessage(
          message,
          'Cannot connect to the server. Make sure Spring Boot is running and CORS is configured.'
        );
      } finally {
        setButtonState(submitButton, false, 'Log in');
      }
    });
  }

  // SIGNUP: register a user using Spring Boot and MySQL.
  function initializeSignupForm() {
    const form = document.getElementById('signup-form');
    const message = document.getElementById('signup-error');

    if (!form) {
      return;
    }

    if (
      !(form instanceof HTMLFormElement) ||
      !(message instanceof HTMLElement)
    ) {
      console.error('Signup form or status message is missing.');
      return;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearMessage(message);

      const name = form.elements.namedItem('name');
      const email = form.elements.namedItem('email');
      const password = form.elements.namedItem('password');
      const confirmPassword =
        form.elements.namedItem('confirmPassword');

      if (
        !(name instanceof HTMLInputElement) ||
        !(email instanceof HTMLInputElement) ||
        !(password instanceof HTMLInputElement) ||
        !(confirmPassword instanceof HTMLInputElement)
      ) {
        showMessage(message, 'The signup form is incomplete.');
        return;
      }

      const cleanName = name.value.trim();
      const cleanEmail = email.value.trim();

      if (
        !cleanName ||
        !cleanEmail ||
        !password.value ||
        !confirmPassword.value
      ) {
        showMessage(
          message,
          'Complete all fields before continuing.'
        );
        return;
      }

      if (!email.validity.valid) {
        showMessage(message, 'Enter a valid email address.');
        email.focus();
        return;
      }

      if (password.value.length < 8) {
        showMessage(
          message,
          'Use a password with at least 8 characters.'
        );
        password.focus();
        return;
      }

      if (password.value !== confirmPassword.value) {
        showMessage(message, 'Passwords do not match.');
        confirmPassword.focus();
        return;
      }

      const submitButton = form.querySelector(
        'button[type="submit"]'
      );

      setButtonState(submitButton, true, 'Creating account...');
      let created = false;

      try {
        const response = await fetch(`${API_URL}/signup`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: cleanName,
            email: cleanEmail,
            password: password.value
          })
        });

        const data = await readResponse(response);

        if (!response.ok) {
          showMessage(
            message,
            data.message || 'Registration failed. Please try again.'
          );
          return;
        }

        showMessage(
          message,
          'Account created successfully! Redirecting to login...',
          'success'
        );

        created = true;
        form.reset();

        setTimeout(() => {
          window.location.assign('login.html');
        }, 1200);

      } catch (error) {
        console.error('Signup request failed:', error);

        showMessage(
          message,
          'Cannot connect to the server. Check that Spring Boot is running and CORS is configured.'
        );
      } finally {
        // Keep the button disabled while redirecting after success
        if (!created) {
          setButtonState(submitButton, false, 'Sign up');
        }
      }
    });
  }

  // Read JSON responses safely, including empty or non-JSON responses.
  async function readResponse(response) {
    const responseText = await response.text();

    if (!responseText) {
      return {};
    }

    try {
      return JSON.parse(responseText);
    } catch {
      return {};
    }
  }

  function setButtonState(button, disabled, text) {
    if (!button) {
      return;
    }

    button.disabled = disabled;
    button.textContent = text;
  }

  // Social sign-in requires separate OAuth configuration.
  function initializeSocialSignIn() {
    document.querySelectorAll('.social-btn').forEach((button) => {
      button.addEventListener('click', () => {
        const message = document.querySelector('.error');

        if (!(message instanceof HTMLElement)) {
          console.error('Social sign-in status message is missing.');
          return;
        }

        const label = button.querySelector('span:last-child');

        const provider =
          label?.textContent
            ?.replace('Continue with ', '')
            .trim() || 'Social';

        showMessage(
          message,
          `${provider} sign-in is not configured yet.`
        );
      });
    });
  }

  function readDemoUser() {
    const raw = sessionStorage.getItem(DEMO_USER_KEY);

    if (!raw) {
      return null;
    }

    const user = JSON.parse(raw);

    if (
      !user ||
      typeof user.email !== 'string' ||
      !user.email.includes('@')
    ) {
      sessionStorage.removeItem(DEMO_USER_KEY);
      return null;
    }

    return user;
  }

  function showMessage(element, text, type = 'error') {
    element.textContent = text;
    element.style.color =
      type === 'success' ? 'green' : '';
  }

  function clearMessage(element) {
    element.textContent = '';
    element.style.color = '';
  }})();