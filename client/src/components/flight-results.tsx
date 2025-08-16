import { Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flight } from "@shared/schema";
import { formatTime, formatPrice } from "@/lib/utils";

interface FlightResultsProps {
  flights: Flight[];
  onSelectFlight: (flight: Flight) => void;
}

export default function FlightResults({ flights, onSelectFlight }: FlightResultsProps) {
  if (flights.length === 0) {
    return (
      <div className="text-center py-8">
        <Plane className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No flights found</h3>
        <p className="text-gray-600">Try adjusting your search criteria or try a different route.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-900">Available Flights</h3>
      <div className="space-y-4">
        {flights.map((flight) => (
          <Card key={flight.id} className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <span className="text-lg font-semibold text-gray-900">{flight.flightNumber}</span>
                    <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800">
                      Available
                    </Badge>
                  </div>
                  <div className="flex items-center text-gray-600 mb-4">
                    <div className="text-center">
                      <div className="font-semibold text-gray-900">
                        {formatTime(new Date(flight.departureTime))}
                      </div>
                      <div className="text-sm">{flight.departure}</div>
                    </div>
                    <div className="flex-1 mx-4">
                      <div className="relative">
                        <div className="border-t border-gray-300"></div>
                        <Plane className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-gray-500 h-4 w-4" />
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900">
                        {formatTime(new Date(flight.arrivalTime))}
                      </div>
                      <div className="text-sm">{flight.destination}</div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {flight.availableSeats} seats available
                  </div>
                </div>
                <div className="text-right mt-4 md:mt-0">
                  <div className="text-2xl font-bold text-airline-blue mb-2">
                    {formatPrice(flight.price)}
                  </div>
                  <Button 
                    onClick={() => onSelectFlight(flight)}
                    className="bg-airline-blue hover:bg-airline-light text-white px-6 py-2"
                  >
                    Select Flight
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
