from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'units', views.UnitViewSet)
router.register(r'categories', views.CategoryViewSet)
router.register(r'products', views.ProductViewSet)
router.register(r'purchases', views.PurchaseViewSet)
router.register(r'sales', views.SaleViewSet)
router.register(r'stock-transactions', views.StockTransactionViewSet)
router.register(r'shop-settings', views.ShopSettingsViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
    path('api/dashboard/stats/', views.dashboard_stats, name='dashboard-stats'),
    path('api/dashboard/chart-data/', views.sales_chart_data, name='sales-chart-data'),
]