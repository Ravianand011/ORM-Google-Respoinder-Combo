# Google Business Profile API - Free Setup Guide

This guide will let you fetch real Google reviews for free, forever.

---

## Step 1: Go to Google Cloud Console

1. Open: https://console.cloud.google.com/apis/dashboard
2. Login with your Google account
3. Click **"Create Project"**
4. Name: `Innobuzz Reviews`
5. Click **"Create"**

---

## Step 2: Enable the API

1. Find **"Enable APIs and Services"** (blue button)
2. Search: **"My Business API"**
3. Click on **"My Business API"**
4. Click **"Enable"**

---

## Step 3: Configure OAuth Consent

1. Go to: https://console.cloud.google.com/apis/credentials/consent
2. Select: **"External"**
3. Click **"Create"**

4. Fill in:
   - **App name:** `Innobuzz Reviews`
   - **User support email:** Your Google email
   - **Developer email:** Your Google email

5. Click **"Save and Continue"**
6. Click **"Skip"** on scopes
7. Click **"Skip"** on test users

---

## Step 4: Create OAuth Credentials

1. Go to: https://console.cloud.google.com/apis/credentials
2. Click **"Create Credentials"**
3. Select **"OAuth client ID"**

4. Configure:
   - **Application type:** `Web application`
   - **Name:** `Innobuzz Web Client`

5. Under **"Authorized redirect URIs"**, add:
   ```
   http://localhost:3000/api/auth/google/callback
   ```

6. Click **"Create"**

7. Copy these from the popup:
   - **Client ID** (looks like: `123456789-abc.apps.googleusercontent.com`)
   - **Client Secret** (looks like: `GOCSPX-xxxxxxxx`)

---

## Step 5: Send Me the Credentials

Give me:
- **Client ID:** 
- **Client Secret:**

I'll configure them in your backend in 1 minute!

---

## Done!

Once you give me the credentials, your app will automatically fetch real Google reviews every time you click "Sync Now".

The API is completely FREE with no monthly limits.