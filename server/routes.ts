import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookingSchema } from "@shared/schema";
import { z } from "zod";

const flightSearchSchema = z.object({
  departure: z.string().min(1),
  destination: z.string().min(1),
  departureDate: z.string().min(1),
  passengers: z.string().optional()
});

const checkinSchema = z.object({
  bookingReference: z.string().min(1),
  lastName: z.string().min(1)
});

const flightStatusSchema = z.object({
  flightNumber: z.string().min(1),
  date: z.string().optional()
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all flights
  app.get("/api/flights", async (_req, res) => {
    try {
      const flights = await storage.getFlights();
      res.json(flights);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch flights" });
    }
  });

  // Search flights
  app.post("/api/flights/search", async (req, res) => {
    try {
      const { departure, destination, departureDate } = flightSearchSchema.parse(req.body);
      const flights = await storage.searchFlights(departure, destination, departureDate);
      res.json(flights);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid search parameters", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to search flights" });
      }
    }
  });

  // Get flight by ID
  app.get("/api/flights/:id", async (req, res) => {
    try {
      const flightId = parseInt(req.params.id);
      const flight = await storage.getFlight(flightId);
      
      if (!flight) {
        return res.status(404).json({ message: "Flight not found" });
      }
      
      res.json(flight);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch flight" });
    }
  });

  // Create booking
  app.post("/api/bookings", async (req, res) => {
    try {
      const bookingData = insertBookingSchema.parse(req.body);
      
      // Verify flight exists
      const flight = await storage.getFlight(bookingData.flightId);
      if (!flight) {
        return res.status(404).json({ message: "Flight not found" });
      }

      const booking = await storage.createBooking(bookingData);
      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid booking data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create booking" });
      }
    }
  });

  // Get booking by reference
  app.get("/api/bookings/:reference", async (req, res) => {
    try {
      const booking = await storage.getBookingByReference(req.params.reference);
      
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }
      
      res.json(booking);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch booking" });
    }
  });

  // Process check-in
  app.post("/api/checkin", async (req, res) => {
    try {
      const { bookingReference, lastName } = checkinSchema.parse(req.body);
      
      const checkin = await storage.processCheckin(bookingReference, lastName);
      
      if (!checkin) {
        return res.status(404).json({ message: "Booking not found or passenger name doesn't match" });
      }
      
      res.json(checkin);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid check-in data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to process check-in" });
      }
    }
  });

  // Get flight status
  app.post("/api/flight-status", async (req, res) => {
    try {
      const { flightNumber } = flightStatusSchema.parse(req.body);
      
      const flights = await storage.getFlights();
      const flight = flights.find(f => 
        f.flightNumber.toLowerCase() === flightNumber.toLowerCase()
      );
      
      if (!flight) {
        return res.status(404).json({ message: "Flight not found" });
      }
      
      // Mock flight status
      const statuses = ['On Time', 'Delayed', 'Boarding', 'Departed'];
      const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
      
      const flightStatus = {
        ...flight,
        status: randomStatus,
        gate: `A${Math.floor(Math.random() * 20) + 1}`,
        terminal: Math.floor(Math.random() * 5) + 1
      };
      
      res.json(flightStatus);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid flight status request", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to get flight status" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
