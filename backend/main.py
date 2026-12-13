import hashlib
import hmac
import os
import time
import re

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from database import get_db
from orders import new_session, router

load_dotenv()
# Запуск: uvicorn main:app --reload
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
CART_ID_RE = re.compile(r"^[A-Za-z0-9-]{8,64}$")


app = FastAPI(title="Musical Instrument Store API")

app.include_router(router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173",
                   "https://whoops-professor-hardwired.ngrok-free.dev"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- Каталог ----------

def _instrument(db, row) -> dict:
    brands = db.execute(
        "SELECT brand AS name, count, price FROM brand_stock WHERE slug = ? ORDER BY count DESC, brand",
        (row["slug"],),
    ).fetchall()
    brands = [dict(b) for b in brands]
    return {
        "slug": row["slug"],
        "name": row["name"],
        "text": row["text"],
        "image": row["image"],
        "total": sum(b["count"] for b in brands),
        "brands": brands,
    }


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/instruments")
def list_instruments(db=Depends(get_db)):
    rows = db.execute("SELECT * FROM instruments ORDER BY sort").fetchall()
    return [_instrument(db, r) for r in rows]


@app.get("/api/instruments/{slug}")
def get_instrument(slug: str, db=Depends(get_db)):
    row = db.execute("SELECT * FROM instruments WHERE slug = ?", (slug,)).fetchone()
    if row is None:
        raise HTTPException(404, "Инструмент не найден")
    return _instrument(db, row)


# ---------- Корзина ----------

class CartItemIn(BaseModel):
    slug: str = Field(pattern=r"^[a-z0-9-]{1,64}$")
    brand: str = Field(min_length=1, max_length=64)
    qty: int = Field(default=1, ge=0, le=999)


def _check_cart_id(cart_id: str) -> str:
    if not CART_ID_RE.match(cart_id):
        raise HTTPException(400, "Неверный идентификатор корзины")
    return cart_id


def _stock(db, slug: str, brand: str) -> int:
    row = db.execute(
        "SELECT count FROM brand_stock WHERE slug = ? AND brand = ?", (slug, brand)
    ).fetchone()
    if row is None:
        raise HTTPException(404, "Такого товара нет в каталоге")
    return row["count"]


def _cart(db, cart_id: str) -> dict:
    rows = db.execute(
        """
        SELECT c.slug, c.brand, c.qty, i.name AS instrument, s.count AS stock, s.price
        FROM cart_items c
        JOIN instruments i ON i.slug = c.slug
        JOIN brand_stock s ON s.slug = c.slug AND s.brand = c.brand
        WHERE c.cart_id = ?
        ORDER BY i.sort, c.brand
        """,
        (cart_id,),
    ).fetchall()
    items = [dict(r) for r in rows]
    return {"items": items, "count": sum(i["qty"] for i in items),
            "total": sum(i["qty"] * i["price"] for i in items)}


@app.get("/api/cart/{cart_id}")
def get_cart(cart_id: str, db=Depends(get_db)):
    return _cart(db, _check_cart_id(cart_id))


@app.post("/api/cart/{cart_id}/items")
def add_to_cart(cart_id: str, body: CartItemIn, db=Depends(get_db)):
    """Добавляет товар (qty штук) к тому, что уже лежит в корзине."""
    _check_cart_id(cart_id)
    stock = _stock(db, body.slug, body.brand)
    row = db.execute(
        "SELECT qty FROM cart_items WHERE cart_id = ? AND slug = ? AND brand = ?",
        (cart_id, body.slug, body.brand),
    ).fetchone()
    new_qty = (row["qty"] if row else 0) + max(body.qty, 1)
    if new_qty > stock:
        raise HTTPException(409, f"В наличии только {stock} шт.")
    db.execute(
        "INSERT INTO cart_items (cart_id, slug, brand, qty) VALUES (?, ?, ?, ?) "
        "ON DUPLICATE KEY UPDATE qty = VALUES(qty)",
        (cart_id, body.slug, body.brand, new_qty),
    )
    db.commit()
    return _cart(db, cart_id)


@app.put("/api/cart/{cart_id}/items")
def set_cart_qty(cart_id: str, body: CartItemIn, db=Depends(get_db)):
    """Устанавливает точное количество. 0 удаляет позицию."""
    _check_cart_id(cart_id)
    if body.qty == 0:
        db.execute(
            "DELETE FROM cart_items WHERE cart_id = ? AND slug = ? AND brand = ?",
            (cart_id, body.slug, body.brand),
        )
    else:
        stock = _stock(db, body.slug, body.brand)
        if body.qty > stock:
            raise HTTPException(409, f"В наличии только {stock} шт.")
        db.execute(
            "INSERT INTO cart_items (cart_id, slug, brand, qty) VALUES (?, ?, ?, ?) "
            "ON DUPLICATE KEY UPDATE qty = VALUES(qty)",
            (cart_id, body.slug, body.brand, body.qty),
        )
    db.commit()
    return _cart(db, cart_id)


@app.delete("/api/cart/{cart_id}")
def clear_cart(cart_id: str, db=Depends(get_db)):
    _check_cart_id(cart_id)
    db.execute("DELETE FROM cart_items WHERE cart_id = ?", (cart_id,))
    db.commit()
    return _cart(db, cart_id)


# ---------- Вход через Google ----------

class GoogleToken(BaseModel):
    credential: str = Field(min_length=20, max_length=4096)


@app.post("/api/auth/google")
def auth_google(body: GoogleToken, db=Depends(get_db)):
    """Проверяет ID-токен Google и сохраняет пользователя в базе."""
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(500, "GOOGLE_CLIENT_ID не задан в backend/.env")
    from google.auth.transport import requests as g_requests
    from google.oauth2 import id_token

    try:
        info = id_token.verify_oauth2_token(
            body.credential, g_requests.Request(), GOOGLE_CLIENT_ID
        )
    except ValueError:
        raise HTTPException(401, "Неверный токен Google")
    user = {"email": info.get("email"), "name": info.get("name"), "picture": info.get("picture")}
    db.execute(
        "INSERT INTO users (email, name, picture) VALUES (?, ?, ?) "
        "ON DUPLICATE KEY UPDATE name = VALUES(name), picture = VALUES(picture), "
        "last_login = CURRENT_TIMESTAMP",
        (user["email"], user["name"], user["picture"]),
    )
    db.commit()
    return {"user": {**user, "token": new_session(db, user["email"], user["name"])}}


class TelegramAuth(BaseModel):
    id: int
    first_name: str = Field(default="", max_length=128)
    last_name: str | None = Field(default=None, max_length=128)
    username: str | None = Field(default=None, max_length=64)
    photo_url: str | None = Field(default=None, max_length=512)
    auth_date: int
    hash: str = Field(pattern=r"^[0-9a-f]{64}$")


@app.post("/api/auth/telegram")
def auth_telegram(body: TelegramAuth, db=Depends(get_db)):
    """Проверяет подпись Telegram токеном бота (без запросов к Telegram)."""
    token = os.getenv("TELEGRAM_BOT_TOKEN", "")
    if not token:
        raise HTTPException(500, "TELEGRAM_BOT_TOKEN не задан в backend/.env")
    data = body.model_dump(exclude_unset=True, exclude_none=True, exclude={"hash"})
    check = "\n".join(f"{k}={data[k]}" for k in sorted(data))
    sign = hmac.new(hashlib.sha256(token.encode()).digest(), check.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sign, body.hash) or time.time() - body.auth_date > 86400:
        raise HTTPException(401, "Неверные данные Telegram")
    name = " ".join(x for x in (body.first_name, body.last_name) if x) or body.username or "Telegram"
    user = {"email": f"tg:{body.id}", "name": name, "picture": body.photo_url}
    db.execute(
        "INSERT INTO users (email, name, picture) VALUES (?, ?, ?) "
        "ON DUPLICATE KEY UPDATE name = VALUES(name), picture = VALUES(picture)",
        (user["email"], user["name"], user["picture"]),
    )
    db.commit()
    return {"user": {**user, "token": new_session(db, user["email"], name)}}
