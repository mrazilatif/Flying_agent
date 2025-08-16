# schemas.py
from pydantic import BaseModel
from datetime import datetime

class Flight(BaseModel):
    id: int
    flight_number: str
    departure: str
    destination: str
    departure_time: datetime
    arrival_time: datetime
    available_seats: int
    price: float

    class Config:
        orm_mode = True

class BookingCreate(BaseModel):
    flight_id: int
    passenger_name: str
    passenger_email: str
    seat_number: str

class BookingResponse(BaseModel):
    booking_reference: str
    passenger_name: str
    flight_number: str
    departure: str
    destination: str
    departure_time: datetime
    seat_number: str
    is_confirmed: bool

    class Config:
        orm_mode = True