# 🏪 Shree Kirana Store - Village Friendly Grocery Management System

A comprehensive, village-friendly grocery store management system built with Django REST Framework and React. Designed specifically for Indian Kirana stores with bilingual support (English/Marathi).

## ✨ Features

### 🎯 Core Functionality
- **Product Management** - Add, edit, and manage products with categories
- **Stock Management** - Real-time inventory tracking with low stock alerts
- **POS/Billing System** - Easy-to-use point of sale with multiple payment modes
- **Purchase Management** - Track supplier purchases and auto-update stock
- **Sales Analytics** - Daily, monthly, and yearly sales reports with charts
- **Profit Tracking** - Automatic profit calculation per product and sale

### 🌍 Village-Friendly Features
- **Bilingual Interface** - English and Marathi labels throughout
- **Simple UI** - Large buttons and clear navigation for easy use
- **Sell by Amount** - Calculate quantity when customer pays specific amount
- **Cash/Credit/UPI Support** - Multiple payment modes
- **Expiry Tracking** - Monitor product expiry dates
- **Low Stock Alerts** - Automatic reorder level notifications

### 📊 Business Intelligence
- **Dashboard Analytics** - Real-time sales, profit, and stock overview
- **Interactive Charts** - Visual representation of sales trends
- **Customer Management** - Track customer purchases and credit
- **Profit Analysis** - Detailed profit margins and calculations

## 🚀 Quick Start

### One-Click Setup

**Windows:**
```bash
run_kirana_app.bat
```

**Linux/Mac:**
```bash
./run_kirana_app.sh
```

### Manual Setup

#### Backend (Django)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runscript init_kirana_data
python manage.py runserver
```

#### Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

## 🌐 Access Points

- **Frontend Application**: http://127.0.0.1:5173
- **Backend API**: http://127.0.0.1:8000/api/
- **Django Admin**: http://127.0.0.1:8000/admin/

### 🔑 Default Login
- **Username**: admin
- **Password**: admin123

## 📱 Application Screens

### 1. Dashboard / डॅशबोर्ड
- Today's sales and profit overview
- Monthly and yearly analytics
- Low stock and expiry alerts
- Interactive sales charts

### 2. Products / उत्पादने
- Complete product catalog
- Add/edit products with images
- Category-wise organization
- Stock level monitoring

### 3. POS / बिलिंग सिस्टम
- Quick product search and selection
- Sell by quantity or amount
- Multiple payment modes
- Instant invoice generation
- Real-time profit calculation

### 4. Stock Management / स्टॉक व्यवस्थापन
- Current stock levels
- Low stock alerts
- Expiry date tracking
- Manual stock adjustments

### 5. Purchase / खरेदी
- Supplier purchase tracking
- Automatic stock updates
- Purchase history

### 6. Sales / विक्री
- Complete sales history
- Customer-wise tracking
- Payment mode analysis

## 🛠️ Technology Stack

### Backend
- **Django 5.2.7** - Web framework
- **Django REST Framework** - API development
- **SQLite** - Database (default)
- **Pillow** - Image handling
- **Django CORS Headers** - Cross-origin requests

### Frontend
- **React 19** - UI framework
- **Vite** - Build tool
- **Material-UI (MUI)** - Component library
- **Recharts** - Data visualization
- **Axios** - HTTP client
- **React Router** - Navigation

## 📁 Project Structure

```
ShreeKiranaStore/
├── backend/                    # Django backend
│   ├── kirana_store/          # Main project settings
│   ├── store/                 # Store app with models, views, APIs
│   ├── scripts/               # Data initialization scripts
│   ├── manage.py              # Django management
│   └── requirements.txt       # Python dependencies
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/            # Application pages
│   │   ├── services/         # API services
│   │   └── App.jsx           # Main app component
│   ├── package.json          # Node dependencies
│   └── vite.config.js        # Vite configuration
├── run_kirana_app.bat        # Windows runner
├── run_kirana_app.sh         # Linux/Mac runner
└── README.md                 # This file
```

## 🗄️ Database Models

### Core Models
- **Unit** - Measurement units (Kg, Gram, Litre, Piece)
- **Category** - Product categories (Grocery, Dairy, Oil, etc.)
- **Product** - Product information with pricing and stock
- **Purchase/PurchaseItem** - Supplier purchases
- **Sale/SaleItem** - Customer sales
- **StockTransaction** - All stock movements
- **ShopSettings** - Store configuration

## 🔧 API Endpoints

### Products
- `GET /api/products/` - List all products
- `POST /api/products/` - Create new product
- `GET /api/products/{id}/` - Get product details
- `PUT /api/products/{id}/` - Update product
- `DELETE /api/products/{id}/` - Delete product
- `GET /api/products/low_stock/` - Get low stock products
- `GET /api/products/expiring_soon/` - Get expiring products

### Sales
- `GET /api/sales/` - List all sales
- `POST /api/sales/` - Create new sale
- `POST /api/sales/sell_by_amount/` - Sell by amount calculation

### Dashboard
- `GET /api/dashboard/stats/` - Get dashboard statistics
- `GET /api/dashboard/chart-data/` - Get chart data

## 🎨 UI Features

### Marathi-English Labels
All form fields and buttons include both English and Marathi text:
- "Product Name / वस्तूचे नाव"
- "Selling Price / विक्री किंमत"
- "Available Quantity / उपलब्ध प्रमाण"

### Responsive Design
- Mobile-friendly interface
- Large touch-friendly buttons
- Clear typography with Devanagari font support

### Color Scheme
- Primary: Green (#2e7d32) - Suitable for grocery stores
- Secondary: Orange (#ff6f00) - Accent color
- Clean, modern card-based layout

## 💡 Business Logic

### Stock Management
- Quantities stored in base units for consistency
- Automatic stock updates on purchase/sale
- Low stock alerts based on reorder levels
- Expiry date tracking and alerts

### Pricing & Profit
- Cost price vs selling price tracking
- Automatic profit calculation per item and sale
- Support for weighted items (sold by Kg/gram)
- Discount support in sales

### Sales by Amount
When customer pays a specific amount:
```
Example: Sugar ₹50/kg, Customer pays ₹20
Calculated quantity: ₹20 ÷ ₹50 = 0.4 kg = 400g
```

## 🔒 Security Features

- Django's built-in security features
- CORS protection for API access
- Input validation and sanitization
- Secure admin interface

## 📈 Future Enhancements

- [ ] Barcode scanning support
- [ ] SMS notifications for low stock
- [ ] Multi-store support
- [ ] Advanced reporting with PDF export
- [ ] Customer loyalty program
- [ ] GST calculation and invoicing
- [ ] Backup and restore functionality

## 🤝 Contributing

This project is designed for village Kirana stores. Contributions are welcome to make it more accessible and feature-rich.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

Built with love for Indian village shopkeepers to digitize their businesses with ease.

---

**श्री किराणा स्टोअर - आपल्या गावातील दुकानासाठी आधुनिक तंत्रज्ञान**