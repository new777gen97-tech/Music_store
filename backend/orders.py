"""Сессии входа и бланки заказов (удаления заказов нет)."""
import secrets
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field

from database import get_db

router = APIRouter(prefix="/api")


def new_session(db, email=None, name=None):
    token = secrets.token_urlsafe(32)
    db.execute("INSERT INTO sessions (token, email, name) VALUES (?, ?, ?)", (token, email, name))
    db.commit()
    return token


def current_email(authorization: str = Header(""), db=Depends(get_db)):
    row = db.execute("SELECT email FROM sessions WHERE token = ?",
                     (authorization.removeprefix("Bearer "),)).fetchone()
    if not row or not row["email"]:
        raise HTTPException(401, "Выйдите и войдите заново")
    return row["email"]


class Order(BaseModel):
    slug: str = Field(pattern=r"^[a-z0-9-]{1,64}$")
    brand: str = Field(min_length=1, max_length=64)
    qty: int = Field(ge=1, le=99)
    payment: Literal["obank", "mbank"]
    city: str = Field(min_length=2, max_length=80)
    address: str = Field(min_length=5, max_length=255)
    confirm: bool = False


@router.post("/orders")
def create_order(o: Order, email=Depends(current_email), db=Depends(get_db)):
    row = db.execute("SELECT price, count FROM brand_stock WHERE slug = ? AND brand = ?",
                     (o.slug, o.brand)).fetchone()
    if not row:
        raise HTTPException(404, "Такого товара нет")
    if o.qty > row["count"]:
        raise HTTPException(400, f"В наличии только {row['count']} шт.")
    local = o.city.strip().lower() == "бишкек"
    days, delivery = ("1–2 дня", 200) if local else ("3–7 дней", 500)
    total = row["price"] * o.qty + delivery
    if o.confirm:
        db.execute("INSERT INTO orders (email, slug, brand, qty, payment, city, address, days, total) "
                   "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                   (email, o.slug, o.brand, o.qty, o.payment, o.city, o.address, days, total))
        db.commit()
    return {"days": days, "delivery": delivery, "total": total}


@router.get("/orders")
def my_orders(email=Depends(current_email), db=Depends(get_db)):
    return db.execute("SELECT * FROM orders WHERE email = ? ORDER BY id DESC", (email,)).fetchall()
