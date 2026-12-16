(function () {
  "use strict";

  var NUMBER = window.LS_CONFIG && window.LS_CONFIG.WHATSAPP_NUMBER;

  // Builds a standard professional message.
  function msg(intro, fields, closing) {
    return ["Hello Last Sumerian team,", "", intro, ""]
      .concat(fields, ["", closing]).join("\n");
  }

  var SERVICE_FIELDS = ["Name:", "Company / Studio (if any):", "Project overview:", "Timeline:", "Budget range:"];
  var BUSINESS_FIELDS = ["Name:", "Company / Brand:"];

  var MESSAGES = {
    // ---- Collaboration section ----
    partner: msg(
      "I am reaching out to explore a strategic partnership with your studio.",
      BUSINESS_FIELDS.concat("Partnership type (brand, technology, creative, production, distribution):"),
      "I would appreciate the opportunity to discuss this further. Thank you."
    ),
    sponsor: msg(
      "I am interested in sponsoring one of your productions.",
      BUSINESS_FIELDS.concat("Sponsorship interest (episode, full season, exclusive series, presenting partner, brand integration):"),
      "Please share your sponsorship packages and availability. Thank you."
    ),
    invest: msg(
      "I am interested in investment and co-production opportunities with your studio.",
      ["Name:", "Company / Fund:", "Area of interest (financing, IP development, co-production, studio collaboration):"],
      "Please send over your investor information and current opportunities. Thank you."
    ),

    // ---- Services section ----
    "worldbuilding": msg(
      "I would like to discuss a Worldbuilding project: civilizations, environments, cultures, and histories for an original world.",
      SERVICE_FIELDS,
      "Please let me know the next steps and your availability for a consultation. Thank you."
    ),
    "character-design": msg(
      "I would like to discuss a Character Design & Development project.",
      SERVICE_FIELDS,
      "Please let me know the next steps and your availability for a consultation. Thank you."
    ),
    "original-ip": msg(
      "I would like to discuss developing an Original IP for film, television, or digital entertainment.",
      SERVICE_FIELDS,
      "Please let me know the next steps and your availability for a consultation. Thank you."
    ),
    "story-development": msg(
      "I would like to discuss a Story & Narrative Development project.",
      SERVICE_FIELDS,
      "Please let me know the next steps and your availability for a consultation. Thank you."
    ),
    "visual-development": msg(
      "I would like to discuss a Visual Development & Concept Art project.",
      SERVICE_FIELDS,
      "Please let me know the next steps and your availability for a consultation. Thank you."
    ),
    "previs": msg(
      "I would like to discuss a Previsualization & Cinematic Design project.",
      SERVICE_FIELDS,
      "Please let me know the next steps and your availability for a consultation. Thank you."
    ),
    "ai-production": msg(
      "I would like to discuss an AI Cinematic Production project: film, series, trailer, or branded entertainment.",
      SERVICE_FIELDS,
      "Please let me know the next steps and your availability for a consultation. Thank you."
    )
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
