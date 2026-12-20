# Maison Aurelle: Luxury Salon Homepage

Single-page luxury hair salon website. Plain HTML, CSS and JavaScript, so no build step is needed.
GSAP and ScrollTrigger load from cdnjs. Fonts load from Google Fonts. Photos load from Unsplash.

## Files
- index.html (the whole homepage, SEO, Open Graph, BeautySalon JSON-LD)
- privacy.html (template privacy page, review before launch)
- css/style.css
- js/main.js
- assets/ (empty, put your own logo and photos here)

## Run locally
Double-click index.html, or from this folder run `python3 -m http.server 8000` and open http://localhost:8000

## Hosting
Upload the entire folder to any static host: Netlify (drag and drop), Vercel, Cloudflare Pages, GitHub Pages, or cPanel `public_html`.

## Replace before launch (search for these in index.html)
1. Brand name "Maison Aurelle" (a placeholder, replace everywhere including the JSON-LD)
2. Address, phone (`tel:+61000000000` and `(0X) XXXX XXXX`), email (`hello@example.com.au`)
3. Opening hours (contact section and JSON-LD)
4. Instagram links (`https://www.instagram.com/` and `@yoursalonhandle`)
5. Team names, bios and portraits
6. Testimonials (marked "Sample content", no star ratings until real reviews exist)
7. Gallery images: use the salon's own client work
8. `canonical` and `og:url` domain (example.com.au)
9. Google Maps: paste the iframe inside `<div class="map">`, replacing `.map__inner`
10. Privacy policy text

## Booking form
Validates input (Australian phone format, future dates) and opens the visitor's email app with the request pre-filled to `BOOKING_EMAIL` in js/main.js.
It does NOT confirm bookings. To connect a real system, replace the mailto block in js/main.js with a `fetch()` to Formspree, Netlify Forms or similar, or embed Fresha, Timely or Square Appointments.

## Images
All photos are Unsplash hotlinks. I could not verify each URL from the build environment, so open the page and confirm every image loads. Any broken image shows a champagne gradient instead of a broken icon. For production, download and self-host the images into assets/ and update the src paths.

## Accessibility and motion
Skip link, keyboard-operable lightbox (Esc and arrow keys), visible focus states, and `prefers-reduced-motion` support (animations and the loader are disabled).
