from django.urls import path

from catalog import views

urlpatterns = [
    path("products", views.ProductList.as_view()),
    path("products/<int:product_id>", views.ProductDetail.as_view()),
    path("products/mine", views.MyProducts.as_view()),
    path("products/<int:product_id>/image", views.ProductPhoto.as_view()),
    path("producer/products", views.MyProducts.as_view()),  # old address
]
