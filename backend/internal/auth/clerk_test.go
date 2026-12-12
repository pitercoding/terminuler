package auth

import (
	"crypto/rand"
	"crypto/rsa"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	clerk "github.com/clerk/clerk-sdk-go/v2"
	jose "github.com/go-jose/go-jose/v4"
	"github.com/go-jose/go-jose/v4/jwt"
)

const testKeyID = "test-key"

// newTokenSigner stands in for Clerk: it serves the public key the middleware
// downloads and returns a function that signs session tokens with the private
// one.
func newTokenSigner(t *testing.T) func(issuedAt, expiry time.Time) string {
	t.Helper()

	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		_ = json.NewEncoder(w).Encode(jose.JSONWebKeySet{Keys: []jose.JSONWebKey{
			{Key: &key.PublicKey, KeyID: testKeyID, Algorithm: string(jose.RS256), Use: "sig"},
		}})
	}))
	t.Cleanup(server.Close)

	previous := clerk.GetBackend()
	clerk.SetBackend(clerk.NewBackend(&clerk.BackendConfig{
		URL: &server.URL,
		Key: clerk.String("sk_test_unit"),
	}))
	t.Cleanup(func() { clerk.SetBackend(previous) })

	signer, err := jose.NewSigner(
		jose.SigningKey{Algorithm: jose.RS256, Key: key},
		(&jose.SignerOptions{}).WithHeader("kid", testKeyID),
	)
	if err != nil {
		t.Fatal(err)
	}

	return func(issuedAt, expiry time.Time) string {
		token, err := jwt.Signed(signer).Claims(jwt.Claims{
			Issuer:   "https://unit-test.clerk.accounts.dev",
			Subject:  "user_admin",
			IssuedAt: jwt.NewNumericDate(issuedAt),
			Expiry:   jwt.NewNumericDate(expiry),
		}).Serialize()
		if err != nil {
			t.Fatal(err)
		}

		return token
	}
}

func TestMiddleware_ClockSkew(t *testing.T) {
	sign := newTokenSigner(t)

	handler := Middleware(
		func(w http.ResponseWriter, status int, _ string) { w.WriteHeader(status) },
		http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if _, ok := UserID(r); !ok {
				w.WriteHeader(http.StatusUnauthorized)
			}
		}),
	)

	now := time.Now()

	tests := []struct {
		name     string
		issuedAt time.Time
		expiry   time.Time
		want     int
	}{
		{"valid token", now, now.Add(time.Minute), http.StatusOK},
		{"server clock slightly behind", now.Add(3 * time.Second), now.Add(time.Minute), http.StatusOK},
		{"issued far in the future", now.Add(time.Minute), now.Add(2 * time.Minute), http.StatusUnauthorized},
		{"expired", now.Add(-2 * time.Minute), now.Add(-time.Minute), http.StatusUnauthorized},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(http.MethodGet, "/admin", nil)
			request.Header.Set("Authorization", "Bearer "+sign(test.issuedAt, test.expiry))
			response := httptest.NewRecorder()

			handler.ServeHTTP(response, request)

			if response.Code != test.want {
				t.Errorf("status = %d, want %d", response.Code, test.want)
			}
		})
	}
}
