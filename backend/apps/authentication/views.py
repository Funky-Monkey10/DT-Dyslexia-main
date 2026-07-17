from django.shortcuts import render
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from apps.profiles.models import Profile
import jwt
from django.conf import settings
from datetime import datetime, timedelta
import uuid

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """Login endpoint for Django authentication"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response(
            {'error': 'Username and password are required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Authenticate user
    user = authenticate(username=username, password=password)
    
    if user is None:
        return Response(
            {'error': 'Invalid credentials'},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    # Get or create profile
    try:
        profile = Profile.objects.filter(username=username).first()
        if not profile:
            # Create profile if it doesn't exist
            profile = Profile.objects.create(
                id=uuid.uuid4(),
                username=username,
                language='en',
                total_xp=0,
                weekly_stars=0,
                streak_count=0
            )
    except Exception as e:
        return Response(
            {'error': f'Error fetching profile: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
    # Generate JWT token
    token_payload = {
        'user_id': user.id,
        'username': username,
        'profile_id': str(profile.id),
        'exp': datetime.utcnow() + timedelta(days=7),
        'iat': datetime.utcnow()
    }
    
    token = jwt.encode(token_payload, settings.SECRET_KEY, algorithm='HS256')
    
    return Response({
        'token': token,
        'user': {
            'id': user.id,
            'username': username,
            'email': user.email
        },
        'profile': {
            'id': str(profile.id),
            'username': profile.username,
            'language': profile.language,
            'total_xp': profile.total_xp,
            'weekly_stars': profile.weekly_stars,
            'streak_count': profile.streak_count
        }
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Register endpoint for creating new users"""
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email', f'{username}@dyslearn.local')
    
    if not username or not password:
        return Response(
            {'error': 'Username and password are required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Check if user already exists
    if User.objects.filter(username=username).exists():
        return Response(
            {'error': 'Username already exists'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        # Create user
        user = User.objects.create_user(
            username=username,
            password=password,
            email=email
        )
        
        # Create profile
        profile = Profile.objects.create(
            id=uuid.uuid4(),
            username=username,
            language='en',
            total_xp=0,
            weekly_stars=0,
            streak_count=0
        )
        
        # Generate JWT token
        token_payload = {
            'user_id': user.id,
            'username': username,
            'profile_id': str(profile.id),
            'exp': datetime.utcnow() + timedelta(days=7),
            'iat': datetime.utcnow()
        }
        
        token = jwt.encode(token_payload, settings.SECRET_KEY, algorithm='HS256')
        
        return Response({
            'token': token,
            'user': {
                'id': user.id,
                'username': username,
                'email': user.email
            },
            'profile': {
                'id': str(profile.id),
                'username': profile.username,
                'language': profile.language,
                'total_xp': profile.total_xp,
                'weekly_stars': profile.weekly_stars,
                'streak_count': profile.streak_count
            }
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response(
            {'error': f'Error creating user: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
