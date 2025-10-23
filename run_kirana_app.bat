@echo off
echo ===============================
echo  Shree Kirana Store - App Start
echo ===============================

echo Checking if virtual environment exists...
if exist "backend\venv\Scripts\activate" (
    echo Virtual environment found, activating...
    call backend\venv\Scripts\activate
) else (
    echo Virtual environment not found, creating...
    cd backend
    python -m venv venv
    call venv\Scripts\activate
    pip install django djangorestframework django-cors-headers pillow django-extensions
    cd ..
)

echo Running Migrations and Init Data...
cd backend
python manage.py migrate
python manage.py runscript init_kirana_data

echo Starting Django Backend...
start cmd /k "python manage.py runserver"

echo Starting React Frontend...
cd ..\frontend

echo Installing frontend dependencies if needed...
if not exist "node_modules" (
    echo Installing npm packages...
    npm install
)

start cmd /k "npm run dev"

echo.
echo ✅ Backend:  http://127.0.0.1:8000
echo ✅ Frontend: http://127.0.0.1:5173
echo ✅ Admin:    http://127.0.0.1:8000/admin/
echo.
echo 🔑 Admin Login:
echo    Username: admin
echo    Password: admin123
echo.
echo Press any key to exit...
pause