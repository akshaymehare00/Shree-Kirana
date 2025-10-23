#!/usr/bin/env python3
"""
Kirana Store Data Initialization Script
This script initializes the database with default data for a village-friendly Kirana store.
"""

import os
import django
from decimal import Decimal
from datetime import datetime, timedelta

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'kirana_store.settings')
django.setup()

from django.contrib.auth.models import User
from store.models import Unit, Category, Product, ShopSettings


def create_units():
    """Create default units"""
    units_data = [
        {
            'name': 'Kg / किलो',
            'base_unit': 'gram',
            'conversion_factor_to_base': 1000
        },
        {
            'name': 'Gram / ग्रॅम',
            'base_unit': 'gram',
            'conversion_factor_to_base': 1
        },
        {
            'name': 'Litre / लिटर',
            'base_unit': 'ml',
            'conversion_factor_to_base': 1000
        },
        {
            'name': 'ML / मिली',
            'base_unit': 'ml',
            'conversion_factor_to_base': 1
        },
        {
            'name': 'Piece / नग',
            'base_unit': 'piece',
            'conversion_factor_to_base': 1
        },
        {
            'name': 'Packet / पॅकेट',
            'base_unit': 'piece',
            'conversion_factor_to_base': 1
        },
        {
            'name': 'Dozen / डझन',
            'base_unit': 'piece',
            'conversion_factor_to_base': 12
        }
    ]
    
    created_units = {}
    for unit_data in units_data:
        unit, created = Unit.objects.get_or_create(
            name=unit_data['name'],
            defaults=unit_data
        )
        created_units[unit_data['name']] = unit
        if created:
            print(f"✅ Created unit: {unit.name}")
        else:
            print(f"📦 Unit already exists: {unit.name}")
    
    return created_units


def create_categories():
    """Create default categories"""
    categories_data = [
        {
            'name': 'Grocery / किराणा',
            'description': 'Basic grocery items like rice, dal, sugar, etc.'
        },
        {
            'name': 'Dairy / दूध उत्पादने',
            'description': 'Milk, curd, butter, cheese and other dairy products'
        },
        {
            'name': 'Oil & Ghee / तेल आणि तूप',
            'description': 'Cooking oils, ghee, and other fats'
        },
        {
            'name': 'Snacks / नाश्ता',
            'description': 'Biscuits, chips, namkeen and other snacks'
        },
        {
            'name': 'Beverages / पेये',
            'description': 'Tea, coffee, cold drinks, juices'
        },
        {
            'name': 'Spices / मसाले',
            'description': 'All types of spices and masalas'
        },
        {
            'name': 'Personal Care / वैयक्तिक काळजी',
            'description': 'Soap, shampoo, toothpaste, etc.'
        },
        {
            'name': 'Household / घरगुती',
            'description': 'Cleaning supplies, detergents, etc.'
        }
    ]
    
    created_categories = {}
    for cat_data in categories_data:
        category, created = Category.objects.get_or_create(
            name=cat_data['name'],
            defaults=cat_data
        )
        created_categories[cat_data['name']] = category
        if created:
            print(f"✅ Created category: {category.name}")
        else:
            print(f"📦 Category already exists: {category.name}")
    
    return created_categories


