import os
from typing import Optional, Tuple

from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from rest_framework.authentication import BaseAuthentication, get_authorization_header
from rest_framework.exceptions import AuthenticationFailed


def _load_pyjwt():
    try:
        import jwt  # PyJWT
        from jwt import PyJWKClient
        return jwt, PyJWKClient
    except Exception as exc:  # pragma: no cover
        raise AuthenticationFailed(
            _("JWT validation unavailable. Please install PyJWT: pip install PyJWT")
        ) from exc


class Auth0JWTAuthentication(BaseAuthentication):
    """
    Validates Auth0 access tokens from the Authorization: Bearer header.

    Required env (RiskHub_API/.env):
    - AUTH0_DOMAIN: your-tenant.eu.auth0.com (no protocol)
    - AUTH0_AUDIENCE: API identifier (aud)
    Optional:
    - AUTH0_ISSUER: Override expected issuer (defaults to https://{AUTH0_DOMAIN}/)
    - AUTH0_JWKS_URL: Override JWKS URL (defaults to https://{AUTH0_DOMAIN}/.well-known/jwks.json)
    """

    www_authenticate_realm = 'api'

    def authenticate(self, request) -> Optional[Tuple[object, str]]:
        auth = get_authorization_header(request).split()
        if not auth or auth[0].lower() != b'bearer':
            return None

        if len(auth) == 1:
            raise AuthenticationFailed(_("Invalid Authorization header. No credentials provided."))
        elif len(auth) > 2:
            raise AuthenticationFailed(_("Invalid Authorization header."))

        token = auth[1].decode('utf-8')

        domain = os.getenv('AUTH0_DOMAIN')
        audience = os.getenv('AUTH0_AUDIENCE')
        if not domain or not audience:
            raise AuthenticationFailed(_("Server auth misconfiguration. AUTH0_DOMAIN and AUTH0_AUDIENCE are required."))

        issuer = os.getenv('AUTH0_ISSUER') or f"https://{domain}/"
        jwks_url = os.getenv('AUTH0_JWKS_URL') or f"https://{domain}/.well-known/jwks.json"

        jwt, PyJWKClient = _load_pyjwt()

        try:
            jwk_client = PyJWKClient(jwks_url)
            signing_key = jwk_client.get_signing_key_from_jwt(token)
            decoded = jwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256"],
                audience=audience,
                issuer=issuer,
                options={
                    'verify_exp': True,
                    'verify_aud': True,
                    'verify_signature': True,
                },
            )
        except Exception as exc:
            raise AuthenticationFailed(_("Invalid or expired token.")) from exc

        User = get_user_model()
        username = (
            decoded.get('email')
            or decoded.get('preferred_username')
            or decoded.get('upn')
            or decoded.get('sub')
        )

        if not username:
            raise AuthenticationFailed(_("Token missing subject/username claims."))

        user, _ = User.objects.get_or_create(username=username, defaults={'email': decoded.get('email', '')})

        request.auth = decoded
        return user, token

    def authenticate_header(self, request) -> str:
        return 'Bearer realm="%s"' % self.www_authenticate_realm

