# Authentication Error: "Invalid login credentials" - How to Fix

## What This Error Means

The error `AuthApiError: Invalid login credentials` means one of three things:

1. **You don't have an account yet** (you need to create one first)
2. **The email address is incorrect** (typo or wrong email)
3. **The password is wrong** (typo or you're remembering a different password)

## How to Fix It

### Option 1: Create a New Account

If you've never created an account before:

1. **Click "Create Account"** or **"Don't have an account? Sign up"** button
2. Fill in your details:
   - First Name & Last Name
   - Email Address
   - Password (must meet requirements shown on screen)
   - Confirm Password
   - Accept Terms of Service
   - Accept Privacy Policy
3. Click **"Create Account"**
4. You'll be automatically signed in

### Option 2: Double-Check Your Login Credentials

If you've created an account before:

1. **Verify your email address** is typed correctly
2. **Check your password** carefully:
   - Passwords are case-sensitive
   - Make sure Caps Lock is off
   - Try typing it in a text editor first, then copy/paste
3. Click the 👁️ icon to show your password and verify it

### Option 3: Admin-Only Access

**Important:** If you're trying to access the Employee Portal or certain admin features:

- **Only `alyssa@studiostills.io`** has admin access
- This is intentional security to keep the site secure
- Regular users can access assessments and other features, but not admin dashboards

## Password Requirements

When creating a new account, your password must have:

- ✅ At least 8 characters
- ✅ One uppercase letter (A-Z)
- ✅ One lowercase letter (a-z)
- ✅ One number (0-9)
- ✅ One special character (!@#$%^&*)

**Good examples:**
- `MyP@ssw0rd!`
- `Secure#2026`
- `Studio!Stills1`

**Bad examples:**
- `password` (no uppercase, number, or special char)
- `PASSWORD` (no lowercase, number, or special char)
- `Pass123` (no special character)

## Still Having Issues?

### Check the Browser Console

1. Open your browser's Developer Tools:
   - **Chrome/Edge:** Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
   - **Firefox:** Press `F12` or `Ctrl+Shift+K` (Windows) / `Cmd+Option+K` (Mac)
   - **Safari:** Enable Developer Menu in Preferences, then `Cmd+Option+C`

2. Look for detailed error messages in the Console tab
3. You'll see helpful debug info like:
   ```
   Sign in error details: {
     message: "Invalid login credentials",
     status: 400,
     email: "your@email.com"
   }
   ```

4. If you see: `💡 TIP: If you haven't created an account yet, click "Create Account" below`
   - This means you need to create an account first

### Common Mistakes

❌ **Trying to log in before creating an account**
   → Click "Create Account" first

❌ **Using a different email than you signed up with**
   → Double-check which email you used during signup

❌ **Password doesn't meet requirements**
   → Only for new signups; login accepts any password

❌ **Typo in email or password**
   → Click the eye icon (👁️) to reveal password and verify

## How Authentication Works

1. **Create Account (First Time):**
   - You fill out the signup form
   - Server creates your account in Supabase
   - You're automatically signed in
   - Your session is saved

2. **Sign In (Returning User):**
   - Enter your email and password
   - Supabase checks if they match
   - If they match → You're signed in
   - If they don't → "Invalid login credentials" error

## Security Notes

- ✅ Passwords are encrypted (we never see your actual password)
- ✅ Sessions are stored securely in your browser
- ✅ Your data is protected with industry-standard security
- ✅ Admin features are restricted to authorized email only

## Need More Help?

**Contact Studio Stills:**
- Email: hello@studiostills.io
- Phone: (214) 906-8300

**Include in your message:**
- What you were trying to do
- Whether you've created an account before
- Any error messages you see
- Screenshot of the error (if possible)
