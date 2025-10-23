from django.db import models
from django.contrib.auth.models import User
from decimal import Decimal
from django.core.validators import MinValueValidator


class Unit(models.Model):
    """Unit model for measuring products (Kg, Gram, Litre, Piece)"""
    name = models.CharField(max_length=100, unique=True, help_text="Unit name in English/Marathi")
    base_unit = models.CharField(max_length=50, help_text="Base unit for conversion")
    conversion_factor_to_base = models.DecimalField(
        max_digits=10, 
        decimal_places=4, 
        default=1.0,
        help_text="Factor to convert to base unit"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['name']


class Category(models.Model):
    """Category model for organizing products"""
    name = models.CharField(max_length=100, unique=True, help_text="Category name in English/Marathi")
    image = models.ImageField(upload_to='categories/', blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['name']
        verbose_name_plural = "Categories"


class Product(models.Model):
    """Product model with all required fields"""
    name = models.CharField(max_length=200, help_text="Product Name / वस्तूचे नाव")
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
    cost_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(Decimal('0.01'))],
        help_text="खरेदी किंमत"
    )
    selling_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(Decimal('0.01'))],
        help_text="विक्री किंमत"
    )
    unit = models.ForeignKey(Unit, on_delete=models.CASCADE, related_name='products')
    available_quantity = models.DecimalField(
        max_digits=10, 
        decimal_places=3, 
        default=0,
        help_text="उपलब्ध प्रमाण"
    )
    date_added = models.DateTimeField(auto_now_add=True)
    expiry_date = models.DateField(blank=True, null=True, help_text="समाप्ती दिनांक")
    reorder_level = models.DecimalField(
        max_digits=10, 
        decimal_places=3, 
        default=10,
        help_text="Minimum stock level for reorder alert"
    )
    is_weighted = models.BooleanField(default=False, help_text="Is this item sold by weight?")
    barcode = models.CharField(max_length=100, blank=True, null=True, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    @property
    def profit_per_unit(self):
        """Calculate profit per unit"""
        return self.selling_price - self.cost_price

    @property
    def profit_percentage(self):
        """Calculate profit percentage"""
        if self.cost_price > 0:
            return ((self.selling_price - self.cost_price) / self.cost_price) * 100
        return 0

    @property
    def is_low_stock(self):
        """Check if product is low on stock"""
        return self.available_quantity <= self.reorder_level

    class Meta:
        ordering = ['name']


class Purchase(models.Model):
    """Purchase/Stock In model"""
    invoice_no = models.CharField(max_length=100, unique=True)
    date = models.DateTimeField()
    supplier_name = models.CharField(max_length=200, help_text="पुरवठादार नाव")
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Purchase {self.invoice_no} - {self.supplier_name}"

    class Meta:
        ordering = ['-date']


class PurchaseItem(models.Model):
    """Individual items in a purchase"""
    purchase = models.ForeignKey(Purchase, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.DecimalField(max_digits=10, decimal_places=3)
    unit = models.ForeignKey(Unit, on_delete=models.CASCADE)
    purchase_price_per_unit = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=12, decimal_places=2)

    def save(self, *args, **kwargs):
        # Auto-calculate total price
        self.total_price = self.quantity * self.purchase_price_per_unit
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.product.name} - {self.quantity} {self.unit.name}"


class Sale(models.Model):
    """Sale/Invoice model"""
    PAYMENT_CHOICES = [
        ('CASH', 'Cash / रोख'),
        ('CREDIT', 'Credit / उधार'),
        ('UPI', 'UPI / युपीआय'),
        ('CARD', 'Card / कार्ड'),
    ]
    
    invoice_no = models.CharField(max_length=100, unique=True)
    date = models.DateTimeField()
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    payment_mode = models.CharField(max_length=10, choices=PAYMENT_CHOICES, default='CASH')
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    customer_name = models.CharField(max_length=200, blank=True, null=True, help_text="ग्राहक नाव")
    customer_phone = models.CharField(max_length=15, blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Sale {self.invoice_no} - ₹{self.total_amount}"

    @property
    def final_amount(self):
        """Final amount after discount"""
        return self.total_amount - self.discount_amount

    class Meta:
        ordering = ['-date']


class SaleItem(models.Model):
    """Individual items in a sale"""
    sale = models.ForeignKey(Sale, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.DecimalField(max_digits=10, decimal_places=3)
    unit = models.ForeignKey(Unit, on_delete=models.CASCADE)
    selling_price_per_unit = models.DecimalField(max_digits=10, decimal_places=2)
    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_price = models.DecimalField(max_digits=12, decimal_places=2)

    def save(self, *args, **kwargs):
        # Auto-calculate total price
        self.total_price = (self.quantity * self.selling_price_per_unit) - self.discount
        super().save(*args, **kwargs)

    @property
    def profit(self):
        """Calculate profit for this item"""
        cost_total = self.quantity * self.product.cost_price
        return self.total_price - cost_total

    def __str__(self):
        return f"{self.product.name} - {self.quantity} {self.unit.name}"


class StockTransaction(models.Model):
    """Track all stock movements"""
    TRANSACTION_TYPES = [
        ('PURCHASE', 'Purchase / खरेदी'),
        ('SALE', 'Sale / विक्री'),
        ('ADJUSTMENT', 'Adjustment / समायोजन'),
        ('RETURN', 'Return / परतावा'),
        ('DAMAGE', 'Damage / नुकसान'),
    ]
    
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='stock_transactions')
    change_type = models.CharField(max_length=20, choices=TRANSACTION_TYPES)
    quantity_change = models.DecimalField(max_digits=10, decimal_places=3, help_text="Positive for in, negative for out")
    running_balance = models.DecimalField(max_digits=10, decimal_places=3)
    reference_id = models.CharField(max_length=100, blank=True, null=True, help_text="Reference to purchase/sale ID")
    timestamp = models.DateTimeField(auto_now_add=True)
    note = models.TextField(blank=True, null=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.product.name} - {self.change_type} - {self.quantity_change}"

    class Meta:
        ordering = ['-timestamp']


class ShopSettings(models.Model):
    """Shop configuration and settings"""
    shop_name = models.CharField(max_length=200, default="Shree Kirana Store")
    shop_name_marathi = models.CharField(max_length=200, default="श्री किराणा स्टोअर")
    address = models.TextField()
    phone = models.CharField(max_length=15)
    email = models.EmailField(blank=True, null=True)
    gst_number = models.CharField(max_length=20, blank=True, null=True)
    owner_name = models.CharField(max_length=100)
    logo = models.ImageField(upload_to='shop/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.shop_name

    class Meta:
        verbose_name = "Shop Settings"
        verbose_name_plural = "Shop Settings"