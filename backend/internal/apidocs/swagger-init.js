// Starts Swagger UI on the description served by this API. It is a separate
// file, not an inline script, so the page needs no 'unsafe-inline' script.
window.onload = () => {
  window.ui = SwaggerUIBundle({
    url: "/openapi.yaml",
    dom_id: "#swagger-ui",
    presets: [SwaggerUIBundle.presets.apis],
    layout: "BaseLayout",
    tryItOutEnabled: true,
  });
};
