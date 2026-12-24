from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^lookup/?$", views.password_reset_lookup_view),
    re_path(r"^set-password/?$", views.password_reset_set_view),
]
