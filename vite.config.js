export default {
  base: './',
  build: { assetsInlineLimit: 150000, modulePreload: false },
  plugins: [
    {
      name: 'offline-first-policy',
      apply: 'build',
      transformIndexHtml(html) {
        // Only same-origin, static code and packaged fonts. No remote API.
        const policy =
          "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'";
        return html.replace(
          '<head>',
          '<head><meta http-equiv="Content-Security-Policy" content="' + policy + '">',
        );
      },
    },
  ],
};
