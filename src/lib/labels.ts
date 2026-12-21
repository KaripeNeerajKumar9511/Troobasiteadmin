export function humanize(key: string): string {
  const special: Record<string, string> = {
    h1: "Heading",
    seo: "Search listing",
    ogTitle: "Social title",
    ogDescription: "Social description",
    ogUrl: "Social URL",
    canonical: "Page URL",
    formTitle: "Form heading",
    formSubtitle: "Form help text",
    nextHeading: "Steps heading",
    submitLabel: "Submit button",
    submittingLabel: "Submitting label",
    successMessage: "Success message",
    loginHref: "Login link",
    loginLabel: "Login link text",
    loginHtml: "Login prompt",
    privacyNote: "Privacy note",
    problemHint: "Hint under problem",
    stepTitles: "Form step names",
    backLabel: "Back button",
    nextLabel: "Next button",
    metricsOptional: "Optional note",
    prioritiesHint: "Priorities hint",
    relatedHeading: "Related articles heading",
    listingName: "Listing name",
    emptyMessage: "Empty message",
    kicker: "Small label",
    namePlaceholder: "Name placeholder",
    emailPlaceholder: "Email placeholder",
    infoLabel: "Info heading",
    infoItems: "Info list",
    nameError: "Name error",
    emailError: "Email error",
    subscribeError: "Subscribe error",
    successNew: "New subscriber message",
    successAlready: "Already subscribed message",
    successBack: "Welcome back message",
    loadingHeading: "Loading heading",
    successHeading: "Success heading",
    errorHeading: "Error heading",
    loadingMessage: "Loading message",
    missingToken: "Missing link message",
    successCta: "Success button",
    errorCta: "Error button",
    successHref: "Success link",
    errorHref: "Error link",
    photo_url: "Photo",
    image_url: "Image",
    image_alt: "Image description",
    logo_url: "Logo",
    googleFontsHref: "Google Fonts link",
    fontSans: "Main font",
    fontMono: "Mono font",
    siteTitle: "Site title",
    siteDescription: "Site description",
    ogImage: "Social image",
    mobileLabel: "Mobile label",
  };
  if (special[key]) return special[key];
  return key
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

export function isHtmlKey(key: string): boolean {
  const k = key.toLowerCase();
  return (
    k.endsWith("_html") ||
    k === "html" ||
    k === "html_blocks" ||
    k === "main_html" ||
    k === "icon_html" ||
    k === "figure_html" ||
    k.includes("svg")
  );
}

export function isHiddenKey(key: string): boolean {
  return key === "key" || key === "current" || key === "is_active" || key === "id";
}

export function isImageKey(key: string): boolean {
  const k = key.toLowerCase();
  return (
    k === "photo_url" ||
    k === "image_url" ||
    k === "logo_url" ||
    k === "ogimage"
  );
}