def create_products(units, categories):
    """Create sample products"""
    products_data = [
        # Grocery items
        {
            'name': 'साखर / Sugar',
            'category': 'Grocery / किराणा',
            'cost_price': Decimal('45.00'),
            'selling_price': Decimal('50.00'),
            'unit': 'Kg / किलो',
            'available_quantity': Decimal('50.000'),
            'reorder_level': Decimal('10.000'),
            'is_weighted': True
        },
        {
            'name': 'तांदूळ / Rice (Basmati)',
            'category': 'Grocery / किराणा',
            'cost_price': Decimal('55.00'),
            'selling_price': Decimal('60.00'),
            'unit': 'Kg / किलो',
            'available_quantity': Decimal('100.000'),
            'reorder_level': Decimal('20.000'),
            'is_weighted': True
        },
        {
            'name': 'तूर डाळ / Toor Dal',
            'category': 'Grocery / किराणा',
            'cost_price': Decimal('75.00'),
            'selling_price': Decimal('80.00'),
            'unit': 'Kg / किलो',
            'available_quantity': Decimal('25.000'),
            'reorder_level': Decimal('5.000'),
            'is_weighted': True
        },
        {
            'name': 'मूग डाळ / Moong Dal',
            'category': 'Grocery / किराणा',
            'cost_price': Decimal('95.00'),
            'selling_price': Decimal('100.00'),
            'unit': 'Kg / किलो',
            'available_quantity': Decimal('20.000'),
            'reorder_level': Decimal('5.000'),
            'is_weighted': True
        },
        
        # Oil & Ghee
        {
            'name': 'सूर्यफूल तेल / Sunflower Oil',
            'category': 'Oil & Ghee / तेल आणि तूप',
            'cost_price': Decimal('110.00'),
            'selling_price': Decimal('120.00'),
            'unit': 'Litre / लिटर',
            'available_quantity': Decimal('30.000'),
            'reorder_level': Decimal('5.000'),
            'is_weighted': False
        },
        {
            'name': 'गव्हाचे तेल / Wheat Oil',
            'category': 'Oil & Ghee / तेल आणि तूप',
            'cost_price': Decimal('105.00'),
            'selling_price': Decimal('115.00'),
            'unit': 'Litre / लिटर',
            'available_quantity': Decimal('20.000'),
            'reorder_level': Decimal('5.000'),
            'is_weighted': False
        },
        
        # Dairy
        {
            'name': 'दूध / Milk (Packet)',
            'category': 'Dairy / दूध उत्पादने',
            'cost_price': Decimal('22.00'),
            'selling_price': Decimal('25.00'),
            'unit': 'Packet / पॅकेट',
            'available_quantity': Decimal('50.000'),
            'reorder_level': Decimal('10.000'),
            'is_weighted': False,
            'expiry_date': datetime.now().date() + timedelta(days=2)
        },
        {
            'name': 'दही / Curd',
            'category': 'Dairy / दूध उत्पादने',
            'cost_price': Decimal('18.00'),
            'selling_price': Decimal('20.00'),
            'unit': 'Packet / पॅकेट',
            'available_quantity': Decimal('30.000'),
            'reorder_level': Decimal('10.000'),
            'is_weighted': False,
            'expiry_date': datetime.now().date() + timedelta(days=3)
        },
        
        # Snacks
        {
            'name': 'पार्ले-जी बिस्कीट / Parle-G Biscuit',
            'category': 'Snacks / नाश्ता',
            'cost_price': Decimal('4.50'),
            'selling_price': Decimal('5.00'),
            'unit': 'Packet / पॅकेट',
            'available_quantity': Decimal('100.000'),
            'reorder_level': Decimal('20.000'),
            'is_weighted': False
        },
        {
            'name': 'मॅगी नूडल्स / Maggi Noodles',
            'category': 'Snacks / नाश्ता',
            'cost_price': Decimal('11.00'),
            'selling_price': Decimal('12.00'),
            'unit': 'Packet / पॅकेट',
            'available_quantity': Decimal('50.000'),
            'reorder_level': Decimal('10.000'),
            'is_weighted': False
        },
        
        # Beverages
        {
            'name': 'चहा पत्ती / Tea Leaves',
            'category': 'Beverages / पेये',
            'cost_price': Decimal('180.00'),
            'selling_price': Decimal('200.00'),
            'unit': 'Kg / किलो',
            'available_quantity': Decimal('10.000'),
            'reorder_level': Decimal('2.000'),
            'is_weighted': True
        },
        
        # Spices
        {
            'name': 'हळद पूड / Turmeric Powder',
            'category': 'Spices / मसाले',
            'cost_price': Decimal('90.00'),
            'selling_price': Decimal('100.00'),
            'unit': 'Kg / किलो',
            'available_quantity': Decimal('5.000'),
            'reorder_level': Decimal('1.000'),
            'is_weighted': True
        },
        {
            'name': 'मिरची पूड / Red Chili Powder',
            'category': 'Spices / मसाले',
            'cost_price': Decimal('140.00'),
            'selling_price': Decimal('150.00'),
            'unit': 'Kg / किलो',
            'available_quantity': Decimal('8.000'),
            'reorder_level': Decimal('2.000'),
            'is_weighted': True
        },
        
        # Personal Care
        {
            'name': 'लाइफबॉय साबण / Lifebuoy Soap',
            'category': 'Personal Care / वैयक्तिक काळजी',
            'cost_price': Decimal('18.00'),
            'selling_price': Decimal('20.00'),
            'unit': 'Piece / नग',
            'available_quantity': Decimal('50.000'),
            'reorder_level': Decimal('10.000'),
            'is_weighted': False
        },
        {
            'name': 'कोलगेट टूथपेस्ट / Colgate Toothpaste',
            'category': 'Personal Care / वैयक्तिक काळजी',
            'cost_price': Decimal('45.00'),
            'selling_price': Decimal('50.00'),
            'unit': 'Piece / नग',
            'available_quantity': Decimal('25.000'),
            'reorder_level': Decimal('5.000'),
            'is_weighted': False
        }
    ]
    
    created_count = 0
    for product_data in products_data:
        category_name = product_data.pop('category')
        unit_name = product_data.pop('unit')
        
        product_data['category'] = categories[category_name]
        product_data['unit'] = units[unit_name]
        
        product, created = Product.objects.get_or_create(
            name=product_data['name'],
            defaults=product_data
        )
        
        if created:
            print(f"✅ Created product: {product.name}")
            created_count += 1
        else:
            print(f"📦 Product already exists: {product.name}")
    
    print(f"\n📊 Total products created: {created_count}")
    return created_count


