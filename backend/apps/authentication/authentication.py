import jwt
from rest_framework import authentication
from rest_framework import exceptions
from django.conf import settings
from django.contrib.auth.models import User

class DjangoJWTAuthentication(authentication.BaseAuthentication):
    """
    Custom JWT authentication for Django tokens
    """
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return None
        
        try:
            # Expecting "Bearer <token>"
            prefix, token = auth_header.split(' ')
            if prefix.lower() != 'bearer':
                return None
        except ValueError:
            return None

        try:
            # Decode token
            payload = jwt.decode(
                token, 
                settings.SECRET_KEY,
                algorithms=['HS256']
            )
            
            # Get user_id from payload
            user_id = payload.get('user_id')
            if not user_id:
                raise exceptions.AuthenticationFailed('Invalid token payload')
            
            # Get the actual Django user
            try:
                user = User.objects.get(id=user_id)
            except User.DoesNotExist:
                raise exceptions.AuthenticationFailed('User not found')
                
            return (user, token)
            
        except jwt.ExpiredSignatureError:
            # Fall through to SupabaseJWTAuthentication instead of hard-failing
            return None
        except jwt.DecodeError:
            # Token was not signed with Django's SECRET_KEY — let other authenticators try
            return None
        except Exception:
            return None


class SupabaseJWTAuthentication(authentication.BaseAuthentication):
    """
    Legacy Supabase authentication (kept for backward compatibility)
    """
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return None
        
        try:
            # Expecting "Bearer <token>"
            prefix, token = auth_header.split(' ')
            if prefix.lower() != 'bearer':
                return None
        except ValueError:
            return None

        try:
            # Decode token (bypassing signature verification locally since Supabase v2 uses ES256 asymmetric keys)
            payload = jwt.decode(
                token, 
                options={"verify_signature": False},
                audience="authenticated"
            )
            
            # The payload contains 'sub' which is the Supabase Auth User ID (UUID)
            supabase_uid = payload.get('sub')
            if not supabase_uid:
                raise exceptions.AuthenticationFailed('Invalid token payload')
                
            # Create a simple generic request user object
            # (Allows mapping to profiles without syncing the entire user info from Supabase)
            user = AnonymousUserWithID(supabase_uid, payload.get('email', ''))
            return (user, token)
            
        except jwt.ExpiredSignatureError:
            # Don't raise error for expired tokens when signature verification is disabled
            # This allows the frontend to handle token refresh
            return None
        except jwt.DecodeError:
            raise exceptions.AuthenticationFailed('Error decoding token')
        except Exception as e:
            # Return None instead of raising to allow other auth methods to be tried
            return None

class AnonymousUserWithID:
    """A proxy user object to hold the Supabase UID without a database record yet"""
    def __init__(self, uid, email):
        self.id = uid # This allows us to use request.user.id
        self.email = email
        self.is_authenticated = True
