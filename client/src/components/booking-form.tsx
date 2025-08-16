import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Flight, Booking } from "@shared/schema";
import { formatTime, formatDate, formatPrice } from "@/lib/utils";
import { Check } from "lucide-react";

const bookingSchema = z.object({
  passengerName: z.string().min(2, "Please enter passenger full name"),
  passengerEmail: z.string().email("Please enter a valid email address"),
  passengerPhone: z.string().optional(),
  seatPreference: z.string().optional(),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingFormProps {
  flight: Flight;
  onSubmit: (data: BookingFormData) => void;
  onCancel: () => void;
  isLoading: boolean;
  booking?: Booking;
}

export default function BookingForm({ flight, onSubmit, onCancel, isLoading, booking }: BookingFormProps) {
  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      passengerName: "",
      passengerEmail: "",
      passengerPhone: "",
      seatPreference: "any",
    },
  });

  const seatPreferences = [
    { value: "any", label: "Any Available" },
    { value: "window", label: "Window" },
    { value: "aisle", label: "Aisle" },
    { value: "middle", label: "Middle" },
  ];

  const handleSubmit = (data: BookingFormData) => {
    onSubmit(data);
  };

  const handleNewBooking = () => {
    form.reset();
    onCancel();
  };

  if (booking) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-success rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="text-white h-8 w-8" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h3>
            <p className="text-gray-600 mb-6">Your flight has been successfully booked.</p>
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-gray-900 mb-2">Booking Details</h4>
              <div className="text-sm text-gray-600 space-y-1 text-left">
                <div><strong>Booking Reference:</strong> {booking.bookingReference}</div>
                <div><strong>Passenger:</strong> {booking.passengerName}</div>
                <div><strong>Flight:</strong> {flight.flightNumber}</div>
                <div><strong>Route:</strong> {flight.departure} → {flight.destination}</div>
                <div><strong>Departure:</strong> {formatDate(new Date(flight.departureTime))} at {formatTime(new Date(flight.departureTime))}</div>
                <div><strong>Seat:</strong> {booking.seatNumber || 'TBD'}</div>
                <div><strong>Total Price:</strong> {formatPrice(flight.price)}</div>
              </div>
            </div>
            <Button 
              onClick={handleNewBooking}
              className="bg-airline-blue hover:bg-airline-light text-white px-6 py-3"
            >
              Book Another Flight
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Passenger Information</h3>
        
        {/* Flight Summary */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <h4 className="font-semibold text-gray-900 mb-2">Flight Summary</h4>
          <div className="flex justify-between items-center text-sm">
            <div>
              <div className="font-medium">{flight.flightNumber}</div>
              <div className="text-gray-600">
                {flight.departure} → {flight.destination}
              </div>
              <div className="text-gray-600">
                {formatDate(new Date(flight.departureTime))} at {formatTime(new Date(flight.departureTime))}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-airline-blue">
                {formatPrice(flight.price)}
              </div>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="passengerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter full name as on ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="passengerEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address *</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="Enter email address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="passengerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="Enter phone number" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seatPreference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Seat Preference</FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {seatPreferences.map((preference) => (
                            <SelectItem key={preference.value} value={preference.value}>
                              {preference.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-airline-blue hover:bg-airline-light text-white"
                disabled={isLoading}
              >
                {isLoading ? "Processing..." : "Complete Booking"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
