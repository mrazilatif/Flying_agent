import { Flight, Booking, Checkin, InsertFlight, InsertBooking, InsertCheckin } from "@shared/schema";

export interface IStorage {
  // Flight operations
  getFlights(): Promise<Flight[]>;
  getFlight(id: number): Promise<Flight | undefined>;
  createFlight(flight: InsertFlight): Promise<Flight>;
  searchFlights(departure: string, destination: string, departureDate: string): Promise<Flight[]>;
  
  // Booking operations
  getBooking(id: number): Promise<Booking | undefined>;
  getBookingByReference(reference: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  confirmBooking(bookingReference: string): Promise<Booking | undefined>;
  
  // Check-in operations
  getCheckin(bookingReference: string): Promise<Checkin | undefined>;
  createCheckin(checkin: InsertCheckin): Promise<Checkin>;
  processCheckin(bookingReference: string, lastName: string): Promise<Checkin | undefined>;
}

export class MemStorage implements IStorage {
  private flights: Map<number, Flight>;
  private bookings: Map<number, Booking>;
  private checkins: Map<number, Checkin>;
  private currentFlightId: number;
  private currentBookingId: number;
  private currentCheckinId: number;

  constructor() {
    this.flights = new Map();
    this.bookings = new Map();
    this.checkins = new Map();
    this.currentFlightId = 1;
    this.currentBookingId = 1;
    this.currentCheckinId = 1;
    
    this.seedData();
  }

  private seedData() {
    // Seed some initial flights
    const sampleFlights: InsertFlight[] = [
      {
        flightNumber: "FA123",
        departure: "NYC",
        destination: "LON",
        departureTime: new Date("2024-02-15T08:00:00Z"),
        arrivalTime: new Date("2024-02-15T20:00:00Z"),
        availableSeats: 45,
        price: "650.00"
      },
      {
        flightNumber: "FA456",
        departure: "LAX",
        destination: "PAR",
        departureTime: new Date("2024-02-15T14:30:00Z"),
        arrivalTime: new Date("2024-02-16T09:45:00Z"),
        availableSeats: 32,
        price: "720.00"
      },
      {
        flightNumber: "FA789",
        departure: "CHI",
        destination: "TOK",
        departureTime: new Date("2024-02-15T22:15:00Z"),
        arrivalTime: new Date("2024-02-17T04:30:00Z"),
        availableSeats: 28,
        price: "890.00"
      }
    ];

    sampleFlights.forEach(flight => {
      this.createFlight(flight);
    });
  }

  async getFlights(): Promise<Flight[]> {
    return Array.from(this.flights.values());
  }

  async getFlight(id: number): Promise<Flight | undefined> {
    return this.flights.get(id);
  }

  async createFlight(insertFlight: InsertFlight): Promise<Flight> {
    const id = this.currentFlightId++;
    const flight: Flight = { ...insertFlight, id };
    this.flights.set(id, flight);
    return flight;
  }

  async searchFlights(departure: string, destination: string, departureDate: string): Promise<Flight[]> {
    const targetDate = new Date(departureDate);
    return Array.from(this.flights.values()).filter(flight => 
      flight.departure === departure && 
      flight.destination === destination &&
      flight.departureTime.toDateString() === targetDate.toDateString()
    );
  }

  async getBooking(id: number): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getBookingByReference(reference: string): Promise<Booking | undefined> {
    return Array.from(this.bookings.values()).find(
      booking => booking.bookingReference === reference
    );
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = this.currentBookingId++;
    const bookingReference = 'FA' + Math.random().toString(36).substr(2, 6).toUpperCase();
    
    // Generate seat assignment
    const seatNumber = Math.floor(Math.random() * 30) + 1;
    const seatLetter = ['A', 'B', 'C', 'D', 'E', 'F'][Math.floor(Math.random() * 6)];
    const assignedSeat = `${seatNumber}${seatLetter}`;
    
    const booking: Booking = { 
      ...insertBooking, 
      id, 
      bookingReference,
      seatNumber: assignedSeat,
      isConfirmed: true,
      createdAt: new Date()
    };
    
    this.bookings.set(id, booking);
    return booking;
  }

  async confirmBooking(bookingReference: string): Promise<Booking | undefined> {
    const booking = Array.from(this.bookings.values()).find(
      b => b.bookingReference === bookingReference
    );
    if (booking) {
      booking.isConfirmed = true;
      this.bookings.set(booking.id, booking);
    }
    return booking;
  }

  async getCheckin(bookingReference: string): Promise<Checkin | undefined> {
    return Array.from(this.checkins.values()).find(
      checkin => checkin.bookingReference === bookingReference
    );
  }

  async createCheckin(insertCheckin: InsertCheckin): Promise<Checkin> {
    const id = this.currentCheckinId++;
    const checkin: Checkin = { 
      ...insertCheckin, 
      id,
      checkedIn: false,
      boardingPassIssued: false
    };
    this.checkins.set(id, checkin);
    return checkin;
  }

  async processCheckin(bookingReference: string, lastName: string): Promise<Checkin | undefined> {
    const booking = await this.getBookingByReference(bookingReference);
    if (!booking) return undefined;
    
    // Simple name matching (in real app, would be more sophisticated)
    if (!booking.passengerName.toLowerCase().includes(lastName.toLowerCase())) {
      return undefined;
    }

    let checkin = await this.getCheckin(bookingReference);
    
    if (!checkin) {
      // Create new check-in
      const gate = `A${Math.floor(Math.random() * 20) + 1}`;
      const boardingTime = new Date(Date.now() + 86400000); // Tomorrow
      
      checkin = await this.createCheckin({
        bookingReference,
        flightId: booking.flightId,
        seatAssigned: booking.seatNumber || 'TBD',
        gate,
        boardingTime
      });
    }
    
    // Process check-in
    checkin.checkedIn = true;
    checkin.boardingPassIssued = true;
    this.checkins.set(checkin.id, checkin);
    
    return checkin;
  }
}

export const storage = new MemStorage();
