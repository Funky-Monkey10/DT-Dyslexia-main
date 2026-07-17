import os
import pickle
import pandas as pd
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from apps.profiles.models import Profile
from apps.activities.models import TestResult, ActivityLog, GamePlayed

class PredictDyslexiaRisk(APIView):
    def get(self, request):
        user_id = request.user.id
        
        try:
            profile = Profile.objects.get(id=user_id)
        except Profile.DoesNotExist:
            return Response({"error": "Profile not found"}, status=status.HTTP_404_NOT_FOUND)

        # Build feature vector from real DB data
        
        # 1. Test Scores
        tests = TestResult.objects.filter(profile_id=user_id).order_by('test_id', '-completed_at').distinct('test_id')
        scores = {t.test_id: t.score for t in tests}
        
        # 2. Game Completion Rate
        games_played_count = GamePlayed.objects.filter(profile_id=user_id).count()
        game_completion_rate = min(games_played_count / 6.0, 1.0)
        
        # 3. Activity Log stats (simulated recent interaction)
        session_count_7d = ActivityLog.objects.filter(profile_id=user_id).count() # Simplify for now
        
        features = {
            'phonics_score': scores.get('phonics', 0),
            'reading_score': scores.get('reading', 0),
            'alphabet_score': scores.get('alphabet', 0),
            'sightwords_score': scores.get('sightwords', 0),
            'wordbuilding_score': scores.get('wordbuilding', 0),
            'game_completion_rate': game_completion_rate,
            'streak_count': profile.streak_count,
            'session_count_7d': session_count_7d,
            'avg_session_gap_days': 1.0, # Simplification
            'unlocked_alpha_pct': (profile.unlocked_alpha_count / 26.0) if profile.unlocked_alpha_count else 0.0
        }
        
        # Format for XGBoost
        df = pd.DataFrame([features])
        
        model_path = os.path.join(settings.BASE_DIR, 'ml_model', 'model.pkl')
        if not os.path.exists(model_path):
            # Fallback if model isn't built yet
            return Response({
                "risk_level": "moderate",
                "confidence": 0.5,
                "recommendation": "Model not trained yet. Defaulting to moderate risk plan.",
                "source": "fallback"
            })
            
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
            
        prediction_probs = model.predict_proba(df)[0]
        predicted_class = prediction_probs.argmax()
        confidence = prediction_probs[predicted_class]
        
        risk_map = {0: "low", 1: "moderate", 2: "high"}
        recommendations = {
            0: "Excellent progress! Continue with reading practice and word building.",
            1: "Focus on phonics exercises and listening games daily.",
            2: "Start with Alphabet Tracing and Phonics Basics. Short daily sessions work best."
        }
        
        return Response({
            "risk_level": risk_map[predicted_class],
            "confidence": float(confidence),
            "recommendation": recommendations[predicted_class],
            "source": "xgb_model"
        })


