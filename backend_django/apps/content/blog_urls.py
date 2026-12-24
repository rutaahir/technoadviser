from django.urls import re_path
from . import views

urlpatterns = [
    re_path(r"^public/categories/?$", views.blog_public_categories_view),
    re_path(r"^public/posts/?$", views.blog_public_posts_view),
    re_path(r"^public/post/(?P<slug>[^/]+)/?$", views.blog_public_post_detail_view),
    re_path(r"^categories/all/?$", views.blog_categories_all_view),
    re_path(r"^categories/?$", views.blog_categories_create_view),
    re_path(r"^categories/(?P<cat_id>[^/]+)/?$", views.blog_categories_detail_view),
    re_path(r"^posts/upload/?$", views.blog_posts_upload_view),
    re_path(r"^posts/all/?$", views.blog_posts_all_view),
    re_path(r"^posts/?$", views.blog_posts_create_view),
    re_path(r"^posts/(?P<post_id>[^/]+)/?$", views.blog_posts_detail_view),
]
