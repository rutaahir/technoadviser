from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^$", views.submit_enquiry_view),
]
