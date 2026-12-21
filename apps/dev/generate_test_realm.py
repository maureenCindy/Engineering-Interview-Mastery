#!/usr/bin/env python3
"""Generate a disposable loopback Keycloak realm. Never commit generated credentials."""
import json
import os
import sys
import uuid

users = []
for suffix, name in (("a", "Alex"), ("b", "Jordan")):
    password = os.environ["EIM_TEST_PASSWORD_" + suffix.upper()]
    if len(password) < 12:
        raise SystemExit("Use a synthetic test password of at least 12 characters")
    users.append({"id": str(uuid.uuid5(uuid.NAMESPACE_URL, "https://example.invalid/eim-test/learner-" + suffix)), "username": "learner-" + suffix, "enabled": True, "firstName": name,
                  "lastName": "Test", "email": f"learner-{suffix}@example.invalid",
                  "emailVerified": True, "credentials": [{"type": "password", "value": password, "temporary": False}]})
print(json.dumps({"realm": "eim-test", "enabled": True, "registrationAllowed": False,
                  "resetPasswordAllowed": False, "sslRequired": "none",
                  "clients": [{"clientId": "eim-web", "enabled": True, "protocol": "openid-connect",
                               "publicClient": True, "standardFlowEnabled": True, "directAccessGrantsEnabled": False,
                               "redirectUris": ["http://127.0.0.1:5173/login/oauth2/code/learning",
                                                "http://127.0.0.1:4173/login/oauth2/code/learning"],
                               "attributes": {"pkce.code.challenge.method": "S256"},
                               "webOrigins": []}], "users": users}, indent=2))
