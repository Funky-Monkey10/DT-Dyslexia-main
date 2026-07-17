from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from apps.ml_service.views import PredictDyslexiaRisk, PreScreeningPredict
from apps.authentication.views import login, register
from apps.ai_coach.views import AIChatView, AIParentReportView, AIHintView

def api_root(request):
    """API root endpoint with available endpoints"""
    return JsonResponse({
        'message': 'DT-Dyslexia (Dys-Learn) API',
        'status': 'running',
        'version': '2.0.0',
        'endpoints': {
            'admin': '/admin/',
            'auth': {
                'login': '/api/auth/login/',
                'register': '/api/auth/register/',
            },
            'ml': {
                'predict': '/api/ml/predict/',
                'pre_screening': '/api/ml/pre_screening/',
            },
            'ai': {
                'chat': '/api/ai/chat/',
                'parent_report': '/api/ai/parent-report/',
                'hint': '/api/ai/hint/',
            },
            'user': {
                'progress': '/api/progress/',
                'activities': '/api/activities/',
            }
        }
    })

urlpatterns = [
    path('', api_root, name='api-root'),
    path('admin/', admin.site.urls),
    path('api/auth/login/', login, name='login'),
    path('api/auth/register/', register, name='register'),
    path('api/ml/predict/', PredictDyslexiaRisk.as_view(), name='predict-risk'),
    path('api/ml/pre_screening/', PreScreeningPredict.as_view(), name='pre-screening-predict'),
    # AI Coach endpoints
    path('api/ai/chat/', AIChatView.as_view(), name='ai-chat'),
    path('api/ai/parent-report/', AIParentReportView.as_view(), name='ai-parent-report'),
    path('api/ai/hint/', AIHintView.as_view(), name='ai-hint'),
    path('api/progress/', include('apps.profiles.urls')),
    path('api/activities/', include('apps.activities.urls')),
]
