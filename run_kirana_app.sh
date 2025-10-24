#!/bin/bash

echo "🚀 Starting Shree Kirana Store System"
echo "======================================"

# Check if Python 3 is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3 first."
    exit 1
fi

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Setup backend
echo "🔧 Setting up backend..."
cd backend || exit

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies if requirements.txt exists, otherwise install manually
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt
else
    echo "Installing Django dependencies..."
    pip install django djangorestframework django-cors-headers pillow django-extensions
fi

# Run migrations and initialize data
echo "Running migrations..."
python3 manage.py migrate

echo "Initializing sample data..."
python3 manage.py runscript init_kirana_data

# Start backend server in background
echo "Starting Django backend server..."
nohup python3 manage.py runserver > ../backend.log 2>&1 &
BACKEND_PID=$!

# Setup frontend
echo "🔧 Setting up frontend..."
cd ../frontend || exit

# Install npm dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing npm packages..."
    npm install
fi

# Start frontend server in background
echo "Starting React frontend server..."
nohup npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!

# Wait a moment for servers to start
sleep 3

echo ""
echo "✅ Shree Kirana Store is now running!"
echo "======================================"
echo "🌐 Frontend: http://localhost:5173"
echo "🔧 Backend:  http://localhost:8000"
echo "👤 Admin:    http://localhost:8000/admin/"
echo ""
echo "🔑 Admin Login Credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "📋 Process IDs:"
echo "   Backend PID:  $BACKEND_PID"
echo "   Frontend PID: $FRONTEND_PID"
echo ""
echo "📝 Logs:"
echo "   Backend:  backend.log"
echo "   Frontend: frontend.log"
echo ""
echo "⏹️  To stop the servers:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "Press Ctrl+C to stop monitoring or close this terminal"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup INT TERM

# Keep script running and monitor processes
while true; do
    if ! kill -0 $BACKEND_PID 2>/dev/null; then
        echo "❌ Backend server stopped unexpectedly"
        break
    fi
    if ! kill -0 $FRONTEND_PID 2>/dev/null; then
        echo "❌ Frontend server stopped unexpectedly"
        break
    fi
    sleep 5
done

cleanup