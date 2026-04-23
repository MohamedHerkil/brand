import { supabase } from './supabase.js';

let currentUser = null;

export async function initAuth() {
  // Check active session
  const { data: { session } } = await supabase.auth.getSession();
  currentUser = session?.user || null;
  
  updateAuthUI();

  // Listen for auth changes
  supabase.auth.onAuthStateChange((event, session) => {
    currentUser = session?.user || null;
    updateAuthUI();
  });

  // Setup UI bindings
  injectAuthModal();
  bindAuthEvents();
}

export function getUser() {
  return currentUser;
}

function updateAuthUI() {
  const authBtns = document.querySelectorAll('.nav__auth');
  authBtns.forEach(btn => {
    if (currentUser) {
      btn.classList.add('logged-in');
      btn.setAttribute('aria-label', 'Account (Logged in)');
    } else {
      btn.classList.remove('logged-in');
      btn.setAttribute('aria-label', 'Login');
    }
  });
}

function injectAuthModal() {
  if (document.getElementById('auth-overlay')) return;

  const html = `
    <div class="auth-overlay" id="auth-overlay"></div>
    <div class="auth-modal" id="auth-modal">
      <div class="auth-modal__header">
        <h3 id="auth-title">Welcome</h3>
        <button id="auth-close" aria-label="Close">
          <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      
      <div class="auth-modal__body" id="auth-body">
        <form id="auth-form" class="auth-form">
          <div class="auth-group">
            <label for="auth-email">Email</label>
            <input type="email" id="auth-email" required />
          </div>
          <div class="auth-group">
            <label for="auth-password">Password</label>
            <input type="password" id="auth-password" required minlength="6" />
          </div>
          <p id="auth-error" class="auth-error"></p>
          <button type="submit" id="auth-submit" class="btn btn--primary">Sign In</button>
        </form>
        <p class="auth-toggle">
          <span id="auth-toggle-text">Don't have an account?</span>
          <button type="button" id="auth-toggle-btn">Sign Up</button>
        </p>
      </div>
      
      <div class="auth-modal__body auth-modal__body--logged-in" id="auth-logged-in-body" style="display:none;">
        <p>You are logged in as <strong id="auth-user-email"></strong>.</p>
        <button id="auth-logout-btn" class="btn btn--outline">Sign Out</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', html);
}

let isSignUp = false;

function bindAuthEvents() {
  const overlay = document.getElementById('auth-overlay');
  const modal = document.getElementById('auth-modal');
  const closeBtn = document.getElementById('auth-close');
  
  const form = document.getElementById('auth-form');
  const title = document.getElementById('auth-title');
  const toggleBtn = document.getElementById('auth-toggle-btn');
  const toggleText = document.getElementById('auth-toggle-text');
  const submitBtn = document.getElementById('auth-submit');
  const errorMsg = document.getElementById('auth-error');
  
  const bodyLoggedOut = document.getElementById('auth-body');
  const bodyLoggedIn = document.getElementById('auth-logged-in-body');
  const userEmailDisplay = document.getElementById('auth-user-email');
  const logoutBtn = document.getElementById('auth-logout-btn');

  function openModal() {
    errorMsg.textContent = '';
    
    if (currentUser) {
      bodyLoggedOut.style.display = 'none';
      bodyLoggedIn.style.display = 'block';
      userEmailDisplay.textContent = currentUser.email;
      title.textContent = 'Your Account';
    } else {
      bodyLoggedOut.style.display = 'block';
      bodyLoggedIn.style.display = 'none';
      title.textContent = isSignUp ? 'Create Account' : 'Welcome Back';
    }

    overlay.classList.add('active');
    modal.classList.add('active');
  }

  function closeModal() {
    overlay.classList.remove('active');
    modal.classList.remove('active');
  }

  // Bind to nav buttons
  document.querySelectorAll('.nav__auth').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', closeModal);

  toggleBtn.addEventListener('click', () => {
    isSignUp = !isSignUp;
    title.textContent = isSignUp ? 'Create Account' : 'Welcome Back';
    submitBtn.textContent = isSignUp ? 'Sign Up' : 'Sign In';
    toggleText.textContent = isSignUp ? 'Already have an account?' : "Don't have an account?";
    toggleBtn.textContent = isSignUp ? 'Sign In' : 'Sign Up';
    errorMsg.textContent = '';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorMsg.textContent = '';
    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    submitBtn.disabled = true;

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        errorMsg.textContent = 'Check your email to verify your account.';
        errorMsg.style.color = 'green';
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        closeModal();
      }
    } catch (error) {
      errorMsg.textContent = error.message;
      errorMsg.style.color = 'red';
    } finally {
      submitBtn.disabled = false;
    }
  });

  logoutBtn.addEventListener('click', async () => {
    await supabase.auth.signOut();
    closeModal();
  });
}
