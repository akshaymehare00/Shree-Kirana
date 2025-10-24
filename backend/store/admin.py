from django.contrib import admin
from .models import Unit, Category, Product, Purchase, PurchaseItem, Sale, SaleItem, StockTransaction, ShopSettings


@admin.register(Unit)
class UnitAdmin(admin.ModelAdmin):
    list_display = ['name', 'base_unit', 'conversion_factor_to_base', 'created_at']
    search_fields = ['name', 'base_unit']


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'description', 'created_at']
    search_fields = ['name']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'cost_price', 'selling_price', 'available_quantity', 'unit', 'is_low_stock']
    list_filter = ['category', 'unit', 'is_weighted', 'date_added']
    search_fields = ['name', 'barcode']
    readonly_fields = ['profit_per_unit', 'profit_percentage', 'is_low_stock']


class PurchaseItemInline(admin.TabularInline):
    model = PurchaseItem
    extra = 1


@admin.register(Purchase)
class PurchaseAdmin(admin.ModelAdmin):
    list_display = ['invoice_no', 'supplier_name', 'date', 'total_amount']
    list_filter = ['date']
    search_fields = ['invoice_no', 'supplier_name']
    inlines = [PurchaseItemInline]


class SaleItemInline(admin.TabularInline):
    model = SaleItem
    extra = 1
    readonly_fields = ['profit']


@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ['invoice_no', 'customer_name', 'date', 'total_amount', 'payment_mode', 'final_amount']
    list_filter = ['date', 'payment_mode']
    search_fields = ['invoice_no', 'customer_name', 'customer_phone']
    inlines = [SaleItemInline]


@admin.register(StockTransaction)
class StockTransactionAdmin(admin.ModelAdmin):
    list_display = ['product', 'change_type', 'quantity_change', 'running_balance', 'timestamp']
    list_filter = ['change_type', 'timestamp']
    search_fields = ['product__name', 'reference_id']
    readonly_fields = ['timestamp']


@admin.register(ShopSettings)
class ShopSettingsAdmin(admin.ModelAdmin):
    list_display = ['shop_name', 'owner_name', 'phone', 'gst_number']
    
    def has_add_permission(self, request):
        # Only allow one shop settings instance
        return not ShopSettings.objects.exists()
    
    def has_delete_permission(self, request, obj=None):
        # Don't allow deletion of shop settings
        return False