def create_admin_user():
    """Create admin user"""
    if not User.objects.filter(username='admin').exists():
        admin_user = User.objects.create_superuser(
            username='admin',
            email='admin@kiranastore.com',
            password='admin123'
        )
        print(f"✅ Created admin user: {admin_user.username}")
        print(f"🔑 Password: admin123")
    else:
        print("📦 Admin user already exists")


def create_shop_settings():
    """Create default shop settings"""
    if not ShopSettings.objects.exists():
        shop_settings = ShopSettings.objects.create(
            shop_name="Shree Kirana Store",
            shop_name_marathi="श्री किराणा स्टोअर",
            address="Main Market, Village Name, District, State - 123456",
            phone="9876543210",
            email="shreekirana@gmail.com",
            owner_name="Shop Owner Name",
            gst_number="27XXXXX1234X1Z5"
        )
        print(f"✅ Created shop settings: {shop_settings.shop_name}")
    else:
        print("📦 Shop settings already exist")


def run():
    """Main function to initialize all data"""
    print("🚀 Starting Kirana Store Data Initialization...")
    print("=" * 60)
    
    try:
        # Create units
        print("\n📏 Creating Units...")
        units = create_units()
        
        # Create categories
        print("\n📂 Creating Categories...")
        categories = create_categories()
        
        # Create products
        print("\n🛍️  Creating Products...")
        create_products(units, categories)
        
        # Create admin user
        print("\n👤 Creating Admin User...")
        create_admin_user()
        
        # Create shop settings
        print("\n🏪 Creating Shop Settings...")
        create_shop_settings()
        
        print("\n" + "=" * 60)
        print("✅ Kirana Store initialization completed successfully!")
        print("\n📋 Summary:")
        print(f"   • Units: {Unit.objects.count()}")
        print(f"   • Categories: {Category.objects.count()}")
        print(f"   • Products: {Product.objects.count()}")
        print(f"   • Admin Users: {User.objects.filter(is_superuser=True).count()}")
        print(f"   • Shop Settings: {ShopSettings.objects.count()}")
        
        print("\n🌐 You can now access:")
        print("   • Django Admin: http://127.0.0.1:8000/admin/")
        print("   • API Endpoints: http://127.0.0.1:8000/api/")
        print("   • Username: admin")
        print("   • Password: admin123")
        
    except Exception as e:
        print(f"❌ Error during initialization: {str(e)}")
        raise


if __name__ == '__main__':
    run()