# musical-instrument_store.kg

React (Vite) + FastAPI + MySQL. Запустите MySQL; база musical_store и таблицы создаются сами. Настройки в backend/.env.

## Запуск (нужны ДВА терминала)
1. Бэкенд (Python):
   cd backend
   pip install -r requirements.txt
   uvicorn main:app --reload
2. Фронтенд (Node.js), в корне проекта:
   npm install
   npm run dev
3. Откройте http://localhost:5173

## Вход через Google (необязательно)
Скопируйте `.env.example` в `.env` (корень) и `backend/.env.example` в `backend/.env`, вставьте Client ID вида ...apps.googleusercontent.com.
Client secret (GOCSPX-...) не нужен.
