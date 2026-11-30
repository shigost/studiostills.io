# Compliance Pages & Booking Integration

## What Was Added (January 2025)

### 1. Privacy Policy Page
**File:** `/components/PrivacyPolicy.tsx`

**What it covers:**
- Data collection (intake forms, newsletter, bookings, cookies)
- How data is used
- Third-party services (Microsoft Bookings, Supabase)
- User rights (access, correction, deletion, opt-out)
- California Privacy Rights (CCPA compliance)
- Security measures
- Data retention policies
- Cookie usage
- Contact information

**How to access:**
- Click "Privacy" link in footer
- Accessible at any time without login

---

### 2. Terms of Service Page
**File:** `/components/TermsOfService.tsx`

**What it covers:**
- Agreement to terms
- Service descriptions
- Permitted use and restrictions
- Intellectual property rights
- Client service terms and payment
- Disclaimers and limitations of liability
- Indemnification
- Third-party services
- Dispute resolution and governing law (Texas)
- Termination policies
- Confidentiality

**How to access:**
- Click "Terms" link in footer
- Accessible at any time without login

---

### 3. Microsoft Bookings Integration

**Your Booking URL:**
```
https://outlook.office.com/book/StudioStills1@studiostills.io/?ismsaljsauthenabled
```

**Where it's integrated:**
1. **Hero section** "Schedule Consultation" button (homepage)
2. **Bottom CTA section** "Schedule Consultation" button
3. Both buttons now open your Microsoft Bookings page in a new tab

**How it works:**
- User clicks "Schedule Consultation"
- Opens Microsoft Bookings in new tab
- User can see your available time slots
- Booking automatically syncs to your Outlook calendar
- Appointment syncs to your iPhone calendar via Exchange

---

### 4. Footer Updates

**New footer links added:**
- **Privacy** → Opens Privacy Policy page
- **Terms** → Opens Terms of Service page

**Existing footer links:**
- Gallery
- Insights
- Start Assessment

---

## Why This Matters

### Legal Compliance
✅ **GDPR Compliance:** Privacy policy covers EU data protection requirements
✅ **CCPA Compliance:** Specific California privacy rights section included
✅ **CAN-SPAM Compliance:** Newsletter opt-out procedures documented
✅ **Terms Protection:** Legal protection for your business

### Trust Building
- Professional companies have privacy policies and terms
- Shows you take data protection seriously
- Builds credibility with B2B clients
- Required for many enterprise contracts

### Microsoft Bookings Requirements
- Microsoft Bookings may require privacy policy link
- Satisfies data processing disclosure requirements
- Covers Microsoft as third-party service provider

---

## Next Steps (If Needed)

### Optional Enhancements

**1. Cookie Consent Banner**
If you want to add a cookie consent popup (EU requirement):
- Can add a simple banner that appears on first visit
- Stores user preference in localStorage
- Not legally required for US-only businesses

**2. GDPR Data Export**
If you get EU customers:
- May need to add "Export My Data" feature to customer portal
- Allows users to download all their data

**3. Microsoft Bookings Privacy Settings**
In your Microsoft Bookings admin:
- Add link to your Privacy Policy in booking confirmation emails
- Update booking page to include privacy notice

**4. Form Consent Checkboxes**
Consider adding to intake forms:
- "I agree to the Privacy Policy and Terms of Service"
- Makes consent explicit and documented

---

## File Changes Summary

### New Files Created:
1. `/components/PrivacyPolicy.tsx`
2. `/components/TermsOfService.tsx`
3. `/COMPLIANCE_PAGES_ADDED.md` (this file)

### Modified Files:
1. `/App.tsx`
   - Added PrivacyPolicy and TermsOfService imports
   - Added state variables for showing privacy/terms pages
   - Added routing for privacy/terms pages
   - Updated "Schedule Consultation" buttons (2 locations) to use Microsoft Bookings URL
   - Added Privacy and Terms links to footer

---

## Important Notes

### Privacy Policy Updates
**When to update:**
- If you add new data collection methods
- If you change third-party services
- If you expand internationally
- At least annually for review

**Last Updated date:**
- Currently set to "January 2025"
- Update this whenever you make changes

### Terms of Service Updates
**When to update:**
- If you change service offerings
- If you change payment terms
- If you add new restrictions
- At least annually for review

### Microsoft Bookings URL
**If your booking URL changes:**
Update in `/App.tsx` at two locations:
1. Line ~820 (Hero section)
2. Line ~1300 (Bottom CTA section)

Search for: `outlook.office.com/book`

---

## Contact Information in Pages

Both Privacy Policy and Terms of Service include:
- **Email:** info@studiostills.io
- **Phone:** (214) 906-8300
- **Business entity:** "A RECKLYSS Studios company"

If any of these change, update in:
- `/components/PrivacyPolicy.tsx`
- `/components/TermsOfService.tsx`
- `/App.tsx` (contactInfo object)

---

## Testing Checklist

✅ Click "Privacy" in footer → Privacy Policy page opens
✅ Click "Terms" in footer → Terms of Service page opens
✅ Click "Back to Home" on Privacy/Terms → Returns to homepage
✅ Click "Schedule Consultation" (top) → Microsoft Bookings opens in new tab
✅ Click "Schedule Consultation" (bottom) → Microsoft Bookings opens in new tab
✅ Verify booking page loads correctly
✅ Verify all contact information is accurate
✅ Test on mobile devices

---

## Maintenance Schedule

**Quarterly:**
- Review privacy policy for accuracy
- Check that all third-party services are still listed
- Verify contact information is current

**Annually:**
- Full legal review of both documents
- Update "Last Updated" dates
- Review compliance with new regulations

**After Major Changes:**
- New data collection → Update privacy policy
- New service offerings → Update terms of service
- New third-party tools → Update privacy policy

---

## Questions?

If you need to modify these pages or have questions:
1. Privacy Policy content is in `/components/PrivacyPolicy.tsx`
2. Terms of Service content is in `/components/TermsOfService.tsx`
3. Both use standard HTML/Tailwind styling matching your site
4. Both are fully responsive and theme-aware (light/dark mode)
