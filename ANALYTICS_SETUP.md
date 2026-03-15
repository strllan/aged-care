# Analytics Setup Checklist

The website is prepared for:
- Google Analytics 4
- Microsoft Clarity
- Cloudflare Web Analytics
- Contact form and primary CTA event tracking

## 1. Create Your IDs

### GA4
1. Go to [Google Analytics](https://analytics.google.com/).
2. Create or open your GA4 property.
3. Open `Admin -> Data streams -> Web`.
4. Copy the Measurement ID. It looks like `G-XXXXXXXXXX`.

### Microsoft Clarity
1. Go to [Microsoft Clarity](https://clarity.microsoft.com/).
2. Create a project for your We Care site.
3. Copy the project ID from the install screen.

### Cloudflare Web Analytics
1. Open your Cloudflare dashboard.
2. Create a Web Analytics token for the website.
3. Copy the token.

## 2. Add Them To One File

Paste the values into:

`/Users/liam/Desktop/ARC downloads/pics/aged-care/analytics-config.js`

## 3. Submit The Sitemap

If you publish to GitHub Pages first, submit:

`https://strllan.github.io/aged-care/sitemap.xml`

If you later add a custom domain, update:
- `robots.txt`
- `sitemap.xml`
- page canonicals and Open Graph URLs

## 4. Confirm Tracking

Test these actions after publishing:
- click the phone number
- click the email address
- click a main CTA button
- submit the enquiry form
