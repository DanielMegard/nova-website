/* ==========================================================================
   NOVA Signature Auto Detailing — config.js
   SINGLE SOURCE OF TRUTH for contact details + booking behavior.
   Edit here only. app.js hydrates the page from this object.

   ▶ TO TURN ON ONLINE BOOKING (when the Urable subscription is live):
       1. Set  booking.enabled = true
       2. Paste the real Urable booking URL into  booking.url
       3. (optional) change booking.label
     Every "Book" button on the site (any element with  data-book ) will then
     open that URL in a new tab. Until then, those buttons route customers to
     the call/text section — no fake forms, no dead links.
     Direct call / text / email links keep working in BOTH modes.
   ========================================================================== */
window.NOVA_CONFIG = {
  name: "NOVA Signature Auto Detailing",
  phoneDisplay: "(980) 888-5780",
  phoneHref: "tel:+19808885780",
  smsHref: "sms:+19808885780",
  smsBody: "Hi NOVA — I'd like to book a detail. My vehicle is a ",
  email: "daymond@nova-cardetailing.com",

  booking: {
    enabled: false,                 // ← flip to true when Urable is ready
    url: "",                        // ← paste the Urable booking link here
    label: "Book online",           // button text once online booking is live
    labelOffline: "Book a detail",  // button text while booking is by phone
    anchor: "/#book"       // where "Book" scrolls/sends when offline
  },

  social: {
    google: "https://share.google/je8Pb3D8CrCiDU9YM",
    instagram: "https://www.instagram.com/novacardetailing/",
    facebook: "https://www.facebook.com/novacardetails/",
    linkedin: "https://www.linkedin.com/in/daymond-turner-2a64a6168"
  }
};
