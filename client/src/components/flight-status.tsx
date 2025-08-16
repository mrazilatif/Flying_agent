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
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";

const statusSchema = z.object({
  flightNumber: z.string().min(1, "Please enter flight number"),
  date: z.string().optional(),
});

type StatusFormData = z.infer<typeof statusSchema>;

interface FlightStatusData {
  id: number;
  flightNumber: string;
  departure: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  status: string;
  gate?: string;
  terminal?: number;
}

interface FlightStatusProps {
  onSubmit: (data: StatusFormData) => void;
  isLoading: boolean;
  flightStatus?: FlightStatusData;
}

export default function FlightStatus({ onSubmit, isLoading, flightStatus }: FlightStatusProps) {
  const form = useForm<StatusFormData>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      flightNumber: "",
      date: "",
    },
  });

  const handleSubmit = (data: StatusFormData) => {
    onSubmit(data);
  };

  // Set default date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDate = tomorrow.toISOString().split('T')[0];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'on time':
        return 'bg-success text-white';
      case 'delayed':
        return 'bg-error text-white';
      case 'boarding':
        return 'bg-airline-blue text-white';
      case 'departed':
        return 'bg-gray-600 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getBorderColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'on time':
        return 'border-l-green-500';
      case 'delayed':
        return 'border-l-red-500';
      case 'boarding':
        return 'border-l-blue-500';
      case 'departed':
        return 'border-l-gray-500';
      default:
        return 'border-l-gray-400';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Flight Status</h2>
        <p className="text-lg text-gray-600">Check real-time flight information and updates</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="flightNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Flight Number</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., FA123" 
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
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input 
                          type="date" 
                          min={defaultDate}
                          {...field} 
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="flex items-end">
                  <Button 
                    type="submit" 
                    className="w-full bg-airline-blue hover:bg-airline-light text-white"
                    disabled={isLoading}
                  >
                    <Search className="mr-2 h-4 w-4" />
                    {isLoading ? "Checking..." : "Check Status"}
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {flightStatus && (
        <Card>
          <CardContent className="p-6">
            <div className={`border-l-4 pl-4 ${getBorderColor(flightStatus.status)}`}>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xl font-bold text-gray-900">Flight {flightStatus.flightNumber}</h4>
                <Badge className={getStatusColor(flightStatus.status)}>
                  {flightStatus.status}
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="font-semibold text-gray-700">Departure</div>
                  <div className="text-gray-600">
                    {flightStatus.departure} {flightStatus.terminal ? `- Terminal ${flightStatus.terminal}` : ''}
                  </div>
                  <div className="text-gray-600">
                    Scheduled: {new Date(flightStatus.departureTime).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-gray-700">Arrival</div>
                  <div className="text-gray-600">
                    {flightStatus.destination} {flightStatus.terminal ? `- Terminal ${flightStatus.terminal}` : ''}
                  </div>
                  <div className="text-gray-600">
                    Scheduled: {new Date(flightStatus.arrivalTime).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
                {flightStatus.gate && (
                  <div className="md:col-span-2">
                    <div className="font-semibold text-gray-700">Gate</div>
                    <div className="text-gray-600">{flightStatus.gate}</div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
