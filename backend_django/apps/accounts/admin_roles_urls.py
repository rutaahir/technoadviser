from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/?$", views.admin_roles_list_create_view),
    re_path(r"^/(?P<role_id>[^/]+)/?$", views.admin_roles_detail_view),
]
