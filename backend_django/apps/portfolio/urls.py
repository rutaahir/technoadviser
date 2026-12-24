from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/?$", views.portfolio_root_view),
    re_path(r"^/all/?$", views.portfolio_all_view),
    re_path(r"^/admin/(?P<project_id>[^/]+)/?$", views.portfolio_admin_detail_view),
    re_path(r"^/reorder/?$", views.portfolio_reorder_view),
    re_path(r"^/(?P<project_id>[^/]+)/status/?$", views.portfolio_status_view),
    re_path(r"^/(?P<project_id>[^/]+)/?$", views.portfolio_detail_view),
]
