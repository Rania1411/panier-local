from django.urls import path

from accounts import views

urlpatterns = [
    path("auth/register", views.register),
    path("auth/login", views.login),
    path("auth/me", views.me),
]
