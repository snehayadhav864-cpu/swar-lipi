@echo off
echo Installing Python dependencies...
pip install -r requirements.txt

echo Starting FastAPI backend...
uvicorn swarlipi_backend:app --reload --host 127.0.0.1 --port 8000

pause