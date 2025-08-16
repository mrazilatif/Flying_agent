# models.py
from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from database import Base

class Flight(Base):
    __tablename__ = "flights"
    
    id = Column(Integer, primary_key=True, index=True)
    flight_number = Column(String, unique=True, index=True)
    departure = Column(String)
    destination = Column(String)
    departure_time = Column(DateTime)
    arrival_time = Column(DateTime)
    available_seats = Column(Integer)
    price = Column(Float)

class Booking(Base):
    __tablename__ = "bookings"
    
    id = Column(Integer, primary_key=True, index=True)
    flight_id = Column(Integer, index=True)
    passenger_name = Column(String)
    passenger_email = Column(String)
    seat_number = Column(String)
    booking_reference = Column(String, unique=True, index=True)
    is_confirmed = Column(Boolean, default=False)

class CheckIn(Base):
    __tablename__ = "check_ins"
    
    id = Column(Integer, primary_key=True, index=True)
    booking_reference = Column(String, index=True)
    flight_id = Column(Integer, index=True)
    checked_in = Column(Boolean, default=False)
    boarding_pass_issued = Column(Boolean, default=False)