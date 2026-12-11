// Package apidocs serves the OpenAPI description of the API and an
// interactive Swagger UI page for it.
package apidocs

import (
	"embed"
	"log"
	"net/http"
)

//go:embed openapi.yaml docs.html swagger-init.js
var files embed.FS

// docsContentSecurityPolicy lets the documentation page load Swagger UI from
// the CDN and call this same server, and nothing else. The API's usual policy
// forbids all of it, so only the page of the documentation replaces it.
// Swagger UI sets inline styles, hence 'unsafe-inline' for styles only.
const docsContentSecurityPolicy = "default-src 'none'; " +
	"script-src 'self' https://cdn.jsdelivr.net; " +
	"style-src 'self' https://cdn.jsdelivr.net 'unsafe-inline'; " +
	"img-src 'self' data:; " +
	"font-src 'self' https://cdn.jsdelivr.net data:; " +
	"connect-src 'self'; " +
	"base-uri 'none'; " +
	"frame-ancestors 'none'"

// Spec returns the OpenAPI description.
func Spec() []byte {
	return read("openapi.yaml")
}

// Register adds GET /openapi.yaml, the description itself, and GET /docs,
// the Swagger UI page that reads it.
func Register(mux *http.ServeMux) {
	mux.HandleFunc("GET /openapi.yaml", serve("openapi.yaml", "application/yaml", ""))
	mux.HandleFunc("GET /docs", serve("docs.html", "text/html; charset=utf-8", docsContentSecurityPolicy))
	mux.HandleFunc("GET /docs/swagger-init.js", serve("swagger-init.js", "text/javascript; charset=utf-8", ""))
}

// serve answers with an embedded file. A non-empty contentSecurityPolicy
// replaces the one the API sets on every response.
func serve(name string, contentType string, contentSecurityPolicy string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", contentType)

		if contentSecurityPolicy != "" {
			w.Header().Set("Content-Security-Policy", contentSecurityPolicy)
		}

		if _, err := w.Write(read(name)); err != nil {
			log.Printf("failed to write %s: %v", r.URL.Path, err)
		}
	}
}

// read returns an embedded file. The files are part of the binary, so a
// missing one is a programming error found by the tests.
func read(name string) []byte {
	data, err := files.ReadFile(name)
	if err != nil {
		panic("apidocs: missing embedded file " + name)
	}

	return data
}
