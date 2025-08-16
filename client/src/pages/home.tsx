import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/navigation";
import FlightSearch from "@/components/flight-search";
import FlightResults from "@/components/flight-results";
import BookingForm from "@/components/booking-form";
import CheckinForm from "@/components/checkin-form";
import FlightStatus from "@/components/flight-status";
import { apiRequest } from "@/lib/queryClient";
import { Flight, Booking, Checkin } from "@shared/schema";

type TabType = 'booking' | 'checkin' | 'status';

interface SearchData {
  tripType: string;
  departure: string;
  destination: string;
  departureDate: string;
  passengers: string;
}

interface BookingFormData {
  passengerName: string;
  passengerEmail: string;
  passengerPhone?: string;
  seatPreference?: string;
}

interface CheckinFormData {
  bookingReference: string;
  lastName: string;
}

interface StatusFormData {
  flightNumber: string;
  date?: string;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('booking');
  const [searchResults, setSearchResults] = useState<Flight[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);
  const [checkinResult, setCheckinResult] = useState<Checkin | null>(null);
  const [flightStatusResult, setFlightStatusResult] = useState<any>(null);
  const { toast } = useToast();

  // Flight search mutation
  const searchFlightsMutation = useMutation({
    mutationFn: async (searchData: SearchData) => {
      const response = await apiRequest('POST', '/api/flights/search', searchData);
      return response.json();
    },
    onSuccess: (flights: Flight[]) => {
      setSearchResults(flights);
      if (flights.length === 0) {
        toast({
          title: "No flights found",
          description: "Try adjusting your search criteria or try a different route.",
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Search failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Booking mutation
  const bookingMutation = useMutation({
    mutationFn: async (bookingData: BookingFormData & { flightId: number }) => {
      const response = await apiRequest('POST', '/api/bookings', bookingData);
      return response.json();
    },
    onSuccess: (booking: Booking) => {
      setCompletedBooking(booking);
      toast({
        title: "Booking confirmed!",
        description: `Your booking reference is ${booking.bookingReference}`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Booking failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Check-in mutation
  const checkinMutation = useMutation({
    mutationFn: async (checkinData: CheckinFormData) => {
      const response = await apiRequest('POST', '/api/checkin', checkinData);
      return response.json();
    },
    onSuccess: (checkin: Checkin) => {
      setCheckinResult(checkin);
      toast({
        title: "Check-in successful!",
        description: "Your boarding pass is ready.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Check-in failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Flight status mutation
  const flightStatusMutation = useMutation({
    mutationFn: async (statusData: StatusFormData) => {
      const response = await apiRequest('POST', '/api/flight-status', statusData);
      return response.json();
    },
    onSuccess: (status: any) => {
      setFlightStatusResult(status);
    },
    onError: (error: Error) => {
      toast({
        title: "Status check failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleTabChange = (tab: string) => {
    setActiveTab(tab as TabType);
    // Reset state when switching tabs
    setSearchResults([]);
    setSelectedFlight(null);
    setCompletedBooking(null);
    setCheckinResult(null);
    setFlightStatusResult(null);
  };

  const handleFlightSearch = (searchData: SearchData) => {
    searchFlightsMutation.mutate(searchData);
  };

  const handleFlightSelect = (flight: Flight) => {
    setSelectedFlight(flight);
  };

  const handleBookingSubmit = (bookingData: BookingFormData) => {
    if (!selectedFlight) return;
    bookingMutation.mutate({
      ...bookingData,
      flightId: selectedFlight.id,
    });
  };

  const handleBookingCancel = () => {
    if (completedBooking) {
      setCompletedBooking(null);
      setSelectedFlight(null);
      setSearchResults([]);
    } else {
      setSelectedFlight(null);
    }
  };

  const handleCheckinSubmit = (checkinData: CheckinFormData) => {
    checkinMutation.mutate(checkinData);
  };

  const handleStatusSubmit = (statusData: StatusFormData) => {
    flightStatusMutation.mutate(statusData);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation activeTab={activeTab} onTabChange={handleTabChange} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'booking' && (
          <div className="space-y-8">
            {!selectedFlight && !completedBooking && (
              <FlightSearch 
                onSearch={handleFlightSearch}
                isLoading={searchFlightsMutation.isPending}
              />
            )}
            
            {searchResults.length > 0 && !selectedFlight && (
              <FlightResults 
                flights={searchResults}
                onSelectFlight={handleFlightSelect}
              />
            )}
            
            {selectedFlight && (
              <BookingForm
                flight={selectedFlight}
                onSubmit={handleBookingSubmit}
                onCancel={handleBookingCancel}
                isLoading={bookingMutation.isPending}
                booking={completedBooking}
              />
            )}
          </div>
        )}

        {activeTab === 'checkin' && (
          <CheckinForm
            onSubmit={handleCheckinSubmit}
            isLoading={checkinMutation.isPending}
            checkin={checkinResult}
          />
        )}

        {activeTab === 'status' && (
          <FlightStatus
            onSubmit={handleStatusSubmit}
            isLoading={flightStatusMutation.isPending}
            flightStatus={flightStatusResult}
          />
        )}
      </main>
    </div>
  );
}
