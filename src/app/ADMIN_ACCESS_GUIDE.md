# 🎨 Admin Portal Access Guide

## How to Access Your Admin Tools

### **Step 1: Sign In**
You need to be authenticated to access admin features:
- Click **"Start Assessment"** button on homepage
- Choose B2B or B2C
- Sign in with your credentials OR create an account

### **Step 2: Access Newsletter Manager**
Once signed in, scroll to the **Newsletter Section** (near the bottom of the homepage):
- Look for the **"Manage Newsletter"** button
- Click it to open the Newsletter Manager admin panel

### **Step 3: Access Email Template Designer**
From the Newsletter Manager:
- Look in the top-right corner for the **"Email Designer"** button (blue button with paint palette icon)
- Click to open the Email Template Designer

---

## 🎨 Email Template Designer Features

### **Preview Tab**
- **Desktop/Mobile Toggle**: Switch between desktop and mobile preview
- **Recipient Name**: Test how personalization looks with different names
- **Send Test Email**: Send test emails to yourself
  - 💡 **Pro Tip**: Use the `+` trick to test multiple times:
    - `youremail+test1@gmail.com`
    - `youremail+test2@gmail.com`
    - `youremail+newsletter@gmail.com`
    - All deliver to `youremail@gmail.com` but count as different addresses!

### **Edit HTML Tab**
- **Direct HTML Editing**: Edit the full email template code
- **Template Variables**: Use `{{name}}` for recipient's name
- **Save Changes**: Click "Save Template" to update the live template
- **Reset**: Click "Reset to Default" to restore the original template

### **What Happens After You Save**
When you click **"Save Template"**:
- Your custom template is saved to the database
- ALL new newsletter subscribers will receive YOUR custom welcome email
- Existing subscribers are not affected (only new signups)

---

## 📧 Newsletter Manager Features

### **Subscriber Management**
- View all subscribers with their details
- See subscription source (homepage, blog, etc.)
- Filter by active/inactive status
- Remove subscribers individually

### **Send Newsletter**
- Compose newsletter with subject and content
- Send to all active subscribers at once
- Track send success/failure rates

### **Export Data**
- Export all subscribers to CSV
- Includes email, name, source, date, and status

---

## 🔐 Security Notes

- Only **authenticated users** can access admin features
- Currently, anyone with an account can access these tools
- Consider implementing role-based access if you want to restrict further

---

## 🎯 Quick Access Path

```
Homepage → Sign In → Newsletter Section → "Manage Newsletter" → "Email Designer"
```

---

## 💡 Tips for Testing Emails

### Use Email Aliases (Instant!)
Instead of creating new email accounts, use these tricks:

**Gmail/Outlook (+addressing):**
```
yourname+test1@gmail.com
yourname+test2@gmail.com
yourname+final@gmail.com
```

**Gmail (dot trick):**
```
your.name@gmail.com
yourn.ame@gmail.com
y.o.u.r.n.a.m.e@gmail.com
```

All deliver to the same inbox but count as different emails! ✨

### Temporary Email Services
- [temp-mail.org](https://temp-mail.org)
- [10minutemail.com](https://10minutemail.com)
- [guerrillamail.com](https://guerrillamail.com)

---

## 🆘 Troubleshooting

### "I don't see the Manage Newsletter button"
- Make sure you're **signed in** (check footer for "Signed in as...")
- Scroll to the Newsletter section near the bottom of the homepage

### "Email Designer button is missing"
- Make sure you're in the Newsletter Manager
- Look in the top-right corner next to "Export CSV"

### "Test emails aren't sending"
- Check that your domain is verified in Resend: https://resend.com/domains
- See `DOMAIN_VERIFICATION_QUICK_START.md` for setup instructions
- Verify `RESEND_API_KEY` environment variable is set

### "My changes aren't showing up"
- Click **"Save Template"** after editing
- Send a new test email to see changes
- Old test emails won't update (they're already sent)

---

## 🎨 Customization Ideas

### Brand Your Email
- Update colors to match your brand
- Add your logo (use Unsplash URL or your hosted image)
- Customize the footer with your contact info
- Change button colors and styles

### Content Variations
- Seasonal themes (tropical for summer, cozy for winter)
- Industry-specific messaging
- A/B test different designs

### Template Variables
Currently supported:
- `{{name}}` - Recipient's name

Want more variables? Let me know what you need!

---

## 📞 Need Help?

If you run into issues or want to add features:
1. Check the troubleshooting section above
2. Review the email system docs in `/NEWSLETTER_SETUP.md`
3. Ask for help and I'll guide you through it!
