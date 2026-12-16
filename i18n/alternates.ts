// The locale proxy no longer adds Link headers to prerendered pages.
export function alternates(path = "") {
  const origin = "https://georgeluo.dev";
  return {
    languages: {
      en: `${origin}/en${path}`,
      zh: `${origin}/zh${path}`,
      "x-default": `${origin}${path || "/"}`,
    },
  };
}
