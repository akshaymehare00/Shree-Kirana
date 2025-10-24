from rest_framework import generics, status, viewsets
from rest_framework.decorators import api_view, action
from rest_framework.response import Response
from django.db.models import Sum, Count, Q, F
from django.utils import timezone
from datetime import datetime, timedelta
from decimal import Decimal
from .models import Unit, Category, Product, Purchase, PurchaseItem, Sale, SaleItem, StockTransaction, ShopSettings
from .serializers import (
    UnitSerializer, CategorySerializer, ProductSerializer, ProductListSerializer,
    PurchaseSerializer, PurchaseItemSerializer, SaleSerializer, SaleItemSerializer,
    StockTransactionSerializer, ShopSettingsSerializer, SellByAmountSerializer,
    DashboardStatsSerializer, SalesChartSerializer
)


class UnitViewSet(viewsets.ModelViewSet):
    queryset = Unit.objects.all()
    serializer_class = UnitSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

    def get_serializer_class(self):
        if self.action == 'list':
            return ProductListSerializer
        return ProductSerializer

    @action(detail=False, methods=['get'])
    def low_stock(self, request):
        """Get products with low stock"""
        low_stock_products = Product.objects.filter(
            available_quantity__lte=F('reorder_level')
        )
        serializer = ProductListSerializer(low_stock_products, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def expiring_soon(self, request):
        """Get products expiring within 30 days"""
        thirty_days_from_now = timezone.now().date() + timedelta(days=30)
        expiring_products = Product.objects.filter(
            expiry_date__lte=thirty_days_from_now,
            expiry_date__gte=timezone.now().date()
        )
        serializer = ProductListSerializer(expiring_products, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def adjust_stock(self, request, pk=None):
        """Manually adjust product stock"""
        product = self.get_object()
        quantity_change = request.data.get('quantity_change', 0)
        note = request.data.get('note', '')

        try:
            quantity_change = Decimal(str(quantity_change))
        except:
            return Response(
                {'error': 'Invalid quantity_change value'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Update product quantity
        old_quantity = product.available_quantity
        product.available_quantity += quantity_change
        product.save()

        # Create stock transaction
        StockTransaction.objects.create(
            product=product,
            change_type='ADJUSTMENT',
            quantity_change=quantity_change,
            running_balance=product.available_quantity,
            note=note
        )

        return Response({
            'message': 'Stock adjusted successfully',
            'old_quantity': old_quantity,
            'new_quantity': product.available_quantity
        })


class PurchaseViewSet(viewsets.ModelViewSet):
    queryset = Purchase.objects.all()
    serializer_class = PurchaseSerializer

    def create(self, request, *args, **kwargs):
        """Create purchase with items and update stock"""
        purchase_data = request.data
        items_data = purchase_data.pop('items', [])

        # Create purchase
        purchase_serializer = self.get_serializer(data=purchase_data)
        purchase_serializer.is_valid(raise_exception=True)
        purchase = purchase_serializer.save()

        total_amount = Decimal('0')

        # Create purchase items and update stock
        for item_data in items_data:
            item_data['purchase'] = purchase.id
            item_serializer = PurchaseItemSerializer(data=item_data)
            item_serializer.is_valid(raise_exception=True)
            item = item_serializer.save()

            # Update product stock
            product = item.product
            product.available_quantity += item.quantity
            product.save()

            # Create stock transaction
            StockTransaction.objects.create(
                product=product,
                change_type='PURCHASE',
                quantity_change=item.quantity,
                running_balance=product.available_quantity,
                reference_id=str(purchase.id)
            )

            total_amount += item.total_price

        # Update purchase total
        purchase.total_amount = total_amount
        purchase.save()

        return Response(purchase_serializer.data, status=status.HTTP_201_CREATED)


class SaleViewSet(viewsets.ModelViewSet):
    queryset = Sale.objects.all()
    serializer_class = SaleSerializer

    def create(self, request, *args, **kwargs):
        """Create sale with items and update stock"""
        sale_data = request.data
        items_data = sale_data.pop('items', [])

        # Create sale
        sale_serializer = self.get_serializer(data=sale_data)
        sale_serializer.is_valid(raise_exception=True)
        sale = sale_serializer.save()

        total_amount = Decimal('0')

        # Create sale items and update stock
        for item_data in items_data:
            item_data['sale'] = sale.id
            item_serializer = SaleItemSerializer(data=item_data)
            item_serializer.is_valid(raise_exception=True)
            item = item_serializer.save()

            # Update product stock
            product = item.product
            if product.available_quantity >= item.quantity:
                product.available_quantity -= item.quantity
                product.save()

                # Create stock transaction
                StockTransaction.objects.create(
                    product=product,
                    change_type='SALE',
                    quantity_change=-item.quantity,
                    running_balance=product.available_quantity,
                    reference_id=str(sale.id)
                )
            else:
                return Response(
                    {'error': f'Insufficient stock for {product.name}'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            total_amount += item.total_price

        # Update sale total
        sale.total_amount = total_amount
        sale.save()

        return Response(sale_serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'])
    def sell_by_amount(self, request):
        """Sell product by amount instead of quantity"""
        serializer = SellByAmountSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        product_id = serializer.validated_data['product_id']
        amount = serializer.validated_data['amount']

        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

        # Calculate quantity based on amount
        if product.selling_price > 0:
            quantity = amount / product.selling_price
        else:
            return Response({'error': 'Product selling price is 0'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if sufficient stock
        if product.available_quantity < quantity:
            return Response({
                'error': 'Insufficient stock',
                'available_quantity': product.available_quantity,
                'required_quantity': quantity
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'product': ProductSerializer(product).data,
            'calculated_quantity': quantity,
            'amount': amount,
            'unit': product.unit.name
        })


class StockTransactionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = StockTransaction.objects.all()
    serializer_class = StockTransactionSerializer

    def get_queryset(self):
        queryset = StockTransaction.objects.all()
        product_id = self.request.query_params.get('product_id', None)
        if product_id is not None:
            queryset = queryset.filter(product_id=product_id)
        return queryset


class ShopSettingsViewSet(viewsets.ModelViewSet):
    queryset = ShopSettings.objects.all()
    serializer_class = ShopSettingsSerializer


@api_view(['GET'])
def dashboard_stats(request):
    """Get dashboard statistics"""
    today = timezone.now().date()
    month_start = today.replace(day=1)
    year_start = today.replace(month=1, day=1)

    # Today's stats
    today_sales = Sale.objects.filter(date__date=today).aggregate(
        total=Sum('total_amount')
    )['total'] or Decimal('0')

    today_profit = SaleItem.objects.filter(
        sale__date__date=today
    ).aggregate(
        total=Sum(F('total_price') - (F('quantity') * F('product__cost_price')))
    )['total'] or Decimal('0')

    # Month stats
    month_sales = Sale.objects.filter(date__date__gte=month_start).aggregate(
        total=Sum('total_amount')
    )['total'] or Decimal('0')

    month_profit = SaleItem.objects.filter(
        sale__date__date__gte=month_start
    ).aggregate(
        total=Sum(F('total_price') - (F('quantity') * F('product__cost_price')))
    )['total'] or Decimal('0')

    # Year stats
    year_sales = Sale.objects.filter(date__date__gte=year_start).aggregate(
        total=Sum('total_amount')
    )['total'] or Decimal('0')

    year_profit = SaleItem.objects.filter(
        sale__date__date__gte=year_start
    ).aggregate(
        total=Sum(F('total_price') - (F('quantity') * F('product__cost_price')))
    )['total'] or Decimal('0')

    # Other stats
    total_products = Product.objects.count()
    low_stock_count = Product.objects.filter(
        available_quantity__lte=F('reorder_level')
    ).count()
    
    thirty_days_from_now = today + timedelta(days=30)
    expiring_soon_count = Product.objects.filter(
        expiry_date__lte=thirty_days_from_now,
        expiry_date__gte=today
    ).count()

    total_customers = Sale.objects.exclude(
        Q(customer_name__isnull=True) | Q(customer_name='')
    ).values('customer_name').distinct().count()

    stats = {
        'today_sales': today_sales,
        'today_profit': today_profit,
        'month_sales': month_sales,
        'month_profit': month_profit,
        'year_sales': year_sales,
        'year_profit': year_profit,
        'total_products': total_products,
        'low_stock_count': low_stock_count,
        'expiring_soon_count': expiring_soon_count,
        'total_customers': total_customers,
    }

    serializer = DashboardStatsSerializer(stats)
    return Response(serializer.data)


@api_view(['GET'])
def sales_chart_data(request):
    """Get sales chart data for different periods"""
    period = request.query_params.get('period', 'daily')  # daily, monthly, yearly
    
    if period == 'daily':
        # Last 30 days
        start_date = timezone.now().date() - timedelta(days=30)
        sales_data = Sale.objects.filter(
            date__date__gte=start_date
        ).extra(
            select={'date': 'date(date)'}
        ).values('date').annotate(
            sales=Sum('total_amount'),
            transactions=Count('id')
        ).order_by('date')

        # Add profit calculation
        chart_data = []
        for item in sales_data:
            date = item['date']
            profit = SaleItem.objects.filter(
                sale__date__date=date
            ).aggregate(
                total=Sum(F('total_price') - (F('quantity') * F('product__cost_price')))
            )['total'] or Decimal('0')
            
            chart_data.append({
                'date': date,
                'sales': item['sales'],
                'profit': profit,
                'transactions': item['transactions']
            })

    elif period == 'monthly':
        # Last 12 months
        start_date = timezone.now().date().replace(day=1) - timedelta(days=365)
        sales_data = Sale.objects.filter(
            date__date__gte=start_date
        ).extra(
            select={'date': "date_trunc('month', date)"}
        ).values('date').annotate(
            sales=Sum('total_amount'),
            transactions=Count('id')
        ).order_by('date')

        chart_data = []
        for item in sales_data:
            date = item['date']
            profit = SaleItem.objects.filter(
                sale__date__date__month=date.month,
                sale__date__date__year=date.year
            ).aggregate(
                total=Sum(F('total_price') - (F('quantity') * F('product__cost_price')))
            )['total'] or Decimal('0')
            
            chart_data.append({
                'date': date,
                'sales': item['sales'],
                'profit': profit,
                'transactions': item['transactions']
            })

    else:  # yearly
        sales_data = Sale.objects.extra(
            select={'date': "date_trunc('year', date)"}
        ).values('date').annotate(
            sales=Sum('total_amount'),
            transactions=Count('id')
        ).order_by('date')

        chart_data = []
        for item in sales_data:
            date = item['date']
            profit = SaleItem.objects.filter(
                sale__date__date__year=date.year
            ).aggregate(
                total=Sum(F('total_price') - (F('quantity') * F('product__cost_price')))
            )['total'] or Decimal('0')
            
            chart_data.append({
                'date': date,
                'sales': item['sales'],
                'profit': profit,
                'transactions': item['transactions']
            })

    serializer = SalesChartSerializer(chart_data, many=True)
    return Response(serializer.data)