from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^/?$", views.admin_enquiries_list_view),
    re_path(r"^/(?P<enq_id>[^/]+)/status/?$", views.admin_enquiry_status_view),
    re_path(r"^/(?P<enq_id>[^/]+)/?$", views.admin_enquiry_delete_view),
]
