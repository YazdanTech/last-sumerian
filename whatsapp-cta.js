(function () {
  "use strict";

  var NUMBER = window.LS_CONFIG && window.LS_CONFIG.WHATSAPP_NUMBER;

  var MESSAGES = {
    partner: [
      "Hello Last Sumerian team,",
      "",
      "I am reaching out to explore a strategic partnership with your studio.",
      "",
      "Name:",
      "Company / Brand:",
      "Partnership type (brand, technology, creative, production, distribution):",
      "",
      "I would appreciate the opportunity to discuss this further. Thank you."
    ].join("\n"),

    sponsor: [
      "Hello Last Sumerian team,",
      "",
      "I am interested in sponsoring one of your productions.",
      "",
      "Name:",
      "Company / Brand:",
      "Sponsorship interest (episode, full season, exclusive series, presenting partner, brand integration):",
      "",
      "Please share your sponsorship packages and availability. Thank you."
    ].join("\n"),

    invest: [
      "Hello Last Sumerian team,",
      "",
      "I am interested in investment and co-production opportunities with your studio.",
      "",
      "Name:",
      "Company / Fund:",
      "Area of interest (film/series financing, IP development, co-production, studio collaboration):",
      "",
      "Please send over your investor information and current opportunities. Thank you."
    ].join("\n")
  };

  function buildUrl(type) {
    var text = MESSAGES[type];
    if (!NUMBER || !text) return null;
    return "https://wa.me/" + NUMBER + "?text=" + encodeURIComponent(text);
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-wa-type]");
    if (!button) return;

    var url = buildUrl(button.getAttribute("data-wa-type"));
    if (!url) return; // falls back to the button's normal href

    event.preventDefault();
    var win = window.open(url, "_blank", "noopener,noreferrer");
    if (!win) window.location.href = url; // popup blocked
  });
})();