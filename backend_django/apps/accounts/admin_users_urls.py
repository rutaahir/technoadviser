from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/?$", views.admin_users_list_create_view),
    re_path(r"^/(?P<user_id>[^/]+)/status/?$", views.admin_users_status_view),
    re_path(r"^/(?P<user_id>[^/]+)/?$", views.admin_users_detail_view),
]