@method_decorator(csrf_exempt, name='dispatch')
class PreScreeningPredict(APIView):
    def post(self, request):
        """
        AI-powered pre-screening prediction using XGBoost model
        Expects screening test scores in request body
        """
        try:
            screening_data = request.data.get('screening_results', {})
            
            # Extract skill scores from screening results
            skill_scores = screening_data.get('scores', {})
            
            # Map screening skills to model features
            features = {
                'phonics_score': skill_scores.get('phonics', 50),
                'reading_score': skill_scores.get('reading', 50),
                'alphabet_score': skill_scores.get('alphabet', 50),
                'sightwords_score': skill_scores.get('reading', 50),  # Use reading as proxy
                'wordbuilding_score': skill_scores.get('writing', 50),  # Use writing as proxy
                'game_completion_rate': 0.0,  # No games played yet in pre-screening
                'streak_count': 0,  # New user, no streak yet
                'session_count_7d': 1,  # Current session
                'avg_session_gap_days': 0.0,  # First session
                'unlocked_alpha_pct': skill_scores.get('alphabet', 50) / 100.0  # Based on alphabet score
            }
            
            # Format for XGBoost
            df = pd.DataFrame([features])
            
            model_path = os.path.join(settings.BASE_DIR, 'ml_model', 'model.pkl')
            if not os.path.exists(model_path):
                # Fallback if model isn't built yet - use rule-based logic
                overall_score = screening_data.get('overallScore', 50)
                if overall_score >= 70:
                    risk_level = "low"
                    recommendation = "Excellent foundation! Start with phonics and reading lessons."
                elif overall_score >= 40:
                    risk_level = "moderate"
                    recommendation = "Good start. Focus on alphabet and phonics basics."
                else:
                    risk_level = "high"
                    recommendation = "Begin with alphabet tracing and phonics fundamentals."
                
                return Response({
                    "risk_level": risk_level,
                    "confidence": 0.6,
                    "recommendation": recommendation,
                    "skill_analysis": self._generate_skill_analysis(skill_scores),
                    "personalized_lessons": self._generate_lessons_from_scores(skill_scores),
                    "source": "rule_based_fallback"
                })
            
            with open(model_path, 'rb') as f:
                model = pickle.load(f)
            
            prediction_probs = model.predict_proba(df)[0]
            predicted_class = prediction_probs.argmax()
            confidence = prediction_probs[predicted_class]
            
            risk_map = {0: "low", 1: "moderate", 2: "high"}
            ai_recommendations = {
                0: "Excellent foundation detected! Advance to reading practice and word building.",
                1: "Solid start. Focus on phonics exercises and alphabet tracing daily.",
                2: "Recommended intensive support. Start with alphabet basics and phonics fundamentals."
            }
            
            return Response({
                "risk_level": risk_map[predicted_class],
                "confidence": float(confidence),
                "recommendation": ai_recommendations[predicted_class],
                "skill_analysis": self._generate_skill_analysis(skill_scores),
                "personalized_lessons": self._generate_lessons_from_scores(skill_scores, risk_map[predicted_class]),
                "source": "xgb_model"
            })
            
        except Exception as e:
            return Response({
                "error": str(e),
                "risk_level": "moderate",
                "confidence": 0.5,
                "recommendation": "Error in AI prediction. Using default moderate risk plan.",
                "source": "error_fallback"
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def _generate_skill_analysis(self, skill_scores):
        """Generate detailed skill analysis from scores"""
        analysis = []
        for skill, score in skill_scores.items():
            if score >= 80:
                status = "Excellent"
                feedback = f"Strong {skill} skills demonstrated."
            elif score >= 60:
                status = "Good"
                feedback = f"Solid {skill} foundation with room for improvement."
            elif score >= 40:
                status = "Developing"
                feedback = f"{skill.capitalize()} skills need focused practice."
            else:
                status = "Needs Support"
                feedback = f"Requires intervention for {skill} development."
            
            analysis.append({
                "skill": skill.capitalize(),
                "score": score,
                "status": status,
                "feedback": feedback
            })
        return analysis
    
    def _generate_lessons_from_scores(self, skill_scores, risk_level="moderate"):
        """Generate personalized lesson recommendations based on AI analysis"""
        lessons = []
        
        # Skill-based lesson mapping
        if skill_scores.get('alphabet', 50) < 70:
            lessons.append('alphabets')
        if skill_scores.get('phonics', 50) < 70:
            lessons.append('phonics')
        if skill_scores.get('reading', 50) < 70:
            lessons.append('simplewords')
        if skill_scores.get('numbers', 50) < 70:
            lessons.append('numbers')
        if skill_scores.get('writing', 50) < 70:
            lessons.append('alphabets')  # Tracing helps writing
        if skill_scores.get('memory', 50) < 70:
            lessons.append('listening')
        
        # Risk-based adjustments
        if risk_level == "high":
            if 'alphabets' not in lessons:
                lessons.insert(0, 'alphabets')
            if 'phonics' not in lessons:
                lessons.insert(1, 'phonics')
        
        # Ensure core lessons
        for core in ['alphabets', 'phonics', 'simplewords', 'numbers']:
            if core not in lessons:
                lessons.append(core)
        
        # Advanced lessons for strong performers
        if skill_scores.get('reading', 50) >= 70 and skill_scores.get('phonics', 50) >= 70:
            lessons.extend(['sentence', 'reading'])
        
        return lessons
