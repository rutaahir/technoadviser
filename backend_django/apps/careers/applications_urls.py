from django.urls import re_path
from . import applications_views

urlpatterns = [
    re_path(r"^/?$", applications_views.applications_root_view),
    re_path(r"^/export/csv/?$", applications_views.applications_export_csv_view),
    re_path(r"^/(?P<app_id>[^/]+)/status/?$", applications_views.applications_status_view),
    re_path(r"^/(?P<app_id>[^/]+)/read/?$", applications_views.applications_read_view),
    re_path(r"^/(?P<app_id>[^/]+)/delete/?$", applications_views.applications_delete_post_view),
    re_path(r"^/(?P<app_id>[^/]+)/?$", applications_views.applications_detail_view),
]
