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
import { Input } from "@/components/ui/input";
import { Checkin } from "@shared/schema";
import { Check, Download, Mail, Plane } from "lucide-react";

const checkinSchema = z.object({
  bookingReference: z.string().min(1, "Please enter your booking reference"),
  lastName: z.string().min(1, "Please enter passenger last name"),
});

type CheckinFormData = z.infer<typeof checkinSchema>;

interface CheckinFormProps {
  onSubmit: (data: CheckinFormData) => void;
  isLoading: boolean;
  checkin?: Checkin;
}

export default function CheckinForm({ onSubmit, isLoading, checkin }: CheckinFormProps) {
  const form = useForm<CheckinFormData>({
    resolver: zodResolver(checkinSchema),
    defaultValues: {
      bookingReference: "",
      lastName: "",
    },
  });

  const handleSubmit = (data: CheckinFormData) => {
    onSubmit(data);
  };

  if (checkin) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-success rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="text-white h-8 w-8" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Check-in Successful!</h3>
            <p className="text-gray-600 mb-6">Your boarding pass is ready</p>
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="text-center border-2 border-dashed border-gray-300 p-4 rounded">
                <div className="text-lg font-bold text-gray-900 mb-2">BOARDING PASS</div>
                <div className="space-y-1 text-sm">
                  <div><strong>Booking Reference:</strong> {checkin.bookingReference}</div>
                  <div><strong>Seat:</strong> {checkin.seatAssigned}</div>
                  <div><strong>Gate:</strong> {checkin.gate}</div>
                  <div><strong>Boarding Time:</strong> {checkin.boardingTime ? new Date(checkin.boardingTime).toLocaleString() : 'TBD'}</div>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => window.print()}
              >
                <Download className="mr-2 h-4 w-4" />
                Download Pass
              </Button>
              <Button
                className="flex-1 bg-airline-blue hover:bg-airline-light text-white"
                onClick={() => {
                  const subject = encodeURIComponent('Your Boarding Pass');
                  const body = encodeURIComponent(`Your boarding pass for booking reference ${checkin.bookingReference} is ready.`);
                  window.location.href = `mailto:?subject=${subject}&body=${body}`;
                }}
              >
                <Mail className="mr-2 h-4 w-4" />
                Email Pass
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Online Check-in</h2>
        <p className="text-lg text-gray-600">Check in for your flight and get your boarding pass</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="bookingReference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Booking Reference</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter your booking reference (e.g., FA123ABC)" 
                        className="uppercase"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter passenger last name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full bg-airline-blue hover:bg-airline-light text-white py-3"
                disabled={isLoading}
              >
                <Plane className="mr-2 h-4 w-4" />
                {isLoading ? "Processing..." : "Check-in Now"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
