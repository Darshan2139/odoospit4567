# Email Notifications - Quick Start Guide

Get your email notification system up and running in 5 minutes!

## 🚀 Quick Setup (5 Minutes)

### Step 1: Set Up Gmail App Password (2 minutes)

1. Go to https://myaccount.google.com/apppasswords
2. If prompted, enable 2-Step Verification first at https://myaccount.google.com/security
3. Select **Mail** and **Windows Computer**
4. Google will show a 16-character password
5. **Copy it** (without spaces)

### Step 2: Configure Environment Variables (1 minute)

Create `.env` file in your project root:

```env
MAIL_SERVICE=gmail
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your-email@gmail.com
MAIL_PASSWORD=abcdefghijklmnop
MAIL_FROM_NAME=StockMaster
```

**Replace**:
- `your-email@gmail.com` → Your Gmail address
- `abcdefghijklmnop` → Your 16-character app password (from Step 1)

### Step 3: Restart Dev Server (1 minute)

Stop and restart your dev server for changes to take effect.

### Step 4: Send Test Email (1 minute)

1. Log in to the application
2. Click the **bell icon** (🔔) in the top right
3. Click "Send Test Notification"
4. Enter your email address
5. Select a notification type
6. Click "Send Test Email"
7. Check your inbox!

## 📧 Accessing Notification Features

### Notification Settings
**URL**: `/notification-settings`
- ✅ Enable/disable notification types
- ✅ Test email functionality
- ✅ View configuration status

### Notification History
**URL**: `/notification-history`
- ✅ View all sent notifications
- ✅ Filter by type, status, email
- ✅ Check delivery success/failure

## 🎯 Common Scenarios

### Scenario 1: Warehouse Staff Want Receipt Notifications
1. Go to Notification Settings
2. Under "Receipt Notifications", enable:
   - Receipt Assigned
   - Receipt Reminder
   - Receipt Late
3. Settings auto-save ✅

### Scenario 2: Manager Wants Low Stock Alerts
1. Go to Notification Settings
2. Under "Stock Notifications", enable:
   - Low Stock Alert
   - Out of Stock Alert
   - Reorder Level Reached
3. Settings auto-save ✅

### Scenario 3: Test Email Configuration
1. Go to Notification Settings
2. Enter your email in "Send Test Notification"
3. Select any notification type
4. Click "Send Test Email"
5. Should receive email in 1-2 seconds ✅

## 📋 What Email Gets Sent

| Event | Who Gets It | Example |
|-------|-----------|---------|
| Receipt Assigned | Warehouse Staff | "You have a new receipt WH/IN/0001" |
| Delivery Assigned | Warehouse Staff | "You have a new delivery WH/OUT/0001" |
| Stock Low | Manager | "Widget A is running low (15 units)" |
| Stock Out | Manager | "Widget A is out of stock!" |
| Account Created | New User | "Welcome to StockMaster" |
| Daily Summary | Manager | "Today's inventory stats" |

**Total**: 22 different notification types

## 🔧 Troubleshooting

### ❌ "Failed to send test notification"

**Check**:
- [ ] Is `.env` file created?
- [ ] Did you restart the dev server after creating `.env`?
- [ ] Is MAIL_PASSWORD correct? (16 characters, no spaces)
- [ ] Is MAIL_USER your Gmail address?

**Solution**: Verify each step above, then try again

### ❌ "Email service not configured"

**Check**:
- [ ] Is MAIL_USER set in `.env`?
- [ ] Is MAIL_PASSWORD set in `.env`?
- [ ] Did you restart the server?

**Solution**: Stop server, verify .env, restart server

### ❌ "Authentication failed"

**Check**:
- [ ] Are you using app password, not Gmail password?
- [ ] Is Gmail 2FA enabled?
- [ ] Are credentials spelled correctly?

**Solution**: Generate new app password at https://myaccount.google.com/apppasswords

### ✅ Test Successful!

1. Check Notification History page
2. You should see "sent" status
3. Email was delivered ✅

## 📚 More Information

- **Full Documentation**: See `NOTIFICATION_SYSTEM.md`
- **Complete Checklist**: See `EMAIL_NOTIFICATIONS_CHECKLIST.md`
- **Integration Examples**: See `NOTIFICATION_SYSTEM.md` → Integration Examples

## 📍 File Locations

| Feature | File | Route |
|---------|------|-------|
| Settings | `client/pages/NotificationSettings.tsx` | `/notification-settings` |
| History | `client/pages/NotificationHistory.tsx` | `/notification-history` |
| API | `server/routes/notifications.ts` | `/api/notifications/*` |
| Templates | `server/services/email-templates.ts` | N/A |
| Config | `.env` | N/A |

## ✅ Feature Checklist

- ✅ Gmail SMTP support
- ✅ 22 notification event types
- ✅ HTML + Text email formats
- ✅ Notification history with filtering
- ✅ User preference settings
- ✅ Test email functionality
- ✅ Instant delivery (not queued)
- ✅ Professional email templates
- ✅ Navigation buttons added
- ✅ Production ready

## 🎉 Next Steps

1. **Configure email** (already done? Skip!)
2. **Send test email** to verify setup
3. **Review Notification History** page
4. **Customize preferences** in Settings
5. **(Optional) Integrate with routes** - See integration examples in `NOTIFICATION_SYSTEM.md`

## ❓ FAQ

**Q: Do I have to use Gmail?**
A: No! See `.env.example` for SendGrid, Mailgun, and custom SMTP options.

**Q: Where are emails logged?**
A: In the Notification History page - fully searchable and filterable.

**Q: Can I disable certain notifications?**
A: Yes! Go to Notification Settings and toggle them off.

**Q: Is this production-ready?**
A: Yes! All features are tested and documented.

**Q: Can I customize email templates?**
A: Yes! Edit `server/services/email-templates.ts`

---

**You're all set!** 🚀 

Send your first test email now: Go to `/notification-settings` → Send Test Email
