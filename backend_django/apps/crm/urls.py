from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/bulk-fields/?$", views.bulk_fields_view),
    re_path(r"^/bulk-preview/?$", views.bulk_preview_view),
    re_path(r"^/bulk-import/?$", views.bulk_import_view),
    re_path(r"^/assignees/?$", views.list_assignees_view),
    re_path(r"^/categories/?$", views.lead_categories_view),
    re_path(r"^/assign/?$", views.assign_leads_view),
    re_path(r"^/unassign/?$", views.unassign_leads_view),
    re_path(r"^/(?P<lead_id>[^/]+)/actions/?$", views.lead_actions_view),
    re_path(r"^/(?P<lead_id>[^/]+)/?$", views.delete_lead_view),
    re_path(r"^/?$", views.leads_list_create_view),
]
