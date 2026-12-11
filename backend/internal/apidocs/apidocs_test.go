package apidocs

import (
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"

	"gopkg.in/yaml.v3"
)

func newMux() *http.ServeMux {
	mux := http.NewServeMux()

	Register(mux)

	return mux
}

func get(mux *http.ServeMux, path string) *httptest.ResponseRecorder {
	recorder := httptest.NewRecorder()

	mux.ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, path, nil))

	return recorder
}

func TestSpec_IsOpenAPI31WithEveryReferenceDefined(t *testing.T) {
	var spec struct {
		OpenAPI string         `yaml:"openapi"`
		Paths   map[string]any `yaml:"paths"`
	}

	if err := yaml.Unmarshal(Spec(), &spec); err != nil {
		t.Fatalf("spec is not valid YAML: %v", err)
	}

	if !strings.HasPrefix(spec.OpenAPI, "3.1") {
		t.Errorf("openapi = %q, want 3.1.x", spec.OpenAPI)
	}

	if len(spec.Paths) == 0 {
		t.Error("spec describes no paths")
	}

	var document map[string]any

	if err := yaml.Unmarshal(Spec(), &document); err != nil {
		t.Fatal(err)
	}

	// Every "#/components/..." reference must point to something defined.
	for _, match := range regexp.MustCompile(`\$ref: "#/([^"]+)"`).FindAllStringSubmatch(string(Spec()), -1) {
		node := any(document)

		for _, key := range strings.Split(match[1], "/") {
			object, ok := node.(map[string]any)
			if !ok {
				t.Fatalf("reference #/%s does not resolve", match[1])
			}

			if node, ok = object[key]; !ok {
				t.Fatalf("reference #/%s does not resolve", match[1])
			}
		}
	}
}

func TestRegister_ServesTheSpecAndTheDocsPage(t *testing.T) {
	mux := newMux()

	tests := []struct {
		path        string
		contentType string
		contains    string
	}{
		{"/openapi.yaml", "application/yaml", "openapi: 3.1"},
		{"/docs", "text/html; charset=utf-8", "swagger-ui"},
		{"/docs/swagger-init.js", "text/javascript; charset=utf-8", "/openapi.yaml"},
	}

	for _, test := range tests {
		t.Run(test.path, func(t *testing.T) {
			response := get(mux, test.path)

			if response.Code != http.StatusOK {
				t.Fatalf("status = %d, want 200", response.Code)
			}

			if got := response.Header().Get("Content-Type"); got != test.contentType {
				t.Errorf("Content-Type = %q, want %q", got, test.contentType)
			}

			if !strings.Contains(response.Body.String(), test.contains) {
				t.Errorf("body does not contain %q", test.contains)
			}
		})
	}
}

func TestRegister_OnlyTheDocsPageRelaxesTheContentSecurityPolicy(t *testing.T) {
	mux := newMux()

	policy := get(mux, "/docs").Header().Get("Content-Security-Policy")

	if !strings.Contains(policy, "https://cdn.jsdelivr.net") {
		t.Errorf("docs policy %q does not allow the CDN", policy)
	}

	for _, path := range []string{"/openapi.yaml", "/docs/swagger-init.js"} {
		if got := get(mux, path).Header().Get("Content-Security-Policy"); got != "" {
			t.Errorf("%s sets its own policy %q", path, got)
		}
	}
}

func TestDocsPage_ChecksEveryCDNFileWithIntegrity(t *testing.T) {
	page := get(newMux(), "/docs").Body.String()

	tags := regexp.MustCompile(`(?s)<(?:link|script)[^>]*https://[^>]*>`).FindAllString(page, -1)

	if len(tags) == 0 {
		t.Fatal("page loads nothing from the CDN")
	}

	for _, tag := range tags {
		if !strings.Contains(tag, `integrity="sha384-`) {
			t.Errorf("tag has no integrity hash: %s", tag)
		}
	}
}
