/**
 * Automated test suite for BiteWise Authentication & Credential Feature
 */

import { DEFAULT_USERS, getRegisteredUsers, saveRegisteredUsers, getCurrentUser } from '../js/modules/auth.js';

// Setup mock localStorage
const store = new Map();
global.localStorage = {
  getItem: (key) => store.get(key) || null,
  setItem: (key, val) => store.set(key, String(val)),
  removeItem: (key) => store.delete(key),
  clear: () => store.clear()
};

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

console.log('\n--- 1. Testing Default Users & Initial Seed State ---');
const seedAccounts = getRegisteredUsers();
assert(Array.isArray(seedAccounts), 'Accounts returned as array');
assert(seedAccounts.length >= 3, `Seeded at least 3 default demo accounts (found ${seedAccounts.length})`);

const alex = seedAccounts.find(u => u.email === 'alex@bitewise.com');
assert(alex !== undefined, 'Alex Morgan account exists with email alex@bitewise.com');
assert(alex && alex.password === 'alex123', 'Alex Morgan credentials match alex123');

const priya = seedAccounts.find(u => u.email === 'priya@bitewise.com');
assert(priya !== undefined, 'Priya Sharma account exists with email priya@bitewise.com');
assert(priya && priya.password === 'priya123', 'Priya Sharma credentials match priya123');

console.log('\n--- 2. Testing Session Retrieval & Default Active User ---');
const activeSession = getCurrentUser();
assert(activeSession.isLoggedIn === true, 'Default session starts logged in');
assert(activeSession.name === 'Alex Morgan', 'Active user defaults to Alex Morgan');
assert(activeSession.email === 'alex@bitewise.com', 'Active user email is alex@bitewise.com');

console.log('\n--- 3. Testing Credential Matching Simulation ---');
function simulateLogin(emailOrUsername, password) {
  const cleanInput = (emailOrUsername || '').trim().toLowerCase();
  const cleanPassword = (password || '').trim();

  if (!cleanInput || !cleanPassword) {
    return { success: false, error: 'Empty credentials' };
  }

  const accounts = getRegisteredUsers();
  const matched = accounts.find(a => 
    a.email.toLowerCase() === cleanInput || 
    a.name.toLowerCase() === cleanInput
  );

  if (!matched) {
    return { success: false, error: 'Account not found' };
  }

  if (matched.password !== cleanPassword) {
    return { success: false, error: 'Incorrect password' };
  }

  const session = {
    isLoggedIn: true,
    id: matched.id,
    name: matched.name,
    email: matched.email,
    badge: matched.badge,
    savings: matched.savings,
    avatar: matched.avatar
  };
  localStorage.setItem('bitewise_auth_user', JSON.stringify(session));
  return { success: true, user: session };
}

// Valid Demo 1
const resAlex = simulateLogin('alex@bitewise.com', 'alex123');
assert(resAlex.success === true && resAlex.user.name === 'Alex Morgan', 'Login with alex@bitewise.com + alex123 succeeds');

// Case-insensitive username login
const resAlexName = simulateLogin('Alex Morgan', 'alex123');
assert(resAlexName.success === true && resAlexName.user.email === 'alex@bitewise.com', 'Login with name Alex Morgan + alex123 succeeds');

// Valid Demo 2
const resPriya = simulateLogin('priya@bitewise.com', 'priya123');
assert(resPriya.success === true && resPriya.user.name === 'Priya Sharma', 'Login with priya@bitewise.com + priya123 succeeds');

// Invalid Password
const resBadPw = simulateLogin('alex@bitewise.com', 'wrongpassword');
assert(resBadPw.success === false && resBadPw.error === 'Incorrect password', 'Login with wrong password correctly rejected');

// Non-existent user
const resNotFound = simulateLogin('nonexistent@user.com', 'mypassword');
assert(resNotFound.success === false && resNotFound.error === 'Account not found', 'Login with non-existent user correctly rejected');

console.log('\n--- 4. Testing Sign Up / Registration & Persistence ---');
function simulateSignup({ name, email, password, confirmPassword }) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPassword = (password || '').trim();

  if (!cleanName || cleanName.length < 2) return { success: false, error: 'Name too short' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return { success: false, error: 'Invalid email' };
  if (cleanPassword.length < 6) return { success: false, error: 'Password too short' };
  if (cleanPassword !== confirmPassword) return { success: false, error: 'Passwords do not match' };

  const accounts = getRegisteredUsers();
  if (accounts.some(a => a.email.toLowerCase() === cleanEmail)) {
    return { success: false, error: 'Email already registered' };
  }

  const newUser = {
    id: 'usr_' + Date.now(),
    name: cleanName,
    email: cleanEmail,
    password: cleanPassword,
    badge: '🌱 Fresh Member',
    savings: 'Saved ₹0 this month',
    avatar: '😋'
  };

  accounts.push(newUser);
  saveRegisteredUsers(accounts);

  const session = {
    isLoggedIn: true,
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    badge: newUser.badge,
    savings: newUser.savings,
    avatar: newUser.avatar
  };
  localStorage.setItem('bitewise_auth_user', JSON.stringify(session));
  return { success: true, user: session };
}

// Test Duplicate Email Error
const resDup = simulateSignup({ name: 'Alex M', email: 'alex@bitewise.com', password: 'newpassword123', confirmPassword: 'newpassword123' });
assert(resDup.success === false && resDup.error === 'Email already registered', 'Registration with duplicate email blocked');

// Test Password Mismatch
const resMismatch = simulateSignup({ name: 'Neha Patel', email: 'neha@example.com', password: 'password123', confirmPassword: 'differentpassword' });
assert(resMismatch.success === false && resMismatch.error === 'Passwords do not match', 'Registration with password mismatch blocked');

// Test Valid Registration
const resNewUser = simulateSignup({ name: 'Neha Patel', email: 'neha@example.com', password: 'nehaSecret123', confirmPassword: 'nehaSecret123' });
assert(resNewUser.success === true && resNewUser.user.name === 'Neha Patel', 'New account for Neha Patel successfully created');

// Verify Neha can now log in with her new credentials
const resNehaLogin = simulateLogin('neha@example.com', 'nehaSecret123');
assert(resNehaLogin.success === true && resNehaLogin.user.name === 'Neha Patel', 'Neha Patel can successfully log in with her new credentials');

console.log('\n--- 5. Testing Logout / Guest Transition ---');
function simulateLogout() {
  const guestUser = {
    isLoggedIn: false,
    name: 'Guest Foodie',
    email: '',
    badge: '🔒 Not Signed In',
    savings: '',
    avatar: '👤'
  };
  localStorage.setItem('bitewise_auth_user', JSON.stringify(guestUser));
  return guestUser;
}

const guest = simulateLogout();
assert(guest.isLoggedIn === false, 'User session successfully transitioned to logged out');
assert(guest.name === 'Guest Foodie', 'Guest mode name is Guest Foodie');

const currentAfterLogout = getCurrentUser();
assert(currentAfterLogout.isLoggedIn === false, 'getCurrentUser returns guest session after logout');

console.log(`\n========================================`);
console.log(`Results: ${passed} Passed, ${failed} Failed`);
console.log(`========================================\n`);

if (failed > 0) {
  process.exit(1);
}
