from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/targets/?$", views.weekly_targets_view),
    re_path(r"^/targets/(?P<target_id>[^/]+)/?$", views.weekly_target_update_view),
    re_path(r"^/entries/?$", views.my_availability_list_create_view),
    re_path(r"^/(?P<entry_id>[^/]+)/status/?$", views.work_entry_status_view),
    re_path(r"^/(?P<entry_id>[^/]+)/?$", views.work_entry_detail_view),
    re_path(r"^/?$", views.work_entries_list_create_view),
]
