# ReplyIQ Static Website Edit Guide

This folder contains a complete static marketing website for ReplyIQ.

Files:

- `index.html`: Main landing page
- `blog.html`: Blog listing page
- `css/style.css`: All styling in one file
- `js/main.js`: Navbar, FAQ, pricing toggle, counters, and form behavior
- `images/`: Placeholder folder for future images

## 1. What to change first

To personalize the site quickly, update these items first:

- Main headline and hero paragraph in `index.html`
- Pricing numbers in the Pricing section of `index.html`
- Testimonial names and quotes in `index.html`
- Contact email `hello@replyiq.click` everywhere it appears
- Login URL `https://replyiq.click/login` if your app path changes
- Brand colors at the top of `css/style.css`

## 2. Easy color changes

Open `css/style.css` and edit the variables at the top:

```css
:root {
  --primary: #4f80ff;
  --primary-dark: #3f6dee;
  --accent: #20d9a0;
}
```

Changing these updates buttons, highlights, badges, and links across the site.

## 3. How pricing works

In `index.html`, pricing is controlled by `data-monthly` and `data-annual` attributes.

Example:

```html
<span class="price" data-monthly="₹2,499/month" data-annual="₹1,999/month">₹2,499/month</span>
```

To change pricing:

1. Update the visible text
2. Update `data-monthly`
3. Update `data-annual`
4. Update the billing note below it if needed

## 4. Contact form setup with Formspree

The form currently uses a placeholder action:

```html
action="https://formspree.io/f/YOURCODE"
```

To activate it:

1. Create a free form in [Formspree](https://formspree.io/)
2. Copy your form endpoint
3. Replace `YOURCODE` in `index.html`

Once done, the form will submit live.

## 5. Add Google Analytics 4

Add your GA4 tracking script inside the `<head>` of both:

- `index.html`
- `blog.html`

Paste it just before `</head>`.

Example:

```html
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

## 6. Deploy to Netlify

Fastest method:

1. Open [Netlify](https://netlify.com/)
2. Log in or sign up
3. Drag the entire `webpage` folder into Netlify's deploy area
4. Netlify will publish the site instantly

No build command is needed because this is plain HTML, CSS, and JS.

## 7. Connect the custom domain `replyiq.click`

In Netlify:

1. Open your site dashboard
2. Go to `Domain settings`
3. Click `Add custom domain`
4. Enter `replyiq.click`
5. Follow Netlify's DNS instructions

Usually you will:

- point the root domain to Netlify using A records, or
- change nameservers to Netlify DNS

If you also want `www.replyiq.click`, add that as a second domain and set your preferred primary domain.

## 8. Add real images later

This design currently uses CSS placeholders and mockup cards.

If you want to add real images later:

1. Put image files into `images/`
2. Replace placeholder blocks in `index.html` or `blog.html` with `<img>` tags
3. Add `loading="lazy"` and `alt` text

Example:

```html
<img src="images/dashboard.jpg" alt="ReplyIQ dashboard preview" loading="lazy" />
```

## 9. If you want to edit text safely

Each major section in `index.html` has a large comment block that says `EASY EDIT GUIDE`.

Use those comments to find:

- Hero text
- Stats
- Features
- Testimonials
- Pricing
- FAQ
- Footer links

## 10. Local preview

To preview the site locally:

1. Open the `webpage` folder
2. Double-click `index.html`

If your browser blocks some features from local file mode, use any simple static server or drag the folder into Netlify for a live preview.
