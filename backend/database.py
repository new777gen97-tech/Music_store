import os
from pathlib import Path

import pymysql
from dotenv import load_dotenv

BASE = Path(__file__).parent
# override: пустая переменная Windows не перебьёт .env; utf-8-sig: файл из «Блокнота» с BOM
ENV_FILE = BASE / ".env"
if not ENV_FILE.exists():
    ENV_FILE = BASE / ".env.txt"  # «Блокнот» иногда добавляет .txt
load_dotenv(ENV_FILE, override=True, encoding="utf-8-sig")
DB_NAME = os.getenv("DB_NAME", "musical_store")


class DB:
    """Параметры передаются отдельно от SQL, это защищает от инъекций."""

    def __init__(self):
        if not os.getenv("DB_PASSWORD"):
            raise RuntimeError(f"Нет DB_PASSWORD. Добавьте строку в файл {BASE / '.env'}")
        self.conn = pymysql.connect(
            host=os.getenv("DB_HOST", "127.0.0.1"),
            port=int(os.getenv("DB_PORT", "3306")),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASSWORD", ""),
            database=DB_NAME,
            charset="utf8mb4",
            cursorclass=pymysql.cursors.DictCursor,
        )

    def execute(self, sql, params=()):
        cur = self.conn.cursor()
        cur.execute(sql.replace("?", "%s"), params or None)
        return cur

    def commit(self):
        self.conn.commit()

    def close(self):
        self.conn.close()


def connect() -> DB:
    return DB()


def get_db():
    conn = connect()
    try:
        yield conn
    finally:
        conn.close()
