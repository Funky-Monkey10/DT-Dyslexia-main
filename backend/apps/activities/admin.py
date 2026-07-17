from django.contrib import admin
from .models import ActivityLog, TestResult, LessonCompleted, GamePlayed, DailyTask

admin.site.register(ActivityLog)
admin.site.register(TestResult)
admin.site.register(LessonCompleted)
admin.site.register(GamePlayed)
admin.site.register(DailyTask)
