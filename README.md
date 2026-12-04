# Yousef Sharshira — Personal portfolio

## Open locally
Extract the ZIP and double-click `index.html`. Keep `style.css`, `script.js` and `assets/` in the same directory. No framework, installation or build step is required. Google Fonts load when internet access is available; fallback fonts work offline. The standalone preview has the same code and embedded images.

## Customize before publishing
- **Project images:** replace the `.project-cover` content in `index.html` with real screenshots or cover images. The current graphics are clearly labeled concept covers, not actual UI screenshots. Put screenshots in `assets/images/` and use an `<img>` with descriptive alt text. For example, use `<img src="assets/images/project-wasla.webp" alt="Wasla app interface screens" style="width:100%;height:100%;object-fit:contain">`.
- **Project links and Behance:** replace the relevant `href="#contact"` with your actual URL and remove `data-pending`. For external links, add `target="_blank" rel="noopener noreferrer"` if desired.
- **CV:** put your real PDF inside `assets/`, set the CV link `href="assets/cv.pdf"`, add `download`, and remove `data-pending`.
- **Stats:** edit both the text and `data-count` on `.stat-number`. The site says 3 featured projects rather than 3 completed projects, because completion status was not established. Verify certifications and dates before publishing.
- **Personal images and logo:** replace the image files or update the paths in HTML and CSS. Uploaded graphics were cropped to transparent bounds and optimized as WebP without regenerating the portrait.
- **Feedback:** remove the `hidden` attribute from the Feedback section only when you have authentic testimonials.
- **Contact form:** currently uses browser validation and opens a mailto draft. It does not send or store anything automatically. For direct submissions, integrate a real form service or backend and update the form note and JS submit handler.
- **Theme and styles:** brand tokens are defined at the top of `style.css`. The default is light mode, with a dark toggle saved in localStorage when permitted by the browser.

## Verification
JavaScript syntax checked with Node. Chromium inline rendering tested at 1440, 768, 390 and 320 pixels, with remote fonts omitted to verify the fallback layout. No horizontal page overflow or JS page errors in those checks; theme toggle, mobile navigation, service selection, pricing prefill and placeholder notices exercised. The sandbox blocked direct file and local HTTP navigation, so persistence across reloads, remote font loading and launching an external email app were not end-to-end verified here.

## Motion settings
The animation system uses CSS and the existing vanilla JavaScript; no animation library is required. The hero introduces the slogan, portrait and supporting content in under one second. Cards reveal once as they enter the viewport. Hover motion is restricted to fine-pointer devices. The decorative ticker moves once and stops. Reduced-motion preferences disable decorative motion. Adjust the tokens and keyframes in section 10 of `style.css`; the card stagger is in `script.js`.
