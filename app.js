import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://nxtyyicerkxejrotnrnc.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_sfCJ2cOLaq2X9z49MoRRQA_wr5lsUNf';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');

menuButton?.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navigation.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

const authForm = document.querySelector('#auth-form');
const authStatus = document.querySelector('#auth-status');
const authModeButton = document.querySelector('#auth-mode');
const authSubmit = document.querySelector('#auth-submit');
const accountView = document.querySelector('#account-view');
const accountEmail = document.querySelector('#account-email');
const signOutButton = document.querySelector('#sign-out');
let isSignIn = false;

function showMessage(message, isError = false) {
  authStatus.textContent = message;
  authStatus.classList.toggle('is-error', isError);
}

function setSignedIn(user) {
  authForm.hidden = Boolean(user);
  accountView.hidden = !user;
  if (user) {
    accountEmail.textContent = user.email || 'Signed-in account';
    showMessage('You are signed in to AdShare.');
  } else {
    showMessage('Create an account or sign in to continue.');
  }
}

authModeButton?.addEventListener('click', () => {
  isSignIn = !isSignIn;
  document.querySelector('#display-name').closest('label').hidden = isSignIn;
  document.querySelector('#display-name').hidden = isSignIn;
  authSubmit.textContent = isSignIn ? 'Sign in' : 'Create account';
  authModeButton.textContent = isSignIn
    ? 'Need an account? Create one'
    : 'Already registered? Sign in';
  document.querySelector('#auth-password').setAttribute(
    'autocomplete',
    isSignIn ? 'current-password' : 'new-password'
  );
  showMessage(isSignIn ? 'Enter your email and password.' : 'Create your AdShare account.');
});

authForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.querySelector('#auth-email').value.trim();
  const password = document.querySelector('#auth-password').value;
  const displayName = document.querySelector('#display-name').value.trim();

  authSubmit.disabled = true;
  authSubmit.textContent = isSignIn ? 'Signing in…' : 'Creating…';
  showMessage('Please wait…');

  try {
    if (isSignIn) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      setSignedIn(data.user);
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName || 'AdShare Member' } }
      });
      if (error) throw error;
      if (data.session) {
        setSignedIn(data.user);
      } else {
        showMessage('Account created. Check your email for the confirmation link before signing in.');
        authForm.reset();
      }
    }
  } catch (error) {
    showMessage(error.message || 'Unable to complete account request. Please try again.', true);
  } finally {
    authSubmit.disabled = false;
    authSubmit.textContent = isSignIn ? 'Sign in' : 'Create account';
  }
});

signOutButton?.addEventListener('click', async () => {
  signOutButton.disabled = true;
  const { error } = await supabase.auth.signOut();
  signOutButton.disabled = false;
  if (error) {
    showMessage(error.message, true);
    return;
  }
  setSignedIn(null);
});

const { data: { user } } = await supabase.auth.getUser();
setSignedIn(user);

supabase.auth.onAuthStateChange((_event, session) => {
  setSignedIn(session?.user ?? null);
});

document.querySelector('#year').textContent = new Date().getFullYear();
