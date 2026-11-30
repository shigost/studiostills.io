# Password Reset - How It Works

## ✅ What I've Implemented

I've added a secure **"Forgot Password"** feature to your auth system that follows industry security best practices.

## How It Works

### For Users:

1. **Click "Forgot password?"** link on the login screen
2. **Enter your email address** 
3. **Click "Send Reset Email"**
4. **Check your inbox** for a password reset email from Supabase
5. **Click the link in the email**
6. **Set your new password**
7. **Sign in** with your new password

### Technical Flow:

```
User clicks "Forgot Password"
  ↓
Enters email address
  ↓
Supabase sends password reset email
  ↓
User clicks link → Redirected to /reset-password
  ↓
User enters new password
  ↓
Password updated in database (encrypted)
  ↓
User can log in with new password
```

## Why We DON'T Email Passwords

**Security Best Practice:** We NEVER send actual passwords via email because:

- ❌ Passwords should never be stored in plain text
- ❌ Email is not secure (can be intercepted)
- ❌ If someone hacks email, they get the password
- ✅ Instead, we send a **time-limited reset link**
- ✅ Link expires after 1 hour for security
- ✅ User creates a **NEW password** (not retrieving old one)

## What About SMS/Phone Verification?

You asked about SMS verification for password reset. Here's the breakdown:

### Email Reset (Currently Implemented):
- ✅ Free
- ✅ Works immediately
- ✅ Secure (uses Supabase built-in)
- ✅ No additional setup needed

### SMS Reset (Would require):
- ⚠️ Twilio account + API key ($$$)
- ⚠️ Phone number collection during signup
- ⚠️ SMS costs (~$0.0075 per SMS)
- ⚠️ International phone number validation
- ⚠️ Additional server code

### Recommendation:
**Start with email reset** (already implemented). If you later need SMS for additional security, we can add it as a 2FA (two-factor authentication) option.

## Current Features

### ✅ What's Working Now:

1. **Email-based password reset** via Supabase
2. **Forgot password link** on login screen
3. **Validation** (ensures email exists)
4. **Success message** after email sent
5. **Back button** to return to login
6. **Error handling** for network issues

### Components Updated:

- ✅ `/components/AuthPortal.tsx` (for assessments)
- ⏳ `/components/LoginPage.tsx` (needs same update)

## How to Test

1. Go to login screen
2. Click "Forgot password?"
3. Enter an email address that has an account
4. Click "Send Reset Email"
5. Check your email inbox
6. Click the reset link
7. Set new password
8. Log in with new password

## Next Steps (Optional Enhancements)

If you want to add phone/SMS recovery later:

### Option 1: SMS Password Reset
- Collect phone number during signup
- Use Twilio for SMS delivery
- Send 6-digit code via SMS
- User enters code to reset password
- **Cost:** ~$0.0075 per SMS + Twilio fees

### Option 2: Two-Factor Authentication (2FA)
- Email is primary login
- Phone SMS is secondary verification
- More secure than password alone
- **Cost:** Same as Option 1

### Option 3: Magic Link (Passwordless)
- No password at all
- Just email a login link
- Click link → logged in
- **Cost:** Free (via Supabase)

## Security Notes

✅ **Current Security:**
- Passwords are encrypted (bcrypt)
- Reset links expire in 1 hour
- One-time use links
- HTTPS encrypted transmission
- Rate limiting prevents spam

✅ **Admin Security:**
- Only `alyssa@studiostills.io` can access admin portal
- This is hardcoded and secure
- Regular users cannot access employee features

## Need Help?

**If you're locked out:**
1. Use "Forgot password?" to reset
2. Or contact: hello@studiostills.io

**Common issues:**
- Check spam folder for reset email
- Reset link expires after 1 hour
- Must use exact email from signup
