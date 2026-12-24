from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^login/?$", views.login_view),
    re_path(r"^logout/?$", views.logout_view),
    re_path(r"^me/?$", views.me_view),
    re_path(r"^forgot-password/lookup/?$", views.password_reset_lookup_view),
    re_path(r"^forgot-password/set/?$", views.password_reset_set_view),
]
